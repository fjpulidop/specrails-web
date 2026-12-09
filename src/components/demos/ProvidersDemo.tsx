import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  FastForward,
  Flame,
  Gauge,
  GripVertical,
  Info,
  Layers,
  Play,
  Plus,
  Rocket,
  ScrollText,
  Square,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppWindow, LiveDot, RailTrack } from "@/components/demos/AppFrame";
import { en, loaders, type ProvidersText } from "@/components/demos/i18n/providers";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { WORLD_SPECS, useDemoWorld, type DemoWorld, type WorldRunState } from "@/components/demos/world";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Multi-provider replica of the desktop Rails board. Each rail picks its AI
 * provider while idle (the selector strip under the rail name; a running rail
 * has none); a running rail spends its provider's plan, shown by the
 * status-bar usage rings. At the limit the app announces it and the run waits:
 * the rail's lamp and its run card say "Usage limit". The ways forward live in
 * the run's own window (opened from the rail's Log chip or the card's "View
 * job log"): its pause card resumes now, turns the automatic resume off, or
 * continues now with another provider, model and reasoning effort. The local
 * engine has no plan to run out of. A finished run leaves its rail.
 *
 * Only the dashed "Demo" controls are not part of the app: they push Claude to
 * its limit and skip ahead to the reset.
 *
 * The rails are the sample project's rails (Rail 1 = #142, Rail 2 = #143,
 * Rail 3 = #144): the scene starts from what the visitor did in the other
 * scenes (the shared world) and reports launches, pauses, switches and stops.
 */

type Provider = "claude" | "codex" | "local";
type Metered = Exclude<Provider, "local">;
const PROVIDERS: Provider[] = ["claude", "codex", "local"];
const METERED: Metered[] = ["claude", "codex"];

/** Provider names are the same in every language. */
const NAME: Record<Provider, string> = { claude: "Claude", codex: "Codex", local: "Local" };
/** The name the shared world knows each provider by. */
const WORLD_NAME: Record<Provider, string> = { claude: "Claude", codex: "Codex", local: "local" };
/** The rail selector's entry: a local engine says what it is. */
const selectName = (provider: Provider, t: ProvidersText) => (provider === "local" ? `local · ${t.localEngine}` : NAME[provider]);

type SpecId = 142 | 143 | 144 | 145 | 146 | 147;
const specTitle = (id: number, t: ProvidersText) => t[`specTitle_${id as SpecId}`] ?? WORLD_SPECS.find((spec) => spec.id === id)?.title ?? "";
/** The app's plural pairs (`_one` / `_other`). */
const count = (t: ProvidersText, key: "summaryRunning" | "summaryBlocked" | "summaryReady" | "summaryTotal", n: number) =>
  fmt(t[`${key}_${n === 1 ? "one" : "other"}`], { count: n });

/** Model catalogs (the first is the provider's default) and the efforts each accepts. */
const BASE_EFFORTS = ["low", "medium", "high", "xhigh"] as const;
type Effort = (typeof BASE_EFFORTS)[number] | "max" | "ultra";
const MODELS: Record<Provider, { value: string; label: string; efforts: readonly Effort[] }[]> = {
  claude: [
    { value: "sonnet", label: "Claude Sonnet 5.5", efforts: BASE_EFFORTS },
    { value: "fable", label: "Claude Fable 5.2", efforts: BASE_EFFORTS },
    { value: "opus", label: "Claude Opus 5.5", efforts: BASE_EFFORTS },
    { value: "haiku", label: "Claude Haiku 5.5", efforts: BASE_EFFORTS },
  ],
  codex: [
    { value: "gpt-6.2-sol", label: "GPT-6.2 Sol", efforts: [...BASE_EFFORTS, "max", "ultra"] },
    { value: "gpt-6.1-terra", label: "GPT-6.1 Terra", efforts: BASE_EFFORTS },
    { value: "gpt-6.2-astra", label: "GPT-6.2 Astra", efforts: [...BASE_EFFORTS, "max", "ultra"] },
    { value: "gpt-6-sol", label: "GPT-6 Sol", efforts: BASE_EFFORTS },
    { value: "gpt-6-luna", label: "GPT-6 Luna", efforts: [...BASE_EFFORTS, "max"] },
  ],
  // A local engine lists the models its endpoint reports and takes no effort.
  local: [
    { value: "qwen3-coder", label: "qwen3-coder", efforts: [] },
    { value: "devstral", label: "devstral", efforts: [] },
  ],
};

const TICK_MS = 100;
/** Progress per tick while working (each provider has its own pace). */
const PACE: Record<Provider, number> = { claude: 0.0016, codex: 0.0013, local: 0.0011 };
/** Plan % spent per tick by each working rail. */
const COST: Record<Metered, number> = { claude: 0.035, codex: 0.03 };
/** Extra Claude % per tick while "heavy usage" is simulated (58 → 100 in ~4 s). */
const HEAVY = 1.0;
const RESET_MS: Record<Metered, number> = { claude: (2 * 60 + 14) * 60_000, codex: (3 * 60 + 41) * 60_000 };
/** The clock time each limit lifts at, as the pause card names it. */
const RESET_AT: Record<Metered, string> = { claude: "15:00", codex: "16:30" };
/** The 7-day window of each plan (steady in the demo). */
const WEEKLY: Record<Metered, { used: number; resets: string }> = { claude: { used: 41, resets: "3d 6h" }, codex: { used: 19, resets: "5d 2h" } };
const SKIP_TO_MS = 3_000;
/** "Resume now" while the provider still refuses: the run tries, then waits again. */
const RETRY_MS = 1_200;
/** The app's toasts leave on their own (the toaster's default). */
const TOAST_MS = 4_000;

/** `held` is a running rail whose run waits at its provider's usage limit. */
type RailStatus = "idle" | "running" | "held";

interface ProviderRail {
  /** The spec on the rail; `null` when the whole backlog is already out. */
  spec: number | null;
  /** The rail's own setting: the provider its next launch uses. */
  engine: Provider;
  /** The provider and model the current run works with (a switch at the limit moves the run, not the rail). */
  runEngine: Provider;
  runModel: string;
  status: RailStatus;
  progress: number;
  /** Working time: held periods are left out. */
  elapsedMs: number;
  /** A held run resumes on its own at the reset. */
  autoResume: boolean;
  /** Time left of a "Resume now" attempt against a provider that still refuses. */
  retryMs: number;
  /** "Continue now with another provider" is unfolded. */
  switchOpen: boolean;
  /** The spec whose run last finished here (it left the rail for review) and the provider it finished on. */
  delivered: { spec: number; engine: Provider } | null;
}

interface QuotaToast {
  provider: Metered;
  level: number | "rejected";
  ttl: number;
}

interface ProvidersState {
  rails: ProviderRail[];
  usage: Record<Metered, number>;
  /** Time left to each provider's reset while it sits at its limit. */
  resetIn: Record<Metered, number | null>;
  heavy: boolean;
  toast: QuotaToast | null;
  /** The rail whose run window is open over the board. */
  openRun: number | null;
}

type ProvidersAction =
  | { type: "tick"; ms: number }
  | { type: "setEngine"; rail: number; engine: Provider }
  | { type: "toggle"; rail: number }
  | { type: "launch"; rail: number }
  | { type: "launchAll" }
  | { type: "heavy" }
  | { type: "resumeNow"; rail: number }
  | { type: "autoResume"; rail: number }
  | { type: "openSwitch"; rail: number }
  | { type: "continueOn"; rail: number; to: Provider; model?: string }
  | { type: "openRun"; rail: number }
  | { type: "closeRun" }
  | { type: "skipAhead"; provider: Metered }
  | { type: "dismissToast" };

