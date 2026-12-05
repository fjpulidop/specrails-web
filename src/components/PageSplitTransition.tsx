import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const DURATION_MS = 1500;

/**
 * The disintegration: each half carries one fixed mask three halves wide —
 * [solid | a band of grains thinning out | clear] — that sweeps across it from
 * the cut outwards while the half drifts away. A mask position and a transform
 * are all that change, so the engine never repaints the copy of the page under
 * it (per-frame masks or filters cost 50–80 ms frames on a large screen). The
 * masks are fetched and decoded up front: an unloaded mask would hide a half.
 */
const MASKS = ["/fx/sand-left.png", "/fx/sand-right.png"];
let masksReady: Promise<unknown> | null = null;
function loadMasks() {
  masksReady ??= Promise.all(MASKS.map((src) => {
    const image = new Image();
    image.src = src;
    return typeof image.decode === "function" ? image.decode().catch(() => undefined) : Promise.resolve();
  }));
  return masksReady;
}

/**
 * Drops from a copy of the page everything that is off screen, so the two
 * copies only lay out and paint what the visitor sees. Walks the original and
 * the copy in step (same structure) a few levels deep.
 */
function pruneOffscreen(original: Element, copy: Element, depth = 0) {
  if (depth > 6) return;
  const originals = [...original.children];
  const copies = [...copy.children];
  const viewportHeight = window.innerHeight;
  for (let i = originals.length - 1; i >= 0; i--) {
    const element = originals[i];
    const twin = copies[i];
    if (!twin) continue;
    if (getComputedStyle(element).position === "fixed") continue;
    const rect = element.getBoundingClientRect();
    if (rect.height === 0 && rect.width === 0) continue;
    if (rect.bottom < 0 || rect.top > viewportHeight) {
      // Keep the room it took, so what follows stays in place.
      const spacer = document.createElement("div");
      spacer.style.height = `${rect.height}px`;
      twin.replaceWith(spacer);
    } else if (rect.top < 0 || rect.bottom > viewportHeight) {
      pruneOffscreen(element, twin, depth + 1);
    }
  }
}

/**
 * Makes a copy truly still: its SVG (SMIL) animations stop and its media never
 * plays (CSS animations and transitions are stopped by index.css). Anything
 * moving inside a copy repaints the whole half on every tick, which WebKit
 * pays for with 250–400 ms frames.
 */
function freeze(copy: HTMLElement) {
  copy.querySelectorAll("svg").forEach((svg) => {
    try { (svg as SVGSVGElement).pauseAnimations(); } catch { /* not an outer svg */ }
  });
  copy.querySelectorAll("animate, animateTransform, animateMotion, set").forEach((node) => node.remove());
  copy.querySelectorAll("video, audio, iframe").forEach((media) => {
    const still = document.createElement("div");
    const rect = media.getBoundingClientRect();
    still.className = (media as HTMLElement).className;
    still.style.width = `${rect.width || (media as HTMLElement).offsetWidth}px`;
    still.style.height = `${rect.height || (media as HTMLElement).offsetHeight}px`;
    media.replaceWith(still);
  });
}

/** Copies what canvases show (cloneNode leaves them blank). */
function copyCanvases(from: HTMLElement, to: HTMLElement) {
  const source = from.querySelectorAll("canvas");
  const target = to.querySelectorAll("canvas");
  source.forEach((canvas, i) => {
    const copy = target[i];
    if (!copy) return;
    try {
      copy.width = canvas.width;
      copy.height = canvas.height;
      copy.getContext("2d")?.drawImage(canvas, 0, 0);
    } catch {
      // A tainted or WebGL canvas cannot be copied; it shows blank for a moment.
    }
  });
}

/**
 * Whether a URL is another page of this single-page site (not a section of the
 * current page, and not a static file such as the Learn episodes or the
 * companion web app, which load outside the router).
 */
export function isOtherSitePage(url: URL, current: Location) {
  if (url.origin !== current.origin) return false;
  if (url.pathname === current.pathname) return false;
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return false;
  if (url.pathname.startsWith("/companion-app")) return false;
  return true;
}

const inDocs = (pathname: string) => pathname === "/docs" || pathname.startsWith("/docs/");

