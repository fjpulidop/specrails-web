import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const DURATION_MS = 1500;
/** How long the halves take to disintegrate completely. */
const DISSOLVE_MS = 1300;

// ── Disintegration ───────────────────────────────────────────────────────────
// Each grain of a half gets its own moment to go: its distance from the cut
// plus some jitter, so the front advances from the cut to the outer edge as a
// scattered gradient. Shortly before its moment a grain starts sliding
// sideways, outwards, gathering speed, and it vanishes as the slide ends — like
// sand running off. Two runs of frames are drawn once, off the click path: a
// mask (which grains remain) and a displacement map (how far each has slid).
// Both are decoded up front: an undecoded mask would hide a half outright.
const GRAIN = 1;          // map px per grain (≈1.5–2 screen px once stretched)
const MASK_W = 480;       // stretched to the half's width
const MASK_H = 160;       // tiled down the half (at 1:1.5 like the width)
const FRAMES = 24;
/** On-screen height of one map tile; index.css `mask-size` uses the same. */
const TILE_PX = 240;
const JITTER = 0.3;       // how scattered the front is (0 = a straight wipe)
const LEAD = 0.22;        // how long (of the run) a grain slides before it goes
/** Farthest a grain slides (px) before it vanishes. */
const SLIDE_PX = 150;

type Frames = { mask: string[]; slide: string[] };
type SandFrames = { left: Frames; right: Frames; keep: HTMLImageElement[] };
let framesReady: Promise<SandFrames | null> | null = null;

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

async function buildFrames(): Promise<SandFrames | null> {
  const canvas = document.createElement("canvas");
  canvas.width = MASK_W;
  canvas.height = MASK_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null; // no canvas (tests, very old engines): the halves just part
  const cols = MASK_W / GRAIN;
  const rows = MASK_H / GRAIN;
  const random = seeded(7);
  // Moment each grain goes, laid out for the left half (cut on its right edge).
  const at = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fromCut = (cols - 1 - c) / (cols - 1);
      at[r * cols + c] = LEAD + fromCut * (1 - JITTER - LEAD) + random() * JITTER;
    }
  }
  const draw = (t: number, mirror: boolean, kind: "mask" | "slide") => {
    const image = ctx.createImageData(MASK_W, MASK_H);
    const data = image.data;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const moment = at[r * cols + c];
        let red = 128, alpha = 255;
        if (kind === "mask") {
          if (moment <= t) alpha = 0; // gone
        } else {
          // 0 → 1 over the grain's slide, eased in (it gathers speed).
          const slid = Math.min(1, Math.max(0, (t - (moment - LEAD)) / LEAD));
          const amount = slid * slid;
          // The map is read at the output pixel: sampling from the cut side
          // moves content away from it (left half: sample rightwards).
          red = Math.round(128 + 127 * amount * (mirror ? -1 : 1));
        }
        const x0 = (mirror ? cols - 1 - c : c) * GRAIN;
        for (let y = r * GRAIN; y < (r + 1) * GRAIN; y++) {
          for (let x = x0; x < x0 + GRAIN; x++) {
            const i = (y * MASK_W + x) * 4;
            data[i] = red;
            data[i + 1] = 128;
            data[i + 3] = alpha;
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL("image/png");
  };
  const left: Frames = { mask: [], slide: [] };
  const right: Frames = { mask: [], slide: [] };
  for (let i = 1; i <= FRAMES; i++) {
    const t = i / FRAMES;
    left.mask.push(draw(t, false, "mask"));
    left.slide.push(draw(t, false, "slide"));
    right.mask.push(draw(t, true, "mask"));
    right.slide.push(draw(t, true, "slide"));
    // Yield between frames so building never blocks the page.
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  const keep = [...left.mask, ...left.slide, ...right.mask, ...right.slide].map((src) => {
    const image = new Image();
    image.src = src;
    return image;
  });
  await Promise.all(keep.map((image) => (typeof image.decode === "function" ? image.decode().catch(() => undefined) : undefined)));
  return { left, right, keep };
}

function loadMasks() {
  framesReady ??= buildFrames().catch(() => null);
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
 * The sideways slide runs an SVG filter over each half on every frame change.
 * Chromium draws it on the GPU; WebKit and Gecko draw SVG filters on HTML on the
 * CPU, where it costs 100–350 ms frames (measured in WebKit), so they get the
 * disintegration alone.
 */
function canSlideGrains() {
  return typeof navigator !== "undefined" && navigator.vendor === "Google Inc.";
}

/** Plays the disintegration on both halves: grains slide sideways and go. */
function dissolve(layer: HTMLElement, halves: HTMLElement[], frames: SandFrames | null) {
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
  const frames = await loadMasks();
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
  requestAnimationFrame(() => requestAnimationFrame(() => {
    layer.classList.add("is-open");
    dissolve(layer, [...layer.querySelectorAll<HTMLElement>(".page-split__half")], frames);
  }));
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
