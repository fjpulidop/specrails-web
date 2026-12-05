import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AlertTriangle, Check, ChevronDown, Eye, FastForward, Flame, Repeat } from "lucide-react";
import { AppButton, AppWindow, LiveDot, RailTrack, StatusPill } from "@/components/demos/AppFrame";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Multi-provider replica: three rails, each on its own engine, with the
 * status-bar plan meters. Running rails spend their provider's quota; at the
 * limit the Claude rails pause and the run can wait for the reset or continue
 * on another provider. The local engine never runs out.
 */

type Engine = "claude" | "codex" | "local";
type Metered = Exclude<Engine, "local">;
const ENGINES: Engine[] = ["claude", "codex", "local"];
const METERED: Metered[] = ["claude", "codex"];

const ENGINE: Record<Engine, { name: string; detail: string; short: string; dot: string; border: string }> = {
  claude: { name: "Claude Code", detail: "Sonnet 5.5 · High", short: "Claude", dot: "bg-app-claude", border: "border-app-claude/45" },
  codex: { name: "Codex CLI", detail: "High effort", short: "Codex", dot: "bg-app-fg", border: "border-app-line/30" },
  local: { name: "Local engine", detail: "Ollama · qwen3-coder", short: "Local", dot: "bg-app-intent", border: "border-app-intent/45" },
};

const TICK_MS = 100;
/** Progress per tick while running (each engine has its own pace). */
const PACE: Record<Engine, number> = { claude: 0.0016, codex: 0.0013, local: 0.0011 };
/** Quota % spent per tick by each running rail. */
const COST: Record<Metered, number> = { claude: 0.035, codex: 0.03 };
/** Extra Claude % per tick while "heavy usage" is simulated (58 → 100 in ~4 s). */
const HEAVY = 1.0;
const RESET_MS: Record<Metered, number> = { claude: (2 * 60 + 14) * 60_000, codex: (3 * 60 + 41) * 60_000 };
const SKIP_TO_MS = 3_000;

type RailStatus = "running" | "paused" | "review";

interface ProviderRail {
  spec: string;
  engine: Engine;
  status: RailStatus;
  progress: number;
  /** Bumps on every engine change so the chip replays its flip. */
  swaps: number;
}

interface ProvidersState {
  rails: ProviderRail[];
  usage: Record<Metered, number>;
  /** Time left to each provider's reset while it sits at its limit. */
  resetIn: Record<Metered, number | null>;
  heavy: boolean;
  toast: Metered | null;
}

type ProvidersAction =
  | { type: "tick"; ms: number }
  | { type: "setEngine"; rail: number; engine: Engine }
  | { type: "heavy" }
  | { type: "waitForReset" }
  | { type: "continueOn"; from: Metered; to: Engine }
  | { type: "skipAhead"; provider: Metered };

const INITIAL: ProvidersState = {
  rails: [
    { spec: "#142 Google sign-in + system theme", engine: "claude", status: "running", progress: 0.34, swaps: 0 },
    { spec: "#143 Stream job events over WebSocket", engine: "codex", status: "running", progress: 0.52, swaps: 0 },
    { spec: "#144 Cost breakdown by command", engine: "local", status: "running", progress: 0.18, swaps: 0 },
  ],
  usage: { claude: 58, codex: 28 },
  resetIn: { claude: null, codex: null },
  heavy: false,
  toast: null,
};

const SCRIPT: DemoStep<ProvidersAction>[] = [
  { at: 400, action: { type: "heavy" } },
  { at: 6500, action: { type: "continueOn", from: "claude", to: "codex" } },
];

const isMetered = (engine: Engine): engine is Metered => engine !== "local";
const limited = (state: ProvidersState, engine: Engine) => isMetered(engine) && state.resetIn[engine] !== null;

/** Where a run blocked on `from` should continue: the other provider, else local. */
function fallbackFor(state: ProvidersState, from: Metered): Engine {
  const other: Metered = from === "claude" ? "codex" : "claude";
  return limited(state, other) ? "local" : other;
}

