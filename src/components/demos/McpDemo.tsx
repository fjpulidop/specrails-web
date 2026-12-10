import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CornerDownLeft, ExternalLink, GitBranch, GitPullRequest, type LucideIcon } from "lucide-react";
import { AppWindow, RailTrack, StatusPill, type Tone } from "@/components/demos/AppFrame";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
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
 */

// ─── Model ────────────────────────────────────────────────────────────────────

type PromptId = "launch" | "inbox" | "spend";
type RailStatus = "idle" | "queued" | "running" | "review" | "pr";

interface Rail {
  rail: string;
  spec: string;
  title: string;
  status: RailStatus;
  progress: number;
  pr: number;
}

type Line =
  | { kind: "prompt"; text: string }
  | { kind: "call"; tool: string; args: string }
  /** The client's confirmation dialog for a costly or external call, answered by the person. */
  | { kind: "confirm"; text: string }
  | { kind: "result"; text: string; meta?: string }
  | { kind: "bullet"; text: string; tone: "review" | "primary" }
  | { kind: "table"; rows: ReadonlyArray<readonly [string, string]>; total: string }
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

const PROJECT = "my-saas-app";

const INITIAL_RAILS: readonly Rail[] = [
  { rail: "Rail 1", spec: "#141", title: "Google sign-in", status: "idle", progress: 0, pr: 214 },
  { rail: "Rail 2", spec: "#142", title: "System theme", status: "idle", progress: 0, pr: 215 },
  { rail: "Rail 3", spec: "#143", title: "Rate-limit the API", status: "idle", progress: 0, pr: 216 },
];

const all = (patch: RailPatch[1]): RailPatch[] => INITIAL_RAILS.map((_, i): RailPatch => [i, patch]);

/** One delivery decision: the call, the person's yes in the client's dialog, the outcome. */
function createPr(index: number, delivery: string, branch: string, first: boolean): StreamEvent[] {
  const rail = INITIAL_RAILS[index];
  return [
    {
      wait: first ? 300 : 200,
      beam: true,
      line: { kind: "call", tool: "specrails_deliveries", args: `decide, ref: delivery:${PROJECT}/${delivery}, decision: create_pr` },
    },
    {
      wait: 200,
      line: {
        kind: "confirm",
        text: `Pushes ${branch} and opens a draft pull request into main on GitHub. It changes an external system. Go ahead?`,
      },
    },
    {
      wait: 250,
      line: {
        kind: "result",
        text: `Create the pull request: done for ${rail.title}. Now Ready for review.`,
        meta: `prUrl: …/${PROJECT}/pull/${rail.pr}`,
      },
      rails: [[index, { status: "pr" }]],
    },
  ];
}

