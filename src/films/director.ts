/*
 * Plays a script on the real apps: the hand, the camera and the pencil. It owns
 * no picture of its own; it moves the elements the player gives it.
 */
import { StageClock } from "@/films/clock";
import * as hands from "@/films/hands";
import type { Rect, StageWindow, Target } from "@/films/hands";
import { TAKES, actSeconds, type Film, type FilmText, type Stage, type TimedBeat, type Timeline, type View } from "@/films/script";
import type { FilmSound } from "@/films/sound";

/** The window of the app inside a film, in its own pixels. */
export const APP = { width: 1180, height: 740 } as const;
/** How long the app may be made to live to reach what the film needs, in milliseconds. */
const PATIENCE = 180_000;
/** … and how many of its seconds fit in a real one meanwhile: a screen may still be on its way from the network. */
const PACE = 20;
const EASE = "cubic-bezier(0.3, 0, 0.15, 1)";
const SVG = "http://www.w3.org/2000/svg";

/** What the player lends: where the camera moves, the hands of each app, and what they wrap. */
export interface Set {
  camera: HTMLElement;
  /** The size the camera fills, in the film's pixels. */
  box: { width: number; height: number };
  /** The phone's is only there when there is a phone. */
  cursor: Record<Stage, HTMLElement | null>;
  marks: SVGSVGElement;
  window: (stage: Stage) => StageWindow | null;
  terminal: {
    /** What the agent suggests to ask next. */
    suggestion: () => string;
    type: (text: string) => void;
    send: (text: string) => void;
    /** Shows the hand over an answer, and gives it. */
    aim: (yes: boolean) => void;
    answer: (yes: boolean) => void;
    /** It waits for the person: it has finished, or asks for a yes. */
    resting: () => boolean;
  };
}

export interface Moment {
  say?: string;
  time?: string;
  view: View;
  phase: "title" | "story" | "close" | "end";
}

interface Cue {
  t: number;
  run: () => void | Promise<void>;
}

/** The letters of a line as they are typed: never at the same pace, and a breath at each comma. */
function typed(text: string, seconds: number): Array<{ upTo: number; after: number; space: boolean }> {
  const letters = [...text];
  let seed = 7;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const weights = letters.map((letter) => (/[.,;:?!。，、？]/.test(letter) ? 3 : letter === " " ? 1.3 : 0.6 + chance() * 0.9));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let spent = 0;
  return letters.map((letter, index) => {
    spent += weights[index];
    return { upTo: letters.slice(0, index + 1).join("").length, after: (spent / total) * seconds, space: letter === " " };
  });
}

const terminalRests = (set: Set) => () => set.terminal.resting();

export class Director {
  private readonly cues: Cue[] = [];
  private next = 0;
  private reached = 0;
  private running = false;
  private rate = 1;
  private zoom = 1;
  private focus = { x: APP.width / 2, y: APP.height / 2 };
  private fast = false;
  writing = false;
  /** What the script asked for and was not on the screen: a film that lies. */
  readonly missing: string[] = [];

  constructor(
    private readonly film: Film,
    private readonly text: FilmText,
    readonly line: Timeline,
    readonly clock: StageClock,
    private readonly set: Set,
    private readonly sound: Pick<FilmSound, "play">,
    private readonly tell: (moment: Partial<Moment>) => void,
  ) {
    for (const beat of line.beats) this.place(beat);
    this.at(line.close, () => {
      this.tell({ phase: "close", say: undefined });
      this.clearMarks();
    });
    this.at(line.end, () => this.tell({ phase: "end" }));
    this.cues.sort((a, b) => a.t - b.t);
    this.look("all", 1, true);
  }

  /** The date the apps show at `HH:MM` (or `YYYY-MM-DDTHH:MM`), keeping the day the story is in. */
  private day = "";
  private storyDate(time: string): Date {
    if (time.includes("T")) this.day = time.slice(0, 10);
    return new Date(time.includes("T") ? `${time}:00` : `${this.day}T${time}:00`);
  }
  /** Before the apps load: what they seed is dated in the story. */
  open(): void {
    this.clock.setStory(this.storyDate(this.film.from));
    this.tell({ phase: "title", time: this.film.from, view: this.film.view ?? "desktop", say: undefined });
  }

