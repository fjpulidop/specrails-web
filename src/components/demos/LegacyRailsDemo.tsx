import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowRightCircle,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  CircleSlash,
  Clock3,
  DollarSign,
  Eye,
  FileText,
  Hammer,
  Repeat,
  GitBranch,
  GitPullRequest,
  GripVertical,
  Info,
  Layers,
  MessageSquare,
  MoreHorizontal,
  CircleAlert,
  Pause,
  Play,
  Plus,
  Rocket,
  ScrollText,
  Search,
  SignalHigh,
  SignalLow,
  SignalMedium,
  SlidersHorizontal,
  Square,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppWindow, LiveDot, RailMark, RailTrack } from "@/components/demos/AppFrame";
import { en, loaders, type RailsText } from "@/components/demos/i18n/rails";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { useDemoWorld, WORLD_SPECS, worldSpec, type DemoWorld, type SpecPriority, type WorldRun, type WorldRunState, type WorldSpec } from "@/components/demos/world";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Board mode replica (desktop DashboardPage: SpecsBoard | RailsBoard). Specs
 * move onto rails by drag and drop or through the card's "Move to rail"
 * popover; a rail stacks several specs and a drop on a running rail queues.
 * "Launch all" asks first (LaunchAllDialog). A launched rail shows the travelling RailTrack and its
 * live counters; when the run ends the rail goes back to idle, its spec returns to Specs
 * as "On review" and the rail carries the delivery strip
 * (Ready for review -> Draft PR -> PR ready -> merged into Done). A PR that
 * awaits review arrives once: the mark runs into rest and a check draws in
 * (DeliveryArrival).
 *
 * Hairlines: the app's `border` is white at 9%, and its `border-border/NN`
 * utilities scale that alpha, so `/60` is ~5%, `/40` ~3.5% and `/30` ~3% here.
 * Radii are the app's own scale, written out: control 6px, card 10px, panel 14px.
 *
 * The backlog is the shared world's (world.tsx): the board opens with whatever
 * the visitor already did in another scene (a run on its rail, a delivery
 * waiting, a merged spec in Done) and reports every transition made here.
 * Every string follows the site's language (i18n/rails).
 */

type Priority = SpecPriority;
type Spec = WorldSpec;

const SPECS = WORLD_SPECS;
const SPEC_BY_ID = new Map(SPECS.map((spec) => [spec.id, spec]));

/** The spec's title in the site's language (the tables carry one per canonical spec). */
const specTitle = (t: RailsText, spec: Spec) => (t as unknown as Record<string, string | undefined>)[`specTitle_${spec.id}`] ?? spec.title;

/** `{{count}}` strings come in the app's two forms (`_one` / `_other`). */
type PluralKey = { [K in keyof RailsText]: K extends `${infer Base}_other` ? Base : never }[keyof RailsText];
function plural(t: RailsText, base: PluralKey, count: number, values: Record<string, string | number> = {}) {
  return fmt(t[`${base}_${count === 1 ? "one" : "other"}`], { count, ...values });
}

const railName = (t: RailsText, index: number) => fmt(t.railName, { n: index + 1 });

/** The rail's Loop picker: Implement is the only built-in; the rest are the project's own published loops. */
const LOOPS = [
  { id: "implement", custom: false },
  { id: "e2e", custom: true },
  { id: "bugfix", custom: true },
] as const;
type Loop = (typeof LOOPS)[number]["id"];

/** Each rail runs at its own pace (ms from launch to "Ready for review"). */
const RAIL_DURATION_MS = [5200, 6100, 6900] as const;
const TICK_MS = 100;
const BASE_DONE = 11;
const BASE_ALL = 31;
const TOAST_MS = 3200;
/** A launch takes at most this many specs per rail. */
const MAX_SPECS_PER_LAUNCH = 3;

type RailStatus = "idle" | "running";
/** The delivery strip a rail carries after its run ends (desktop RailPrDecisionStrip). */
type DeliveryStage = "on_review" | "pr_draft" | "pr_ready" | "stopped";

interface Delivery {
  /** The specs the run worked on ("#142, #143 · Ready for review"). */
  specs: number[];
  stage: DeliveryStage;
  pr: number | null;
  /** Where a stopped run was (Continue picks it up there). */
  progress: number;
}

interface Rail {
  /** Specs stacked on the rail, in drop order. A drop on a running rail queues behind its run. */
  specs: number[];
  /** The specs the active run took at launch (empty while idle). */
  runSpecs: number[];
  status: RailStatus;
  /** The run waits at its provider's usage limit: on the rail, not working. */
  held: boolean;
  /** 0..1 while running. */
  progress: number;
  loop: Loop;
  delivery: Delivery | null;
}

interface RailsState {
  rails: Rail[];
  done: number[];
  rocketPressed: boolean;
  /** The "Launch all rails" confirmation is open. */
  confirmingLaunchAll: boolean;
  toast: Toast | null;
}

type ToastKind =
  | "moved"
  | "queued"
  | "runningStopFirst"
  | "removed"
  | "launched"
  | "cap"
  | "launchAll"
  | "launchAllFailed"
  | "stopped"
  | "completed"
  | "merged";

/** The app's toast types (sonner): each carries its own glyph, and all but the plain one tint the border. */
type ToastTone = "success" | "info" | "error";
const TOAST_TONE: Record<ToastKind, ToastTone> = {
  moved: "success",
  queued: "info",
  runningStopFirst: "error",
  removed: "success",
  launched: "success",
  cap: "error",
  launchAll: "success",
  launchAllFailed: "error",
  stopped: "info",
  completed: "info",
  merged: "success",
};

const TOAST_BORDER: Record<ToastTone, string> = {
  success: "border-app-success/40",
  info: "border-app-info/40",
  error: "border-app-danger/40",
};
const TOAST_GLYPH: Record<ToastTone, LucideIcon> = { success: CheckCircle2, info: Info, error: CircleAlert };

function ToastGlyph({ tone }: { tone: ToastTone }) {
  const Icon = TOAST_GLYPH[tone];
  return <Icon className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />;
}

/** What happened, not its words: the toast is worded in the site's language when it renders. */
interface Toast {
  id: number;
  kind: ToastKind;
  /** Rail index the toast names. */
  rail?: number;
  count?: number;
  loop?: Loop;
}

type RailsAction =
  | { type: "assign"; spec: number; rail: number }
  | { type: "unassign"; rail: number; spec: number }
  | { type: "setLoop"; rail: number; loop: Loop }
  | { type: "launch"; rail: number }
  | { type: "openLaunchAll" }
  | { type: "cancelLaunchAll" }
  | { type: "launchAll" }
  | { type: "stop"; rail: number }
  | { type: "createPr"; rail: number }
  | { type: "publish"; rail: number }
  | { type: "verify"; rail: number }
  | { type: "continue"; rail: number }
  | { type: "discard"; rail: number }
  | { type: "pressRocket" }
  | { type: "tick"; ms: number }
  | { type: "interact" };

const EMPTY_RAIL: Rail = { specs: [], runSpecs: [], status: "idle", held: false, progress: 0, loop: "implement", delivery: null };

const INITIAL: RailsState = {
  rails: [EMPTY_RAIL, EMPTY_RAIL, EMPTY_RAIL],
  done: [],
  rocketPressed: false,
  confirmingLaunchAll: false,
  toast: null,
};

/** Where a run that was already under way elsewhere stands when the board opens. */
const HYDRATED_RUN_PROGRESS = 0.35;
/** The furthest rail the world can ask for (rails past the first three are added for it). */
const MAX_HYDRATED_RAIL = 5;

const DELIVERY_STAGE: Partial<Record<WorldRunState, DeliveryStage>> = { review: "on_review", draft: "pr_draft", ready: "pr_ready", stopped: "stopped" };
const WORLD_STATE: Record<DeliveryStage, WorldRunState> = { on_review: "review", pr_draft: "draft", pr_ready: "ready", stopped: "stopped" };
/** Runs take their rail first; deliveries follow in the order they are decided. */
const HYDRATION_ORDER: WorldRunState[] = ["running", "held", "review", "draft", "ready", "stopped"];

/** One thing a rail carries when the board opens: a run, or a delivery at one stage. */
interface HydratedUnit {
  state: WorldRunState;
  rail: number;
  specs: number[];
}

const deliveryPr = (specs: number[]) => worldSpec(specs[0])?.pr ?? null;

/**
 * The board as the visitor left the world: each spec with a run is on its rail
 * in that state, a merged one is in Done, and the rest are still in Specs. A
 * rail carries one run or one delivery, so when the world puts two different
 * things on the same rail the later one takes the next free rail (a new one if
 * the three are taken).
 */
