import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  Check,
  ChevronDown,
  CircleSlash,
  CornerDownLeft,
  Eye,
  GitBranch,
  GitPullRequest,
  GripVertical,
  Info,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Rocket,
  ScrollText,
  Square,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { AppWindow, LiveDot, RailMark } from "@/components/demos/AppFrame";
import { en, loaders, type McpText } from "@/components/demos/i18n/mcp";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { WORLD_PROJECT, WORLD_SPECS, useDemoWorld, type DemoWorld, type WorldRunState, type WorldSpec } from "@/components/demos/world";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { useI18n, type LanguageId } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * MCP demo: Claude Code drives Specrails through its MCP server. A prompt chip
 * types into the terminal, tool calls stream in, and the Specrails Rails window
 * beside it reacts live (idle → running → ready for review → draft PR) while a
 * packet crosses the gap between the two windows on every call.
 *
 * The Rails window is the board's Rails panel at its compact density (under
 * 320px wide): the toolbar with its live summary, and one mini-card per rail
 * (lamp + name, spec id pills, loop and target PR pickers, Log / Stop / Play,
 * the run's live line, the delivery strip). Its controls are shown, not
 * operable: here the agent drives.
 *
 * Calls, refs, confirmations and result summaries follow the real catalog
 * (tool(action, …) as the agent runbook writes it): costly and external calls
 * are confirmed by the person in the client's own dialog before they run.
 *
 * The rails are the shared world's (specs 142–144): what the visitor did in
 * another scene is already here when this one mounts, and each prompt is
 * written from the rails as they stand, so the agent only launches what is
 * still idle. The terminal speaks the site's language: the agent's prose is
 * translated, the tool results are the server's own strings in that language,
 * and tool names, actions, arguments and refs stay as they are.
 */

// ─── Model ────────────────────────────────────────────────────────────────────

type PromptId = "launch" | "inbox" | "spend";
type RailStatus = "idle" | "queued" | "running" | "held" | "stopped" | "review" | "pr" | "ready" | "merged";

interface Rail {
  spec: WorldSpec;
  status: RailStatus;
  progress: number;
}

type Line =
  | { kind: "prompt"; text: string }
  | { kind: "call"; tool: string; args: string }
  /** The client's confirmation dialog for a costly or external call, answered by the person. */
  | { kind: "confirm"; text: string; yes: string; by: string }
  | { kind: "result"; text: string; meta?: string }
  | { kind: "bullet"; text: string }
  | { kind: "table"; rows: ReadonlyArray<readonly [string, string]>; total: string; totalLabel: string }
  | { kind: "assistant"; text: string };

type RailPatch = readonly [number, Partial<Pick<Rail, "status" | "progress">>];

interface StreamEvent {
  /** Delay (ms) before this event lands. */
  wait: number;
  line?: Line;
  rails?: readonly RailPatch[];
  /** Fires a packet from the terminal to the Specrails window. */
  beam?: boolean;
}

const PROJECT = WORLD_PROJECT;

/** Rail 1–3 carry the first three specs of the world's backlog. */
const RAIL_SPECS: readonly WorldSpec[] = WORLD_SPECS.slice(0, 3);
/** Short ids of each rail's run and delivery, as refs show them. */
const RUN_IDS = ["8f3c", "b27e", "e51a"] as const;
const DELIVERY_IDS = ["d41c", "a90f", "c3e7"] as const;

const FROM_WORLD: Record<WorldRunState, RailStatus> = {
  running: "running",
  held: "held",
  stopped: "stopped",
  review: "review",
  draft: "pr",
  ready: "ready",
  merged: "merged",
};

/** The rails as the world left them: a spec with a run is on its rail in that state. */
function railsFrom(world: DemoWorld): Rail[] {
  return RAIL_SPECS.map((spec) => {
    const run = world.runs[spec.id];
    const status = run ? FROM_WORLD[run.state] : "idle";
    return { spec, status, progress: status === "running" || status === "held" ? 0.4 : 0 };
  });
}

function specTitle(t: McpText, id: number): string {
  return (t as unknown as Record<string, string>)[`specTitle_${id}`] ?? "";
}

/** The prompt each chip types, in the terminal's language. */
function promptText(t: McpText, id: PromptId): string {
  return id === "launch" ? t.promptLaunch : id === "inbox" ? t.promptInbox : t.promptSpend;
}

/** Progress of the followed runs at each tick, by their place in the wait. */
const PROGRESS: readonly (readonly number[])[] = [
  [0.36, 0.64, 1, 1],
  [0.22, 0.48, 0.66, 0.84],
  [0.17, 0.4, 0.55, 0.72],
];

function runRefs(indices: readonly number[]): string {
  const more = indices.length > 1 ? `, +${indices.length - 1}` : "";
  return `[run:${PROJECT}/${RUN_IDS[indices[0]]}…${more}]`;
}

/** PR numbers as a person writes them: a range when they are three or more in a row. */
function prList(specs: readonly WorldSpec[]): string {
  const numbers = specs.map((spec) => spec.pr);
  const inARow = numbers.every((n, i) => i === 0 || n === numbers[i - 1] + 1);
  if (numbers.length >= 3 && inARow) return `#${numbers[0]}–#${numbers[numbers.length - 1]}`;
  return numbers.map((n) => `#${n}`).join(", ");
}

/** One delivery decision: the call, the person's yes in the client's dialog, the outcome. */
function createPr(t: McpText, index: number, first: boolean): StreamEvent[] {
  const spec = RAIL_SPECS[index];
  const effect = `${fmt(t.srvDeliveriesEffectCreatePr, { branch: spec.branch, base: "main" })} ${t.srvConfirmExternal}`;
  return [
    {
      wait: first ? 300 : 200,
      beam: true,
      line: {
        kind: "call",
        tool: "specrails_deliveries",
        args: `decide, ref: delivery:${PROJECT}/${DELIVERY_IDS[index]}…, decision: create_pr`,
      },
    },
    {
      wait: 200,
      line: { kind: "confirm", text: fmt(t.srvConfirmAsk, { effect }), yes: t.srvConfirmYes, by: t.confirmedByYou },
    },
    {
      wait: 250,
      line: {
        kind: "result",
        text: fmt(t.srvDeliveriesDecided, {
          decision: t.srvOfferCreatePr,
          title: specTitle(t, spec.id),
          status: t.srvStatusReview,
        }),
        meta: `prUrl: …/${PROJECT}/pull/${spec.pr}`,
      },
      rails: [[index, { status: "pr" }]],
    },
  ];
}

/**
 * "Launch the ready specs and ping me", from the rails as they stand: only idle
 * rails are launched, runs already under way are followed with them, and a
 * draft PR is opened for what settled in this turn. With no idle rail the
 * agent reads the rails and says so instead of launching.
 */
function launchEvents(t: McpText, rails: readonly Rail[]): StreamEvent[] {
  const indices = rails.map((_, i) => i);
  const idle = indices.filter((i) => rails[i].status === "idle");
  const running = indices.filter((i) => rails[i].status === "running");
  const followed = indices.filter((i) => idle.includes(i) || running.includes(i));
  const events: StreamEvent[] = [];

  if (idle.length === 0) {
    const count = (statuses: readonly RailStatus[]) => rails.filter((rail) => statuses.includes(rail.status)).length;
    events.push(
      { wait: 300, beam: true, line: { kind: "call", tool: "specrails_rails", args: "list" } },
      {
        wait: 500,
        line: {
          kind: "result",
          text: fmt(t.srvRailsList, {
            count: rails.length,
            free: count(["idle", "stopped", "merged"]),
            busy: count(["running", "queued", "held"]),
            waiting: count(["review", "pr", "ready"]),
          }),
        },
      },
    );
    if (running.length === 0) {
      events.push({ wait: 600, line: { kind: "assistant", text: fmt(t.launchNothing, { other: t.srvChooseOther }) } });
      return events;
    }
    events.push({ wait: 500, line: { kind: "assistant", text: t.launchFollowing } });
  } else {
    const n = idle.length;
    const effect = [
      fmt(t.srvRunsPreviewLaunchAll, { count: n }),
      t.srvConfirmCostly,
      fmt(t.srvConfirmCost, { low: (0.8 * n).toFixed(2), high: (1.7 * n).toFixed(2) }),
      ...(n > 1 ? [fmt(t.srvConfirmRuns, { count: n })] : []),
    ].join(" ");
    events.push(
      { wait: 300, beam: true, line: { kind: "call", tool: "specrails_runs", args: "launch_all" } },
      {
        wait: 300,
        line: { kind: "confirm", text: fmt(t.srvConfirmAsk, { effect }), yes: t.srvConfirmYes, by: t.confirmedByYou },
      },
      {
        wait: 400,
        line: { kind: "result", text: fmt(t.srvRunsLaunched, { count: n }) },
        // The machine starts two at a time: a third run waits a moment for its slot.
        rails: idle.map((i, k): RailPatch => (k < 2 ? [i, { status: "running", progress: k === 0 ? 0.08 : 0.04 }] : [i, { status: "queued" }])),
      },
    );
  }

  const tick = (step: number, from = 0): RailPatch[] =>
    followed.slice(from).map((i, k): RailPatch => [i, { progress: PROGRESS[k + from][step] }]);
  // A run that finished reads "Done"; the fired item carries the delivery it produced.
  const item = (index: number) => fmt(t.srvWaitItem, { ref: `run:${PROJECT}/${RUN_IDS[index]}…`, label: t.srvStatusDone });
  const produced = (index: number) => `delivery: delivery:${PROJECT}/${DELIVERY_IDS[index]}…, deliveryStatus: on_review`;
  const [first, ...rest] = followed;

  events.push(
    {
      wait: 500,
      beam: true,
      line: { kind: "call", tool: "specrails_wait", args: `until, refs: ${runRefs(followed)}` },
      rails: idle.slice(2).map((i): RailPatch => [i, { status: "running", progress: 0.03 }]),
    },
    { wait: 700, rails: tick(0) },
    { wait: 700, rails: tick(1) },
    { wait: 700, rails: [[first, { status: "review", progress: 1 }], ...tick(2, 1)] },
    { wait: 300, line: { kind: "result", text: fmt(t.srvWaitFiredOne, { item: item(first) }), meta: produced(first) } },
  );
  if (rest.length > 0) {
    const [second, third] = rest;
    events.push(
      // Never poll: the next wait resumes from the cursor the last one returned.
      {
        wait: 1000,
        beam: true,
        line: { kind: "call", tool: "specrails_wait", args: `until, refs: ${runRefs(rest)}, since: <cursor>` },
        rails: tick(3, 1),
      },
      {
        wait: 600,
        rails: [[second, { status: "review", progress: 1 }], ...(third === undefined ? [] : [[third, { progress: 0.9 }] as RailPatch])],
      },
      {
        wait: 500,
        line: {
          kind: "result",
          text:
            third === undefined
              ? fmt(t.srvWaitFiredOne, { item: item(second) })
              : fmt(t.srvWaitFired, { count: rest.length, item: item(second) }),
          meta: produced(second),
        },
        rails: third === undefined ? [] : [[third, { status: "review", progress: 1 }]],
      },
    );
  }
  followed.forEach((index, k) => events.push(...createPr(t, index, k === 0)));

  const specs = followed.map((i) => rails[i].spec);
  const prs = prList(specs);
  const done =
    specs.length === rails.length
      ? fmt(t.launchDoneAll, { prs })
      : specs.length === 1
        ? fmt(t.launchDoneOne, { title: specTitle(t, specs[0].id), prs })
        : fmt(t.launchDoneMany, { count: specs.length, prs });
  const left = rails.filter((_, i) => !followed.includes(i)).map((rail) => `#${rail.spec.id}`);
  events.push({
    wait: 600,
    line: {
      kind: "assistant",
      text: left.length > 0 ? `${done} ${fmt(t.launchSkipped, { specs: left.join(", ") })}` : done,
    },
  });
  return events;
}

/** "What needs me right now?": the sample question and review, plus the rails ready for review. */
function inboxEvents(t: McpText, rails: readonly Rail[]): StreamEvent[] {
  const reviews = rails.filter((rail) => rail.status === "review").map((rail) => specTitle(t, rail.spec.id));
  const kinds = `${fmt(t.srvInboxKindsQuestion, { count: 1 })}, ${fmt(t.srvInboxKindsReview, { count: reviews.length + 1 })}`;
  const review = (title: string): StreamEvent => ({
    wait: 250,
    line: { kind: "bullet", text: `${t.srvInboxKindReview} · ${title} — ${t.srvStatusReview}` },
  });
  return [
    { wait: 350, beam: true, line: { kind: "call", tool: "specrails_inbox", args: "list" } },
    {
      wait: 700,
      line: {
        kind: "result",
        text: fmt(t.srvInboxList, { count: reviews.length + 2, kinds, title: t.inboxQuestionTitle, project: PROJECT }),
      },
    },
    {
      wait: 250,
      line: {
        kind: "bullet",
        text: `${t.srvInboxKindQuestion} · ${t.inboxQuestionTitle} — ${t.inboxQuestionText}`,
      },
    },
    ...reviews.map(review),
    review(t.inboxReviewTitle),
    {
      wait: 600,
      line: {
        kind: "assistant",
        text:
          reviews.length === 0
            ? fmt(t.inboxAnswer, { other: t.srvChooseOther })
            : fmt(t.inboxAnswerMore, {
                count: reviews.length + 2,
                reviews: reviews.length + 1,
                title: reviews[0],
                other: t.srvChooseOther,
              }),
      },
    },
  ];
}

/** The server writes money in the person's locale (`Intl` currency, USD). */
const LOCALE: Record<LanguageId, string> = { en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", pt: "pt-PT", it: "it-IT", zh: "zh-CN", ja: "ja-JP" };

function usd(language: LanguageId, value: number): string {
  return new Intl.NumberFormat(LOCALE[language] ?? "en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** "How much did we spend today?": the app overview (with what runs and waits now), then the spend. */
function spendEvents(t: McpText, rails: readonly Rail[], language: LanguageId): StreamEvent[] {
  const running = rails.filter((rail) => rail.status === "running" || rail.status === "queued").length;
  const waiting = rails.filter((rail) => rail.status === "review").length + 2;
  const headline = [
    ...(running > 0 ? [fmt(t.srvOverviewRunning, { count: running })] : []),
    fmt(t.srvOverviewNeedsYou, { count: waiting }),
    fmt(t.srvOverviewDoneToday, { count: 3 }),
  ].join(", ");
  return [
    { wait: 300, beam: true, line: { kind: "call", tool: "specrails_overview", args: "app" } },
    {
      wait: 500,
      line: {
        kind: "result",
        text: fmt(t.srvOverviewApp, { headline, spend: fmt(t.srvOverviewSpendEstimated, { usd: "6.83" }) }),
      },
    },
    { wait: 300, beam: true, line: { kind: "call", tool: "specrails_insights", args: "spend" } },
    {
      wait: 500,
      line: {
        kind: "result",
        text: fmt(t.srvInsightsSpendEstimated, {
          usd: usd(language, 6.83),
          where: "",
          period: t.srvInsightsToday,
          runs: 9,
          estimated: usd(language, 1.12),
        }),
      },
    },
    {
      wait: 200,
      line: {
        kind: "table",
        rows: [
          [t.catImplementation, usd(language, 4.82)],
          [t.catMissions, usd(language, 1.37)],
          [t.catSpecs, usd(language, 0.64)],
        ],
        total: usd(language, 6.83),
        totalLabel: t.total,
      },
    },
    { wait: 600, line: { kind: "assistant", text: t.spendAnswer } },
  ];
}

const PROMPT_IDS: readonly PromptId[] = ["launch", "inbox", "spend"];

type Running = PromptId | "custom";

interface ScriptContext {
  t: McpText;
  rails: readonly Rail[];
  /** Custom prompts suggest the chips in turn. */
  hint: number;
  /** Set on the session's first call when the person does not write English: it sticks. */
  lang: string | null;
  language: LanguageId;
}

/** The stream a prompt plays, written from the rails and the language of this moment. */
function eventsFor(running: Running, { t, rails, hint, lang, language }: ScriptContext): StreamEvent[] {
  const events =
    running === "launch"
      ? launchEvents(t, rails)
      : running === "inbox"
        ? inboxEvents(t, rails)
        : running === "spend"
          ? spendEvents(t, rails, language)
          : [
              {
                wait: 700,
                line: {
                  kind: "assistant" as const,
                  text: fmt(t.customAnswer, { prompt: promptText(t, PROMPT_IDS[hint % PROMPT_IDS.length]) }),
                },
              },
            ];
  if (!lang) return events;
  const firstCall = events.findIndex((event) => event.line?.kind === "call");
  return events.map((event, i) =>
    i === firstCall && event.line?.kind === "call"
      ? { ...event, line: { ...event.line, args: `${event.line.args}, lang: ${lang}` } }
      : event,
  );
}

interface State {
  lines: { id: number; line: Line }[];
  nextId: number;
  input: string;
  running: Running | null;
  /** The prompt being typed and the stream that answers it. */
  prompt: string;
  events: readonly StreamEvent[];
  phase: "idle" | "typing" | "stream";
  typed: number;
  step: number;
  rails: Rail[];
  beam: number;
  beamOn: boolean;
  hint: number;
  /** Autoplay asked for a prompt: the demo writes it from the rails and the language of that moment. */
  auto: number;
}

type Action =
  | { type: "auto" }
  | { type: "run"; prompt: PromptId; text: string; events: readonly StreamEvent[] }
  | { type: "typeChar" }
  | { type: "enter" }
  | { type: "advance" }
  | { type: "input"; text: string }
  | { type: "submit"; running: Running; events: readonly StreamEvent[] }
  | { type: "beamOff" };

function initialState(world: DemoWorld): State {
  return {
    lines: [],
    nextId: 1,
    input: "",
    running: null,
    prompt: "",
    events: [],
    phase: "idle",
    typed: 0,
    step: 0,
    rails: railsFrom(world),
    beam: 0,
    beamOn: false,
    hint: 0,
    auto: 0,
  };
}

function pushLine(state: State, line: Line): State {
  return { ...state, lines: [...state.lines, { id: state.nextId, line }], nextId: state.nextId + 1 };
}

/** Typed prompts match a chip regardless of case and trailing punctuation. */
function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/^[¿¡\s]+/, "").replace(/[.?!？！。\s]+$/, "");
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "auto":
      return state.running ? state : { ...state, auto: state.auto + 1 };
    case "run":
      if (state.running) return state;
      return {
        ...state,
        running: action.prompt,
        prompt: action.text,
        events: action.events,
        phase: "typing",
        typed: 0,
        step: 0,
        input: "",
      };
    case "typeChar": {
      if (state.phase !== "typing" || !state.running) return state;
      const typed = Math.min(state.prompt.length, state.typed + 1);
      return { ...state, typed, input: state.prompt.slice(0, typed) };
    }
    case "enter":
      if (state.phase !== "typing" || !state.running) return state;
      return { ...pushLine(state, { kind: "prompt", text: state.prompt }), input: "", phase: "stream", step: 0 };
    case "advance": {
      if (state.phase !== "stream" || !state.running) return state;
      const event = state.events[state.step];
      if (!event) return { ...state, running: null, phase: "idle" };
      let next: State = event.line ? pushLine(state, event.line) : state;
      if (event.rails && event.rails.length > 0) {
        const rails = next.rails.map((rail) => ({ ...rail }));
        for (const [index, patch] of event.rails) {
          // A run never loses ground: one that was already under way keeps its lead.
          const progress = patch.status ? patch.progress : Math.max(rails[index].progress, patch.progress ?? 0);
          rails[index] = { ...rails[index], ...patch, progress: progress ?? rails[index].progress };
        }
        next = { ...next, rails };
      }
      if (event.beam) next = { ...next, beam: next.beam + 1, beamOn: true };
      const step = state.step + 1;
      if (step >= state.events.length) {
        return { ...next, step, running: null, phase: "idle", hint: state.running === "custom" ? state.hint + 1 : state.hint };
      }
      return { ...next, step };
    }
    case "input":
      if (state.running) return state;
      return { ...state, input: action.text };
    case "submit": {
      const text = state.input.trim();
      if (state.running || !text) return state;
      return {
        ...pushLine(state, { kind: "prompt", text }),
        input: "",
        running: action.running,
        prompt: text,
        events: action.events,
        phase: "stream",
        step: 0,
      };
    }
    case "beamOff":
      return state.beamOn ? { ...state, beamOn: false } : state;
  }
}

const TYPE_MS = 28;
const ENTER_MS = 260;
const BEAM_MS = 950;

const SCRIPT: DemoStep<Action>[] = [{ at: 700, action: { type: "auto" } }];

// ─── Pieces ───────────────────────────────────────────────────────────────────

const ENTER = "motion-safe:animate-in fade-in slide-in-from-bottom-1 duration-200";
const SPINNER = ["✻", "✳", "✢", "·", "✢", "✳"] as const;

function TerminalLine({ line }: { line: Line }) {
  switch (line.kind) {
    case "prompt":
      return (
        <div className={cn("mt-2 flex gap-2 rounded bg-app-line/[0.04] px-1.5 py-0.5 text-app-soft first:mt-0", ENTER)}>
          <span className="text-app-muted" aria-hidden="true">
            &gt;
          </span>
          <span className="min-w-0 break-words">{line.text}</span>
        </div>
      );
    case "call":
      return (
        <div className={cn("mt-2 flex gap-2", ENTER)}>
          <span className="text-app-success" aria-hidden="true">
            ⏺
          </span>
          <span className="min-w-0 break-words">
            <span className="font-semibold text-app-fg">{line.tool}</span>
            <span className="text-app-muted">({line.args})</span>
          </span>
        </div>
      );
    case "confirm":
      return (
        <div className={cn("ml-4 mt-1 rounded border border-app-line/15 px-2 py-1", ENTER)}>
          <p className="min-w-0 break-words text-app-soft">{line.text}</p>
          <p className="text-app-success">
            <span aria-hidden="true">☑ </span>
            <span className="sr-only">{line.by}</span>
            {line.yes}
          </p>
        </div>
      );
    case "result":
      return (
        <div className={cn("flex gap-2 pl-4 text-app-muted", ENTER)}>
          <span aria-hidden="true">⎿</span>
          <span className="min-w-0 break-words">
            {line.text}
            {line.meta && <span className="block text-app-muted/80">{line.meta}</span>}
          </span>
        </div>
      );
    case "bullet":
      return (
        <div className={cn("flex gap-2 pl-8 text-app-soft", ENTER)}>
          <span aria-hidden="true" className="text-app-muted">
            •
          </span>
          <span className="min-w-0 break-words">{line.text}</span>
        </div>
      );
    case "table":
      return (
        <div className={cn("pl-8", ENTER)}>
          <div className="grid w-fit grid-cols-[auto_auto] gap-x-8 text-app-soft">
            {line.rows.map(([label, value]) => (
              <div key={label} className="contents">
                <span>{label}</span>
                <span className="text-right tabular-nums">{value}</span>
              </div>
            ))}
            <span className="mt-0.5 border-t border-app-line/15 pt-0.5 font-semibold text-app-fg">{line.totalLabel}</span>
            <span className="mt-0.5 border-t border-app-line/15 pt-0.5 text-right font-semibold tabular-nums text-app-fg">
              {line.total}
            </span>
          </div>
        </div>
      );
    case "assistant":
      return (
        <div className={cn("mt-2 flex gap-2 text-app-fg", ENTER)}>
          <span aria-hidden="true">⏺</span>
          <span className="min-w-0 break-words font-sans text-[12.5px] leading-relaxed">{line.text}</span>
        </div>
      );
  }
}

// ─── The Rails panel (desktop RailsBoard + compact RailRow) ───────────────────

/** A rail's own status is idle or running; a run under way may be held (waiting for a slot, a usage limit). */
const RUNNING: readonly RailStatus[] = ["running", "queued", "held"];
/** The spec sits on its rail until its run ends; then the delivery carries it. */
const ON_RAIL: readonly RailStatus[] = ["idle", ...RUNNING];

type Lamp = "queued" | "working" | "blocked";

/** Desktop `RunStateDot`: a hollow ring while nothing runs or the run waits to start, the pulsing info lamp while it works, amber when a limit blocks it. */
function lampOf(status: RailStatus): Lamp {
  return status === "running" ? "working" : status === "held" ? "blocked" : "queued";
}

function RunLamp({ lamp, label, live }: { lamp: Lamp; label?: string; live: boolean }) {
  const a11y = label ? ({ role: "img", "aria-label": label } as const) : ({ "aria-hidden": true } as const);
  return (
    <span className="inline-flex shrink-0" {...a11y}>
      {lamp === "queued" ? (
        <span className="h-1.5 w-1.5 rounded-full border border-app-muted" />
      ) : (
        <LiveDot tone={lamp === "working" ? "info" : "warning"} live={lamp === "working" && live} small />
      )}
    </span>
  );
}

/** Desktop `formatElapsed` (not localized). */
function elapsed(seconds: number): string {
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

/** Desktop RailPrDecisionStrip, per decision: the state pill's tone, object glyph and label. */
const DELIVERY: Partial<Record<RailStatus, { tone: string; icon: LucideIcon; label: (t: McpText) => string }>> = {
  review: { tone: "border-app-review/30 text-app-review", icon: GitBranch, label: (t) => t.statusReview },
  pr: { tone: "border-app-review/30 text-app-review", icon: GitPullRequest, label: (t) => t.statusDraft },
  ready: { tone: "border-app-review/30 text-app-review", icon: GitPullRequest, label: (t) => t.statusPrReady },
  stopped: { tone: "border-app-line/10 text-app-muted", icon: CircleSlash, label: (t) => t.statusStopped },
};

const STRIP_PRIMARY = "inline-flex items-center gap-1 rounded-md bg-app-primary px-2 py-1 text-xs font-medium text-app-bg";
const STRIP_OUTLINE = "inline-flex items-center gap-1 rounded-md border border-app-line/15 px-2 py-1 text-xs font-medium text-app-muted";

/** The rail's delivery strip at compact density. Its actions are shown, not operable: the agent decides here. */
function DeliveryStrip({ rail, t }: { rail: Rail; t: McpText }) {
  const look = DELIVERY[rail.status];
  if (!look) return null;
  const Icon = look.icon;
  const more = (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-app-line/15 text-app-muted">
      <MoreHorizontal className="h-2.5 w-2.5" />
    </span>
  );
  // Desktop `DeliveryArrival` (compact): the mark arrives, a check draws in and the PR number follows.
  const arrival = (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1.5" aria-hidden="true">
        <RailMark size={26} state="arrive" />
        <Check
          className="h-3 w-3 text-app-success motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-both motion-safe:delay-500 motion-safe:duration-300"
          strokeWidth={2.5}
        />
      </span>
      <span className="text-sm font-semibold leading-none tabular-nums text-app-info">#{rail.spec.pr}</span>
    </span>
  );
  return (
    <div className="mt-1 flex flex-wrap items-center gap-1 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200">
      {(rail.status === "pr" || rail.status === "ready") && (
        <span role="status" className="sr-only">
          {fmt(t.deliveryArrived, { number: rail.spec.pr })}
        </span>
      )}
      <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium", look.tone)}>
        <Icon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
        <span className="tabular-nums">#{rail.spec.id}</span>
        <span aria-hidden="true">·</span>
        <span>{look.label(t)}</span>
      </span>
      {rail.status === "review" && (
        <span className="contents" aria-hidden="true">
          <span className="inline-flex items-center gap-1 rounded-md border border-app-primary/40 bg-app-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-app-primary">
            <Eye className="h-2.5 w-2.5" /> {t.prOpenReview}
          </span>
          <span className={STRIP_OUTLINE}>
            <GitPullRequest className="h-2.5 w-2.5" /> {t.prCreate}
          </span>
          {more}
        </span>
      )}
      {(rail.status === "pr" || rail.status === "ready") && (
        <>
          {arrival}
          <span className="contents" aria-hidden="true">
            <span className={STRIP_PRIMARY}>{rail.status === "pr" ? t.prPublish : t.prVerify}</span>
            {more}
          </span>
        </>
      )}
      {rail.status === "stopped" && (
        <span className="contents" aria-hidden="true">
          <span className={STRIP_PRIMARY}>
            <Play className="h-2.5 w-2.5" /> {t.prContinue}
          </span>
          <span className="inline-flex items-center rounded-md px-2 py-1 text-xs text-app-muted">{t.prDiscard}</span>
        </span>
      )}
      <span className="inline-grid size-6 shrink-0 place-items-center text-app-muted" aria-hidden="true">
        <Info className="size-3.5" />
      </span>
      {rail.status === "stopped" && <p className="basis-full text-[11px] leading-4 text-app-muted">{t.prStoppedHint}</p>}
    </div>
  );
}

/** Desktop RailRow, `density="compact"`: the mini-card of a rail in a panel under 320px wide. */
function RailRow({ rail, name, t, live }: { rail: Rail; name: string; t: McpText; live: boolean }) {
  const isRunning = RUNNING.includes(rail.status);
  const onRail = ON_RAIL.includes(rail.status);
  const held = rail.status === "queued" || rail.status === "held";
  const title = specTitle(t, rail.spec.id);
  const lampLabel =
    rail.status === "queued" ? t.statusQueued : rail.status === "held" ? t.statusHeld : isRunning ? t.statusRunning : t.statusIdle;
  const seconds = Math.round(rail.progress * 412);
  return (
    <li
      data-rail-status={rail.status}
      className={cn(
        "relative flex shrink-0 flex-col gap-1.5 rounded-xl border bg-app-card p-2.5 transition-colors",
        isRunning ? "border-app-info/40 shadow-sm" : "border-app-line/10",
      )}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <GripVertical className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
        <RunLamp lamp={lampOf(rail.status)} label={lampLabel} live={live} />
        <span className="min-w-0 flex-1 truncate text-xs font-medium text-app-fg">{name}</span>
      </div>

      {onRail && (
        <div className="flex flex-wrap gap-1">
          <span
            title={`#${rail.spec.id} ${title}`}
            className="inline-flex items-center rounded-md border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-app-info"
          >
            #{rail.spec.id}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-1" aria-hidden="true">
        {!isRunning && (
          <>
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="inline-flex items-center">
                <Workflow className="mr-1 h-3 w-3 shrink-0 text-app-muted" />
                <span className="mr-0.5 inline-grid size-5 shrink-0 place-items-center text-app-muted">
                  <Info className="size-3.5" />
                </span>
                <span className="flex h-7 max-w-40 items-center justify-between gap-1 rounded-md border border-app-line/10 px-2 text-[11px] text-app-muted">
                  <span className="min-w-0 truncate">{t.loopImplement}</span>
                  <ChevronDown className="h-3 w-3 shrink-0 opacity-50" />
                </span>
              </div>
              <p className="max-w-[200px] truncate text-[11px] leading-4 text-app-muted">{t.loopDescription}</p>
            </div>
            <div className="inline-flex items-center">
              <span className="inline-flex h-7 items-center gap-1 rounded-md border border-app-line/10 px-2 text-[11px] text-app-muted">
                <GitPullRequest className="h-3 w-3" />
                {t.targetPrNew}
              </span>
            </div>
          </>
        )}
        <div className="flex items-center gap-1.5">
          {isRunning && (
            <span className="inline-flex h-6 items-center gap-1 rounded-md border border-app-info/20 bg-app-info/5 px-2 text-[11px] font-semibold text-app-info">
              <ScrollText className="h-3 w-3" />
              {t.controlsLog}
            </span>
          )}
          {rail.status === "running" && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full text-app-muted">
              <Pause className="h-3.5 w-3.5 fill-current" />
            </span>
          )}
          <span
            title={isRunning ? t.controlsStop : onRail ? t.controlsPlay : t.controlsAddSpecsFirst}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full",
              isRunning ? "text-app-danger" : onRail ? "text-app-success" : "text-app-muted",
            )}
          >
            {isRunning ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
          </span>
        </div>
      </div>

      {isRunning && (
        <div className="mt-1 flex items-center gap-1.5 text-[11px] leading-4 tabular-nums text-app-muted">
          <span>{elapsed(seconds)}</span>
          {held && (
            <>
              <span aria-hidden="true">·</span>
              <span>{t.execHeld}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{fmt(t.execSteps, { count: Math.round(rail.progress * 7) })}</span>
          <span aria-hidden="true">·</span>
          <span>{fmt(t.execLines, { count: Math.round(rail.progress * 1840) })}</span>
        </div>
      )}

      <DeliveryStrip key={rail.status} rail={rail} t={t} />
    </li>
  );
}

function plural(count: number, one: string, other: string): string {
  return fmt(count === 1 ? one : other, { count });
}

/** Desktop RailsBoard toolbar: title, Add rail, Launch all (icon-only this narrow), then the live summary. */
function RailsToolbar({ rails, titleId, t, live }: { rails: readonly Rail[]; titleId: string; t: McpText; live: boolean }) {
  const count = (status: RailStatus) => rails.filter((rail) => rail.status === status).length;
  const running = count("running");
  const blocked = count("held");
  const waiting = count("queued");
  const ready = count("idle");
  const item = "inline-flex items-center gap-1.5 whitespace-nowrap text-app-fg";
  const button = "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md text-xs";
  return (
    <header className="shrink-0 border-b border-app-line/10 bg-app-bg/60">
      <div className="flex h-12 min-w-0 items-center gap-2 px-4">
        <h3 id={titleId} className="whitespace-nowrap text-sm font-semibold text-app-fg">
          {t.railsTitle}
        </h3>
        <div className="min-w-0 flex-1" />
        <span className={cn(button, "w-8 border border-app-line/15 bg-app-surface/20 font-medium text-app-fg")} title={t.railsAddRail} aria-hidden="true">
          <Plus className="h-3.5 w-3.5" />
        </span>
        <span
          className={cn(
            button,
            "px-3",
            ready > 0 ? "bg-app-primary font-semibold text-app-bg" : "border border-app-line/15 font-medium text-app-muted",
          )}
          title={t.railsLaunchAll}
          aria-hidden="true"
        >
          <Rocket className="h-3.5 w-3.5" />
          {ready > 0 && (
            <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-app-bg/25 px-1 font-semibold leading-none tabular-nums">
              {ready}
            </span>
          )}
        </span>
      </div>
      <div role="status" className="flex h-10 min-w-0 items-center gap-3 overflow-hidden px-4 text-xs tabular-nums text-app-muted">
        {running > 0 && (
          <span className={item}>
            <RunLamp lamp="working" live={live} />
            {plural(running, t.summaryRunningOne, t.summaryRunningOther)}
          </span>
        )}
        {blocked > 0 && (
          <span className={item}>
            <RunLamp lamp="blocked" live={false} />
            {plural(blocked, t.summaryBlockedOne, t.summaryBlockedOther)}
          </span>
        )}
        {waiting > 0 && (
          <span className={item}>
            <RunLamp lamp="queued" live={false} />
            {plural(waiting, t.summaryWaitingOne, t.summaryWaitingOther)}
          </span>
        )}
        {ready > 0 && (
          <span className={item}>
            <RunLamp lamp="queued" live={false} />
            {plural(ready, t.summaryReadyOne, t.summaryReadyOther)}
          </span>
        )}
        <span className="whitespace-nowrap">{plural(rails.length, t.railsCountOne, t.railsCountOther)}</span>
      </div>
    </header>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

/** Both windows share one height; the Rails panel scrolls inside, as the board's does. */
const WINDOW_BODY = "h-[360px] sm:h-[380px] lg:h-[440px] short:h-[calc(var(--stage-h)-3.5rem)]";

export default function McpDemo() {
  const t = useReplicaText(en, loaders);
  const { languageId } = useI18n();
  const { world, reportRun } = useDemoWorld();
  // The world as it was when the scene mounted: Restart remounts and reads it again.
  const [initial] = useState(() => initialState(world));
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, initial, SCRIPT);
  const { running, phase, typed, step, prompt, events, beam, beamOn, lines, rails, auto } = state;
  const streamRef = useRef<HTMLDivElement>(null);
  const railsRef = useRef<HTMLUListElement>(null);
  const inputId = useId();
  const railsTitleId = useId();
  const [frame, setFrame] = useState(0);
  const busy = running !== null;

  /** A prompt's stream, written now: these rails, this language, `lang` on the session's first call. */
  const script = (id: Running): StreamEvent[] =>
    eventsFor(id, {
      t,
      rails,
      hint: state.hint,
      lang: languageId !== "en" && !lines.some(({ line }) => line.kind === "call") ? languageId : null,
      language: languageId,
    });
  const run = (id: PromptId): Action => ({ type: "run", prompt: id, text: promptText(t, id), events: script(id) });

  // Autoplay: launch what is still idle; when the visitor already did it all, show what waits for them.
  const autoplay = useRef(run);
  autoplay.current = run;
  useEffect(() => {
    if (auto === 0) return;
    const open = rails.some((rail) => rail.status === "idle" || rail.status === "running");
    dispatch(autoplay.current(open ? "launch" : "inbox"));
    // Only a new autoplay request starts a prompt; the rails are read as they are then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, dispatch]);

  // Typing, then the stream of tool calls: one timer at a time.
  useEffect(() => {
    if (!running) return;
    let id: number | undefined;
    if (phase === "typing") {
      const done = typed >= prompt.length;
      id = window.setTimeout(() => dispatch(done ? { type: "enter" } : { type: "typeChar" }), done ? ENTER_MS : TYPE_MS);
    } else if (phase === "stream") {
      const event = events[step];
      id = window.setTimeout(() => dispatch({ type: "advance" }), event ? event.wait : 0);
    }
    return () => window.clearTimeout(id);
  }, [running, phase, typed, step, prompt, events, dispatch]);

  // The world hears what happens here: a launch, a run ready for review, a draft PR.
  // The same pass keeps the rail that just changed in view, inside the panel only.
  const reported = useRef(rails.map((rail) => rail.status));
  useEffect(() => {
    let changed = -1;
    rails.forEach((rail, index) => {
      if (reported.current[index] === rail.status) return;
      reported.current[index] = rail.status;
      changed = index;
      const next = rail.status === "running" ? "running" : rail.status === "review" ? "review" : rail.status === "pr" ? "draft" : null;
      if (!next) return;
      const before = world.runs[rail.spec.id];
      reportRun(rail.spec.id, { state: next, rail: before?.rail ?? index + 1, provider: before?.provider });
    });
    const list = railsRef.current;
    const row = changed >= 0 ? (list?.children[changed] as HTMLElement | undefined) : undefined;
    if (!list || !row || typeof list.scrollTo !== "function" || list.scrollHeight <= list.clientHeight) return;
    // The list is the rows' offset parent.
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight + 12;
    const target = top - 12 < list.scrollTop ? top - 12 : bottom > list.scrollTop + list.clientHeight ? bottom - list.clientHeight : null;
    if (target !== null) list.scrollTo({ top: Math.max(0, target), behavior: reducedMotion ? "auto" : "smooth" });
  }, [rails, world, reportRun, reducedMotion]);

  // Each call sends one packet across the gap.
  useEffect(() => {
    if (!beamOn) return;
    const id = window.setTimeout(() => dispatch({ type: "beamOff" }), BEAM_MS);
    return () => window.clearTimeout(id);
  }, [beam, beamOn, dispatch]);

  // The agent CLI's spinner glyph while a prompt streams.
  useInterval(() => setFrame((f) => f + 1), 140, busy && phase === "stream" && !reducedMotion);

  // Keep the newest terminal output in view, inside the terminal only.
  useEffect(() => {
    const el = streamRef.current;
    if (!el || el.scrollHeight <= el.clientHeight) return;
    if (typeof el.scrollTo === "function") el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion ? "auto" : "smooth" });
    else el.scrollTop = el.scrollHeight;
  }, [lines.length, busy, reducedMotion]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A chip's prompt typed by hand runs that prompt, in the site's language or in English.
    const typedText = normalize(state.input);
    const match = PROMPT_IDS.find((id) => [promptText(t, id), promptText(en, id)].some((text) => normalize(text) === typedText));
    const id: Running = match ?? "custom";
    act({ type: "submit", running: id, events: script(id) });
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={t.ariaDemo}
      className="relative flex flex-col gap-3 md:grid md:grid-cols-[minmax(0,1fr)_300px] md:gap-x-12 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-x-16"
    >
      {/* The visitor's own agent CLI: a plain terminal, not Specrails UI */}
      <AppWindow bare title={`claude — ~/${PROJECT}`} className="order-1 md:col-start-1 md:row-start-1">
        <div className={cn("flex flex-col bg-app-chrome font-mono text-[12px] leading-relaxed text-app-fg", WINDOW_BODY)}>
          <div className="mx-3 mt-3 shrink-0 rounded-md border border-app-line/15 px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5">
              <span>
                <span className="text-app-muted" aria-hidden="true">
                  ✻{" "}
                </span>
                <span className="font-semibold text-app-fg">Claude Code</span>
              </span>
              <span className="text-app-success">
                mcp: specrails <span aria-hidden="true">●</span>
                <span className="sr-only">({t.connected})</span>
              </span>
            </div>
            <div className="text-app-muted">cwd: ~/{PROJECT}</div>
          </div>

          <div
            ref={streamRef}
            role="log"
            aria-label={t.ariaLog}
            className="min-h-0 flex-1 overflow-y-auto px-3 py-2.5 [scrollbar-width:thin]"
          >
            {lines.length === 0 && !busy && (
              <p className="text-app-muted">{t.emptyHint}</p>
            )}
            {lines.map(({ id, line }) => (
              <TerminalLine key={id} line={line} />
            ))}
            {busy && phase === "stream" && (
              <div className="mt-2 flex gap-2 text-app-muted" aria-hidden="true">
                <span className="inline-block w-3 text-center">{SPINNER[frame % SPINNER.length]}</span>
                <span>{t.working}</span>
              </div>
            )}
          </div>

          <form onSubmit={submit} className="mx-3 mb-3 shrink-0">
            <div className="flex items-center gap-2 rounded-md border border-app-line/15 px-3 py-2 transition-colors focus-within:border-app-primary/50 focus-within:ring-2 focus-within:ring-app-primary/25">
              <label htmlFor={inputId} className="text-app-muted" aria-hidden="true">
                &gt;
              </label>
              <input
                id={inputId}
                aria-label={t.ariaInput}
                value={state.input}
                readOnly={busy}
                onChange={(event) => act({ type: "input", text: event.target.value })}
                placeholder={busy ? "" : t.placeholder}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-app-fg outline-none placeholder:text-app-muted/70"
              />
            </div>
          </form>
        </div>
      </AppWindow>

      {/* Specrails: the board's Rails panel in its own window, narrow enough for the compact rail cards */}
      <AppWindow
        bare
        title={`Specrails · ${t.railsTitle}`}
        className="order-3 w-full max-w-[310px] self-center md:order-none md:col-start-2 md:row-start-1 md:max-w-none"
      >
        <section aria-labelledby={railsTitleId} className={cn("flex flex-col", WINDOW_BODY)}>
          <RailsToolbar rails={rails} titleId={railsTitleId} t={t} live={!reducedMotion} />
          <ul
            ref={railsRef}
            aria-labelledby={railsTitleId}
            className="relative flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3 [scrollbar-width:thin]"
          >
            {rails.map((rail, index) => (
              <RailRow key={rail.spec.id} rail={rail} name={fmt(t.railName, { n: index + 1 })} t={t} live={!reducedMotion} />
            ))}
          </ul>
        </section>
      </AppWindow>

      {/* A packet crosses the gap between the two windows on every call (md+): site flourish, outside both */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-[300px] top-[204px] hidden h-2 w-12 transition-opacity duration-300 [container-type:inline-size] md:block lg:right-[310px] lg:top-[234px] lg:w-16",
          beamOn ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-app-fg/20" />
        {beam > 0 && !reducedMotion && (
          <span
            key={beam}
            className="absolute left-0 top-1/2 -mt-0.5 h-1 w-4 rounded-full bg-app-fg/80 animate-[rail-travel_0.8s_cubic-bezier(0.22,0.9,0.25,1)_both]"
          />
        )}
      </div>

      {/* Prompt chips */}
      <div role="group" aria-label={t.ariaChips} className="order-2 flex flex-wrap gap-2 md:order-none md:col-span-2 md:mt-3">
        {PROMPT_IDS.map((id) => (
          <button
            key={id}
            type="button"
            disabled={busy}
            onClick={() => act(run(id))}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-app-line/15 bg-app-card px-3 py-1.5 text-left text-[12.5px] text-app-fg transition-colors",
              "hover:border-app-primary/50 hover:bg-app-primary/10",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-app-line/15 disabled:hover:bg-app-card",
            )}
          >
            <CornerDownLeft className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
            {promptText(t, id)}
          </button>
        ))}
      </div>
    </div>
  );
}