  private at(t: number, run: Cue["run"]): void {
    this.cues.push({ t, run });
  }

  private place(beat: TimedBeat): void {
    this.at(beat.from, () => {
      if (beat.time) {
        this.clock.setStory(this.storyDate(beat.time));
        this.tell({ time: beat.time.includes("T") ? beat.time : `${this.day}T${beat.time}` });
      }
      this.clearMarks();
      this.tell({ phase: "story", say: beat.say });
    });
    let t = beat.from + 0.12;
    for (const act of beat.acts ?? []) {
      const start = t;
      t += actSeconds(act);
      switch (act.do) {
        case "press":
        case "point":
        case "write": {
          const on = act.on ?? "desktop";
          this.at(start, () => this.reach(act.at, on));
          if (act.do === "point") break;
          this.at(start + TAKES.move, () => this.down(act.at, on));
          this.at(start + TAKES.move + 0.1, () => this.up(act.at, on));
          if (act.do !== "write") break;
          const line = this.text[act.text] ?? act.text;
          const from = start + TAKES.move + TAKES.press;
          this.at(from, () => {
            this.writing = true;
            // The pointer goes away while someone types, as it does on a computer.
            const hand = this.set.cursor[on];
            if (hand) hand.style.opacity = "0";
          });
          for (const { upTo, after, space } of typed(line, act.seconds * 0.94))
            this.at(from + after, () => {
              const win = this.set.window(on);
              if (win) hands.write(win, act.at, line.slice(0, upTo));
              if (!this.fast) this.sound.play(space ? "space" : "key");
            });
          this.at(from + act.seconds * 0.95, () => void (this.writing = false));
          break;
        }
        case "key":
          this.at(start, () => {
            const win = this.set.window(act.on ?? "desktop");
            if (win) hands.key(win, act.name);
          });
          break;
        case "scroll":
          this.at(start, async () => {
            const win = await this.wait(act.at, act.on ?? "desktop");
            if (win) hands.reveal(win, act.at, this.fast);
          });
          break;
        case "look":
          this.at(start, async () => {
            if (act.at === "all") return this.look("all", 1);
            const win = await this.wait(act.at, "desktop");
            const rect = win && hands.reveal(win, act.at, this.fast);
            if (rect) this.look(rect, act.zoom ?? 1.35);
          });
          break;
        case "mark":
          this.at(start, async () => {
            const win = await this.wait(act.at, "desktop");
            const rect = win && hands.reveal(win, act.at, this.fast);
            if (rect) this.mark((act.shape !== "line" && hands.ink(win, act.at)) || rect, act.shape ?? "ring", act.note ? this.text[act.note] : undefined);
          });
          break;
        case "pass":
          this.at(start, () => void (this.rate = act.app / act.seconds));
          this.at(start + act.seconds, () => void (this.rate = 1));
          break;
        case "show":
          this.at(start, () => this.tell({ view: act.view }));
          break;
        case "ask": {
          const { terminal } = this.set;
          let line = "";
          this.at(start, async () => {
            await this.clock.hurry(PATIENCE, () => terminal.suggestion() !== "");
            line = terminal.suggestion();
            this.writing = true;
          });
          // The words come from the agent's session, so their number is not known until then: a stroke is a share of them.
          const strokes = Math.max(12, Math.round(act.seconds * 14));
          for (let stroke = 1; stroke <= strokes; stroke++)
            this.at(start + (stroke / strokes) * act.seconds * 0.92, () => {
              terminal.type([...line].slice(0, Math.ceil(([...line].length * stroke) / strokes)).join(""));
              if (!this.fast) this.sound.play(stroke % 6 ? "key" : "space");
            });
          this.at(start + act.seconds, () => {
            this.writing = false;
            terminal.send(line);
          });
          break;
        }
        case "answer":
          this.at(start, async () => {
            await this.clock.hurry(PATIENCE, terminalRests(this.set));
            this.set.terminal.aim(act.yes);
          });
          this.at(start + TAKES.answer * 0.8, () => {
            if (!this.fast) this.sound.play("click");
            this.set.terminal.answer(act.yes);
          });
          break;
        case "settle":
          this.at(start, async () => {
            if (!(await this.clock.hurry(PATIENCE, terminalRests(this.set)))) this.missing.push("terminal: still working");
          });
          break;
        case "wait":
          break;
      }
    }
  }