function hydrate(world: DemoWorld): RailsState {
  const runs = SPECS.flatMap((spec) => {
    const run = world.runs[spec.id];
    return run ? [{ id: spec.id, run }] : [];
  });
  if (runs.length === 0) return INITIAL;

  const units = new Map<string, HydratedUnit>();
  for (const state of HYDRATION_ORDER) {
    for (const { id, run } of runs) {
      if (run.state !== state) continue;
      const asked = Number.isFinite(run.rail) ? Math.round(run.rail) - 1 : 0;
      const rail = Math.min(MAX_HYDRATED_RAIL, Math.max(0, asked));
      const key = `${state}:${rail}`;
      const unit = units.get(key);
      if (unit) unit.specs.push(id);
      else units.set(key, { state, rail, specs: [id] });
    }
  }

  const rails: Rail[] = INITIAL.rails.slice();
  // Whoever asked for a rail first keeps it; the ones left over take the free rails after everyone is seated.
  const seats = new Map<number, HydratedUnit>();
  const displaced = [...units.values()].filter((unit) => {
    if (seats.has(unit.rail)) return true;
    seats.set(unit.rail, unit);
    return false;
  });
  for (const unit of displaced) {
    let index = 0;
    while (seats.has(index)) index += 1;
    seats.set(index, unit);
  }
  for (const [index, unit] of seats) {
    while (rails.length <= index) rails.push(EMPTY_RAIL);
    const stage = DELIVERY_STAGE[unit.state];
    rails[index] = stage
      ? {
          ...EMPTY_RAIL,
          delivery: {
            specs: unit.specs,
            stage,
            pr: stage === "pr_draft" || stage === "pr_ready" ? deliveryPr(unit.specs) : null,
            progress: stage === "stopped" ? HYDRATED_RUN_PROGRESS : 1,
          },
        }
      : { ...EMPTY_RAIL, specs: unit.specs, runSpecs: unit.specs, status: "running", held: unit.state === "held", progress: HYDRATED_RUN_PROGRESS };
  }
  return { ...INITIAL, rails, done: runs.filter(({ run }) => run.state === "merged").map(({ id }) => id) };
}

/** Where every spec's run stands on this board, as the world records it (no entry: still in the backlog). */
function boardRuns(state: RailsState): Map<number, { state: WorldRunState; rail: number | null }> {
  const runs = new Map<number, { state: WorldRunState; rail: number | null }>();
  state.rails.forEach((rail, i) => {
    rail.runSpecs.forEach((id) => runs.set(id, { state: rail.held ? "held" : "running", rail: i + 1 }));
    rail.delivery?.specs.forEach((id) => runs.set(id, { state: WORLD_STATE[rail.delivery!.stage], rail: i + 1 }));
  });
  // A merged spec keeps the rail it was delivered from (the caller remembers it).
  state.done.forEach((id) => runs.set(id, { state: "merged", rail: null }));
  return runs;
}

/** The specs the script picks up, each with the rail it prefers. */
const SCRIPT_ASSIGNMENTS = [
  [142, 0],
  [143, 1],
  [144, 2],
] as const;

/**
 * The autoplay: put #142, #143 and #144 on a rail each and launch them all.
 * From a board the visitor already worked on it only does what is left: a spec
 * that has a run is skipped, a busy rail is left alone, and when nothing is
 * left the script is empty (the visitor's state stands).
 */
function buildScript(initial: RailsState, world: DemoWorld): DemoStep<RailsAction>[] {
  const free = initial.rails.map((rail) => rail.status === "idle" && rail.delivery === null && rail.specs.length === 0);
  const steps: DemoStep<RailsAction>[] = [];
  let at = 800;
  for (const [spec, preferred] of SCRIPT_ASSIGNMENTS) {
    if (world.runs[spec]) continue;
    const rail = free[preferred] ? preferred : free.indexOf(true);
    if (rail < 0) continue;
    free[rail] = false;
    steps.push({ at, action: { type: "assign", spec, rail } });
    at += 700;
  }
  if (steps.length === 0) return steps;
  const rocket = at + 500;
  return [
    ...steps,
    { at: rocket, action: { type: "pressRocket" } },
    { at: rocket + 350, action: { type: "openLaunchAll" } },
    { at: rocket + 1800, action: { type: "launchAll" } },
  ];
}

/** A rail with a delivery waiting for a decision does not launch new work. */
const canLaunch = (rail: Rail) => rail.specs.length > 0 && rail.status === "idle" && rail.delivery === null;
const withinCap = (rail: Rail) => rail.specs.length <= MAX_SPECS_PER_LAUNCH;
const onReview = (rails: Rail[], spec: number) => rails.some((rail) => rail.delivery?.stage !== "stopped" && rail.delivery?.specs.includes(spec));
const inRun = (rails: Rail[], spec: number) => rails.some((rail) => rail.runSpecs.includes(spec));

function launched(rail: Rail): Rail {
  return { ...rail, status: "running", held: false, progress: 0, runSpecs: rail.specs };
}

function withToast(state: RailsState, kind: ToastKind, extra: Omit<Toast, "id" | "kind"> = {}): RailsState {
  return { ...state, toast: { id: (state.toast?.id ?? 0) + 1, kind, ...extra } };
}

/** The toast's words, as the app's own toasts say them. */
function toastCopy(t: RailsText, toast: Toast): { text: string; description?: string } {
  const rail = railName(t, toast.rail ?? 0);
  const count = toast.count ?? 0;
  switch (toast.kind) {
    case "moved":
      return { text: fmt(t.toastMovedToRail, { rail }) };
    case "queued":
      return { text: fmt(t.toastQueuedOnRail, { rail }), description: t.toastQueuedDescription };
    case "runningStopFirst":
      return { text: fmt(t.toastRunningStopFirst, { rail }) };
    case "removed":
      return { text: fmt(t.toastRemovedFromRail, { rail }) };
    case "launched":
      return {
        text: fmt(t.toastRailLaunched, { rail }),
        // The app names the rail's mode here, as its raw value (`implement` or `loop`).
        description: plural(t, "toastLaunchDescription", count, { mode: (toast.loop ?? "implement") === "implement" ? "implement" : "loop" }),
      };
    case "cap":
      return { text: fmt(t.toastLaunchCap, { count, max: MAX_SPECS_PER_LAUNCH }) };
    case "launchAll":
      return { text: plural(t, "toastLaunchAllSummary", count) };
    case "launchAllFailed":
      return { text: t.toastLaunchAllFailed };
    case "stopped":
      return { text: fmt(t.toastRailStopped, { rail }) };
    case "completed":
      return { text: fmt(t.toastRailCompleted, { n: (toast.rail ?? 0) + 1 }) };
    case "merged":
      return { text: t.toastMerged };
  }
}

function mapRail(state: RailsState, index: number, update: (rail: Rail) => Rail): RailsState {
  return { ...state, rails: state.rails.map((rail, i) => (i === index ? update(rail) : rail)) };
}

