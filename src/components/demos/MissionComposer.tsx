import type { ReactNode } from "react";
import { Activity, Brain, ChevronDown, Eye, Flame, Folder, GitBranch, ListTree, Pencil, Plus, SendHorizontal, Square, Zap } from "lucide-react";
import { en, loaders, type ChromeText } from "@/components/demos/i18n/chrome";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { cn } from "@/lib/utils";

/*
 * Replica of the Specrails Desktop mission composer (`AgentComposer`): the
 * rounded panel with the editor on top and one toolbar row below — add
 * context (+), the permission level, the project (new missions only), the
 * model with its effort, and the round Send button — plus the git strip under
 * it (`AgentGitBar`). Class values mirror the desktop markup one to one,
 * mapped onto the `app-*` tokens. Presentational: each demo owns its state.
 */

export type ComposerTier = "observe" | "edit" | "operate" | "autonomous";

/** Desktop `AgentTierChip`: icon and tone per permission level. */
const TIERS: Record<ComposerTier, { level: number; label: keyof ChromeText; desc: keyof ChromeText; Icon: typeof Eye; tone: string; bar: string }> = {
  observe: { level: 0, label: "tierObserve", desc: "tierObserveDesc", Icon: Eye, tone: "text-app-muted", bar: "bg-app-muted" },
  edit: { level: 1, label: "tierEdit", desc: "tierEditDesc", Icon: Pencil, tone: "text-app-info", bar: "bg-app-info" },
  operate: { level: 2, label: "tierOperate", desc: "tierOperateDesc", Icon: Zap, tone: "text-app-warning", bar: "bg-app-warning" },
  autonomous: { level: 3, label: "tierAutonomous", desc: "tierAutonomousDesc", Icon: Flame, tone: "text-app-danger", bar: "bg-app-danger" },
};

/*
 * The desktop composer is a container: under 640px it folds its labels into
 * icons. The replica window is a scaled-down desktop, so it folds at 420px.
 */
export interface MissionComposerProps {
  /**
   * The editor. Pass a real `<input>`/`<textarea>` for an interactive demo, or
   * text for a scripted one. Leave empty to show the placeholder.
   */
  children?: ReactNode;
  /** Defaults to the app's "What's the mission?" in the site's language. A given string is shown as is. */
  placeholder?: string;
  tier?: ComposerTier;
  /** Project selector: only a mission nobody has written in yet shows it. */
  project?: string | null;
  /**
   * The mission has turns: Processes and Resources join the toolbar and the
   * context-usage ring sits before the model. Pass the share of context used (0–1).
   */
  contextUsage?: number;
  model?: string;
  /** Defaults to the app's "Medium" in the site's language. A given string is shown as is. */
  effort?: string;
  /** A turn is running: Stop appears and Send turns into "Queue message". */
  streaming?: boolean;
  canSend?: boolean;
  onSend?: () => void;
  onStop?: () => void;
  /** Extra toolbar controls after the permission level (e.g. an Intent toggle). */
  tools?: ReactNode;
  /** Git strip under the panel. Omit to hide it. */
  branch?: string;
  dirty?: boolean;
  commit?: { sha: string; subject: string };
  className?: string;
}

