import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Check, ClipboardList, Eye, Hammer, RotateCcw, ShieldCheck, Sparkles, X, type LucideIcon } from "lucide-react";
import { AppButton, AppWindow, LiveDot, StatusPill } from "@/components/demos/AppFrame";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Interactive replica of Specrails Desktop analytics: switchable ranges with
 * counting KPIs, a stacked "Spend by category" chart with toggleable legend
 * and tooltips, spend by provider, and a failed job whose diagnosis can be
 * retried with a fix. All costs are estimates, labelled as such.
 */

// ── Data ─────────────────────────────────────────────────────────────────────

type Range = "today" | "7d" | "30d";
type Category = "implementation" | "missions" | "specs" | "code" | "support";
type Tab = "log" | "graph" | "reasons";

const RANGES: { id: Range; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
];

const CATEGORIES: { id: Category; label: string; fill: string; swatch: string }[] = [
  { id: "implementation", label: "Implementation", fill: "bg-app-primary", swatch: "bg-app-primary" },
  { id: "missions", label: "Missions", fill: "bg-app-violet", swatch: "bg-app-violet" },
  { id: "specs", label: "Specs", fill: "bg-app-intent", swatch: "bg-app-intent" },
  { id: "code", label: "Code", fill: "bg-app-info", swatch: "bg-app-info" },
  { id: "support", label: "Support", fill: "bg-app-warning", swatch: "bg-app-warning" },
];

/** Per bar: [implementation, missions, specs, code, support] in estimated USD. */
interface Bar {
  label: string;
  values: [number, number, number, number, number];
}

interface RangeData {
  unit: string;
  bars: Bar[];
  tokens: number; // millions, input + output
  runs: number;
  succeeded: number;
  avgSeconds: number;
  claudeShare: number; // share of estimated spend
  localTokens: number; // millions
}

const DATA: Record<Range, RangeData> = {
  today: {
    unit: "per hour",
    bars: [
      { label: "8am", values: [0.12, 0.05, 0.02, 0.01, 0] },
      { label: "10am", values: [0.48, 0.18, 0.09, 0.05, 0.02] },
      { label: "12pm", values: [0.36, 0.11, 0.04, 0.04, 0.01] },
      { label: "2pm", values: [0.62, 0.24, 0.11, 0.07, 0.03] },
      { label: "4pm", values: [0.41, 0.15, 0.08, 0.05, 0.02] },
      { label: "6pm", values: [0.22, 0.09, 0.03, 0.02, 0.01] },
      { label: "8pm", values: [0.08, 0.03, 0.01, 0.01, 0] },
      { label: "10pm", values: [0.05, 0.02, 0.01, 0, 0] },
    ],
    tokens: 1.9,
    runs: 14,
    succeeded: 12,
    avgSeconds: 372,
    claudeShare: 0.78,
    localTokens: 0.3,
  },
  "7d": {
    unit: "per day",
    bars: [
      { label: "Mon", values: [2.1, 0.82, 0.41, 0.28, 0.09] },
      { label: "Tue", values: [2.64, 1.05, 0.38, 0.33, 0.12] },
      { label: "Wed", values: [1.92, 0.74, 0.56, 0.22, 0.08] },
      { label: "Thu", values: [3.18, 1.21, 0.47, 0.39, 0.14] },
      { label: "Fri", values: [2.71, 0.96, 0.62, 0.31, 0.1] },
      { label: "Sat", values: [0.84, 0.42, 0.12, 0.09, 0.03] },
      { label: "Sun", values: [3.05, 1.12, 0.51, 0.27, 0.12] },
    ],
    tokens: 12.4,
    runs: 96,
    succeeded: 88,
    avgSeconds: 424,
    claudeShare: 0.71,
    localTokens: 2.1,
  },
  "30d": {
    unit: "per week",
    bars: [
      { label: "Wk 45", values: [14.2, 5.1, 2.9, 1.8, 0.6] },
      { label: "Wk 46", values: [17.8, 6.4, 3.3, 2.2, 0.8] },
      { label: "Wk 47", values: [12.6, 4.8, 2.1, 1.5, 0.5] },
      { label: "Wk 48", values: [16.9, 6.2, 3.0, 2.0, 0.7] },
      { label: "Wk 49", values: [4.6, 1.7, 0.9, 0.5, 0.2] },
    ],
    tokens: 51.8,
    runs: 388,
    succeeded: 353,
    avgSeconds: 451,
    claudeShare: 0.66,
    localTokens: 8.6,
  },
};

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

