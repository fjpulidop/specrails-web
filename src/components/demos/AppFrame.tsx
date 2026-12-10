import { useId } from "react";
import type { ComponentType, ReactNode } from "react";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  ChevronDown,
  Columns3,
  FileCode2,
  FolderOpen,
  Globe,
  Inbox,
  LayoutGrid,
  ListChecks,
  ListFilter,
  MessageSquare,
  MessagesSquare,
  PanelLeft,
  PanelRight,
  Plus,
  Puzzle,
  Search,
  Settings,
  Smartphone,
  TerminalSquare,
  Workflow,
} from "lucide-react";
import { en, loaders, type ChromeText } from "@/components/demos/i18n/chrome";
import { useReplicaText } from "@/components/demos/i18n/replica";
import { useDemoWorld, WORLD_PROJECT } from "@/components/demos/world";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

/*
 * Faithful, lightweight replicas of the Specrails Desktop chrome, used by the
 * interactive landing demos. Colors come from the `app-*` tokens, which mirror
 * the desktop client's `[data-theme="graphite"]` theme. Structure mirrors the
 * desktop `TitleBar` (macOS variant) and `ArcSidebar`. These components are
 * presentational only: every demo owns its own state machine.
 */

export type SidebarView = "mission" | "board";
export type SidebarItem = "Loops" | "Plugins" | "Analytics" | null;

export interface AppWindowProps {
  title?: string;
  /** Hide the left sidebar (e.g. a secondary window). */
  bare?: boolean;
  view?: SidebarView;
  active?: SidebarItem;
  mission?: string;
  /**
   * Interactive replacement for the sidebar's Projects section (e.g. a project
   * list with "Add project"). When set, the sidebar is exposed to assistive
   * tech (its decorative rows stay hidden) and the slot scrolls on its own.
   */
  projects?: ReactNode;
  /**
   * The right "On workspace" sidebar of Mission mode (desktop
   * `AgentWorkspaceSidebar`): Jobs, Specs, Analytics, Browser, Terminal, Files.
   * It is toggled from the title bar's right-sidebar button. Tools with a
   * handler in `onTool` are real buttons; the others are drawn as the app shows
   * them and stay inert.
   */
  workspace?: WorkspaceSidebarProps;
  className?: string;
  children: ReactNode;
}

export type WorkspaceTool = "jobs" | "specs" | "analytics" | "browser" | "terminal" | "files";

export interface WorkspaceSidebarProps {
  open: boolean;
  onToggle: () => void;
  /** The tool whose pane is open, if any. */
  active?: WorkspaceTool | null;
  onTool?: Partial<Record<WorkspaceTool, () => void>>;
}

const WORKSPACE_TOOLS: readonly (readonly [WorkspaceTool, keyof ChromeText, ComponentType<{ className?: string }>])[] = [
  ["jobs", "workspaceJobs", Briefcase],
  ["specs", "workspaceSpecs", ListChecks],
  ["analytics", "workspaceAnalytics", BarChart3],
  ["browser", "workspaceBrowser", Globe],
  ["terminal", "workspaceTerminal", TerminalSquare],
  ["files", "workspaceFiles", FileCode2],
];

/** Title-bar tools, in the desktop's order: Live board, Analytics, Companion, Docs, Settings. */
const SHELL_TOOLS: readonly (readonly [string, keyof ChromeText, ComponentType<{ className?: string }>])[] = [
  ["Live board", "toolLiveBoard", Columns3],
  ["Analytics", "toolAnalytics", BarChart3],
  ["Companion", "toolCompanion", Smartphone],
  ["Docs", "toolDocs", BookOpen],
  ["Settings", "toolSettings", Settings],
];

/** Projects the visitor added elsewhere: the sidebar lists this many after the sample one. */
const MAX_EXTRA_PROJECTS = 3;

