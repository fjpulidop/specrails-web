import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import {
  ChartNoAxesColumn,
  CheckCircle2,
  ChevronRight,
  Circle,
  GitBranch,
  Play,
  RefreshCw,
  Route,
  ScrollText,
  Sparkles,
  Square,
  TrendingUp,
  TriangleAlert,
  X,
  XCircle,
} from "lucide-react";
import { AppButton, AppWindow, LiveDot, RailTrack } from "@/components/demos/AppFrame";
import { en, loaders, type ObservabilityText } from "@/components/demos/i18n/observability";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { useDemoWorld, WORLD_PROJECT, WORLD_SPECS, worldSpec, type DemoWorld, type WorldRun, type WorldSpec } from "@/components/demos/world";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * Interactive replica of the two surfaces Specrails Desktop uses in Mission
 * mode (the default) to observe AI work. They are separate surfaces, shown as
 * such:
 *
 *  - "Desktop analytics": the all-projects analytics dialog the title bar's
 *    Analytics tool opens over the app (`?overlay=analytics`, App.tsx →
 *    features/analytics/pages/DesktopAnalyticsPage `inDialog`).
 *  - The run window: a job's detail, opened here from its "Job failed"
 *    notification (hooks/useOsNotifications → `?job=<id>`), which the desktop
 *    app shows in its own window (features/jobs JobDetailModal as the
 *    `job-detail` native surface) with JobRunHeader + RunDetailTabs: Failure
 *    reasons, Execution graph, Log detail.
 *
 * Copy comes from the app's locale files, in the site's language; amounts and
 * dates are formatted for it (USD, as the app does). Estimated costs read "~$x".
 * The failed run is a run of the shared sample world (world.tsx), and the
 * analytics count what the visitor launched or added in the other scenes.
 */

// ── Language ─────────────────────────────────────────────────────────────────

type TextKey = keyof ObservabilityText;

/** The scene's strings plus the number and date formats of the site's language. */
interface Replica {
  t: ObservabilityText;
  money: (usd: number) => string;
  compact: (n: number) => string;
  count: (n: number) => string;
  /** Axis label of a day ("Dec 9"). */
  day: (time: number) => string;
  /** Date and time as the failure facts print them. */
  stamp: (time: number) => string;
}

function makeReplica(t: ObservabilityText, language: string): Replica {
  const usd = new Intl.NumberFormat(language, { style: "currency", currency: "USD", maximumFractionDigits: 2 });
  const compact = new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 1 });
  const count = new Intl.NumberFormat(language);
  const day = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", timeZone: "UTC" });
  const stamp = new Intl.DateTimeFormat(language, { dateStyle: "short", timeStyle: "medium", timeZone: "UTC" });
  return {
    t,
    money: (v) => usd.format(v),
    compact: (v) => compact.format(v),
    count: (v) => count.format(v),
    day: (time) => day.format(time),
    stamp: (time) => stamp.format(time),
  };
}

const ReplicaContext = createContext<Replica>(makeReplica(en, "en"));
const useReplica = () => useContext(ReplicaContext);

/** The app's `_one` / `_other` pair. */
function plural(n: number, one: string, other: string): string {
  return fmt(n === 1 ? one : other, { count: n });
}

// ── Analytics data ───────────────────────────────────────────────────────────

type Period = "7d" | "30d" | "90d" | "all";
type Category = "implementation" | "missions" | "specs" | "code" | "support";
type Values = [number, number, number, number, number];

const PERIODS: { id: Period; label: TextKey; window: TextKey }[] = [
  { id: "7d", label: "periodD7", window: "windowD7" },
  { id: "30d", label: "periodD30", window: "windowD30" },
  { id: "90d", label: "periodD90", window: "windowD90" },
  { id: "all", label: "periodAll", window: "windowAll" },
];

/** Category colours follow the theme's chart palette, in canonical order. */
const CATEGORIES: { id: Category; label: TextKey; why: TextKey; fill: string }[] = [
  { id: "implementation", label: "catImplementation", why: "catImplementationWhy", fill: "bg-app-primary" },
  { id: "missions", label: "catMissions", why: "catMissionsWhy", fill: "bg-app-violet" },
  { id: "specs", label: "catSpecs", why: "catSpecsWhy", fill: "bg-app-success" },
  { id: "code", label: "catCode", why: "catCodeWhy", fill: "bg-app-info" },
  { id: "support", label: "catSupport", why: "catSupportWhy", fill: "bg-app-warning" },
];

/** Project rows take the chart palette by position, like the app. */
const PROJECTS: { name: string; share: number; success: number; app?: boolean; fill: string }[] = [
  { name: WORLD_PROJECT, share: 0.58, success: 0.93, fill: "bg-app-primary" },
  { name: "mobile-app", share: 0.24, success: 0.9, fill: "bg-app-violet" },
  { name: "docs-site", share: 0.12, success: 0.88, fill: "bg-app-success" },
  { name: "Home & Blueprint", share: 0.06, success: 1, app: true, fill: "bg-app-info" },
];
/** Projects the visitor added elsewhere continue the palette. */
const ADDED_FILLS = ["bg-app-warning", "bg-app-danger", "bg-app-violet", "bg-app-success"];

interface ProjectRow {
  name: string;
  cost: number;
  jobs: number;
  /** Null until the project has run a job. */
  success: number | null;
  app?: boolean;
  fill: string;
}

interface Day {
  /** ISO date, as the chart tooltip prints it. */
  date: string;
  /** UTC midnight, for the axis label ("Dec 9") in the site's language. */
  time: number;
  values: Values;
}

const DAY_MS = 86_400_000;
/** Fixed "today" so the sample data never drifts. */
const TODAY = Date.UTC(2026, 11, 9);

/** The last seven days, oldest first: [implementation, missions, specs, code, support] in USD. */
const WEEK: Values[] = [
  [3.18, 1.21, 0.47, 0.39, 0.14],
  [2.71, 0.96, 0.62, 0.31, 0.1],
  [0.84, 0.42, 0.12, 0.09, 0.03],
  [1.92, 0.74, 0.56, 0.22, 0.08],
  [2.1, 0.82, 0.41, 0.28, 0.09],
  [2.64, 1.05, 0.38, 0.33, 0.12],
  [3.05, 1.12, 0.51, 0.27, 0.12],
];

const BASE: Values = [2.6, 1.0, 0.45, 0.3, 0.1];

