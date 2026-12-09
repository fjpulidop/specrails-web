import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CornerDownLeft, ExternalLink, GitBranch, GitMerge, GitPullRequest, type LucideIcon } from "lucide-react";
import { AppWindow, RailTrack, StatusPill, type Tone } from "@/components/demos/AppFrame";
import { en, loaders, type McpText } from "@/components/demos/i18n/mcp";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { WORLD_PROJECT, WORLD_SPECS, useDemoWorld, type DemoWorld, type WorldRunState, type WorldSpec } from "@/components/demos/world";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * MCP demo: Claude Code drives Specrails through its MCP server. A prompt chip
 * types into the terminal, tool calls stream in, and the Specrails Rails window
 * reacts live (idle → running → ready for review → draft PR) while packets
 * travel from the terminal to the app on every call.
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
  | { kind: "bullet"; text: string; tone: "review" | "primary" }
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
  const item = (index: number) => fmt(t.srvWaitItem, { ref: `run:${PROJECT}/${RUN_IDS[index]}…`, label: t.srvStatusReview });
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
    { wait: 300, line: { kind: "result", text: fmt(t.srvWaitFiredOne, { item: item(first) }) } },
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
    line: { kind: "bullet", tone: "review", text: `${t.srvInboxKindReview} · ${title} — ${t.srvStatusReview}` },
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
        tone: "primary",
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

