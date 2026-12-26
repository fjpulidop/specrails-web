import { card, closeSpec, composer, rail, test, title, unfold } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep3-text";

/** Over the board, the conversation of a Spec has a window of its own. */
const conversation = test("mission-terminal-tabs-root");
const says = (nth: number): Target => ({ css: "article p", nth, in: conversation });
const lone = rail(52);

/** The two ways to build a Spec: with the person there, or alone on a rail. */
export const film: Film = {
  id: "ep3",
  episode: 3,
  scene: "launch",
  from: "2026-12-17T10:05",
  music: { src: "/scores/score-3.m4a", seconds: 132.46 },
  beats: [
    { say: "board", acts: [{ do: "wait", seconds: 0.8 }, { do: "look", at: card(54) }, { do: "mark", at: card(54) }] },
    { say: "open", acts: [{ do: "press", at: title(54) }, { do: "wait", seconds: 0.6 }, { do: "look", at: test("spec-panel-build"), zoom: 1.3 }, { do: "wait", seconds: 0.4 }, { do: "mark", at: test("spec-build-live"), shape: "line" }, { do: "wait", seconds: 1 }, { do: "mark", at: test("spec-build-alone"), shape: "line" }] },
    { say: "live", acts: [{ do: "press", at: test("spec-build-live") }, { do: "look", at: "all" }, { do: "wait", seconds: 0.4 }, { do: "press", at: closeSpec }, { do: "look", at: conversation, zoom: 1.25 }, { do: "pass", app: 2, seconds: 4 }, { do: "hold" }] },
    { say: "talk", acts: [{ do: "pass", app: 1.6, seconds: 2 }, { do: "hold" }, { do: "mark", at: says(0), shape: "line" }, { do: "mark", at: says(1), shape: "line" }, { do: "wait", seconds: 0.6 }, { do: "point", at: composer }] },
    // Once it is ready, more than a minute of the app: it reads then what waits for the person, and with the mission in front it has nothing to announce later.
    { say: "yours", time: "10:31", acts: [{ do: "press", at: { key: "agent:maximize" } }, { do: "look", at: "all" }, { do: "pass", app: 12, seconds: 1.2 }, unfold, { do: "look", at: test("spec-task-deliver"), zoom: 1.3 }, { do: "pass", app: 62, seconds: 1.8 }, { do: "look", at: test("spec-deliver"), zoom: 1.3 }, { do: "mark", at: test("spec-deliver") }] },
    { say: "other", time: "10:35", acts: [{ do: "look", at: "all" }, { do: "press", at: { key: "agent:minimize" } }, { do: "wait", seconds: 0.3 }, { do: "press", at: title(52) }, { do: "wait", seconds: 0.6 }, { do: "press", at: test("spec-build-alone") }] },
    { say: "rules", acts: [{ do: "look", at: test("spec-launch-dialog"), zoom: 1.3 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: test("spec-rule-minutes"), shape: "line" }, { do: "wait", seconds: 0.4 }, { do: "mark", at: test("spec-rule-spend"), shape: "line" }, { do: "wait", seconds: 0.6 }, { do: "press", at: test("spec-launch-more") }, { do: "look", at: { key: "specPanel:rules.name.noProgress", in: test("spec-launch-dialog") }, zoom: 1.3 }, { do: "wait", seconds: 2.4 }] },
    { say: "launch", acts: [{ do: "press", at: test("spec-launch-confirm") }, { do: "look", at: "all" }, { do: "wait", seconds: 0.4 }, { do: "press", at: closeSpec }, { do: "wait", seconds: 0.4 }, { do: "press", at: { key: "agent:minimize" } }] },
    { say: "rail", acts: [{ do: "look", at: lone, zoom: 1.6 }, { do: "pass", app: 2, seconds: 2.4 }, { do: "hold" }, { do: "mark", at: { css: "[data-testid=spec-rail-line] + span", in: lone }, shape: "line" }, { do: "wait", seconds: 0.4 }, { do: "mark", at: { css: "[data-testid=spec-rail-time] + span", in: lone }, shape: "line" }] },
    { say: "places", acts: [{ do: "hold" }, { do: "mark", at: test("spec-rails-summary"), shape: "line" }] },
    { say: "delivered", time: "11:12", acts: [{ do: "pass", app: 24, seconds: 3.4 }, { do: "mark", at: { css: "[data-run-state]", in: lone }, shape: "line" }], rest: 1 },
  ],
};
