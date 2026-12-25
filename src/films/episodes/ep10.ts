import { board, card, closed, closeSpec, confirmMerge, missions, rail, test, title } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep10-text";

/** On a card, which computer is building it. */
const builtOn = (id: number): Target => ({ css: "[data-testid=built-elsewhere]", in: { css: `[data-ticket-id="${id}"]` } });
/** In the list of missions, the last one that spoke on another computer. */
const there: Target = { css: "[data-tour=sidebar-projects] button:has([data-testid=mission-elsewhere])" };
/** In the menu of profiles, the one in the cloud: its name, and whether it is up to date. */
const profile: Target = { css: "[data-testid=profile-shop] > span" };
/** On a rail, what the Spec has shown and what it has spent. */
const used = (nth: number): Target => ({ css: "[data-testid=spec-rail-line] + span > span", nth, in: rail(55) });
const answer: Target = { ...test("mission-order-option"), nth: 1 };
/** What the other computer says of itself before it is asked to build. */
const says = (nth: number): Target => ({ css: "[data-testid=where-says] li", nth });
/** Before going on here: what comes, and what stays. */
const comes = (nth: number): Target => ({ css: "[data-testid=continue-here-dialog] li", nth });
/** It opens the panel of the Spec over its conversation. */
const strip = test("mission-run-strip-toggle");
/** In the panel of a Spec, how it is. */
const head: Target = { css: "header", in: test("spec-panel") };
/** The same, once what is left is a yes to deliver it. */
const ready: Target = { css: "header", in: { css: "[data-testid=spec-panel]:has([data-testid=spec-order-deliver-row])" } };
const merge: Target = { css: "[data-testid=spec-merge-action][data-action=merge]" };

/** Two computers: what was begun on the laptop, at home, is followed, answered and finished at the office. */
export const film: Film = {
  id: "ep10",
  episode: 10,
  scene: "cloud",
  from: "2026-12-18T09:10",
  music: { src: "/scores/score-1.m4a", seconds: 121.68 },
  beats: [
    { say: "arrives", acts: [{ do: "wait", seconds: 0.8 }] },
    { say: "same", acts: [{ do: "press", at: test("profile-menu") }, { do: "wait", seconds: 0.2 }, { do: "look", at: test("profile-shop"), zoom: 1.35 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: profile, shape: "line" }, { do: "wait", seconds: 0.4 }, { do: "press", at: test("profile-shop") }, { do: "look", at: builtOn(55), zoom: 1.35 }] },
    { say: "where", acts: [{ do: "wait", seconds: 0.4 }, { do: "mark", at: builtOn(55), shape: "line" }, { do: "wait", seconds: 0.4 }, { do: "mark", at: builtOn(56), shape: "line" }] },
    { say: "seen", acts: [{ do: "look", at: rail(55), zoom: 1.5 }, { do: "wait", seconds: 0.4 }, { do: "pass", app: 32, seconds: 3 }, { do: "hold" }, { do: "mark", at: { ...test("spec-rail-line"), in: rail(55) }, shape: "line" }, { do: "mark", at: used(0), shape: "line" }, { do: "mark", at: used(-1), shape: "line" }] },
    { say: "asks", acts: [{ do: "look", at: "all" }, { do: "press", at: missions }, { do: "press", at: there }, { do: "wait", seconds: 0.4 }, { do: "look", at: test("mission-order-text"), zoom: 1.35 }, { do: "wait", seconds: 0.4 }, { do: "mark", at: { css: "article p", nth: -1 }, shape: "line" }] },
    { say: "answers", time: "09:12", acts: [{ do: "press", at: answer }, { do: "pass", app: 9, seconds: 3 }, { do: "hold" }, { do: "mark", at: test("message-sent-from"), shape: "line" }] },
    { say: "another", time: "09:20", acts: [{ do: "look", at: "all" }, { do: "press", at: board }, { do: "press", at: title(54) }, { do: "wait", seconds: 0.4 }, { do: "press", at: test("spec-build-alone") }, { do: "look", at: test("where-to-build"), zoom: 1.35 }, { do: "wait", seconds: 0.4 }, { do: "press", at: test("where-laptop") }] },
    { say: "has", acts: [{ do: "pass", app: 4, seconds: 1.4 }, { do: "mark", at: says(0), shape: "line" }, { do: "wait", seconds: 0.4 }, { do: "mark", at: says(1), shape: "line" }] },
    { say: "allowed", acts: [{ do: "press", at: test("spec-launch-confirm") }, { do: "look", at: "all" }, { do: "look", at: test("spec-panel-step"), zoom: 1.3 }, { do: "pass", app: 3, seconds: 2 }, { do: "hold" }, { do: "mark", at: { css: "p", in: test("spec-orders") }, shape: "line" }] },
    { say: "ready", time: "09:30", acts: [{ do: "look", at: "all" }, { do: "press", at: closeSpec }, { do: "press", at: missions }, { do: "pass", app: 42, seconds: 2.2 }, { do: "press", at: strip }, { do: "look", at: ready, zoom: 1.35 }] },
    { say: "word", acts: [{ do: "press", at: test("spec-order-deliver") }, { do: "look", at: head, zoom: 1.35 }, { do: "pass", app: 8, seconds: 1.9 }] },
    { say: "yours", acts: [{ do: "look", at: "all" }, { do: "press", at: test("continue-here") }, { do: "wait", seconds: 0.2 }, { do: "look", at: test("continue-here-dialog"), zoom: 1.4 }] },
    { say: "travels", acts: [{ do: "mark", at: comes(0), shape: "line" }, { do: "wait", seconds: 0.8 }, { do: "mark", at: comes(-1), shape: "line" }, { do: "wait", seconds: 0.8 }, { do: "press", at: test("continue-here-confirm") }, { do: "look", at: "all" }, { do: "pass", app: 2, seconds: 1 }] },
    { say: "merge", time: "09:36", acts: [{ do: "press", at: strip }, { do: "look", at: test("spec-merge"), zoom: 1.35 }, { do: "wait", seconds: 0.8 }, { do: "press", at: merge }, { do: "look", at: test("spec-merge-confirm"), zoom: 1.5 }, { do: "wait", seconds: 0.4 }, { do: "press", at: confirmMerge }, { do: "look", at: "all" }, { do: "pass", app: 2, seconds: 0.9 }] },
    { say: "done", acts: [{ do: "press", at: board }, ...closed, { do: "look", at: title(56), zoom: 1.3 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: card(56) }], rest: 0.8 },
  ],
};
