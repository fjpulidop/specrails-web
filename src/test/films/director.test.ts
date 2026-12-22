import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StageClock } from "@/films/clock";
import { APP, Director, type Moment } from "@/films/director";
import type { StageWindow } from "@/films/hands";
import { CLOSE_SECONDS, END_SECONDS, TITLE_SECONDS, actSeconds, readingSeconds, timeline, type Act, type Beat, type Film, type FilmText } from "@/films/script";
import { layOut } from "./stage";

const text: FilmText = { title: "T", about: "A", close: "C", one: "One line", idea: "Hi", names: "The names" };
const film = (beats: Beat[]): Film => ({ id: "ep", episode: 0, scene: "idea", from: "2026-12-10T09:00", beats }) as Film;

function stage(beats: Beat[], options: { suggestion?: () => string; resting?: () => boolean } = {}) {
  const clock = new StageClock();
  const told: Array<Partial<Moment>> = [];
  const noises: string[] = [];
  const camera = document.createElement("div");
  const marks = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const cursor = { desktop: document.createElement("div"), phone: document.createElement("div") };
  const terminal = { suggestion: vi.fn(options.suggestion ?? (() => "Launch it")), type: vi.fn(), send: vi.fn(), aim: vi.fn(), answer: vi.fn(), resting: vi.fn(options.resting ?? (() => true)) };
  const made = film(beats);
  const line = timeline(made, { en: text });
  const director = new Director(made, text, line, clock, { camera, box: APP, cursor, marks, window: () => window as StageWindow, terminal }, { play: (noise) => void noises.push(noise) }, (moment) => void told.push(moment));
  director.open();
  return { clock, told, noises, camera, marks, cursor, terminal, director, line };
}

describe("the time of a film", () => {
  it("gives each beat what its acts need or what its line takes to read, whichever is longer", () => {
    const acts: Act[] = [{ do: "press", at: {} }, { do: "wait", seconds: 9 }, { do: "ask", seconds: 2 }, { do: "look", at: "all" }];
    expect(acts.map(actSeconds)).toEqual([1.1, 9, 2.4, 0.5]);
    expect(readingSeconds("Two words")).toBe(2.4);
    expect(readingSeconds(Array(31).fill("word").join(" "))).toBeCloseTo(10);
    expect(readingSeconds("一个代理会一个人把它做完，然后告诉你它做了什么，还有它没有做什么。")).toBeGreaterThan(4);
    const line = timeline(film([{ say: "one" }, { acts: [{ do: "wait", seconds: 10 }], rest: 1 }]), { en: text });
    expect(line.beats.map(({ from, to }) => [from, Number((to - from).toFixed(3))])).toEqual([[TITLE_SECONDS, 2.7], [TITLE_SECONDS + 2.7, 11.3]]);
    expect(line.length).toBeCloseTo(line.close + CLOSE_SECONDS + END_SECONDS);
  });
  it("breathes a little when the score is longer, and says when it does not fit", () => {
    const beats: Beat[] = [{ acts: [{ do: "wait", seconds: 9.7 }] }];
    const long = timeline({ ...film(beats), music: { src: "x", seconds: 200 } }, { en: text });
    expect(long.beats[0].to - long.beats[0].from).toBeCloseTo(12);
    expect(timeline({ ...film(beats), music: { src: "x", seconds: 20 } }, { en: text }).spare).toBeLessThan(0);
  });
});