/** "How much did we spend today?": the app overview (with what runs and waits now), then the spend. */
function spendEvents(t: McpText, rails: readonly Rail[]): StreamEvent[] {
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
          usd: "$6.83",
          where: "",
          period: t.srvInsightsToday,
          runs: 9,
          estimated: "$1.12",
        }),
      },
    },
    {
      wait: 200,
      line: {
        kind: "table",
        rows: [
          [t.catImplementation, "$4.82"],
          [t.catMissions, "$1.37"],
          [t.catSpecs, "$0.64"],
        ],
        total: "$6.83",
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
}

/** The stream a prompt plays, written from the rails and the language of this moment. */
function eventsFor(running: Running, { t, rails, hint, lang }: ScriptContext): StreamEvent[] {
  const events =
    running === "launch"
      ? launchEvents(t, rails)
      : running === "inbox"
        ? inboxEvents(t, rails)
        : running === "spend"
          ? spendEvents(t, rails)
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

/**
 * Rail states in the app's run-state vocabulary. A delivery (ready for review,
 * draft PR) still awaits the person's decision: review tone with the object's
 * glyph; green is for integrated work only.
 */
const RAIL_LOOK: Record<RailStatus, { tone: Tone; label: (t: McpText) => string; icon?: LucideIcon }> = {
  idle: { tone: "muted", label: (t) => t.statusIdle },
  queued: { tone: "muted", label: (t) => t.statusQueued },
  running: { tone: "info", label: (t) => t.statusRunning },
  held: { tone: "warning", label: (t) => t.statusHeld },
  stopped: { tone: "muted", label: (t) => t.statusStopped },
  review: { tone: "review", label: (t) => t.statusReview, icon: GitBranch },
  pr: { tone: "review", label: (t) => t.statusDraft, icon: GitPullRequest },
  ready: { tone: "review", label: (t) => t.statusPrReady, icon: GitPullRequest },
  merged: { tone: "success", label: (t) => t.statusMerged, icon: GitMerge },
};

/** Rail states that carry an open or merged pull request. */
const HAS_PR: readonly RailStatus[] = ["pr", "ready", "merged"];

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
          <span aria-hidden="true" className={line.tone === "review" ? "text-app-review" : "text-app-primary"}>
            ●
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

function RailRow({ rail, name, t, live }: { rail: Rail; name: string; t: McpText; live: boolean }) {
  const look = RAIL_LOOK[rail.status];
  const Icon = look.icon;
  const running = rail.status === "running";
  const title = specTitle(t, rail.spec.id);
  return (
    <li
      className={cn(
        "flex flex-col gap-1.5 rounded-xl border bg-app-card p-2.5 transition-colors",
        running ? "border-app-info/40" : "border-app-line/10",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-app-fg">{name}</span>
        <StatusPill
          key={rail.status}
          tone={look.tone}
          dot={!Icon}
          live={running && live}
          className="motion-safe:animate-in fade-in zoom-in-95"
        >
          {Icon && <Icon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />}
          {look.label(t)}
        </StatusPill>
      </div>
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="shrink-0 rounded-md border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-app-info">
          #{rail.spec.id}
        </span>
        <span className="min-w-0 flex-1 truncate text-[12px] text-app-soft" title={title}>
          {title}
        </span>
        {HAS_PR.includes(rail.status) && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 font-mono text-[10px] text-app-info motion-safe:animate-in fade-in">
            <span className="sr-only">{t.pullRequest} </span>#{rail.spec.pr}
            <ExternalLink className="h-2 w-2" aria-hidden="true" />
          </span>
        )}
      </div>
      {(running || rail.status === "held") && <RailTrack running={running} progress={rail.progress} />}
    </li>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

export default function McpDemo() {
  const t = useReplicaText(en, loaders);
  const { languageId } = useI18n();
  const { world, reportRun } = useDemoWorld();
  // The world as it was when the scene mounted: Restart remounts and reads it again.
  const [initial] = useState(() => initialState(world));
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, initial, SCRIPT);
  const { running, phase, typed, step, prompt, events, beam, beamOn, lines, rails, auto } = state;
  const streamRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const [frame, setFrame] = useState(0);
  const busy = running !== null;

  /** A prompt's stream, written now: these rails, this language, `lang` on the session's first call. */
  const script = (id: Running): StreamEvent[] =>
    eventsFor(id, {
      t,
      rails,
      hint: state.hint,
      lang: languageId !== "en" && !lines.some(({ line }) => line.kind === "call") ? languageId : null,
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
  const reported = useRef(rails.map((rail) => rail.status));
  useEffect(() => {
    rails.forEach((rail, index) => {
      if (reported.current[index] === rail.status) return;
      reported.current[index] = rail.status;
      const next = rail.status === "running" ? "running" : rail.status === "review" ? "review" : rail.status === "pr" ? "draft" : null;
      if (!next) return;
      const before = world.runs[rail.spec.id];
      reportRun(rail.spec.id, { state: next, rail: before?.rail ?? index + 1, provider: before?.provider });
    });
  }, [rails, world, reportRun]);

  // Each packet lights the beam briefly.
  useEffect(() => {
    if (!beamOn) return;
    const id = window.setTimeout(() => dispatch({ type: "beamOff" }), BEAM_MS);
    return () => window.clearTimeout(id);
  }, [beam, beamOn, dispatch]);

  // Claude Code's spinner glyph while a prompt streams.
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
      className="relative flex flex-col gap-3"
    >
      {/* Claude Code terminal */}
      <AppWindow bare title={`claude — ~/${PROJECT}`} className="order-1 md:w-[80%]">
        <div className="flex h-[360px] flex-col bg-app-chrome font-mono text-[12px] leading-relaxed text-app-fg sm:h-[380px] lg:h-[440px]">
          <div className="mx-3 mt-3 shrink-0 rounded-md border border-app-claude/50 px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5">
              <span>
                <span className="text-app-claude" aria-hidden="true">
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
            className="min-h-0 flex-1 overflow-y-auto px-3 py-2.5 [scrollbar-width:thin] md:pr-36"
          >
            {lines.length === 0 && !busy && (
              <p className="text-app-muted">{t.emptyHint}</p>
            )}
            {lines.map(({ id, line }) => (
              <TerminalLine key={id} line={line} />
            ))}
            {busy && phase === "stream" && (
              <div className="mt-2 flex gap-2 text-app-claude" aria-hidden="true">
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

      {/* Specrails Rails window, overlapping the terminal's corner on md+ */}
      <AppWindow
        bare
        title={`Specrails · ${t.railsTitle}`}
        className={cn(
          "order-3 transition-shadow duration-300 md:absolute md:right-0 md:top-[150px] md:z-10 md:order-2 md:w-[310px] lg:top-[168px] lg:w-[340px]",
          beamOn && "ring-1 ring-app-primary/50",
        )}
      >
        <div className="p-3">
          <div className="mb-2 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-app-fg">{t.railsTitle}</span>
            <span className="min-w-0 truncate pl-2 text-app-muted">
              {fmt(rails.length === 1 ? t.railsCountOne : t.railsCountOther, { count: rails.length })} · {t.loopImplement}
            </span>
          </div>
          <ul className="flex flex-col gap-1.5" aria-label={t.railsTitle}>
            {rails.map((rail, index) => (
              <RailRow key={rail.spec.id} rail={rail} name={fmt(t.railName, { n: index + 1 })} t={t} live={!reducedMotion} />
            ))}
          </ul>
        </div>
      </AppWindow>

      {/* Packets from the terminal to the Specrails window (md+) */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1/2 right-[285px] top-[226px] z-20 hidden h-2 transition-opacity duration-300 md:block lg:right-[315px] lg:top-[244px]",
          beamOn ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-app-primary/0 via-app-primary/40 to-app-primary/60" />
        {beam > 0 && !reducedMotion && (
          <div key={beam} className="absolute inset-0">
            <span className="absolute top-1/2 h-1 w-10 -translate-y-1/2 rounded-full bg-gradient-to-r from-app-primary/0 to-app-primary shadow-glow-brand animate-[demo-rail_0.8s_cubic-bezier(0.22,0.9,0.25,1)_both]" />
            <span className="absolute top-1/2 h-1 w-10 -translate-y-1/2 rounded-full bg-gradient-to-r from-app-primary/0 to-app-primary animate-[demo-rail_0.8s_cubic-bezier(0.22,0.9,0.25,1)_180ms_both]" />
          </div>
        )}
      </div>

      {/* Prompt chips */}
      <div role="group" aria-label={t.ariaChips} className="order-2 flex flex-wrap gap-2 md:order-3 md:mt-6">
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