const rail = (spec: number | null, engine: Provider, status: RailStatus, progress: number, elapsedMs: number): ProviderRail => ({
  spec,
  engine,
  runEngine: engine,
  runModel: MODELS[engine][0].label,
  status,
  progress,
  elapsedMs,
  autoResume: true,
  retryMs: 0,
  switchOpen: false,
  delivered: null,
});

/** The rails as the sample project has them: Rail 1 = #142, Rail 2 = #143, Rail 3 = #144. */
const DEFAULT_RAILS: readonly ProviderRail[] = [
  rail(142, "claude", "running", 0.34, 204_000),
  rail(143, "codex", "running", 0.52, 312_000),
  rail(144, "local", "idle", 0, 0),
];
/** A run the visitor launched elsewhere is a little way in. */
const JOINED = { progress: 0.18, elapsedMs: 108_000 };

function providerOf(label: string | undefined, fallback: Provider): Provider {
  const name = label?.trim().toLowerCase() ?? "";
  if (name.startsWith("claude")) return "claude";
  if (name.startsWith("codex")) return "codex";
  if (name.startsWith("local")) return "local";
  return fallback;
}

/**
 * The scene's first state, from the shared world: a spec running (or held, or
 * stopped) on a rail there is on that rail here with its provider; a spec that
 * already left its rail (review, PR, merged) is not running here, so its rail
 * is idle with the next backlog spec. With an empty world: the sample rails.
 * A limit already reached is old news: it is not announced again.
 */
function hydrate(world: DemoWorld): ProvidersState {
  const usage: Record<Metered, number> = { claude: 58, codex: 28 };
  const resetIn: Record<Metered, number | null> = { claude: null, codex: null };
  const rails: (ProviderRail | null)[] = DEFAULT_RAILS.map(() => null);
  const placed = new Set<number>();

  for (const spec of WORLD_SPECS) {
    const run = world.runs[spec.id];
    if (!run || !["running", "held", "stopped"].includes(run.state)) continue;
    const at = run.rail - 1;
    const base = DEFAULT_RAILS[at];
    if (!base || rails[at]) continue;
    const engine = providerOf(run.provider, base.engine);
    const same = base.spec === spec.id && base.status === "running";
    const progress = same ? base.progress : JOINED.progress;
    const elapsedMs = same ? base.elapsedMs : JOINED.elapsedMs;
    if (run.state === "stopped") {
      rails[at] = rail(spec.id, engine, "idle", 0, 0);
    } else if (run.state === "held" && isMetered(engine)) {
      // Still paused at its provider's limit, as the visitor left it.
      usage[engine] = 100;
      resetIn[engine] = RESET_MS[engine];
      rails[at] = rail(spec.id, engine, "held", progress, elapsedMs);
    } else {
      rails[at] = rail(spec.id, engine, "running", progress, elapsedMs);
    }
    placed.add(spec.id);
  }

  // The specs nobody has taken yet, the backlog (#145…) first.
  const free = (id: number) => !world.runs[id] && !placed.has(id);
  const defaults = new Set(DEFAULT_RAILS.map((item) => item.spec));
  const backlog = WORLD_SPECS.map((spec) => spec.id).filter((id) => !defaults.has(id) && free(id));
  return {
    rails: rails.map((item, at) => {
      if (item) return item;
      const base = DEFAULT_RAILS[at];
      if (base.spec !== null && free(base.spec)) return base;
      return rail(backlog.shift() ?? null, base.engine, "idle", 0, 0);
    }),
    usage,
    resetIn,
    heavy: false,
    toast: null,
    openRun: null,
  };
}

/**
 * The autoplay, from wherever the rails start: Claude climbs to its limit, the
 * run on it pauses, its window opens and the run continues on Codex. A rail the
 * world left idle is launched first; for a run the visitor left paused the
 * window only opens with the switch unfolded.
 */
function scriptFor(initial: ProvidersState): DemoStep<ProvidersAction>[] {
  const to: Provider | undefined = switchTargets(initial, "claude")[0];
  const on = (status: RailStatus) =>
    initial.rails.findIndex((item) => item.spec !== null && (status === "idle" ? item.engine : item.runEngine) === "claude" && item.status === status);
  const held = on("held");
  if (held >= 0) {
    // The visitor left this run paused: show the way forward, the choice stays theirs.
    return to
      ? [
          { at: 1400, action: { type: "openRun", rail: held } },
          { at: 2400, action: { type: "openSwitch", rail: held } },
        ]
      : [];
  }
  if (limited(initial, "claude") || !to) return [];
  const running = on("running");
  const idle = on("idle");
  const target = running >= 0 ? running : idle;
  if (target < 0) return [];
  const start = running >= 0 ? 0 : 900;
  return [
    ...(running >= 0 ? [] : [{ at: 400, action: { type: "launch", rail: idle } as ProvidersAction }]),
    { at: start + 400, action: { type: "heavy" } },
    { at: start + 5600, action: { type: "openRun", rail: target } },
    { at: start + 6600, action: { type: "openSwitch", rail: target } },
    { at: start + 8000, action: { type: "continueOn", rail: target, to } },
    { at: start + 9800, action: { type: "closeRun" } },
  ];
}

const isMetered = (engine: Provider): engine is Metered => engine !== "local";
/** A rail with a spec and no run: what "Launch all" launches. */
const isReady = (item: ProviderRail) => item.status === "idle" && item.spec !== null;
const limited = (state: Pick<ProvidersState, "resetIn">, engine: Provider) => isMetered(engine) && state.resetIn[engine] !== null;

/** Where a run stopped at `from` may continue: never the limited provider or one refusing too. */
function switchTargets(state: ProvidersState, from: Provider): Provider[] {
  return PROVIDERS.filter((id) => id !== from && !limited(state, id));
}

/** The run window follows its run: it closes once that rail has no run. */
function keepWindow(openRun: number | null, rails: ProviderRail[]): number | null {
  return openRun !== null && rails[openRun] && rails[openRun].status !== "idle" ? openRun : null;
}

function launch(state: ProvidersState, item: ProviderRail): ProviderRail {
  // Launched at the limit, the run waits and starts working after the reset.
  return {
    ...item,
    runEngine: item.engine,
    runModel: MODELS[item.engine][0].label,
    status: limited(state, item.engine) ? "held" : "running",
    progress: 0,
    elapsedMs: 0,
    autoResume: true,
    retryMs: 0,
    switchOpen: false,
  };
}

