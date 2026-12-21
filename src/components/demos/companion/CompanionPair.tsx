import { useTheme } from "@/hooks/useTheme";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, CircleHelp, GitPullRequestArrow, MessagesSquare, RotateCcw, type LucideIcon } from "lucide-react";
import { CompanionControls, CompanionPhone } from "@/components/demos/CompanionDemo";
import { cn } from "@/lib/utils";
import { AppWindow } from "../AppFrame";
import { DesktopMirror } from "./DesktopMirror";
import { deriveMirror, usePulse } from "./mirror";
import { MOMENTS, type MomentId } from "./model";
import { useCompanionDemo } from "./useCompanionDemo";

/*
 * The one idea of the Companion section, playable: the phone decides and
 * Specrails Desktop does the work. The phone replica and the Desktop window
 * share one state (the phone's), a short link between them lights up when a
 * decision travels, and four triggers open the four moments worth trying.
 */

export interface CompanionPairLabels {
  phone: string;
  desktop: string;
  fromPhone: string;
  auto: string;
  manual: string;
  replay: string;
  hint: string;
  /** Heading of the four triggers. */
  tryTitle: string;
}

export interface CompanionTry {
  title: string;
  line: string;
}

export const MOMENT_ICONS: Record<MomentId, LucideIcon> = {
  delivery: GitPullRequestArrow,
  inbox: CircleHelp,
  mission: MessagesSquare,
  recover: RotateCcw,
};

/** The decision leaving the phone: a spark that runs along the link, towards Desktop. */
function Link({ sent }: { sent: number | null }) {
  const across = useRef<HTMLSpanElement>(null);
  const down = useRef<HTMLSpanElement>(null);
  const fade = (to: string): Keyframe[] => [
    { transform: "translate(0, 0)", opacity: 0 },
    { opacity: 1, offset: 0.2 },
    { opacity: 1, offset: 0.75 },
    { transform: to, opacity: 0 },
  ];
  // Side by side the phone is on the right; stacked it is above.
  usePulse(across, sent, fade("translate(-100%, 0)"), 700);
  usePulse(down, sent, fade("translate(0, 100%)"), 700);
  const spark = "absolute rounded-full bg-foreground shadow-[0_0_10px_2px_hsl(var(--foreground)/0.5)]";
  return (
    <span aria-hidden="true" className="pointer-events-none">
      <span className="absolute left-full top-1/2 hidden h-px w-8 bg-border md:block xl:w-10">
        <span className="absolute -right-0.5 -top-[2px] h-[5px] w-[5px] rounded-full bg-border" />
        <span className="absolute -left-0.5 -top-[2px] h-[5px] w-[5px] rounded-full bg-border" />
        <span ref={across} className="absolute inset-0 opacity-0">
          <span className={cn(spark, "-top-[2px] right-0 h-[5px] w-3")} />
        </span>
      </span>
      <span className="absolute bottom-full left-1/2 h-5 w-px bg-border md:hidden">
        <span ref={down} className="absolute inset-0 opacity-0">
          <span className={cn(spark, "-left-[2px] top-0 h-3 w-[5px]")} />
        </span>
      </span>
    </span>
  );
}

/** Phone-width page: the replica is as wide as the content and laid out natively. */
const PHONE_WIDTH = "(max-width: 639px)";

function usePhoneWidth(): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && Boolean(window.matchMedia?.(PHONE_WIDTH).matches),
  );
  useEffect(() => {
    const query = window.matchMedia?.(PHONE_WIDTH);
    if (!query) return;
    const onChange = () => setMatches(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return matches;
}

interface CompanionPairProps {
  labels: CompanionPairLabels;
  /** One per moment, in the order of `MOMENTS`: delivery, inbox, mission, recover. */
  tries: CompanionTry[];
  className?: string;
}

export function CompanionPair({ labels, tries, className }: CompanionPairProps) {
  const theme = useTheme();
  const demo = useCompanionDemo();
  const { s, t, act } = demo;
  const mirror = useMemo(() => deriveMirror(s, t), [s, t]);
  const titleId = useId();
  const native = usePhoneWidth();

  return (
    <div
      className={cn(
        "grid gap-y-5 md:grid-cols-[minmax(0,1fr)_17.5rem] md:grid-rows-[auto_auto_1fr] md:gap-x-8 lg:grid-cols-[minmax(0,1fr)_16.5rem] xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:gap-x-10",
        className,
      )}
    >
      <div role="group" aria-labelledby={titleId} className="min-w-0 md:col-start-1 md:row-start-2">
        <p id={titleId} className="mb-2.5 font-mono text-xs text-muted-foreground">
          {labels.tryTitle}
        </p>
        <ul className="grid grid-cols-2 gap-2">
          {MOMENTS.map((moment, index) => {
            const item = tries[index];
            if (!item) return null;
            const Icon = MOMENT_ICONS[moment];
            const active = mirror.focus === moment;
            return (
              <li key={moment} className="flex">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => act({ type: "jump", moment })}
                  className={cn(
                    "flex min-h-[4.5rem] w-full flex-col short:min-h-11 short:justify-center short:py-2 gap-1 rounded-xl border px-3 py-2.5 text-left transition-colors duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-foreground/40 bg-surface-2"
                      : "border-border hover:border-foreground/30 hover:bg-surface-2/60",
                  )}
                >
                  <span className="flex w-full items-start gap-2 text-sm font-medium leading-snug text-foreground">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="min-w-0 flex-1 text-pretty">{item.title}</span>
                    {mirror.decided[moment] ? (
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-foreground motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-50 motion-safe:duration-300"
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                  <span className="text-pretty text-xs leading-snug text-muted-foreground short:sr-only">{item.line}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <CompanionPhone
        demo={demo}
        label={labels.phone}
        native={native}
        className="mx-auto max-w-[22rem] sm:max-w-[18rem] md:col-start-2 md:row-span-3 md:row-start-1 md:max-w-none"
      />

      <div className="relative min-w-0 md:col-start-1 md:row-start-1">
        <Link sent={mirror.sent?.id ?? null} />
        {s.screen ? (
          <div role="group" aria-label={labels.desktop}>
            <AppWindow bare title="Specrails Desktop">
              <img src={theme==="light"?"/demos/light/mobile.webp":"/demos/mobile.webp"} alt="Settings · Mobile · Companion" className="h-[124px] w-full object-cover object-[center_33%] md:h-[341px] md:object-contain" />
            </AppWindow>
          </div>
        ) : <DesktopMirror mirror={mirror} label={labels.desktop} fromPhone={labels.fromPhone} />}
      </div>

      <CompanionControls
        demo={demo}
        labels={labels}
        className="md:col-start-1 md:row-start-3 md:items-start md:self-end md:text-left"
      />
    </div>
  );
}

export default CompanionPair;