  /** The app is made to live until the target is there: a film never waits, and never presses thin air. */
  private async wait(target: Target, on: Stage): Promise<StageWindow | null> {
    const win = this.set.window(on);
    if (!win) return null;
    // On the phone, what is further down has to be brought before it can be touched.
    const there = () => (on === "phone" ? hands.reveal(win, target) : hands.find(win, target)) !== null && !hands.resting(win, target);
    if (there() || (await this.clock.hurry(PATIENCE, there, PACE))) return win;
    this.missing.push(`${on}: ${JSON.stringify(target)}`);
    console.error("[film] not on the screen", on, target);
    return null;
  }

  private place2d(on: Stage, x: number, y: number, seconds: number): void {
    const { cursor } = this.set;
    for (const [stage, hand] of Object.entries(cursor)) if (hand) hand.style.opacity = stage === on ? "1" : "0";
    const element = cursor[on];
    if (!element) return;
    element.style.transition = this.fast ? "none" : `transform ${seconds}s ${EASE}, opacity .2s`;
    element.style.transform = `translate(${x}px, ${y}px)`;
  }

  private async reach(target: Target, on: Stage): Promise<void> {
    const win = await this.wait(target, on);
    const rect = win && hands.reveal(win, target, this.fast);
    if (!rect) return;
    if (on === "desktop") this.keepInView(rect);
    const { x, y } = hands.centre(rect);
    this.place2d(on, x, y, TAKES.move * 0.94);
    if (on === "desktop") hands.hover(win, x, y);
  }

  private point(target: Target, on: Stage): { win: StageWindow; x: number; y: number } | null {
    const win = this.set.window(on);
    const rect = win && hands.find(win, target);
    if (!rect) return null;
    return { win, ...hands.centre(rect) };
  }
  private pressed: { win: StageWindow; x: number; y: number } | null = null;
  private down(target: Target, on: Stage): void {
    const at = (this.pressed = this.point(target, on));
    if (!at) return;
    this.place2d(on, at.x, at.y, 0.08);
    this.set.cursor[on]?.setAttribute("data-down", "");
    if (!this.fast) this.sound.play(on === "phone" ? "tap" : "click");
    hands.press(at.win, at.x, at.y);
  }
  private up(target: Target, on: Stage): void {
    this.set.cursor[on]?.removeAttribute("data-down");
    const at = this.pressed;
    if (at) hands.release(at.win, at.x, at.y);
    this.pressed = null;
  }

  /** Seconds the camera takes; none while the film is catching up. */
  private look(at: Rect | "all", zoom: number, now = false): void {
    const { box, camera } = this.set;
    // Where the box is taller than the window, the whole of it does not fit: the camera stays close.
    const cover = Math.max(box.width / APP.width, box.height / APP.height);
    const scale = cover * zoom;
    const half = { x: box.width / scale / 2, y: box.height / scale / 2 };
    // What is read starts at its left: a label brings with it what follows on its line.
    const wanted = at === "all" ? this.focus : { x: at.x + Math.max(at.w / 2, half.x * 0.88), y: at.y + at.h / 2 };
    this.focus = {
      x: Math.min(Math.max(wanted.x, half.x), APP.width - half.x),
      y: Math.min(Math.max(wanted.y, half.y), APP.height - half.y),
    };
    this.zoom = zoom;
    camera.style.transition = now || this.fast ? "none" : `transform 1.25s ${EASE}`;
    camera.style.transform = `translate(${box.width / 2 - this.focus.x * scale}px, ${box.height / 2 - this.focus.y * scale}px) scale(${scale})`;
  }

