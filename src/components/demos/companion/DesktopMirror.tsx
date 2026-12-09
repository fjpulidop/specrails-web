import { useRef, useState, type ReactNode } from "react";
import {
  Check,
  Eye,
  ExternalLink,
  FolderOpen,
  GitBranch,
  GitPullRequest,
  LoaderCircle,
  MessagesSquare,
  PauseCircle,
  Play,
  Smartphone,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { AppWindow, LiveDot, RailTrack, StatusPill, type Tone } from "@/components/demos/AppFrame";
import { en, loaders } from "@/components/demos/i18n/companion-mirror";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { usePulse, type MirrorState } from "./mirror";
import { MOMENTS, type MomentId } from "./model";
import { MISSION_TITLE, PR_ID, PROJECT } from "./screens";

/*
 * Specrails Desktop as the phone sees it: one compact window whose four rows
 * are the four things the phone decides — a delivery, an agent's question, a
 * live mission and a failed run. Nothing here has state of its own: every row
 * derives from the phone replica's state, so a tap on the phone is a change
 * on Desktop. The window's chrome uses the Desktop client's own strings in the
 * site's language; what people wrote (messages, the question) follows the phone.
 */

const SWAP = "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-300";
const pill = "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium";
const chipPrimary = "inline-flex shrink-0 items-center gap-1 rounded-md bg-app-primary px-2 py-0.5 text-[11px] font-medium text-app-bg";
const chipOutline =
  "inline-flex shrink-0 items-center gap-1 rounded-md border border-app-line/15 px-2 py-0.5 text-[11px] font-medium text-app-muted";

function Row({
  moment,
  mirror,
  shown,
  fromPhone,
  lead,
  name,
  detail,
  children,
}: {
  moment: MomentId;
  /** First line: what the row is. */
  lead: ReactNode;
  name: string;
  detail: string;
  mirror: MirrorState;
  /** The row the compact (phone-width) window shows. */
  shown: MomentId;
  fromPhone: string;
  children: ReactNode;
}) {
  const flash = useRef<HTMLSpanElement>(null);
  const arrived = mirror.sent?.moment === moment ? mirror.sent.id : null;
  usePulse(flash, arrived, [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], 1100);
  const focused = mirror.focus === moment;
  return (
    <li
      data-moment={moment}
      data-focused={focused || undefined}
      data-from-phone={mirror.decided[moment] || undefined}
      className={cn(
        "relative px-3 py-2.5",
        shown === moment ? "motion-safe:max-md:animate-in motion-safe:max-md:fade-in-0 motion-safe:max-md:duration-300" : "max-md:hidden",
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute inset-0 hidden bg-app-line/5 shadow-[inset_2px_0_hsl(var(--app-fg))] transition-opacity duration-300 md:block",
          focused ? "opacity-100" : "opacity-0",
        )}
        aria-hidden="true"
      />
      <span ref={flash} className="pointer-events-none absolute inset-0 bg-app-info/15 opacity-0" aria-hidden="true" />
      <div className="relative">
        <p className="flex h-5 min-w-0 items-center gap-2 text-xs">
          {lead}
          <span className="shrink-0 font-medium text-app-fg">{name}</span>
          <span className="min-w-0 flex-1 truncate text-app-muted">{detail}</span>
          {mirror.decided[moment] ? (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border border-app-info/30 px-1.5 py-0.5 text-[10px] font-medium leading-none text-app-info",
                "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-90 motion-safe:duration-300",
              )}
            >
              <Smartphone className="h-2.5 w-2.5" aria-hidden="true" />
              {fromPhone}
            </span>
          ) : null}
        </p>
        {children}
      </div>
    </li>
  );
}

/** Second line of a row: its state, at a fixed height so a change never moves the layout. */
function Line({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <div key={id} className={cn("mt-1.5 flex h-6 min-w-0 items-center gap-1.5 overflow-hidden", SWAP, className)}>
      {children}
    </div>
  );
}

