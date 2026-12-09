import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * The page change is the brand's own move: a rail is drawn across the page in
 * view, the mark travels along it, and the page parts cleanly from that line
 * over the next one, which is already in place.
 *
 * Only transforms and opacities change (the timings live with the styles in
 * index.css): the two still copies of the page slide, the rail is a thin layer
 * of its own. The first change of a visit plays in full; the following ones
 * are a flash of the rail and a quick part, so it never gets in the way.
 */
const FULL_MS = 720;
const QUICK_MS = 420;
const SEEN_KEY = "specrails:page-split";

let seen = false;
/** Whether this visit has already played the full transition (and notes it). */
function seenBefore() {
  if (seen) return true;
  seen = true;
  try {
    if (window.sessionStorage.getItem(SEEN_KEY)) return true;
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage is unavailable (private mode, blocked): the module flag is enough.
  }
  return false;
}

/**
 * One transition at a time: a click on another page during it navigates
 * plainly, and wins over the navigation the transition was about to make.
 */
let running = false;
let overtaken = false;

/**
 * The site's navigation bar: fixed at the top and the same on every page, so
 * it stays where it is, above the transition, and only what is under it parts
 * (index.css raises it with the same selector).
 */
const BAR = "[data-site-nav], nav.fixed.top-0";
/** How long the bar takes to settle into its top-of-page look (index.css). */
const BAR_SETTLE_MS = 100;

/**
 * The mark (brand/specrails-mark.svg) as one path: the pill with the arrow cut
 * out of it as a real hole, so the rail shows through.
 */
const MARK = '<svg viewBox="0 0 372 84" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M42 0H330A42 42 0 0 1 330 84H42A42 42 0 0 1 42 0ZM172.2 0L214.2 42L172.2 84H211.8L253.8 42L211.8 0Z"/></svg>';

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
 * pays for with 250–400 ms frames. Runs before pruning, while the copy still
 * mirrors the original, so each still takes the size its media had on screen.
 */