function noise(n: number): number {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function buildDays(days: number): Day[] {
  const out: Day[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(TODAY - offset * DAY_MS);
    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
    const values =
      offset < 7
        ? WEEK[6 - offset]
        : (BASE.map((b, ci) => Math.round(b * (weekend ? 0.3 : 1) * (0.55 + 0.9 * noise(offset * 7 + ci)) * 100) / 100) as Values);
    out.push({ date: date.toISOString().slice(0, 10), time: date.getTime(), values });
  }
  return out;
}

const DAYS: Record<Period, Day[]> = {
  "7d": buildDays(7),
  "30d": buildDays(30),
  "90d": buildDays(90),
  all: buildDays(104),
};

/** Share of the spend priced from the rate card (Codex), not billed. */
const ESTIMATED_SHARE: Record<Period, number> = { "7d": 0.29, "30d": 0.34, "90d": 0.31, all: 0.3 };
const JOBS_PER_USD = 3.38;
const CALLS_PER_USD = 4.1;
const JOBS_TODAY = 14;
/** What a run launched in another scene adds to today's Implementation spend (estimated). */
const WORLD_RUN_COST = 0.31;

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

// ── Run data ─────────────────────────────────────────────────────────────────

type Tab = "failure" | "graph" | "detail";
type Fix = "wait" | "skip";
type LineTone = "info" | "error" | "success";
type StepState = "ok" | "failed" | "running" | "pending";
type NodeId = "architect" | "developer" | "verify" | "fixer" | "reviewer" | "archive";

const TAB_LABEL: Record<Tab, TextKey> = { failure: "tabFailure", graph: "tabGraph", detail: "tabDetail" };

/** Estimated cost of the continued attempt, added to today's Implementation spend. */
const RETRY_COST = 0.42;
const RETRY_STEPS = 6;

const NODES: Record<NodeId, { label: TextKey; kind: TextKey }> = {
  architect: { label: "nodeArchitect", kind: "kindAgentStep" },
  developer: { label: "nodeDeveloper", kind: "kindAgentStep" },
  verify: { label: "nodeVerify", kind: "kindVerify" },
  fixer: { label: "nodeFixer", kind: "kindAgentStep" },
  reviewer: { label: "nodeReviewer", kind: "kindAgentStep" },
  archive: { label: "nodeArchive", kind: "kindArchive" },
};
const MAIN_PATH: NodeId[] = ["architect", "developer", "verify", "reviewer", "archive"];

/** What a step is doing right now, in the app's own words ("Reading {{arg}}"). */
type Activity = ["reading" | "editing" | "running", string] | ["working"];

interface LogStep {
  key: string;
  node: NodeId;
  state: StepState;
  duration?: string;
  activity?: Activity;
  /** Log lines stay in English, like real tool output. */
  lines: [string, LineTone, string][];
}

/** The run this scene diagnoses: one spec of the sample world, on its rail. */
const DEFAULT_SPEC = 143;
const DEFAULT_RAIL = 2;
const E2E = "npm test -- --project e2e";

/** What each spec's run touched, so the log and the diagnosis fit the spec. */
const RUN_SAMPLES: Record<number, { slug: string; area: string; files: string; tests: [string, string] }> = {
  142: { slug: "sign-in", area: "auth", files: "src/auth/google.ts, src/theme/system.ts", tests: ["signs in with Google", "follows the system theme"] },
  143: { slug: "job-events", area: "jobs", files: "server/ws/job-events.ts, src/hooks/useJobEvents.ts", tests: ["streams the events of a running job", "reconnects after a drop"] },
  144: { slug: "cost-breakdown", area: "analytics", files: "src/analytics/cost-by-command.ts, src/analytics/CostTable.tsx", tests: ["groups the cost by command", "sorts by cost"] },
  145: { slug: "ticket-order", area: "board", files: "src/board/ticket-order.ts, src/board/TicketList.tsx", tests: ["reorders tickets by dragging", "keeps the order after a reload"] },
  146: { slug: "export-reports", area: "reports", files: "src/reports/export.ts, src/reports/ExportButton.tsx", tests: ["exports a report as CSV", "exports a report as PDF"] },
  147: { slug: "ci-smoke", area: "build", files: ".github/workflows/ci.yml, package.json", tests: ["builds the app", "serves the home page"] },
};

interface RunSample {
  spec: WorldSpec;
  /** The e2e test file the failing tests live in. */
  testFile: string;
  /** The two failing tests, as the test runner prints them. */
  evidence: [string, string];
  failedSteps: LogStep[];
}

function runSample(specId: number): RunSample {
  const spec = worldSpec(specId) ?? WORLD_SPECS[1];
  const sample = RUN_SAMPLES[spec.id] ?? RUN_SAMPLES[DEFAULT_SPEC];
  const spec_ts = `${sample.slug}.spec.ts`;
  const testFile = `e2e/${spec_ts}`;
  const evidence: [string, string] = [`✗ ${spec_ts} › ${sample.tests[0]} (timeout 5000 ms)`, `✗ ${spec_ts} › ${sample.tests[1]} (timeout 5000 ms)`];
  const failedSteps: LogStep[] = [
    {
      key: "a1",
      node: "architect",
      state: "ok",
      duration: "58.3s",
      lines: [
        ["14:02:11", "info", `Read spec #${spec.id} and the ${sample.area} module`],
        ["14:03:08", "info", "Plan ready · 3 tasks"],
      ],
    },
    {
      key: "a2",
      node: "developer",
      state: "ok",
      duration: "1m 34s",
      lines: [
        ["14:03:10", "info", `Edited ${sample.files}`],
        ["14:04:43", "info", "3 of 3 tasks done"],
      ],
    },
    {
      key: "a3",
      node: "verify",
      state: "failed",
      duration: "31.2s",
      lines: [
        ["14:04:45", "info", E2E],
        ["14:05:15", "error", evidence[0]],
        ["14:05:16", "error", evidence[1]],
      ],
    },
    {
      key: "a4",
      node: "fixer",
      state: "ok",
      duration: "47.5s",
      lines: [["14:05:18", "info", `Edited ${testFile} · await the first render`]],
    },
    {
      key: "a5",
      node: "verify",
      state: "failed",
      duration: "32.0s",
      lines: [
        ["14:06:02", "info", E2E],
        ["14:06:34", "error", `✗ 2 of 26 tests failing · ${spec_ts} (timeout 5000 ms)`],
      ],
    },
  ];
  return { spec, testFile, evidence, failedSteps };
}

/** When the run failed: the last line of its log. */
const FAILED_AT = Date.UTC(2026, 11, 9, 14, 6, 34);

const OPTIONS: Record<Fix, { label: TextKey; does: TextKey; consequence: TextKey; risk: "low" | "medium"; recommended: boolean }> = {
  wait: { label: "optWaitLabel", does: "optWaitDoes", consequence: "optWaitConsequence", risk: "low", recommended: true },
  skip: { label: "optSkipLabel", does: "optSkipDoes", consequence: "optSkipConsequence", risk: "medium", recommended: false },
};

/** The continued attempt, as far as `step` (1..RETRY_STEPS) has run. */
function retrySteps(step: number, fix: Fix, run: RunSample): LogStep[] {
  const at = (from: number, line: [string, LineTone, string]) => (step >= from ? [line] : []);
  const state = (from: number, until: number): StepState => (step < from ? "pending" : step < until ? "running" : "ok");
  const steps: LogStep[] = [
    {
      key: "b1",
      node: "fixer",
      state: state(1, 3),
      duration: "1m 13s",
      activity: step < 2 ? ["reading", run.testFile] : ["editing", fix === "wait" ? "playwright.config.ts" : run.testFile],
      lines: [
        ...at(1, ["14:09:02", "info", `Guidance: ${en[OPTIONS[fix].label]}`]),
        ...at(2, ["14:09:40", "info", fix === "wait" ? `Edited ${run.testFile} · page wait 5000 → 15000 ms` : `Edited ${run.testFile} · test.skip(!!process.env.CI)`]),
        ...at(3, ["14:10:12", "info", fix === "wait" ? "Edited playwright.config.ts · webServer waits for the dev server" : "2 tests skipped in CI, kept for local runs"]),
      ],
    },
    {
      key: "b2",
      node: "verify",
      state: state(3, 4),
      duration: "36.5s",
      activity: ["running", E2E],
      lines: [
        ...at(3, ["14:10:15", "info", E2E]),
        ...at(4, ["14:10:51", "success", fix === "wait" ? "✓ 26 passed" : "✓ 24 passed · 2 skipped"]),
      ],
    },
    {
      key: "b3",
      node: "reviewer",
      state: state(4, 5),
      duration: "36.9s",
      activity: ["reading", run.testFile],
      lines: [
        ...at(4, ["14:10:53", "info", `Reviewing the diff against spec #${run.spec.id}`]),
        ...at(5, ["14:11:30", "success", "Approved · no changes requested"]),
      ],
    },
    {
      key: "b4",
      node: "archive",
      state: state(5, 6),
      duration: "32.1s",
      activity: ["working"],
      lines: [
        ...at(5, ["14:11:32", "info", "Archiving the change"]),
        ...at(6, ["14:12:04", "success", "Delivery ready for review"]),
      ],
    },
  ];
  return steps.filter((s) => s.state !== "pending");
}

function activityText(t: ObservabilityText, activity: Activity | undefined): string {
  if (!activity || activity[0] === "working") return t.activityWorking;
  const template = activity[0] === "reading" ? t.activityReading : activity[0] === "editing" ? t.activityEditing : t.activityRunning;
  return fmt(template, { arg: activity[1] });
}

// ── State machine ────────────────────────────────────────────────────────────

type JobPhase = "failed" | "retrying" | "completed";
type Analysis = "idle" | "running" | "ready";

interface State {
  period: Period;
  hover: number | null;
  /** The run window is open over the app. */
  runOpen: boolean;
  tab: Tab;
  analysis: Analysis;
  job: JobPhase;
  fix: Fix;
  retryStep: number;
}

type Action =
  | { type: "period"; period: Period }
  | { type: "hover"; index: number | null }
  | { type: "openRun" }
  | { type: "closeRun" }
  | { type: "tab"; tab: Tab }
  | { type: "analyze" }
  | { type: "analysisReady" }
  | { type: "retry"; fix: Fix }
  | { type: "retryTick" };

const INITIAL: State = {
  // The analytics dialog opens on the last 7 days.
  period: "7d",
  hover: null,
  runOpen: false,
  // A failed run opens on its diagnosis.
  tab: "failure",
  analysis: "idle",
  job: "failed",
  fix: "wait",
  retryStep: 0,
};

// ── The shared world ─────────────────────────────────────────────────────────

/** A delivered run: waiting for review or beyond. */
const DELIVERED: readonly WorldRun["state"][] = ["review", "draft", "ready", "merged"];

interface Setup {
  run: RunSample;
  rail: number;
  provider: string | undefined;
  /** The spec already had a run in the world when the scene opened. */
  known: boolean;
  initial: State;
}

/** A run that still holds its rail. */
const ACTIVE: readonly WorldRun["state"][] = ["running", "held", "review", "draft", "ready"];

/**
 * The run this scene opens on, without contradicting the other scenes: the
 * failed run is of a spec nothing else has touched (the default one first), on
 * a rail no active run holds. With every spec already on its way, the scene
 * opens on the default run, recovered.
 */
function hydrate(world: DemoWorld): Setup {
  const order = [...WORLD_SPECS.filter((spec) => spec.id >= DEFAULT_SPEC), ...WORLD_SPECS.filter((spec) => spec.id < DEFAULT_SPEC)];
  const free = order.find((spec) => world.runs[spec.id] === undefined);
  if (!free) {
    const before = world.runs[DEFAULT_SPEC];
    return {
      run: runSample(DEFAULT_SPEC),
      rail: before?.rail ?? DEFAULT_RAIL,
      provider: before?.provider,
      known: true,
      initial: { ...INITIAL, job: "completed", retryStep: RETRY_STEPS, tab: "graph", analysis: "ready" },
    };
  }
  const busy = new Set(Object.values(world.runs).filter((run) => ACTIVE.includes(run.state)).map((run) => run.rail));
  const rail = busy.has(DEFAULT_RAIL) ? ([1, 2, 3].find((n) => !busy.has(n)) ?? DEFAULT_RAIL) : DEFAULT_RAIL;
  return { run: runSample(free.id), rail, provider: undefined, known: false, initial: INITIAL };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "period":
      return { ...state, period: action.period, hover: null };
    case "hover":
      return { ...state, hover: action.index };
    case "openRun":
      return { ...state, runOpen: true, hover: null };
    case "closeRun":
      return { ...state, runOpen: false };
    case "tab":
      if (action.tab === "failure" && state.job !== "failed") return state;
      return { ...state, tab: action.tab };
    case "analyze":
      return state.job === "failed" ? { ...state, runOpen: true, analysis: "running" } : state;
    case "analysisReady":
      return state.analysis === "running" ? { ...state, analysis: "ready" } : state;
    case "retry":
      if (state.job !== "failed") return state;
      // Continuing opens the new attempt: no diagnosis there, so its graph leads.
      return { ...state, runOpen: true, job: "retrying", fix: action.fix, retryStep: 1, tab: "graph", analysis: "ready" };
    case "retryTick": {
      if (state.job !== "retrying") return state;
      const retryStep = Math.min(RETRY_STEPS, state.retryStep + 1);
      return { ...state, retryStep, job: retryStep >= RETRY_STEPS ? "completed" : "retrying" };
    }
  }
}

