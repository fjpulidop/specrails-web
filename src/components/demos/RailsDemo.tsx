import { useCallback, useEffect, useLayoutEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  FileText,
  GitMerge,
  GitPullRequest,
  GripVertical,
  Info,
  Link2,
  MessageSquare,
  Play,
  Plus,
  Rocket,
  Search,
  Square,
  X,
} from "lucide-react";
import { AppButton, AppWindow, LiveDot, RailTrack, StatusPill } from "@/components/demos/AppFrame";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Board view replica: Specs grid on the left, Rails on the right. Specs move
 * onto rails by drag and drop or through the "Move to rail" menu; each rail
 * runs Planning → Building → Reviewing and ends ready for review with a PR.
 */

type Priority = "high" | "medium" | "low";

interface Spec {
  id: number;
  title: string;
  priority: Priority;
  editing: boolean;
}

const SPECS: Spec[] = [
  { id: 142, title: "Google sign-in + system theme", priority: "high", editing: true },
  { id: 143, title: "Stream job events over WebSocket", priority: "high", editing: false },
  { id: 144, title: "Cost breakdown by command", priority: "medium", editing: false },
  { id: 145, title: "Drag-and-drop ticket order", priority: "medium", editing: true },
  { id: 146, title: "Export job reports", priority: "low", editing: true },
  { id: 147, title: "CI pipeline with GitHub Actions", priority: "high", editing: true },
];
const SPEC_BY_ID = new Map(SPECS.map((spec) => [spec.id, spec]));

const LOOPS = ["Implement", "Implement + Verify", "Quick fix"] as const;
type Loop = (typeof LOOPS)[number];

/** Each rail runs at its own pace (ms from launch to "Ready for review"). */
const RAIL_DURATION_MS = [5200, 6100, 6900] as const;
const TICK_MS = 100;
const BASE_DONE = 11;
const BASE_ALL = 31;

type RailStatus = "idle" | "running" | "review" | "stopped";

interface Rail {
  spec: number | null;
  status: RailStatus;
  /** 0..1 while running. */
  progress: number;
  loop: Loop;
  pr: number | null;
  /** Spec merged from this rail most recently (shown until the next spec lands). */
  merged: number | null;
}

interface RailsState {
  rails: Rail[];
  done: number[];
  nextPr: number;
  rocketPressed: boolean;
}

type RailsAction =
  | { type: "assign"; spec: number; rail: number }
  | { type: "unassign"; rail: number }
  | { type: "setLoop"; rail: number; loop: Loop }
  | { type: "launch"; rail: number }
  | { type: "launchAll" }
  | { type: "stop"; rail: number }
  | { type: "merge"; rail: number }
  | { type: "pressRocket" }
  | { type: "tick"; ms: number }
  | { type: "interact" };

const EMPTY_RAIL: Rail = { spec: null, status: "idle", progress: 0, loop: "Implement", pr: null, merged: null };

const INITIAL: RailsState = {
  rails: [EMPTY_RAIL, EMPTY_RAIL, EMPTY_RAIL],
  done: [],
  nextPr: 214,
  rocketPressed: false,
};

const SCRIPT: DemoStep<RailsAction>[] = [
  { at: 800, action: { type: "assign", spec: 142, rail: 0 } },
  { at: 1500, action: { type: "assign", spec: 143, rail: 1 } },
  { at: 2200, action: { type: "assign", spec: 144, rail: 2 } },
  { at: 3400, action: { type: "pressRocket" } },
  { at: 3750, action: { type: "launchAll" } },
];

const canLaunch = (rail: Rail) => rail.spec !== null && (rail.status === "idle" || rail.status === "stopped");
const acceptsSpec = (rail: Rail) => rail.status === "idle" || rail.status === "stopped";

function launched(rail: Rail): Rail {
  return { ...rail, status: "running", progress: 0, pr: null };
}

