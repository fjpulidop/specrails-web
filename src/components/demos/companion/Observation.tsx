import { useTheme } from "@/hooks/useTheme";
import { useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { COMPANION_COPY } from "@/lib/companion-copy";
import type { DemoAction } from "./model";

import { targets, writes, screenSrc, type Blocked, type Screen } from "./frames";
export function Observation({
  screen,
  act,
  blocked,
  pointer,
}: {
  screen: Screen;
  pointer: string | null;
  act: (action: DemoAction) => void;
  blocked: boolean;
}) {
  const theme = useTheme();
  const { languageId } = useI18n();
  const copy = COMPANION_COPY[languageId];
  const drag = useRef<{ x: number; spec: boolean }>();
  const moved = useRef(false);
  const guard = () => act({ type: "blocked" });
  function area([label, x, y, w, h]: Blocked, next?: Screen | "back") {
    return (
      <button
        type="button"
        key={label}
        aria-label={label}
        className="absolute rounded-lg focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-companion-primary hover:bg-white/10"
        style={{
          left: (x / 402) * 100 + "%",
          top: (y / 874) * 100 + "%",
          width: (w / 402) * 100 + "%",
          height: (h / 874) * 100 + "%",
        }}
        onClick={(event) =>
          event.detail && moved.current
            ? undefined
            : next === "back"
              ? act({ type: "back" })
              : next
                ? act({ type: "observe", screen: next })
                : guard()
        }
      >
        {pointer === label && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-companion-fg/25 ring-2 ring-companion-fg/50 motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in-0 motion-safe:duration-300"
          />
        )}
      </button>
    );
  }
  return (
    <div
      className="relative aspect-[402/874] w-[min(100%,45.9954cqh)] touch-pan-y"
      data-screen={screen}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        guard();
      }}
      onPointerDown={(event) => {
        moved.current = false;
        drag.current = {
          x: event.clientX,
          spec: screen === "board" && !!(event.target as Element).closest("button[aria-label^='#']"),
        };
      }}
      onPointerUp={(event) => {
        const origin = drag.current;
        drag.current = undefined;
        if (!origin) return;
        const dx = event.clientX - origin.x;
        if (origin.spec && Math.abs(dx) > 35) {
          moved.current = true;
          guard();
        } else if (Math.abs(dx) > 55) {
          moved.current = true;
          act({ type: dx > 0 ? "back" : "forward" });
        }
      }}
    >
      <img
        key={screen}
        alt={screen}
        draggable={false}
        src={screenSrc(screen, theme)}
        className="h-full w-full motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
      />
      {screen === "search" && area(["Close", 338, 0, 64, 874], "back")}
      {targets[screen].map(([label, next, x, y, w, h]) => area([label, x, y, w, h], next))}
      {writes[screen]?.map((target) => area(target))}
      <div role="status" className="pointer-events-none absolute inset-x-3 bottom-14">
        {blocked && <p className="rounded-lg bg-companion-fg p-3 text-sm text-companion-bg">{copy.caption}</p>}
      </div>
    </div>
  );
}