export function AppWindow({
  title,
  bare,
  view = "mission",
  active = null,
  mission,
  projects,
  workspace,
  className,
  children,
}: AppWindowProps) {
  const t = useReplicaText(en, loaders);
  const tool = "flex h-6 w-6 items-center justify-center rounded-md text-app-muted";
  return (
    <div
      className={cn(
        "app-replica relative overflow-hidden rounded-[14px] border border-app-line/10 bg-app-bg text-app-fg shadow-glow-brand",
        "font-[system-ui] antialiased",
        className,
      )}
    >
      <div className="relative flex h-9 items-center gap-2 border-b border-app-line/10 bg-app-chrome px-3">
        <span className="flex gap-2" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-app-traffic-red" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-yellow" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-green" />
        </span>
        {!bare && (
          <span className={cn(tool, "ml-2 hidden md:flex")} aria-hidden="true">
            <PanelLeft className="h-3.5 w-3.5" />
          </span>
        )}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {title ? (
            <span className="max-w-[60%] truncate text-xs text-app-muted">{title}</span>
          ) : view !== "board" ? null : (
            /* The project search pill only exists in Board mode; Mission mode has a clean title bar. */
            <span className="flex h-5 w-[40%] min-w-[140px] max-w-[300px] items-center justify-center gap-1.5 rounded-md border border-app-line/[0.07] bg-app-card/60 px-2 text-xs text-app-fg">
              <Search className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
              <span className="truncate">{WORLD_PROJECT}</span>
              <kbd className="ml-0.5 font-sans text-[10px] text-app-muted">⌘K</kbd>
            </span>
          )}
        </div>
        {!bare && (
          <span className="relative z-10 ml-auto hidden items-center gap-0.5 sm:flex">
            {SHELL_TOOLS.map(([id, label, Icon]) => (
              <span key={id} title={t[label]} aria-hidden="true" className={cn(tool, active === id && "bg-app-surface text-app-fg")}>
                <Icon className="h-3.5 w-3.5" />
              </span>
            ))}
            {/* Graphite's light / dark button: here it switches the site, replica included. */}
            <ThemeToggle
              className="h-6 w-6 rounded-md text-app-muted hover:bg-app-segment hover:text-app-fg"
              iconClassName="h-3.5 w-3.5"
            />
            <span title={t.toolInbox} aria-hidden="true" className={cn(tool, "ml-1")}>
              <Inbox className="h-3.5 w-3.5" />
            </span>
            {view === "board" && !workspace && (
              <span className={tool} aria-hidden="true">
                <PanelRight className="h-3.5 w-3.5" />
              </span>
            )}
          </span>
        )}
        {!bare && workspace && (
          <button
            type="button"
            onClick={workspace.onToggle}
            aria-pressed={workspace.open}
            aria-label={workspace.open ? t.rightSidebarHide : t.rightSidebarShow}
            title={workspace.open ? t.rightSidebarHide : t.rightSidebarShow}
            className={cn(
              tool,
              "relative z-10 -ml-1.5 -mr-1 transition-colors hover:bg-app-segment hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
              "hidden md:flex",
              workspace.open && "text-app-fg",
            )}
          >
            <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="flex min-h-0">
        {!bare && <AppSidebar t={t} view={view} active={active} mission={mission} projects={projects} />}
        <div className="min-w-0 flex-1">{children}</div>
        {!bare && workspace?.open && (
          <aside aria-label={t.workspaceTitle} className="hidden w-[150px] shrink-0 border-l border-app-line/10 bg-app-sidebar md:block">
            <nav aria-label={t.workspaceTitle} className="space-y-0.5 px-1.5 py-2">
              {WORKSPACE_TOOLS.map(([id, label, Icon]) => {
                const lit = workspace.active === id;
                const run = workspace.onTool?.[id];
                const row = cn(
                  "flex h-7 w-full items-center gap-2 rounded-md px-2 text-left text-[12px] transition-colors",
                  lit ? "bg-app-segment text-app-fg shadow-[inset_2px_0_hsl(var(--app-fg))]" : "text-app-muted",
                );
                return run ? (
                  <button
                    key={id}
                    type="button"
                    onClick={run}
                    aria-pressed={lit}
                    className={cn(row, "hover:bg-app-segment/50 hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-app-primary/70")}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t[label]}</span>
                  </button>
                ) : (
                  <span key={id} className={row} aria-hidden="true">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t[label]}</span>
                  </span>
                );
              })}
            </nav>
          </aside>
        )}
      </div>
    </div>
  );
}