const PROMPTS: Record<PromptId, { text: string; events: readonly StreamEvent[] }> = {
  launch: {
    text: "Launch the ready specs and ping me",
    events: [
      { wait: 300, beam: true, line: { kind: "call", tool: "specrails_runs", args: "launch_all" }, rails: all({ status: "idle", progress: 0 }) },
      {
        wait: 300,
        line: {
          kind: "confirm",
          text: "Launches 3 rail(s) with their own settings. It starts AI work that costs money. Estimated cost 2.40–5.10 USD. It starts 3 runs. Go ahead?",
        },
      },
      {
        wait: 400,
        line: { kind: "result", text: "Started 3 run(s). Call specrails_wait(until, refs) to follow them." },
        rails: [[0, { status: "running", progress: 0.08 }], [1, { status: "running", progress: 0.04 }], [2, { status: "queued" }]],
      },
      {
        wait: 500,
        beam: true,
        line: { kind: "call", tool: "specrails_wait", args: `until, refs: [run:${PROJECT}/8f3c…, +2]` },
        rails: [[2, { status: "running", progress: 0.03 }]],
      },
      { wait: 700, rails: [[0, { progress: 0.36 }], [1, { progress: 0.22 }], [2, { progress: 0.17 }]] },
      { wait: 700, rails: [[0, { progress: 0.64 }], [1, { progress: 0.48 }], [2, { progress: 0.4 }]] },
      { wait: 700, rails: [[0, { status: "review", progress: 1 }], [1, { progress: 0.66 }], [2, { progress: 0.55 }]] },
      { wait: 300, line: { kind: "result", text: `run:${PROJECT}/8f3c… is Ready for review.` } },
      // Never poll: the next wait resumes from the cursor the last one returned.
      {
        wait: 1000,
        beam: true,
        line: { kind: "call", tool: "specrails_wait", args: `until, refs: [run:${PROJECT}/8f3c…, +2], since: <cursor>` },
        rails: [[1, { progress: 0.84 }], [2, { progress: 0.72 }]],
      },
      { wait: 600, rails: [[1, { status: "review", progress: 1 }], [2, { progress: 0.9 }]] },
      {
        wait: 500,
        line: { kind: "result", text: `2 changes; first: run:${PROJECT}/b27e… is Ready for review.` },
        rails: [[2, { status: "review", progress: 1 }]],
      },
      ...createPr(0, "d41c…", "feat/141-google-sign-in", true),
      ...createPr(1, "a90f…", "feat/142-system-theme", false),
      ...createPr(2, "c3e7…", "feat/143-rate-limit-the-api", false),
      {
        wait: 600,
        line: {
          kind: "assistant",
          text: "Done. All three specs are built and ready for review, and draft PRs #214–#216 are open. Publish them when you want your team to review.",
        },
      },
    ],
  },
  inbox: {
    text: "What needs me right now?",
    events: [
      { wait: 350, beam: true, line: { kind: "call", tool: "specrails_inbox", args: "list" } },
      {
        wait: 700,
        line: {
          kind: "result",
          text: `2 things need the person: 1 question(s), 1 review(s). Most urgent: “Onboarding emails” in ${PROJECT}.`,
        },
      },
      { wait: 250, line: { kind: "bullet", tone: "primary", text: "Question · Onboarding emails — send from support@ or noreply@?" } },
      { wait: 250, line: { kind: "bullet", tone: "review", text: "Review · Stripe webhooks — Ready for review" } },
      {
        wait: 600,
        line: {
          kind: "assistant",
          text: "Two things wait for you: the Onboarding emails run asks which address to send from, and Stripe webhooks is ready for your review. 1. Answer the question · 2. Review Stripe webhooks · 3. Something else — write it",
        },
      },
    ],
  },
  spend: {
    text: "How much did we spend today?",
    events: [
      { wait: 300, beam: true, line: { kind: "call", tool: "specrails_overview", args: "app" } },
      {
        wait: 500,
        line: { kind: "result", text: "2 waiting for you, 3 done today; 6.83 USD spent today (partly estimated)." },
      },
      { wait: 300, beam: true, line: { kind: "call", tool: "specrails_insights", args: "spend" } },
      {
        wait: 500,
        line: {
          kind: "result",
          text: "Spent $6.83 today across 9 runs; $1.12 of it is an estimate, not provider-reported.",
        },
      },
      {
        wait: 200,
        line: {
          kind: "table",
          rows: [
            ["Implementation", "$4.82"],
            ["Missions", "$1.37"],
            ["Specs", "$0.64"],
          ],
          total: "$6.83",
        },
      },
      {
        wait: 600,
        line: {
          kind: "assistant",
          text: "$6.83 so far today across 9 runs, most of it implementation. $1.12 of that is an estimate; the rest is what the providers reported.",
        },
      },
    ],
  },
};

const PROMPT_IDS: readonly PromptId[] = ["launch", "inbox", "spend"];

function customEvents(hint: number): readonly StreamEvent[] {
  const suggestion = PROMPTS[PROMPT_IDS[hint % PROMPT_IDS.length]].text;
  return [
    {
      wait: 700,
      line: {
        kind: "assistant",
        text: `I can do that through the Specrails MCP server. To see it in action, try “${suggestion}”.`,
      },
    },
  ];
}

type Running = PromptId | "custom";

function eventsFor(running: Running, hint: number): readonly StreamEvent[] {
  return running === "custom" ? customEvents(hint) : PROMPTS[running].events;
}

interface State {
  lines: { id: number; line: Line }[];
  nextId: number;
  input: string;
  running: Running | null;
  phase: "idle" | "typing" | "stream";
  typed: number;
  step: number;
  rails: Rail[];
  beam: number;
  beamOn: boolean;
  hint: number;
}

type Action =
  | { type: "run"; prompt: PromptId }
  | { type: "typeChar" }
  | { type: "enter" }
  | { type: "advance" }
  | { type: "input"; text: string }
  | { type: "submit" }
  | { type: "beamOff" };

const INITIAL: State = {
  lines: [],
  nextId: 1,
  input: "",
  running: null,
  phase: "idle",
  typed: 0,
  step: 0,
  rails: INITIAL_RAILS.map((rail) => ({ ...rail })),
  beam: 0,
  beamOn: false,
  hint: 0,
};