function rangeSpend(range: Range): number {
  return sum(DATA[range].bars.map((b) => sum(b.values)));
}

/** Estimated cost of the successful retry, added to every range's totals. */
const RETRY_COST = 0.42;

const FAILED_LOG: [string, "info" | "error" | "warn" | "success", string][] = [
  ["14:02:11", "info", "Plan · 3 tasks from spec login-oauth"],
  ["14:03:40", "info", "Build · edited src/auth/login.ts, src/auth/popup.ts"],
  ["14:05:02", "info", "Verify · npm test -- --project e2e"],
  ["14:06:31", "error", "✗ login.spec.ts › signs in with Google (timeout 5000 ms)"],
  ["14:06:33", "error", "✗ login.spec.ts › signs in with GitHub (timeout 5000 ms)"],
  ["14:06:34", "warn", "Verify failed · 2 of 26 tests failing"],
];

const RETRY_LOG: [string, "info" | "error" | "warn" | "success", string][] = [
  ["14:09:02", "info", "Retry with fix · recorded diagnosis attached"],
  ["14:09:40", "info", "Build · login.spec.ts popup wait 5000 → 15000 ms"],
  ["14:10:12", "info", "Build · OAuth provider mocked in CI config"],
  ["14:11:05", "info", "Verify · npm test -- --project e2e"],
  ["14:12:20", "success", "✓ 26 passed"],
  ["14:12:41", "success", "Review · approved"],
];

const ANALYSIS = "Raise the popup wait in login.spec.ts and mock the provider in CI.";

// ── State machine ────────────────────────────────────────────────────────────

type JobPhase = "failed" | "retrying" | "completed";
type Analysis = "idle" | "thinking" | "typing" | "done";

interface State {
  range: Range;
  hidden: Category[];
  hover: number | null;
  tab: Tab;
  logCount: number;
  analysis: Analysis;
  typed: number;
  job: JobPhase;
  retryStep: number;
}

type Action =
  | { type: "range"; range: Range }
  | { type: "toggle"; category: Category }
  | { type: "hover"; index: number | null }
  | { type: "tab"; tab: Tab }
  | { type: "logTick" }
  | { type: "startTyping" }
  | { type: "typeTick" }
  | { type: "retry" }
  | { type: "retryTick" };

const INITIAL: State = {
  range: "today",
  hidden: [],
  hover: null,
  tab: "log",
  logCount: 0,
  analysis: "idle",
  typed: 0,
  job: "failed",
  retryStep: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "range":
      return { ...state, range: action.range, hover: null };
    case "toggle":
      return {
        ...state,
        hidden: state.hidden.includes(action.category)
          ? state.hidden.filter((c) => c !== action.category)
          : [...state.hidden, action.category],
      };
    case "hover":
      return { ...state, hover: action.index };
    case "tab":
      return {
        ...state,
        tab: action.tab,
        analysis: action.tab === "reasons" && state.analysis === "idle" ? "thinking" : state.analysis,
      };
    case "logTick":
      return { ...state, logCount: Math.min(FAILED_LOG.length, state.logCount + 1) };
    case "startTyping":
      return state.analysis === "thinking" ? { ...state, analysis: "typing" } : state;
    case "typeTick": {
      if (state.analysis !== "typing") return state;
      const typed = Math.min(ANALYSIS.length, state.typed + 1);
      return { ...state, typed, analysis: typed >= ANALYSIS.length ? "done" : "typing" };
    }
    case "retry":
      if (state.job !== "failed") return state;
      return { ...state, job: "retrying", retryStep: 1, tab: "graph", logCount: FAILED_LOG.length };
    case "retryTick": {
      if (state.job !== "retrying") return state;
      const retryStep = Math.min(RETRY_LOG.length, state.retryStep + 1);
      return { ...state, retryStep, job: retryStep >= RETRY_LOG.length ? "completed" : "retrying" };
    }
  }
}

