import { composer, confirmMerge, send, test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep4-text";

/** From proof to merge: what is checked before a delivery, and what happens after it. */
export const film: Film = {
  id: "ep4",
  episode: 4,
  scene: "deliver",
  from: "2026-12-17T11:20",
  music: { src: "/scores/score-4.m4a", seconds: 155.57 },
  beats: [
    { say: "ready", acts: [{ do: "look", at: test("spec-deliver"), zoom: 1.3 }, { do: "mark", at: test("spec-deliver") }] },
    { say: "proof", acts: [{ do: "look", at: test("spec-criteria"), zoom: 1.35 }] },
    { say: "judge", acts: [{ do: "look", at: { css: "[data-testid=spec-criterion]", nth: 2 }, zoom: 1.35 }, { do: "mark", at: { css: "[data-testid=spec-criterion]", nth: 2 } }] },
    { say: "review", acts: [{ do: "look", at: { key: "specPanel:review.heading" }, zoom: 1.35 }, { do: "mark", at: { key: "specPanel:review.heading" }, shape: "line" }] },
    { say: "deliver", time: "11:23", acts: [{ do: "press", at: test("spec-deliver") }, { do: "pass", app: 4, seconds: 2.5 }, { do: "look", at: test("spec-merge"), zoom: 1.3 }] },
    { say: "change", time: "11:40", acts: [{ do: "look", at: "all" }, { do: "write", at: composer, text: "ask", seconds: 3.4 }, { do: "press", at: send }] },
    { say: "fixed", acts: [{ do: "pass", app: 14, seconds: 5 }] },
    { say: "again", time: "11:44", acts: [{ do: "look", at: test("spec-redeliver"), zoom: 1.35 }, { do: "mark", at: test("spec-redeliver") }, { do: "wait", seconds: 1.2 }, { do: "press", at: test("spec-redeliver") }, { do: "pass", app: 4, seconds: 2 }] },
    { say: "conflict", time: "12:30", acts: [{ do: "look", at: test("spec-merge"), zoom: 1.35 }, { do: "mark", at: test("spec-merge-detail"), shape: "line" }] },
    { say: "resolve", acts: [{ do: "press", at: test("spec-merge-action") }, { do: "wait", seconds: 0.8 }, { do: "look", at: "all" }, { do: "pass", app: 12, seconds: 5 }] },
    { say: "merge", time: "12:36", acts: [{ do: "look", at: { css: "[data-testid=spec-merge-action][data-action=merge]" }, zoom: 1.3 }, { do: "press", at: { css: "[data-testid=spec-merge-action][data-action=merge]" } }, { do: "wait", seconds: 1 }, { do: "press", at: confirmMerge }, { do: "pass", app: 3, seconds: 1.6 }] },
    { say: "closed", acts: [{ do: "look", at: "all" }] },
  ],
};