function reducer(state: RailsState, action: RailsAction): RailsState {
  switch (action.type) {
    case "assign": {
      const target = state.rails[action.rail];
      if (!target || !acceptsSpec(target) || state.done.includes(action.spec) || !SPEC_BY_ID.has(action.spec)) return state;
      const from = state.rails.findIndex((rail) => rail.spec === action.spec);
      if (from === action.rail) return state;
      if (from >= 0 && !acceptsSpec(state.rails[from])) return state;
      // An occupied rail hands its spec back to the grid (swap).
      const rails = state.rails.map((rail, i): Rail => {
        if (i === action.rail) return { ...rail, spec: action.spec, status: "idle", progress: 0, pr: null, merged: null };
        if (i === from) return { ...rail, spec: null, status: "idle", progress: 0, pr: null };
        return rail;
      });
      return { ...state, rails };
    }
    case "unassign": {
      const target = state.rails[action.rail];
      if (!target || target.spec === null || !acceptsSpec(target)) return state;
      return { ...state, rails: state.rails.map((rail, i) => (i === action.rail ? { ...rail, spec: null, status: "idle", progress: 0 } : rail)) };
    }
    case "setLoop":
      return { ...state, rails: state.rails.map((rail, i) => (i === action.rail ? { ...rail, loop: action.loop } : rail)) };
    case "launch": {
      const target = state.rails[action.rail];
      if (!target || !canLaunch(target)) return state;
      return { ...state, rails: state.rails.map((rail, i) => (i === action.rail ? launched(rail) : rail)) };
    }
    case "launchAll":
      return { ...state, rocketPressed: false, rails: state.rails.map((rail) => (canLaunch(rail) ? launched(rail) : rail)) };
    case "stop":
      return {
        ...state,
        rails: state.rails.map((rail, i) => (i === action.rail && rail.status === "running" ? { ...rail, status: "stopped" } : rail)),
      };
    case "merge": {
      const target = state.rails[action.rail];
      if (!target || target.status !== "review" || target.spec === null) return state;
      return {
        ...state,
        done: [...state.done, target.spec],
        rails: state.rails.map((rail, i) => (i === action.rail ? { ...EMPTY_RAIL, loop: rail.loop, merged: target.spec } : rail)),
      };
    }
    case "pressRocket":
      return { ...state, rocketPressed: true };
    case "tick": {
      let nextPr = state.nextPr;
      let changed = false;
      const rails = state.rails.map((rail, i): Rail => {
        if (rail.status !== "running") return rail;
        changed = true;
        const progress = rail.progress + action.ms / RAIL_DURATION_MS[i % RAIL_DURATION_MS.length];
        if (progress < 1) return { ...rail, progress };
        return { ...rail, progress: 1, status: "review", pr: nextPr++ };
      });
      return changed ? { ...state, rails, nextPr } : state;
    }
    case "interact":
      return state;
  }
}

function phaseLabel(progress: number) {
  if (progress < 0.28) return "Planning…";
  if (progress < 0.74) return "Building…";
  return "Reviewing…";
}

/* ---------- small presentational pieces ---------- */

function PriorityBadge({ priority }: { priority: Priority }) {
  const lit = priority === "high" ? 3 : priority === "medium" ? 2 : 1;
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px]", priority === "high" ? "text-app-high" : "text-app-muted")}>
      <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
        {[0, 1, 2].map((bar) => (
          <span
            key={bar}
            className={cn(
              "w-[2px] rounded-[1px]",
              bar === 0 ? "h-1" : bar === 1 ? "h-[7px]" : "h-2.5",
              bar < lit ? (priority === "high" ? "bg-app-high" : "bg-app-muted") : "bg-app-line/15",
            )}
          />
        ))}
      </span>
      {priority}
    </span>
  );
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70";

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
      className="pointer-events-none absolute z-40 origin-top-left rounded-[10px] border border-app-primary/50 bg-app-card p-3 shadow-glow-elevated"
      style={{ left: flight.from.x, top: flight.from.y, width: flight.from.w, height: flight.from.h }}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-app-muted">#{spec.id}</span>
        <PriorityBadge priority={spec.priority} />
      </div>
      <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug text-app-fg">{spec.title}</p>
    </div>
  );
}

/* ---------- Move to rail menu ---------- */

interface MoveMenuProps {
  spec: Spec;
  rails: Rail[];
  openUp: boolean;
  onPick: (rail: number) => void;
  onClose: (restoreFocus: boolean) => void;
}

function railMenuHint(rail: Rail): string {
  if (rail.status === "running") return "running";
  if (rail.status === "review") return "ready for review";
  if (rail.spec !== null) return `swap #${rail.spec}`;
  return "empty";
}