function reducer(state: RailsState, action: RailsAction): RailsState {
  switch (action.type) {
    case "assign": {
      const target = state.rails[action.rail];
      if (!target || state.done.includes(action.spec) || !SPEC_BY_ID.has(action.spec)) return state;
      if (target.specs.includes(action.spec) || onReview(state.rails, action.spec)) return state;
      // A spec leaves a rail only while that rail is idle (stop it first).
      if (state.rails.some((rail) => rail.status === "running" && rail.specs.includes(action.spec))) return state;
      // The drop adds to the rail's stack. A stopped run of this spec is superseded by the new assignment.
      const rails = state.rails.map((rail, i): Rail => {
        let delivery = rail.delivery;
        if (delivery?.stage === "stopped" && delivery.specs.includes(action.spec)) {
          const rest = delivery.specs.filter((id) => id !== action.spec);
          delivery = rest.length ? { ...delivery, specs: rest } : null;
        }
        const specs = i === action.rail ? [...rail.specs, action.spec] : rail.specs.filter((id) => id !== action.spec);
        return specs.length === rail.specs.length && delivery === rail.delivery ? rail : { ...rail, specs, delivery };
      });
      return withToast({ ...state, rails }, target.status === "running" ? "queued" : "moved", { rail: action.rail });
    }
    case "unassign": {
      const target = state.rails[action.rail];
      if (!target || !target.specs.includes(action.spec)) return state;
      if (target.status === "running") return withToast(state, "runningStopFirst", { rail: action.rail });
      return withToast(
        mapRail(state, action.rail, (rail) => ({ ...rail, specs: rail.specs.filter((id) => id !== action.spec) })),
        "removed",
        { rail: action.rail },
      );
    }
    case "setLoop":
      return mapRail(state, action.rail, (rail) => ({ ...rail, loop: action.loop }));
    case "launch": {
      const target = state.rails[action.rail];
      if (!target || !canLaunch(target)) return state;
      if (!withinCap(target)) return withToast(state, "cap", { count: target.specs.length });
      return withToast(mapRail(state, action.rail, launched), "launched", { rail: action.rail, loop: target.loop, count: target.specs.length });
    }
    case "openLaunchAll":
      return state.rails.some(canLaunch) ? { ...state, rocketPressed: false, confirmingLaunchAll: true } : { ...state, rocketPressed: false };
    case "cancelLaunchAll":
      return { ...state, confirmingLaunchAll: false };
    case "launchAll": {
      const starts = (rail: Rail) => canLaunch(rail) && withinCap(rail);
      const count = state.rails.filter(starts).length;
      const next = { ...state, rocketPressed: false, confirmingLaunchAll: false, rails: state.rails.map((rail) => (starts(rail) ? launched(rail) : rail)) };
      return count > 0 ? withToast(next, "launchAll", { count }) : withToast(next, "launchAllFailed");
    }
    case "stop": {
      const target = state.rails[action.rail];
      if (!target || target.status !== "running") return state;
      const delivery: Delivery = { specs: target.runSpecs, stage: "stopped", pr: null, progress: target.progress };
      // The run's specs go back to Specs; anything queued behind it stays on the rail.
      return withToast(
        mapRail(state, action.rail, (rail) => ({
          ...rail,
          specs: rail.specs.filter((id) => !rail.runSpecs.includes(id)),
          runSpecs: [],
          status: "idle",
          held: false,
          progress: 0,
          delivery,
        })),
        "stopped",
        { rail: action.rail },
      );
    }
    case "createPr": {
      const delivery = state.rails[action.rail]?.delivery;
      if (!delivery || delivery.stage !== "on_review") return state;
      // The PR is the one the world gives this spec, so every scene shows the same number.
      return mapRail(state, action.rail, (rail) => ({ ...rail, delivery: { ...delivery, stage: "pr_draft", pr: deliveryPr(delivery.specs) } }));
    }
    case "publish": {
      const delivery = state.rails[action.rail]?.delivery;
      if (!delivery || delivery.stage !== "pr_draft") return state;
      return mapRail(state, action.rail, (rail) => ({ ...rail, delivery: { ...delivery, stage: "pr_ready" } }));
    }
    case "verify": {
      const delivery = state.rails[action.rail]?.delivery;
      if (!delivery || delivery.stage !== "pr_ready") return state;
      return withToast(
        { ...mapRail(state, action.rail, (rail) => ({ ...rail, delivery: null })), done: [...state.done, ...delivery.specs] },
        "merged",
      );
    }
    case "continue": {
      const target = state.rails[action.rail];
      const delivery = target?.delivery;
      if (!target || !delivery || delivery.stage !== "stopped" || target.status !== "idle") return state;
      // Same worktree, from where it stopped; specs dropped on the rail meanwhile stay queued behind it.
      return mapRail(state, action.rail, (rail) => ({
        ...rail,
        specs: [...delivery.specs, ...rail.specs],
        runSpecs: delivery.specs,
        status: "running",
        held: false,
        progress: delivery.progress,
        delivery: null,
      }));
    }
    case "discard": {
      const delivery = state.rails[action.rail]?.delivery;
      if (!delivery || delivery.stage !== "stopped") return state;
      return mapRail(state, action.rail, (rail) => ({ ...rail, delivery: null }));
    }
    case "pressRocket":
      return { ...state, rocketPressed: true };
    case "tick": {
      let changed = false;
      let completed = -1;
      const rails = state.rails.map((rail, i): Rail => {
        // A run held at its provider's limit is on the rail but not working.
        if (rail.status !== "running" || rail.held) return rail;
        changed = true;
        const progress = rail.progress + action.ms / RAIL_DURATION_MS[i % RAIL_DURATION_MS.length];
        if (progress < 1) return { ...rail, progress };
        // Run finished: the rail is idle again, its specs go back to Specs on review; queued specs stay.
        completed = i;
        return {
          ...rail,
          specs: rail.specs.filter((id) => !rail.runSpecs.includes(id)),
          runSpecs: [],
          status: "idle",
          held: false,
          progress: 0,
          delivery: { specs: rail.runSpecs, stage: "on_review", pr: null, progress: 1 },
        };
      });
      if (!changed) return state;
      return completed >= 0 ? withToast({ ...state, rails }, "completed", { rail: completed }) : { ...state, rails };
    }
    case "interact":
      return state;
  }
}