function AppSidebar({
  t,
  view,
  active,
  mission,
  projects,
}: {
  t: ChromeText;
  view: SidebarView;
  active: SidebarItem;
  mission?: string;
  projects?: ReactNode;
}) {
  const { world } = useDemoWorld();
  const row = "flex h-7 items-center gap-2.5 rounded-md px-2 text-[12px]";
  const top = (
    <>
      {/* New mission (split button) and Search only exist in Mission mode. */}
      {view === "mission" && (
        <div className="mb-1.5 flex h-7 items-center rounded-md border border-app-line/10 bg-app-surface text-[12px] text-app-fg">
          <span className="flex min-w-0 flex-1 items-center gap-2 px-2">
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.newMission}</span>
          </span>
          <span className="flex h-full w-6 items-center justify-center border-l border-app-line/10 text-app-muted">
            <ChevronDown className="h-3 w-3" />
          </span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-0.5 rounded-md border border-app-line/10 p-0.5 text-[11px]">
        {(["mission", "board"] as const).map((v) => (
          <span
            key={v}
            className={cn(
              "flex h-6 min-w-0 items-center justify-center gap-1.5 rounded px-1",
              v === view ? "bg-app-segment text-app-fg" : "text-app-muted",
            )}
          >
            {v === "mission" ? <MessagesSquare className="h-3 w-3 shrink-0" /> : <LayoutGrid className="h-3 w-3 shrink-0" />}
            <span className="truncate">{v === "mission" ? t.modeMission : t.modeBoard}</span>
          </span>
        ))}
      </div>
      {view === "mission" && (
        <div className={cn(row, "mt-1 text-app-muted")}>
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{t.search}</span>
        </div>
      )}
      <div className="-mx-2.5 my-2 h-px bg-app-line/10" />
      <p className="truncate px-2 pb-1 text-[11px] text-app-muted">{t.workspace}</p>
      {([
        ["Loops", "loops", Workflow],
        ["Plugins", "plugins", Puzzle],
      ] as const).map(([id, label, Icon]) => (
        <div
          key={id}
          className={cn(row, active === id ? "bg-app-segment text-app-fg shadow-[inset_2px_0_hsl(var(--app-fg))]" : "text-app-muted")}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{t[label]}</span>
        </div>
      ))}
      <div className="-mx-2.5 my-2 h-px bg-app-line/10" />
      <p className="flex items-center justify-between gap-2 px-2 pb-1 text-[11px] text-app-muted">
        <span className="truncate">{t.projects}</span>
        {view === "mission" && <ListFilter className="h-3 w-3 shrink-0" />}
      </p>
    </>
  );

  if (projects) {
    // Interactive projects: the column is pinned to the window's height so a
    // growing list scrolls inside the sidebar instead of stretching the window.
    return (
      <aside className="relative hidden w-[188px] shrink-0 border-r border-app-line/10 bg-app-sidebar md:block">
        <div className="absolute inset-0 flex flex-col p-2.5">
          <div aria-hidden="true" className="shrink-0">
            {top}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">{projects}</div>
        </div>
      </aside>
    );
  }

  // A workspace area (Loops, Plugins) or Analytics takes the selection away from the project row.
  const projectActive = active === null;
  // Projects the visitor added in the Projects scene follow the sample one, as inactive rows.
  const extras = world.projects.slice(0, MAX_EXTRA_PROJECTS);
  const list = (
    <>
      {top}
      <div
        className={cn(
          row,
          projectActive ? "bg-app-segment text-app-fg shadow-[inset_2px_0_hsl(var(--app-fg))]" : "text-app-muted",
        )}
      >
        <FolderOpen className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{WORLD_PROJECT}</span>
      </div>
      {mission && view === "mission" && (
        <div className={cn(row, "ml-3 gap-2 bg-app-line/5 text-app-fg")}>
          <MessageSquare className="h-3 w-3 shrink-0 text-app-muted" />
          <span className="min-w-0 flex-1 truncate">{mission}</span>
          {/* The app's compact relative time is not localized. */}
          <span className="shrink-0 text-[10px] text-app-muted">now</span>
        </div>
      )}
      {extras.map((name) => (
        <div key={name} className={cn(row, "text-app-muted")}>
          <FolderOpen className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{name}</span>
        </div>
      ))}
      <div className={cn(row, "text-app-muted")}>
        <Plus className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{t.addProject}</span>
      </div>
    </>
  );

  if (extras.length > 0) {
    // Extra rows never stretch the window: the column is pinned to its height and clips.
    return (
      <aside className="relative hidden w-[188px] shrink-0 border-r border-app-line/10 bg-app-sidebar md:block" aria-hidden="true">
        <div className="absolute inset-0 overflow-hidden p-2.5">{list}</div>
      </aside>
    );
  }
  return (
    <aside
      className="hidden w-[188px] shrink-0 flex-col border-r border-app-line/10 bg-app-sidebar p-2.5 md:flex"
      aria-hidden="true"
    >
      {list}
    </aside>
  );
}

export type Tone = "primary" | "intent" | "success" | "info" | "warning" | "danger" | "review" | "violet" | "highlight" | "muted";

const TONE: Record<Tone, { text: string; border: string; bg: string; dot: string }> = {
  primary: { text: "text-app-primary", border: "border-app-primary/40", bg: "bg-app-primary/10", dot: "bg-app-primary" },
  intent: { text: "text-app-intent", border: "border-app-intent/40", bg: "bg-app-intent/10", dot: "bg-app-intent" },
  success: { text: "text-app-success", border: "border-app-success/40", bg: "bg-app-success/10", dot: "bg-app-success" },
  info: { text: "text-app-info", border: "border-app-info/40", bg: "bg-app-info/10", dot: "bg-app-info" },
  warning: { text: "text-app-warning", border: "border-app-warning/40", bg: "bg-app-warning/10", dot: "bg-app-warning" },
  danger: { text: "text-app-danger", border: "border-app-danger/40", bg: "bg-app-danger/10", dot: "bg-app-danger" },
  review: { text: "text-app-review", border: "border-app-review/40", bg: "bg-app-review/10", dot: "bg-app-review" },
  violet: { text: "text-app-violet", border: "border-app-violet/40", bg: "bg-app-violet/10", dot: "bg-app-violet" },
  highlight: { text: "text-app-highlight", border: "border-app-highlight/40", bg: "bg-app-highlight/10", dot: "bg-app-highlight" },
  muted: { text: "text-app-muted", border: "border-app-line/10", bg: "bg-app-line/5", dot: "bg-app-muted" },
};

/** Badge borders sit at 30% of the tone (desktop `badge.tsx`); neutral ones use the hairline. */
const PILL_BORDER: Record<Tone, string> = {
  primary: "border-app-primary/30",
  intent: "border-app-intent/30",
  success: "border-app-success/30",
  info: "border-app-info/30",
  warning: "border-app-warning/30",
  danger: "border-app-danger/30",
  review: "border-app-review/30",
  violet: "border-app-violet/30",
  highlight: "border-app-highlight/30",
  muted: "border-app-line/10",
};

export function toneClasses(tone: Tone) {
  return TONE[tone];
}

/** Status pill: 6px lamp + label, transparent fill, 30% border (desktop `badge.tsx`). */
export function StatusPill({ tone, children, dot = true, live = false, className }: { tone: Tone; children: ReactNode; dot?: boolean; live?: boolean; className?: string }) {
  const t = TONE[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium",
        t.text,
        PILL_BORDER[tone],
        className,
      )}
    >
      {dot && <LiveDot tone={tone} live={live} small />}
      {children}
    </span>
  );
}

