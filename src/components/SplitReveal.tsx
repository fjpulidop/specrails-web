import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import SpecrailsLogo from "@/components/SpecrailsLogo";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Total run of the opening (hold + slide), in ms; the layer unmounts after it. */
const DURATION_MS = 1150;

/**
 * Arrival transition for the download page: the screen opens down the middle.
 * Two graphite halves, with the mark split across the seam, slide apart to
 * reveal the page. It only plays when the visitor arrives from another page of
 * the site (a direct load has no screen to open), never under reduced motion,
 * and it is decorative: hidden from assistive tech and never blocking input.
 */
export function SplitReveal() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(() => reducedMotion || location.key === "default");

  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setOpen(true), DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (open) return null;
  return (
    <div aria-hidden="true" data-testid="split-reveal" className="split-reveal">
      <div className="split-reveal__half split-reveal__half--left">
        <div className="split-reveal__mark split-reveal__mark--left">
          <SpecrailsLogo height={44} />
        </div>
      </div>
      <div className="split-reveal__half split-reveal__half--right">
        <div className="split-reveal__mark split-reveal__mark--right">
          <SpecrailsLogo height={44} />
        </div>
      </div>
    </div>
  );
}

export default SplitReveal;
