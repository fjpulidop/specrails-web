import { board, card, closeSpec, missions, rail, test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep3-text";

/** The two ways to build a Spec: with the person there, or alone on a rail. */
export const film: Film = {
  id: "ep3",
  episode: 3,
  scene: "launch",
  from: "2026-12-17T10:05",
  music: { src: "/videos/score-3.m4a", seconds: 132.46 },
  beats: [
    { say: "board", acts: [{ do: "mark", at: card(54) }] },
    { say: "open", acts: [{ do: "press", at: card(54) }, { do: "wait", seconds: 0.8 }, { do: "mark", at: test("spec-build-live") }] },
    { say: "live", acts: [{ do: "press", at: test("spec-build-live") }, { do: "look", at: "all" }, { do: "wait", seconds: 0.6 }, { do: "press", at: closeSpec }, { do: "wait", seconds: 0.4 }, { do: "press", at: missions }, { do: "wait", seconds: 1.5 }] },
    { say: "talk", time: "10:09", acts: [{ do: "wait", seconds: 3 }] },
    { say: "yours", time: "10:31", acts: [{ do: "pass", app: 20, seconds: 4 }, { do: "look", at: test("spec-deliver"), zoom: 1.35 }, { do: "mark", at: test("spec-deliver") }] },
    { say: "other", time: "10:35", acts: [{ do: "look", at: "all" }, { do: "press", at: board }, { do: "wait", seconds: 0.6 }, { do: "press", at: { key: "agent:minimize" } }, { do: "wait", seconds: 0.4 }, { do: "press", at: card(52) }, { do: "wait", seconds: 0.6 }, { do: "press", at: test("spec-build-alone") }] },
    { say: "rules", acts: [{ do: "look", at: test("spec-launch-dialog"), zoom: 1.25 }] },
    { say: "launch", acts: [{ do: "press", at: test("spec-launch-confirm") }, { do: "look", at: "all" }, { do: "wait", seconds: 0.4 }, { do: "press", at: closeSpec }, { do: "wait", seconds: 0.4 }, { do: "press", at: { key: "agent:minimize" } }] },
    { say: "rail", acts: [{ do: "look", at: rail(52), zoom: 1.3 }, { do: "wait", seconds: 3 }] },
    { say: "places", acts: [{ do: "mark", at: test("spec-rails-summary"), shape: "line" }] },
    { say: "delivered", time: "11:12", acts: [{ do: "pass", app: 24, seconds: 5 }, { do: "look", at: rail(52), zoom: 1.3 }] },
  ],
};