/** Live counters of a running rail (desktop RailExecutionInfo): elapsed, steps, log lines; a held run says it waits. */
function execInfo(t: RailsText, progress: number, held: boolean) {
  const secs = Math.round(progress * 444);
  const elapsed = secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m ${secs % 60}s`;
  return [
    elapsed,
    ...(held ? [t.execHeld] : []),
    fmt(t.execSteps, { count: 1 + Math.floor(progress * 17) }),
    fmt(t.execLines, { count: Math.floor(progress * 642) }),
  ].join(" · ");
}

/* ---------- small presentational pieces ---------- */

const PRIORITY_ICON: Record<Priority, LucideIcon> = { high: SignalHigh, medium: SignalMedium, low: SignalLow };

/** Spec priority as quiet text with a signal-bars icon (desktop PriorityBadge). */
function PriorityBadge({ priority, t }: { priority: Priority; t: RailsText }) {
  const Icon = PRIORITY_ICON[priority];
  return (
    <span className={cn("inline-flex h-5 shrink-0 items-center gap-1 text-[11px]", priority === "high" ? "text-app-danger" : "text-app-muted")}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {t[`priority_${priority}`]}
    </span>
  );
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70";

/** Neutral toolbar control (desktop `toolbarButtonClass`), shown here as a static affordance. */
const toolbarButton =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] border border-app-line/[0.055] bg-app-segment/20 text-xs font-medium text-app-fg";

/**
 * Run-state lamp of a rail: hollow while idle (waiting for its next launch), the pulsing info dot
 * while running, and a still warning dot that names the hold while its run waits at a usage limit.
 */
function RailLamp({ status, held, live, t }: { status: RailStatus; held: boolean; live: boolean; t: RailsText }) {
  return (
    <span className="inline-flex shrink-0 items-center" title={held ? t.heldTooltip : undefined}>
      {status === "running" ? (
        <LiveDot tone={held ? "warning" : "info"} live={live && !held} small />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full border border-app-muted" aria-hidden="true" />
      )}
      <span className="sr-only">{status !== "running" ? t.rowIdle : held ? t.heldLabel : t.rowRunning}</span>
    </span>
  );
}

/* The strip's pill and buttons at the rail's normal density (desktop RailPrDecisionStrip). */
const pillBase = "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium leading-4";
const stripPrimary =
  "inline-flex items-center gap-1 rounded-[6px] bg-app-primary px-2.5 py-1 text-xs font-medium leading-4 text-app-bg transition-colors hover:bg-app-primary/90";
const stripOutline =
  "inline-flex items-center gap-1 rounded-[6px] border border-app-line/[0.055] px-2.5 py-1 text-xs font-medium leading-4 text-app-muted transition-colors hover:border-app-primary/40 hover:bg-app-primary/10";
const stripGhost =
  "inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-xs leading-4 text-app-muted transition-colors hover:bg-app-danger/10 hover:text-app-danger";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Flight {
  key: number;
  spec: number;
  from: Box;
  to: Box;
}

/** A copy of the spec card gliding from the grid into its rail. */
function FlyingCard({ flight, onDone, t }: { flight: Flight; onDone: (key: number) => void; t: RailsText }) {
  const node = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const spec = SPEC_BY_ID.get(flight.spec);

  useLayoutEffect(() => {
    const el = node.current;
    if (!el || typeof el.animate !== "function") {
      done.current(flight.key);
      return;
    }
    const dx = flight.to.x - flight.from.x;
    const dy = flight.to.y - flight.from.y;
    const sx = flight.to.w / Math.max(1, flight.from.w);
    const sy = flight.to.h / Math.max(1, flight.from.h);
    const animation = el.animate(
      [
        { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1, offset: 0 },
        { opacity: 1, offset: 0.7 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0, offset: 1 },
      ],
      { duration: 560, easing: "cubic-bezier(0.22, 0.9, 0.25, 1)", fill: "forwards" },
    );
    animation.onfinish = () => done.current(flight.key);
    return () => animation.cancel();
  }, [flight]);

  if (!spec) return null;
  return (
    <div
      ref={node}
      aria-hidden="true"
      className="pointer-events-none absolute z-40 origin-top-left rounded-[14px] border border-app-info/40 bg-app-card p-3 shadow-md"
      style={{ left: flight.from.x, top: flight.from.y, width: flight.from.w, height: flight.from.h }}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] tabular-nums text-app-muted">#{spec.id}</span>
        <PriorityBadge priority={spec.priority} t={t} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-app-fg">{specTitle(t, spec)}</p>
    </div>
  );
}

/* ---------- Move to rail popover ---------- */

interface MoveMenuProps {
  spec: Spec;
  rails: Rail[];
  openUp: boolean;
  onPick: (rail: number) => void;
  onClose: (restoreFocus: boolean) => void;
  t: RailsText;
}

/** Desktop MoveToRailPopover: a titled list of rails, each with its state mark (a running rail queues the spec). */
function MoveMenu({ spec, rails, openUp, onPick, onClose, t }: MoveMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    items.current[0]?.focus();
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (menu.current && !menu.current.contains(event.target as Node)) onClose(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [onClose]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = items.current.findIndex((item) => item === document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      onClose(true);
    } else if (event.key === "Tab") {
      onClose(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items.current[(current + step + rails.length * 2) % rails.length]?.focus();
    }
  };

  return (
    <div
      ref={menu}
      role="menu"
      aria-label={fmt(t.ariaMoveSpec, { id: spec.id })}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute left-2 z-30 w-56 max-w-[calc(100%-1rem)] rounded-[14px] border border-app-line/[0.055] bg-app-card p-1 shadow-xl shadow-black/40",
        "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-150",
        openUp ? "bottom-10" : "top-[calc(100%+4px)]",
      )}
    >
      {!openUp && <span className="absolute -top-[5px] left-24 h-2 w-2 rotate-45 border-l border-t border-app-line/[0.055] bg-app-card" aria-hidden="true" />}
      <div className="px-2 py-1.5 text-xs font-medium text-app-muted" aria-hidden="true">
        {t.moveMenuTitle}
      </div>
      {rails.map((rail, i) => (
        <button
          key={i}
          ref={(el) => {
            items.current[i] = el;
          }}
          type="button"
          role="menuitem"
          tabIndex={-1}
          onClick={() => onPick(i)}
          className={cn(
            "flex w-full items-center gap-2 rounded-[10px] px-2 py-1.5 text-left text-sm text-app-fg transition-colors",
            "hover:bg-app-info/10 hover:text-app-info focus-visible:bg-app-info/10 focus-visible:text-app-info focus-visible:outline-none",
          )}
        >
          {rail.status === "running" ? (
            <Play className="h-3 w-3 shrink-0 text-app-success motion-safe:animate-pulse" aria-hidden="true" />
          ) : (
            <Circle className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
          )}
          <span className="flex-1 truncate">{railName(t, i)}</span>
          <ArrowRightCircle className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

/* ---------- delivery strip ---------- */

/**
 * The stage in the app's run-state vocabulary (desktop `deliveryLook`): the three review stages
 * take the review tone and the glyph of their object (a branch, then an open PR); a stopped run
 * is neutral with the stopped glyph.
 */
const STAGE_PILL: Record<DeliveryStage, { label: keyof RailsText; icon: LucideIcon; tone: string }> = {
  on_review: { label: "prReadyForReview", icon: GitBranch, tone: "border-app-review/30 text-app-review" },
  pr_draft: { label: "prDraft", icon: GitPullRequest, tone: "border-app-review/30 text-app-review" },
  pr_ready: { label: "prReady", icon: GitPullRequest, tone: "border-app-review/30 text-app-review" },
  stopped: { label: "prStopped", icon: CircleSlash, tone: "border-app-line/10 text-app-muted" },
};

/** Deliveries whose arrival already played (it never replays when the strip remounts). */
const arrived = new Set<number>();

/**
 * Desktop DeliveryArrival (compact): the mark runs into rest, a check draws in after it and the
 * PR number is the link. It plays once per delivery; afterwards, and without motion, it is still.
 */
function DeliveryArrival({ pr, animate, t }: { pr: number; animate: boolean; t: RailsText }) {
  const [plays] = useState(() => animate && !arrived.has(pr));
  useEffect(() => {
    arrived.add(pr);
  }, [pr]);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span role="status" aria-live="polite" className="sr-only">
        {fmt(t.prArrived, { number: pr })}
      </span>
      <span className="inline-flex items-center gap-1.5" aria-hidden="true">
        <RailMark size={26} state={plays ? "arrive" : "idle"} />
        <Check
          strokeWidth={2.5}
          className={cn(
            "h-3 w-3 text-app-success",
            plays && "motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-both motion-safe:delay-500 motion-safe:duration-300",
          )}
        />
      </span>
      <span className="text-sm font-semibold leading-none tabular-nums text-app-info">#{pr}</span>
    </span>
  );
}

/** Desktop RailPrDecisionStrip: the state pill ("#142 · Ready for review") and that state's actions. */
function DeliveryStrip({
  delivery,
  loop,
  act,
  animate,
  t,
}: {
  delivery: Delivery;
  /** The loop that ran (its chip shows on a stopped run). */
  loop: Loop;
  act: (type: "createPr" | "publish" | "verify" | "continue" | "discard") => void;
  /** Motion is allowed (the PR's arrival plays). */
  animate: boolean;
  t: RailsText;
}) {
  const pill = STAGE_PILL[delivery.stage];
  const Icon = pill.icon;
  const LoopIcon = loop === "implement" ? Hammer : Repeat;
  const more = (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-[6px] border border-app-line/[0.055] text-app-muted" aria-hidden="true">
      <MoreHorizontal className="h-3 w-3" />
    </span>
  );
  const link = delivery.pr !== null && <DeliveryArrival pr={delivery.pr} animate={animate} t={t} />;
  /* The strip's help mark (HelpHint), after the actions. */
  const help = (
    <span className="inline-grid h-6 w-6 shrink-0 place-items-center text-app-muted" aria-hidden="true">
      <Info className="h-3.5 w-3.5" />
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-1.5 px-3 pb-1.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200">
      {/* The spec number leads the pill, then the state's glyph and its name. */}
      <span className={cn(pillBase, pill.tone)}>
        <span className="tabular-nums">{delivery.specs.map((id) => `#${id}`).join(", ")}</span>
        <span aria-hidden="true">·</span>
        <Icon className="h-3 w-3" aria-hidden="true" />
        <span>{t[pill.label]}</span>
      </span>
      {/* Without the "More actions" menu the strip names the loop that produced the run (LoopChip). */}
      {delivery.stage === "stopped" && (
        <span className="inline-flex min-w-0 max-w-[180px] items-center gap-1 rounded-full border border-app-line/[0.055] bg-app-card/60 px-2 py-0.5 text-[11px] leading-4 text-app-muted">
          <LoopIcon className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
          <span className="min-w-0 truncate">{t[`loopName_${loop}`]}</span>
        </span>
      )}
      {delivery.stage === "on_review" && (
        <>
          <span className="inline-flex items-center gap-1 rounded-[6px] border border-app-primary/40 bg-app-primary/10 px-2 py-0.5 text-[11px] font-medium text-app-primary" aria-hidden="true">
            <Eye className="h-3 w-3" /> {t.prOpenReview}
          </span>
          <button type="button" onClick={() => act("createPr")} className={cn(stripOutline, focusRing)}>
            <GitPullRequest className="h-3 w-3" aria-hidden="true" /> {t.prCreate}
          </button>
          {more}
        </>
      )}
      {delivery.stage === "pr_draft" && (
        <>
          {link}
          <button type="button" onClick={() => act("publish")} className={cn(stripPrimary, focusRing)}>
            {t.prPublish}
          </button>
          {more}
        </>
      )}
      {delivery.stage === "pr_ready" && (
        <>
          {link}
          <button type="button" onClick={() => act("verify")} className={cn(stripPrimary, focusRing)}>
            {t.prVerify}
          </button>
          {more}
        </>
      )}
      {delivery.stage === "stopped" && (
        <>
          <button type="button" onClick={() => act("continue")} className={cn(stripPrimary, focusRing)}>
            <Play className="h-3 w-3" aria-hidden="true" /> {t.prContinue}
          </button>
          <button type="button" onClick={() => act("discard")} className={cn(stripGhost, focusRing)}>
            {t.prDiscard}
          </button>
        </>
      )}
      {help}
      {delivery.stage === "stopped" && (
        <>
          <p className="basis-full text-[11px] leading-4 text-app-muted">{t.prStoppedHint}</p>
          {/* The run's log, one chip per spec. */}
          {delivery.specs.map((id) => (
            <span
              key={id}
              className="inline-flex items-center gap-1 rounded-[6px] border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 text-[11px] font-medium leading-4 tabular-nums text-app-info"
              aria-hidden="true"
            >
              <ScrollText className="h-3 w-3" /> #{id}
            </span>
          ))}
        </>
      )}
    </div>
  );
}

/* ---------- Launch all confirmation ---------- */

interface LaunchAllDialogProps {
  railCount: number;
  specCount: number;
  /** Move focus into the dialog (only when a person opened it, never during autoplay). */
  focus: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  t: RailsText;
}