export function LiveDot({ tone, live = true, small = false }: { tone: Tone; live?: boolean; small?: boolean }) {
  const t = TONE[tone];
  const size = small ? "h-1.5 w-1.5" : "h-2 w-2";
  return (
    <span className={cn("relative inline-flex", size)} aria-hidden="true">
      {live && <span className={cn("absolute inset-0 hidden rounded-full motion-safe:block motion-safe:animate-[lamp-ring_2s_cubic-bezier(0.16,1,0.3,1)_infinite]", t.dot)} />}
      <span className={cn("relative inline-flex rounded-full", size, t.dot)} />
    </span>
  );
}

/**
 * Desktop `RailTrack`: a hairline with a gradient pill (white to the rail's
 * violet in graphite). While running without `progress` the pill travels the
 * line; with `progress` (0–1) it sits at that point of it.
 */
export function RailTrack({ running, progress, className }: { running: boolean; progress?: number; className?: string }) {
  const determinate = progress !== undefined;
  const pct = determinate ? Math.min(1, Math.max(0, progress)) * 100 : 0;
  return (
    <div className={cn("relative h-3 w-full min-w-8 [container-type:inline-size]", className)}>
      <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-app-line/10" aria-hidden="true" />
      {determinate && (
        <div
          aria-hidden="true"
          className="absolute top-1/2 h-1.5 w-8 -translate-y-1/2 rounded-full bg-gradient-to-r from-app-primary to-app-violet transition-[left] duration-200 ease-out"
          style={{ left: `calc(${pct}% - ${pct / 100} * 2rem)` }}
        />
      )}
      {running && !determinate && (
        <div
          aria-hidden="true"
          className="absolute left-0 top-1/2 -mt-[3px] h-1.5 w-8 rounded-full bg-gradient-to-r from-app-primary to-app-violet motion-safe:animate-[rail-travel_1.6s_cubic-bezier(0.22,0.9,0.25,1)_infinite]"
        />
      )}
    </div>
  );
}

