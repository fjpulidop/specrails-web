import { card, closeSpec, confirmMerge, test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep5-text";

/** Specs that build on each other: one after another, on one branch, to one pull request. */
export const film: Film = {
  id: "ep5",
  episode: 5,
  scene: "launch",
  from: "2026-12-17T12:10",
  music: { src: "/scores/score-5.m4a", seconds: 129.4 },
  beats: [
    { say: "three", acts: [{ do: "look", at: card(52), zoom: 1.2 }, { do: "point", at: card(51) }, { do: "wait", seconds: 0.4 }, { do: "point", at: card(52) }, { do: "wait", seconds: 0.4 }, { do: "point", at: card(53) }] },
    { say: "first", acts: [{ do: "look", at: "all" }, { do: "press", at: card(51) }, { do: "wait", seconds: 0.5 }, { do: "press", at: test("spec-panel-more") }, { do: "wait", seconds: 0.3 }, { do: "press", at: test("spec-action-chain") }, { do: "wait", seconds: 0.4 }] },
    { say: "name", acts: [{ do: "write", at: test("chain-add-name"), text: "chain", seconds: 1.8 }, { do: "press", at: test("chain-add-confirm") }, { do: "wait", seconds: 0.9 }, { do: "press", at: closeSpec }, { do: "wait", seconds: 0.4 }] },
    { say: "rest", acts: [{ do: "press", at: card(52) }, { do: "wait", seconds: 0.5 }, { do: "press", at: test("spec-panel-more") }, { do: "wait", seconds: 0.3 }, { do: "press", at: test("spec-action-chain") }, { do: "wait", seconds: 0.4 }, { do: "press", at: test("chain-add-confirm") }, { do: "wait", seconds: 0.9 }, { do: "press", at: closeSpec }, { do: "wait", seconds: 0.4 }] },
    { acts: [{ do: "press", at: card(53) }, { do: "wait", seconds: 0.5 }, { do: "press", at: test("spec-panel-more") }, { do: "wait", seconds: 0.3 }, { do: "press", at: test("spec-action-chain") }, { do: "wait", seconds: 0.4 }, { do: "press", at: test("chain-add-confirm") }, { do: "wait", seconds: 0.9 }, { do: "press", at: closeSpec }, { do: "wait", seconds: 0.4 }] },
    { say: "order", acts: [{ do: "look", at: test("spec-chain"), zoom: 1.35 }] },
    { say: "launch", time: "12:14", acts: [{ do: "press", at: test("chain-launch") }, { do: "wait", seconds: 1.2 }, { do: "press", at: test("chain-launch-confirm") }] },
    { say: "one", acts: [{ do: "look", at: test("spec-chain"), zoom: 1.35 }, { do: "pass", app: 14, seconds: 5 }] },
    { say: "next", time: "12:51", acts: [{ do: "pass", app: 26, seconds: 6 }] },
    { say: "last", time: "13:40", acts: [{ do: "pass", app: 40, seconds: 5 }] },
    { say: "merge", time: "13:52", acts: [{ do: "press", at: { css: "[data-testid=spec-chain] [data-testid=spec-merge-action][data-action=merge]" } }, { do: "wait", seconds: 1 }, { do: "press", at: confirmMerge }, { do: "pass", app: 3, seconds: 1.5 }] },
    { say: "done", acts: [{ do: "look", at: "all" }] },
  ],
};