function pushLine(state: State, line: Line): State {
  return { ...state, lines: [...state.lines, { id: state.nextId, line }], nextId: state.nextId + 1 };
}

/** Typed prompts match a chip regardless of case and trailing punctuation. */
function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/[.?!\s]+$/, "");
}

function freshRails(): Rail[] {
  return INITIAL_RAILS.map((rail) => ({ ...rail }));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "run":
      if (state.running) return state;
      return {
        ...state,
        running: action.prompt,
        phase: "typing",
        typed: 0,
        step: 0,
        input: "",
        rails: action.prompt === "launch" ? freshRails() : state.rails,
      };
    case "typeChar": {
      if (state.phase !== "typing" || !state.running || state.running === "custom") return state;
      const text = PROMPTS[state.running].text;
      const typed = Math.min(text.length, state.typed + 1);
      return { ...state, typed, input: text.slice(0, typed) };
    }
    case "enter":
      if (state.phase !== "typing" || !state.running || state.running === "custom") return state;
      return { ...pushLine(state, { kind: "prompt", text: PROMPTS[state.running].text }), input: "", phase: "stream", step: 0 };
    case "advance": {
      if (state.phase !== "stream" || !state.running) return state;
      const events = eventsFor(state.running, state.hint);
      const event = events[state.step];
      if (!event) return { ...state, running: null, phase: "idle" };
      let next: State = event.line ? pushLine(state, event.line) : state;
      if (event.rails) {
        const rails = next.rails.map((rail) => ({ ...rail }));
        for (const [index, patch] of event.rails) rails[index] = { ...rails[index], ...patch };
        next = { ...next, rails };
      }
      if (event.beam) next = { ...next, beam: next.beam + 1, beamOn: true };
      const step = state.step + 1;
      if (step >= events.length) {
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
      const match = PROMPT_IDS.find((id) => normalize(PROMPTS[id].text) === normalize(text));
      const running: Running = match ?? "custom";
      return {
        ...pushLine(state, { kind: "prompt", text }),
        input: "",
        running,
        phase: "stream",
        step: 0,
        rails: running === "launch" ? freshRails() : state.rails,
      };
    }
    case "beamOff":
      return state.beamOn ? { ...state, beamOn: false } : state;
  }
}

const TYPE_MS = 28;
const ENTER_MS = 260;
const BEAM_MS = 950;

const SCRIPT: DemoStep<Action>[] = [{ at: 700, action: { type: "run", prompt: "launch" } }];

// ─── Pieces ───────────────────────────────────────────────────────────────────

const ENTER = "motion-safe:animate-in fade-in slide-in-from-bottom-1 duration-200";
const SPINNER = ["✻", "✳", "✢", "·", "✢", "✳"] as const;

/**
 * Rail states in the app's run-state vocabulary. A delivery (ready for review,
 * draft PR) still awaits the person's decision: review tone with the object's
 * glyph; green is for integrated work only.
 */
const RAIL_LOOK: Record<RailStatus, { tone: Tone; label: string; icon?: LucideIcon }> = {
  idle: { tone: "muted", label: "Idle" },
  queued: { tone: "muted", label: "Queued" },
  running: { tone: "info", label: "Running" },
  review: { tone: "review", label: "Ready for review", icon: GitBranch },
  pr: { tone: "review", label: "Draft PR", icon: GitPullRequest },
};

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
            <span className="sr-only">Confirmed by you: </span>
            Yes, go ahead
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
            <span className="mt-0.5 border-t border-app-line/15 pt-0.5 font-semibold text-app-fg">Total</span>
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

