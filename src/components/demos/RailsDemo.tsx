import { useCallback, useEffect, useLayoutEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowRightCircle,
  CheckCircle2,
  ChevronDown,
  Circle,
  CircleSlash,
  Clock3,
  DollarSign,
  ExternalLink,
  Eye,
  FileText,
  GitBranch,
  GitPullRequest,
  GripVertical,
  Info,
  Layers,
  MessageSquare,
  MoreHorizontal,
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
  type LucideIcon,
} from "lucide-react";
import { AppWindow, LiveDot, RailTrack } from "@/components/demos/AppFrame";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Board mode replica (desktop DashboardPage: SpecsBoard | RailsBoard). Specs
 * move onto rails by drag and drop or through the card's "Move to rail"
 * popover; a rail stacks several specs and a drop on a running rail queues.
 * "Launch all" asks first (LaunchAllDialog). A launched rail shows the travelling RailTrack and its live
 * counters; when the run ends the rail goes back to idle, its spec returns to
 * Specs as "On review" and the rail carries the delivery strip
 * (Ready for review -> Draft PR -> PR ready -> merged into Done).
 */

type Priority = "high" | "medium" | "low";

interface Spec {
  id: number;
  title: string;
  priority: Priority;
}

const SPECS: Spec[] = [
  { id: 142, title: "Google sign-in + system theme", priority: "high" },
  { id: 143, title: "Stream job events over WebSocket", priority: "high" },
  { id: 144, title: "Cost breakdown by command", priority: "medium" },
  { id: 145, title: "Drag-and-drop ticket order", priority: "medium" },
  { id: 146, title: "Export job reports", priority: "low" },
  { id: 147, title: "CI pipeline with GitHub Actions", priority: "high" },
];
const SPEC_BY_ID = new Map(SPECS.map((spec) => [spec.id, spec]));

/** The rail's Loop picker: Implement is the only built-in; the rest are the project's own published loops. */
const LOOPS = [
  { name: "Implement", custom: false, description: "Plans, builds and reviews each spec, then prepares the delivery." },
  { name: "Implement + E2E tests", custom: true, description: "Implements the spec, then writes and runs end-to-end tests." },
  { name: "Bugfix with repro", custom: true, description: "Reproduces the bug first, then fixes it and adds a regression test." },
] as const;
type Loop = (typeof LOOPS)[number]["name"];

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
  /** 0..1 while running. */
  progress: number;
  loop: Loop;
  delivery: Delivery | null;
}