function MoveMenu({ spec, rails, openUp, onPick, onClose }: MoveMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = rails.map((rail) => acceptsSpec(rail) && rail.spec !== spec.id);

  useEffect(() => {
    const first = enabled.findIndex(Boolean);
    items.current[first >= 0 ? first : 0]?.focus();
    // Focus once on open only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      for (let n = 1; n <= rails.length; n++) {
        const next = (current + step * n + rails.length * 2) % rails.length;
        if (enabled[next]) {
          items.current[next]?.focus();
          break;
        }
      }
    }
  };

  return (
    <div
      ref={menu}
      role="menu"
      aria-label={`Move #${spec.id} to a rail`}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute right-2 z-30 w-48 rounded-lg border border-app-line/15 bg-app-surface p-1 shadow-xl shadow-black/40",
        "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-150",
        openUp ? "bottom-10" : "top-[calc(100%-4px)]",
      )}
    >
      {rails.map((rail, i) => (
        <button
          key={i}
          ref={(el) => {
            items.current[i] = el;
          }}
          type="button"
          role="menuitem"
          tabIndex={-1}
          aria-disabled={!enabled[i]}
          onClick={() => enabled[i] && onPick(i)}
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs",
            "focus-visible:bg-app-primary/10 focus-visible:outline-none",
            enabled[i] ? "text-app-fg hover:bg-app-primary/10" : "cursor-not-allowed text-app-muted/60",
          )}
        >
          <span className="flex items-center gap-1.5 font-medium">
            <ArrowRight className="h-3 w-3 text-app-highlight" aria-hidden="true" />
            Rail {i + 1}
          </span>
          <span className="text-[10.5px] text-app-muted">{railMenuHint(rail)}</span>
        </button>
      ))}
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
  const [flights, setFlights] = useState<Flight[]>([]);

  const gridRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef(new Map<number, HTMLElement>());
  const slotEls = useRef(new Map<number, HTMLElement>());
  const triggerEls = useRef(new Map<number, HTMLButtonElement>());
  const positions = useRef(new Map<number, Box>());
  const prevRailSpecs = useRef<(number | null)[]>(INITIAL.rails.map((rail) => rail.spec));
  const noFlight = useRef(new Set<number>());
  const flightKey = useRef(0);

  const anyRunning = state.rails.some((rail) => rail.status === "running");
  useInterval(() => dispatch({ type: "tick", ms: TICK_MS }), TICK_MS, anyRunning);

  const onRail = new Set(state.rails.map((rail) => rail.spec).filter((id): id is number => id !== null));
  const gridSpecs = SPECS.filter((spec) => !onRail.has(spec.id) && !state.done.includes(spec.id));
  const layoutKey = `${state.rails.map((rail) => rail.spec ?? "-").join(",")}|${state.done.join(",")}`;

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
    const prev = prevRailSpecs.current;

    const launches: Flight[] = [];
    state.rails.forEach((rail, i) => {
      const id = rail.spec;
      if (id === null || id === prev[i]) return;
      const from = old.get(id);
      const slot = slotEls.current.get(i);
      if (!motion || prev.includes(id) || noFlight.current.has(id) || !from || from.w === 0 || !slot) return;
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
    });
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
    prevRailSpecs.current = state.rails.map((rail) => rail.spec);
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

  /* drag and drop */
  const onCardDragStart = (event: DragEvent<HTMLElement>, id: number) => {
    event.dataTransfer.setData("text/plain", String(id));
    event.dataTransfer.effectAllowed = "move";
    setDragging(id);
    setMenuFor(null);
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
    if (dragging === null || !acceptsSpec(state.rails[i]) || state.rails[i].spec === dragging) return;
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
  const draggedFromRail = dragging !== null ? state.rails.findIndex((rail) => rail.spec === dragging) : -1;
  const onGridDragOver = (event: DragEvent<HTMLElement>) => {
    if (draggedFromRail < 0) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (!overGrid) setOverGrid(true);
  };
  const onGridDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    const rail = draggedFromRail;
    onDragEnd();
    if (rail >= 0) act({ type: "unassign", rail });
  };

  const running = state.rails.filter((rail) => rail.status === "running").length;
  const ready = state.rails.filter((rail) => rail.status === "review").length;
  const stopped = state.rails.filter((rail) => rail.status === "stopped").length;
  const summary = [running && `${running} running`, ready && `${ready} ready`, stopped && `${stopped} stopped`].filter(Boolean).join(" · ") || `${state.rails.length} rails`;
  const launchable = state.rails.some(canLaunch);

  return (
    <div ref={ref} role="region" aria-label="Interactive Specrails board: move specs onto rails and launch them" className="relative">
      <AppWindow view="board">
        <div className="flex flex-col md:h-[524px] md:flex-row">
          {/* ---------------- Specs ---------------- */}
          <section aria-label="Specs" className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="flex h-12 shrink-0 items-center gap-2 border-b border-app-line/10 px-3 sm:px-4">
              <FileText className="h-4 w-4 text-app-soft" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-app-fg">Specs</h3>
              <span className="ml-2 hidden h-7 items-center gap-1.5 rounded-md border border-app-line/10 px-2 text-xs text-app-muted lg:flex" aria-hidden="true">
                <Search className="h-3 w-3" /> Search
                <kbd className="rounded border border-app-line/15 px-1 font-sans text-[10px]">/</kbd>
              </span>
              <span
                className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-app-primary px-2.5 py-1.5 text-xs font-semibold text-app-bg"
                aria-hidden="true"
              >
                <Plus className="h-3.5 w-3.5" /> New spec
              </span>
            </div>
            <div className="flex shrink-0 items-center px-3 py-2 sm:px-4">
              <div className="flex items-center gap-0.5 rounded-lg border border-app-line/10 p-0.5 text-xs" aria-label="Spec filters">
                <span className="rounded-md bg-app-surface px-2.5 py-1 text-app-fg">
                  Active <span className="ml-1 tabular-nums text-app-muted">{SPECS.length - state.done.length}</span>
                </span>
                <span className="px-2.5 py-1 text-app-soft">
                  All <span className="ml-1 tabular-nums text-app-muted">{BASE_ALL}</span>
                </span>
                <span className="flex items-center gap-1 px-2.5 py-1 text-app-soft">
                  <CheckCircle2 className="h-3 w-3 text-app-success" aria-hidden="true" />
                  Done{" "}
                  <span
                    key={state.done.length}
                    aria-live="polite"
                    className={cn(
                      "ml-0.5 inline-block tabular-nums",
                      state.done.length > 0 ? "text-app-success motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in" : "text-app-muted",
                    )}
                  >
                    {BASE_DONE + state.done.length}
                  </span>
                </span>
              </div>
            </div>
            <div
              ref={gridRef}
              onDragOver={onGridDragOver}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOverGrid(false);
              }}
              onDrop={onGridDrop}
              className={cn(
                "relative max-h-[420px] min-h-0 flex-1 overflow-y-auto px-3 pb-3 transition-colors sm:px-4 md:max-h-none",
                overGrid && "bg-app-primary/[0.04]",
              )}
            >
              {gridSpecs.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-app-line/15 text-center text-xs text-app-muted motion-safe:animate-in motion-safe:fade-in">
                  <CheckCircle2 className="h-5 w-5 text-app-success" aria-hidden="true" />
                  Every active spec is on a rail.
                </div>
              ) : (
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-1">
                  {gridSpecs.map((spec, index) => {
                    const menuOpen = menuFor === spec.id;
                    return (
                      <li
                        key={spec.id}
                        ref={(el) => {
                          if (el) cardEls.current.set(spec.id, el);
                          else cardEls.current.delete(spec.id);
                        }}
                        draggable
                        onDragStart={(event) => onCardDragStart(event, spec.id)}
                        onDragEnd={onDragEnd}
                        aria-label={`Spec #${spec.id}: ${spec.title}, ${spec.priority} priority`}
                        className={cn(
                          "group relative flex h-[128px] cursor-grab md:h-[116px] flex-col rounded-[10px] border border-app-line/10 bg-app-card p-3 transition-[border-color,opacity,box-shadow] duration-200 active:cursor-grabbing",
                          "hover:border-app-line/25 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300",
                          dragging === spec.id && "opacity-40",
                          menuOpen && "z-10 border-app-highlight/40",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] text-app-muted">#{spec.id}</span>
                          <PriorityBadge priority={spec.priority} />
                        </div>
                        <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug text-app-fg">{spec.title}</p>
                        <div className="mt-auto flex items-center gap-3 border-t border-app-line/10 pt-2 text-[11.5px]">
                          {spec.editing && (
                            <span className="inline-flex items-center gap-1 text-app-primary">
                              <MessageSquare className="h-3 w-3" aria-hidden="true" /> Continue Editing
                            </span>
                          )}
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
                            className={cn("inline-flex items-center gap-1 rounded px-0.5 text-app-highlight hover:underline", focusRing)}
                          >
                            Move to rail <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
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
            className="flex min-h-0 shrink-0 flex-col border-t border-app-line/10 bg-app-bg md:w-[280px] md:border-l xl:w-[300px] md:border-t-0"
          >
            <div className="flex h-12 shrink-0 items-center gap-2 border-b border-app-line/10 px-4">
              <h3 className="text-sm font-semibold text-app-fg">Rails</h3>
              <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-md border border-app-line/15 text-app-soft" aria-hidden="true">
                <Plus className="h-3.5 w-3.5" />
              </span>
              <span className="group relative">
                <button
                  type="button"
                  aria-label="Launch all"
                  disabled={!launchable}
                  onClick={() => act({ type: "launchAll" })}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-md border transition-all duration-200",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    focusRing,
                    state.rocketPressed
                      ? "scale-90 border-app-primary/60 bg-app-primary/15 text-app-primary"
                      : launchable
                        ? "border-app-primary/40 text-app-primary hover:bg-app-primary/10"
                        : "border-app-line/15 text-app-soft",
                  )}
                >
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span
                  role="tooltip"
                  className={cn(
                    "pointer-events-none absolute right-0 top-9 z-30 whitespace-nowrap rounded-md border border-app-line/15 bg-app-surface px-2 py-1 text-[11px] text-app-fg shadow-lg transition-opacity duration-150",
                    state.rocketPressed ? "opacity-100" : "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100",
                  )}
                >
                  Launch all
                </span>
              </span>
            </div>
            <p className="shrink-0 px-4 pb-1 pt-2.5 text-xs text-app-muted" aria-live="polite">
              {summary}
            </p>
            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 pb-3 pt-1.5">
              {state.rails.map((rail, i) => {
                const spec = rail.spec !== null ? SPEC_BY_ID.get(rail.spec) : undefined;
                const isOver = overRail === i;
                const droppable = dragging !== null && acceptsSpec(rail) && rail.spec !== dragging;
                const inFlight = flights.some((f) => f.spec === rail.spec);
                const label = `Rail ${i + 1}`;
                const dotTone = rail.status === "running" ? "info" : rail.status === "review" ? "review" : "muted";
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
                      "rounded-xl border bg-app-card p-2.5 transition-[border-color,box-shadow,background-color] duration-200",
                      isOver
                        ? "border-app-primary/60 bg-app-primary/[0.05] shadow-glow-brand"
                        : droppable
                          ? "border-dashed border-app-info/40"
                          : rail.status === "running"
                            ? "border-app-info/35"
                            : rail.status === "review"
                              ? "border-app-review/40"
                              : "border-app-line/10",
                    )}
                  >
                    {/* header */}
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="h-3.5 w-3.5 text-app-muted" aria-hidden="true" />
                      <LiveDot tone={dotTone} live={rail.status === "running" && !reducedMotion} small />
                      <span className="text-[13px] font-medium text-app-fg">{label}</span>
                      {spec && <span className="rounded-full bg-app-line/10 px-1.5 text-[10px] tabular-nums leading-4 text-app-muted">1</span>}
                      <span className="ml-auto">
                        {rail.status === "running" && (
                          <StatusPill tone="info" live={!reducedMotion}>
                            Running
                          </StatusPill>
                        )}
                        {rail.status === "review" && (
                          <StatusPill tone="review" dot={false} className="motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-90">
                            <Eye className="h-3 w-3" aria-hidden="true" /> Ready for review
                          </StatusPill>
                        )}
                        {rail.status === "stopped" && (
                          <StatusPill tone="muted" dot={false}>
                            <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" /> Stopped
                          </StatusPill>
                        )}
                      </span>
                    </div>

                    {/* slot */}
                    <div
                      ref={(el) => {
                        if (el) slotEls.current.set(i, el);
                        else slotEls.current.delete(i);
                      }}
                      className="mt-2 min-h-[52px]"
                    >
                      {spec ? (
                        <div
                          key={spec.id}
                          draggable={acceptsSpec(rail)}
                          onDragStart={(event) => onCardDragStart(event, spec.id)}
                          onDragEnd={onDragEnd}
                          className={cn(
                            "rounded-lg border border-app-line/10 bg-app-surface px-2.5 py-2",
                            acceptsSpec(rail) && "cursor-grab active:cursor-grabbing",
                            dragging === spec.id && "opacity-40",
                            inFlight ? "opacity-0" : "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-200",
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10.5px] text-app-muted">#{spec.id}</span>
                            <PriorityBadge priority={spec.priority} />
                            {acceptsSpec(rail) && (
                              <button
                                type="button"
                                aria-label={`Move #${spec.id} back to Specs`}
                                onClick={() => act({ type: "unassign", rail: i })}
                                className={cn("ml-auto rounded p-0.5 text-app-muted hover:bg-app-line/10 hover:text-app-fg", focusRing)}
                              >
                                <X className="h-3 w-3" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                          <p className="mt-1 truncate text-[12.5px] font-semibold text-app-fg" title={spec.title}>
                            {spec.title}
                          </p>
                          {(rail.status === "running" || rail.status === "stopped") && (
                            <RailTrack running={rail.status === "running"} progress={rail.progress} className="mt-2" />
                          )}
                        </div>
                      ) : (
                        <div
                          className={cn(
                            "flex h-[52px] flex-col items-center justify-center rounded-lg border border-dashed text-[11.5px] transition-colors duration-150",
                            isOver
                              ? "border-app-primary/70 text-app-primary"
                              : droppable
                                ? "border-app-info/45 text-app-info"
                                : rail.merged !== null
                                  ? "border-app-success/30 text-app-muted"
                                  : "border-app-line/15 text-app-muted",
                          )}
                        >
                          {rail.merged !== null && !isOver && !droppable ? (
                            <>
                              <span className="flex items-center gap-1 font-medium text-app-success motion-safe:animate-in motion-safe:fade-in">
                                <GitMerge className="h-3 w-3" aria-hidden="true" /> #{rail.merged} merged · Done
                              </span>
                              <span className="text-[10.5px]">Drop the next spec here</span>
                            </>
                          ) : (
                            <span>{isOver ? "Release to add it to this rail" : droppable ? "Drop on this rail" : "Drop a spec onto this rail"}</span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* controls */}
                    <div className="mt-2 flex items-center gap-1.5">
                      {rail.status === "review" && rail.pr !== null ? (
                        <>
                          <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-app-review motion-safe:animate-in motion-safe:fade-in">
                            <GitPullRequest className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            PR #{rail.pr} ready
                          </span>
                          <AppButton
                            aria-label={`Merge PR #${rail.pr}`}
                            onClick={() => act({ type: "merge", rail: i })}
                            className="ml-auto border-app-success/40 py-1 text-app-success hover:border-app-success/60 hover:bg-app-success/10"
                          >
                            <GitMerge className="h-3 w-3" aria-hidden="true" /> Merge
                          </AppButton>
                        </>
                      ) : rail.status === "running" ? (
                        <>
                          <span className="text-xs text-app-info" aria-live="polite">
                            {phaseLabel(rail.progress)}
                          </span>
                          <span className="text-[11px] tabular-nums text-app-muted">{Math.round(rail.progress * 100)}%</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="hidden h-3.5 w-3.5 shrink-0 text-app-muted xl:block" aria-hidden="true" />
                          <Info className="hidden h-3.5 w-3.5 shrink-0 text-app-muted xl:block" aria-hidden="true" />
                          <span className="relative min-w-0 flex-1">
                            <select
                              aria-label={`${label} loop`}
                              value={rail.loop}
                              onChange={(event) => act({ type: "setLoop", rail: i, loop: event.target.value as Loop })}
                              className={cn(
                                "h-7 w-full min-w-0 appearance-none truncate rounded-md border border-app-line/15 bg-app-surface pl-2 pr-6 text-xs text-app-fg",
                                focusRing,
                              )}
                            >
                              {LOOPS.map((loop) => (
                                <option key={loop} value={loop}>
                                  {loop}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-app-muted" aria-hidden="true" />
                          </span>
                          <span className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-app-line/15 px-1.5 text-[11px] text-app-soft">
                            <GitPullRequest className="h-3 w-3" aria-hidden="true" /> New PR
                          </span>
                        </>
                      )}
                      {rail.status !== "review" && (
                        <button
                          type="button"
                          aria-label={rail.status === "running" ? `Stop ${label}` : `Launch ${label}`}
                          disabled={rail.status !== "running" && !canLaunch(rail)}
                          onClick={() => act(rail.status === "running" ? { type: "stop", rail: i } : { type: "launch", rail: i })}
                          className={cn(
                            "ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                            "disabled:cursor-not-allowed disabled:border-app-line/10 disabled:bg-transparent disabled:text-app-muted/60",
                            focusRing,
                            rail.status === "running"
                              ? "border-app-danger/45 bg-app-danger/10 text-app-danger hover:bg-app-danger/20"
                              : "border-app-success/45 bg-app-success/10 text-app-success hover:bg-app-success/20",
                          )}
                        >
                          {rail.status === "running" ? (
                            <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                          ) : (
                            <Play className="ml-0.5 h-3 w-3 fill-current" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </AppWindow>
      {flights.map((flight) => (
        <FlyingCard key={flight.key} flight={flight} onDone={landFlight} />
      ))}
    </div>
  );
}