function Lamp({ tone, live }: { tone: Tone | "idle"; live?: boolean }) {
  if (tone === "idle") return <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-app-muted" aria-hidden="true" />;
  return (
    <span className="inline-flex shrink-0 items-center">
      <LiveDot tone={tone} live={live} small />
    </span>
  );
}

function Step({ name, state }: { name: string; state: "done" | "failed" | "running" }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-app-muted">
      {state === "done" ? (
        <Check className="h-3 w-3 text-app-success" aria-hidden="true" />
      ) : state === "failed" ? (
        <X className="h-3 w-3 text-app-danger" aria-hidden="true" />
      ) : (
        <LoaderCircle className="h-3 w-3 text-app-info motion-safe:animate-spin" aria-hidden="true" />
      )}
      <span className={cn(state === "failed" && "text-app-danger", state === "running" && "text-app-info")}>{name}</span>
    </span>
  );
}

const LAMP_TONE: Record<MomentId, (mirror: MirrorState) => Tone> = {
  delivery: () => "review",
  inbox: (mirror) => (mirror.question === "waiting" ? "warning" : "info"),
  mission: (mirror) => (mirror.mission.state === "ready" ? "review" : mirror.mission.state === "working" ? "info" : "muted"),
  recover: (mirror) => (mirror.run === "failed" ? "danger" : "info"),
};

interface DesktopMirrorProps {
  mirror: MirrorState;
  /** Accessible name of the window. */
  label: string;
  /** Mark on a row decided from the phone. */
  fromPhone: string;
  className?: string;
}

