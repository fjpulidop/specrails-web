/**
 * Frames for the page-split disintegration (PageSplitTransition), as PNG blobs.
 *
 * Each grain of a half gets its own moment to go: its distance from the cut
 * plus some jitter, so the front advances from the cut to the outer edge as a
 * scattered gradient. Shortly before its moment a grain starts sliding
 * sideways, outwards, gathering speed, and it vanishes as the slide ends.
 * Two runs of frames per half: a mask (which grains remain) and, when the
 * slide is drawn, a displacement map (how far each has slid).
 *
 * Pure drawing, so it runs in a worker (OffscreenCanvas) or, failing that, on
 * the page during idle time.
 */
export const GRAIN = 1;     // map px per grain (≈1.5–2 screen px once stretched)
export const MASK_W = 480;  // stretched to the half's width
export const MASK_H = 160;  // tiled down the half
export const FRAMES = 24;
const JITTER = 0.3;         // how scattered the front is (0 = a straight wipe)
const LEAD = 0.22;          // how long (of the run) a grain slides before it goes

export type FrameBlobs = { mask: Blob[]; slide: Blob[] };
export type SandBlobs = { left: FrameBlobs; right: FrameBlobs };

type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export async function renderSandFrames(
  ctx: Ctx,
  toBlob: () => Promise<Blob>,
  options: { slide: boolean; yieldEvery?: () => Promise<void> },
): Promise<SandBlobs> {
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
  const draw = async (t: number, mirror: boolean, kind: "mask" | "slide") => {
    const image = ctx.createImageData(MASK_W, MASK_H);
    const data = image.data;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const moment = at[r * cols + c];
        let red = 128;
        let alpha = 255;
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
    return toBlob();
  };
  const left: FrameBlobs = { mask: [], slide: [] };
  const right: FrameBlobs = { mask: [], slide: [] };
  for (let i = 1; i <= FRAMES; i++) {
    const t = i / FRAMES;
    left.mask.push(await draw(t, false, "mask"));
    right.mask.push(await draw(t, true, "mask"));
    if (options.slide) {
      left.slide.push(await draw(t, false, "slide"));
      right.slide.push(await draw(t, true, "slide"));
    }
    await options.yieldEvery?.();
  }
  return { left, right };
}
