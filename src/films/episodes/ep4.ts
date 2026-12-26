import { board, closed, composer, confirmMerge, send, test, title, unfold } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep4-text";

/** A criterion in the panel of the Spec, how it stands, and what the agent says of it, which is the last thing there. */
const criterion = (id: string): Target => ({ css: `[data-criterion-id=${id}]` });
const stands = (id: string, how: "verified" | "judgement"): Target => ({ key: `specPanel:criteria.standing.${how}`, in: criterion(id) });
const said = (id: string): Target => ({ css: "p", nth: -1, in: criterion(id) });
const says = (id: string): Target => ({ css: `[data-testid=${id}] p`, nth: 0 });
/** How many, beside the heading of a part of the panel. */
const counts = (id: string): Target => ({ css: `[data-testid=${id}] h3 + span` });
/** It folds the panel over the conversation, or brings it back. */
const strip = test("mission-run-strip-toggle");
const merge: Target = { css: "[data-testid=spec-merge-action][data-action=merge]" };

/** From proof to merge: what is checked before a delivery, and what happens after it. */
export const film: Film = {
  id: "ep4",
  episode: 4,
  scene: "deliver",
  from: "2026-12-17T11:20",
  music: { src: "/scores/score-4.m4a", seconds: 155.57 },
  beats: [
    { say: "ready", acts: [{ do: "wait", seconds: 0.8 }, unfold, { do: "look", at: test("spec-task-deliver"), zoom: 1.3 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: says("spec-task-deliver"), shape: "line" }] },
    { say: "proof", acts: [{ do: "look", at: test("spec-criteria"), zoom: 1.3 }, { do: "wait", seconds: 1 }, { do: "mark", at: stands("C1", "verified"), shape: "line" }, { do: "wait", seconds: 0.4 }, { do: "mark", at: stands("C2", "verified"), shape: "line" }] },
    { say: "judge", acts: [{ do: "wait", seconds: 0.4 }, { do: "mark", at: stands("C3", "judgement"), shape: "line" }, { do: "wait", seconds: 1 }, { do: "mark", at: said("C3"), shape: "line" }] },
    { say: "review", acts: [{ do: "look", at: test("spec-review"), zoom: 1.3 }, { do: "wait", seconds: 1.2 }, { do: "mark", at: { css: "[data-testid=spec-review] p span", nth: -1 }, shape: "line" }] },
    { say: "deliver", time: "11:23", acts: [{ do: "press", at: test("spec-deliver") }, { do: "pass", app: 4, seconds: 2.5 }, { do: "look", at: test("spec-merge"), zoom: 1.3 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: test("spec-panel-pr"), shape: "line" }] },
    { say: "change", time: "11:40", acts: [{ do: "look", at: composer, zoom: 1.3 }, { do: "write", at: composer, text: "ask", seconds: 3.4 }, { do: "press", at: send }, { do: "wait", seconds: 0.6 }, { do: "hold" }] },
    { say: "fixed", acts: [{ do: "pass", app: 3, seconds: 4.6 }, { do: "hold" }] },
    { say: "again", time: "11:44", acts: [{ do: "pass", app: 3, seconds: 1 }, unfold, { do: "look", at: test("spec-redeliver"), zoom: 1.3 }, { do: "wait", seconds: 0.8 }, { do: "mark", at: says("spec-task-redeliver"), shape: "line" }, { do: "wait", seconds: 2.4 }, { do: "press", at: test("spec-redeliver") }, { do: "hold" }] },
    { say: "conflict", time: "12:00", acts: [{ do: "pass", app: 4, seconds: 1.6 }, { do: "look", at: test("spec-merge"), zoom: 1.3 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: test("spec-merge-detail"), shape: "line" }] },
    { say: "resolve", acts: [{ do: "press", at: test("spec-merge-action") }, { do: "wait", seconds: 0.4 }, { do: "press", at: strip }, { do: "look", at: composer, zoom: 1.3 }, { do: "pass", app: 5.4, seconds: 4.4 }, { do: "mark", at: { css: "article p", nth: -2 }, shape: "line" }] },
    { say: "merge", time: "12:06", acts: [{ do: "press", at: strip }, { do: "look", at: test("spec-merge"), zoom: 1.3 }, { do: "wait", seconds: 1 }, { do: "press", at: merge }, { do: "look", at: test("spec-merge-confirm"), zoom: 1.5 }, { do: "wait", seconds: 0.4 }, { do: "press", at: confirmMerge }, { do: "look", at: "all" }, { do: "pass", app: 2, seconds: 1.6 }] },
    { say: "closed", acts: [{ do: "press", at: board }, ...closed, { do: "press", at: title(41) }, { do: "wait", seconds: 0.5 }, { do: "mark", at: test("spec-panel-pr"), shape: "line" }, { do: "wait", seconds: 0.8 }, { do: "look", at: test("spec-review"), zoom: 1.2 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: counts("spec-criteria"), shape: "line" }, { do: "mark", at: counts("spec-review"), shape: "line" }], rest: 0.8 },
  ],
};