export function MissionComposer({
  children,
  placeholder: placeholderProp,
  tier = "autonomous",
  project,
  contextUsage,
  model = "Claude Sonnet 5.5",
  effort: effortProp,
  streaming = false,
  canSend = false,
  onSend,
  onStop,
  tools,
  branch,
  dirty = false,
  commit,
  className,
}: MissionComposerProps) {
  const text = useReplicaText(en, loaders);
  const placeholder = placeholderProp ?? text.composerPlaceholder;
  const effort = effortProp ?? text.effortMedium;
  const t = TIERS[tier];
  const started = contextUsage !== undefined;
  const usage = Math.min(1, Math.max(0, contextUsage ?? 0));
  const empty = children === undefined || children === null || children === "";
  const chip = "flex h-8 shrink-0 items-center gap-1.5 px-1.5 py-1 text-[13px]";
  return (
    <div className={cn("shrink-0 [container-type:inline-size]", className)}>
      <div className="relative flex flex-col gap-2 rounded-[14px] border border-app-line/[0.06] bg-app-card px-3 py-3 shadow-[0_6px_16px_-4px_hsl(0_0%_0%/0.45),inset_0_1px_0_hsl(var(--app-line)/0.04)] transition-colors focus-within:border-app-primary/50 focus-within:ring-1 focus-within:ring-app-primary/20">
        <div className="min-h-10 min-w-0 whitespace-pre-wrap break-words text-[13px] leading-5 text-app-fg">
          {empty ? <span className="text-app-muted">{placeholder}</span> : children}
        </div>
        <div className="flex w-full items-center gap-1">
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-app-muted"
            title={text.addContext}
            aria-hidden="true"
          >
            <Plus className="h-4 w-4" />
          </span>
          <span className={cn(chip, "rounded-full font-medium", t.tone)} title={text[t.desc]}>
            <span className="flex flex-col items-center gap-0.5">
              <t.Icon className="h-4 w-4" aria-hidden="true" />
              <span className={"flex gap-px [@container(min-width:500px)]:hidden"} aria-hidden="true">
                {[0, 1, 2, 3].map((level) => (
                  <span key={level} className={cn("h-0.5 w-1 rounded-full", level <= t.level ? t.bar : "bg-app-line/15")} />
                ))}
              </span>
            </span>
            <span className={"hidden [@container(min-width:500px)]:inline"} aria-hidden="true">{text[t.label]}</span>
            <span className="sr-only">{text[t.label]}</span>
          </span>
          {started &&
            ([
              ["processes", ListTree],
              ["resources", Activity],
            ] as const).map(([label, Icon]) => (
              <span key={label} className="inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-1.5 text-[13px] text-app-muted" aria-hidden="true">
                <Icon className="h-4 w-4 shrink-0" />
                <span className={"hidden [@container(min-width:620px)]:inline"}>{text[label]}</span>
              </span>
            ))}
          {tools}
          {project && (
            <span className={cn(chip, "min-w-0 rounded-md font-medium text-app-fg")}>
              <Folder className="h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
              <span className={"max-w-20 truncate [@container(max-width:419.98px)]:hidden"}>{project}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
            </span>
          )}
          <div className="ml-auto flex min-w-0 max-w-[68%] items-center gap-1">
            {started && (
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-app-muted" title={fmt(text.contextUsed, { percent: Math.round(usage * 100) })}>
                <svg viewBox="0 0 16 16" className="h-4 w-4 -rotate-90" aria-hidden="true">
                  <circle cx="8" cy="8" r="6" fill="none" strokeWidth="2" className="stroke-app-line/15" />
                  <circle cx="8" cy="8" r="6" fill="none" strokeWidth="2" strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.round(usage * 100)} 100`} className="stroke-current" />
                </svg>
              </span>
            )}
            <span className="flex h-8 min-w-0 items-center gap-1 rounded-full px-2 py-1 text-[13px]" title={`${model} ${effort}`}>
              <Brain className={"hidden h-4 w-4 text-app-fg [@container(max-width:419.98px)]:block"} aria-hidden="true" />
              <span className={"truncate text-app-fg [@container(max-width:419.98px)]:hidden"}>{model}</span>
              <span className={"shrink-0 text-app-muted [@container(max-width:419.98px)]:hidden"}>{effort}</span>
              <ChevronDown className={"h-3 w-3 shrink-0 text-app-muted [@container(max-width:419.98px)]:hidden"} aria-hidden="true" />
              <span className="sr-only">{`${model} ${effort}`}</span>
            </span>
            {streaming && (
              <button
                type="button"
                onClick={onStop}
                aria-label={text.stop}
                title={text.stop}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-app-danger p-1.5 text-app-bg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-danger/50"
              >
                <Square className="h-4 w-4" fill="currentColor" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onSend}
              disabled={!canSend}
              aria-label={streaming ? text.queueMessage : text.send}
              title={streaming ? text.queueMessage : text.sendHint}
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full p-1.5 text-app-bg transition-opacity hover:opacity-90",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 disabled:cursor-not-allowed disabled:opacity-40",
                streaming ? "bg-app-info" : "bg-app-primary",
              )}
            >
              <SendHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      {branch && (
        <div className="mt-1.5 flex min-w-0 items-center gap-2 px-1 text-xs text-app-muted">
          <span className="flex max-w-[220px] shrink-0 items-center gap-1.5 rounded-md border border-app-line/5 bg-app-card/60 px-1.5 py-0.5 text-app-fg" title={text.gitBranch}>
            <GitBranch className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
            <span className="min-w-0 truncate">{branch}</span>
            {dirty && <span className="-ml-1 shrink-0 text-app-warning">*</span>}
            <ChevronDown className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
          </span>
          {dirty && <span role="img" aria-label={text.gitDirty} title={text.gitDirty} className="h-1.5 w-1.5 shrink-0 rounded-full bg-app-warning" />}
          {commit && (
            <span className="min-w-0 flex-1 truncate">
              <span className="font-mono">{commit.sha}</span> · {commit.subject}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default MissionComposer;