interface RailsState {
  rails: Rail[];
  done: number[];
  nextPr: number;
  rocketPressed: boolean;
  /** The "Launch all rails" confirmation is open. */
  confirmingLaunchAll: boolean;
  toast: { id: number; text: string; description?: string; error?: boolean } | null;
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

const EMPTY_RAIL: Rail = { specs: [], runSpecs: [], status: "idle", progress: 0, loop: "Implement", delivery: null };

const INITIAL: RailsState = {
  rails: [EMPTY_RAIL, EMPTY_RAIL, EMPTY_RAIL],
  done: [],
  nextPr: 214,
  rocketPressed: false,
  confirmingLaunchAll: false,
  toast: null,
};

const SCRIPT: DemoStep<RailsAction>[] = [
  { at: 800, action: { type: "assign", spec: 142, rail: 0 } },
  { at: 1500, action: { type: "assign", spec: 143, rail: 1 } },
  { at: 2200, action: { type: "assign", spec: 144, rail: 2 } },
  { at: 3400, action: { type: "pressRocket" } },
  { at: 3750, action: { type: "openLaunchAll" } },
  { at: 5200, action: { type: "launchAll" } },
];

/** A rail with a delivery waiting for a decision does not launch new work. */
const canLaunch = (rail: Rail) => rail.specs.length > 0 && rail.status === "idle" && rail.delivery === null;
const withinCap = (rail: Rail) => rail.specs.length <= MAX_SPECS_PER_LAUNCH;
const onReview = (rails: Rail[], spec: number) => rails.some((rail) => rail.delivery?.stage !== "stopped" && rail.delivery?.specs.includes(spec));
const inRun = (rails: Rail[], spec: number) => rails.some((rail) => rail.runSpecs.includes(spec));

function launched(rail: Rail): Rail {
  return { ...rail, status: "running", progress: 0, runSpecs: rail.specs };
}

function withToast(state: RailsState, text: string, extra: { description?: string; error?: boolean } = {}): RailsState {
  return { ...state, toast: { id: (state.toast?.id ?? 0) + 1, text, ...extra } };
}

function mapRail(state: RailsState, index: number, update: (rail: Rail) => Rail): RailsState {
  return { ...state, rails: state.rails.map((rail, i) => (i === index ? update(rail) : rail)) };
}

const capMessage = (count: number) =>
  `This rail has ${count} specs — a launch takes at most ${MAX_SPECS_PER_LAUNCH} per rail. Split them across rails.`;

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
      const label = `Rail ${action.rail + 1}`;
      return target.status === "running"
        ? withToast({ ...state, rails }, `Queued on ${label}`, { description: "Rail is currently running" })
        : withToast({ ...state, rails }, `Moved to ${label}`);
    }
    case "unassign": {
      const target = state.rails[action.rail];
      if (!target || !target.specs.includes(action.spec)) return state;
      if (target.status === "running") return withToast(state, `Rail ${action.rail + 1} is running — stop it before removing`, { error: true });
      return withToast(
        mapRail(state, action.rail, (rail) => ({ ...rail, specs: rail.specs.filter((id) => id !== action.spec) })),
        `Removed from Rail ${action.rail + 1}`,
      );
    }
    case "setLoop":
      return mapRail(state, action.rail, (rail) => ({ ...rail, loop: action.loop }));
    case "launch": {
      const target = state.rails[action.rail];
      if (!target || !canLaunch(target)) return state;
      if (!withinCap(target)) return withToast(state, capMessage(target.specs.length), { error: true });
      return withToast(mapRail(state, action.rail, launched), `Rail ${action.rail + 1} launched`, {
        description: `${target.loop} with ${target.specs.length} ${target.specs.length === 1 ? "spec" : "specs"}`,
      });
    }
    case "openLaunchAll":
      return state.rails.some(canLaunch) ? { ...state, rocketPressed: false, confirmingLaunchAll: true } : { ...state, rocketPressed: false };
    case "cancelLaunchAll":
      return { ...state, confirmingLaunchAll: false };
    case "launchAll": {
      const starts = (rail: Rail) => canLaunch(rail) && withinCap(rail);
      const count = state.rails.filter(starts).length;
      const next = { ...state, rocketPressed: false, confirmingLaunchAll: false, rails: state.rails.map((rail) => (starts(rail) ? launched(rail) : rail)) };
      return count > 0
        ? withToast(next, `${count} ${count === 1 ? "rail" : "rails"} launched in parallel`)
        : withToast(next, "No rails could be launched", { error: true });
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
          progress: 0,
          delivery,
        })),
        `Rail ${action.rail + 1} stopped`,
      );
    }
    case "createPr": {
      const delivery = state.rails[action.rail]?.delivery;
      if (!delivery || delivery.stage !== "on_review") return state;
      return {
        ...mapRail(state, action.rail, (rail) => ({ ...rail, delivery: { ...delivery, stage: "pr_draft", pr: state.nextPr } })),
        nextPr: state.nextPr + 1,
      };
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
        "PR merged — specs moved to Done",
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
      const rails = state.rails.map((rail, i): Rail => {
        if (rail.status !== "running") return rail;
        changed = true;
        const progress = rail.progress + action.ms / RAIL_DURATION_MS[i % RAIL_DURATION_MS.length];
        if (progress < 1) return { ...rail, progress };
        // Run finished: the rail is idle again, its specs go back to Specs on review; queued specs stay.
        return {
          ...rail,
          specs: rail.specs.filter((id) => !rail.runSpecs.includes(id)),
          runSpecs: [],
          status: "idle",
          progress: 0,
          delivery: { specs: rail.runSpecs, stage: "on_review", pr: null, progress: 1 },
        };
      });
      return changed ? { ...state, rails } : state;
    }
    case "interact":
      return state;
  }
}

