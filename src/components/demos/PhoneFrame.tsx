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
 */
const SCREEN = { width: 402, height: 874, status: 54, radius: 52 };
const BEZEL = 9;
const OUTER = { width: SCREEN.width + BEZEL * 2, height: SCREEN.height + BEZEL * 2 };

export function PhoneFrame({ demo: { frame, src, ready }, title, className }: { demo: AppDemo; title: string; className?: string }) {
  const { languageId } = useI18n();
  const theme = useTheme();
  const place = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const element = place.current;
    if (!element) return;
    const fit = () => setScale(element.clientWidth / OUTER.width);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={place} className={cn("relative", className)} style={{ aspectRatio: `${OUTER.width} / ${OUTER.height}` }}>
      <div
        data-companion-theme={theme}
        className="absolute left-0 top-0 origin-top-left bg-companion-bezel shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6),0_12px_24px_-12px_rgb(0_0_0/0.4)] ring-1 ring-companion-bezel-edge"
        style={{ width: OUTER.width, height: OUTER.height, padding: BEZEL, borderRadius: SCREEN.radius + BEZEL, transform: `scale(${scale})` }}
      >
        <div className="relative h-full w-full overflow-hidden bg-companion-bg text-companion-fg" style={{ borderRadius: SCREEN.radius }}>
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[34px] pt-[6px]" style={{ height: SCREEN.status }} aria-hidden="true">
            <span className="w-[54px] text-center text-[17px] font-semibold tabular-nums">9:41</span>
            <span className="absolute left-1/2 top-[11px] h-[36px] w-[124px] -translate-x-1/2 rounded-full bg-companion-island" />
            <span className="flex items-center gap-[6px]">
              <Signal className="h-[17px] w-[17px]" strokeWidth={2.4} />
              <Wifi className="h-[17px] w-[17px]" strokeWidth={2.4} />
              <BatteryFull className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </span>
          </div>
          {src && (
            <iframe
              ref={frame}
              key={src}
              src={src}
              sandbox={DEMO_SANDBOX}
              title={`Specrails Companion: ${title}`}
              className={cn("absolute inset-x-0 bottom-0 w-full border-0 transition-opacity duration-300 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0")}
              style={{ height: SCREEN.height - SCREEN.status }}
            />
          )}
          {!ready && (
            <p role="status" className="absolute inset-0 flex items-center justify-center text-[17px] text-companion-muted">
              {DEMO_COPY[languageId].loading}
            </p>
          )}
          <span className="pointer-events-none absolute bottom-[8px] left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-companion-fg" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