function reducer(state: ProvidersState, action: ProvidersAction): ProvidersState {
  switch (action.type) {
    case "tick": {
      const usage = { ...state.usage };
      const resetIn = { ...state.resetIn };
      let { heavy, toast } = state;
      let rails = state.rails.map((item): ProviderRail => {
        if (item.status !== "running") return item;
        if (limited(state, item.runEngine)) {
          // A "Resume now" attempt the provider refuses again.
          const retryMs = item.retryMs - action.ms;
          return retryMs > 0 ? { ...item, retryMs } : { ...item, retryMs: 0, status: "held" };
        }
        if (isMetered(item.runEngine)) usage[item.runEngine] += (COST[item.runEngine] * action.ms) / TICK_MS;
        const progress = item.progress + (PACE[item.runEngine] * action.ms) / TICK_MS;
        const elapsedMs = item.elapsedMs + action.ms;
        // Done: the spec leaves the rail (its delivery waits for review) and the rail is idle again.
        return progress >= 1 ? { ...rail(null, item.engine, "idle", 0, 0), delivered: { spec: item.spec as number, engine: item.runEngine } } : { ...item, progress, elapsedMs };
      });
      if (heavy) usage.claude += (HEAVY * action.ms) / TICK_MS;
      if (toast) toast = toast.ttl - action.ms > 0 ? { ...toast, ttl: toast.ttl - action.ms } : null;

      for (const provider of METERED) {
        const left = resetIn[provider];
        if (left !== null) {
          // At the limit: count down to the reset, then the runs set to resume on their own do.
          usage[provider] = 100;
          const next = left - action.ms;
          if (next > 0) {
            resetIn[provider] = next;
            continue;
          }
          resetIn[provider] = null;
          usage[provider] = 0;
          rails = rails.map((item) => (item.runEngine === provider && item.status === "held" && item.autoResume ? { ...item, status: "running", switchOpen: false } : item));
        } else if (usage[provider] >= 100) {
          usage[provider] = 100;
          resetIn[provider] = RESET_MS[provider];
          toast = { provider, level: "rejected", ttl: TOAST_MS };
          if (provider === "claude") heavy = false;
          rails = rails.map((item) => (item.runEngine === provider && item.status === "running" ? { ...item, status: "held", autoResume: true } : item));
        } else {
          // Announced once per crossing: 80 %, then 90 %.
          for (const level of [90, 80]) {
            if (state.usage[provider] < level && usage[provider] >= level) {
              toast = { provider, level: Math.floor(usage[provider]), ttl: TOAST_MS };
              break;
            }
          }
        }
      }
      return { rails, usage, resetIn, heavy, toast, openRun: keepWindow(state.openRun, rails) };
    }
    case "setEngine": {
      const target = state.rails[action.rail];
      // The provider is picked before the launch: a running rail hides the choice.
      if (!target || target.status !== "idle" || target.engine === action.engine) return state;
      return { ...state, rails: state.rails.map((item, i) => (i === action.rail ? { ...item, engine: action.engine } : item)) };
    }
    case "launch": {
      const target = state.rails[action.rail];
      if (!target || target.spec === null || target.status !== "idle") return state;
      return { ...state, rails: state.rails.map((item, i) => (i === action.rail ? launch(state, item) : item)) };
    }
    case "toggle": {
      const target = state.rails[action.rail];
      if (!target || target.spec === null) return state;
      const rails = state.rails.map((item, i): ProviderRail => {
        if (i !== action.rail) return item;
        if (item.status === "idle") return launch(state, item);
        return { ...item, status: "idle", progress: 0, elapsedMs: 0, retryMs: 0, switchOpen: false };
      });
      return { ...state, rails, openRun: keepWindow(state.openRun, rails) };
    }
    case "launchAll":
      if (!state.rails.some(isReady)) return state;
      return { ...state, rails: state.rails.map((item) => (isReady(item) ? launch(state, item) : item)) };
    case "heavy":
      if (limited(state, "claude")) return state;
      return { ...state, heavy: !state.heavy };
    case "resumeNow": {
      const target = state.rails[action.rail];
      if (!target || target.status !== "held") return state;
      const rails = state.rails.map((item, i): ProviderRail => (i === action.rail ? { ...item, status: "running", retryMs: limited(state, item.runEngine) ? RETRY_MS : 0 } : item));
      return { ...state, rails };
    }
    case "autoResume":
      return { ...state, rails: state.rails.map((item, i) => (i === action.rail && item.status === "held" ? { ...item, autoResume: !item.autoResume } : item)) };
    case "openSwitch":
      return { ...state, rails: state.rails.map((item, i) => (i === action.rail && item.status === "held" ? { ...item, switchOpen: !item.switchOpen } : item)) };
    case "continueOn": {
      const target = state.rails[action.rail];
      if (!target || target.status !== "held" || action.to === target.runEngine) return state;
      const rails = state.rails.map(
        (item, i): ProviderRail =>
          i === action.rail
            ? {
                ...item,
                runEngine: action.to,
                runModel: action.model ?? MODELS[action.to][0].label,
                status: limited(state, action.to) ? "held" : "running",
                autoResume: true,
                switchOpen: false,
              }
            : item,
      );
      return { ...state, rails };
    }
    case "openRun": {
      const target = state.rails[action.rail];
      if (!target || target.status === "idle") return state;
      return { ...state, openRun: action.rail };
    }
    case "closeRun":
      return state.openRun === null ? state : { ...state, openRun: null };
    case "skipAhead": {
      const left = state.resetIn[action.provider];
      if (left === null || left <= SKIP_TO_MS) return state;
      return { ...state, resetIn: { ...state.resetIn, [action.provider]: SKIP_TO_MS } };
    }
    case "dismissToast":
      return { ...state, toast: null };
  }
}

/* ---------- formatting (as the app prints them) ---------- */

