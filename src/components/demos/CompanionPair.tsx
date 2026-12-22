import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CircleHelp, GitMerge, Link2, RotateCcw, Smartphone, type LucideIcon } from "lucide-react";
import { StageScale } from "@/components/StageScale";
import { DesktopFrame } from "@/components/demos/DesktopFrame";
import { usePair } from "@/components/demos/pair";
import { PhoneFrame } from "@/components/demos/PhoneFrame";
import { MOMENT_WALKS, walk } from "@/components/demos/phone-walk";
import type { StageWindow } from "@/films/hands";
import { useTheme } from "@/hooks/useTheme";
import { usePhoneLayout } from "@/hooks/usePhoneLayout";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { companionScreen } from "@/lib/companion-screens";
import { useI18n } from "@/lib/i18n";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { cn } from "@/lib/utils";

/*
 * The one idea of the Companion section, to be tried: the phone decides and
 * Specrails Desktop does the work. Both are the real apps, paired with each
 * other. Four buttons walk the phone to the four moments worth trying, pressing
 * it as a finger would; from there it is the visitor's.
 *
 * On a computer the apps load when the section comes near. On a phone they wait
 * to be asked for, and Desktop works out of sight behind Companion.
 */

/** In the order of `COMPANION_COPY.moments`. */
const ICONS: LucideIcon[] = [GitMerge, CircleHelp, Link2, RotateCcw];

/** True from the moment the element is about to be seen. */
function useNear(element: React.RefObject<HTMLElement>, wait: boolean): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = element.current;
    if (!node || near || wait) return;
    if (typeof IntersectionObserver === "undefined") return setNear(true);
    const sight = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "300px" });
    sight.observe(node);
    return () => sight.disconnect();
  }, [element, near, wait]);
  return near;
}

interface PairProps {
  /** Which moment to walk to; a new object is a new walk. */
  asked: { moment: number } | undefined;
  onWalked: () => void;
  phoneLayout: boolean;
}

function Pair({ asked, onWalked, phoneLayout }: PairProps) {
  const { languageId } = useI18n();
  const copy = COMPANION_DEMO_COPY[languageId];
  const { desktop, phone } = usePair();
  const [finger, setFinger] = useState<{ x: number; y: number }>();
  const { frame, ready } = phone;
  const paired = ready && desktop.ready;
  const walked = useRef(onWalked);
  walked.current = onWalked;

  useEffect(() => {
    const win = frame.current?.contentWindow as StageWindow | null | undefined;
    if (!asked || !paired || !win) return;
    const stop = new AbortController();
    // Whoever touches the phone has it.
    const taken = (event: Event) => event.isTrusted && stop.abort();
    win.addEventListener("pointerdown", taken, true);
    void walk(win, MOMENT_WALKS[asked.moment], { signal: stop.signal, finger: setFinger }).then(() => {
      win.removeEventListener("pointerdown", taken, true);
      if (!stop.signal.aborted) walked.current();
    });
    return () => {
      stop.abort();
      win.removeEventListener("pointerdown", taken, true);
    };
  }, [asked, frame, paired]);

  const computer = <DesktopFrame demo={desktop} title={copy.desktop} className="h-[700px]" />;
  return (
    <>
      {phoneLayout ? (
        <div className="pointer-events-none absolute left-0 top-0 -z-10 h-full w-full overflow-hidden opacity-0" aria-hidden="true" ref={(node) => node?.setAttribute("inert", "")}>
          <div className="w-[1080px]">{computer}</div>
        </div>
      ) : (
        <div className="hidden min-w-0 md:col-span-2 md:col-start-1 md:row-start-2 md:ml-10 md:block">
          <StageScale from={0}>{computer}</StageScale>
        </div>
      )}
      <PhoneFrame
        demo={phone}
        title={copy.phone}
        bare={phoneLayout}
        finger={finger}
        className="w-full md:z-10 md:col-start-1 md:row-span-2 md:row-start-1 md:self-end"
      />
    </>
  );
}

export function CompanionPair({ className }: { className?: string }) {
  const { languageId } = useI18n();
  const copy = COMPANION_COPY[languageId];
  const phoneLayout = usePhoneLayout();
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box, phoneLayout);
  const [opened, setOpened] = useState(false);
  const [asked, setAsked] = useState<{ moment: number }>();
  const [there, setThere] = useState(false);
  const title = useId();
  const running = near || opened;

  const go = (moment: number) => {
    setOpened(true);
    setThere(false);
    setAsked({ moment });
    if (phoneLayout) box.current?.scrollIntoView?.({ block: "start", behavior: "smooth" });
  };
  const arrived = useCallback(() => setThere(true), []);

  return (
    <div ref={box} className={cn("relative scroll-mt-[5.25rem]", className)}>
      <div className="flex flex-col gap-4 md:grid md:grid-cols-[17.5rem_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-6 md:gap-y-6 lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:grid-cols-[18.5rem_minmax(0,1fr)]">
        {running ? (
          <Pair asked={asked} onWalked={arrived} phoneLayout={phoneLayout} />
        ) : phoneLayout ? (
          <Invitation onOpen={() => setOpened(true)} />
        ) : (
          <div className="hidden md:col-start-1 md:row-span-2 md:row-start-1 md:block" style={{ aspectRatio: "420 / 892" }} />
        )}

        <div role="group" aria-labelledby={title} className="min-w-0 max-md:-mx-5 md:col-start-2 md:row-start-1">
          <p id={title} className="mb-2.5 font-mono text-xs text-muted-foreground max-md:sr-only">
            {copy.demoTitle}
          </p>
          <ul className="flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 [scrollbar-width:none] md:grid md:grid-cols-2 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
            {copy.moments.map((moment, index) => {
              const Icon = ICONS[index];
              const active = asked?.moment === index;
              return (
                <li key={moment.title} className="flex shrink-0 snap-start md:shrink">
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-busy={active && !there}
                    onClick={() => go(index)}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-1 rounded-full border px-4 text-left transition-colors duration-200 md:min-h-[4.5rem] md:flex-col md:items-stretch md:rounded-xl md:px-3 md:py-2.5",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "border-foreground/40 bg-surface-2" : "border-border hover:border-foreground/30 hover:bg-surface-2/60",
                    )}
                  >
                    <span className="flex w-full items-center gap-2 text-sm font-medium leading-snug text-foreground md:items-start">
                      <Icon className="h-4 w-4 shrink-0 text-muted-foreground md:mt-0.5" aria-hidden="true" />
                      <span className="min-w-0 flex-1 text-pretty max-md:whitespace-nowrap">{moment.title}</span>
                    </span>
                    <span className="text-pretty text-xs leading-snug text-muted-foreground max-md:sr-only">{copy.tries[index]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** The first screen of the app, still, with the button that brings the app itself: its few megabytes are not for everybody who passes by. */
function Invitation({ onOpen }: { onOpen: () => void }) {
  const { languageId } = useI18n();
  const theme = useTheme();
  return (
    <div className="relative w-full overflow-hidden rounded-[1.75rem] ring-1 ring-border" style={{ aspectRatio: "402 / 690" }}>
      <img src={companionScreen(languageId, theme === "light" ? "home-light" : "home")} alt="" width={603} height={1035} decoding="async" className="h-full w-full opacity-60" />
      <button
        type="button"
        onClick={onOpen}
        className="absolute left-1/2 top-[64%] inline-flex min-h-12 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-6 text-[15px] font-medium text-background shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Smartphone className="h-4 w-4" aria-hidden="true" />
        {MOBILE_COPY[languageId].openHere}
      </button>
    </div>
  );
}