/** Desktop LaunchAllDialog: what a parallel launch means, then "Launch N rails". */
function LaunchAllDialog({ railCount, specCount, focus, onConfirm, onCancel, t }: LaunchAllDialogProps) {
  const confirm = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (focus) confirm.current?.focus({ preventScroll: true });
  }, [focus]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    } else if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      onConfirm();
    } else if (event.key === "Tab") {
      // Two controls: keep focus inside the dialog.
      event.preventDefault();
      (document.activeElement === confirm.current ? cancel : confirm).current?.focus();
    }
  };
  const point = "flex items-start gap-2.5";
  const strong = "font-medium text-app-fg";

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center rounded-[14px] bg-black/60 p-4 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rails-demo-launch-all-title"
        aria-describedby="rails-demo-launch-all-count"
        onKeyDown={onKeyDown}
        className="flex w-full max-w-md flex-col overflow-hidden rounded-[14px] border border-app-line/[0.03] bg-app-card text-app-fg shadow-2xl shadow-black/60 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-[0.98] motion-safe:duration-200"
      >
        {/* DialogHeader: the icon sits bare beside the title, over a hairline. */}
        <div className="flex items-start gap-3 border-b border-app-line/[0.035] px-5 py-4">
          <span className="mt-0.5 shrink-0 text-app-primary" aria-hidden="true">
            <Rocket className="h-4 w-4" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h4 id="rails-demo-launch-all-title" className="text-base font-semibold leading-snug tracking-tight">
              {t.dialogTitle}
            </h4>
            <p id="rails-demo-launch-all-count" className="text-[13px] leading-relaxed text-app-muted">
              {`${plural(t, "dialogRailsCount", railCount)} · ${plural(t, "dialogSpecsCount", specCount)}`}
            </p>
          </div>
        </div>
        <ul className="space-y-2.5 px-5 py-4 text-xs text-app-muted">
          <li className={point}>
            <GitBranch className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-info" aria-hidden="true" />
            <span>
              <span className={strong}>{t.dialogIsolationTitle}</span> {t.dialogIsolationBody}
            </span>
          </li>
          <li className={point}>
            <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-violet" aria-hidden="true" />
            <span>
              <span className={strong}>{plural(t, "dialogPipelinesTitle", railCount)}</span> {t.dialogPipelinesBody}
            </span>
          </li>
          <li className={point}>
            <DollarSign className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-warning" aria-hidden="true" />
            <span>
              <span className={strong}>{t.dialogCostTitle}</span> {t.dialogCostBody}
            </span>
          </li>
        </ul>
        <div className="flex flex-col-reverse gap-2 border-t border-app-line/[0.035] px-5 py-3 sm:flex-row sm:items-center sm:justify-end">
          <button
            ref={cancel}
            type="button"
            onClick={onCancel}
            className={cn("inline-flex h-8 items-center justify-center rounded-[6px] px-3 text-xs font-medium text-app-fg transition-colors hover:bg-app-segment", focusRing)}
          >
            {t.dialogCancel}
          </button>
          <button
            ref={confirm}
            type="button"
            onClick={onConfirm}
            className={cn(
              "inline-flex h-8 items-center justify-center gap-2 rounded-[6px] bg-app-primary px-3 text-xs font-medium text-app-bg transition-colors hover:bg-app-primary/90",
              focusRing,
            )}
          >
            {plural(t, "dialogLaunch", railCount)}
            <kbd className="hidden items-center rounded border border-app-bg/30 bg-app-bg/15 px-1 font-sans text-xs font-medium leading-4 sm:inline-flex" aria-hidden="true">
              ⌘↵
            </kbd>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- the demo ---------- */

