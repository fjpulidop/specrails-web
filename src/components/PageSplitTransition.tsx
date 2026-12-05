import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const DURATION_MS = 1500;
/** The disintegration masks (index.css `.page-split__half--*`). An unloaded
 *  mask would hide a half outright, so they are fetched ahead of any click. */
const MASKS = ["/fx/split-left.png", "/fx/split-right.png"];
let masksReady: Promise<unknown> | null = null;
function loadMasks() {
  masksReady ??= Promise.all(MASKS.map((src) => {
    const image = new Image();
    image.src = src;
    return typeof image.decode === "function" ? image.decode().catch(() => undefined) : Promise.resolve();
  }));
  return masksReady;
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
    // A viewport-sized frame is the containing block of the copy's fixed
    // elements, so the navbar sits where it did on screen in both halves.
    const viewport = document.createElement("div");
    viewport.className = "page-split__viewport";
    viewport.append(page);
    half.append(viewport);
    layer.append(half);
  }
  document.body.append(layer);
  // Load the next page before this one opens, so it is there to step into.
  await preload?.().catch(() => undefined);
  document.documentElement.dataset.pageSplit = "";
  go();
  window.scrollTo({ top: 0, behavior: "instant" });
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add("is-open")));
  window.setTimeout(() => {
    layer.remove();
    delete document.documentElement.dataset.pageSplit;
  }, DURATION_MS + 50);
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
      if (!isOtherSitePage(url, window.location)) return;
      event.preventDefault();
      void splitInto(() => navigate(`${url.pathname}${url.search}${url.hash}`), preload ? () => preload(url.pathname) : undefined);
    };
    // Capture phase: runs before the router's own link handler, which then
    // sees the event as handled.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate, preload, reducedMotion]);

  return null;
}

export default PageSplitTransition;
