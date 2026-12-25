import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StageClock } from "@/films/clock";
import { APP, Director, momentAt, type Moment } from "@/films/director";
import type { StageWindow } from "@/films/hands";
import { CLOSE_SECONDS, END_SECONDS, TITLE_SECONDS, actSeconds, readingSeconds, timeline, type Act, type Beat, type Film, type FilmText } from "@/films/script";
import { layOut } from "./stage";

const text: FilmText = { title: "T", about: "A", close: "C", one: "One line", idea: "Hi", names: "The names" };
const film = (beats: Beat[]): Film => ({ id: "ep", episode: 0, scene: "idea", from: "2026-12-10T09:00", beats }) as Film;

/** The player's own sizes, unless a test says others: the app as big as it is, and the whole phone. */
const BOX: { width: number; height: number; scale: number } = { ...APP, scale: 1 };
const PHONE = { height: 892, above: 63, seen: 892 };

function stage(beats: Beat[], options: { suggestion?: () => string; resting?: () => boolean; box?: () => typeof BOX; seen?: number } = {}) {
  const clock = new StageClock();
  const told: Array<Partial<Moment>> = [];
  const noises: string[] = [];
  const camera = document.createElement("div");
  const marks = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const cursor = { desktop: document.createElement("div"), phone: document.createElement("div") };
  const phone = document.createElement("div");
  const terminal = { suggestion: vi.fn(options.suggestion ?? (() => "Launch it")), type: vi.fn(), send: vi.fn(), aim: vi.fn(), answer: vi.fn(), resting: vi.fn(options.resting ?? (() => true)) };
  const made = film(beats);
  const line = timeline(made, { en: text });
  const set = { camera, box: options.box ?? (() => BOX), phone: () => ({ body: phone, ...PHONE, seen: options.seen ?? PHONE.seen }), cursor, marks, window: () => window as StageWindow, terminal };
  const director = new Director(made, text, line, clock, set, { play: (noise) => void noises.push(noise) }, (moment) => void told.push(moment));
  director.open();
  return { clock, told, noises, camera, marks, cursor, phone, terminal, director, line, film: made };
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
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => window.setTimeout(() => frame(performance.now()), 0));
    restore = layOut(window, `<button id="go" data-at="100 100 80 20">Go</button><input id="field" data-at="100 200 300 20"><p id="words" data-at="100 300 200 20">Words</p>`);
  });
  afterEach(() => {
    restore();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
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

  it("goes under each line of a sentence that takes two, and round the whole of it", async () => {
    vi.spyOn(Range.prototype, "getBoundingClientRect").mockReturnValue({ x: 100, y: 300, width: 200, height: 40 } as DOMRect);
    vi.spyOn(Range.prototype, "getClientRects").mockReturnValue([{ x: 100, y: 300, width: 200, height: 20 }, { x: 100, y: 320, width: 90, height: 20 }] as unknown as DOMRectList);
    const { director, line, marks } = stage([{ acts: [{ do: "mark", at: { css: "#words" }, shape: "line" }] }, { acts: [{ do: "mark", at: { css: "#words" } }] }]);
    const strokes = () => [...marks.querySelectorAll("path")].map((path) => path.getAttribute("d")!);
    await director.jump(line.beats[0].to - 0.05);
    expect(strokes()).toEqual([expect.stringMatching(/^M98 324 /), expect.stringMatching(/^M98 344 /)]);
    await director.jump(line.close - 0.05);
    expect(strokes()).toHaveLength(1);
  });

  it("rubs out what it marked when the hand presses or the app scrolls, and not when the hand points", async () => {
    document.body.insertAdjacentHTML("beforeend", `<p id="far" data-at="100 900 200 20">Far</p>`);
    document.getElementById("far")!.scrollIntoView = function (this: Element) {
      this.setAttribute("data-at", "100 400 200 20");
    };
    const mark: Act = { do: "mark", at: { css: "#words" } };
    const { director, line, marks } = stage([
      { acts: [mark, { do: "point", at: { css: "#go" } }] },
      { acts: [mark, { do: "press", at: { css: "#go" } }] },
      { acts: [mark, { do: "look", at: { css: "#far" } }] },
    ]);
    const left: number[] = [];
    for (const { to } of line.beats) {
      await director.jump(to - 0.05);
      left.push(marks.childNodes.length);
    }
    expect(left).toEqual([1, 0, 0]);
  });

  it("rings what reaches the edge of the window without leaving it", async () => {
    document.getElementById("words")!.setAttribute("data-at", `0 300 ${APP.width} 40`);
    const { director, line, marks } = stage([{ acts: [{ do: "mark", at: { css: "#words" } }] }]);
    await director.jump(line.close - 0.05);
    const across = marks.querySelector("path")!.getAttribute("d")!.match(/-?[\d.]+/g)!.map(Number).filter((_, index) => index % 2 === 0);
    expect(Math.min(...across)).toBeGreaterThan(0);
    expect(Math.max(...across)).toBeLessThan(APP.width);
  });

  it("holds the app still until the next line", async () => {
    const { director, line, clock } = stage([{ acts: [{ do: "wait", seconds: 1 }, { do: "hold" }, { do: "wait", seconds: 5 }] }, { acts: [{ do: "wait", seconds: 1 }] }]);
    const win = { Date, performance: { now: () => 0 } } as unknown as Window & typeof globalThis;
    clock.install(win);
    await director.jump(line.beats[0].to - 0.05);
    const held = win.performance.now();
    expect(held).toBeLessThan((TITLE_SECONDS + 1.3) * 1000);
    await director.jump(line.close);
    expect(win.performance.now()).toBeGreaterThan(held + 900);
  });

  it("takes the hand away when there is nothing to press for a while, but not from what it points at", async () => {
    const { director, line, cursor } = stage([
      { acts: [{ do: "press", at: { css: "#go" } }, { do: "wait", seconds: 3 }] },
      { acts: [{ do: "point", at: { css: "#go" } }, { do: "wait", seconds: 3 }] },
    ]);
    const shown = async (t: number) => {
      await director.jump(t);
      return cursor.desktop.style.opacity;
    };
    expect(await shown(TITLE_SECONDS + 1.5)).toBe("1");
    expect(await shown(TITLE_SECONDS + 2.5)).toBe("0");
    expect(await shown(line.beats[1].to - 0.05)).toBe("1");
    expect(await shown(line.close)).toBe("0");
  });

  it("knows what the picture is at any second before the apps get there", () => {
    const { film, line } = stage([
      { say: "one", time: "2026-12-11T08:15", acts: [{ do: "show", view: "both" }] },
      { say: "names", time: "09:30", acts: [{ do: "wait", seconds: 2 }, { do: "show", view: "desktop" }] },
    ]);
    expect(momentAt(film, line, 1)).toEqual({ phase: "title", view: "desktop", say: undefined, time: "2026-12-10T09:00" });
    expect(momentAt(film, line, line.beats[0].from + 1)).toEqual({ phase: "story", view: "both", say: "one", time: "2026-12-11T08:15" });
    expect(momentAt(film, line, line.beats[1].from + 1)).toEqual({ phase: "story", view: "both", say: "names", time: "2026-12-11T09:30" });
    expect(momentAt(film, line, line.close)).toMatchObject({ phase: "close", view: "desktop", say: undefined });
    expect(momentAt(film, line, line.end).phase).toBe("end");
  });

  /** How close the camera is, and the first pixel of the app that it takes in. */
  const seen = (camera: HTMLElement) => {
    const [, x, scale] = /^translate\((-?[\d.]+)px, .*scale\(([\d.]+)\)$/.exec(camera.style.transform)!.map(Number);
    return { scale, left: -x / scale };
  };

  it("keeps looking at the same thing when the picture changes shape, close enough to read it", async () => {
    let box = BOX;
    const { director, line, camera } = stage([{ acts: [{ do: "look", at: { css: "#words" }, zoom: 1.2 }] }], { box: () => box });
    await director.jump(line.close - 0.05);
    expect(seen(camera).scale).toBeCloseTo(1.2);
    // A phone held upright.
    box = { width: 1080, height: 866, scale: 0.36 };
    director.fit();
    expect(13 * seen(camera).scale * box.scale).toBeCloseTo(9.5);
    expect(seen(camera).left).toBeLessThan(100);
  });

  it("goes to what it marks when it is out of the picture, and only then", async () => {
    document.body.insertAdjacentHTML("beforeend", `<p id="side" data-at="1000 650 100 20">Side</p>`);
    const { director, line, camera } = stage([
      { acts: [{ do: "look", at: { css: "#go" }, zoom: 2 }] },
      { acts: [{ do: "mark", at: { css: "#words" } }] },
      { acts: [{ do: "mark", at: { css: "#side" } }] },
    ]);
    await director.jump(line.beats[0].to - 0.05);
    const looked = seen(camera);
    await director.jump(line.beats[1].to - 0.05);
    expect(seen(camera)).toEqual(looked);
    await director.jump(line.close - 0.05);
    const { scale, left } = seen(camera);
    expect(scale).toBe(looked.scale);
    expect(left).toBeLessThan(1000);
    expect(left + APP.width / scale).toBeGreaterThan(1100);
  });

  it("steps back when what it marks does not fit in the picture, as far as it takes and no more", async () => {
    document.body.insertAdjacentHTML("beforeend", `<p id="long" data-at="100 400 700 20">Long</p>`);
    const { director, line, camera } = stage([
      { acts: [{ do: "look", at: { css: "#go" }, zoom: 2 }] },
      { acts: [{ do: "mark", at: { css: "#long" } }] },
    ]);
    await director.jump(line.beats[0].to - 0.05);
    const looked = seen(camera);
    expect(looked.left + APP.width / looked.scale).toBeLessThan(800);
    await director.jump(line.close - 0.05);
    const { scale, left } = seen(camera);
    expect(left).toBeLessThan(100);
    expect(left + APP.width / scale).toBeGreaterThan(800);
    expect(scale).toBeLessThan(looked.scale);
    expect(scale).toBeGreaterThan(1.4);
  });

  it.each([
    { does: "sees what it marked before together with what it marks", when: "there is room for both", at: [620, 30], drawn: 2 },
    { does: "rubs out what it marked before", when: "there is not", at: [900, 60], drawn: 1 },
  ])("$does when $when", async ({ at: [x, w], drawn }) => {
    document.body.insertAdjacentHTML("beforeend", `<p id="next" data-at="${x} 300 ${w} 20">Next</p>`);
    const { director, line, camera, marks } = stage([
      { acts: [{ do: "look", at: { css: "#go" }, zoom: 2 }, { do: "mark", at: { css: "#words" } }, { do: "mark", at: { css: "#next" } }] },
    ]);
    await director.jump(line.close - 0.05);
    const { scale, left } = seen(camera);
    expect(marks.querySelectorAll("path")).toHaveLength(drawn);
    expect(left).toBeLessThan(drawn > 1 ? 100 : x);
    expect(left + APP.width / scale).toBeGreaterThan(x + w);
    expect(scale).toBeGreaterThan(1.8);
  });

  it("looks at the beginning of a row that does not fit", async () => {
    document.getElementById("words")!.setAttribute("data-at", "40 300 1100 20");
    const { director, line, camera } = stage([{ acts: [{ do: "look", at: { css: "#words" }, zoom: 2 }] }]);
    await director.jump(line.close - 0.05);
    const { left } = seen(camera);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(40);
  });

  it("goes up and down the phone where it does not fit whole", async () => {
    document.body.insertAdjacentHTML("beforeend", `<button id="low" data-at="100 700 80 20">Low</button>`);
    const beats: Beat[] = [{ acts: [{ do: "press", at: { css: "#low" }, on: "phone" }] }, { acts: [{ do: "look", at: { css: "#go" }, on: "phone" }] }];
    const { director, line, phone } = stage(beats, { seen: 400 });
    await director.jump(line.beats[1].from - 0.05);
    expect(phone.style.transform).toBe("translateY(-492px)");
    await director.jump(line.close - 0.05);
    expect(phone.style.transform).toBe("translateY(0px)");
    const whole = stage(beats);
    await whole.director.jump(whole.line.close);
    expect(whole.phone.style.transform).toBe("translateY(0px)");
  });

  it("ends there when its apps are taken away", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { director, line } = stage([{ acts: [{ do: "press", at: { css: "#never" } }] }, { acts: [{ do: "press", at: { css: "#neither" } }] }]);
    const going = director.jump(line.close);
    director.close();
    await going;
    expect(director.missing).toEqual([]);
    expect(error).not.toHaveBeenCalled();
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

  it("presses what is there once the page has drawn it, also in a jump", async () => {
    const pressed: string[] = [];
    const heard = (event: Event) => void pressed.push((event.target as Element).id);
    document.body.innerHTML = `<button id="whole" data-at="100 100 300 20">Active, all, done</button>`;
    document.body.addEventListener("click", heard);
    // An app hears that something does not fit with a frame of the page, and folds it then.
    window.requestAnimationFrame(() => (document.body.innerHTML = `<button id="folded" data-at="100 100 80 20">Active</button>`));
    const { director, line } = stage([{ acts: [{ do: "press", at: { css: "#whole, #folded" } }] }]);
    await director.jump(line.close);
    document.body.removeEventListener("click", heard);
    expect(pressed).toEqual(["folded"]);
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
