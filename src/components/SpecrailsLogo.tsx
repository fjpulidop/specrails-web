import { useId } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/** Native size of the mark (matches brand/specrails-mark.svg). */
const VIEW_W = 372;
const VIEW_H = 84;

/**
 * The canonical Specrails mark: a glossy cyan→violet pill with a negative-space
 * arrow cut. No wordmark — the mark stands alone. The single source of truth
 * for the in-page logo (navbar, footer, video posters). Decorative: pair it
 * with an accessible label ("Specrails") on the wrapping link.
 *
 * `animated` makes the arrow travel through the pill, exit right and re-enter
 * from the left (seamless loop). It stays still under prefers-reduced-motion.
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
  const pillId = `${id}pill`;
  const glossId = `${id}gloss`;
  const cutId = `${id}cut`;
  const reducedMotion = useReducedMotion();
  const animate = animated && !reducedMotion;

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      height={height}
      width={Math.round((height * VIEW_W) / VIEW_H)}
      aria-hidden="true"
      focusable="false"
      className={cn("block", className)}
      data-animated={animate ? "true" : undefined}
    >
      <defs>
        <linearGradient id={pillId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1ccbe2" />
          <stop offset="100%" stopColor="#a374db" />
        </linearGradient>
        <linearGradient id={glossId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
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
                attributeName="transform"
                type="translate"
                values="0 0;220 0;-260 0;0 0;0 0"
                keyTimes="0;0.3;0.301;0.62;1"
                calcMode="spline"
                keySplines="0.6 0 1 0.5;0 0 1 1;0 0.5 0.35 1;0 0 1 1"
                dur="3.4s"
                repeatCount="indefinite"
              />
            )}
          </polyline>
        </mask>
      </defs>
      <g mask={`url(#${cutId})`}>
        <rect width={VIEW_W} height={VIEW_H} rx={VIEW_H / 2} fill={`url(#${pillId})`} />
        <rect x="16" y="8" width="340" height="28" rx="14" fill={`url(#${glossId})`} />
      </g>
    </svg>
  );
}

export default SpecrailsLogo;
