/// <reference lib="webworker" />
import { MASK_H, MASK_W, renderSandFrames } from "./sand-frames";

// Draws the page-split frames off the main thread and hands back PNG blobs.
self.onmessage = async (event: MessageEvent<{ slide: boolean }>) => {
  try {
    const canvas = new OffscreenCanvas(MASK_W, MASK_H);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    const frames = await renderSandFrames(ctx, () => canvas.convertToBlob({ type: "image/png" }), { slide: event.data.slide });
    (self as unknown as Worker).postMessage({ frames });
  } catch {
    (self as unknown as Worker).postMessage({ frames: null });
  }
};