/** Live counters of a running rail (desktop RailExecutionInfo): elapsed, steps, log lines. */
function execInfo(progress: number) {
  const secs = Math.round(progress * 444);
  const elapsed = secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m ${secs % 60}s`;
  return `${elapsed} · ${1 + Math.floor(progress * 17)} steps · ${Math.floor(progress * 642)} lines`;
}

/* ---------- small presentational pieces ---------- */

const PRIORITY_ICON: Record<Priority, LucideIcon> = { high: SignalHigh, medium: SignalMedium, low: SignalLow };

/** Spec priority as quiet text with a signal-bars icon (desktop PriorityBadge). */
function PriorityBadge({ priority }: { priority: Priority }) {
  const Icon = PRIORITY_ICON[priority];
  return (
    <span className={cn("inline-flex h-5 shrink-0 items-center gap-1 text-[11px]", priority === "high" ? "text-app-danger" : "text-app-muted")}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {priority}
    </span>
  );
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70";

/** Neutral toolbar control (desktop `toolbarButtonClass`), shown here as a static affordance. */
const toolbarButton =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md border border-app-line/15 bg-app-line/5 text-xs font-medium text-app-fg";

/** Run-state lamp of a rail: hollow while idle (waiting for its next launch), the pulsing info dot while running. */
function RailLamp({ status, live }: { status: RailStatus; live: boolean }) {
  return (
    <span className="inline-flex shrink-0 items-center">
      {status === "running" ? (
        <LiveDot tone="info" live={live} small />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full border border-app-muted" aria-hidden="true" />
      )}
      <span className="sr-only">{status === "running" ? "Running" : "Idle"}</span>
    </span>
  );
}

const pillBase = "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium";
const stripPrimary =
  "inline-flex items-center gap-1 rounded-md bg-app-primary px-2 py-0.5 text-xs font-medium text-app-bg transition-colors hover:bg-app-primary/90";
const stripOutline =
  "inline-flex items-center gap-1 rounded-md border border-app-line/15 px-2 py-0.5 text-xs font-medium text-app-muted transition-colors hover:border-app-primary/40 hover:bg-app-primary/10";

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
function FlyingCard({ flight, onDone }: { flight: Flight; onDone: (key: number) => void }) {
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
      className="pointer-events-none absolute z-40 origin-top-left rounded-xl border border-app-primary/50 bg-app-card p-3 shadow-glow-elevated"
      style={{ left: flight.from.x, top: flight.from.y, width: flight.from.w, height: flight.from.h }}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] tabular-nums text-app-muted">#{spec.id}</span>
        <PriorityBadge priority={spec.priority} />
      </div>
      <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug text-app-fg">{spec.title}</p>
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
}

/** Desktop MoveToRailPopover: a titled list of rails, each with its state mark (a running rail queues the spec). */
function MoveMenu({ spec, rails, openUp, onPick, onClose }: MoveMenuProps) {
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
      aria-label={`Move #${spec.id} to a rail`}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute left-2 z-30 w-56 max-w-[calc(100%-1rem)] rounded-xl border border-app-line/15 bg-app-surface p-1 shadow-xl shadow-black/40",
        "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-150",
        openUp ? "bottom-10" : "top-[calc(100%+4px)]",
      )}
    >
      {!openUp && <span className="absolute -top-[5px] left-24 h-2 w-2 rotate-45 border-l border-t border-app-line/15 bg-app-surface" aria-hidden="true" />}
      <div className="px-2 py-1.5 text-xs font-medium text-app-muted" aria-hidden="true">
        Move to rail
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
            "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-app-fg transition-colors",
            "hover:bg-app-info/10 hover:text-app-info focus-visible:bg-app-info/10 focus-visible:text-app-info focus-visible:outline-none",
          )}
        >
          {rail.status === "running" ? (
            <Play className="h-3 w-3 shrink-0 text-app-success motion-safe:animate-pulse" aria-hidden="true" />
          ) : (
            <Circle className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
          )}
          <span className="flex-1 truncate">Rail {i + 1}</span>
          <ArrowRightCircle className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

/* ---------- delivery strip ---------- */

const STAGE_PILL: Record<DeliveryStage, { label: string; icon: LucideIcon; tone: string }> = {
  on_review: { label: "Ready for review", icon: GitBranch, tone: "border-app-review/30 text-app-review" },
  pr_draft: { label: "Draft PR", icon: GitPullRequest, tone: "border-app-review/30 text-app-review" },
  pr_ready: { label: "PR ready", icon: GitPullRequest, tone: "border-app-review/30 text-app-review" },
  stopped: { label: "Stopped", icon: CircleSlash, tone: "border-app-line/15 text-app-muted" },
};