function reducer(state: ProvidersState, action: ProvidersAction): ProvidersState {
  switch (action.type) {
    case "tick": {
      const usage = { ...state.usage };
      const resetIn = { ...state.resetIn };
      let { heavy, toast } = state;
      let rails = state.rails.map((rail): ProviderRail => {
        if (rail.status !== "running") return rail;
        if (isMetered(rail.engine)) usage[rail.engine] += (COST[rail.engine] * action.ms) / TICK_MS;
        const progress = rail.progress + (PACE[rail.engine] * action.ms) / TICK_MS;
        return progress >= 1 ? { ...rail, progress: 1, status: "review" } : { ...rail, progress };
      });
      if (heavy) usage.claude += (HEAVY * action.ms) / TICK_MS;

      for (const provider of METERED) {
        const left = resetIn[provider];
        if (left !== null) {
          // At the limit: count down to the reset, then everything it held resumes.
          usage[provider] = 100;
          const next = left - action.ms;
          if (next > 0) {
            resetIn[provider] = next;
            continue;
          }
          resetIn[provider] = null;
          usage[provider] = 0;
          if (toast === provider) toast = null;
          rails = rails.map((rail) => (rail.engine === provider && rail.status === "paused" ? { ...rail, status: "running" } : rail));
        } else if (usage[provider] >= 100) {
          usage[provider] = 100;
          resetIn[provider] = RESET_MS[provider];
          toast = provider;
          if (provider === "claude") heavy = false;
          rails = rails.map((rail) => (rail.engine === provider && rail.status === "running" ? { ...rail, status: "paused" } : rail));
        }
      }
      return { rails, usage, resetIn, heavy, toast };
    }
    case "setEngine": {
      const target = state.rails[action.rail];
      if (!target || target.status === "review" || target.engine === action.engine) return state;
      const rails = state.rails.map(
        (rail, i): ProviderRail =>
          i === action.rail
            ? { ...rail, engine: action.engine, status: limited(state, action.engine) ? "paused" : "running", swaps: rail.swaps + 1 }
            : rail,
      );
      // The limit toast goes once no rail is waiting on that provider any more.
      const toast = state.toast && rails.some((rail) => rail.engine === state.toast && rail.status === "paused") ? state.toast : null;
      return { ...state, rails, toast };
    }
    case "heavy":
      if (limited(state, "claude")) return state;
      return { ...state, heavy: !state.heavy };
    case "waitForReset":
      return { ...state, toast: null };
    case "continueOn": {
      const paused = state.rails.some((rail) => rail.engine === action.from && rail.status === "paused");
      if (!paused || action.to === action.from) return { ...state, toast: state.toast === action.from ? null : state.toast };
      const to = action.to;
      const rails = state.rails.map(
        (rail): ProviderRail =>
          rail.engine === action.from && rail.status === "paused"
            ? { ...rail, engine: to, status: limited(state, to) ? "paused" : "running", swaps: rail.swaps + 1 }
            : rail,
      );
      return { ...state, rails, toast: null };
    }
    case "skipAhead": {
      const left = state.resetIn[action.provider];
      if (left === null || left <= SKIP_TO_MS) return state;
      return { ...state, resetIn: { ...state.resetIn, [action.provider]: SKIP_TO_MS } };
    }
  }
}

/* ---------- formatting ---------- */