export default function RailsDemo() {
  const t = useReplicaText(en, loaders);
  const { world, reportRun } = useDemoWorld();
  // The board opens as the world stands at mount; what happens here afterwards is reported, not re-read.
  const [{ initial, script, known }] = useState(() => {
    const initial = hydrate(world);
    return { initial, script: buildScript(initial, world), known: world.runs };
  });
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, initial, script);
  const [dragging, setDragging] = useState<number | null>(null);
  const [overRail, setOverRail] = useState<number | null>(null);
  const [overGrid, setOverGrid] = useState(false);
  const [menuFor, setMenuFor] = useState<number | null>(null);
  /** Spec id whose "Move to Specs" menu is open on its rail. */
  const [railMenu, setRailMenu] = useState<number | null>(null);
  /** The Launch all dialog takes focus only when a person opened it. */
  const [dialogFocus, setDialogFocus] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [hiddenToast, setHiddenToast] = useState(0);

  const gridRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef(new Map<number, HTMLElement>());
  const slotEls = useRef(new Map<number, HTMLElement>());
  const triggerEls = useRef(new Map<number, HTMLButtonElement>());
  const railCardEls = useRef(new Map<number, HTMLElement>());
  const positions = useRef(new Map<number, Box>());
  const prevRailSpecs = useRef<number[][]>(initial.rails.map((rail) => rail.specs));
  const launchAllButton = useRef<HTMLButtonElement>(null);
  const noFlight = useRef(new Set<number>());
  const flightKey = useRef(0);

  // Every transition on this board goes to the world: launch, settle to review, PR created,
  // published, merged, stopped, continued, discarded, back to Specs.
  const reported = useRef<Map<number, WorldRun> | null>(null);
  useEffect(() => {
    if (reported.current === null) {
      // The hydrated board is what the world already says (a run may sit on another rail than it asked for).
      reported.current = new Map(Object.entries(known).map(([id, run]) => [Number(id), run]));
      return;
    }
    const before = reported.current;
    const now = boardRuns(state);
    const next = new Map<number, WorldRun>();
    for (const spec of SPECS) {
      const was = before.get(spec.id);
      const is = now.get(spec.id);
      if (!is) {
        if (was) reportRun(spec.id, null);
        continue;
      }
      const run: WorldRun = { state: is.state, rail: is.rail ?? was?.rail ?? 1, ...(was?.provider ? { provider: was.provider } : {}) };
      next.set(spec.id, run);
      if (!was || was.state !== run.state || was.rail !== run.rail) reportRun(spec.id, run);
    }
    reported.current = next;
  }, [state, known, reportRun]);

  const anyRunning = state.rails.some((rail) => rail.status === "running" && !rail.held);
  useInterval(() => dispatch({ type: "tick", ms: TICK_MS }), TICK_MS, anyRunning);

  const toastId = state.toast?.id ?? 0;
  useEffect(() => {
    if (!toastId) return;
    const timer = window.setTimeout(() => setHiddenToast(toastId), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toastId]);

  const onRail = new Set(state.rails.flatMap((rail) => rail.specs));
  const gridSpecs = SPECS.filter((spec) => !onRail.has(spec.id) && !state.done.includes(spec.id));
  const layoutKey = `${state.rails.map((rail) => rail.specs.join("+")).join(",")}|${state.done.join(",")}`;

  // FLIP: grid cards glide into their new slots, and a spec leaving the grid
  // for a rail flies there. Positions are kept in grid-content coordinates so
  // scrolling the grid between two commits does not fake a move.
  useLayoutEffect(() => {
    const root = ref.current;
    const grid = gridRef.current;
    if (!root || !grid) return;
    const rootRect = root.getBoundingClientRect();
    const gridRect = grid.getBoundingClientRect();
    // The stage may draw the window scaled down: rects are on screen, styles in the window's own pixels.
    const zoom = root.offsetWidth ? rootRect.width / root.offsetWidth || 1 : 1;
    const motion = !reducedMotion;
    const old = positions.current;
    const prev = new Set(prevRailSpecs.current.flat());

    const launches: Flight[] = [];
    state.rails.forEach((rail, i) =>
      rail.specs.forEach((id) => {
        const from = old.get(id);
        const slot = railCardEls.current.get(id) ?? slotEls.current.get(i);
        if (!motion || prev.has(id) || noFlight.current.has(id) || !from || from.w === 0 || !slot) return;
        const to = slot.getBoundingClientRect();
        if (to.width === 0) return;
        launches.push({
          key: ++flightKey.current,
          spec: id,
          from: {
            x: (gridRect.left - rootRect.left) / zoom + from.x - grid.scrollLeft,
            y: (gridRect.top - rootRect.top) / zoom + from.y - grid.scrollTop,
            w: from.w,
            h: from.h,
          },
          to: { x: (to.left - rootRect.left) / zoom, y: (to.top - rootRect.top) / zoom, w: to.width / zoom, h: to.height / zoom },
        });
      }),
    );
    noFlight.current.clear();

    const next = new Map<number, Box>();
    cardEls.current.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      const box = { x: (r.left - gridRect.left) / zoom + grid.scrollLeft, y: (r.top - gridRect.top) / zoom + grid.scrollTop, w: r.width / zoom, h: r.height / zoom };
      next.set(id, box);
      const before = old.get(id);
      if (motion && before && before.w > 0 && (before.x !== box.x || before.y !== box.y) && typeof el.animate === "function") {
        el.animate([{ transform: `translate(${before.x - box.x}px, ${before.y - box.y}px)` }, { transform: "translate(0px, 0px)" }], {
          duration: 380,
          easing: "cubic-bezier(0.22, 0.9, 0.25, 1)",
        });
      }
    });
    positions.current = next;
    prevRailSpecs.current = state.rails.map((rail) => rail.specs);
    if (launches.length) setFlights((current) => [...current, ...launches]);
    // layoutKey captures every change that moves a card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey, reducedMotion]);

  const landFlight = useCallback((key: number) => setFlights((current) => current.filter((f) => f.key !== key)), []);

  const menuForRef = useRef(menuFor);
  menuForRef.current = menuFor;
  const closeMenu = useCallback((restoreFocus: boolean) => {
    const open = menuForRef.current;
    setMenuFor(null);
    if (restoreFocus && open !== null) triggerEls.current.get(open)?.focus();
  }, []);

  // The rail card's "Move to Specs" menu closes on an outside press or Escape.
  useEffect(() => {
    if (railMenu === null) return;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest?.("[data-rail-menu]")) setRailMenu(null);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [railMenu]);

  /* drag and drop */
  const onCardDragStart = (event: DragEvent<HTMLElement>, id: number) => {
    event.dataTransfer.setData("text/plain", String(id));
    event.dataTransfer.effectAllowed = "move";
    setDragging(id);
    setMenuFor(null);
    setRailMenu(null);
    act({ type: "interact" });
  };
  const onDragEnd = () => {
    setDragging(null);
    setOverRail(null);
    setOverGrid(false);
  };
  const draggedId = (event: DragEvent<HTMLElement>) => {
    const raw = Number(event.dataTransfer.getData("text/plain"));
    return Number.isFinite(raw) && SPEC_BY_ID.has(raw) ? raw : dragging;
  };
  const onRailDragOver = (event: DragEvent<HTMLElement>, i: number) => {
    if (dragging === null || state.rails[i].specs.includes(dragging)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (overRail !== i) setOverRail(i);
  };
  const onRailDrop = (event: DragEvent<HTMLElement>, i: number) => {
    event.preventDefault();
    const id = draggedId(event);
    onDragEnd();
    if (id === null) return;
    noFlight.current.add(id);
    act({ type: "assign", spec: id, rail: i });
  };
  const draggedFromRail = dragging !== null ? state.rails.findIndex((rail) => rail.specs.includes(dragging)) : -1;
  const onGridDragOver = (event: DragEvent<HTMLElement>) => {
    if (draggedFromRail < 0) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (!overGrid) setOverGrid(true);
  };
  const onGridDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    const rail = draggedFromRail;
    const id = draggedId(event);
    onDragEnd();
    if (rail >= 0 && id !== null) act({ type: "unassign", rail, spec: id });
  };

  const running = state.rails.filter((rail) => rail.status === "running" && !rail.held).length;
  const blocked = state.rails.filter((rail) => rail.status === "running" && rail.held).length;
  // "Ready" is what Launch all would start right now.
  const ready = state.rails.filter(canLaunch).length;
  const launchable = ready > 0;
  const launchAllTitle = launchable ? t.railsLaunchAllTitle : t.railsLaunchAllNoneReady;
  const toast = state.toast && state.toast.id !== hiddenToast ? state.toast : null;
  const toastText = useMemo(() => (toast ? toastCopy(t, toast) : null), [t, toast]);
  const launching = state.rails.filter(canLaunch);
  const openLaunchAll = () => {
    setDialogFocus(true);
    act({ type: "openLaunchAll" });
  };
  const closeLaunchAll = (action: RailsAction) => {
    act(action);
    if (dialogFocus) launchAllButton.current?.focus({ preventScroll: true });
    setDialogFocus(false);
  };

  return (
    <div ref={ref} role="region" aria-label={t.regionLabel} className="relative">
      <AppWindow view="board">
        <div className="flex flex-col md:h-[620px] md:flex-row short:h-[var(--stage-h)]">
          {/* ---------------- Specs ---------------- */}
          <section aria-label={t.specsTitle} className="flex min-h-0 min-w-0 flex-1 flex-col">
            <header className="shrink-0 border-b border-app-line/[0.035] bg-app-bg/60">
              <div className="flex h-12 items-center gap-2 px-3 sm:px-4">
                <FileText className="h-4 w-4 shrink-0 text-app-muted" aria-hidden="true" />
                <h3 className="whitespace-nowrap text-sm font-semibold text-app-fg">{t.specsTitle}</h3>
                <span
                  className="relative hidden h-8 min-w-[96px] max-w-[320px] flex-1 items-center rounded-[6px] border border-app-line/[0.055] bg-app-segment/20 pl-8 pr-7 text-xs text-app-muted sm:flex md:hidden lg:flex short:hidden"
                  aria-hidden="true"
                >
                  <Search className="absolute left-2.5 h-3.5 w-3.5" />
                  <span className="truncate">{t.searchSpecs}</span>
                  <kbd className="absolute right-2 rounded border border-app-line/[0.055] px-1 font-mono text-xs leading-4">/</kbd>
                </span>
                <span className="min-w-0 flex-1" aria-hidden="true" />
                {/* Filters, Views, Sort and view, in the toolbar's compact form (icon only, its look under 560px). */}
                <span className={cn(toolbarButton, "px-2")} aria-hidden="true">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </span>
                <span className={cn(toolbarButton, "hidden w-8 sm:inline-flex md:hidden lg:inline-flex short:hidden")} aria-hidden="true">
                  <Bookmark className="h-3.5 w-3.5" />
                </span>
                <span className={cn(toolbarButton, "hidden w-8 sm:inline-flex md:hidden lg:inline-flex short:hidden")} aria-hidden="true">
                  <ArrowDownUp className="h-3.5 w-3.5" />
                </span>
                <span
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-app-primary px-3 text-xs font-semibold text-app-bg"
                  aria-hidden="true"
                >
                  <Plus className="h-3.5 w-3.5" /> {t.newSpec}
                </span>
              </div>
              <div className="flex h-10 items-center px-3 sm:px-4">
                <div
                  className="inline-flex max-w-full items-center gap-0.5 whitespace-nowrap rounded-[10px] border border-app-line/[0.055] bg-app-segment/20 p-0.5 text-xs font-medium"
                  aria-label={t.filterAria}
                >
                  <span className="inline-flex h-7 items-center gap-1.5 rounded-[6px] bg-app-segment px-2.5 text-app-fg shadow-sm ring-1 ring-app-line/[0.065]">
                    {t.filterActive} <span className="font-normal tabular-nums text-app-muted">{SPECS.length - state.done.length}</span>
                  </span>
                  <span className="inline-flex h-7 items-center gap-1.5 px-2.5 text-app-muted">
                    {t.filterAll} <span className="font-normal tabular-nums">{BASE_ALL}</span>
                  </span>
                  <span className="mx-0.5 h-4 w-px shrink-0 bg-app-line/[0.055]" aria-hidden="true" />
                  <span className="inline-flex h-7 items-center gap-1.5 px-2.5 text-app-muted">
                    {/* A status segment carries its status lamp: done is the success dot. */}
                    <span className="h-2 w-2 shrink-0 rounded-full bg-app-success" aria-hidden="true" />
                    {t.filterDone}
                    <span aria-live="polite" className="font-normal tabular-nums">
                      {BASE_DONE + state.done.length}
                    </span>
                  </span>
                  <span className="hidden h-7 items-center gap-1.5 px-2.5 text-app-muted sm:inline-flex md:hidden lg:inline-flex short:hidden" aria-hidden="true">
                    {t.filterMore} <ChevronDown className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </header>
            <div
              ref={gridRef}
              onDragOver={onGridDragOver}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOverGrid(false);
              }}
              onDrop={onGridDrop}
              className={cn(
                "relative max-h-[420px] min-h-0 flex-1 overflow-y-auto px-3 py-3 transition-colors sm:px-4 md:max-h-none",
                overGrid && "bg-app-primary/[0.04]",
              )}
            >
              {gridSpecs.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center text-center text-app-muted motion-safe:animate-in motion-safe:fade-in">
                  <FileText className="mb-3 h-8 w-8 opacity-20" aria-hidden="true" />
                  <p className="text-sm">{overGrid ? t.boardDropHere : onRail.size > 0 ? t.boardAllOnRails : t.boardNoActive}</p>
                  {!overGrid && onRail.size > 0 && <p className="mt-1 text-xs">{plural(t, "boardAllOnRailsHint", onRail.size)}</p>}
                </div>
              ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
                  {gridSpecs.map((spec, index) => {
                    const menuOpen = menuFor === spec.id;
                    const reviewing = onReview(state.rails, spec.id);
                    const title = specTitle(t, spec);
                    const moveLabel = fmt(t.ariaMoveSpec, { id: spec.id });
                    return (
                      <li
                        key={spec.id}
                        ref={(el) => {
                          if (el) cardEls.current.set(spec.id, el);
                          else cardEls.current.delete(spec.id);
                        }}
                        draggable={!reviewing}
                        onDragStart={(event) => onCardDragStart(event, spec.id)}
                        onDragEnd={onDragEnd}
                        aria-label={`${fmt(t.cardSpecLabel, { id: spec.id })}: ${title}, ${
                          reviewing ? t.statusOnReview : fmt(t.ariaPriority, { priority: t[`priority_${spec.priority}`] })
                        }`}
                        className={cn(
                          "group relative flex min-h-[128px] cursor-pointer flex-col gap-2 rounded-[14px] border border-app-line/[0.035] bg-app-card p-3 transition-[transform,border-color,opacity,box-shadow] duration-150 ease-out md:min-h-[116px]",
                          "hover:-translate-y-0.5 hover:border-app-info/40 hover:shadow-md motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300",
                          dragging === spec.id && "opacity-40",
                          menuOpen && "z-10 border-app-info/40",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[11px] tabular-nums text-app-muted">#{spec.id}</span>
                          {reviewing ? (
                            <span className="inline-flex h-5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-app-review/30 px-1.5 text-[11px] font-medium text-app-review">
                              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                              {t.statusOnReview}
                            </span>
                          ) : (
                            <PriorityBadge priority={spec.priority} t={t} />
                          )}
                        </div>
                        <p className="line-clamp-2 text-sm font-semibold leading-snug text-app-fg">{title}</p>
                        <div className="mt-auto flex min-h-[29px] flex-wrap items-center gap-x-1 gap-y-0.5 border-t border-app-line/[0.03] pt-1 text-xs font-medium">
                          {!reviewing && (
                            <>
                              <span className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 text-app-primary">
                                <MessageSquare className="h-2.5 w-2.5" aria-hidden="true" /> {t.cardContinueEditing}
                              </span>
                              <button
                                type="button"
                                ref={(el) => {
                                  if (el) triggerEls.current.set(spec.id, el);
                                  else triggerEls.current.delete(spec.id);
                                }}
                                aria-haspopup="menu"
                                aria-expanded={menuOpen}
                                aria-label={moveLabel}
                                onClick={() => {
                                  act({ type: "interact" });
                                  setMenuFor(menuOpen ? null : spec.id);
                                }}
                                className={cn(
                                  "inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-2 py-1 text-app-fg transition-colors hover:bg-app-segment/50",
                                  focusRing,
                                )}
                              >
                                {t.cardMoveToRail} <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                        {menuOpen && (
                          <MoveMenu
                            spec={spec}
                            rails={state.rails}
                            openUp={index >= 2 && index >= gridSpecs.length - 2}
                            onClose={closeMenu}
                            t={t}
                            onPick={(rail) => {
                              setMenuFor(null);
                              act({ type: "assign", spec: spec.id, rail });
                            }}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          {/* ---------------- Rails ---------------- */}
          <section
            aria-label={t.railsTitle}
            className="flex min-h-0 shrink-0 flex-col border-t border-app-line/10 bg-app-bg md:w-[280px] md:border-l md:border-t-0 lg:w-[320px]"
          >
            <header className="shrink-0 border-b border-app-line/[0.035] bg-app-bg/60">
              <div className="flex h-12 items-center gap-2 px-4">
                {/* Under 340px the toolbar drops the title's icon and the Launch all label. */}
                <Layers className="h-4 w-4 shrink-0 text-app-muted md:hidden" aria-hidden="true" />
                <h3 className="whitespace-nowrap text-sm font-semibold text-app-fg">{t.railsTitle}</h3>
                <span className="min-w-0 flex-1" aria-hidden="true" />
                <span className={cn(toolbarButton, "w-8 sm:w-auto sm:px-2.5 md:w-8 md:px-0")} aria-hidden="true">
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden whitespace-nowrap sm:inline md:hidden">{t.railsAddRail}</span>
                </span>
                <span className="group relative">
                  <button
                    type="button"
                    ref={launchAllButton}
                    aria-label={t.railsLaunchAll}
                    aria-haspopup="dialog"
                    disabled={!launchable}
                    onClick={openLaunchAll}
                    className={cn(
                      "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] text-xs transition-all duration-200",
                      "disabled:cursor-not-allowed",
                      focusRing,
                      launchable
                        ? "bg-app-primary px-3 font-semibold text-app-bg hover:bg-app-primary/90"
                        : "border border-app-line/[0.055] px-2.5 font-medium text-app-muted",
                      state.rocketPressed && "scale-90",
                    )}
                  >
                    <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="md:hidden" aria-hidden="true">
                      {t.railsLaunchAll}
                    </span>
                    {ready > 0 && (
                      <span
                        className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-app-bg/25 px-1 font-semibold leading-none tabular-nums"
                        aria-hidden="true"
                      >
                        {ready}
                      </span>
                    )}
                  </button>
                  <span
                    role="tooltip"
                    className={cn(
                      "pointer-events-none absolute right-0 top-10 z-30 w-56 rounded-[6px] border border-app-line/10 bg-app-card px-2 py-1 text-[11px] leading-4 text-app-fg shadow-lg transition-opacity duration-150",
                      state.rocketPressed ? "opacity-100" : "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100",
                    )}
                  >
                    {launchAllTitle}
                  </span>
                </span>
              </div>
              <div role="status" aria-live="polite" className="flex h-10 items-center gap-3 overflow-hidden px-4 text-xs tabular-nums text-app-muted">
                {running > 0 && (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-app-fg">
                    <LiveDot tone="info" live={!reducedMotion} small />
                    {plural(t, "summaryRunning", running)}
                  </span>
                )}
                {blocked > 0 && (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-app-fg">
                    <LiveDot tone="warning" live={false} small />
                    {plural(t, "summaryBlocked", blocked)}
                  </span>
                )}
                {ready > 0 && (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-app-fg">
                    <span className="h-1.5 w-1.5 rounded-full border border-app-muted" aria-hidden="true" />
                    {plural(t, "summaryReady", ready)}
                  </span>
                )}
                <span className="whitespace-nowrap">{plural(t, "summaryTotal", state.rails.length)}</span>
              </div>
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3">
              {state.rails.map((rail, i) => {
                const specs = rail.specs.map((id) => SPEC_BY_ID.get(id)).filter((spec): spec is Spec => spec !== undefined);
                const isOver = overRail === i;
                const droppable = dragging !== null && !rail.specs.includes(dragging);
                const label = railName(t, i);
                const isRunning = rail.status === "running";
                const loopDescription = t[`loopDescription_${rail.loop}`];
                const playTitle = isRunning
                  ? t.controlsStop
                  : rail.delivery
                    ? fmt(t.prDecisionPending, { rail: i + 1 })
                    : specs.length > 0
                      ? t.controlsPlay
                      : t.controlsAddSpecsFirst;
                return (
                  <div
                    key={i}
                    role="group"
                    aria-label={label}
                    onDragOver={(event) => onRailDragOver(event, i)}
                    onDragLeave={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOverRail(null);
                    }}
                    onDrop={(event) => onRailDrop(event, i)}
                    className={cn(
                      "flex shrink-0 flex-col rounded-[14px] border bg-app-card transition-[border-color,box-shadow] duration-200",
                      isOver ? "border-app-primary/50 shadow-lg" : "border-app-line/[0.035] hover:border-app-line/[0.055]",
                    )}
                  >
                    {/* header: name + Log / Play, then forecast, live run, delivery strip and the config strip */}
                    {/* Clipped like the app's card: the track is full width plus its margin, so it runs out under the right edge. */}
                    <div className="flex flex-col overflow-hidden rounded-t-[14px] border-b border-app-line/[0.03] bg-app-segment/20">
                      <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                        <div className="flex min-w-0 items-center gap-2">
                          <GripVertical className="-ml-1 h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
                          <RailLamp status={rail.status} held={rail.held} live={!reducedMotion} t={t} />
                          <span className="truncate text-xs font-medium text-app-fg">{label}</span>
                          {specs.length > 0 && (
                            <span className="rounded-full bg-app-segment/30 px-1.5 py-0.5 text-[11px] leading-none tabular-nums text-app-muted">
                              {specs.length}
                            </span>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {isRunning && (
                            <span
                              className="inline-flex h-6 items-center gap-1 rounded-[6px] border border-app-info/20 bg-app-info/5 px-2 text-[11px] font-semibold text-app-info"
                              aria-hidden="true"
                            >
                              <ScrollText className="h-3 w-3" /> {t.controlsLog}
                            </span>
                          )}
                          {/* Pause of the running run (RunPauseIconControl); a held run is not working, so it has none. */}
                          {isRunning && !rail.held && (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-app-muted" aria-hidden="true">
                              <Pause className="h-3.5 w-3.5 fill-current" />
                            </span>
                          )}
                          <button
                            type="button"
                            aria-label={fmt(isRunning ? t.ariaStopRail : t.ariaLaunchRail, { rail: label })}
                            title={playTitle}
                            disabled={!isRunning && !canLaunch(rail)}
                            onClick={() => act(isRunning ? { type: "stop", rail: i } : { type: "launch", rail: i })}
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors",
                              "disabled:cursor-not-allowed disabled:text-app-muted disabled:hover:bg-transparent",
                              focusRing,
                              isRunning ? "text-app-danger hover:bg-app-danger/10" : "text-app-success hover:bg-app-success/10",
                            )}
                          >
                            {isRunning ? (
                              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      {!isRunning && specs.length > 0 && (
                        <p className="flex items-center gap-1 px-3.5 pb-1.5 text-[11px] leading-4 tabular-nums text-app-muted">
                          <Clock3 className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>
                            {fmt(t.forecastUsuallyTime, { time: fmt(t.forecastMinutesRange, { low: 6, high: 9 }) })}
                            {specs.length > 1 && ` (${t.forecastPerSpec})`}
                          </span>
                        </p>
                      )}

                      {isRunning && (
                        <>
                          {/* The row's track only says "running": the pill travels the hairline, it never shows progress. */}
                          <RailTrack running className="mx-3 mb-1" />
                          <p className="mt-1 px-3 pb-1 text-[11px] leading-4 tabular-nums text-app-muted">{execInfo(t, rail.progress, rail.held)}</p>
                        </>
                      )}

                      {rail.delivery && (
                        <DeliveryStrip
                          key={rail.delivery.specs.join("+")}
                          delivery={rail.delivery}
                          loop={rail.loop}
                          act={(type) => act({ type, rail: i })}
                          animate={!reducedMotion}
                          t={t}
                        />
                      )}

                      {!isRunning && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-app-line/[0.02] bg-app-bg/20 px-3 py-1.5">
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <div className="inline-flex items-center">
                              <Workflow className="mr-1 h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
                              <span className="mr-0.5 inline-grid h-5 w-5 shrink-0 place-items-center text-app-muted" aria-hidden="true">
                                <Info className="h-3.5 w-3.5" />
                              </span>
                              <span className="relative min-w-0">
                                <select
                                  aria-label={fmt(t.ariaRailLoop, { rail: label })}
                                  title={t.controlsLoopTitle}
                                  value={rail.loop}
                                  onChange={(event) => act({ type: "setLoop", rail: i, loop: event.target.value as Loop })}
                                  className={cn(
                                    "h-7 w-full max-w-40 appearance-none truncate rounded-[6px] border border-app-line/[0.045] bg-transparent pl-2 pr-6 text-[11px] text-app-muted hover:text-app-fg",
                                    focusRing,
                                  )}
                                >
                                  <optgroup label={t.controlsBuiltIn}>
                                    {LOOPS.filter((entry) => !entry.custom).map((entry) => (
                                      <option key={entry.id} value={entry.id}>
                                        {t[`loopName_${entry.id}`]}
                                      </option>
                                    ))}
                                  </optgroup>
                                  <optgroup label={t.controlsCustomLoops}>
                                    {LOOPS.filter((entry) => entry.custom).map((entry) => (
                                      <option key={entry.id} value={entry.id}>
                                        {t[`loopName_${entry.id}`]}
                                      </option>
                                    ))}
                                  </optgroup>
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-app-muted opacity-50" aria-hidden="true" />
                              </span>
                            </div>
                            <p className="max-w-[200px] truncate text-[11px] text-app-muted" title={loopDescription}>
                              {loopDescription}
                            </p>
                          </div>
                          <span
                            className="inline-flex h-7 shrink-0 items-center gap-1 self-start whitespace-nowrap rounded-[6px] border border-app-line/[0.045] px-2 text-[11px] text-app-muted"
                            aria-hidden="true"
                          >
                            <GitPullRequest className="h-3 w-3" /> {t.targetPrNew}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* droppable body: the rail's specs, stacked */}
                    <div
                      ref={(el) => {
                        if (el) slotEls.current.set(i, el);
                        else slotEls.current.delete(i);
                      }}
                      className={cn(
                        "min-h-[56px] space-y-1.5 rounded-b-[14px] px-3 py-2 transition-colors duration-150",
                        isOver ? "bg-app-info/[0.06]" : droppable && "bg-app-info/[0.02]",
                      )}
                    >
                      {specs.length === 0 && (
                        <div
                          className={cn(
                            "flex h-10 items-center justify-center rounded-[10px] border-y text-xs transition-colors duration-150",
                            isOver ? "border-app-info/60 text-app-info" : droppable ? "border-app-info/35 text-app-info" : "border-app-line/10 text-app-muted",
                          )}
                        >
                          <span className="select-none">{isOver ? t.rowDropHere : droppable ? t.rowDropOnThisRail : t.rowDropHint}</span>
                        </div>
                      )}
                      {specs.map((spec) => {
                        const menuOpen = railMenu === spec.id && !isRunning;
                        const toggleMenu = () => !isRunning && setRailMenu(menuOpen ? null : spec.id);
                        const title = specTitle(t, spec);
                        return (
                          <div key={spec.id} className="relative">
                            <div
                              ref={(el) => {
                                if (el) railCardEls.current.set(spec.id, el);
                                else railCardEls.current.delete(spec.id);
                              }}
                              data-rail-menu
                              role="button"
                              tabIndex={0}
                              aria-haspopup={isRunning ? undefined : "menu"}
                              aria-expanded={isRunning ? undefined : menuOpen}
                              aria-label={`${fmt(t.cardSpecLabel, { id: spec.id })}: ${title}, ${fmt(t.ariaPriority, {
                                priority: t[`priority_${spec.priority}`],
                              })}, ${fmt(t.ariaOnRail, { rail: label })}`}
                              draggable={!isRunning}
                              onDragStart={(event) => onCardDragStart(event, spec.id)}
                              onDragEnd={onDragEnd}
                              onClick={toggleMenu}
                              onContextMenu={(event) => {
                                event.preventDefault();
                                if (!isRunning) setRailMenu(spec.id);
                              }}
                              onKeyDown={(event) => {
                                if (event.target !== event.currentTarget) return;
                                if (event.key === "Enter" || event.key === " " || event.key === "ContextMenu") {
                                  event.preventDefault();
                                  toggleMenu();
                                } else if (event.key === "Escape" && menuOpen) {
                                  setRailMenu(null);
                                }
                              }}
                              className={cn(
                                "flex items-center gap-2 rounded-[10px] border border-app-line/[0.035] bg-app-card/60 px-3 py-2.5 transition-colors hover:border-app-line/[0.055] hover:bg-app-card/80",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-info/60",
                                !isRunning && "cursor-grab active:cursor-grabbing",
                                dragging === spec.id && "opacity-40",
                                flights.some((f) => f.spec === spec.id)
                                  ? "opacity-0"
                                  : "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-200",
                              )}
                            >
                              <span className="shrink-0 font-mono text-[11px] text-app-fg">#{spec.id}</span>
                              <span className="min-w-0 flex-1 truncate text-sm text-app-fg" title={title}>
                                {title}
                              </span>
                              <PriorityBadge priority={spec.priority} t={t} />
                            </div>
                            {menuOpen && (
                              <div
                                role="menu"
                                data-rail-menu
                                aria-label={fmt(t.ariaSpecActions, { id: spec.id })}
                                onKeyDown={(event) => {
                                  if (event.key === "Escape" || event.key === "Tab") {
                                    if (event.key === "Escape") event.preventDefault();
                                    setRailMenu(null);
                                    railCardEls.current.get(spec.id)?.focus();
                                  }
                                }}
                                className="absolute left-2 top-[calc(100%-2px)] z-30 min-w-[160px] rounded-[10px] border border-app-line/[0.055] bg-app-card p-1 shadow-xl shadow-black/40"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  autoFocus
                                  onClick={() => {
                                    setRailMenu(null);
                                    act({ type: "unassign", rail: i, spec: spec.id });
                                  }}
                                  className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-left text-xs text-app-warning transition-colors hover:bg-app-warning/10 focus-visible:bg-app-warning/10 focus-visible:outline-none"
                                >
                                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                                  {t.rowMoveToSpecs}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </AppWindow>
      {toast && toastText && (
        // The app's toast (sonner with SPECRAILS_TOAST_CLASS_NAMES): glass card, the type's glyph, a tinted hairline.
        <div
          key={toast.id}
          role="status"
          className={cn(
            "pointer-events-none absolute bottom-3 right-3 z-50 flex w-[300px] max-w-[calc(100%-1.5rem)] items-start gap-2 overflow-hidden rounded-[10px] border bg-app-card/30 p-3 pr-8 text-xs text-app-fg shadow-lg backdrop-blur-md",
            "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2",
            TOAST_BORDER[TOAST_TONE[toast.kind]],
          )}
        >
          <ToastGlyph tone={TOAST_TONE[toast.kind]} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-sm font-medium">{toastText.text}</p>
            {toastText.description && <p className="mt-0.5 text-app-muted">{toastText.description}</p>}
          </div>
          <X className="absolute right-2 top-2 h-3 w-3 text-app-muted" aria-hidden="true" />
        </div>
      )}
      {state.confirmingLaunchAll && (
        <LaunchAllDialog
          railCount={launching.length}
          specCount={launching.reduce((sum, rail) => sum + rail.specs.length, 0)}
          focus={dialogFocus}
          onConfirm={() => closeLaunchAll({ type: "launchAll" })}
          onCancel={() => closeLaunchAll({ type: "cancelLaunchAll" })}
          t={t}
        />
      )}
      {flights.map((flight) => (
        <FlyingCard key={flight.key} flight={flight} onDone={landFlight} t={t} />
      ))}
    </div>
  );
}