export function DesktopMirror({ mirror, label, fromPhone, className }: DesktopMirrorProps) {
  const reducedMotion = useReducedMotion();
  const d = useReplicaText(en, loaders);
  // At phone width the window shows one row: the one the phone is on, or the last one it was on.
  const [shown, setShown] = useState<MomentId>(mirror.focus ?? "delivery");
  if (mirror.focus && mirror.focus !== shown) setShown(mirror.focus);
  const row = { mirror, shown, fromPhone };
  const { mission } = mirror;

  return (
    <div role="group" aria-label={label} className={className}>
      <AppWindow bare title="Specrails Desktop">
        <div className="flex h-8 items-center gap-2 border-b border-app-line/10 bg-app-sidebar px-3 text-[11px] text-app-muted">
          <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate text-app-fg">{PROJECT}</span>
          {/* Phone width: one lamp per row, so the rows that are not shown still read. */}
          <span className="flex items-center gap-1.5 md:hidden" aria-hidden="true">
            {MOMENTS.map((moment) => (
              <span
                key={moment}
                className={cn("flex h-3 w-3 items-center justify-center rounded-full", shown === moment && "bg-app-line/15")}
              >
                <LiveDot tone={LAMP_TONE[moment](mirror)} live={false} small />
              </span>
            ))}
          </span>
          <StatusPill tone="success" dot={false} className="border-app-line/10">
            <Smartphone className="h-3 w-3" aria-hidden="true" />
            {d.paired}
          </StatusPill>
        </div>
        <ul className="divide-app-line/10 max-md:min-h-[5.75rem] md:divide-y">
          <Row moment="delivery" {...row} lead={<Lamp tone="idle" />} name={fmt(d.railName, { n: 2 })} detail="Rate-limit the password reset endpoint">
            {mirror.delivery === "review" ? (
              <Line id="review">
                <span className={cn(pill, "border-app-review/30 text-app-review")}>
                  <GitBranch className="h-3 w-3" aria-hidden="true" />
                  <span className="tabular-nums">#14</span>
                  <span aria-hidden="true">·</span>
                  {d.readyForReview}
                </span>
                <span className="hidden shrink-0 items-center gap-1 rounded-md border border-app-primary/40 bg-app-primary/10 px-2 py-0.5 text-[11px] font-medium text-app-primary xl:inline-flex">
                  <Eye className="h-3 w-3" aria-hidden="true" /> {d.review}
                </span>
                <span className={chipOutline}>
                  <GitPullRequest className="h-3 w-3" aria-hidden="true" /> {d.createPr}
                </span>
              </Line>
            ) : (
              <Line id="draft">
                <span className={cn(pill, "border-app-review/30 text-app-review")}>
                  <GitPullRequest className="h-3 w-3" aria-hidden="true" />
                  <span className="tabular-nums">#14</span>
                  <span aria-hidden="true">·</span>
                  {d.draftPr}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-app-info/30 bg-app-info/10 px-1.5 py-0.5 font-mono text-[11px] text-app-info">
                  #{PR_ID}
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <span className={chipPrimary}>{d.publish}</span>
              </Line>
            )}
          </Row>

          <Row
            moment="inbox"
            {...row}
            lead={<Lamp tone={mirror.question === "waiting" ? "warning" : "info"} live={mirror.question === "running" && !reducedMotion} />}
            name={fmt(d.railName, { n: 3 })}
            detail="Add dark mode toggle"
          >
            {mirror.question === "waiting" ? (
              <Line id="waiting">
                <span className={cn(pill, "border-app-warning/30 text-app-warning")}>
                  <PauseCircle className="h-3 w-3" aria-hidden="true" />
                  <span className="tabular-nums">#12</span>
                  <span aria-hidden="true">·</span>
                  {d.waitingAnswer}
                </span>
              </Line>
            ) : (
              <Line id="running">
                <span className={cn(pill, "border-app-info/30 text-app-info")}>
                  <span className="tabular-nums">#12</span>
                  <span aria-hidden="true">·</span>
                  {d.running}
                </span>
                <RailTrack running={!reducedMotion} progress={reducedMotion ? 0.45 : undefined} className="w-12 shrink-0" />
                <span className="min-w-0 truncate text-[11px] text-app-muted">{mirror.answer}</span>
              </Line>
            )}
          </Row>

          <Row
            moment="mission"
            {...row}
            lead={<MessagesSquare className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />}
            name={d.mission}
            detail={MISSION_TITLE}
          >
            <div className="mt-1.5 space-y-1 text-[11px] leading-5">
              <p key={mission.turn} className={cn("flex h-5 min-w-0 items-center gap-1.5", mission.fromPhone && "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-3 motion-safe:duration-500")}>
                {mission.fromPhone ? (
                  <Smartphone className="h-3 w-3 shrink-0 text-app-info" aria-hidden="true" />
                ) : (
                  <span className="shrink-0 text-app-muted">{d.you}</span>
                )}
                <span className="min-w-0 truncate rounded-md bg-app-surface px-1.5 text-app-fg">{mission.user}</span>
              </p>
              <p className="flex h-5 min-w-0 items-center gap-1.5">
                {mission.state === "ready" ? (
                  <span className={cn(pill, "border-app-review/30 py-0 text-app-review")}>{d.readyForReview}</span>
                ) : mission.live ? (
                  <LoaderCircle className="h-3 w-3 shrink-0 text-app-info motion-safe:animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
                )}
                <span className="min-w-0 truncate text-app-muted">{mission.agent}</span>
              </p>
            </div>
          </Row>

          <Row
            moment="recover"
            {...row}
            lead={<Workflow className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />}
            name="Intent → Spec"
            detail="#9"
          >
            {mirror.run === "failed" ? (
              <Line id="failed" className="gap-2.5">
                <span className={cn(pill, "border-app-danger/30 text-app-danger")}>{d.failed}</span>
                <Step name="derive" state="done" />
                <Step name="tag" state="done" />
                <Step name="check" state="failed" />
                <span className={cn(chipPrimary, "ml-auto")}>
                  <Play className="h-3 w-3" aria-hidden="true" /> {d.continue}
                </span>
              </Line>
            ) : (
              <Line id="resumed" className="gap-2.5">
                <span className={cn(pill, "border-app-info/30 text-app-info")}>{d.running}</span>
                <Step name="derive" state="done" />
                <Step name="tag" state="done" />
                <Step name="check" state="running" />
                <RailTrack running={!reducedMotion} progress={reducedMotion ? 0.7 : undefined} className="min-w-6 flex-1" />
              </Line>
            )}
          </Row>
        </ul>
      </AppWindow>
    </div>
  );
}

export default DesktopMirror;
