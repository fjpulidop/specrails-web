import type { ReactNode } from "react";
import {
  BarChart3,
  Folder,
  LayoutGrid,
  MessageSquare,
  Plus,
  Puzzle,
  Repeat,
  Search,
  Settings,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Faithful, lightweight replicas of the Specrails Desktop chrome, used by the
 * interactive landing demos. Colors come from the `app-*` tokens, which mirror
 * the desktop client's `[data-theme="specrails"]` theme. These components are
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
  className?: string;
  children: ReactNode;
}

export function AppWindow({
  title,
  bare,
  view = "mission",
  active = null,
  mission,
  projects,
  className,
  children,
}: AppWindowProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[14px] border border-app-line/15 bg-app-bg text-app-fg shadow-glow-brand",
        "font-[system-ui] antialiased",
        className,
      )}
    >
      <div className="flex h-9 items-center gap-2 border-b border-app-line/10 bg-app-chrome px-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-app-traffic-red" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-yellow" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-green" />
        </span>
        <div className="flex flex-1 justify-center">
          {title ? (
            <span className="text-xs text-app-muted">{title}</span>
          ) : view !== "board" ? null : (
            /* The project search pill only exists in Board mode; Mission mode has a clean title bar. */
            <span className="flex h-6 w-56 max-w-[60%] items-center justify-center gap-1.5 rounded-md border border-app-line/10 bg-app-card text-xs text-app-fg">
              <Search className="h-3 w-3 text-app-muted" aria-hidden="true" />
              my-saas-app
              <kbd className="ml-1 font-sans text-[10px] text-app-muted">⌘K</kbd>
            </span>
          )}
        </div>
        <span className="w-12" aria-hidden="true" />
      </div>
      <div className="flex min-h-0">
        {!bare && <AppSidebar view={view} active={active} mission={mission} projects={projects} />}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

function AppSidebar({
  view,
  active,
  mission,
  projects,
}: {
  view: SidebarView;
  active: SidebarItem;
  mission?: string;
  projects?: ReactNode;
}) {
  const row = "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px]";
  const top = (
    <>
      <div className={cn(row, "border border-app-primary/35 bg-app-primary/10 text-app-primary")}>
        <Plus className="h-3.5 w-3.5" /> New Mission
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1 rounded-md border border-app-line/10 p-0.5 text-[12px]">
        {(["mission", "board"] as const).map((v) => (
          <span
            key={v}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded py-1",
              v === view ? "bg-app-surface text-app-fg" : "text-app-muted",
            )}
          >
            {v === "mission" ? <MessageSquare className="h-3 w-3" /> : <LayoutGrid className="h-3 w-3" />}
            {v === "mission" ? "Mission" : "Board"}
          </span>
        ))}
      </div>
      <div className={cn(row, "mt-1 text-app-muted")}>
        <Search className="h-3.5 w-3.5" /> Search
      </div>
      <div className="my-2 h-px bg-app-line/10" />
      <p className="px-2.5 pb-1 text-[11px] text-app-muted">Workspace</p>
      {([
        ["Loops", Repeat],
        ["Plugins", Puzzle],
      ] as const).map(([label, Icon]) => (
        <div key={label} className={cn(row, active === label ? "bg-app-surface text-app-fg" : "text-app-soft")}>
          <Icon className={cn("h-3.5 w-3.5", active === label ? "text-app-primary" : "text-app-muted")} />
          {label}
        </div>
      ))}
      <div className="my-2 h-px bg-app-line/10" />
    </>
  );
  const bottom = (
    <>
      <div className={cn(row, active === "Analytics" ? "bg-app-surface text-app-fg" : "text-app-soft")}>
        <BarChart3 className={cn("h-3.5 w-3.5", active === "Analytics" ? "text-app-primary" : "text-app-muted")} />
        All-projects analytics
      </div>
      <div className={cn(row, "text-app-soft")}>
        <Smartphone className="h-3.5 w-3.5 text-app-muted" /> Companion
      </div>
      <div className={cn(row, "text-app-soft")}>
        <Settings className="h-3.5 w-3.5 text-app-muted" /> App settings
      </div>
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
          <div aria-hidden="true" className="shrink-0 space-y-0.5 pt-2">
            {bottom}
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="hidden w-[188px] shrink-0 flex-col border-r border-app-line/10 bg-app-sidebar p-2.5 md:flex"
      aria-hidden="true"
    >
      {top}
      <p className="px-2.5 pb-1 text-[11px] text-app-muted">Projects</p>
      <div className={cn(row, "relative bg-app-surface text-app-fg")}>
        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded bg-app-primary" />
        <Folder className="h-3.5 w-3.5 text-app-primary" /> my-saas-app
      </div>
      {mission && (
        <div className={cn(row, "ml-2 bg-app-line/5 text-app-fg")}>
          <MessageSquare className="h-3 w-3 shrink-0 text-app-primary" />
          <span className="truncate">{mission}</span>
        </div>
      )}
      <div className="mt-auto space-y-0.5 pt-6">{bottom}</div>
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
  muted: { text: "text-app-muted", border: "border-app-line/15", bg: "bg-app-line/5", dot: "bg-app-muted" },
};

export function toneClasses(tone: Tone) {
  return TONE[tone];
}

/** Status pill: dot + label, transparent fill, 40% border (desktop `badge.tsx`). */
export function StatusPill({ tone, children, dot = true, live = false, className }: { tone: Tone; children: ReactNode; dot?: boolean; live?: boolean; className?: string }) {
  const t = TONE[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium",
        t.text,
        t.border,
        t.bg,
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
      {live && <span className={cn("absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping", t.dot)} />}
      <span className={cn("relative inline-flex rounded-full", size, t.dot)} />
    </span>
  );
}

/** The travelling gradient pill of a running rail (desktop RailTrack). */
export function RailTrack({ running, progress, className }: { running: boolean; progress?: number; className?: string }) {
  return (
    <div className={cn("relative h-1 overflow-hidden rounded-full bg-app-line/10", className)}>
      {progress !== undefined && (
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-app-primary to-app-violet transition-[width] duration-500"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      )}
      {running && progress === undefined && (
        <div className="absolute inset-y-0 w-10 rounded-full bg-gradient-to-r from-app-primary to-app-violet motion-safe:animate-[demo-rail_1.6s_cubic-bezier(0.22,0.9,0.25,1)_infinite]" />
      )}
    </div>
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
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-app-primary text-app-bg hover:brightness-110",
        variant === "outline" && "border border-app-line/15 text-app-fg hover:border-app-primary/50 hover:bg-app-primary/5",
        variant === "ghost" && "text-app-muted hover:bg-app-line/5 hover:text-app-fg",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
