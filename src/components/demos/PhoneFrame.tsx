import { useLayoutEffect, useRef, useState } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react";
import { DEMO_COPY } from "@/lib/demo-copy";
import { DEMO_SANDBOX, type AppDemo } from "@/components/demos/DesktopFrame";
import { useTheme } from "@/hooks/useTheme";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * An iPhone with the Companion app running in it. The app gets the points of the
 * real screen (402 × 874, less the status bar, which iOS keeps for itself) and
 * the whole phone is scaled to the place it has, so nothing inside is resized.
 * `bare` is the app without the phone, for a page that is already on one.
 */
const SCREEN = { width: 402, height: 874, status: 54, radius: 52 };
const BEZEL = 9;
const WHOLE = { width: SCREEN.width + BEZEL * 2, height: SCREEN.height + BEZEL * 2 };
/** As tall as leaves room for something around it on a phone's own screen. */
const BARE = { width: SCREEN.width, height: 690 };

export interface PhoneFrameProps {
  demo: AppDemo;
  title: string;
  bare?: boolean;
  /** Where a finger that is not the visitor's presses, in the app's own points. */
  finger?: { x: number; y: number };
  className?: string;
}

export function PhoneFrame({ demo: { frame, src, ready }, title, bare = false, finger, className }: PhoneFrameProps) {
  const { languageId } = useI18n();
  const theme = useTheme();
  const place = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const size = bare ? BARE : WHOLE;
  const app = bare ? BARE.height : SCREEN.height - SCREEN.status;

  useLayoutEffect(() => {
    const element = place.current;
    if (!element) return;
    const fit = () => setScale(element.clientWidth / size.width);
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [size.width]);

  return (
    <div ref={place} className={cn("relative", className)} style={{ aspectRatio: `${size.width} / ${size.height}` }}>
      <div
        data-companion-theme={theme}
        className={cn(
          "absolute left-0 top-0 origin-top-left ring-1",
          bare ? "ring-border" : "bg-companion-bezel shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6),0_12px_24px_-12px_rgb(0_0_0/0.4)] ring-companion-bezel-edge",
        )}
        style={{ width: size.width, height: size.height, padding: bare ? 0 : BEZEL, borderRadius: bare ? 28 : SCREEN.radius + BEZEL, transform: `scale(${scale})` }}
      >
        <div className="relative h-full w-full overflow-hidden bg-companion-bg text-companion-fg" style={{ borderRadius: bare ? 28 : SCREEN.radius }}>
          {!bare && (
            <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[34px] pt-[6px]" style={{ height: SCREEN.status }} aria-hidden="true">
              <span className="w-[54px] text-center text-[17px] font-semibold tabular-nums">9:41</span>
              <span className="absolute left-1/2 top-[11px] h-[36px] w-[124px] -translate-x-1/2 rounded-full bg-companion-island" />
              <span className="flex items-center gap-[6px]">
                <Signal className="h-[17px] w-[17px]" strokeWidth={2.4} />
                <Wifi className="h-[17px] w-[17px]" strokeWidth={2.4} />
                <BatteryFull className="h-[22px] w-[22px]" strokeWidth={1.8} />
              </span>
            </div>
          )}
          {src && (
            <iframe
              ref={frame}
              key={src}
              src={src}
              sandbox={DEMO_SANDBOX}
              title={`Specrails Companion: ${title}`}
              className={cn("absolute inset-x-0 bottom-0 w-full border-0 transition-opacity duration-300 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0")}
              style={{ height: app }}
            />
          )}
          {!ready && (
            <p role="status" className="absolute inset-0 flex items-center justify-center text-[17px] text-companion-muted">
              {DEMO_COPY[languageId].loading}
            </p>
          )}
          {finger && (
            <span
              className="pointer-events-none absolute left-0 top-0 h-[44px] w-[44px]"
              style={{ transform: `translate(${finger.x - 22}px, ${finger.y - 22 + size.height - (bare ? 0 : BEZEL * 2) - app}px)` }}
              aria-hidden="true"
            >
              <span className="block h-full w-full rounded-full bg-companion-fg/25 ring-1 ring-companion-fg/30 motion-safe:animate-[finger-down_260ms_ease-out_both]" />
            </span>
          )}
          {!bare && <span className="pointer-events-none absolute bottom-[8px] left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-companion-fg" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
}
