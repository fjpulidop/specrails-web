import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FilmSound, type Noise } from "@/films/sound";

const started = vi.fn();
const param = () => ({ value: 1, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
const node = (more = {}) => ({ connect: vi.fn((to) => to), ...more });
let context: { resume: ReturnType<typeof vi.fn>; suspend: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn>; gains: { gain: { value: number } }[] };

beforeEach(() => {
  started.mockClear();
  vi.stubGlobal("AudioContext", class {
    currentTime = 0;
    sampleRate = 100;
    destination = {};
    gains: { gain: { value: number } }[] = [];
    resume = vi.fn(() => Promise.resolve());
    suspend = vi.fn(() => Promise.resolve());
    close = vi.fn(() => Promise.resolve());
    constructor() {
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

describe("the sound of a film", () => {
  it("starts its score where the film is, and says when the browser holds it back", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const sound = new FilmSound("/score.m4a");
    expect(await sound.start(12)).toBe(true);
    expect(scoreOf(sound).currentTime).toBe(12);
    play.mockRejectedValue(new DOMException("", "NotAllowedError"));
    expect(await sound.start(12)).toBe(false);
  });

  it("steps back while someone writes, and goes away with the last picture", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const sound = new FilmSound("/score.m4a");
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
    const sound = new FilmSound("/score.m4a");
    vi.spyOn(scoreOf(sound), "paused", "get").mockReturnValue(false);
    sound.settle(0.2, false, 16);
    expect(scoreOf(sound).currentTime).toBe(0);
    sound.settle(9, false, 16);
    expect(scoreOf(sound).currentTime).toBe(9);
  });

  it("has a noise for each thing touched, and none when muted", async () => {
    const sound = new FilmSound();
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

  it("rests with the film and leaves nothing open", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const sound = new FilmSound("/score.m4a");
    await sound.start(0);
    sound.stop();
    expect(context.suspend).toHaveBeenCalled();
    sound.close();
    expect(context.close).toHaveBeenCalled();
    expect(scoreOf(sound).hasAttribute("src")).toBe(false);
  });
});
