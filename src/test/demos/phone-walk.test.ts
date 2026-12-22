import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { walk } from "@/components/demos/phone-walk";
import type { StageWindow, Target } from "@/films/hands";

vi.mock("@/films/hands", async (original) => ({ ...(await original<typeof import("@/films/hands")>()), press: vi.fn(), release: vi.fn() }));
const { press } = await import("@/films/hands");

const rect = { x: 10, y: 20, w: 40, h: 40 };
/** A phone on which only `shown` can be touched, and pressing something changes that. */
function phone(shown: string[], after: Record<string, string[]> = {}) {
  let now = shown;
  let steps: string[] = [];
  const handle = {
    find: ({ key }: Target) => (key && now.includes(key) ? { ...rect, x: 10 * (now.indexOf(key) + 1) } : null),
    reveal: vi.fn(),
    start: vi.fn(),
  };
  vi.mocked(press).mockImplementation((_, x) => {
    const key = x === 392 ? "outside" : now[Math.round((x - 20) / 10) - 1];
    steps = [...steps, key];
    now = after[key] ?? now;
  });
  return { win: { innerWidth: 400, innerHeight: 800, specrailsDemo: handle } as unknown as StageWindow, handle, pressed: () => steps };
}

const go = async (win: StageWindow, keys: string[], stop = new AbortController(), finger = vi.fn()) => {
  const done = walk(win, keys.map((key) => ({ key })), { signal: stop.signal, finger, patience: 900 });
  await vi.advanceTimersByTimeAsync(20_000);
  return { arrived: await done, finger };
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("a walk through Companion", () => {
  it("starts from the first screen and presses each step, with the finger in sight", async () => {
    const { win, handle, pressed } = phone(["menu"], { menu: ["mission"], mission: ["spec"] });
    const { arrived, finger } = await go(win, ["menu", "mission", "spec"]);
    expect(handle.start).toHaveBeenCalledOnce();
    expect(pressed()).toEqual(["menu", "mission", "spec"]);
    expect(arrived).toBe(true);
    expect(finger).toHaveBeenCalledWith({ x: 30, y: 40 });
    expect(finger).toHaveBeenLastCalledWith(undefined);
  });

  it("skips what is already open", async () => {
    const { win, pressed } = phone(["menu", "mission"]);
    await go(win, ["menu", "mission"]);
    expect(pressed()).toEqual(["mission"]);
  });

  it("closes a menu left open on something else", async () => {
    const { win, pressed } = phone(["search"], { outside: ["menu"], menu: ["mission"] });
    expect((await go(win, ["menu", "mission"])).arrived).toBe(true);
    expect(pressed()).toEqual(["outside", "menu", "mission"]);
  });

  it("looks further down for a step, and gives up when it never comes", async () => {
    const { win, handle, pressed } = phone(["menu"], { menu: [] });
    expect((await go(win, ["menu", "nowhere", "spec"])).arrived).toBe(false);
    expect(pressed()).toEqual(["menu"]);
    expect(handle.reveal).toHaveBeenCalledWith({ key: "nowhere" });
  });

  it("stops as soon as somebody else has the phone", async () => {
    const { win, pressed } = phone(["menu"], { menu: ["mission"] });
    const stop = new AbortController();
    vi.mocked(press).mockImplementationOnce(() => stop.abort());
    expect((await go(win, ["menu", "mission"], stop)).arrived).toBe(false);
    expect(pressed()).toEqual([]);
  });
});