/**
 * Whether moving to a URL plays the split. Every page change does, except
 * moving within the documentation: people read it calmly, page after page.
 */
export function splitsOnTheWayTo(url: URL, current: Location) {
  if (!isOtherSitePage(url, current)) return false;
  return !(inDocs(current.pathname) && inDocs(url.pathname));
}

/**
 * Splits the page in view down the middle: two still copies of it, cut at the
 * centre line, slide apart while the next page comes forward behind them.
 */
async function splitInto(go: () => void, preload?: () => Promise<unknown>) {
  const root = document.getElementById("root");
  if (!root) return go();
  await loadMasks();
  const layer = document.createElement("div");
  layer.className = "page-split";
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.testid = "page-split";
  for (const side of ["left", "right"] as const) {
    const half = document.createElement("div");
    // Literal class names: Tailwind keeps component classes it can find in source.
    half.className = side === "left" ? "page-split__half page-split__half--left" : "page-split__half page-split__half--right";
    const page = root.cloneNode(true) as HTMLElement;
    page.removeAttribute("id");
    page.classList.add("page-split__page");
    page.style.setProperty("--split-y", `${-window.scrollY}px`);
    page.inert = true;
    copyCanvases(root, page);
    pruneOffscreen(root, page);
    freeze(page);
    // A viewport-sized frame is the containing block of the copy's fixed
    // elements, so the navbar sits where it did on screen in both halves.
    const viewport = document.createElement("div");
    viewport.className = "page-split__viewport";
    viewport.append(page);
    half.append(viewport);
    layer.append(half);
  }
  document.body.append(layer);
  // All the heavy work happens behind the still copies, before anything moves:
  // load the next page, render it and let the engine paint it. Only then does
  // the split open, so its frames carry nothing but the animation itself.
  await preload?.().catch(() => undefined);
  await nextFrame();
  go();
  window.scrollTo({ top: 0, behavior: "instant" });
  await nextFrame();
  await nextFrame();
  await settle();
  document.documentElement.dataset.pageSplit = "";
  layer.classList.add("is-open");
  window.setTimeout(() => {
    layer.remove();
    delete document.documentElement.dataset.pageSplit;
  }, DURATION_MS + 50);
}

/** The next frame, or 50 ms if the engine holds frames back (never hangs). */
const nextFrame = () => new Promise<void>((resolve) => {
  const timer = window.setTimeout(resolve, 50);
  requestAnimationFrame(() => { window.clearTimeout(timer); resolve(); });
});

/** Waits (briefly) for a frame that arrives on time, i.e. the engine caught up. */
async function settle(limit = 6) {
  let last = performance.now();
  for (let i = 0; i < limit; i++) {
    await nextFrame();
    const now = performance.now();
    if (now - last < 24) return;
    last = now;
  }
}

/**
 * Moving to another page of the site (navbar, buttons, menus, footer) splits
 * the page in view down the middle and steps into the next one. Links to a
 * section of the same page keep their plain scroll. Plain clicks only:
 * modified clicks, other targets and reduced motion keep the normal link.
 * `preload(pathname)` loads the next page's code first, so it is there to
 * step into.
 */
export function PageSplitTransition({ preload }: { preload?: (pathname: string) => Promise<unknown> }) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    void loadMasks();
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (!splitsOnTheWayTo(url, window.location)) return;
      event.preventDefault();
      void splitInto(() => navigate(`${url.pathname}${url.search}${url.hash}`), preload ? () => preload(url.pathname) : undefined);
    };
    // Capture phase: runs before the router's own link handler, which then
    // sees the event as handled.
    // Pointing at (or focusing) a link already loads that page's code, so the
    // click does not wait for it.
    const prefetched = new Set<string>();
    const onIntent = (event: Event) => {
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || !preload) return;
      const url = new URL(anchor.href, window.location.href);
      if (!isOtherSitePage(url, window.location) || prefetched.has(url.pathname)) return;
      prefetched.add(url.pathname);
      void preload(url.pathname).catch(() => undefined);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
    };
  }, [navigate, preload, reducedMotion]);

  return null;
}

export default PageSplitTransition;
