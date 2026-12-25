/*
 * How a film is written: beats, each with a line in the margin and what the
 * person does meanwhile. A beat lasts what its acts take or what its line takes
 * to be read in the slowest of the eight languages, so every language has the
 * same film.
 */
import type { LanguageId } from "@/lib/i18n";
import type { Target } from "@/films/hands";

export type { Target } from "@/films/hands";

/** The two apps a film can show, and an agent's terminal outside them. */
export type Stage = "desktop" | "phone";
/** What is in the picture: the window, the phone before it, or the terminal of another agent. */
export type View = "desktop" | "both" | "terminal";

export type Act =
  /** Moves to the target and presses it. */
  | { do: "press"; at: Target; on?: Stage }
  /** Rests on the target. */
  | { do: "point"; at: Target; on?: Stage }
  /** Writes a line of the film's texts in the field (pressed before). */
  | { do: "write"; at: Target; text: string; seconds: number; on?: Stage }
  | { do: "key"; name: string; on?: Stage }
  | { do: "scroll"; at: Target; on?: Stage }
  /** The camera goes to a target of the window, or back to the whole of it. On the phone, to a target of its screen where not all of it fits. */
  | { do: "look"; at: Target | "all"; zoom?: number; on?: Stage }
  /** A pencil mark on the window, with an optional note beside it. */
  | { do: "mark"; at: Target; shape?: "ring" | "line"; note?: string }
  /** The film goes on; the app too. */
  | { do: "wait"; seconds: number }
  /** The app lives this much in the meantime, seen as it goes. */
  | { do: "pass"; app: number; seconds: number }
  /** The app stands still until the next line: what it does next belongs to it. */
  | { do: "hold" }
  | { do: "show"; view: View }
  /** At the terminal of the agent outside: writes what it suggests next, or answers what it asks; and waits for it to finish. */
  | { do: "ask"; seconds: number }
  | { do: "answer"; yes: boolean }
  | { do: "settle" };

export interface Beat {
  /** The line of the margin, by its name in the film's texts. */
  say?: string;
  /** The hour of the story, from here on: `HH:MM`, and the day when it changes. */
  time?: string;
  acts?: Act[];
  /** Seconds to breathe at the end. */
  rest?: number;
}

export interface Film {
  id: string;
  episode: number;
  /** The scene of the Desktop demo it happens in. */
  scene: string;
  /** A scene that came to the demo with what this film shows, when its own was there before. Until the demo has it, the site leaves the film out. */
  since?: string;
  /** The day the story starts, `YYYY-MM-DDTHH:MM`. */
  from: string;
  view?: View;
  beats: Beat[];
  /** The score, and how long it lasts: the film fits in it. */
  music?: { src: string; seconds: number };
}

/** The words of a film in one language: `title`, `about`, `close` and the ones its beats name. */
export type FilmText = Record<string, string> & { title: string; about: string; close: string };
export type FilmTexts = Record<LanguageId, FilmText>;

/** How long each act keeps the hand, in seconds. */
export const TAKES = { move: 0.8, press: 0.3, look: 0.5, mark: 0.7, scroll: 0.9, key: 0.3, show: 0.9, answer: 1, settle: 0.2 } as const;
/** How much longer than it needs each beat may last. */
const BREATH = 0.2;
export const TITLE_SECONDS = 4.2;
export const CLOSE_SECONDS = 4.6;
export const END_SECONDS = 5;

export function actSeconds(act: Act): number {
  switch (act.do) {
    case "press": return TAKES.move + TAKES.press;
    case "point": return TAKES.move;
    case "write": return TAKES.move + TAKES.press + act.seconds;
    case "ask": return act.seconds + 0.4;
    case "wait":
    case "pass": return act.seconds;
    case "hold": return 0;
    default: return TAKES[act.do];
  }
}

/** Seconds to read a line without hurry: words, or signs where there are no spaces. */
export function readingSeconds(text: string): number {
  const signs = (text.match(/[\u3040-\u30ff\u3400-\u9fff]/g) ?? []).length;
  return Math.max(2.4, signs > text.length / 3 ? signs / 6.5 : text.split(/\s+/).length / 3.1);
}

export interface TimedBeat extends Beat {
  from: number;
  to: number;
  /** The day and hour it happens at, `YYYY-MM-DDTHH:MM`: an hour alone is of the day the story is in. */
  date: string;
}
export interface Timeline {
  beats: TimedBeat[];
  /** When the closing line and the mark come. */
  close: number;
  end: number;
  length: number;
  /** Seconds the beats leave free (negative: the film does not fit its score). */
  spare: number;
}

/** Places the beats one after another with room to breathe where the score leaves it. */
export function timeline(film: Film, texts: Partial<FilmTexts>): Timeline {
  const needs = film.beats.map((beat) => {
    const acts = (beat.acts ?? []).reduce((sum, act) => sum + actSeconds(act), 0);
    const line = beat.say ? Math.max(...Object.values(texts).map((text) => readingSeconds(text[beat.say!] ?? ""))) : 0;
    return Math.max(acts, line) + 0.3 + (beat.rest ?? 0);
  });
  const total = needs.reduce((sum, need) => sum + need, 0);
  const frame = TITLE_SECONDS + CLOSE_SECONDS + END_SECONDS;
  const spare = film.music ? film.music.seconds - frame - total : 0;
  // Room to breathe, and no more: the score fades with the last picture.
  const share = Math.min(BREATH, Math.max(0, spare) / total);
  let at = TITLE_SECONDS;
  let date = film.from;
  const beats = film.beats.map((beat, index) => {
    const from = at;
    at += needs[index] * (1 + share);
    if (beat.time) date = beat.time.includes("T") ? beat.time : `${date.slice(0, 10)}T${beat.time}`;
    return { ...beat, from, to: at, date };
  });
  return { beats, close: at, end: at + CLOSE_SECONDS, length: at + CLOSE_SECONDS + END_SECONDS, spare };
}