export type RailMarkState = "idle" | "travel" | "arrive";

/**
 * Desktop `RailMark`, the Specrails mark inside the app: the spec pill with an
 * arrow cut through it in negative space, flat in the foreground colour. At
 * 28px or less it switches to the heavier geometry so the cut stays legible.
 * `travel` loops the arrow through the pill; `arrive` runs it once into rest.
 */
export function RailMark({ size = 48, state = "idle", className }: { size?: number; state?: RailMarkState; className?: string }) {
  const id = useId().replace(/:/g, "");
  const maskId = `railmark-cut-${id}`;
  const small = size <= 28;
  const pill = small ? { y: 201, height: 112, rx: 56 } : { y: 217, height: 80, rx: 40 };
  return (
    <svg
      viewBox="64 197 384 120"
      width={size}
      height={Math.round((size * 120) / 384)}
      aria-hidden="true"
      focusable="false"
      data-state={state}
      className={cn("shrink-0", className)}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="64" y="197" width="384" height="120">
          <rect x="80" y={pill.y} width="352" height={pill.height} rx={pill.rx} fill="#fff" />
          <polyline
            className={cn(
              state === "travel" && "motion-safe:animate-[mark-travel_3.4s_linear_infinite]",
              state === "arrive" && "motion-safe:animate-[mark-arrive_640ms_cubic-bezier(0.22,0.9,0.25,1)_forwards]",
            )}
            points="222,177 302,257 222,337"
            fill="none"
            stroke="#000"
            strokeWidth={small ? 44 : 28}
          />
        </mask>
      </defs>
      <rect x="80" y={pill.y} width="352" height={pill.height} rx={pill.rx} className="fill-app-fg" mask={`url(#${maskId})`} />
    </svg>
  );
}

/** Small primary/outline buttons matching the desktop control style. */
export function AppButton({
  children,
  variant = "outline",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-app-primary text-app-bg hover:bg-app-primary/90",
        variant === "outline" && "border border-app-line/10 text-app-fg hover:bg-app-surface",
        variant === "ghost" && "text-app-fg hover:bg-app-segment",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
