import { useId, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/** Native size of the mark (matches brand/specrails-mark.svg). */
const VIEW_W = 372;
const VIEW_H = 84;
/** How many times the arrow goes round before it rests. */
const TURNS = 3;

/**
 * The canonical Specrails mark: a flat white pill with a negative-space arrow
 * cut (a real hole). No wordmark — the mark stands alone. The single source of truth
 * for the in-page logo (navbar, footer, video posters). Decorative: pair it
 * with an accessible label ("Specrails") on the wrapping link.
 *
 * `animated` makes the arrow travel through the pill, exit right and re-enter
 * from the left: a few turns when the mark appears, and again when the pointer
 * comes to it. Between them it rests, because moving it paints it anew on every
 * frame for as long as a page is open. It stays still under prefers-reduced-motion.
 */
export function SpecrailsLogo({
  height = 40,
  className,
  animated = false,
}: {
  height?: number;
  className?: string;
  animated?: boolean;
}) {
  // Unique ids so several instances on one page don't collide.
  const id = useId();
  const cutId = `${id}cut`;
  const reducedMotion = useReducedMotion();
  const animate = animated && !reducedMotion;
  const travel = useRef<SVGAnimateTransformElement>(null);

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      height={height}
      width={Math.round((height * VIEW_W) / VIEW_H)}
      aria-hidden="true"
      focusable="false"
      className={cn("block", className)}
      data-animated={animate ? "true" : undefined}
      onPointerEnter={() => travel.current?.beginElement()}
    >
      <defs>
        <mask id={cutId} maskUnits="userSpaceOnUse" x="0" y="0" width={VIEW_W} height={VIEW_H}>
          <rect width={VIEW_W} height={VIEW_H} fill="#fff" />
          <polyline
            data-testid="specrails-logo-cut"
            points="168,-24 234,42 168,108"
            fill="none"
            stroke="#000"
            strokeWidth="28"
          >
            {animate && (
              <animateTransform
                ref={travel}
                attributeName="transform"
                type="translate"
                values="0 0;220 0;-260 0;0 0;0 0"
                keyTimes="0;0.3;0.301;0.62;1"
                calcMode="spline"
                keySplines="0.6 0 1 0.5;0 0 1 1;0 0.5 0.35 1;0 0 1 1"
                dur="3.4s"
                repeatCount={TURNS}
                restart="whenNotActive"
              />
            )}
          </polyline>
        </mask>
      </defs>
      <rect width={VIEW_W} height={VIEW_H} rx={VIEW_H / 2} fill="hsl(var(--foreground))" mask={`url(#${cutId})`} />
    </svg>
  );
}

export default SpecrailsLogo;
