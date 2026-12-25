import { closeSpec, confirmMerge, test } from "@/films/episodes/places";
import type { Act, Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep5-text";

/** A card of the board, and what it says. */
const whole = (id: number): Target => ({ css: `[data-ticket-id="${id}"]` });
const title = (id: number): Target => ({ css: `[data-ticket-id="${id}"] h3` });
const chain = test("spec-chain");
/** From a Spec's card to the question of which chain it goes to. */
const toChain = (id: number): Act[] => [{ do: "press", at: title(id) }, { do: "press", at: test("spec-panel-more") }, { do: "press", at: test("spec-action-chain") }];
/** Behind the ones that are in it already. */
const behind = (id: number): Act[] => [...toChain(id), { do: "press", at: test("chain-add-confirm") }, { do: "wait", seconds: 0.4 }, { do: "key", name: "Escape" }];
/** The closed ones. Where the filter's names do not fit in a row they are in a menu: its first press opens it there, and shows them all here. */
const closed: Act[] = [{ do: "press", at: { css: "[data-testid=specs-status-chip-all], [data-testid=specs-status-more]" } }, { do: "press", at: { css: "[data-testid=specs-status-option-done], [data-testid=specs-status-chip-done]" } }];

/** Specs that build on each other: one after another, on one branch, to one pull request. */
export const film: Film = {
  id: "ep5",
  episode: 5,
  scene: "launch",
  from: "2026-12-17T12:10",
  music: { src: "/scores/score-5.m4a", seconds: 129.4 },
  beats: [
    { say: "three", acts: [{ do: "scroll", at: title(51) }, { do: "look", at: title(52), zoom: 1.3 }, { do: "wait", seconds: 0.3 }, { do: "point", at: whole(51) }, { do: "wait", seconds: 0.5 }, { do: "point", at: whole(52) }, { do: "wait", seconds: 0.5 }, { do: "point", at: whole(53) }] },
    { say: "first", acts: [{ do: "look", at: "all" }, ...toChain(51), { do: "wait", seconds: 0.3 }, { do: "look", at: test("chain-add-dialog"), zoom: 1.6 }] },
    { say: "name", acts: [{ do: "write", at: test("chain-add-name"), text: "chain", seconds: 1.8 }, { do: "press", at: test("chain-add-confirm") }, { do: "look", at: "all" }, { do: "wait", seconds: 0.3 }, { do: "press", at: closeSpec }, { do: "look", at: chain, zoom: 1.35 }, { do: "wait", seconds: 1.2 }] },
    { say: "rest", acts: [{ do: "look", at: "all" }, ...behind(52)] },
    { say: "rest", acts: behind(53) },
    { say: "order", acts: [{ do: "look", at: chain, zoom: 1.35 }, { do: "wait", seconds: 1.8 }, { do: "press", at: test("chain-member-more-52") }, { do: "wait", seconds: 1.8 }, { do: "key", name: "Escape" }] },
    { say: "launch", time: "12:14", acts: [{ do: "press", at: test("chain-launch") }, { do: "wait", seconds: 0.2 }, { do: "look", at: test("chain-launch-dialog"), zoom: 1.4 }, { do: "wait", seconds: 2 }, { do: "press", at: test("chain-launch-confirm") }, { do: "look", at: chain, zoom: 1.35 }] },
    { say: "one", acts: [{ do: "wait", seconds: 5 }] },
    { say: "next", time: "12:51", acts: [{ do: "pass", app: 18, seconds: 4.5 }, { do: "mark", at: test("chain-note") }] },
    { say: "last", time: "13:40", acts: [{ do: "pass", app: 44, seconds: 4.5 }, { do: "mark", at: test("chain-pr"), shape: "line" }] },
    { say: "merge", time: "13:52", acts: [{ do: "press", at: { css: "[data-testid=spec-chain] [data-testid=spec-merge-action][data-action=merge]" } }, { do: "wait", seconds: 0.2 }, { do: "look", at: test("spec-merge-confirm"), zoom: 1.6 }, { do: "wait", seconds: 1.4 }, { do: "press", at: confirmMerge }, { do: "look", at: "all" }, { do: "pass", app: 3, seconds: 1.2 }] },
    { say: "done", acts: [...closed, { do: "look", at: title(52), zoom: 1.3 }, { do: "wait", seconds: 1.4 }] },
  ],
};
