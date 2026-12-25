import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Where a page opens: at its top, or at the part its address names (`/privacy#cloud`).
 * The router keeps the place of the page one comes from, which is somewhere in the
 * middle of the next, and a browser that arrives at such an address may look for the
 * part before the page is there. Going back is left to the browser, which knows where
 * one was, and the landing glides to its own sections. It goes beside the routes, under
 * the same Suspense, so it waits with them for a page whose code is still coming.
 */
export function PageStart() {
  const { pathname, hash } = useLocation();
  const kind = useNavigationType();
  const at = useRef<string>();
  useLayoutEffect(() => {
    const place = pathname + hash;
    if (at.current === place) return;
    const arriving = at.current === undefined;
    at.current = place;
    if (pathname === "/" && hash) return;
    const part = hash ? document.getElementById(hash.slice(1)) : null;
    if (part && (arriving || kind !== "POP")) part.scrollIntoView({ behavior: "instant" });
    else if (kind !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, kind]);
  return null;
}