/** "47m", "3h 54m": the countdown of a reset. */
function resetIn(ms: number) {
  const minutes = Math.max(1, Math.floor(ms / 60_000));
  if (minutes < 60) return `${minutes}m`;
  return minutes % 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${Math.floor(minutes / 60)}h`;
}

/** "42s", "3m 24s": a rail's working time. */
function elapsed(ms: number) {
  const secs = Math.round(ms / 1000);
  return secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m ${secs % 60}s`;
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70";

/* ---------- provider marks (Simple Icons, CC0), as in the app's usage meters ---------- */

const MARK: Record<Metered, string> = {
  claude:
    "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
  codex:
    "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z",
};

function ProviderMark({ provider, className }: { provider: Metered; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={MARK[provider]} />
    </svg>
  );
}

/* ---------- select (the app's dropdown: dense `sm` trigger in rail headers, field trigger in forms) ---------- */

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface MiniSelectProps<T extends string> {
  /** Accessible name of the trigger; the listbox is named by `listLabel`. */
  label: string;
  listLabel: string;
  title?: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  size?: "sm" | "field";
  /** Heading of the option group ("Built-in"). */
  group?: string;
  openUp?: boolean;
}

function MiniSelect<T extends string>({ label, listLabel, title, value, options, onChange, disabled = false, size = "sm", group, openUp = false }: MiniSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const listId = useId();
  const current = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    items.current[Math.max(0, options.findIndex((option) => option.value === value))]?.focus();
    const onPointer = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
    // Focus the selected option only when the list opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const choose = (next: T) => {
    setOpen(false);
    trigger.current?.focus();
    if (next !== value) onChange(next);
  };

  const onListKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const at = items.current.findIndex((item) => item === document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      items.current[(at + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      items.current[event.key === "Home" ? 0 : options.length - 1]?.focus();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (at >= 0) choose(options[at].value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapper} className={cn("relative min-w-0", size === "field" && "w-full")}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        title={title}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "flex items-center justify-between rounded-md border border-app-line/15 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
          size === "sm"
            ? "h-7 max-w-40 gap-1 bg-transparent px-2 text-[11px] text-app-muted enabled:hover:text-app-fg"
            : "h-8 w-full gap-2 bg-app-bg px-3 text-xs text-app-fg",
          focusRing,
        )}
      >
        <span className="min-w-0 truncate">{current.label}</span>
        <ChevronDown className="h-3 w-3 shrink-0 opacity-50" aria-hidden="true" />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={listLabel}
          onKeyDown={onListKey}
          className={cn(
            "absolute left-0 z-30 min-w-full rounded-[10px] border border-app-line/15 bg-app-surface p-1 shadow-xl shadow-black/40",
            "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-150",
            size === "sm" && "min-w-[8rem]",
            openUp ? "bottom-full mb-1" : "top-full mt-1",
          )}
        >
          {group && (
            <li role="presentation" className="py-1.5 pl-8 pr-2 text-xs font-semibold text-app-fg">
              {group}
            </li>
          )}
          {options.map((option, i) => {
            const selected = option.value === value;
            return (
              <li
                key={option.value}
                ref={(el) => {
                  items.current[i] = el;
                }}
                role="option"
                aria-selected={selected}
                tabIndex={-1}
                onClick={() => choose(option.value)}
                className="relative flex cursor-default select-none items-center whitespace-nowrap rounded-sm py-1.5 pl-8 pr-2 text-xs text-app-fg outline-none hover:bg-app-line/10 focus:bg-app-line/10"
              >
                {selected && <Check className="absolute left-2 h-3 w-3" aria-hidden="true" />}
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** A rail-header selector: its leading icon, the loop picker's "learn more" hint, then the dense dropdown. */
function RailSelector({ icon: Icon, hint = false, children }: { icon: LucideIcon; hint?: boolean; children: ReactNode }) {
  return (
    <div className="inline-flex min-w-0 items-center">
      <Icon className="mr-1 h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
      {hint && (
        <span className="mr-0.5 inline-grid h-5 w-5 shrink-0 place-items-center text-app-muted" aria-hidden="true">
          <Info className="h-3.5 w-3.5" />
        </span>
      )}
      {children}
    </div>
  );
}

/* ---------- buttons (the app's `sm` button: outline, ghost, primary) ---------- */

function SmallButton({ variant, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant: "primary" | "outline" | "ghost" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-7 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" && "bg-app-primary text-app-bg hover:bg-app-primary/90",
        variant === "outline" && "border border-app-line/15 text-app-fg hover:bg-app-line/10",
        variant === "ghost" && "text-app-fg hover:bg-app-line/10",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

/* ---------- paused at a usage limit (the run's pause card) ---------- */

interface LimitPauseCardProps {
  t: ProvidersText;
  railLabel: string;
  from: Metered;
  left: number | null;
  autoResume: boolean;
  switchOpen: boolean;
  targets: Provider[];
  onResumeNow: () => void;
  onAutoResume: () => void;
  onToggleSwitch: () => void;
  onSwitch: (to: Provider, model: string) => void;
}

function LimitPauseCard({ t, railLabel, from, left, autoResume, switchOpen, targets, onResumeNow, onAutoResume, onToggleSwitch, onSwitch }: LimitPauseCardProps) {
  const [picked, setPicked] = useState<Provider | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [effort, setEffort] = useState<Effort>("medium");
  const [remember, setRemember] = useState(false);
  const bodyId = useId();
  const time = RESET_AT[from];
  // Until the person picks, the selection is the first target the run may go to.
  const target = picked && targets.includes(picked) ? picked : targets[0];
  const models = target ? MODELS[target] : [];
  const currentModel = models.find((item) => item.value === model) ?? models[0];
  const efforts = currentModel?.efforts ?? [];
  const currentEffort = efforts.includes(effort) ? effort : efforts.includes("medium") ? "medium" : efforts[0];
  const title = fmt(t.pauseTitle, { provider: NAME[from] });

  return (
    <section role="region" aria-label={title} className="space-y-2 rounded-[10px] border border-app-warning/40 bg-app-warning/5 px-3.5 py-3">
      <div className="flex items-start gap-2.5">
        <Gauge className="mt-0.5 h-4 w-4 shrink-0 text-app-warning" aria-hidden="true" />
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm font-semibold leading-5 tracking-[-0.005em] text-app-fg">{title}</p>
          <p className="text-[13px] leading-5 text-app-muted">
            {!autoResume ? fmt(t.pauseResetsAt, { time }) : left !== null ? fmt(t.pauseResumesAt, { time, in: resetIn(left) }) : t.pauseResumesAtPassed}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <SmallButton variant="outline" onClick={onResumeNow}>
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          {t.pauseResumeNow}
        </SmallButton>
        <SmallButton variant="ghost" onClick={onAutoResume}>
          {autoResume ? t.pauseAutoOff : fmt(t.pauseAutoOn, { time })}
        </SmallButton>
      </div>
      {target && (
        <div className="space-y-2 border-t border-app-warning/30 pt-2">
          <button
            type="button"
            aria-expanded={switchOpen}
            aria-controls={bodyId}
            onClick={onToggleSwitch}
            className={cn("flex min-w-0 max-w-full items-center gap-1.5 rounded-md text-left text-sm font-semibold leading-5 tracking-[-0.005em] text-app-fg", focusRing)}
          >
            <ArrowRightLeft className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
            <span className="min-w-0">{t.switchTitle}</span>
            <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-app-muted transition-transform duration-150", switchOpen && "rotate-180")} aria-hidden="true" />
          </button>
          {switchOpen && (
            <div id={bodyId} className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="space-y-1 text-[11px] text-app-muted">
                  <span>{t.switchProvider}</span>
                  <MiniSelect
                    size="field"
                    label={fmt(t.railProvider, { rail: railLabel })}
                    listLabel={t.switchProvider}
                    value={target}
                    options={targets.map((id) => ({ value: id, label: NAME[id] }))}
                    onChange={(next) => {
                      setPicked(next);
                      setModel(null);
                    }}
                  />
                </div>
                <div className="space-y-1 text-[11px] text-app-muted">
                  <span>{t.switchModel}</span>
                  <MiniSelect
                    size="field"
                    label={fmt(t.railModel, { rail: railLabel })}
                    listLabel={t.switchModel}
                    value={currentModel.value}
                    options={models.map((item) => ({ value: item.value, label: item.label }))}
                    onChange={setModel}
                  />
                </div>
                {currentEffort && (
                  <div className="space-y-1 text-[11px] text-app-muted">
                    <span>{t.switchEffort}</span>
                    <MiniSelect<Effort>
                      size="field"
                      label={fmt(t.railEffort, { rail: railLabel })}
                      listLabel={t.switchEffort}
                      value={currentEffort}
                      options={efforts.map((item) => ({ value: item, label: t[`effort_${item}`] }))}
                      onChange={setEffort}
                    />
                  </div>
                )}
              </div>
              <p className="text-[11px] leading-4 text-app-muted">
                {fmt(t.switchConsequence, { from: NAME[from], provider: NAME[target] })}{" "}
                {remember ? fmt(t.switchSettingsUpdated, { provider: NAME[target] }) : t.switchSettingsKept}
              </p>
              <label className="flex items-center gap-2 text-[11px] text-app-muted">
                <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                <span>{t.switchRemember}</span>
              </label>
              <SmallButton variant="primary" onClick={() => onSwitch(target, currentModel.label)}>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {fmt(t.switchResume, { provider: NAME[target] })}
              </SmallButton>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/* ---------- status bar: plan-usage rings and their popover ---------- */

const RING_RADIUS = 8.5;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** The fullest window of a plan (what the ring reads), and how worried it looks. */
function meterOf(state: ProvidersState, provider: Metered) {
  const rejected = state.resetIn[provider] !== null;
  const percent = rejected ? 100 : Math.min(100, Math.max(state.usage[provider], WEEKLY[provider].used));
  const tone = rejected || percent >= 90 ? "text-app-danger" : percent >= 80 ? "text-app-warning" : "text-app-muted group-hover:text-app-fg";
  return { rejected, percent, tone };
}

function UsageRing({ provider, percent, tone }: { provider: Metered; percent: number; tone: string }) {
  return (
    <span className={cn("relative grid h-6 w-7 place-items-center transition-colors", tone)}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 -rotate-90">
        <circle cx="10" cy="10" r={RING_RADIUS} fill="none" strokeWidth="2" className="stroke-app-line/10" />
        {percent > 0 && (
          <circle cx="10" cy="10" r={RING_RADIUS} fill="none" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeDasharray={`${(percent / 100) * RING_LENGTH} ${RING_LENGTH}`} />
        )}
      </svg>
      <ProviderMark provider={provider} className="absolute h-2.5 w-2.5" />
      {/* The figure lives in the popover; here it only reaches tests and screen readers through the button's name. */}
      <span className="sr-only" data-testid={`${provider}-usage`}>
        {Math.round(percent)}%
      </span>
    </span>
  );
}

function barTone(percent: number) {
  return percent >= 90 ? "bg-app-danger" : percent >= 80 ? "bg-app-warning" : "bg-app-primary";
}

function UsageWindow({ t, provider, label, percent, resets }: { t: ProvidersText; provider: Metered; label: string; percent: number; resets: string }) {
  const value = Math.round(percent);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between gap-2 text-[11px]">
        <span className="truncate text-app-muted">{label}</span>
        <span className="shrink-0 font-medium tabular-nums text-app-fg">{value}%</span>
      </div>
      <div role="progressbar" aria-label={`${provider} ${label}`} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-1 overflow-hidden rounded-full bg-app-segment">
        <div className={cn("h-full rounded-full", barTone(value))} style={{ width: `${value}%` }} />
      </div>
      <p className="text-[11px] tabular-nums text-app-muted">{fmt(t.usageResetsIn, { time: resets })}</p>
    </div>
  );
}

function UsageFooter({ state, t }: { state: ProvidersState; t: ProvidersText }) {
  const [open, setOpen] = useState(false);
  const meters = METERED.map((provider) => ({ provider, ...meterOf(state, provider) }));
  const label = meters
    .map((meter) =>
      meter.rejected
        ? fmt(t.usageStatusRejectedLabel, { provider: NAME[meter.provider] })
        : fmt(t.usageStatusLabel, { provider: NAME[meter.provider], percent: Math.round(meter.percent) }),
    )
    .join(" ");
  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        className={cn("group flex h-6 items-center gap-1 rounded hover:bg-app-line/10", focusRing)}
      >
        {meters.map((meter) => (
          <UsageRing key={meter.provider} provider={meter.provider} percent={meter.percent} tone={meter.tone} />
        ))}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label={t.usageTitle}
          className="absolute bottom-full right-0 z-40 mb-1.5 w-[min(320px,calc(100vw-24px))] rounded-xl border border-app-line/10 bg-app-card p-2 shadow-xl shadow-black/40 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150"
        >
          <div className="divide-y divide-app-line/5 px-1.5 py-2">
            {meters.map(({ provider }) => {
              const left = state.resetIn[provider];
              return (
                <article key={provider} aria-label={NAME[provider]} className="px-3 py-4 text-left">
                  <span className="flex items-center gap-2 text-xs font-semibold text-app-fg">
                    <ProviderMark provider={provider} className="h-4 w-4 shrink-0" />
                    {NAME[provider]}
                  </span>
                  <p className="mt-1 text-[11px] text-app-muted">{fmt(t.usageUpdated, { time: t.minuteAgo })}</p>
                  <div className="mt-2.5 space-y-2.5">
                    <UsageWindow t={t} provider={provider} label={t.usageSession} percent={left !== null ? 100 : state.usage[provider]} resets={resetIn(left ?? RESET_MS[provider])} />
                    <UsageWindow t={t} provider={provider} label={t.usageWeekly} percent={WEEKLY[provider].used} resets={WEEKLY[provider].resets} />
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mx-3 flex items-center justify-between gap-2 border-t border-app-line/5 py-2 text-[11px]">
            <span className="text-app-muted">{t.usageSpentToday}</span>
            <span className="tabular-nums text-app-fg">$6.40</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- the run's window (job detail): where a paused run is dealt with ---------- */

/** Short job ids of the sample runs, one per rail. */
const RUN_IDS = ["5d2e9a41", "b07c63f8", "2a91d4c6"];

interface RunWindowProps {
  t: ProvidersText;
  item: ProviderRail;
  runId: string;
  railLabel: string;
  state: ProvidersState;
  reducedMotion: boolean;
  onClose: () => void;
  onStop: () => void;
  onResumeNow: () => void;
  onAutoResume: () => void;
  onToggleSwitch: () => void;
  onSwitch: (to: Provider, model: string) => void;
}

/**
 * The run window the rail's Log chip opens (the app's job detail: one-line header with what ran
 * and its model, the run header with state · time · tabs · activity · actions, the step log,
 * and, docked under it, the pause card of a run held at a usage limit).
 */
function RunWindow({ t, item, runId, railLabel, state, reducedMotion, onClose, onStop, onResumeNow, onAutoResume, onToggleSwitch, onSwitch }: RunWindowProps) {
  const held = item.status === "held";
  const heldOn = held && isMetered(item.runEngine) ? item.runEngine : null;
  const steps = Math.floor(item.progress * 18);
  const developerLines = 1 + Math.min(3, Math.floor(item.progress * 4));
  const log: { key: string; name: string; done: boolean; duration?: string; lines: [string, string][] }[] = [
    { key: "architect", name: t.nodeArchitect, done: true, duration: "1m 12s", lines: [["13:41:07", "Plan written · tasks ready for the developer"]] },
    {
      key: "developer",
      name: t.nodeDeveloper,
      done: false,
      lines: (
        [
          ["13:42:20", "Implementing the plan in the run's worktree"],
          ["13:43:02", "Editing source files"],
          ["13:44:31", "Running the affected tests"],
          ["13:45:10", "Editing source files"],
        ] as [string, string][]
      ).slice(0, developerLines),
    },
  ];
  const lineCount = log.reduce((n, step) => n + step.lines.length, 0);
  return (
    <section
      aria-label={t.runWindow}
      className="absolute inset-x-2 bottom-2 top-8 z-30 flex flex-col overflow-hidden rounded-xl border border-app-line/20 bg-app-bg shadow-glow-elevated sm:inset-x-6 sm:bottom-4 sm:top-12"
    >
      {/* Its own window: the title bar is the one-line header (title · what ran · model). */}
      <div className="flex shrink-0 items-center gap-3 border-b border-app-line/10 bg-app-chrome px-3 py-2">
        <span className="flex shrink-0 items-center gap-2">
          <button type="button" aria-label={t.closeWindow} title={t.closeWindow} onClick={onClose} className={cn("relative h-3 w-3 rounded-full bg-app-traffic-red after:absolute after:-inset-2", focusRing)} />
          <span className="h-3 w-3 rounded-full bg-app-traffic-yellow" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-green" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 text-[11.5px] text-app-muted">
          <h3 className="max-w-full shrink-0 truncate text-[13px] font-semibold text-app-fg">{fmt(t.titleLoop, { id: runId })}</h3>
          <span className="min-w-0 basis-full truncate text-app-fg sm:flex-1 sm:basis-0">
            {t.loopImplement} · #{item.spec} {item.spec !== null ? specTitle(item.spec, t) : ""}
          </span>
          {/* The run's model: how a run in progress says which provider it works with. */}
          <span className="min-w-0 shrink-0 truncate" data-testid="run-model">
            {item.runModel}
          </span>
        </div>
      </div>

      {/* State and time, the tabs, then what the run is doing (or why it waits) and its actions. */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-app-line/10 px-3 py-1">
        <div className="flex shrink-0 items-center gap-2" aria-live="polite">
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
              held ? "border-app-warning/30 text-app-warning" : "border-app-info/30 text-app-info",
            )}
          >
            {held ? <AlertTriangle className="h-3 w-3" aria-hidden="true" /> : <LiveDot tone="info" live={!reducedMotion} small />}
            {held ? t.usageLimit : t.statusRunning}
          </span>
          <span className={cn("inline-flex items-center gap-1.5 text-xs tabular-nums", held ? "text-app-muted" : "font-medium text-app-info")}>
            {!held && <LiveDot tone="info" live={!reducedMotion} small />}
            {elapsed(item.elapsedMs)}
          </span>
        </div>
        {/* The run's two views; the demo keeps to the log. */}
        <div aria-hidden="true" className="flex min-w-0 flex-wrap gap-1 text-xs">
          <span className="rounded-md px-2.5 py-1.5 text-app-muted">{t.tabGraph}</span>
          <span className="rounded-md bg-app-surface px-2.5 py-1.5 text-app-fg">{t.tabDetail}</span>
        </div>
        <span className="flex min-w-0 flex-1 basis-40 items-center gap-1.5 text-xs text-app-muted">
          {!held && <RailTrack running className="w-8 shrink-0" />}
          <span className="truncate">{held ? t.holdReason : fmt(t.phaseActivity, { phase: t.nodeDeveloper, activity: t.activityWorking })}</span>
        </span>
        {!held && steps > 0 && <span className="shrink-0 text-xs tabular-nums text-app-muted">{fmt(t.execSteps, { count: steps })}</span>}
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onStop}
            aria-label={`${railLabel}: ${held ? t.cancelRun : t.stop}`}
            className={cn("inline-flex h-7 items-center rounded-md border border-app-danger/30 px-2 text-xs font-medium text-app-danger transition-colors hover:bg-app-danger/10", focusRing)}
          >
            {held ? t.cancelRun : t.stop}
          </button>
        </div>
      </div>

      {/* Log detail: the steps so far; a held step reads as its hold, not as a failure. */}
      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 text-xs">
        <p className="px-1 text-right text-[11px] tabular-nums text-app-muted">{fmt(t.logLineCount, { filtered: lineCount, total: lineCount })}</p>
        {log.map((step, n) => (
          <div key={step.key} className="mt-2 overflow-hidden rounded-md border border-app-line/10">
            <div className="flex w-full min-w-0 items-center gap-2 border-b border-app-primary/20 bg-app-primary/5 px-3 py-2">
              <ChevronRight className="h-3 w-3 shrink-0 rotate-90 text-app-muted" aria-hidden="true" />
              <span className="w-5 shrink-0 text-right font-mono text-[11px] tabular-nums text-app-muted">{n + 1}</span>
              <Square className="h-3.5 w-3.5 shrink-0 text-app-fg" aria-hidden="true" />
              <span className="truncate text-xs font-semibold leading-none text-app-fg">{step.name}</span>
              {step.done ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-app-success" aria-hidden="true" />
              ) : held ? (
                <span className="flex min-w-0 shrink-0 items-center gap-1.5 text-[11px] text-app-warning">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.usageLimit}</span>
                </span>
              ) : (
                <span className="flex min-w-0 max-w-[40%] shrink-0 items-center gap-1.5">
                  <LiveDot tone="info" live={!reducedMotion} small />
                  <span className="truncate text-[11px] text-app-muted motion-safe:animate-pulse">{t.activityWorking}</span>
                </span>
              )}
              <span className="flex-1" />
              {step.duration && <span className="shrink-0 font-mono text-[11px] tabular-nums text-app-muted">{step.duration}</span>}
              <span className="shrink-0 text-[11px] text-app-muted">{fmt(step.lines.length === 1 ? t.phaseLinesOne : t.phaseLinesOther, { count: step.lines.length })}</span>
            </div>
            <ol className="space-y-0.5 bg-app-line/[0.03] px-3 py-2 font-mono text-[11px] leading-relaxed">
              {step.lines.map(([time, text]) => (
                <li key={time} className="flex gap-2">
                  <span className="shrink-0 tabular-nums text-app-muted">{time}</span>
                  <span className="min-w-0 break-words text-app-soft">{text}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>

      {/* Docked under the log: a run paused at a usage limit says when it resumes and how to continue. */}
      {heldOn && (
        <div className="max-h-[70%] shrink-0 overflow-y-auto px-3 pb-2">
          <LimitPauseCard
            key={heldOn}
            t={t}
            railLabel={railLabel}
            from={heldOn}
            left={state.resetIn[heldOn]}
            autoResume={item.autoResume}
            switchOpen={item.switchOpen}
            targets={switchTargets(state, heldOn)}
            onResumeNow={onResumeNow}
            onAutoResume={onAutoResume}
            onToggleSwitch={onToggleSwitch}
            onSwitch={onSwitch}
          />
        </div>
      )}
    </section>
  );
}

/* ---------- the demo ---------- */

const toolbarButton = "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors";
const demoControl = cn(
  "inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-dashed border-app-line/30 px-2 text-[11px] font-medium text-app-soft transition-colors",
  "hover:border-app-line/50 hover:text-app-fg disabled:cursor-not-allowed disabled:opacity-50",
  focusRing,
);

function SummaryItem({ tone, live = false, hollow = false, children }: { tone: "info" | "warning" | "muted"; live?: boolean; hollow?: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-app-fg">
      {hollow ? <span className="h-1.5 w-1.5 rounded-full border border-app-muted" aria-hidden="true" /> : <LiveDot tone={tone} live={live} small />}
      {children}
    </span>
  );
}

/** What the shared world is told about a rail: its spec, where its run stands and on which provider. */
function worldFact(item: ProviderRail): { spec: number | null; state: Extract<WorldRunState, "running" | "held"> | "idle"; engine: Provider } {
  // A "Resume now" the provider is about to refuse again is still a held run.
  const state = item.status === "running" && item.retryMs > 0 ? "held" : item.status;
  return { spec: item.spec, state, engine: state === "idle" ? item.engine : item.runEngine };
}

export default function ProvidersDemo() {
  const t = useReplicaText(en, loaders);
  const { world, reportRun } = useDemoWorld();
  // The scene starts from the world as it is when it mounts (a restart remounts it).
  const [initial] = useState(() => hydrate(world));
  const script = useMemo(() => scriptFor(initial), [initial]);
  const { ref, state, act, dispatch, mode, reducedMotion } = useScriptedDemo(reducer, initial, script);
  // Nothing moves until the demo is on screen (autoplay) or the visitor touches it.
  useInterval(() => dispatch({ type: "tick", ms: TICK_MS }), TICK_MS, mode !== "idle");

  // Tell the world what happens to the runs: the visitor's launches, pauses at a
  // limit, resumes, provider switches and stops. The autoplay's own story stays
  // here, unless it moves a run the visitor already owns.
  const told = useRef(initial.rails);
  useEffect(() => {
    const before = told.current;
    told.current = state.rails;
    if (before === state.rails) return;
    state.rails.forEach((item, at) => {
      const now = worldFact(item);
      const was = before[at] ? worldFact(before[at]) : null;
      // A finished run: its spec left the rail and waits for review.
      const done = item.delivered;
      if (done && done !== before[at]?.delivered && (mode === "manual" || world.runs[done.spec])) {
        reportRun(done.spec, { state: "review", rail: at + 1, provider: WORLD_NAME[done.engine] });
      }
      if (now.spec === null || (was && was.spec === now.spec && was.state === now.state && was.engine === now.engine)) return;
      if (mode !== "manual" && !world.runs[now.spec]) return;
      if (now.state === "idle") {
        if (was && was.spec === now.spec && was.state !== "idle") reportRun(now.spec, { state: "stopped", rail: at + 1, provider: WORLD_NAME[was.engine] });
        return;
      }
      reportRun(now.spec, { state: now.state, rail: at + 1, provider: WORLD_NAME[now.engine] });
    });
  }, [state.rails, mode, world.runs, reportRun]);

  const claudeLimited = limited(state, "claude");
  const running = state.rails.filter((item) => item.status === "running").length;
  const blocked = state.rails.filter((item) => item.status === "held").length;
  const ready = state.rails.filter(isReady).length;
  const waiting = METERED.filter((provider) => state.resetIn[provider] !== null);
  const openRail = state.openRun !== null ? state.rails[state.openRun] : undefined;
  const toast = state.toast;

  return (
    <div ref={ref} role="region" aria-label={t.regionLabel} className="relative">
      <AppWindow view="board">
        <div className="relative flex flex-col md:h-[524px] short:h-[var(--stage-h)]">
          {/* Rails toolbar: title, Add rail, Launch all; then the live run summary. */}
          <div className="shrink-0 border-b border-app-line/10">
            <div className="flex h-12 min-w-0 items-center gap-2 px-4">
              <Layers className="h-4 w-4 shrink-0 text-app-muted" aria-hidden="true" />
              <h3 className="whitespace-nowrap text-sm font-semibold text-app-fg">{t.railsTitle}</h3>
              <span className="min-w-0 flex-1" aria-hidden="true" />
              <span aria-hidden="true" className={cn(toolbarButton, "border border-app-line/15 bg-app-line/5 text-app-fg")}>
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.addRail}</span>
              </span>
              <button
                type="button"
                disabled={ready === 0}
                title={ready > 0 ? t.launchAllTitle : t.launchAllNoneReady}
                onClick={() => act({ type: "launchAll" })}
                className={cn(
                  toolbarButton,
                  focusRing,
                  ready > 0 ? "bg-app-primary px-3 font-semibold text-app-bg hover:bg-app-primary/90" : "cursor-not-allowed border border-app-line/15 text-app-muted",
                )}
              >
                <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                {t.launchAll}
                {ready > 0 && (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-app-bg/25 px-1 text-xs font-semibold leading-none tabular-nums">
                    {ready}
                  </span>
                )}
              </button>
            </div>
            <div className="flex min-h-10 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-1">
              <div role="status" aria-live="polite" className="flex min-w-0 items-center gap-3 overflow-hidden text-xs tabular-nums text-app-muted">
                {running > 0 && (
                  <SummaryItem tone="info" live={!reducedMotion}>
                    {count(t, "summaryRunning", running)}
                  </SummaryItem>
                )}
                {blocked > 0 && <SummaryItem tone="warning">{count(t, "summaryBlocked", blocked)}</SummaryItem>}
                {ready > 0 && (
                  <SummaryItem tone="muted" hollow>
                    {count(t, "summaryReady", ready)}
                  </SummaryItem>
                )}
                <span className="whitespace-nowrap">{count(t, "summaryTotal", state.rails.length)}</span>
              </div>
              {/* Not part of the app: the demo's own controls. */}
              <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
                <span className="text-[10px] font-medium uppercase tracking-wide text-app-muted" aria-hidden="true">
                  {t.demoLabel}
                </span>
                {waiting.map((provider) => (
                  <button
                    key={provider}
                    type="button"
                    disabled={(state.resetIn[provider] ?? 0) <= SKIP_TO_MS}
                    onClick={() => act({ type: "skipAhead", provider })}
                    aria-label={fmt(t.demoSkipAria, { provider: NAME[provider] })}
                    className={demoControl}
                  >
                    <FastForward className="h-3 w-3" aria-hidden="true" /> {fmt(t.demoSkip, { provider: NAME[provider] })}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={state.heavy}
                  disabled={claudeLimited}
                  onClick={() => act({ type: "heavy" })}
                  className={cn(demoControl, state.heavy && "border-app-warning/50 text-app-warning hover:border-app-warning/60 hover:text-app-warning")}
                >
                  <Flame className="h-3 w-3" aria-hidden="true" />
                  {state.heavy ? t.demoBurning : t.demoHeavy}
                </button>
              </div>
            </div>
          </div>

          {/* rails */}
          <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-3 sm:px-4">
            {state.rails.map((item, i) => {
              const label = fmt(t.rail, { index: i + 1 });
              const { status } = item;
              const held = status === "held";
              const active = status !== "idle";
              const steps = Math.floor(item.progress * 18);
              const lines = Math.floor(item.progress * 900);
              return (
                <div key={i} role="group" aria-label={label} className="flex flex-col rounded-xl border border-app-line/[0.04] bg-app-card transition-colors hover:border-app-line/[0.06]">
                  <div className="flex flex-col rounded-t-xl border-b border-app-line/[0.03] bg-app-segment/20">
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <GripVertical className="-ml-1 h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
                        {status === "idle" ? (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-app-muted" aria-hidden="true" />
                        ) : (
                          <LiveDot tone={held ? "warning" : "info"} live={status === "running" && !reducedMotion} small />
                        )}
                        <span className="shrink-0 text-xs font-medium text-app-fg">{label}</span>
                        {item.spec !== null && (
                          <span className="rounded-full bg-app-segment/30 px-1.5 py-0.5 text-[11px] leading-none tabular-nums text-app-muted" aria-hidden="true">
                            1
                          </span>
                        )}
                        {/* The lamp's name; a held run names its hold in its run card below. */}
                        <span className="sr-only" aria-live="polite">
                          {status === "running" ? t.statusRunning : status === "idle" ? t.statusIdle : ""}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {active && (
                          <button
                            type="button"
                            onClick={() => act({ type: "openRun", rail: i })}
                            aria-label={`${label}: ${t.viewJobLog}`}
                            title={t.viewJobLog}
                            className={cn(
                              "inline-flex h-6 items-center gap-1 rounded-md border border-app-info/20 bg-app-info/5 px-2 text-[11px] font-semibold text-app-info transition-colors duration-150 hover:border-app-info/50 hover:bg-app-info/15",
                              focusRing,
                            )}
                          >
                            <ScrollText className="h-3 w-3" aria-hidden="true" /> {t.log}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={item.spec === null}
                          onClick={() => act({ type: "toggle", rail: i })}
                          aria-label={fmt(active ? t.stopRail : t.playRail, { rail: label })}
                          title={active ? t.stop : t.play}
                          className={cn(
                            "inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
                            active ? "text-app-danger hover:bg-app-danger/10" : item.spec === null ? "text-app-muted" : "text-app-success hover:bg-app-success/10",
                            focusRing,
                          )}
                        >
                          {active ? <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> : <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
                        </button>
                      </div>
                    </div>

                    {/* Live execution: the travelling rail, then elapsed · steps · lines. A held run is
                        still the rail's run: the app keeps its pill travelling (still under reduced motion).
                        As in the app, the full-width track runs past the right inset and the card clips it. */}
                    {active && (
                      <div className="overflow-hidden">
                        <RailTrack running className="mx-3 mb-1" />
                      </div>
                    )}
                    {active && (
                      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 px-3 pb-1 text-[11px] leading-4 tabular-nums text-app-muted">
                        <span>{elapsed(item.elapsedMs)}</span>
                        {held && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{t.execHeld}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{fmt(t.execSteps, { count: steps })}</span>
                        <span aria-hidden="true">·</span>
                        <span>{fmt(t.execLines, { count: lines })}</span>
                      </div>
                    )}

                    {/* The held run's card on its rail: "Implementation", its hold and the way to its window. */}
                    {held && (
                      <section aria-label={t.implementation} className="space-y-3 border-t border-app-line/10 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-medium text-app-fg">{t.implementation}</h4>
                          <span aria-hidden="true" className="inline-flex h-7 items-center rounded-md px-2 text-xs font-medium text-app-fg">
                            {t.refresh}
                          </span>
                        </div>
                        <div className="space-y-2 rounded-[10px] border border-app-line/10 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium leading-4 text-app-fg" aria-live="polite">
                              <LiveDot tone="warning" live={false} small />
                              {t.usageLimit}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => act({ type: "openRun", rail: i })}
                              className={cn("inline-flex items-center rounded-md border border-app-line/10 px-3 py-1 text-xs text-app-fg hover:bg-app-segment", focusRing)}
                            >
                              {t.viewJobLog}
                            </button>
                          </div>
                        </div>
                      </section>
                    )}

                    {/* Config strip: AI provider and loop, on an idle rail only (a running rail has none). */}
                    {status === "idle" && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-app-line/[0.02] bg-app-bg/20 px-3 py-1.5">
                        <RailSelector icon={Cpu}>
                          <MiniSelect
                            label={fmt(t.railEngine, { rail: label })}
                            listLabel={fmt(t.railEngine, { rail: label })}
                            title={t.engineTitle}
                            value={item.engine}
                            options={PROVIDERS.map((id) => ({ value: id, label: selectName(id, t) }))}
                            onChange={(engine) => act({ type: "setEngine", rail: i, engine })}
                            openUp={i === state.rails.length - 1}
                          />
                        </RailSelector>
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <RailSelector icon={Workflow} hint>
                            <MiniSelect
                              label={fmt(t.railLoop, { rail: label })}
                              listLabel={t.loop}
                              title={t.loopTitle}
                              value="factory:implement"
                              options={[{ value: "factory:implement", label: t.loopImplement }]}
                              onChange={() => {}}
                              group={t.loopBuiltIn}
                              openUp={i === state.rails.length - 1}
                            />
                          </RailSelector>
                          <p className="max-w-[200px] truncate text-[11px] text-app-muted" title={t.loopImplementDescription}>
                            {t.loopImplementDescription}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* The rail's spec */}
                  <div className="min-h-[56px] space-y-1.5 px-3 py-2">
                    {item.spec === null ? (
                      <p className="flex h-10 select-none items-center justify-center rounded-[10px] border-y border-app-line/10 text-xs text-app-muted">{t.railEmpty}</p>
                    ) : (
                      <div className="flex min-w-0 items-center gap-2 rounded-[10px] border border-app-line/[0.04] px-3 py-2.5">
                        <span className="shrink-0 font-mono text-[11px] leading-4 text-app-fg">#{item.spec}</span>
                        <span className="min-w-0 flex-1 truncate text-sm text-app-fg">{specTitle(item.spec, t)}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {openRail && state.openRun !== null && (
            <RunWindow
              t={t}
              item={openRail}
              runId={RUN_IDS[state.openRun % RUN_IDS.length]}
              railLabel={fmt(t.rail, { index: state.openRun + 1 })}
              state={state}
              reducedMotion={reducedMotion}
              onClose={() => act({ type: "closeRun" })}
              onStop={() => act({ type: "toggle", rail: state.openRun as number })}
              onResumeNow={() => act({ type: "resumeNow", rail: state.openRun as number })}
              onAutoResume={() => act({ type: "autoResume", rail: state.openRun as number })}
              onToggleSwitch={() => act({ type: "openSwitch", rail: state.openRun as number })}
              onSwitch={(to, model) => act({ type: "continueOn", rail: state.openRun as number, to, model })}
            />
          )}

          {/* The app's toast for a usage level (80 %, 90 %, then the refusal): title, description, "View", close.
              It sits over everything and leaves on its own. */}
          {toast && (
            <div
              key={`${toast.provider}-${toast.level}`}
              role="status"
              className={cn(
                "absolute bottom-11 right-3 z-40 flex w-[356px] max-w-[calc(100%-1.5rem)] items-start gap-2 rounded-lg border border-app-line/[0.03] bg-app-card p-3 pr-8 text-xs text-app-fg shadow-lg shadow-black/40 ring-1 ring-app-primary/[0.08]",
                "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300",
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-sm font-medium">
                  {toast.level === "rejected"
                    ? fmt(t.toastRejectedTitle, { provider: NAME[toast.provider] })
                    : fmt(t.toastWarningTitle, { provider: NAME[toast.provider], percent: toast.level })}
                </p>
                <p className="mt-0.5 min-w-0 text-[11px] leading-4 text-app-muted">
                  {toast.level === "rejected"
                    ? fmt(t.toastRejectedBody, { provider: NAME[toast.provider], time: RESET_AT[toast.provider] })
                    : fmt(t.toastWarningBody, { provider: NAME[toast.provider], percent: toast.level, window: t.windowFiveHour })}
                </p>
              </div>
              {/* In the app "View" opens the inbox; here it only puts the toast away. */}
              <button
                type="button"
                onClick={() => act({ type: "dismissToast" })}
                className={cn(
                  "shrink-0 self-start rounded-md border border-app-primary/20 bg-app-primary/15 px-2.5 py-[3px] text-[11px] font-medium text-app-primary hover:bg-app-primary/25",
                  focusRing,
                )}
              >
                {t.toastView}
              </button>
              <button
                type="button"
                onClick={() => act({ type: "dismissToast" })}
                aria-label={t.close}
                className={cn("absolute right-1.5 top-1.5 rounded-md p-0.5 text-app-muted hover:text-app-fg", focusRing)}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Status bar: quiet while healthy. Docked at the right edge: the plan-usage rings,
              app resources (with its process count) and the terminal panel toggle. */}
          <div className="flex h-9 shrink-0 items-center justify-end gap-1 pl-4 pr-2 text-[11px] text-app-muted">
            <UsageFooter state={state} t={t} />
            <span className="relative flex h-6 w-7 shrink-0 items-center justify-center rounded" aria-hidden="true">
              <Activity className="h-4 w-4 shrink-0" />
              <span className="absolute -right-0.5 -top-0.5 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-app-segment px-1 text-[11px] leading-none tabular-nums text-app-fg">
                {running + blocked}
              </span>
            </span>
            <span className="inline-flex h-6 w-7 items-center justify-center rounded" aria-hidden="true">
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="12" height="12" rx="1.5" />
                <path d="M2 10 H14" />
                <path d="M6.5 12.75 L8 11.25 L9.5 12.75" />
              </svg>
            </span>
          </div>
        </div>
      </AppWindow>
    </div>
  );
}
