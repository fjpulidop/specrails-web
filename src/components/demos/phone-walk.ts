import { centre, press, release, reveal, type Rect, type StageWindow, type Target } from "@/films/hands";
import walks from "@/components/demos/companion-walks.json";

/*
 * Walks through Companion: the app is pressed as a finger would press it, from
 * its first screen to the place a moment is about. There the visitor goes on.
 */

/** The walk of each moment of `COMPANION_COPY.moments`, in the same order. */
export const MOMENT_WALKS: readonly Target[][] = walks.moments;

const LOOK = 90;
/** How long the finger is seen before it presses, and what a screen takes to come in. */
const AIM = 260;
const SETTLE = 420;

const same = (a: Rect, b: Rect) => Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;

export interface WalkOptions {
  signal: AbortSignal;
  /** Where the finger is, in the app's own points; nothing when it is lifted. */
  finger: (at: { x: number; y: number } | undefined) => void;
  /** The longest a step is waited for. */
  patience?: number;
}

/** Walks `steps`. True when it got there; false when somebody else took over or a step never came. */
export async function walk(win: StageWindow, steps: readonly Target[], { signal, finger, patience = 6000 }: WalkOptions): Promise<boolean> {
  const rest = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));
  const seen = (target: Target | undefined) => Boolean(target && win.specrailsDemo?.find?.(target));

  /** Where it is, once it has stopped moving. */
  const place = async (target: Target): Promise<Rect | null> => {
    let last: Rect | null = null;
    for (let waited = 0; waited < patience && !signal.aborted; waited += LOOK) {
      const now = reveal(win, target);
      if (now && last && same(now, last)) return now;
      last = now;
      await rest(LOOK);
    }
    return null;
  };

  win.specrailsDemo?.start?.();
  await rest(SETTLE);
  try {
    // A menu left open on something else closes with a touch outside it.
    if (!seen(steps[0]) && !seen(steps[1])) {
      const [x, y] = [win.innerWidth - 8, win.innerHeight / 2];
      press(win, x, y);
      release(win, x, y);
      await rest(SETTLE);
    }
    for (const [index, step] of steps.entries()) {
      if (signal.aborted) return false;
      // Already open, as the menu may be.
      if (seen(steps[index + 1])) continue;
      const rect = await place(step);
      if (!rect || signal.aborted) return false;
      const { x, y } = centre(rect);
      finger({ x, y });
      await rest(AIM);
      if (signal.aborted) return false;
      press(win, x, y);
      await rest(LOOK);
      release(win, x, y);
      finger(undefined);
      await rest(SETTLE);
    }
    return !signal.aborted;
  } finally {
    finger(undefined);
  }
}