const SCRIPT: DemoStep<Action>[] = [
  { at: 600, action: { type: "period", period: "30d" } },
  { at: 2400, action: { type: "hover", index: 26 } },
  { at: 3600, action: { type: "hover", index: null } },
  { at: 4200, action: { type: "openRun" } },
  { at: 5400, action: { type: "analyze" } },
  { at: 9400, action: { type: "retry", fix: "wait" } },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Timer-driven tween (no rAF), so numbers count smoothly and tests stay deterministic. */
function useTween(target: number, instant: boolean, ms = 640): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (instant || current.current === target) {
      current.current = target;
      setValue(target);
      return;
    }
    const from = current.current;
    const steps = Math.max(1, Math.round(ms / 32));
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      const p = i / steps;
      const eased = 1 - Math.pow(1 - p, 3);
      const v = i >= steps ? target : from + (target - from) * eased;
      current.current = v;
      setValue(v);
      if (i >= steps) window.clearInterval(id);
    }, 32);
    return () => window.clearInterval(id);
  }, [target, instant, ms]);
  return value;
}

/** Wall clock as the run header prints it: "37s", "3m 39s". */
function wallClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
}

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = [1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((s) => n <= s) ?? 10;
  return step * pow;
}

function sharePct(part: number, total: number): string {
  const pct = total > 0 ? (part / total) * 100 : 0;
  return `${pct > 0 && pct < 1 ? "<1" : pct.toFixed(0)}%`;
}

/** One USD amount; an estimate reads "~$x" and says "estimated" to screen readers. */
function Cost({ usd, estimated = false, className }: { usd: number; estimated?: boolean; className?: string }) {
  const { t, money } = useReplica();
  return (
    <span className={cn("tabular-nums", className)}>
      {estimated && <span aria-hidden="true">~</span>}
      {money(usd)}
      {estimated && <span className="sr-only"> {t.estimated}</span>}
    </span>
  );
}

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70";
const CARD = "rounded-lg border border-app-line/10 bg-app-card/50";

// ── Component ────────────────────────────────────────────────────────────────

export default function ObservabilityDemo() {
  const { languageId } = useI18n();
  const t = useReplicaText(en, loaders);
  const replica = useMemo(() => makeReplica(t, languageId), [t, languageId]);
  const { world, reportRun } = useDemoWorld();
  // The scene opens on what the visitor already did in the other scenes.
  const [setup] = useState(() => hydrate(world));
  const { ref, state, act, dispatch, mode, reducedMotion } = useScriptedDemo(reducer, setup.initial, SCRIPT);
  const specId = setup.run.spec.id;

  // The AI reads the log, then the continued attempt runs step by step.
  useEffect(() => {
    if (state.analysis !== "running") return;
    const id = window.setTimeout(() => dispatch({ type: "analysisReady" }), reducedMotion ? 0 : 1400);
    return () => window.clearTimeout(id);
  }, [state.analysis, dispatch, reducedMotion]);
  useInterval(() => dispatch({ type: "retryTick" }), 750, state.job === "retrying");

  // The world learns that the run went on, and that its delivery is ready for review:
  // only once the visitor has taken over, never from the autoplay script alone.
  const reported = useRef(state.job);
  useEffect(() => {
    if (mode !== "manual") return;
    if (reported.current === state.job) return;
    reported.current = state.job;
    if (state.job === "failed") return;
    reportRun(specId, {
      state: state.job === "retrying" ? "running" : "review",
      rail: setup.rail,
      ...(setup.provider ? { provider: setup.provider } : {}),
    });
  }, [state.job, mode, reportRun, specId, setup]);

  // Runs launched in the other scenes are jobs of today; this scene's own run is counted by its attempts.
  const others = Object.entries(world.runs).filter(([id]) => Number(id) !== specId);
  const worldJobs = others.length + (setup.known ? 1 : 0);
  const worldSucceeded = others.filter(([, run]) => DELIVERED.includes(run.state)).length;
  const settled = state.job === "completed";
  const extra = { jobs: worldJobs + (settled ? 1 : 0), succeeded: worldSucceeded + (settled ? 1 : 0), cost: worldJobs * WORLD_RUN_COST + (settled ? RETRY_COST : 0) };

  // The extra cost lands on today's Implementation spend.
  const days = useMemo(() => {
    const base = DAYS[state.period];
    if (!extra.cost) return base;
    const last = base[base.length - 1];
    const values = [...last.values] as Values;
    values[0] += extra.cost;
    return [...base.slice(0, -1), { ...last, values }];
  }, [state.period, extra.cost]);

  const command = `[${WORLD_PROJECT}] loop: Implement #${specId}`;

  return (
    <ReplicaContext.Provider value={replica}>
      <div ref={ref} role="region" aria-label={t.regionLabel}>
        <AppWindow active="Analytics">
          {/* The app behind its overlays: the dialog covers it, the run window floats above both. */}
          <div className="relative h-[620px] overflow-hidden bg-app-bg">
            <AnalyticsDialog state={state} days={days} extra={extra} added={world.projects} act={act} dispatch={dispatch} reducedMotion={reducedMotion} />
            {!state.runOpen && state.job !== "retrying" && (
              <button
                type="button"
                onClick={() => act({ type: "openRun" })}
                className={cn(
                  "absolute bottom-4 right-4 z-20 flex w-[248px] max-w-[calc(100%-2rem)] flex-col gap-0.5 rounded-lg border border-app-line/15 bg-app-surface px-3 py-2.5 text-left shadow-glow-elevated transition-colors hover:border-app-line/30",
                  FOCUS,
                )}
              >
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-app-fg">
                  {settled ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-app-success" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-app-danger" aria-hidden="true" />
                  )}
                  <span className="min-w-0 truncate">{settled ? t.notifCompleted : t.notifFailed}</span>
                </span>
                <span className="truncate text-[11.5px] text-app-muted">{command}</span>
              </button>
            )}
            {state.runOpen && <RunWindow state={state} run={setup.run} act={act} reducedMotion={reducedMotion} />}
          </div>
        </AppWindow>
      </div>
    </ReplicaContext.Provider>
  );
}