/** Desktop RailPrDecisionStrip: the state pill ("#142 · Ready for review") and that state's actions. */
function DeliveryStrip({ delivery, act }: { delivery: Delivery; act: (type: "createPr" | "publish" | "verify" | "continue" | "discard") => void }) {
  const pill = STAGE_PILL[delivery.stage];
  const Icon = pill.icon;
  const more = (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-app-line/15 text-app-muted" aria-hidden="true">
      <MoreHorizontal className="h-3 w-3" />
    </span>
  );
  const link = delivery.pr !== null && (
    <span className="inline-flex items-center gap-1 rounded-md border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 font-mono text-[11px] text-app-info">
      #{delivery.pr}
      <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-1.5 px-3 pb-1.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1">
      <span className={cn(pillBase, pill.tone)}>
        <Icon className="h-3 w-3" aria-hidden="true" />
        <span className="tabular-nums">{delivery.specs.map((id) => `#${id}`).join(", ")}</span>
        <span aria-hidden="true">·</span>
        {pill.label}
      </span>
      {delivery.stage === "on_review" && (
        <>
          <span className="inline-flex items-center gap-1 rounded-md border border-app-primary/40 bg-app-primary/10 px-2 py-0.5 text-[11px] font-medium text-app-primary" aria-hidden="true">
            <Eye className="h-3 w-3" /> Review
          </span>
          <button type="button" onClick={() => act("createPr")} className={cn(stripOutline, focusRing)}>
            <GitPullRequest className="h-3 w-3" aria-hidden="true" /> Create PR
          </button>
          {more}
        </>
      )}
      {delivery.stage === "pr_draft" && (
        <>
          {link}
          <button type="button" onClick={() => act("publish")} className={cn(stripPrimary, focusRing)}>
            Publish
          </button>
          {more}
        </>
      )}
      {delivery.stage === "pr_ready" && (
        <>
          {link}
          <button type="button" onClick={() => act("verify")} className={cn(stripPrimary, focusRing)}>
            Verify PR
          </button>
          {more}
        </>
      )}
      {delivery.stage === "stopped" && (
        <>
          <button type="button" onClick={() => act("continue")} className={cn(stripPrimary, focusRing)}>
            <Play className="h-3 w-3" aria-hidden="true" /> Continue
          </button>
          <button
            type="button"
            onClick={() => act("discard")}
            className={cn("rounded-md px-2 py-0.5 text-xs text-app-muted transition-colors hover:bg-app-danger/10 hover:text-app-danger", focusRing)}
          >
            Discard
          </button>
          <p className="basis-full text-[11px] leading-4 text-app-muted">
            You stopped this run before it delivered. Continue picks it up where it stopped, or discard this card.
          </p>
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
}

/** Desktop LaunchAllDialog: what a parallel launch means, then "Launch N rails". */
function LaunchAllDialog({ railCount, specCount, focus, onConfirm, onCancel }: LaunchAllDialogProps) {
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
      className="absolute inset-0 z-40 flex items-center justify-center rounded-[14px] bg-app-bg/70 p-4 motion-safe:animate-in motion-safe:fade-in"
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
        className="w-full max-w-[400px] rounded-xl border border-app-line/15 bg-app-card text-app-fg shadow-xl shadow-black/40 motion-safe:animate-in motion-safe:zoom-in-95"
      >
        <div className="flex items-start gap-3 px-5 pt-5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-app-line/15 bg-app-line/5 text-app-fg" aria-hidden="true">
            <Rocket className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h4 id="rails-demo-launch-all-title" className="text-sm font-semibold">
              Launch all rails
            </h4>
            <p id="rails-demo-launch-all-count" className="mt-0.5 text-xs tabular-nums text-app-muted">
              {`${railCount} ${railCount === 1 ? "rail" : "rails"} · ${specCount} ${specCount === 1 ? "spec" : "specs"}`}
            </p>
          </div>
        </div>
        <ul className="space-y-2.5 px-5 py-4 text-xs text-app-muted">
          <li className={point}>
            <GitBranch className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-info" aria-hidden="true" />
            <span>
              <span className={strong}>Parallel &amp; isolated.</span> Each rail runs in its own git worktree — concurrent launches never collide.
            </span>
          </li>
          <li className={point}>
            <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-violet" aria-hidden="true" />
            <span>
              <span className={strong}>{`${railCount} AI ${railCount === 1 ? "pipeline" : "pipelines"}.`}</span> One launch per rail, each with its configured
              mode, engine and profile.
            </span>
          </li>
          <li className={point}>
            <DollarSign className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-warning" aria-hidden="true" />
            <span>
              <span className={strong}>Multiplied cost.</span> Every rail spawns its own AI run — spend scales with the number of rails.
            </span>
          </li>
        </ul>
        <div className="flex items-center justify-end gap-2 border-t border-app-line/10 px-5 py-3">
          <button
            ref={cancel}
            type="button"
            onClick={onCancel}
            className={cn("h-8 rounded-md px-3 text-xs font-medium text-app-muted transition-colors hover:bg-app-line/10 hover:text-app-fg", focusRing)}
          >
            Cancel
          </button>
          <button
            ref={confirm}
            type="button"
            onClick={onConfirm}
            className={cn(
              "inline-flex h-8 items-center gap-2 rounded-md bg-app-primary px-3 text-xs font-semibold text-app-bg transition-colors hover:bg-app-primary/90",
              focusRing,
            )}
          >
            {`Launch ${railCount} ${railCount === 1 ? "rail" : "rails"}`}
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
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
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
  const prevRailSpecs = useRef<number[][]>(INITIAL.rails.map((rail) => rail.specs));
  const launchAllButton = useRef<HTMLButtonElement>(null);
  const noFlight = useRef(new Set<number>());
  const flightKey = useRef(0);

  const anyRunning = state.rails.some((rail) => rail.status === "running");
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
            x: gridRect.left - rootRect.left + from.x - grid.scrollLeft,
            y: gridRect.top - rootRect.top + from.y - grid.scrollTop,
            w: from.w,
            h: from.h,
          },
          to: { x: to.left - rootRect.left, y: to.top - rootRect.top, w: to.width, h: to.height },
        });
      }),
    );
    noFlight.current.clear();

    const next = new Map<number, Box>();
    cardEls.current.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      const box = { x: r.left - gridRect.left + grid.scrollLeft, y: r.top - gridRect.top + grid.scrollTop, w: r.width, h: r.height };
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

  const running = state.rails.filter((rail) => rail.status === "running").length;
  // "Ready" is what Launch all would start right now.
  const ready = state.rails.filter(canLaunch).length;
  const launchable = ready > 0;
  const launchAllTitle = launchable
    ? "Launch every ready rail in parallel — each run is isolated in its own git worktree"
    : "No rail is ready. Drag a spec onto a rail, or press M on a focused card.";
  const toast = state.toast && state.toast.id !== hiddenToast ? state.toast : null;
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
    <div ref={ref} role="region" aria-label="Interactive Specrails board: move specs onto rails and launch them" className="relative">
      <AppWindow view="board">
        <div className="flex flex-col md:h-[524px] md:flex-row">
          {/* ---------------- Specs ---------------- */}
          <section aria-label="Specs" className="flex min-h-0 min-w-0 flex-1 flex-col">
            <header className="shrink-0 border-b border-app-line/10">
              <div className="flex h-12 items-center gap-2 px-3 sm:px-4">
                <FileText className="h-4 w-4 shrink-0 text-app-muted" aria-hidden="true" />
                <h3 className="whitespace-nowrap text-sm font-semibold text-app-fg">Specs</h3>
                <span
                  className="relative hidden h-8 min-w-0 max-w-[320px] flex-1 items-center rounded-md border border-app-line/15 bg-app-line/5 pl-8 pr-7 text-xs text-app-muted sm:flex md:hidden"
                  aria-hidden="true"
                >
                  <Search className="absolute left-2.5 h-3.5 w-3.5" />
                  <span className="truncate">Search specs</span>
                  <kbd className="absolute right-2 rounded border border-app-line/15 px-1 font-mono text-xs leading-4">/</kbd>
                </span>
                <span className="min-w-0 flex-1" aria-hidden="true" />
                <span className={cn(toolbarButton, "px-2")} aria-hidden="true">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </span>
                <span className={cn(toolbarButton, "hidden w-8 sm:inline-flex md:hidden")} aria-hidden="true">
                  <ArrowDownUp className="h-3.5 w-3.5" />
                </span>
                <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-app-primary px-3 text-xs font-semibold text-app-bg" aria-hidden="true">
                  <Plus className="h-3.5 w-3.5" /> New spec
                </span>
              </div>
              <div className="flex h-10 items-center px-3 sm:px-4">
                <div className="inline-flex max-w-full items-center gap-0.5 rounded-lg border border-app-line/15 bg-app-line/5 p-0.5 text-xs font-medium" aria-label="Filter by status">
                  <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-app-segment px-2.5 text-app-fg shadow-sm ring-1 ring-app-line/15">
                    Active <span className="font-normal tabular-nums text-app-muted">{SPECS.length - state.done.length}</span>
                  </span>
                  <span className="inline-flex h-7 items-center gap-1.5 px-2.5 text-app-muted">
                    All <span className="font-normal tabular-nums">{BASE_ALL}</span>
                  </span>
                  <span className="mx-0.5 h-4 w-px shrink-0 bg-app-line/15" aria-hidden="true" />
                  <span className="inline-flex h-7 items-center gap-1.5 px-2.5 text-app-muted">
                    <CheckCircle2 className="h-3 w-3 text-app-success" aria-hidden="true" />
                    Done
                    <span
                      key={state.done.length}
                      aria-live="polite"
                      className={cn(
                        "inline-block font-normal tabular-nums",
                        state.done.length > 0 && "text-app-success motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in",
                      )}
                    >
                      {BASE_DONE + state.done.length}
                    </span>
                  </span>
                  <span className="hidden h-7 items-center gap-1.5 px-2.5 text-app-muted sm:inline-flex md:hidden" aria-hidden="true">
                    More <ChevronDown className="h-3.5 w-3.5" />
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
                overGrid && "bg-app-info/[0.06]",
              )}
            >
              {gridSpecs.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center text-center text-app-muted motion-safe:animate-in motion-safe:fade-in">
                  <FileText className="mb-3 h-8 w-8 opacity-20" aria-hidden="true" />
                  <p className="text-sm">{overGrid ? "Drop here" : onRail.size > 0 ? "Every spec is on a rail" : "No active specs"}</p>
                  {!overGrid && onRail.size > 0 && (
                    <p className="mt-1 text-xs">
                      {onRail.size === 1 ? "1 spec is in the Rails column." : `${onRail.size} specs are in the Rails column.`}
                    </p>
                  )}
                </div>
              ) : (
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-1">
                  {gridSpecs.map((spec, index) => {
                    const menuOpen = menuFor === spec.id;
                    const reviewing = onReview(state.rails, spec.id);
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
                        aria-label={`Spec #${spec.id}: ${spec.title}, ${reviewing ? "on review" : `${spec.priority} priority`}`}
                        className={cn(
                          "group relative flex h-[128px] flex-col gap-2 rounded-xl border border-app-line/10 bg-app-card p-3 transition-[border-color,opacity,box-shadow] duration-150 md:h-[116px]",
                          "hover:border-app-info/40 hover:shadow-md motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300",
                          !reviewing && "cursor-grab active:cursor-grabbing",
                          dragging === spec.id && "opacity-40",
                          menuOpen && "z-10 border-app-info/40",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[11px] tabular-nums text-app-muted">#{spec.id}</span>
                          {reviewing ? (
                            <span className="inline-flex h-5 items-center gap-1.5 rounded-full border border-app-review/30 px-1.5 text-[11px] font-medium text-app-review motion-safe:animate-in motion-safe:fade-in">
                              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                              On review
                            </span>
                          ) : (
                            <PriorityBadge priority={spec.priority} />
                          )}
                        </div>
                        <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-app-fg">{spec.title}</p>
                        <div className="mt-auto flex min-h-[29px] flex-wrap items-center gap-x-1 gap-y-0.5 border-t border-app-line/10 pt-1 text-xs font-medium">
                          {!reviewing && (
                            <>
                              <span className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 text-app-primary">
                                <MessageSquare className="h-2.5 w-2.5" aria-hidden="true" /> Continue editing
                              </span>
                              <button
                                type="button"
                                ref={(el) => {
                                  if (el) triggerEls.current.set(spec.id, el);
                                  else triggerEls.current.delete(spec.id);
                                }}
                                aria-haspopup="menu"
                                aria-expanded={menuOpen}
                                aria-label={`Move #${spec.id} to a rail`}
                                onClick={() => {
                                  act({ type: "interact" });
                                  setMenuFor(menuOpen ? null : spec.id);
                                }}
                                className={cn(
                                  "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-app-fg transition-colors hover:bg-app-line/10",
                                  focusRing,
                                )}
                              >
                                Move to rail <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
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
            aria-label="Rails"
            className="flex min-h-0 shrink-0 flex-col border-t border-app-line/10 bg-app-bg md:w-[280px] md:border-l md:border-t-0 xl:w-[300px]"
          >
            <header className="shrink-0 border-b border-app-line/10">
              <div className="flex h-12 items-center gap-2 px-4">
                <Layers className="h-4 w-4 shrink-0 text-app-muted" aria-hidden="true" />
                <h3 className="whitespace-nowrap text-sm font-semibold text-app-fg">Rails</h3>
                <span className="min-w-0 flex-1" aria-hidden="true" />
                <span className={cn(toolbarButton, "px-2.5 md:w-8 md:px-0")} aria-hidden="true">
                  <Plus className="h-3.5 w-3.5" />
                  <span className="md:hidden">Add rail</span>
                </span>
                <span className="group relative">
                  <button
                    type="button"
                    ref={launchAllButton}
                    aria-label="Launch all"
                    aria-haspopup="dialog"
                    disabled={!launchable}
                    onClick={openLaunchAll}
                    className={cn(
                      "inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold transition-all duration-200",
                      "disabled:cursor-not-allowed",
                      focusRing,
                      launchable
                        ? "bg-app-primary text-app-bg hover:bg-app-primary/90"
                        : "border border-app-line/15 font-medium text-app-muted",
                      state.rocketPressed && "scale-90",
                    )}
                  >
                    <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="md:hidden" aria-hidden="true">
                      Launch all
                    </span>
                    {ready > 0 && (
                      <span
                        className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-app-bg/25 px-1 leading-none tabular-nums"
                        aria-hidden="true"
                      >
                        {ready}
                      </span>
                    )}
                  </button>
                  <span
                    role="tooltip"
                    className={cn(
                      "pointer-events-none absolute right-0 top-10 z-30 w-56 rounded-md border border-app-line/15 bg-app-surface px-2 py-1 text-[11px] leading-4 text-app-fg shadow-lg transition-opacity duration-150",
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
                    {`${running} running`}
                  </span>
                )}
                {ready > 0 && (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-app-fg">
                    <span className="h-1.5 w-1.5 rounded-full border border-app-muted" aria-hidden="true" />
                    {`${ready} ready`}
                  </span>
                )}
                <span className="whitespace-nowrap">{`${state.rails.length} rails`}</span>
              </div>
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-3">
              {state.rails.map((rail, i) => {
                const specs = rail.specs.map((id) => SPEC_BY_ID.get(id)).filter((spec): spec is Spec => spec !== undefined);
                const isOver = overRail === i;
                const droppable = dragging !== null && !rail.specs.includes(dragging);
                const label = `Rail ${i + 1}`;
                const isRunning = rail.status === "running";
                const loop = LOOPS.find((entry) => entry.name === rail.loop) ?? LOOPS[0];
                const playTitle = isRunning
                  ? "Stop"
                  : rail.delivery
                    ? `${label} has a delivery waiting for your review`
                    : specs.length > 0
                      ? "Play"
                      : "Add specs to this rail first";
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
                      "flex shrink-0 flex-col rounded-xl border bg-app-card transition-[border-color,box-shadow] duration-200",
                      isOver ? "border-app-primary/50 shadow-lg" : "border-app-line/10 hover:border-app-line/20",
                    )}
                  >
                    {/* header: name + Log / Play, then forecast, live run, delivery strip and the config strip */}
                    <div className="flex flex-col rounded-t-xl border-b border-app-line/10 bg-app-line/5">
                      <div className="flex items-center justify-between gap-2 px-3 py-1.5">
                        <div className="flex min-w-0 items-center gap-2">
                          <GripVertical className="-ml-1 h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
                          <RailLamp status={rail.status} live={!reducedMotion} />
                          <span className="truncate text-xs font-medium text-app-fg">{label}</span>
                          {specs.length > 0 && (
                            <span className="rounded-full bg-app-line/10 px-1.5 py-0.5 text-[11px] leading-none tabular-nums text-app-muted">
                              {specs.length}
                            </span>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {isRunning && (
                            <span
                              className="inline-flex h-6 items-center gap-1 rounded-md border border-app-info/20 bg-app-info/5 px-2 text-[11px] font-semibold text-app-info"
                              aria-hidden="true"
                            >
                              <ScrollText className="h-3 w-3" /> Log
                            </span>
                          )}
                          <button
                            type="button"
                            aria-label={isRunning ? `Stop ${label}` : `Launch ${label}`}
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
                        <p className="flex items-center gap-1 px-3.5 pb-1.5 text-[11px] tabular-nums text-app-muted">
                          <Clock3 className="h-3 w-3 shrink-0" aria-hidden="true" />
                          Usually 6–9 min for runs like this{specs.length > 1 && " (per spec)"}
                        </p>
                      )}

                      {isRunning && (
                        <>
                          <RailTrack running={!reducedMotion} progress={reducedMotion ? rail.progress : undefined} className="mx-3 mb-1" />
                          <p className="px-3 pb-1.5 text-[11px] tabular-nums text-app-muted">{execInfo(rail.progress)}</p>
                        </>
                      )}

                      {rail.delivery && <DeliveryStrip key={rail.delivery.stage} delivery={rail.delivery} act={(type) => act({ type, rail: i })} />}

                      {!isRunning && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-app-line/10 bg-app-bg/20 px-3 py-1.5">
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <div className="inline-flex items-center">
                              <Workflow className="mr-1 h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
                              <Info className="mr-1.5 h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
                              <span className="relative min-w-0">
                                <select
                                  aria-label={`${label} loop`}
                                  title="Loop — run a published automation loop against the rail's specs"
                                  value={rail.loop}
                                  onChange={(event) => act({ type: "setLoop", rail: i, loop: event.target.value as Loop })}
                                  className={cn(
                                    "h-7 w-full max-w-40 appearance-none truncate rounded-md border border-app-line/15 bg-transparent pl-2 pr-6 text-xs text-app-muted hover:text-app-fg",
                                    focusRing,
                                  )}
                                >
                                  <optgroup label="Built-in">
                                    {LOOPS.filter((entry) => !entry.custom).map((entry) => (
                                      <option key={entry.name} value={entry.name}>
                                        {entry.name}
                                      </option>
                                    ))}
                                  </optgroup>
                                  <optgroup label="Custom loops">
                                    {LOOPS.filter((entry) => entry.custom).map((entry) => (
                                      <option key={entry.name} value={entry.name}>
                                        {entry.name}
                                      </option>
                                    ))}
                                  </optgroup>
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-app-muted" aria-hidden="true" />
                              </span>
                            </div>
                            <p className="max-w-[200px] truncate text-[11px] text-app-muted" title={loop.description}>
                              {loop.description}
                            </p>
                          </div>
                          <span
                            className="inline-flex h-5 shrink-0 items-center gap-1 self-start rounded border border-app-line/15 px-1.5 text-[11px] text-app-muted md:mt-1"
                            aria-hidden="true"
                          >
                            <GitPullRequest className="h-3 w-3" /> New PR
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
                        "min-h-[56px] space-y-1.5 rounded-b-xl px-3 py-2 transition-colors duration-150",
                        isOver ? "bg-app-info/[0.06]" : droppable && "bg-app-info/[0.02]",
                      )}
                    >
                      {specs.length === 0 && (
                        <div
                          className={cn(
                            "flex h-10 items-center justify-center rounded-lg border-y text-xs transition-colors duration-150",
                            isOver ? "border-app-info/60 text-app-info" : droppable ? "border-app-info/35 text-app-info" : "border-app-line/15 text-app-muted",
                          )}
                        >
                          <span className="select-none">{isOver ? "Drop here" : droppable ? "Drop on this rail" : "Drop a spec onto this rail"}</span>
                        </div>
                      )}
                      {specs.map((spec) => {
                        const menuOpen = railMenu === spec.id && !isRunning;
                        const toggleMenu = () => !isRunning && setRailMenu(menuOpen ? null : spec.id);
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
                              aria-label={`Spec #${spec.id}: ${spec.title}, ${spec.priority} priority, on ${label}`}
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
                                "flex items-center gap-2 rounded-lg border border-app-line/10 bg-app-surface/60 px-3 py-2 transition-colors hover:border-app-line/20",
                                focusRing,
                                !isRunning && "cursor-grab active:cursor-grabbing",
                                dragging === spec.id && "opacity-40",
                                flights.some((f) => f.spec === spec.id)
                                  ? "opacity-0"
                                  : "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-200",
                              )}
                            >
                              <span className="shrink-0 font-mono text-[11px] text-app-fg">#{spec.id}</span>
                              <span className="min-w-0 flex-1 truncate text-[13px] text-app-fg" title={spec.title}>
                                {spec.title}
                              </span>
                              <PriorityBadge priority={spec.priority} />
                            </div>
                            {menuOpen && (
                              <div
                                role="menu"
                                data-rail-menu
                                aria-label={`Spec #${spec.id} actions`}
                                onKeyDown={(event) => {
                                  if (event.key === "Escape" || event.key === "Tab") {
                                    if (event.key === "Escape") event.preventDefault();
                                    setRailMenu(null);
                                    railCardEls.current.get(spec.id)?.focus();
                                  }
                                }}
                                className="absolute left-2 top-[calc(100%-2px)] z-30 min-w-[160px] rounded-lg border border-app-line/15 bg-app-surface p-1 shadow-xl shadow-black/40"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  autoFocus
                                  onClick={() => {
                                    setRailMenu(null);
                                    act({ type: "unassign", rail: i, spec: spec.id });
                                  }}
                                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-app-warning transition-colors hover:bg-app-warning/10 focus-visible:bg-app-warning/10 focus-visible:outline-none"
                                >
                                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                                  Move to Specs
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
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={cn(
            "pointer-events-none absolute bottom-3 right-3 z-50 max-w-[260px] rounded-lg border bg-app-surface px-3 py-2 text-xs text-app-fg shadow-xl shadow-black/40",
            "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2",
            toast.error ? "border-app-danger/40" : "border-app-line/15",
          )}
        >
          <p className={cn("font-medium", toast.error && "text-app-danger")}>{toast.text}</p>
          {toast.description && <p className="mt-0.5 text-app-muted">{toast.description}</p>}
        </div>
      )}
      {state.confirmingLaunchAll && (
        <LaunchAllDialog
          railCount={launching.length}
          specCount={launching.reduce((sum, rail) => sum + rail.specs.length, 0)}
          focus={dialogFocus}
          onConfirm={() => closeLaunchAll({ type: "launchAll" })}
          onCancel={() => closeLaunchAll({ type: "cancelLaunchAll" })}
        />
      )}
      {flights.map((flight) => (
        <FlyingCard key={flight.key} flight={flight} onDone={landFlight} />
      ))}
    </div>
  );
}