  private keepInView(rect: Rect): void {
    const { box } = this.set;
    const scale = Math.max(box.width / APP.width, box.height / APP.height) * this.zoom;
    const half = { x: box.width / scale / 2, y: box.height / scale / 2 };
    const middle = hands.centre(rect);
    if (Math.abs(middle.x - this.focus.x) > half.x * 0.92 || Math.abs(middle.y - this.focus.y) > half.y * 0.92) this.look(rect, this.zoom);
  }

  private clearMarks(): void {
    this.set.marks.replaceChildren();
  }

  /** A pencil line that is not straight, or a ring that does not quite close. */
  private mark(rect: Rect, shape: "ring" | "line", note?: string): void {
    const { marks } = this.set;
    const path = document.createElementNS(SVG, "path");
    const { x, y, w, h } = rect;
    if (shape === "line") {
      const under = y + h + 3;
      path.setAttribute("d", `M${x - 2} ${under + 1} C ${x + w * 0.3} ${under - 1.5}, ${x + w * 0.65} ${under + 2.5}, ${x + w + 3} ${under - 1.5}`);
    } else {
      const [rx, ry, cx, cy] = [w / 2 + 11, h / 2 + 8, x + w / 2, y + h / 2];
      const points = Array.from({ length: 15 }, (_, index) => {
        const angle = -2.4 + (Math.PI * 2 * 1.1 * index) / 14;
        const wobble = 1 + 0.045 * Math.sin(index * 2.3) + index * 0.004;
        return `${(cx + Math.cos(angle) * rx * wobble).toFixed(1)} ${(cy + Math.sin(angle) * ry * wobble).toFixed(1)}`;
      });
      path.setAttribute("d", `M${points[0]} ` + points.slice(1).map((point, index) => (index % 2 ? "" : "S") + point).join(" "));
      // An even number of points closes the last curve.
      if ((points.length - 1) % 2) path.setAttribute("d", `${path.getAttribute("d")} ${points[points.length - 1]}`);
    }
    marks.append(path);
    const length = path.getTotalLength?.() ?? 0;
    path.style.strokeDasharray = `${length}`;
    if (!this.fast) path.animate?.([{ strokeDashoffset: length }, { strokeDashoffset: 0 }], { duration: 620, easing: "ease-out" });
    if (!this.fast) this.sound.play("pencil");
    if (!note) return;
    const words = document.createElementNS(SVG, "text");
    const right = x + w + 26;
    const fits = right + note.length * 11 < APP.width - 12;
    words.setAttribute("x", `${fits ? right : x + w / 2}`);
    words.setAttribute("y", `${fits ? y + h / 2 + 7 : y + h + 40}`);
    words.setAttribute("text-anchor", fits ? "start" : "middle");
    words.setAttribute("transform", `rotate(-2.4 ${right} ${y})`);
    words.textContent = note;
    marks.append(words);
    if (!this.fast) words.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 380, fill: "backwards" });
  }

  /** One frame of the film, at second `t`. */
  frame(t: number, ms: number): void {
    this.reached = t;
    this.clock.tick(ms * this.rate);
    if (!this.running) void this.catchUp(t);
  }

  /** Runs what is due by second `t`, one after another. */
  private async catchUp(t: number): Promise<void> {
    this.running = true;
    try {
      while (this.next < this.cues.length && this.cues[this.next].t <= t) await this.cues[this.next++].run();
    } finally {
      this.running = false;
    }
  }

  /** From where it is to second `t`, as fast as the apps can live it. */
  async jump(t: number): Promise<void> {
    this.fast = true;
    this.running = true;
    let at = this.reached;
    try {
      while (this.next < this.cues.length && this.cues[this.next].t <= t) {
        const cue = this.cues[this.next++];
        if (cue.t > at) await this.clock.hurry((cue.t - at) * 1000 * this.rate);
        at = Math.max(at, cue.t);
        await cue.run();
      }
      if (t > at) await this.clock.hurry((t - at) * 1000 * this.rate);
      this.reached = t;
    } finally {
      this.fast = false;
      this.running = false;
    }
  }
}