function freeze(original: HTMLElement, copy: HTMLElement) {
  copy.querySelectorAll("svg").forEach((svg) => {
    try { (svg as SVGSVGElement).pauseAnimations(); } catch { /* not an outer svg */ }
  });
  copy.querySelectorAll("animate, animateTransform, animateMotion, set").forEach((node) => node.remove());
  const sources = original.querySelectorAll<HTMLElement>("video, audio, iframe");
  copy.querySelectorAll<HTMLElement>("video, audio, iframe").forEach((media, i) => {
    const still = document.createElement("div");
    const rect = sources[i]?.getBoundingClientRect();
    still.className = media.className;
    if (rect) {
      still.style.width = `${rect.width}px`;
      still.style.height = `${rect.height}px`;
    }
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
 * Whether moving to a URL plays the transition. Every page change does, except
 * moving within the documentation: people read it calmly, page after page.
 */
export function splitsOnTheWayTo(url: URL, current: Location) {
  if (!isOtherSitePage(url, current)) return false;
  return !(inDocs(current.pathname) && inDocs(url.pathname));
}

/**
 * A still copy of what is on screen: the page, plus whatever is open over it
 * outside the app root (the mobile menu), so the picture that parts is the one
 * the visitor was looking at.
 */
function stillOf(root: HTMLElement, overlays: Element[], keepBar: boolean) {
  const page = root.cloneNode(true) as HTMLElement;
  page.removeAttribute("id");
  // The real bar stays on screen: its copy only keeps its place.
  if (keepBar) page.querySelector<HTMLElement>(BAR)?.style.setProperty("visibility", "hidden");
  page.classList.add("page-split__page");
  page.style.setProperty("--split-y", `${-window.scrollY}px`);
  copyCanvases(root, page);
  freeze(root, page);
  pruneOffscreen(root, page);
  // A viewport-sized frame is the containing block of the copy's fixed
  // elements, so the navbar sits where it did on screen.
  const viewport = document.createElement("div");
  viewport.className = "page-split__viewport";
  viewport.inert = true;
  viewport.append(page);
  for (const overlay of overlays) {
    const copy = overlay.cloneNode(true) as HTMLElement;
    copy.removeAttribute("id");
    copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    viewport.append(copy);
  }
  return viewport;
}

/**
 * Cuts the page in view along a rail halfway down what is under the navigation
 * bar: the mark runs along the rail, then the two still halves part from it,
 * up and down, over the next page, while the bar stays put. `go` performs the
 * navigation; `preload` loads the next page's code.
 */
async function splitInto(go: () => void, preload?: () => Promise<unknown>) {
  const root = document.getElementById("root");
  if (!root || running) return go();
  running = true;
  overtaken = false;
  const quick = seenBefore();
  const layer = document.createElement("div");
  // Literal class names: Tailwind keeps component classes it can find in source.
  layer.className = quick ? "page-split page-split--quick" : "page-split";
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.testid = "page-split";
  // Surfaces open over the page (Radix portals them next to the app root).
  const overlays = [...document.body.children].filter((node) => node !== root && node.getAttribute("data-state") === "open");
  // With something open over the page (the mobile menu covers the bar), the
  // whole screen parts as it looked; otherwise the bar persists.
  const bar = overlays.length === 0 ? root.querySelector<HTMLElement>(BAR) : null;
  const barBottom = bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
  const scrolled = window.scrollY > 0;
  if (bar) document.documentElement.dataset.pageSplitNav = "";
  layer.style.setProperty("--split-h", `${window.innerHeight}px`);
  layer.style.setProperty("--split-cut", `${Math.round((barBottom + window.innerHeight) / 2)}px`);
  for (const side of ["top", "bottom"] as const) {
    const half = document.createElement("div");
    half.className = side === "top" ? "page-split__half page-split__half--top" : "page-split__half page-split__half--bottom";
    half.append(stillOf(root, overlays, Boolean(bar)));
    layer.append(half);
  }
  const rail = document.createElement("div");
  rail.className = "page-split__rail";
  const runner = document.createElement("div");
  runner.className = "page-split__runner";
  const mark = document.createElement("div");
  mark.className = "page-split__mark";
  mark.innerHTML = MARK;
  runner.append(mark);
  rail.append(runner);
  layer.append(rail);
  document.body.append(layer);
  try {
    // All the heavy work happens behind the still copies, before anything moves:
    // load the next page, render it and let the engine paint it. Only then does
    // the rail run, so its frames carry nothing but the animation itself.
    const loaded = preload?.().catch(() => undefined);
    if (bar && scrolled) {
      // The bar looks different down the page. Behind the copies, the page
      // goes to its top so the bar eases into the look the next page's bar
      // starts with: the two swap in place without a jump.
      window.scrollTo({ top: 0, behavior: "instant" });
      await new Promise((resolve) => window.setTimeout(resolve, BAR_SETTLE_MS + 20));
    }
    await loaded;
    await nextFrame();
    if (!overtaken) go();
    window.scrollTo({ top: 0, behavior: "instant" });
    // Keyboard and screen-reader users start the new page from its top.
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur();
    await nextFrame();
    await nextFrame();
    await settle();
  } finally {
    document.documentElement.dataset.pageSplit = quick ? "quick" : "";
    layer.classList.add("is-open");
    window.setTimeout(() => {
      layer.remove();
      delete document.documentElement.dataset.pageSplit;
      delete document.documentElement.dataset.pageSplitNav;
      running = false;
    }, (quick ? QUICK_MS : FULL_MS) + 40);
  }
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
 * Moving to another page of the site (navbar, buttons, menus, footer) parts
 * the page in view along a rail and steps into the next one. Links to a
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
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (running) { overtaken ||= isOtherSitePage(url, window.location); return; }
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