function hoursMinutes(ms: number) {
  const minutes = Math.ceil(ms / 60_000);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

function clock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s` : `${m}m ${String(s).padStart(2, "0")}s`;
}

function phaseLabel(progress: number) {
  if (progress < 0.28) return "Planning…";
  if (progress < 0.74) return "Building…";
  return "Reviewing…";
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70";

/* ---------- engine selector (listbox) ---------- */

interface EngineSelectProps {
  railLabel: string;
  value: Engine;
  swaps: number;
  state: ProvidersState;
  disabled: boolean;
  openUp: boolean;
  onChange: (engine: Engine) => void;
}

function quotaNote(state: ProvidersState, engine: Engine) {
  if (!isMetered(engine)) return { text: "$0 · no limit", tone: "text-app-intent" };
  if (limited(state, engine)) return { text: "limit reached", tone: "text-app-danger" };
  const used = Math.round(state.usage[engine]);
  return { text: `${used}% used`, tone: used >= 80 ? "text-app-warning" : "text-app-muted" };
}

function EngineSelect({ railLabel, value, swaps, state, disabled, openUp, onChange }: EngineSelectProps) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLLIElement | null)[]>([]);
  const listId = `engine-list-${railLabel.replace(/\s+/g, "-").toLowerCase()}`;
  const engine = ENGINE[value];

  useEffect(() => {
    if (!open) return;
    options.current[ENGINES.indexOf(value)]?.focus();
    const onPointer = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
    // Focus the selected option only when the list opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const choose = (next: Engine) => {
    setOpen(false);
    trigger.current?.focus();
    onChange(next);
  };

  const onListKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const current = options.current.findIndex((option) => option === document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (current + (event.key === "ArrowDown" ? 1 : -1) + ENGINES.length) % ENGINES.length;
      options.current[next]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      options.current[event.key === "Home" ? 0 : ENGINES.length - 1]?.focus();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (current >= 0) choose(ENGINES[current]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapper} className="relative min-w-0 flex-1 sm:min-w-[250px]">
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${railLabel} engine: ${engine.name} · ${engine.detail}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-lg border bg-app-surface px-2.5 text-left transition-colors duration-300",
          "hover:bg-app-line/5 disabled:cursor-not-allowed disabled:opacity-60",
          focusRing,
          engine.border,
        )}
      >
        <span
          key={`${value}-${swaps}`}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-2",
            swaps > 0 && "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:zoom-in-95 motion-safe:duration-300",
          )}
        >
          <span className={cn("h-2 w-2 shrink-0 rounded-full", engine.dot)} aria-hidden="true" />
          <span className="shrink-0 text-[13px] font-semibold text-app-fg">{engine.name}</span>
          <span className="ml-auto truncate text-[11.5px] text-app-muted">{engine.detail}</span>
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-app-muted transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={`${railLabel} engine`}
          onKeyDown={onListKey}
          className={cn(
            "absolute inset-x-0 z-30 rounded-lg border border-app-line/15 bg-app-surface p-1 shadow-xl shadow-black/40",
            "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-150",
            openUp ? "bottom-full mb-1" : "top-full mt-1",
          )}
        >
          {ENGINES.map((id, i) => {
            const option = ENGINE[id];
            const note = quotaNote(state, id);
            const selected = id === value;
            return (
              <li
                key={id}
                ref={(el) => {
                  options.current[i] = el;
                }}
                role="option"
                aria-selected={selected}
                tabIndex={-1}
                onClick={() => choose(id)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs outline-none",
                  "hover:bg-app-primary/10 focus-visible:bg-app-primary/10 focus:bg-app-primary/10",
                )}
              >
                <span className={cn("h-2 w-2 shrink-0 rounded-full", option.dot)} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-semibold text-app-fg">{option.name}</span>
                  <span className="text-app-muted"> · {option.detail}</span>
                </span>
                <span className={cn("shrink-0 text-[10.5px] tabular-nums", note.tone)}>{note.text}</span>
                <Check className={cn("h-3.5 w-3.5 shrink-0 text-app-primary", !selected && "invisible")} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- status bar meter ---------- */

function meterTone(value: number) {
  if (value >= 100) return { bar: "bg-app-danger", text: "text-app-danger" };
  if (value >= 80) return { bar: "bg-app-warning", text: "text-app-warning" };
  return { bar: "bg-app-primary", text: "text-app-fg" };
}

function Meter({ engine, value }: { engine: Metered; value: number }) {
  const tone = meterTone(value);
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-1.5 w-1.5 rounded-full", ENGINE[engine].dot)} aria-hidden="true" />
      <span className="text-app-soft">{ENGINE[engine].short}</span>
      <span data-testid={`${engine}-usage`} className={cn("w-8 tabular-nums font-semibold", tone.text)}>
        {Math.round(value)}%
      </span>
      <span className="relative h-1 w-10 overflow-hidden rounded-full bg-app-line/15" aria-hidden="true">
        <span className={cn("absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-300", tone.bar)} style={{ width: `${Math.min(100, value)}%` }} />
      </span>
    </span>
  );
}

/* ---------- the demo ---------- */

export default function ProvidersDemo() {
  const { ref, state, act, dispatch, mode, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
  // Nothing moves until the demo is on screen (autoplay) or the visitor touches it.
  useInterval(() => dispatch({ type: "tick", ms: TICK_MS }), TICK_MS, mode !== "idle");

  const claudeLimited = limited(state, "claude");
  const loaded = METERED.reduce((a, b) => (state.usage[b] > state.usage[a] ? b : a), "claude" as Metered);
  const peak = state.usage[loaded];
  const toastFrom = state.toast;
  const toastTo = toastFrom ? fallbackFor(state, toastFrom) : null;
  const waiting = METERED.filter((provider) => state.resetIn[provider] !== null && state.toast !== provider);

  return (
    <div ref={ref} role="region" aria-label="Interactive Specrails rails running on Claude Code, Codex and a local engine" className="relative">
      <AppWindow view="board">
        <div className="relative flex flex-col md:h-[524px]">
          {/* header */}
          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-app-line/10 px-4 py-2.5 sm:px-5">
            <h3 className="text-sm font-semibold text-app-fg">
              Rails <span className="font-medium text-app-muted">· 3 engines, one board</span>
            </h3>
            <AppButton
              aria-pressed={state.heavy}
              disabled={claudeLimited}
              onClick={() => act({ type: "heavy" })}
              className={cn(
                "ml-auto",
                state.heavy && "border-app-warning/50 bg-app-warning/10 text-app-warning hover:border-app-warning/60 hover:bg-app-warning/15",
              )}
            >
              <Flame className={cn("h-3.5 w-3.5", state.heavy ? "text-app-warning" : "text-app-claude")} aria-hidden="true" />
              {state.heavy ? "Burning Claude tokens…" : "Simulate heavy usage"}
            </AppButton>
          </div>

          {/* rails */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
            {state.rails.map((rail, i) => {
              const label = `Rail ${i + 1}`;
              const paused = rail.status === "paused";
              const blockedOn = paused && isMetered(rail.engine) ? rail.engine : null;
              const left = blockedOn ? state.resetIn[blockedOn] : null;
              return (
                <div
                  key={i}
                  role="group"
                  aria-label={label}
                  className={cn(
                    "rounded-xl border bg-app-card p-3 transition-colors duration-300 sm:p-3.5",
                    paused ? "border-app-warning/45" : rail.status === "review" ? "border-app-review/40" : "border-app-info/30",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <LiveDot tone={paused ? "warning" : rail.status === "review" ? "review" : "info"} live={rail.status === "running" && !reducedMotion} />
                    <span className="shrink-0 text-[13.5px] font-semibold text-app-fg">{label}</span>
                    <span className="min-w-0 truncate text-[13px] text-app-muted">{rail.spec}</span>
                    <span className="ml-auto pl-1" aria-live="polite">
                      {rail.status === "running" && (
                        <StatusPill tone="info" live={!reducedMotion}>
                          Running
                        </StatusPill>
                      )}
                      {paused && (
                        <StatusPill tone="warning" dot={false} className="motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-90">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Paused · usage limit
                        </StatusPill>
                      )}
                      {rail.status === "review" && (
                        <StatusPill tone="review" dot={false}>
                          <Eye className="h-3 w-3" aria-hidden="true" /> Ready for review
                        </StatusPill>
                      )}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <EngineSelect
                      railLabel={label}
                      value={rail.engine}
                      swaps={rail.swaps}
                      state={state}
                      disabled={rail.status === "review"}
                      openUp={i === state.rails.length - 1}
                      onChange={(engine) => act({ type: "setEngine", rail: i, engine })}
                    />
                    <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-app-line/15 px-3 text-[13px] text-app-fg">
                      <Repeat className="h-3.5 w-3.5 text-app-muted" aria-hidden="true" /> Implement
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    {paused ? (
                      <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-app-line/10">
                        <div className="absolute inset-y-0 left-0 rounded-full bg-app-warning/70" style={{ width: `${Math.round(rail.progress * 100)}%` }} />
                      </div>
                    ) : (
                      <RailTrack running={rail.status === "running"} progress={rail.progress} className="flex-1" />
                    )}
                    <span className={cn("shrink-0 text-[11px] tabular-nums", paused ? "text-app-warning" : "text-app-muted")}>
                      {left !== null
                        ? `Resumes in ${clock(left)}`
                        : rail.status === "review"
                          ? "PR ready"
                          : `${phaseLabel(rail.progress)} ${Math.round(rail.progress * 100)}%`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* limit toast */}
          {toastFrom && toastTo && (
            <div
              role="alert"
              className={cn(
                "absolute bottom-14 right-3 sm:bottom-11 z-20 w-[calc(100%-1.5rem)] max-w-[360px] rounded-xl border border-app-warning/50 bg-app-surface p-4 shadow-2xl shadow-black/60",
                "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300",
              )}
            >
              <p className="flex items-center gap-2 text-sm font-semibold text-app-fg">
                <AlertTriangle className="h-4 w-4 shrink-0 text-app-warning" aria-hidden="true" />
                {ENGINE[toastFrom].short} usage limit reached
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-app-muted">
                Resume at the reset ({hoursMinutes(state.resetIn[toastFrom] ?? RESET_MS[toastFrom])}) or continue the run on another provider.
              </p>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <AppButton onClick={() => act({ type: "waitForReset" })}>Wait for reset</AppButton>
                <AppButton variant="primary" onClick={() => act({ type: "continueOn", from: toastFrom, to: toastTo })}>
                  Continue on {ENGINE[toastTo].short}
                </AppButton>
              </div>
            </div>
          )}

          {/* status bar */}
          <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-app-line/10 bg-app-sidebar px-3 py-1 text-[11px] sm:px-4">
            <span className="hidden items-center gap-1.5 text-app-success sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-app-success" aria-hidden="true" /> connected
            </span>
            <span className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-1" aria-live="polite">
              {peak >= 80 && peak < 100 && (
                <StatusPill key={peak >= 90 ? 90 : 80} tone="warning" dot={false} className="motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-90">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  {peak >= 90 ? 90 : 80}% of the {ENGINE[loaded].short} limit
                </StatusPill>
              )}
              {waiting.map((provider) => (
                <span key={provider} className="flex items-center gap-1.5 text-app-warning">
                  {ENGINE[provider].short} resets in <span className="tabular-nums">{clock(state.resetIn[provider] ?? 0)}</span>
                  <button
                    type="button"
                    onClick={() => act({ type: "skipAhead", provider })}
                    aria-label={`Skip ahead to the ${ENGINE[provider].short} reset`}
                    className={cn("inline-flex items-center gap-1 rounded px-1 text-app-soft hover:bg-app-line/10 hover:text-app-fg", focusRing)}
                  >
                    <FastForward className="h-3 w-3" aria-hidden="true" /> Skip ahead
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={() => act({ type: "heavy" })}
                disabled={claudeLimited}
                aria-label={`Claude ${Math.round(state.usage.claude)}% of plan used. ${state.heavy ? "Stop heavy usage" : "Simulate heavy usage"}`}
                title="Click to burn Claude tokens"
                className={cn("rounded px-1 -mx-1 hover:bg-app-line/10 disabled:cursor-default disabled:hover:bg-transparent", focusRing)}
              >
                <Meter engine="claude" value={state.usage.claude} />
              </button>
              <Meter engine="codex" value={state.usage.codex} />
              <span className="flex items-center gap-1.5 text-app-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-app-intent" aria-hidden="true" /> Local · $0
              </span>
            </span>
          </div>
        </div>
      </AppWindow>
    </div>
  );
}
