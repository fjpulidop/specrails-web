import { afterEach, describe, expect, it, vi } from "vitest";
import { StageClock } from "@/films/clock";

type Stage = Window & typeof globalThis;
/** What the clock takes over of an app's window. */
function appWindow(animations: unknown[] = []): Stage {
  return { Date, performance: { now: () => 0 }, document: { getAnimations: () => animations, timeline: { currentTime: 5000 } } } as unknown as Stage;
}

describe("the clock of a film", () => {
  afterEach(() => vi.restoreAllMocks());

  it("gives the app its date, its timers and its frames, and only moves when the film does", () => {
    const clock = new StageClock();
    const win = appWindow();
    clock.setStory(new Date("2026-12-10T09:00:00Z"));
    clock.install(win);
    const heard: string[] = [];
    win.setTimeout(() => heard.push("late"), 100);
    win.setTimeout((word: string) => heard.push(word), 20, "soon");
    const every = win.setInterval(() => heard.push("tick"), 40);
    const dropped = win.setTimeout(() => heard.push("never"), 10);
    win.clearTimeout(dropped);
    win.requestAnimationFrame((now) => heard.push(`frame ${now}`));
    win.cancelAnimationFrame(win.requestAnimationFrame(() => heard.push("no frame")));
    expect(heard).toEqual([]);

    clock.tick(50);
    expect(heard).toEqual(["soon", "tick", "frame 50"]);
    expect(win.performance.now()).toBe(50);
    expect(win.Date.now()).toBe(Date.parse("2026-12-10T09:00:00.050Z"));
    expect(new win.Date().toISOString()).toBe("2026-12-10T09:00:00.050Z");
    expect(new win.Date("2020-01-01T00:00:00Z").getUTCFullYear()).toBe(2020);
    clock.tick(60);
    win.clearInterval(every);
    clock.tick(500);
    expect(heard.slice(3)).toEqual(["tick", "late"]);
  });

  it("says whole milliseconds, however the film moves", () => {
    const clock = new StageClock();
    const win = appWindow();
    clock.install(win);
    clock.tick(16.67);
    expect(Number.isInteger(win.Date.now())).toBe(true);
  });

  it("lives ahead until something is there, and goes on when a timer fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const clock = new StageClock();
    const win = appWindow();
    clock.install(win);
    let there = false;
    win.setTimeout(() => {
      throw new Error("the app's own");
    }, 10);
    win.setTimeout(() => (there = true), 3000);
    expect(await clock.hurry(10_000, () => there)).toBe(true);
    expect(win.performance.now()).toBeGreaterThanOrEqual(3000);
    expect(win.performance.now()).toBeLessThan(3200);
    expect(await clock.hurry(100, () => false)).toBe(false);
    expect(error).toHaveBeenCalledWith("[film]", expect.any(Error));
    clock.reset();
    expect(win.performance.now()).toBe(0);
  });

  it("gives what the app downloads the real time it takes, without living ahead for nothing", async () => {
    const clock = new StageClock();
    const win = appWindow();
    clock.install(win);
    let arrived = false;
    window.setTimeout(() => (arrived = true), 120);
    expect(await clock.hurry(60_000, () => arrived, 20)).toBe(true);
    expect(win.performance.now()).toBeLessThan(20_000);
    expect(await clock.hurry(400, () => false, 20)).toBe(false);
  });

  it("lets what one app has asked the other arrive, before the one who asked gives up on it", async () => {
    const clock = new StageClock();
    const win = appWindow();
    clock.install(win);
    const heard: string[] = [];
    win.setTimeout(() => heard.push("given up"), 15_000);
    // An answer needs a few turns of the page on its way.
    void (async () => {
      for (let turns = 0; turns < 8; turns++) await Promise.resolve();
      heard.push("answered");
    })();
    await clock.hurry(20_000);
    expect(heard).toEqual(["answered", "given up"]);
  });

  it("ends what CSS would have ended when it hurries, and leaves alone what has no end", async () => {
    const clock = new StageClock();
    const short = { effect: { getComputedTiming: () => ({ endTime: 200 }) }, finish: vi.fn() };
    const forever = { effect: { getComputedTiming: () => ({ endTime: Infinity }) }, finish: vi.fn() };
    clock.install(appWindow([short, forever]));
    await clock.hurry(500);
    expect(short.finish).toHaveBeenCalled();
    expect(forever.finish).not.toHaveBeenCalled();
  });

  it("stops and goes on with what CSS moves", () => {
    const clock = new StageClock();
    const running = { playState: "running", pause: vi.fn(), play: vi.fn() };
    const paused = { playState: "paused", pause: vi.fn(), play: vi.fn() };
    clock.install(appWindow([running, paused]));
    clock.hold(true);
    expect(running.pause).toHaveBeenCalledTimes(1);
    expect(paused.pause).not.toHaveBeenCalled();
    clock.hold(false);
    expect(paused.play).toHaveBeenCalledTimes(1);
  });

  it("starts an animation at the moment of the page that is that moment of the app", () => {
    const set: Array<number | null> = [];
    class FakeAnimation {}
    Object.defineProperty(FakeAnimation.prototype, "startTime", { configurable: true, get: () => null, set: (at: number | null) => void set.push(at) });
    const win = Object.assign(appWindow(), { Animation: FakeAnimation }) as unknown as Stage;
    const clock = new StageClock();
    clock.install(win);
    clock.tick(300);
    const animation = new win.Animation();
    animation.startTime = 200;
    animation.startTime = null;
    expect(set).toEqual([4900, null]);
  });
});