describe("the director", () => {
  let restore = () => {};
  beforeEach(() => {
    restore = layOut(window, `<button id="go" data-at="100 100 80 20">Go</button><input id="field" data-at="100 200 300 20"><p id="words" data-at="100 300 200 20">Words</p>`);
  });
  afterEach(() => {
    restore();
    vi.restoreAllMocks();
  });

  it("tells the story: its line, its date, and how it ends", async () => {
    const { director, told, line, clock } = stage([{ say: "one", time: "2026-12-11T08:15" }, { say: "names", time: "09:30" }]);
    expect(told[0]).toMatchObject({ phase: "title", time: "2026-12-10T09:00" });
    const win = { Date, performance: { now: () => 0 } } as unknown as Window & typeof globalThis;
    clock.install(win);
    await director.jump(line.beats[1].from + 0.1);
    expect(told).toContainEqual({ time: "2026-12-11T08:15" });
    expect(told).toContainEqual({ phase: "story", say: "one" });
    // An hour alone is of the day the story is in.
    expect(told).toContainEqual({ time: "2026-12-11T09:30" });
    expect(new win.Date().getHours()).toBe(9);
    await director.jump(line.length);
    expect(told.slice(-2).map((moment) => moment.phase)).toEqual(["close", "end"]);
  });

  it("moves the hand, presses, writes letter by letter and looks closer", async () => {
    const pressed = vi.fn();
    document.getElementById("go")!.addEventListener("click", pressed);
    const { director, line, cursor, camera, noises } = stage([
      { acts: [{ do: "press", at: { css: "#go" } }, { do: "write", at: { css: "#field" }, text: "idea", seconds: 1 }, { do: "look", at: { css: "#go" }, zoom: 2 }] },
    ]);
    const values: string[] = [];
    document.getElementById("field")!.addEventListener("input", (event) => values.push((event.target as HTMLInputElement).value));
    for (let t = 0; t < line.close - 0.1; t += 0.05) {
      director.frame(t, 50);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    expect(pressed).toHaveBeenCalledTimes(1);
    expect(values).toEqual(["H", "Hi"]);
    expect(director.missing).toEqual([]);
    expect(cursor.desktop.style.transform).toMatch(/^translate\(250px, 210px\)/);
    expect(camera.style.transform).toMatch(/scale\(2\)$/);
    expect(noises).toEqual(["click", "click", "key", "key"]);
  });

  it("is silent and has no transitions while it catches up", async () => {
    const { director, line, noises, camera } = stage([{ acts: [{ do: "write", at: { css: "#field" }, text: "idea", seconds: 1 }, { do: "look", at: { css: "#go" } }] }]);
    await director.jump(line.close - 0.01);
    expect((document.getElementById("field") as HTMLInputElement).value).toBe("Hi");
    expect(noises).toEqual([]);
    expect(camera.style.transition).toBe("none");
  });

  it("draws a line or a ring with its note, and rubs them out with the next line", async () => {
    vi.spyOn(Range.prototype, "getBoundingClientRect").mockReturnValue({ x: 100, y: 300, width: 40, height: 20 } as DOMRect);
    const { director, line, marks } = stage([{ acts: [{ do: "mark", at: { css: "#words" }, note: "names" }, { do: "mark", at: { css: "#words" }, shape: "line" }] }, { say: "one" }]);
    await director.jump(line.beats[1].from - 0.05);
    expect(marks.querySelectorAll("path")).toHaveLength(2);
    expect(marks.querySelector("text")?.textContent).toBe("The names");
    await director.jump(line.beats[1].from + 0.05);
    expect(marks.childNodes).toHaveLength(0);
  });

  it("lets the app live until the target is there, and writes down what never came", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    // What never comes is waited for in real seconds: here each look at the clock is one.
    let real = 0;
    vi.spyOn(performance, "now").mockImplementation(() => (real += 1000));
    const { director, line, clock } = stage([{ acts: [{ do: "press", at: { css: "#later" } }, { do: "point", at: { css: "#never" } }] }]);
    const win = { Date, performance: { now: () => 0 } } as unknown as Window & typeof globalThis;
    clock.install(win);
    const pressed = vi.fn();
    win.setTimeout(() => {
      document.body.insertAdjacentHTML("beforeend", `<button id="later" data-at="500 500 80 20">Later</button>`);
      document.getElementById("later")!.addEventListener("click", pressed);
    }, 7000);
    await director.jump(line.close);
    expect(pressed).toHaveBeenCalledTimes(1);
    expect(director.missing).toEqual(['desktop: {"css":"#never"}']);
    expect(error).toHaveBeenCalled();
  });

  it("makes time pass faster, shows the phone, and speaks through the agent's terminal", async () => {
    const { director, line, clock, told, terminal } = stage([
      { acts: [{ do: "show", view: "both" }, { do: "pass", app: 60, seconds: 2 }] },
      { acts: [{ do: "ask", seconds: 1 }, { do: "settle" }, { do: "answer", yes: true }] },
    ]);
    const win = { Date, performance: { now: () => 0 } } as unknown as Window & typeof globalThis;
    clock.install(win);
    await director.jump(line.beats[1].from);
    expect(told).toContainEqual({ view: "both" });
    expect(win.performance.now()).toBeGreaterThan(60_000);
    await director.jump(line.close);
    expect(terminal.type.mock.lastCall).toEqual(["Launch it"]);
    expect(terminal.send).toHaveBeenCalledWith("Launch it");
    expect(terminal.aim).toHaveBeenCalledWith(true);
    expect(terminal.answer).toHaveBeenCalledWith(true);
  });

  it("says so when the agent never finishes", async () => {
    const { director, line } = stage([{ acts: [{ do: "settle" }] }], { resting: () => false });
    await director.jump(line.close);
    expect(director.missing).toEqual(["terminal: still working"]);
  });
});
