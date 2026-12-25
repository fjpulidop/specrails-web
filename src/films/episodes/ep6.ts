import { rail } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep6-text";

/** What a card of the board says: on the computer, beside the phone. */
const title = (id: number): Target => ({ css: `[data-ticket-id="${id}"] h3` });

/** The same missions, Specs and rails, from the phone. */
export const film: Film = {
  id: "ep6",
  episode: 6,
  scene: "companion",
  from: "2026-12-17T17:45",
  music: { src: "/scores/score-6.m4a", seconds: 169.33 },
  beats: [
    { say: "leaves", acts: [{ do: "show", view: "both" }, { do: "wait", seconds: 2 }] },
    { say: "same", acts: [{ do: "look", at: title(47), zoom: 1.3 }, { do: "press", at: { key: "open-menu" }, on: "phone" }, { do: "wait", seconds: 0.4 }, { do: "press", at: { key: "menu-project-demo-project-001" }, on: "phone" }, { do: "wait", seconds: 0.4 }, { do: "press", at: { key: "section-board" }, on: "phone" }, { do: "wait", seconds: 0.8 }, { do: "press", at: { key: "Rails" }, on: "phone" }, { do: "wait", seconds: 0.6 }] },
    { say: "question", acts: [{ do: "press", at: { key: "open-menu" }, on: "phone" }, { do: "press", at: { key: "menu-mission-demo-mission-55" }, on: "phone" }, { do: "wait", seconds: 1.2 }, { do: "point", at: { key: "section-missions" }, on: "phone" }, { do: "wait", seconds: 0.8 }] },
    { say: "answer", time: "17:52", acts: [{ do: "write", at: { key: "mission-composer" }, on: "phone", text: "reply", seconds: 3 }, { do: "press", at: { key: "mission-send" }, on: "phone" }, { do: "pass", app: 8, seconds: 3 }] },
    { say: "intent", acts: [{ do: "press", at: { key: "pill-spec" }, on: "phone" }, { do: "look", at: title(55), zoom: 1.3 }, { do: "wait", seconds: 2 }, { do: "scroll", at: { key: "spec-intent-add-criterion" }, on: "phone" }, { do: "wait", seconds: 1 }] },
    { say: "save", acts: [{ do: "press", at: { key: "spec-intent-accept-all" }, on: "phone" }, { do: "wait", seconds: 0.6 }, { do: "press", at: { key: "spec-intent-save" }, on: "phone" }, { do: "pass", app: 5, seconds: 1.5 }] },
    { say: "launch", acts: [{ do: "press", at: { key: "spec-build-alone" }, on: "phone" }, { do: "wait", seconds: 0.8 }, { do: "point", at: { key: "spec-launch-confirm" }, on: "phone" }, { do: "wait", seconds: 0.4 }, { do: "press", at: { key: "spec-launch-confirm" }, on: "phone" }, { do: "pass", app: 2, seconds: 1.3 }] },
    { say: "both", acts: [{ do: "show", view: "desktop" }, { do: "look", at: rail(55), zoom: 1.35 }, { do: "wait", seconds: 4 }] },
    { say: "ready", time: "18:40", acts: [{ do: "look", at: title(55), zoom: 1.3 }, { do: "show", view: "both" }, { do: "pass", app: 24, seconds: 3 }] },
    { say: "merge", acts: [{ do: "press", at: { key: "spec-merge-action" }, on: "phone" }, { do: "wait", seconds: 0.8 }, { do: "press", at: { key: "mcp-confirm-yes" }, on: "phone" }, { do: "pass", app: 3, seconds: 1.5 }] },
  ],
};