function RailRow({ rail, live }: { rail: Rail; live: boolean }) {
  const look = RAIL_LOOK[rail.status];
  const Icon = look.icon;
  const running = rail.status === "running";
  return (
    <li
      className={cn(
        "flex flex-col gap-1.5 rounded-xl border bg-app-card p-2.5 transition-colors",
        running ? "border-app-info/40" : "border-app-line/10",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-app-fg">{rail.rail}</span>
        <StatusPill
          key={rail.status}
          tone={look.tone}
          dot={!Icon}
          live={running && live}
          className="motion-safe:animate-in fade-in zoom-in-95"
        >
          {Icon && <Icon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />}
          {look.label}
        </StatusPill>
      </div>
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="shrink-0 rounded-md border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-app-info">
          {rail.spec}
        </span>
        <span className="min-w-0 flex-1 truncate text-[12px] text-app-soft">{rail.title}</span>
        {rail.status === "pr" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 font-mono text-[10px] text-app-info motion-safe:animate-in fade-in">
            <span className="sr-only">Pull request </span>#{rail.pr}
            <ExternalLink className="h-2 w-2" aria-hidden="true" />
          </span>
        )}
      </div>
      {running && <RailTrack running progress={rail.progress} />}
    </li>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

export default function McpDemo() {
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
  const { running, phase, typed, step, hint, beam, beamOn, lines, rails } = state;
  const streamRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const [frame, setFrame] = useState(0);
  const busy = running !== null;

  // Typing, then the stream of tool calls: one timer at a time.
  useEffect(() => {
    if (!running) return;
    let id: number | undefined;
    if (phase === "typing" && running !== "custom") {
      const done = typed >= PROMPTS[running].text.length;
      id = window.setTimeout(() => dispatch(done ? { type: "enter" } : { type: "typeChar" }), done ? ENTER_MS : TYPE_MS);
    } else if (phase === "stream") {
      const event = eventsFor(running, hint)[step];
      id = window.setTimeout(() => dispatch({ type: "advance" }), event ? event.wait : 0);
    }
    return () => window.clearTimeout(id);
  }, [running, phase, typed, step, hint, dispatch]);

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
    act({ type: "submit" });
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Interactive demo: Claude Code drives Specrails through its MCP server"
      className="relative flex flex-col gap-3"
    >
      {/* Claude Code terminal */}
      <AppWindow bare title="claude — ~/my-saas-app" className="order-1 md:w-[80%]">
        <div className="flex h-[360px] flex-col bg-app-chrome font-mono text-[12px] leading-relaxed text-app-fg sm:h-[380px]">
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
                <span className="sr-only">(connected)</span>
              </span>
            </div>
            <div className="text-app-muted">cwd: ~/my-saas-app</div>
          </div>

          <div
            ref={streamRef}
            role="log"
            aria-label="Claude Code output"
            className="min-h-0 flex-1 overflow-y-auto px-3 py-2.5 [scrollbar-width:thin] md:pr-36"
          >
            {lines.length === 0 && !busy && (
              <p className="text-app-muted">Pick a prompt below, or type your own.</p>
            )}
            {lines.map(({ id, line }) => (
              <TerminalLine key={id} line={line} />
            ))}
            {busy && phase === "stream" && (
              <div className="mt-2 flex gap-2 text-app-claude" aria-hidden="true">
                <span className="inline-block w-3 text-center">{SPINNER[frame % SPINNER.length]}</span>
                <span>Working…</span>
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
                aria-label="Prompt for Claude Code"
                value={state.input}
                readOnly={busy}
                onChange={(event) => act({ type: "input", text: event.target.value })}
                placeholder={busy ? "" : "Ask Claude to use Specrails…"}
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
        title="Specrails · Rails"
        className={cn(
          "order-3 transition-shadow duration-300 md:absolute md:right-0 md:top-[150px] md:z-10 md:order-2 md:w-[310px]",
          beamOn && "ring-1 ring-app-primary/50",
        )}
      >
        <div className="p-3">
          <div className="mb-2 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-app-fg">Rails</span>
            <span className="text-app-muted">3 rails · Implement</span>
          </div>
          <ul className="flex flex-col gap-1.5" aria-label="Rails">
            {rails.map((rail) => (
              <RailRow key={rail.rail} rail={rail} live={!reducedMotion} />
            ))}
          </ul>
        </div>
      </AppWindow>

      {/* Packets from the terminal to the Specrails window (md+) */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1/2 right-[285px] top-[226px] z-20 hidden h-2 transition-opacity duration-300 md:block",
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
      <div role="group" aria-label="Try a prompt" className="order-2 flex flex-wrap gap-2 md:order-3 md:mt-6">
        {PROMPT_IDS.map((id) => (
          <button
            key={id}
            type="button"
            disabled={busy}
            onClick={() => act({ type: "run", prompt: id })}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-app-line/15 bg-app-card px-3 py-1.5 text-left text-[12.5px] text-app-fg transition-colors",
              "hover:border-app-primary/50 hover:bg-app-primary/10",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-app-line/15 disabled:hover:bg-app-card",
            )}
          >
            <CornerDownLeft className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
            {PROMPTS[id].text}
          </button>
        ))}
      </div>
    </div>
  );
}