const SCRIPT: DemoStep<Action>[] = [
  { at: 600, action: { type: "range", range: "7d" } },
  { at: 2500, action: { type: "hover", index: 3 } },
  { at: 3800, action: { type: "hover", index: null } },
  { at: 4000, action: { type: "tab", tab: "reasons" } },
  { at: 8000, action: { type: "retry" } },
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

function money(v: number): string {
  return `$${v.toFixed(2)}`;
}

function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => n <= s) ?? 10;
  return step * pow;
}

function axisLabel(v: number): string {
  if (v === 0) return "$0";
  if (v >= 10 || Number.isInteger(v)) return `$${Math.round(v)}`;
  return v < 1 ? `$${v.toFixed(2)}` : `$${v.toFixed(1)}`;
}

// ── Component ────────────────────────────────────────────────────────────────

export default function ObservabilityDemo() {
  const { ref, state, act, dispatch, mode, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
  const data = DATA[state.range];
  const extra = state.job === "completed" ? 1 : 0;

  // Live job timers: stream the failed log, think + type the AI analysis, run the retry.
  useInterval(
    () => dispatch({ type: "logTick" }),
    380,
    mode !== "idle" && !reducedMotion && state.logCount < FAILED_LOG.length,
  );
  useEffect(() => {
    if (state.analysis !== "thinking") return;
    const id = window.setTimeout(() => dispatch({ type: "startTyping" }), reducedMotion ? 0 : 500);
    return () => window.clearTimeout(id);
  }, [state.analysis, dispatch, reducedMotion]);
  useInterval(() => dispatch({ type: "typeTick" }), 30, state.analysis === "typing" && !reducedMotion);
  useInterval(() => dispatch({ type: "retryTick" }), 750, state.job === "retrying");

  const spend = useTween(rangeSpend(state.range) + extra * RETRY_COST, reducedMotion);
  const tokens = useTween(data.tokens, reducedMotion);
  const runs = useTween(data.runs + extra, reducedMotion);
  const rate = useTween(Math.round(((data.succeeded + extra) / (data.runs + extra)) * 100), reducedMotion);
  const avg = useTween(data.avgSeconds, reducedMotion);

  return (
    <div ref={ref} role="region" aria-label="Interactive analytics and job observability demo">
      <AppWindow active="Analytics">
        <div className="flex flex-col gap-3 p-3 sm:p-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-app-fg">
              Analytics <span className="font-normal text-app-muted">· my-saas-app</span>
            </h3>
            <div role="group" aria-label="Range" className="flex rounded-md border border-app-line/10 p-0.5">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={state.range === r.id}
                  onClick={() => act({ type: "range", range: r.id })}
                  className={cn(
                    "rounded px-2.5 py-1 text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
                    state.range === r.id ? "bg-app-surface text-app-fg" : "text-app-muted hover:text-app-fg",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </header>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Kpi label="Spend" value={money(spend)} caption="estimated" />
            <Kpi label="Tokens" value={`${tokens.toFixed(1)}M`} caption="input + output" />
            <Kpi
              label="Runs"
              value={String(Math.round(runs))}
              caption={`${Math.round(rate)}% succeeded`}
              captionClass="text-app-success"
            />
            <Kpi label="Avg. run" value={duration(avg)} caption="wall-clock" />
          </div>

          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_184px]">
            <SpendChart state={state} act={act} dispatch={dispatch} reducedMotion={reducedMotion} />
            <Providers range={state.range} extra={extra} />
          </div>

          <JobCard state={state} act={act} reducedMotion={reducedMotion} />
        </div>
      </AppWindow>
    </div>
  );
}

function Kpi({ label, value, caption, captionClass }: { label: string; value: string; caption: string; captionClass?: string }) {
  return (
    <div className="rounded-lg border border-app-line/10 bg-app-card px-3 py-2">
      <p className="text-[11px] text-app-muted">{label}</p>
      <p className="mt-0.5 text-[18px] font-semibold tabular-nums tracking-tight text-app-fg">{value}</p>
      <p className={cn("text-[10.5px] text-app-muted", captionClass)}>{caption}</p>
    </div>
  );
}

// ── Spend by category ────────────────────────────────────────────────────────

function SpendChart({
  state,
  act,
  dispatch,
  reducedMotion,
}: {
  state: State;
  act: (a: Action) => void;
  dispatch: (a: Action) => void;
  reducedMotion: boolean;
}) {
  const data = DATA[state.range];
  const visible = CATEGORIES.map((c, i) => ({ ...c, index: i })).filter((c) => !state.hidden.includes(c.id));
  const totals = data.bars.map((b) => sum(visible.map((c) => b.values[c.index])));
  const max = niceMax(Math.max(0, ...totals));
  // Bars rise from the baseline whenever the range changes.
  const [grown, setGrown] = useState(reducedMotion);
  useEffect(() => {
    if (reducedMotion) {
      setGrown(true);
      return;
    }
    setGrown(false);
    const id = window.setTimeout(() => setGrown(true), 40);
    return () => window.clearTimeout(id);
  }, [state.range, reducedMotion]);

  const onBarKey = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1;
    if (next < 0 || next >= data.bars.length) return;
    e.preventDefault();
    const target = e.currentTarget.parentElement?.parentElement?.querySelectorAll<HTMLButtonElement>("button[data-bar]")[next];
    target?.focus();
  };

  const hovered = state.hover !== null ? data.bars[state.hover] : undefined;

  return (
    <section aria-label="Spend by category" className="rounded-lg border border-app-line/10 bg-app-card p-3">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-[12px] font-semibold text-app-fg">Spend by category</h4>
        <span className="text-[10.5px] text-app-muted">estimated · {data.unit}</span>
      </div>
      <div className="relative mt-2 flex h-[128px]">
        {/* Gridlines */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pl-8" aria-hidden="true">
          {[1, 0.5, 0].map((f) => (
            <div key={f} className="relative border-t border-app-line/[0.07]">
              <span className="absolute -left-8 -top-[7px] w-7 text-right text-[9.5px] tabular-nums text-app-muted">
                {axisLabel(max * f)}
              </span>
            </div>
          ))}
        </div>
        <div className="relative ml-8 flex flex-1 items-end gap-1.5 sm:gap-2">
          {visible.length === 0 && (
            <p className="absolute inset-0 flex items-center justify-center text-[11px] text-app-muted">All categories hidden</p>
          )}
          {data.bars.map((bar, i) => {
            const total = totals[i];
            const pct = grown ? (total / max) * 100 : 0;
            const active = state.hover === i;
            return (
              <div key={`${state.range}-${bar.label}`} className="relative flex h-full flex-1 flex-col justify-end">
                <button
                  type="button"
                  data-bar=""
                  aria-label={`${bar.label}: ${money(total)} estimated`}
                  onMouseEnter={() => dispatch({ type: "hover", index: i })}
                  onMouseLeave={() => dispatch({ type: "hover", index: null })}
                  onFocus={() => dispatch({ type: "hover", index: i })}
                  onBlur={() => dispatch({ type: "hover", index: null })}
                  onClick={() => act({ type: "hover", index: active ? null : i })}
                  onKeyDown={(e) => onBarKey(e, i)}
                  className={cn(
                    "group flex w-full flex-col-reverse overflow-hidden rounded-t-[3px] transition-[height,opacity] duration-500 ease-out",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
                    state.hover !== null && !active && "opacity-50",
                  )}
                  style={{ height: `${pct}%` }}
                >
                  {CATEGORIES.map((c, ci) => {
                    const hidden = state.hidden.includes(c.id);
                    const share = total > 0 && !hidden ? (bar.values[ci] / total) * 100 : 0;
                    return (
                      <span
                        key={c.id}
                        className={cn("block w-full shrink-0 transition-[height] duration-500 ease-out", c.fill)}
                        style={{ height: `${share}%` }}
                      />
                    );
                  })}
                </button>
              </div>
            );
          })}
          {hovered && state.hover !== null && (
            <Tooltip bar={hovered} index={state.hover} count={data.bars.length} hidden={state.hidden} />
          )}
        </div>
      </div>
      <div className="ml-8 mt-1 flex gap-1.5 sm:gap-2" aria-hidden="true">
        {data.bars.map((bar) => (
          <span key={bar.label} className="flex-1 truncate text-center text-[9.5px] text-app-muted">
            {bar.label}
          </span>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Categories">
        {CATEGORIES.map((c) => {
          const on = !state.hidden.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => act({ type: "toggle", category: c.id })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
                on ? "text-app-soft hover:bg-app-line/5" : "text-app-muted/70 line-through hover:bg-app-line/5",
              )}
            >
              <span className={cn("h-2 w-2 rounded-sm transition-opacity", c.swatch, !on && "opacity-30")} aria-hidden="true" />
              {c.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Tooltip({ bar, index, count, hidden }: { bar: Bar; index: number; count: number; hidden: Category[] }) {
  const center = ((index + 0.5) / count) * 100;
  const align = index === 0 ? "left" : index === count - 1 ? "right" : center < 30 ? "left" : center > 70 ? "right" : "center";
  const rows = CATEGORIES.map((c, i) => ({ ...c, value: bar.values[i] })).filter((c) => !hidden.includes(c.id));
  return (
    <div
      role="tooltip"
      className={cn(
        "pointer-events-none absolute top-0 z-10 w-[148px] rounded-md border border-app-line/15 bg-app-surface px-2.5 py-2 text-[11px] shadow-glow-elevated",
        align === "center" && "-translate-x-1/2",
        align === "right" && "-translate-x-full",
      )}
      style={{ left: align === "left" ? `${(index / count) * 100}%` : align === "right" ? `${((index + 1) / count) * 100}%` : `${center}%` }}
    >
      <p className="font-semibold text-app-fg">{bar.label}</p>
      <ul className="mt-1 space-y-0.5">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-1.5">
            <span className={cn("h-1.5 w-1.5 rounded-sm", r.swatch)} aria-hidden="true" />
            <span className="text-app-soft">{r.label}</span>
            <span className="ml-auto tabular-nums text-app-fg">{money(r.value)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 flex justify-between border-t border-app-line/10 pt-1 text-app-muted">
        <span>Total · estimated</span>
        <span className="tabular-nums text-app-fg">{money(sum(rows.map((r) => r.value)))}</span>
      </p>
    </div>
  );
}

// ── By provider ──────────────────────────────────────────────────────────────

function Providers({ range, extra }: { range: Range; extra: number }) {
  const data = DATA[range];
  const total = rangeSpend(range) + extra * RETRY_COST;
  const claude = total * data.claudeShare;
  const codex = total - claude;
  const rows = [
    { name: "Claude", detail: money(claude), pct: Math.round((claude / total) * 100), bar: "bg-app-claude" },
    { name: "Codex", detail: money(codex), pct: Math.round((codex / total) * 100), bar: "bg-app-fg/70" },
  ];
  const localShare = Math.min(100, Math.round((data.localTokens / data.tokens) * 100));
  return (
    <section aria-label="By provider" className="rounded-lg border border-app-line/10 bg-app-card p-3">
      <h4 className="text-[12px] font-semibold text-app-fg">By provider</h4>
      <ul className="mt-2.5 space-y-2.5">
        {rows.map((r) => (
          <li key={r.name}>
            <div className="flex items-baseline justify-between gap-2 text-[11px]">
              <span className="text-app-soft">{r.name}</span>
              <span className="tabular-nums text-app-fg">
                {r.detail} <span className="text-app-muted">· {r.pct}%</span>
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-app-line/10">
              <div className={cn("h-full rounded-full transition-[width] duration-500", r.bar)} style={{ width: `${r.pct}%` }} />
            </div>
          </li>
        ))}
        <li>
          <div className="flex items-baseline justify-between gap-2 text-[11px]">
            <span className="text-app-soft">Local</span>
            <span className="text-app-muted">$0 · tokens only</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-app-line/10">
            <div className="h-full rounded-full bg-app-success/60 transition-[width] duration-500" style={{ width: `${localShare}%` }} />
          </div>
          <p className="mt-1 text-[10px] tabular-nums text-app-muted">{data.localTokens.toFixed(1)}M tokens</p>
        </li>
      </ul>
    </section>
  );
}

// ── Job card ─────────────────────────────────────────────────────────────────

const TABS: { id: Tab; label: string }[] = [
  { id: "log", label: "Log" },
  { id: "graph", label: "Execution graph" },
  { id: "reasons", label: "Failure reasons" },
];

function JobCard({ state, act, reducedMotion }: { state: State; act: (a: Action) => void; reducedMotion: boolean }) {
  const baseId = useId();
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const { job } = state;
  const onTabKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === state.tab);
    const next = e.key === "ArrowRight" ? (i + 1) % TABS.length : e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length : -1;
    if (next < 0) return;
    e.preventDefault();
    const id = TABS[next].id;
    act({ type: "tab", tab: id });
    tabRefs.current[id]?.focus();
  };

  const facts: [string, string][] =
    job === "completed"
      ? [
          ["Duration", "3m 39s"],
          ["Cost", `${money(RETRY_COST)} est.`],
          ["Turns", "23"],
          ["Tokens", "0.7M"],
        ]
      : [
          ["Duration", "4m 23s"],
          ["Cost", "$0.38 est."],
          ["Turns", "41"],
          ["Tokens", "1.2M"],
        ];

  return (
    <section aria-label="Job #318" className="rounded-lg border border-app-line/10 bg-app-card">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 pt-2.5">
        <span className="flex min-w-0 items-center gap-2">
          {job === "completed" ? (
            <Check className="h-4 w-4 shrink-0 text-app-success" aria-hidden="true" />
          ) : job === "retrying" ? (
            <LiveDot tone="info" />
          ) : (
            <X className="h-4 w-4 shrink-0 text-app-danger" aria-hidden="true" />
          )}
          <span className="truncate text-[13px] font-semibold text-app-fg">
            Job #318 · {job === "completed" ? "Passed on retry" : job === "retrying" ? "Retrying with fix" : "Verify failed"}
          </span>
        </span>
        <span aria-live="polite">
          {job === "completed" && <StatusPill tone="success">Job completed</StatusPill>}
          {job === "retrying" && (
            <StatusPill tone="info" live>
              Job in progress
            </StatusPill>
          )}
          {job === "failed" && <StatusPill tone="danger">Job failed</StatusPill>}
        </span>
        <dl className="ml-auto flex gap-3 text-[11px]">
          {facts.map(([k, v]) => (
            <div key={k} className="flex gap-1">
              <dt className="text-app-muted">{k}</dt>
              <dd className="tabular-nums text-app-soft">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div role="tablist" aria-label="Job details" className="mt-2 flex gap-1 border-b border-app-line/10 px-2">
        {TABS.map((t) => {
          const selected = state.tab === t.id;
          return (
            <button
              key={t.id}
              ref={(node) => {
                tabRefs.current[t.id] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${t.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => act({ type: "tab", tab: t.id })}
              onKeyDown={onTabKey}
              className={cn(
                "relative px-2 py-1.5 text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-app-primary/70",
                selected ? "text-app-fg" : "text-app-muted hover:text-app-fg",
              )}
            >
              {t.label}
              <span
                className={cn(
                  "absolute inset-x-2 -bottom-px h-0.5 rounded-full transition-colors",
                  selected ? "bg-app-primary" : "bg-transparent",
                )}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${state.tab}`}
        className="h-[168px] overflow-y-auto px-3 py-2.5"
      >
        {state.tab === "log" && <LogPanel state={state} reducedMotion={reducedMotion} />}
        {state.tab === "graph" && <GraphPanel state={state} />}
        {state.tab === "reasons" && <ReasonsPanel state={state} act={act} reducedMotion={reducedMotion} />}
      </div>
    </section>
  );
}

const LOG_TONE: Record<"info" | "error" | "warn" | "success", string> = {
  info: "text-app-soft",
  error: "text-app-danger",
  warn: "text-app-warning",
  success: "text-app-success",
};

function LogPanel({ state, reducedMotion }: { state: State; reducedMotion: boolean }) {
  const failedShown = reducedMotion || state.job !== "failed" ? FAILED_LOG.length : state.logCount;
  const lines = [...FAILED_LOG.slice(0, failedShown), ...RETRY_LOG.slice(0, state.job === "failed" ? 0 : state.retryStep)];
  const end = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const el = end.current;
    const box = el?.closest("[role=tabpanel]");
    if (el && box) box.scrollTop = box.scrollHeight;
  }, [lines.length]);
  return (
    <ol className="space-y-0.5 font-mono text-[11px] leading-relaxed" aria-live="polite">
      {lines.map(([time, tone, text], i) => (
        <li key={`${time}-${i}`} className="flex gap-2">
          <span className="shrink-0 tabular-nums text-app-muted">{time}</span>
          <span className={cn("min-w-0", LOG_TONE[tone])}>{text}</span>
        </li>
      ))}
      {lines.length === 0 && <li className="text-app-muted">Waiting for output…</li>}
      {state.job === "retrying" && (
        <li className="flex items-center gap-2 text-app-info">
          <LiveDot tone="info" small />
          streaming
        </li>
      )}
      <li ref={end} aria-hidden="true" />
    </ol>
  );
}

type StageState = "done" | "failed" | "running" | "idle";

const STAGES: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "plan", label: "Plan", icon: ClipboardList },
  { id: "build", label: "Build", icon: Hammer },
  { id: "verify", label: "Verify", icon: ShieldCheck },
  { id: "review", label: "Review", icon: Eye },
];

function stageStates(state: State): StageState[] {
  if (state.job === "failed") return ["done", "done", "failed", "idle"];
  const s = state.retryStep;
  const done = [true, s >= 3, s >= 5, s >= 6];
  const firstOpen = done.indexOf(false);
  return done.map((d, i) => (d ? "done" : i === firstOpen ? "running" : "idle"));
}

const STAGE_LOOK: Record<StageState, { ring: string; text: string; label: string }> = {
  done: { ring: "border-app-success/50 bg-app-success/10", text: "text-app-success", label: "text-app-soft" },
  failed: { ring: "border-app-danger/60 bg-app-danger/10", text: "text-app-danger", label: "text-app-danger" },
  running: { ring: "border-app-info/60 bg-app-info/10", text: "text-app-info", label: "text-app-info" },
  idle: { ring: "border-app-line/15 bg-transparent", text: "text-app-muted", label: "text-app-muted" },
};

function GraphPanel({ state }: { state: State }) {
  const states = stageStates(state);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <ol className="flex items-start" aria-label="Execution graph">
        {STAGES.map((stage, i) => {
          const st = states[i];
          const look = STAGE_LOOK[st];
          const Icon = stage.icon;
          return (
            <li key={stage.id} className="flex items-start">
              {i > 0 && (
                <span
                  className={cn(
                    "mt-5 h-px w-5 transition-colors duration-500 sm:w-9",
                    states[i - 1] === "done" ? "bg-app-success/40" : "bg-app-line/15",
                  )}
                  aria-hidden="true"
                />
              )}
              <div className="flex flex-col items-center gap-1.5 px-1.5 sm:px-3">
                <span
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-500",
                    look.ring,
                  )}
                >
                  {st === "running" && (
                    <span className="absolute -inset-1 rounded-full border border-app-info/40 motion-safe:animate-ping" aria-hidden="true" />
                  )}
                  <Icon className={cn("h-5 w-5", look.text, st === "idle" && "opacity-60")} aria-hidden="true" />
                  {(st === "done" || st === "failed") && (
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-app-card",
                        st === "done" ? "bg-app-success" : "bg-app-danger",
                      )}
                      aria-hidden="true"
                    >
                      {st === "done" ? <Check className="h-2.5 w-2.5 text-app-bg" /> : <X className="h-2.5 w-2.5 text-app-bg" />}
                    </span>
                  )}
                </span>
                <span className={cn("text-[11px] transition-colors", look.label)}>
                  {stage.label}
                  <span className="sr-only">
                    {st === "done" ? " done" : st === "failed" ? " failed" : st === "running" ? " running" : " not started"}
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-[11px] text-app-muted">
        {state.job === "failed"
          ? "Verify failed on attempt 1 · Review did not run"
          : state.job === "retrying"
            ? "Attempt 2 · re-running from Build with the fix"
            : "Attempt 2 · every stage passed"}
      </p>
    </div>
  );
}

function ReasonsPanel({ state, act, reducedMotion }: { state: State; act: (a: Action) => void; reducedMotion: boolean }) {
  const full = reducedMotion || state.analysis === "done";
  const text = full ? ANALYSIS : ANALYSIS.slice(0, state.typed);
  const thinking = !reducedMotion && state.analysis === "thinking";
  const typing = !reducedMotion && state.analysis === "typing";
  return (
    <div className="space-y-2 text-[12px]">
      <p className="leading-relaxed text-app-fg">
        <span className="font-semibold">Recorded diagnosis:</span> 2 e2e tests time out waiting for the OAuth popup.
      </p>
      <dl className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px]">
        {[
          ["Step", "Verify"],
          ["Attempt", "1"],
          ["Time", "14:06:34"],
        ].map(([k, v]) => (
          <div key={k} className="flex gap-1">
            <dt className="text-app-muted">{k}</dt>
            <dd className="text-app-soft">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="rounded-md border border-app-line/10 bg-app-bg/60 px-2.5 py-2">
        <p className="flex items-center gap-1.5 text-[10.5px] text-app-muted">
          <Sparkles className="h-3 w-3 text-app-violet" aria-hidden="true" />
          AI analysis · on the job’s own provider
        </p>
        <p className="mt-1 min-h-[18px] text-app-fg" aria-live="polite">
          {thinking ? (
            <span className="text-app-muted motion-safe:animate-pulse">Analyzing the failure…</span>
          ) : (
            <>
              {text}
              {typing && <span className="ml-px inline-block h-3 w-[2px] translate-y-0.5 bg-app-primary motion-safe:animate-pulse" aria-hidden="true" />}
            </>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {state.job === "failed" ? (
          <>
            <AppButton variant="primary" onClick={() => act({ type: "retry" })}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry with fix
            </AppButton>
            <span className="text-[10.5px] text-app-muted">Re-runs from Build with the diagnosis attached.</span>
          </>
        ) : (
          <StatusPill tone={state.job === "completed" ? "success" : "info"} live={state.job === "retrying"}>
            {state.job === "completed" ? "Fixed on retry" : "Retrying with fix"}
          </StatusPill>
        )}
      </div>
    </div>
  );
}
