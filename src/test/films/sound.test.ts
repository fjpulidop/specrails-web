import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FilmSound, Noise } from "@/films/sound";

/** What sounds outlives each film: every test has its own. */
let films: typeof import("@/films/sound");
const started = vi.fn();
const param = () => ({ value: 1, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
const node = (more = {}) => ({ connect: vi.fn((to) => to), disconnect: vi.fn(), ...more });
let context: { resume: ReturnType<typeof vi.fn>; suspend: ReturnType<typeof vi.fn>; gains: { gain: { value: number }; disconnect: ReturnType<typeof vi.fn> }[] };
let contexts = 0;

beforeEach(async () => {
  vi.resetModules();
  films = await import("@/films/sound");
  contexts = 0;
  started.mockClear();
  vi.stubGlobal("AudioContext", class {
    currentTime = 0;
    sampleRate = 100;
    destination = {};
    gains: (typeof context)["gains"] = [];
    resume = vi.fn(() => Promise.resolve());
    suspend = vi.fn(() => Promise.resolve());
    constructor() {
      contexts++;
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      context = this;
    }
    createGain() {
      const gain = node({ gain: param() });
      this.gains.push(gain as never);
      return gain;
    }
    createBuffer = () => ({ getChannelData: () => new Float32Array(100) });
    createBufferSource = () => node({ start: started });
    createBiquadFilter = () => node({ frequency: param(), Q: param() });
    createOscillator = () => node({ frequency: param(), start: started, stop: vi.fn() });
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue(undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const scoreOf = (sound: FilmSound) => (sound as unknown as { score: HTMLAudioElement }).score;
const open = (src?: string) => {
  const sound = new films.FilmSound(src);
  sound.open();
  return sound;
};

describe("the sound of a film", () => {
  it("starts its score where the film is, and says when the browser holds it back", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const sound = open("/score.m4a");
    expect(await sound.start(12)).toBe(true);
    expect(scoreOf(sound).currentTime).toBe(12);
    play.mockRejectedValue(new DOMException("", "NotAllowedError"));
    expect(await sound.start(12)).toBe(false);
    // Stopped before it had begun is not held back.
    play.mockRejectedValue(new DOMException("", "AbortError"));
    expect(await sound.start(12)).toBe(true);
    // Nor is a score that is over before its film.
    play.mockClear();
    vi.spyOn(scoreOf(sound), "duration", "get").mockReturnValue(10);
    expect(await sound.start(12)).toBe(true);
    expect(play).not.toHaveBeenCalled();
  });

  it("wakes in the press that asks for a film, and what it woke goes on from film to film", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    films.wakeSound();
    expect(play).toHaveBeenCalledTimes(1);
    expect(context.resume).toHaveBeenCalled();
    const first = open("/one.m4a");
    const score = scoreOf(first);
    expect(play.mock.contexts[0]).toBe(score);
    await first.start(0);
    first.close();
    films.wakeSound();
    const second = open("/two.m4a");
    expect(scoreOf(second)).toBe(score);
    expect(score.src).toMatch(/two\.m4a$/);
    await second.start(0);
    expect(contexts).toBe(1);
  });

  it("stays as the person left it from one film to the next", () => {
    const first = open("/one.m4a");
    first.mute(true);
    first.close();
    const second = open("/two.m4a");
    expect(second.muted).toBe(true);
    expect(scoreOf(second).muted).toBe(true);
  });

  it("steps back while someone writes, and goes away with the last picture", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const sound = open("/score.m4a");
    const score = scoreOf(sound);
    const full = score.volume;
    sound.settle(1, true, 1000);
    expect(score.volume).toBeLessThan(full);
    sound.settle(2, false, 1000);
    expect(score.volume).toBeCloseTo(full);
    sound.settle(3, false, 1000, 0);
    expect(score.volume).toBe(0);
  });

  it("follows the film when it drifts", () => {
    const sound = open("/score.m4a");
    vi.spyOn(scoreOf(sound), "paused", "get").mockReturnValue(false);
    sound.settle(0.2, false, 16);
    expect(scoreOf(sound).currentTime).toBe(0);
    sound.settle(9, false, 16);
    expect(scoreOf(sound).currentTime).toBe(9);
  });

  it("has a noise for each thing touched, and none when muted", async () => {
    const sound = open();
    for (const noise of ["key", "space", "click", "tap", "tick", "pencil"] satisfies Noise[]) {
      // Before the person has pressed play there is nothing to sound with.
      sound.play(noise);
      expect(started).not.toHaveBeenCalled();
    }
    expect(await sound.start(0)).toBe(true);
    for (const noise of ["key", "space", "click", "tap", "tick", "pencil"] satisfies Noise[]) {
      started.mockClear();
      sound.play(noise);
      expect(started, noise).toHaveBeenCalled();
    }
    started.mockClear();
    sound.mute(true);
    expect(context.gains[0].gain.value).toBe(0);
    sound.play("key");
    expect(started).not.toHaveBeenCalled();
    sound.mute(false);
    expect(context.gains[0].gain.value).toBeGreaterThan(0);
  });

  it("rests with the film and leaves nothing of it", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const sound = open("/score.m4a");
    await sound.start(0);
    sound.stop();
    expect(context.suspend).toHaveBeenCalled();
    const score = scoreOf(sound);
    sound.close();
    expect(context.gains[0].disconnect).toHaveBeenCalled();
    expect(score.hasAttribute("src")).toBe(false);
  });
});
