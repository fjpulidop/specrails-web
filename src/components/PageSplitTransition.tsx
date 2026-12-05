import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { FRAMES, MASK_H, MASK_W, renderSandFrames, type SandBlobs } from "@/lib/sand-frames";

const DURATION_MS = 1500;
/** How long the halves take to disintegrate completely. */
const DISSOLVE_MS = 1300;

// ── Disintegration ───────────────────────────────────────────────────────────
// The frames (src/lib/sand-frames.ts) are drawn once in a worker, so loading the
// page never stutters, kept as short blob URLs and decoded up front: an
// undecoded mask would hide a half outright. A click never waits long for
// them; until they are ready the halves just part.
/** Farthest a grain slides (px) before it vanishes. */
const SLIDE_PX = 150;
/** On-screen height of one map tile; index.css `mask-size` uses the same. */
const TILE_PX = 240;

type Frames = { mask: string[]; slide: string[] };
type SandFrames = { left: Frames; right: Frames; keep: HTMLImageElement[] };
let framesReady: Promise<SandFrames | null> | null = null;
let framesNow: SandFrames | null = null;

/** Runs work when the page is idle (Safari has no requestIdleCallback). */
function idle(run: () => void) {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(run, { timeout: 2500 });
  else window.setTimeout(run, 1200);
}

async function blobsInWorker(slide: boolean): Promise<SandBlobs | null> {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;
  const worker = new Worker(new URL("../lib/sand-frames.worker.ts", import.meta.url), { type: "module" });
  try {
    return await new Promise<SandBlobs | null>((resolve) => {
      worker.onmessage = (event: MessageEvent<{ frames: SandBlobs | null }>) => resolve(event.data.frames);
      worker.onerror = () => resolve(null);
      worker.postMessage({ slide });
    });
  } finally {
    worker.terminate();
  }
}

async function blobsOnPage(slide: boolean): Promise<SandBlobs | null> {
  const canvas = document.createElement("canvas");
  canvas.width = MASK_W;
  canvas.height = MASK_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null; // no canvas (tests, very old engines): the halves just part
  const toBlob = () => new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
  return renderSandFrames(ctx, toBlob, { slide, yieldEvery: () => new Promise((r) => idle(() => r())) });
}

async function buildFrames(): Promise<SandFrames | null> {
  if (!canSlideGrains()) return null; // the light version draws no frames
  const slide = true;
  const blobs = (await blobsInWorker(slide).catch(() => null)) ?? (await blobsOnPage(slide));
  if (!blobs) return null;
  const urls = (list: Blob[]) => list.map((blob) => URL.createObjectURL(blob));
  const left = { mask: urls(blobs.left.mask), slide: urls(blobs.left.slide) };
  const right = { mask: urls(blobs.right.mask), slide: urls(blobs.right.slide) };
  const keep = [...left.mask, ...left.slide, ...right.mask, ...right.slide].map((src) => {
    const image = new Image();
    image.src = src;
    return image;
  });
  await Promise.all(keep.map((image) => (typeof image.decode === "function" ? image.decode().catch(() => undefined) : undefined)));
  framesNow = { left, right, keep };
  return framesNow;
}

/** Starts drawing the frames once the page is idle (idempotent). */
function loadMasks() {
  framesReady ??= new Promise<SandFrames | null>((resolve) => {
    idle(() => { buildFrames().then(resolve, () => resolve(null)); });
  });
  return framesReady;
}

/** Per half, a filter that slides each grain by its displacement-map frame. */
function sandFilters(halfWidth: number): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("page-split__filters");
  for (const side of ["left", "right"] as const) {
    const filter = document.createElementNS(ns, "filter");
    filter.id = `page-split-sand-${side}`;
    filter.setAttribute("filterUnits", "userSpaceOnUse");
    filter.setAttribute("primitiveUnits", "userSpaceOnUse");
    filter.setAttribute("x", "0");
    filter.setAttribute("y", "0");
    filter.setAttribute("width", String(halfWidth));
    filter.setAttribute("height", String(window.innerHeight));
    filter.setAttribute("color-interpolation-filters", "sRGB");
    filter.innerHTML =
      `<feImage x="0" y="0" width="${halfWidth}" height="${TILE_PX}" preserveAspectRatio="none" result="frame"/>` +
      `<feTile in="frame" result="map"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${SLIDE_PX * 2}" xChannelSelector="R" yChannelSelector="G"/>`;
    svg.append(filter);
  }
  return svg;
}

/**
 * The sand runs an SVG filter and a mask over each half on every frame change.
 * Chromium draws them on the GPU; WebKit and Gecko draw them on the CPU, where
 * it costs 100–350 ms frames (measured in WebKit), so they get a light version.
 */
function canSlideGrains() {
  return typeof navigator !== "undefined" && navigator.vendor === "Google Inc.";
}

/** Plays the disintegration on both halves: grains slide sideways and go. */
function dissolve(layer: HTMLElement, halves: HTMLElement[], frames: SandFrames | null) {
  // WebKit and Gecko repaint a masked half on every mask change, on the CPU:
  // there the halves only part and fade, which the compositor does alone.
  if (!canSlideGrains()) {
    layer.classList.add("is-light");
    return;
  }
  if (!frames) return;
  let images: SVGFEImageElement[] = [];
  if (canSlideGrains()) {
    const halfWidth = halves[0]?.getBoundingClientRect().width || window.innerWidth / 2;
    const filters = sandFilters(halfWidth);
    layer.append(filters);
    images = [...filters.querySelectorAll("feImage")];
    halves.forEach((half, side) => { half.style.filter = `url(#page-split-sand-${side === 0 ? "left" : "right"})`; });
  }
  const start = performance.now();
  let shown = -1;
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / DISSOLVE_MS);
    const index = Math.min(FRAMES - 1, Math.floor(progress * FRAMES));
    if (index === shown) {
      if (progress < 1) requestAnimationFrame(step);
      return;
    }
    shown = index;
    halves.forEach((half, side) => {
      const run = side === 0 ? frames.left : frames.right;
      const mask = `url("${run.mask[index]}")`;
      half.style.setProperty("-webkit-mask-image", mask);
      half.style.setProperty("mask-image", mask);
      images[side]?.setAttribute("href", run.slide[index]);
    });
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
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
  // Never hold the click: use the frames if they are ready, else just part.
  void loadMasks();
  const frames = framesNow;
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
  dissolve(layer, [...layer.querySelectorAll<HTMLElement>(".page-split__half")], frames);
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
