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
  /** The size the camera fills, in the film's pixels, and how big one of them is on the screen: others once it is turned. */
  box: () => { width: number; height: number; scale: number };
  /** The phone, which goes up and down where it does not fit whole: how tall it is, what there is of it over its app, and how much is seen, in its own pixels. */
  phone: () => { body: HTMLElement | null; height: number; above: number; seen: number };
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

/** Each beat begins with its line; its first act comes this much later. */
const LEAD = 0.12;

/** What the picture is at second `t`, known before the apps have lived up to it. */
export function momentAt(film: Film, line: Timeline, t: number): Moment {
  let view = film.view ?? "desktop";
  let beat: TimedBeat | undefined;
  for (const begun of line.beats.filter(({ from }) => from <= t)) {
    let start = begun.from + LEAD;
    for (const act of begun.acts ?? []) {
      if (act.do === "show" && start <= t) view = act.view;
      start += actSeconds(act);
    }
    beat = begun;
  }
  const phase = t >= line.end ? "end" : t >= line.close ? "close" : beat ? "story" : "title";
  return { phase, view, say: phase === "story" ? beat?.say : undefined, time: beat?.date ?? film.from };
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

function underline({ x, y, w, h }: Rect): string {
  const under = y + h + 3;
  return `M${x - 2} ${under + 1} C ${x + w * 0.3} ${under - 1.5}, ${x + w * 0.65} ${under + 2.5}, ${x + w + 3} ${under - 1.5}`;
}

function ring({ x, y, w, h }: Rect): string {
  const [cx, cy] = [x + w / 2, y + h / 2];
  // Whole inside the window, whose edge would cut it: a row of the sidebar starts at it.
  const [rx, ry] = [Math.min(w / 2 + 11, (Math.min(cx, APP.width - cx) - 3) / 1.1), h / 2 + 8];
  const points = Array.from({ length: 15 }, (_, index) => {
    const angle = -2.4 + (Math.PI * 2 * 1.1 * index) / 14;
    const wobble = 1 + 0.045 * Math.sin(index * 2.3) + index * 0.004;
    return `${(cx + Math.cos(angle) * rx * wobble).toFixed(1)} ${(cy + Math.sin(angle) * ry * wobble).toFixed(1)}`;
  });
  return `M${points[0]} ` + points.slice(1).map((point, index) => (index % 2 ? "" : "S") + point).join(" ");
}

/** Where all of it is, with that much room around it, as far as the window goes. */
function around(rows: Rect[], room = 0): Rect {
  const left = Math.max(0, Math.min(...rows.map(({ x }) => x)) - room);
  const top = Math.max(0, Math.min(...rows.map(({ y }) => y)) - room);
  const right = Math.min(APP.width, Math.max(...rows.map(({ x, w }) => x + w)) + room);
  const bottom = Math.min(APP.height, Math.max(...rows.map(({ y, h }) => y + h)) + room);
  return { x: left, y: top, w: right - left, h: bottom - top };
}
/** What the pencil needs around what it marks. */
const ROOM = { ring: 14, line: 4 };

const terminalRests = (set: Set) => () => set.terminal.resting();

/** How tall the words of the apps are, and the least they may be on the visitor's screen when the camera goes to them. */
const WORDS = 13;
const LEGIBLE = 9.5;

/** The acts of the hand; how long it stays where it has pressed, and the least that it goes away for. */
const HANDED = ["press", "point", "write"];
const LINGERS: Record<Stage, number> = { desktop: 0.7, phone: 0.25 };
const AWAY = 0.8;

export class Director {
  private readonly cues: Cue[] = [];
  private next = 0;
  private reached = 0;
  private running = false;
  private catching: Promise<void> = Promise.resolve();
  private rate = 1;
  private framed: { at: Rect | "all"; zoom: number; pan: boolean } = { at: "all", zoom: 1, pan: false };
  /** How close the camera is, and what fits of the app in the picture, from its middle. */
  private zoom = 1;
  private half = { x: APP.width / 2, y: APP.height / 2 };
  private focus = { x: APP.width / 2, y: APP.height / 2 };
  /** The height of the phone's app that was used last, and how far up the phone has gone for it. */
  private used = 0;
  private raised = 0;
  /** Where the marks are that were drawn since the film last said where to look. */
  private marked: Rect | null = null;
  private fast = false;
  private closed = false;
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
    this.restHand();
    this.at(line.close, () => {
      this.tell({ phase: "close", say: undefined });
      this.clearMarks();
    });
    this.at(line.end, () => this.tell({ phase: "end" }));
    this.cues.sort((a, b) => a.t - b.t);
    this.fit();
  }

  /** Before the apps load, for what they seed is dated in the story, and again when it starts: opening them took its time. */
  open(): void {
    this.clock.setStory(new Date(`${this.film.from}:00`));
    this.tell({ phase: "title", time: this.film.from, view: this.film.view ?? "desktop", say: undefined });
  }

  /** The second the apps have lived up to. */
  get second(): number {
    return this.reached;
  }

  /** The picture has another shape: the camera looks at the same thing in it. */
  fit(): void {
    const fast = this.fast;
    this.fast = true;
    this.look(this.framed.at, this.framed.zoom, this.framed.pan);
    this.raise(this.used);
    this.fast = fast;
  }

  /** The apps it played with are gone: whatever it was in the middle of ends there. */
  close(): void {
    this.closed = true;
    this.next = this.cues.length;
  }

  private at(t: number, run: Cue["run"]): void {
    this.cues.push({ t, run });
  }

  /** Nobody leaves the pointer over what there is to read, nor a finger on the glass: with nothing to press for a while, the hand goes away. */
  private restHand(): void {
    const done: Array<{ from: number; until: number }> = [];
    for (const beat of this.line.beats) {
      let t = beat.from + LEAD;
      for (const act of beat.acts ?? []) {
        const from = t;
        t += actSeconds(act);
        // What it points at, it points at until the next line.
        if (HANDED.includes(act.do)) done.push({ from, until: act.do === "point" ? beat.to : t + LINGERS[("on" in act && act.on) || "desktop"] });
      }
    }
    done.forEach(({ until }, index) => {
      if ((done[index + 1]?.from ?? Infinity) - until > AWAY) this.at(until, () => this.hand(null));
    });
  }

  private place(beat: TimedBeat): void {
    const acts = beat.acts ?? [];
    this.at(beat.from, () => {
      this.rate = 1;
      if (beat.time) {
        this.clock.setStory(new Date(`${beat.date}:00`));
        this.tell({ time: beat.date });
      }
      this.clearMarks();
      this.tell({ phase: "story", say: beat.say });
    });
    let t = beat.from + LEAD;
    for (const act of acts) {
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
            if (win) this.bring(win, act.at);
          });
          break;
        case "look":
          this.at(start, async () => {
            if (act.at === "all") return this.look("all", 1);
            if (act.on === "phone") {
              const phone = await this.wait(act.at, "phone");
              const at = phone && hands.reveal(phone, act.at);
              if (at) this.raise(at.y + at.h / 2);
              return;
            }
            const win = await this.wait(act.at, "desktop");
            const rect = win && this.bring(win, act.at);
            if (rect) this.look(rect, act.zoom ?? 1.35);
          });
          break;
        case "mark":
          this.at(start, async () => {
            const win = await this.wait(act.at, "desktop");
            const rect = win && this.bring(win, act.at);
            if (!rect) return;
            const { shape = "ring" } = act;
            const lines = shape === "line" ? hands.lines(win, act.at) : [];
            const rows = lines.length ? lines : [hands.ink(win, act.at) ?? rect];
            this.keepWhole(around(rows, ROOM[shape]));
            this.mark(rows, shape, act.note ? this.text[act.note] : undefined);
          });
          break;
        case "pass":
          this.at(start, () => void (this.rate = act.app / act.seconds));
          this.at(start + act.seconds, () => void (this.rate = 1));
          break;
        case "hold":
          this.at(start, () => void (this.rate = 0));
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
    const there = () => this.closed || ((on === "phone" ? hands.reveal(win, target) : hands.find(win, target)) !== null && !hands.resting(win, target));
    const come = async () => there() || (await this.clock.hurry(PATIENCE, there, PACE));
    let found = await come();
    if (found && this.fast && !this.closed) {
      await this.clock.drawn();
      found = await come();
    }
    if (found) return this.closed ? null : win;
    this.missing.push(`${on}: ${JSON.stringify(target)}`);
    console.error("[film] not on the screen", on, target);
    return null;
  }

  /** Scrolls to a target that is not in sight, and what was marked goes with what it marked. */
  private bring(win: StageWindow, target: Target): Rect | null {
    const before = hands.find(win, target);
    const rect = hands.reveal(win, target, this.fast);
    if (win === this.set.window("desktop") && before && rect && before.y !== rect.y) this.clearMarks();
    return rect;
  }

  /** The hand is in one app at a time, or in none. */
  private hand(on: Stage | null): void {
    for (const [stage, hand] of Object.entries(this.set.cursor)) if (hand) hand.style.opacity = stage === on ? "1" : "0";
  }

  private place2d(on: Stage, x: number, y: number, seconds: number): void {
    this.hand(on);
    const element = this.set.cursor[on];
    if (!element) return;
    element.style.transition = this.fast ? "none" : `transform ${seconds}s ${EASE}, opacity .2s`;
    element.style.transform = `translate(${x}px, ${y}px)`;
  }

  private async reach(target: Target, on: Stage): Promise<void> {
    const win = await this.wait(target, on);
    const rect = win && this.bring(win, target);
    if (!rect) return;
    const { x, y } = hands.centre(rect);
    if (on === "desktop") this.keepInView(rect);
    else this.raise(y, 0.38);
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
    // What was marked is about to change.
    if (on === "desktop") this.clearMarks();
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

  /** The camera takes its time; none while the film is catching up. A `pan` brings it no closer than it is told. */
  private look(at: Rect | "all", zoom: number, pan = false): void {
    const { camera } = this.set;
    const box = this.set.box();
    // Where the box is taller than the window, the whole of it does not fit: the camera stays close.
    const cover = Math.max(box.width / APP.width, box.height / APP.height);
    // On a small screen it comes closer than the script says, as long as what it goes to fits.
    const near = at === "all" || pan ? 0 : Math.min(LEGIBLE / (WORDS * cover * box.scale), box.width / cover / (at.w + 48), box.height / cover / (at.h + 48));
    this.zoom = Math.max(zoom, near);
    const scale = cover * this.zoom;
    const half = (this.half = { x: box.width / scale / 2, y: box.height / scale / 2 });
    // What is read starts at its left: a label brings with it what follows on its line, and a long row loses its end, not its beginning. Where the whole does not fit, what is left out is the sidebar.
    const wanted = at === "all" ? { x: APP.width, y: this.focus.y } : { x: at.x + half.x * Math.min(Math.max(at.w / 2 / half.x, 0.88), 0.94), y: at.y + at.h / 2 };
    this.focus = {
      x: Math.min(Math.max(wanted.x, half.x), APP.width - half.x),
      y: Math.min(Math.max(wanted.y, half.y), APP.height - half.y),
    };
    this.framed = { at, zoom, pan };
    if (!pan) this.marked = null;
    camera.style.transition = this.fast ? "none" : `transform 1.25s ${EASE}`;
    camera.style.transform = `translate(${box.width / 2 - this.focus.x * scale}px, ${box.height / 2 - this.focus.y * scale}px) scale(${scale})`;
  }

  private keepInView(rect: Rect): void {
    const { focus, half } = this;
    const { x, y } = hands.centre(rect);
    if (Math.abs(x - focus.x) > half.x * 0.92 || Math.abs(y - focus.y) > half.y * 0.92) this.look(rect, this.zoom, true);
  }

  /**
   * What is marked is seen whole: the camera goes to what is out of the picture, and further away if it takes that. What was
   * marked before it is seen with it when there is room for both, and is rubbed out when there is not.
   */
  private keepWhole(now: Rect): void {
    const { focus, half } = this;
    const both = this.marked ? around([this.marked, now]) : now;
    const isSeen = now.x >= focus.x - half.x && now.x + now.w <= focus.x + half.x && now.y >= focus.y - half.y && now.y + now.h <= focus.y + half.y;
    const hasRoom = both.w <= half.x * 2 && both.h <= half.y * 2;
    if (!isSeen && !hasRoom) this.clearMarks();
    const at = (this.marked = isSeen || hasRoom ? both : now);
    if (isSeen) return;
    const fits = Math.min((half.x * 2) / at.w, (half.y * 2) / at.h) * 0.94;
    this.look(at, Math.max(1, this.zoom * Math.min(1, fits)), true);
  }

  /** The phone goes up or down until height `y` of its app is in the middle of what is seen of it; not when it is within `reach` of it. */
  private raise(y: number, reach = 0): void {
    const { body, height, above, seen } = this.set.phone();
    this.used = y;
    if (Math.abs(above + y - (this.raised + seen / 2)) <= seen * reach) return;
    this.raised = Math.min(Math.max(0, above + y - seen / 2), Math.max(0, height - seen));
    if (!body) return;
    body.style.transition = this.fast ? "none" : `transform .9s ${EASE}`;
    body.style.transform = `translateY(${-this.raised}px)`;
  }

  private clearMarks(): void {
    this.marked = null;
    this.set.marks.replaceChildren();
  }

  /** A pencil line that is not straight under each row, or a ring that does not quite close around the only one. */
  private mark(rows: Rect[], shape: "ring" | "line", note?: string): void {
    const { marks } = this.set;
    const drawn = 620 / rows.length;
    rows.forEach((row, index) => {
      const path = document.createElementNS(SVG, "path");
      path.setAttribute("d", shape === "line" ? underline(row) : ring(row));
      marks.append(path);
      const length = path.getTotalLength?.() ?? 0;
      path.style.strokeDasharray = `${length}`;
      if (!this.fast) path.animate?.([{ strokeDashoffset: length }, { strokeDashoffset: 0 }], { duration: drawn, delay: drawn * index, easing: "ease-out", fill: "backwards" });
    });
    if (!this.fast) this.sound.play("pencil");
    if (!note) return;
    const { x, y, w, h } = rows[rows.length - 1];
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
    if (!this.running) this.catching = this.catchUp(t);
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
    await this.catching;
    this.fast = true;
    this.running = true;
    let at = this.reached;
    const live = (until: number) => this.clock.hurry((until - at) * 1000 * this.rate, () => this.closed);
    try {
      while (this.next < this.cues.length && this.cues[this.next].t <= t) {
        const cue = this.cues[this.next++];
        if (cue.t > at) await live(cue.t);
        at = Math.max(at, cue.t);
        if (!this.closed) await cue.run();
      }
      if (t > at) await live(t);
      this.reached = t;
    } finally {
      this.fast = false;
      this.running = false;
    }
  }
}