// ── Desktop analytics dialog ─────────────────────────────────────────────────

function AnalyticsDialog({
  state,
  days,
  extra,
  added,
  act,
  dispatch,
  reducedMotion,
}: {
  state: State;
  days: Day[];
  /** Today's jobs beyond the sample data: runs of the shared world and this scene's continued attempt. */
  extra: { jobs: number; succeeded: number; cost: number };
  /** Projects the visitor added in another scene. */
  added: readonly string[];
  act: (a: Action) => void;
  dispatch: (a: Action) => void;
  reducedMotion: boolean;
}) {
  const { t, money, count } = useReplica();
  const titleId = useId();
  const total = sum(days.map((d) => sum(d.values)));
  const baseTotal = total - extra.cost;
  const baseJobs = Math.round(baseTotal * JOBS_PER_USD);
  const jobs = baseJobs + extra.jobs;
  const succeeded = Math.round(baseJobs * 0.917) + extra.succeeded;
  const estimated = total * ESTIMATED_SHARE[state.period];
  const today = sum(days[days.length - 1].values);
  const spend = useTween(total, reducedMotion);
  const jobCount = useTween(jobs, reducedMotion);
  const kpis: { label: string; value: ReactNode; sub: string }[] = [
    { label: t.totalCost, value: <Cost usd={spend} estimated />, sub: fmt(t.costToday, { value: `~${money(today)}` }) },
    { label: t.totalJobs, value: count(Math.round(jobCount)), sub: fmt(t.jobsToday, { n: JOBS_TODAY + extra.jobs }) },
    { label: t.successRate, value: `${((succeeded / jobs) * 100).toFixed(1)}%`, sub: t.acrossAllProjects },
    { label: t.avgCostPerJob, value: <Cost usd={total / jobs} estimated />, sub: t.periodAverage },
  ];
  const byCategory = CATEGORIES.map((c, i) => ({ ...c, cost: sum(days.map((d) => d.values[i])) }));
  // Today's extra work is all in the sample project; a project added elsewhere has not spent yet.
  const sample: ProjectRow[] = PROJECTS.map((p) => {
    const here = p.name === WORLD_PROJECT;
    return {
      name: p.app ? t.homeAndBlueprint : p.name,
      cost: baseTotal * p.share + (here ? extra.cost : 0),
      jobs: Math.round(baseJobs * p.share) + (here ? extra.jobs : 0),
      success: p.success,
      app: p.app,
      fill: p.fill,
    };
  });
  const fresh: ProjectRow[] = added
    .filter((name) => !PROJECTS.some((p) => p.name === name))
    .map((name, i) => ({ name, cost: 0, jobs: 0, success: null, fill: ADDED_FILLS[i % ADDED_FILLS.length] }));
  const projects = [...sample.filter((p) => !p.app), ...fresh, ...sample.filter((p) => p.app)];
  const maxProject = Math.max(...projects.map((p) => p.cost));

  return (
    <section
      aria-labelledby={titleId}
      className="absolute inset-2 flex flex-col overflow-hidden rounded-xl border border-app-line/15 bg-app-card shadow-glow-elevated sm:inset-3"
    >
      {/* The standard dialog header: icon, title + window, the period controls, close. */}
      <header className="flex shrink-0 flex-wrap items-start gap-x-3 gap-y-2 border-b border-app-line/10 px-4 py-3">
        <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-app-primary" aria-hidden="true" />
        <div className="flex min-w-[8.5rem] flex-1 flex-col gap-0.5">
          <h3 id={titleId} className="text-[14px] font-semibold leading-tight text-app-fg">
            {t.title}
          </h3>
          <p className="text-[11.5px] text-app-muted">{t[PERIODS.find((p) => p.id === state.period)?.window ?? "windowD7"]}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div role="group" aria-label={t.period} className="flex items-center gap-1">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={state.period === p.id}
                onClick={() => act({ type: "period", period: p.id })}
                className={cn(
                  "h-7 rounded-md px-2.5 text-[11.5px] transition-colors sm:px-3",
                  FOCUS,
                  state.period === p.id ? "bg-app-primary text-app-bg" : "text-app-muted hover:bg-app-surface hover:text-app-fg",
                )}
              >
                {t[p.label]}
              </button>
            ))}
          </div>
          {/* Refresh and close are part of the header; the replica keeps them as chrome. */}
          <span className="hidden h-7 items-center px-2 text-app-muted sm:flex" aria-hidden="true">
            <RefreshCw className="h-3 w-3" />
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-md text-app-muted" aria-hidden="true">
            <X className="h-4 w-4" />
          </span>
        </div>
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-app-bg px-4 py-3">
        <div className="space-y-2">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <div key={kpi.label} className={cn(CARD, "p-3")}>
                <dt className="mb-1 text-[11.5px] text-app-muted">{kpi.label}</dt>
                <dd className="text-[19px] font-semibold leading-tight tabular-nums text-app-fg">{kpi.value}</dd>
                <dd className="mt-1 text-[11.5px] tabular-nums text-app-muted">{kpi.sub}</dd>
              </div>
            ))}
          </dl>
          <p className="text-[11.5px] italic text-app-muted">{fmt(t.includesEstimated, { amount: money(estimated) })}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <CostTimeline period={state.period} days={days} hover={state.hover} act={act} dispatch={dispatch} reducedMotion={reducedMotion} />
          <section aria-label={t.costByProject} className={cn(CARD, "min-w-0 p-3.5")}>
            <div className="mb-3 min-h-9">
              <h4 className="text-[13px] font-semibold text-app-fg">{t.costByProject}</h4>
            </div>
            <ProjectBars projects={projects} />
          </section>
        </div>

        <section aria-label={t.breakdownTitle} className={cn(CARD, "p-3.5")}>
          <h4 className="mb-3 text-[13px] font-semibold text-app-fg">{t.breakdownTitle}</h4>
          <div className="mb-3 flex h-2 w-full overflow-hidden rounded-full bg-app-line/10" aria-hidden="true">
            {byCategory.map((c) => (
              <span key={c.id} className={cn("h-full transition-[width] duration-500", c.fill)} style={{ width: `${(c.cost / total) * 100}%` }} />
            ))}
          </div>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
            {byCategory.map((c) => (
              <li key={c.id} className="flex items-center gap-1.5 text-[12px]" title={t[c.why]}>
                <span className={cn("h-2 w-2 shrink-0 rounded-full", c.fill)} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-medium text-app-fg">{t[c.label]}</span>
                <span className="shrink-0 whitespace-nowrap tabular-nums text-app-muted">{plural(Math.round(c.cost * CALLS_PER_USD), t.callsOne, t.callsOther)}</span>
                <Cost usd={c.cost} estimated className="w-[4.5rem] shrink-0 whitespace-nowrap text-right text-app-fg" />
                <span className="w-7 shrink-0 text-right tabular-nums text-app-muted">{sharePct(c.cost, total)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label={t.projectComparison} className={cn(CARD, "p-3.5")}>
          <h4 className="mb-3 text-[13px] font-semibold text-app-fg">{t.projectComparison}</h4>
          <ul className="space-y-3">
            {projects.map((p) => (
              <li key={p.name} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-[12px]">
                  <span className="min-w-0 truncate font-medium text-app-fg">{p.name}</span>
                  <span className="flex shrink-0 items-center gap-3 text-app-muted sm:gap-4">
                    {p.app ? (
                      <span className="tabular-nums">{plural(Math.round(p.cost * 9), t.agentTurnsOne, t.agentTurnsOther)}</span>
                    ) : (
                      <>
                        <span className="tabular-nums">{plural(p.jobs, t.jobsCountOne, t.jobsCountOther)}</span>
                        {p.success !== null && <span className="hidden tabular-nums sm:inline">{fmt(t.successPct, { pct: (p.success * 100).toFixed(0) })}</span>}
                      </>
                    )}
                    <Cost usd={p.cost} estimated className="whitespace-nowrap text-app-fg" />
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-app-line/10" aria-hidden="true">
                  <div className={cn("h-full rounded-full transition-[width] duration-500", p.fill)} style={{ width: `${maxProject > 0 ? (p.cost / maxProject) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

/** "Cross-project cost over time": one line, a tooltip per day. */
function CostTimeline({
  period,
  days,
  hover,
  act,
  dispatch,
  reducedMotion,
}: {
  period: Period;
  days: Day[];
  hover: number | null;
  act: (a: Action) => void;
  dispatch: (a: Action) => void;
  reducedMotion: boolean;
}) {
  const { t, money, day: dayLabel } = useReplica();
  const totals = days.map((d) => sum(d.values));
  const max = niceMax(Math.max(0, ...totals));
  const n = days.length;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const y = (v: number) => 100 - (v / max) * 100;
  // The line draws in whenever the period changes.
  const [drawn, setDrawn] = useState(reducedMotion);
  useEffect(() => {
    if (reducedMotion) {
      setDrawn(true);
      return;
    }
    setDrawn(false);
    const id = window.setTimeout(() => setDrawn(true), 40);
    return () => window.clearTimeout(id);
  }, [period, reducedMotion]);

  const onKey = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0 || next >= n) return;
    e.preventDefault();
    e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button[data-day]")[next]?.focus();
  };

  // Half a dialog wide: fewer date ticks than the app, so they never collide.
  const tickStep = Math.max(1, Math.ceil(n / 4));
  const active = hover !== null && hover < n ? hover : null;
  // One tab stop for the chart; the arrow keys walk the days.
  const tabStop = active ?? n - 1;
  const center = active !== null ? x(active) : 0;
  const align = center < 30 ? "left" : center > 70 ? "right" : "center";

  return (
    <section aria-label={t.costOverTime} className={cn(CARD, "min-w-0 p-3.5")}>
      <div className="mb-3 min-h-9 space-y-0.5">
        <h4 className="text-[13px] font-semibold text-app-fg">{t.costOverTime}</h4>
        <p className="text-[11px] text-app-muted">{t.includesEstimatedShort}</p>
      </div>
      <div className="relative flex h-[116px]">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pl-16" aria-hidden="true">
          {[1, 0.5, 0].map((f) => (
            <div key={f} className="relative border-t border-dashed border-app-line/10">
              <span className="absolute -left-16 -top-[7px] w-[3.75rem] whitespace-nowrap text-right text-[9.5px] tabular-nums text-app-muted">{money(max * f)}</span>
            </div>
          ))}
        </div>
        <div className="relative ml-16 flex flex-1">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className={cn("pointer-events-none absolute inset-0 h-full w-full overflow-visible transition-opacity duration-500", drawn ? "opacity-100" : "opacity-0")}
            aria-hidden="true"
          >
            <polyline
              points={totals.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-app-primary"
            />
          </svg>
          {days.map((day, i) => (
            <button
              key={`${period}-${day.date}`}
              type="button"
              data-day=""
              tabIndex={i === tabStop ? 0 : -1}
              aria-label={`${dayLabel(day.time)}: ${money(totals[i])}`}
              onMouseEnter={() => dispatch({ type: "hover", index: i })}
              onMouseLeave={() => dispatch({ type: "hover", index: null })}
              onFocus={() => dispatch({ type: "hover", index: i })}
              onBlur={() => dispatch({ type: "hover", index: null })}
              onClick={() => act({ type: "hover", index: active === i ? null : i })}
              onKeyDown={(e) => onKey(e, i)}
              className={cn("relative h-full min-w-0 flex-1 rounded-sm", FOCUS)}
            />
          ))}
          {active !== null && (
            <>
              <span
                className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-app-primary"
                style={{ left: `${center}%`, top: `${y(totals[active])}%` }}
                aria-hidden="true"
              />
              <div
                role="tooltip"
                className={cn(
                  "pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-app-line/15 bg-app-surface p-2 text-[11.5px] shadow-glow-elevated",
                  align === "center" && "-translate-x-1/2",
                  align === "right" && "-translate-x-full",
                )}
                style={{ left: `${center}%` }}
              >
                <p className="mb-1 tabular-nums text-app-muted">{days[active].date}</p>
                <p className="font-medium text-app-fg">
                  <Cost usd={totals[active]} estimated />
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="ml-16 mt-1 flex h-3" aria-hidden="true">
        {days.map((day, i) => (
          <span key={day.date} className="relative min-w-0 flex-1">
            {i % tickStep === 0 && (
              <span className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap text-[9.5px] tabular-nums text-app-muted">{dayLabel(day.time)}</span>
            )}
          </span>
        ))}
      </div>
    </section>
  );
}

/** "Cost by project": one bar per project, named like the chart's axis (12 characters). */
function ProjectBars({ projects }: { projects: { name: string; cost: number }[] }) {
  const { money } = useReplica();
  const max = niceMax(Math.max(...projects.map((p) => p.cost)));
  return (
    <div aria-hidden="true">
      <div className="relative flex h-[116px]">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pl-16">
          {[1, 0.5, 0].map((f) => (
            <div key={f} className="relative border-t border-dashed border-app-line/10">
              <span className="absolute -left-16 -top-[7px] w-[3.75rem] whitespace-nowrap text-right text-[9.5px] tabular-nums text-app-muted">{money(max * f)}</span>
            </div>
          ))}
        </div>
        <div className="relative ml-16 flex flex-1 items-end gap-3 px-2">
          {projects.map((p) => (
            <span key={p.name} className="flex h-full min-w-0 flex-1 flex-col justify-end">
              <span className="mx-auto block w-full max-w-[44px] rounded-t-[3px] bg-app-violet transition-[height] duration-500" style={{ height: `${(p.cost / max) * 100}%` }} />
            </span>
          ))}
        </div>
      </div>
      <div className="ml-16 mt-1 flex h-3 gap-3 px-2">
        {projects.map((p) => (
          <span key={p.name} className="min-w-0 flex-1 truncate text-center text-[9.5px] text-app-muted">
            {p.name.slice(0, 12)}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Run window ───────────────────────────────────────────────────────────────

const STATE_NAME: Record<StepState, TextKey> = { running: "stateRunning", ok: "stateOk", failed: "stateFailed", pending: "statePending" };

/** A state's shape, never colour alone: running is the pulsing dot. */
function StateGlyph({ state, className }: { state: StepState; className?: string }) {
  if (state === "running") return <LiveDot tone="info" small />;
  if (state === "ok") return <CheckCircle2 className={cn("h-3.5 w-3.5 shrink-0 text-app-success", className)} aria-hidden="true" />;
  if (state === "failed") return <XCircle className={cn("h-3.5 w-3.5 shrink-0 text-app-danger", className)} aria-hidden="true" />;
  return <Circle className={cn("h-3.5 w-3.5 shrink-0 text-app-muted", className)} aria-hidden="true" />;
}

const PILL: Record<JobPhase, { label: TextKey; state: StepState; look: string }> = {
  failed: { label: "pillFailed", state: "failed", look: "border-app-danger/30 text-app-danger" },
  retrying: { label: "pillRunning", state: "running", look: "border-app-info/30 text-app-info" },
  completed: { label: "pillCompleted", state: "ok", look: "border-app-success/30 text-app-success" },
};

/** What the provider reported for each attempt (the Details popover). */
const FIGURES: Record<"first" | "second", { cost: number; turns: number; tokens: number }> = {
  first: { cost: 0.38, turns: 41, tokens: 1_214_000 },
  second: { cost: RETRY_COST, turns: 23, tokens: 702_000 },
};

function RunWindow({ state, run, act, reducedMotion }: { state: State; run: RunSample; act: (a: Action) => void; reducedMotion: boolean }) {
  const { t, money, compact } = useReplica();
  const baseId = useId();
  const { job } = state;
  const tabs: Tab[] = job === "failed" ? ["failure", "graph", "detail"] : ["graph", "detail"];
  const tab = tabs.includes(state.tab) ? state.tab : tabs[0];
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const [detailsOpen, setDetailsOpen] = useState(false);
  const pill = PILL[job];
  const steps = job === "failed" ? run.failedSteps : retrySteps(state.retryStep, state.fix, run);
  const running = steps.find((s) => s.state === "running");
  const elapsed = job === "failed" ? "4m 23s" : wallClock(state.retryStep * 36.5);
  const figures = job === "failed" ? FIGURES.first : FIGURES.second;

  const onTabKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const i = tabs.indexOf(tab);
    const next =
      e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    act({ type: "tab", tab: tabs[next] });
    tabRefs.current[tabs[next]]?.focus();
  };

  return (
    <section
      aria-label={t.runWindow}
      className="absolute inset-x-2 bottom-2 top-8 z-30 flex flex-col overflow-hidden rounded-xl border border-app-line/20 bg-app-bg shadow-glow-elevated sm:inset-x-6 sm:bottom-4 sm:top-12"
    >
      {/* Its own window: the title bar is the modal's one-line header (title · what ran · when). */}
      <div className="flex shrink-0 items-center gap-3 border-b border-app-line/10 bg-app-chrome px-3 py-2">
        <span className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={t.closeWindow}
            title={t.closeWindow}
            onClick={() => act({ type: "closeRun" })}
            className={cn("relative h-3 w-3 rounded-full bg-app-traffic-red after:absolute after:-inset-2", FOCUS)}
          />
          <span className="h-3 w-3 rounded-full bg-app-traffic-yellow" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-green" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 text-[11.5px] text-app-muted">
          <h3 className="max-w-full shrink-0 truncate text-[13px] font-semibold text-app-fg">{fmt(t.titleLoop, { id: job === "failed" ? "8f3c2a1b" : "c41d7e90" })}</h3>
          <span className="min-w-0 basis-full truncate text-app-fg sm:flex-1 sm:basis-0">
            {t.implement} · #{run.spec.id} {t[`specTitle_${run.spec.id}` as TextKey] ?? run.spec.title}
          </span>
          <span className="hidden shrink-0 tabular-nums sm:inline">{job === "failed" ? t.agoMinutes : t.agoNow}</span>
        </div>
      </div>

      {/* State and time, the tabs and the recorded figures; a continued attempt adds its lineage and activity on a line of their own. */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-app-line/10 px-3 py-1">
        <div className="flex shrink-0 items-center gap-2" aria-live="polite">
          <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", pill.look)}>
            <StateGlyph state={pill.state} className="h-3 w-3" />
            {t[pill.label]}
          </span>
          {job === "completed" ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-app-success" aria-hidden="true" />
              <span className="text-[17px] font-semibold leading-none tabular-nums text-app-fg">{elapsed}</span>
              <span className="text-[11.5px] tabular-nums text-app-muted">{money(figures.cost)}</span>
              <span className="sr-only"> ({t.duration})</span>
            </span>
          ) : (
            <span className={cn("inline-flex items-center gap-1.5 text-[12px] tabular-nums", job === "retrying" ? "font-medium text-app-info" : "text-app-muted")}>
              {job === "retrying" && <LiveDot tone="info" small />}
              {elapsed}
            </span>
          )}
        </div>
        <div role="tablist" aria-label={t.runDetailNav} className="flex min-w-0 flex-wrap gap-1">
          {tabs.map((id) => {
            const selected = tab === id;
            return (
              <button
                key={id}
                ref={(node) => {
                  tabRefs.current[id] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => act({ type: "tab", tab: id })}
                onKeyDown={onTabKey}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-[12px] transition-colors",
                  FOCUS,
                  selected ? "bg-app-surface text-app-fg" : "text-app-muted hover:text-app-fg",
                )}
              >
                {t[TAB_LABEL[id]]}
              </button>
            );
          })}
        </div>
        <div className="relative shrink-0">
          <button
            type="button"
            aria-label={t.details}
            title={t.details}
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((open) => !open)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setDetailsOpen(false);
            }}
            className={cn(
              "inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-app-surface hover:text-app-fg",
              FOCUS,
              detailsOpen ? "bg-app-surface text-app-fg" : "text-app-muted",
            )}
          >
            <ChartNoAxesColumn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          {detailsOpen && (
            <div role="group" aria-label={t.details} className="absolute left-0 top-full z-20 mt-1 w-[264px] rounded-lg border border-app-line/15 bg-app-surface p-3 shadow-glow-elevated">
              {job === "retrying" ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Metric label={t.turns} value={String(state.retryStep * 4)} />
                    <Metric label={t.tokens} value={compact(state.retryStep * 117_000)} />
                  </div>
                  <p className="mt-1.5 text-[11px] text-app-muted">{t.liveReported}</p>
                </>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <Metric label={t.cost} value={money(figures.cost)} valueClass="text-app-warning" />
                  <Metric label={t.turns} value={String(figures.turns)} />
                  <Metric label={t.tokens} value={compact(figures.tokens)} />
                </div>
              )}
            </div>
          )}
        </div>
        <div className={cn("flex flex-1 items-center gap-2 text-[12px] text-app-muted", job === "failed" ? "min-w-0" : "min-w-[13rem] basis-full")}>
          {job !== "failed" && (
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {fmt(t.lineageAttempt, { attempt: 2, total: 2 })} · {fmt(t.lineageContinuedFromStep, { step: t.nodeVerify, attempt: 1 })}
              </span>
            </span>
          )}
          {job === "retrying" && running && (
            <span className="hidden min-w-0 flex-1 basis-32 items-center gap-1.5 sm:flex">
              <RailTrack running className="w-8 shrink-0" />
              <span className="truncate">{fmt(t.phaseActivity, { phase: t[NODES[running.node].label], activity: activityText(t, running.activity) })}</span>
            </span>
          )}
        </div>
      </div>

      <div
        id={`${baseId}-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${tab}`}
        data-run-panel=""
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {tab === "failure" && <FailurePanel state={state} run={run} act={act} reducedMotion={reducedMotion} />}
        {tab === "graph" && <GraphPanel state={state} />}
        {tab === "detail" && <LogDetailPanel steps={steps} live={job === "retrying"} />}
      </div>
    </section>
  );
}

function Metric({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="rounded-lg bg-app-line/5 px-2.5 py-1.5">
      <p className="text-[11px] text-app-muted">{label}</p>
      <p className={cn("text-[13px] font-semibold tabular-nums text-app-fg", valueClass)}>{value}</p>
    </div>
  );
}

// ── Failure reasons ──────────────────────────────────────────────────────────

const RISK: Record<"low" | "medium", { label: TextKey; look: string }> = {
  low: { label: "riskLow", look: "border-app-success/40 text-app-success" },
  medium: { label: "riskMedium", look: "border-app-warning/40 text-app-warning" },
};

function FailurePanel({ state, run, act, reducedMotion }: { state: State; run: RunSample; act: (a: Action) => void; reducedMotion: boolean }) {
  const { t, stamp } = useReplica();
  const headingId = useId();
  const analysisRef = useRef<HTMLDivElement>(null);
  // Bring the AI reading into view when it starts and when it lands.
  useEffect(() => {
    if (state.analysis === "idle") return;
    const el = analysisRef.current;
    const box = el?.closest<HTMLElement>("[data-run-panel]");
    if (el && box) box.scrollTop = Math.max(0, el.offsetTop - 8);
  }, [state.analysis]);

  const remedies: { id: string; label: string; consequence: string; icon: typeof Play; primary: boolean; run: () => void }[] = [
    {
      id: "continue",
      label: fmt(t.remedyContinueFrom, { phase: t.nodeVerify }),
      consequence: t.consequenceContinue,
      icon: Play,
      primary: true,
      run: () => act({ type: "retry", fix: "wait" }),
    },
    {
      id: "open-logs",
      label: t.remedyOpenLogs,
      consequence: t.consequenceOpenLogs,
      icon: ScrollText,
      primary: false,
      run: () => act({ type: "tab", tab: "detail" }),
    },
  ];

  return (
    <div className="space-y-3 p-3">
      {/* The app's own diagnosis: what failed, why, where, and what it can run. */}
      <section aria-labelledby={headingId} className="space-y-2.5 rounded-lg border border-app-danger/40 bg-app-danger/5 px-3.5 py-3">
        <div className="flex items-start gap-2.5">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-app-danger" aria-hidden="true" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <p id={headingId} className="text-[13px] font-semibold text-app-fg">
              {fmt(t.headline, { phase: t.nodeVerify, count: 1 })}
            </p>
            <p className="text-[12px] text-app-muted">{t.why}</p>
            <p className="text-[11px] text-app-muted">{t.failDetail}</p>
            <dl aria-label={t.factsLabel} className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px]">
              {[
                [t.factStep, t.nodeVerify],
                [t.factAttempt, "2"],
                [t.factTime, stamp(FAILED_AT)],
              ].map(([term, value]) => (
                <div key={term} className="flex items-baseline gap-1.5">
                  <dt className="text-app-muted">{term}</dt>
                  <dd className="tabular-nums text-app-fg">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div role="group" aria-label={t.remediesLabel} className="flex flex-wrap items-start gap-x-3 gap-y-2">
          {remedies.map((remedy) => {
            const Icon = remedy.icon;
            return (
              <div key={remedy.id} className="flex max-w-[17rem] flex-col items-start gap-1">
                <AppButton variant={remedy.primary ? "primary" : "outline"} aria-describedby={`${headingId}-${remedy.id}`} onClick={remedy.run}>
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {remedy.label}
                </AppButton>
                <span id={`${headingId}-${remedy.id}`} className="text-[11px] text-app-muted">
                  {remedy.consequence}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div ref={analysisRef}>
        {state.analysis === "idle" && (
          <section className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-app-line/15 px-3.5 py-2.5 text-[12px]">
            <Sparkles className="h-4 w-4 shrink-0 text-app-primary" aria-hidden="true" />
            <p className="min-w-[12rem] flex-1 text-app-muted">{t.analysisOffer}</p>
            <AppButton onClick={() => act({ type: "analyze" })}>
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {t.analysisRun}
            </AppButton>
          </section>
        )}
        {state.analysis === "running" && (
          <section role="status" className="space-y-2 rounded-lg border border-app-line/10 px-3.5 py-3 text-[12px] text-app-muted">
            <RailTrack running={!reducedMotion} className="w-24" />
            <p>{t.analysisRunning}</p>
          </section>
        )}
        {state.analysis === "ready" && (
          <section aria-label={t.analysisTitle} className="space-y-2.5 rounded-lg border border-app-line/10 bg-app-card px-3.5 py-3">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-app-primary" aria-hidden="true" />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="flex flex-wrap items-center gap-2 text-[11px] text-app-muted">
                  <span className="font-medium">{t.analysisTitle}</span>
                  <span className="rounded-full border border-app-line/15 px-1.5">{t.analysisCategoryTests}</span>
                  <span>{fmt(t.analysisFailedStep, { step: "verify" })}</span>
                </p>
                <p className="text-[13px] font-semibold text-app-fg">{t.aiTitle}</p>
                <p className="text-[12px] text-app-fg">{t.aiBody}</p>
              </div>
            </div>
            <section aria-label={t.resolutionTitle} className="space-y-2 pl-[26px]">
              <div>
                <p className="text-[12px] font-medium text-app-fg">{t.resolutionTitle}</p>
                <p className="text-[11px] text-app-muted">{t.resolutionIntro}</p>
              </div>
              <ul className="space-y-1.5">
                {(Object.keys(OPTIONS) as Fix[]).map((id) => {
                  const option = OPTIONS[id];
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => act({ type: "retry", fix: id })}
                        className={cn(
                          "flex w-full flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left transition-colors",
                          FOCUS,
                          option.recommended ? "border-app-primary/50 bg-app-primary/5 hover:bg-app-primary/10" : "border-app-line/15 bg-app-bg hover:bg-app-surface",
                        )}
                      >
                        <span className="flex w-full flex-wrap items-center gap-2">
                          <span className="text-[12px] font-medium text-app-fg">{t[option.label]}</span>
                          {option.recommended && <span className="rounded-full border border-app-primary/40 px-1.5 text-[11px] text-app-primary">{t.resolutionRecommended}</span>}
                          <span className={cn("rounded-full border px-1.5 text-[11px]", RISK[option.risk].look)}>{t[RISK[option.risk].label]}</span>
                        </span>
                        <span className="text-[11px] text-app-muted">{fmt(t[option.does], { file: run.testFile.replace("e2e/", "") })}</span>
                        <span className="flex items-start gap-1 text-[11px] text-app-muted">
                          <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>
                            <span className="font-medium">{t.resolutionWhatMayHappen}</span> {t[option.consequence]}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
            <details className="pl-[26px]">
              <summary className="cursor-pointer text-[11px] font-medium text-app-muted hover:text-app-fg">{t.analysisEvidence}</summary>
              <pre className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-md border border-app-line/10 bg-app-bg px-3 py-2 font-mono text-[11px] leading-relaxed text-app-fg">
                {run.evidence.join("\n")}
              </pre>
            </details>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-app-muted">
              <span className="min-w-[12rem] flex-1">{fmt(t.analysisBy, { model: "claude/sonnet" })}</span>
              <AppButton variant="ghost" className="ml-auto h-6 px-2 py-0 font-medium" onClick={() => act({ type: "analyze" })}>
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                {t.analysisRegenerate}
              </AppButton>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// ── Execution graph ──────────────────────────────────────────────────────────

function graphStates(state: State): Record<NodeId, { state: StepState; attempts: number }> {
  if (state.job === "failed") {
    return {
      architect: { state: "ok", attempts: 1 },
      developer: { state: "ok", attempts: 1 },
      verify: { state: "failed", attempts: 2 },
      fixer: { state: "ok", attempts: 1 },
      reviewer: { state: "pending", attempts: 0 },
      archive: { state: "pending", attempts: 0 },
    };
  }
  const s = state.job === "completed" ? RETRY_STEPS : state.retryStep;
  const at = (from: number, until: number): StepState => (s < from ? "pending" : s < until ? "running" : "ok");
  return {
    architect: { state: "ok", attempts: 1 },
    developer: { state: "ok", attempts: 1 },
    fixer: { state: at(1, 3), attempts: 1 },
    verify: { state: at(3, 4), attempts: s >= 3 ? 1 : 0 },
    reviewer: { state: at(4, 5), attempts: s >= 4 ? 1 : 0 },
    archive: { state: at(5, 6), attempts: s >= 5 ? 1 : 0 },
  };
}

const NODE_LOOK: Record<StepState, { box: string; text: string }> = {
  ok: { box: "border-2 border-app-success bg-app-success/10", text: "text-app-success" },
  failed: { box: "border-2 border-app-danger bg-app-danger/10", text: "text-app-danger" },
  running: { box: "border-2 border-app-info bg-app-info/10", text: "text-app-info" },
  // Unvisited: a dashed hairline and muted text, never a faded node.
  pending: { box: "border border-dashed border-app-line/25 bg-app-bg", text: "text-app-muted" },
};

const LEGEND: { state: StepState | "paused"; label: TextKey; dot: string }[] = [
  { state: "running", label: "stateRunning", dot: "bg-app-info" },
  { state: "ok", label: "stateOk", dot: "bg-app-success" },
  { state: "failed", label: "stateFailed", dot: "bg-app-danger" },
  { state: "paused", label: "statePaused", dot: "bg-app-warning" },
];

/** A walked edge is solid in the done colour, a live one in the running colour, an unwalked one dashed. */
function edgeLook(from: StepState, to: StepState): string {
  if (from === "pending" || to === "pending") return "border-dashed border-app-line/25";
  return to === "running" ? "border-app-info" : "border-app-success";
}

function GraphNode({ id, node }: { id: NodeId; node: { state: StepState; attempts: number } }) {
  const { t } = useReplica();
  const look = NODE_LOOK[node.state];
  const visited = node.state !== "pending";
  return (
    <div data-node={id} data-state={node.state} className={cn("w-[172px] shrink-0 rounded-[10px] px-2.5 py-1.5 transition-colors duration-500", look.box)}>
      <strong className={cn("flex items-center gap-2 text-[12px] leading-tight", visited ? "font-semibold text-app-fg" : "font-medium text-app-muted")}>
        <StateGlyph state={node.state} />
        <span className="min-w-0 truncate">{t[NODES[id].label]}</span>
      </strong>
      <span className="mt-1 flex items-center gap-1.5 text-[10.5px] text-app-muted">
        <span className="min-w-0 truncate">{t[NODES[id].kind]}</span>
        <span aria-hidden="true">·</span>
        <span className={cn("shrink-0", visited && look.text)}>{t[STATE_NAME[node.state]]}</span>
        {node.attempts > 1 && <span className="ml-auto rounded-full bg-app-surface px-1.5 tabular-nums">×{node.attempts}</span>}
      </span>
    </div>
  );
}

function GraphPanel({ state }: { state: State }) {
  const { t } = useReplica();
  const [pathOnly, setPathOnly] = useState(false);
  const canvas = useRef<HTMLDivElement>(null);
  const states = graphStates(state);
  const shown = (id: NodeId) => !pathOnly || states[id].state !== "pending";
  const path = MAIN_PATH.filter(shown);
  // Follow the run: keep the step that is running (or failed) in view.
  const focus = (Object.keys(states) as NodeId[]).find((id) => states[id].state === "running") ?? (Object.keys(states) as NodeId[]).find((id) => states[id].state === "failed");
  useEffect(() => {
    const box = canvas.current;
    const el = focus ? box?.querySelector<HTMLElement>(`[data-node="${focus}"]`) : null;
    if (box) box.scrollTop = el ? Math.max(0, el.offsetTop - 44) : box.scrollHeight;
  }, [focus, pathOnly]);

  return (
    <div className="flex h-full min-h-0 flex-col px-3 pb-3">
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 py-1.5">
        <ul className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-app-muted" aria-label={t.graphLegend}>
          {LEGEND.map((item) => (
            <li key={item.state} className="flex items-center gap-1.5">
              <span className={cn("h-1.5 w-1.5 rounded-full", item.dot)} aria-hidden="true" />
              {t[item.label]}
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-pressed={pathOnly}
          onClick={() => setPathOnly((on) => !on)}
          className={cn(
            "inline-flex h-7 items-center rounded-md px-2 text-[11.5px] font-medium transition-colors",
            FOCUS,
            pathOnly ? "bg-app-surface text-app-fg" : "text-app-muted hover:bg-app-surface hover:text-app-fg",
          )}
        >
          <Route className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          {t.graphPathOnly}
        </button>
      </div>
      <div ref={canvas} className="relative min-h-0 flex-1 overflow-auto rounded-lg border border-app-line/10 bg-app-card/40 p-3">
        <ol aria-label={t.runtimeGraph} className="flex w-max flex-col items-start lg:mx-auto">
          {path.map((id, i) => (
            <li key={id} className="flex flex-col items-start">
              {i > 0 && (
                <span className="ml-[85px] flex h-4 items-center" aria-hidden="true">
                  <span className={cn("h-full border-l-2", edgeLook(states[path[i - 1]].state, states[id].state))} />
                  {path[i - 1] === "verify" && <span className="ml-2 whitespace-nowrap text-[9.5px] text-app-muted">{t.outcomePass}</span>}
                </span>
              )}
              <div className="flex items-center">
                <GraphNode id={id} node={states[id]} />
                {id === "verify" && shown("fixer") && (
                  <>
                    <span className="flex min-w-[68px] flex-col items-center" aria-hidden="true">
                      <span className="whitespace-nowrap px-1 text-[9.5px] leading-none text-app-muted">{t.outcomeFail}</span>
                      <span className={cn("mt-1 w-full border-t-2", edgeLook(states.fixer.state, states.fixer.state))} />
                    </span>
                    <GraphNode id="fixer" node={states.fixer} />
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// ── Log detail ───────────────────────────────────────────────────────────────

const LINE_TONE: Record<LineTone, string> = { info: "text-app-soft", error: "text-app-danger", success: "text-app-success" };

const STEP_BORDER: Record<StepState, string> = {
  running: "border-app-info/40",
  failed: "border-app-danger/30",
  ok: "border-app-line/10",
  pending: "border-app-line/10",
};

function LogDetailPanel({ steps, live }: { steps: LogStep[]; live: boolean }) {
  const { t } = useReplica();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const lineCount = sum(steps.map((s) => s.lines.length));
  const end = useRef<HTMLDivElement>(null);
  // Follow the live step.
  useEffect(() => {
    const box = end.current?.closest<HTMLElement>("[data-run-panel]");
    if (box && live) box.scrollTop = box.scrollHeight;
  }, [lineCount, live]);

  return (
    <div className="p-2 text-[12px]">
      <p className="px-1 text-right text-[11px] tabular-nums text-app-muted">
        {fmt(t.logLineCount, { filtered: lineCount, total: lineCount })}
      </p>
      {steps.map((step, i) => {
        // The step that failed or is running, and the last one, start open.
        const open = toggled[step.key] ?? (step.state !== "ok" || i === steps.length - 1);
        const bodyId = `log-step-${step.key}`;
        return (
          <div key={step.key} className={cn("mt-2 overflow-hidden rounded-md border", STEP_BORDER[step.state])}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => setToggled((prev) => ({ ...prev, [step.key]: !open }))}
              className={cn(
                "flex w-full min-w-0 items-center gap-2 border-b bg-app-primary/5 px-3 py-2 text-left transition-colors hover:bg-app-primary/10",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-app-primary/70",
                step.state === "failed" ? "border-app-danger/20" : "border-app-primary/20",
              )}
            >
              <ChevronRight className={cn("h-3 w-3 shrink-0 text-app-muted transition-transform duration-150", open && "rotate-90")} aria-hidden="true" />
              <span className="w-5 shrink-0 text-right font-mono text-[11px] tabular-nums text-app-muted">{i + 1}</span>
              <Square className="h-3.5 w-3.5 shrink-0 text-app-fg" aria-hidden="true" />
              <span className="truncate text-[12px] font-semibold leading-none text-app-fg">{t[NODES[step.node].label]}</span>
              {step.state === "running" ? (
                <span className="flex min-w-0 max-w-[40%] shrink-0 items-center gap-1.5">
                  <LiveDot tone="info" small />
                  <span className="truncate text-[11px] text-app-muted motion-safe:animate-pulse">{activityText(t, step.activity)}</span>
                </span>
              ) : (
                <StateGlyph state={step.state} />
              )}
              <span className="sr-only">{t[STATE_NAME[step.state]]}</span>
              <span className="flex-1" />
              {step.state !== "running" && step.duration && <span className="shrink-0 font-mono text-[11px] tabular-nums text-app-muted">{step.duration}</span>}
              <span className="shrink-0 text-[11px] text-app-muted">{plural(step.lines.length, t.phaseLinesOne, t.phaseLinesOther)}</span>
            </button>
            {open && (
              <ol id={bodyId} className="space-y-0.5 bg-app-line/[0.03] px-3 py-2 font-mono text-[11px] leading-relaxed">
                {step.lines.map(([time, tone, text]) => (
                  <li key={time} className="flex gap-2">
                    <span className="shrink-0 tabular-nums text-app-muted">{time}</span>
                    <span className={cn("min-w-0 break-words", LINE_TONE[tone])}>{text}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        );
      })}
      {live && !steps.some((s) => s.state === "running") && (
        <p className="mt-2 flex items-center gap-2 px-3 py-1 text-[11px] italic text-app-muted" aria-live="polite">
          <LiveDot tone="info" small />
          {t.waiting}
        </p>
      )}
      <div ref={end} aria-hidden="true" />
    </div>
  );
}
