import { rail, test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep7-text";

/** When the agent stops instead of guessing: why, where it says so, and how it goes on. */
export const film: Film = {
  id: "ep7",
  episode: 7,
  scene: "rails",
  from: "2026-12-17T16:10",
  music: { src: "/scores/score-7.m4a", seconds: 138.03 },
  beats: [
    { say: "stopped", acts: [{ do: "look", at: rail(48), zoom: 1.3 }, { do: "mark", at: rail(48) }] },
    { say: "inbox", acts: [{ do: "look", at: "all" }, { do: "press", at: test("inbox-button") }, { do: "wait", seconds: 1 }] },
    { say: "open", acts: [{ do: "press", at: test("inbox-primary") }, { do: "wait", seconds: 1 }] },
    { say: "why", acts: [{ do: "look", at: test("spec-stopped-resume"), zoom: 1.3 }, { do: "mark", at: test("spec-stopped-resume") }] },
    { say: "rules", acts: [{ do: "look", at: { key: "specPanel:rules.heading" }, zoom: 1.35 }] },
    { say: "resume", time: "16:24", acts: [{ do: "press", at: test("spec-stopped-resume") }, { do: "look", at: "all" }, { do: "pass", app: 10, seconds: 4 }] },
    { say: "kept", acts: [{ do: "pass", app: 8, seconds: 4 }] },
    { say: "ready", time: "16:52", acts: [{ do: "pass", app: 20, seconds: 3 }, { do: "look", at: test("spec-deliver"), zoom: 1.3 }] },
  ],
};
