import { composer, panel, send, test } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep2-text";

/** A part of the Intent's card, and what opens a line of it. */
const part = (name: string, nth = 0): Target => ({ css: `[data-testid=spec-intent-${name}]`, nth });
const opens = (name: string, nth: number): Target => ({ css: "button", in: part(name, nth) });
/** Only in the panel: outside it, some languages say the same of other things. */
const label = (key: string): Target => ({ key: `specPanel:${key}`, in: panel });
const [theirs, criteria, decisions, repositories, saved] = ["card.questions", "card.criteria", "card.decisions", "repositories.label", "build.prompt"].map(label);
/** As close as the whole width of the card allows. */
const zoom = 1.3;
/** Who can tell that the third criterion is met. */
const judgement: Target = { key: "specPanel:criteria.kind.judgement", in: part("criterion", 2) };

/** From the idea to the Intent: the agreement, on one card, before anything is built. */
export const film: Film = {
  id: "ep2",
  episode: 2,
  scene: "idea",
  since: "cloud",
  from: "2026-12-17T09:15",
  music: { src: "/scores/score-2.m4a", seconds: 126.23 },
  beats: [
    { say: "idea", acts: [{ do: "wait", seconds: 0.8 }, { do: "look", at: composer }, { do: "write", at: composer, text: "ask", seconds: 6 }, { do: "press", at: send }, { do: "wait", seconds: 0.8 }, { do: "hold" }] },
    { say: "looks", acts: [{ do: "look", at: test("agent-tool-row"), zoom: 1.3 }, { do: "pass", app: 0.8, seconds: 3.6 }, { do: "hold" }] },
    { say: "intent", time: "09:17", acts: [{ do: "look", at: part("outcome"), zoom }, { do: "pass", app: 5, seconds: 2 }] },
    { say: "question", acts: [{ do: "look", at: part("questions"), zoom }, { do: "mark", at: theirs, shape: "line" }, { do: "wait", seconds: 2.4 }, { do: "press", at: part("option") }] },
    { say: "criteria", acts: [{ do: "look", at: part("criteria"), zoom }, { do: "wait", seconds: 0.6 }, { do: "mark", at: criteria, shape: "line" }] },
    { say: "judgement", acts: [{ do: "press", at: opens("criterion", 2) }, { do: "wait", seconds: 0.6 }, { do: "mark", at: judgement }] },
    { say: "decisions", time: "09:19", acts: [{ do: "look", at: part("decisions"), zoom }, { do: "mark", at: decisions, shape: "line" }, { do: "wait", seconds: 1.6 }, { do: "press", at: opens("decision", 0) }, { do: "wait", seconds: 0.6 }, { do: "point", at: part("turn") }] },
    { say: "repositories", acts: [{ do: "look", at: test("spec-repositories"), zoom }, { do: "wait", seconds: 0.6 }, { do: "mark", at: repositories, shape: "line" }, { do: "wait", seconds: 2.4 }, { do: "point", at: { css: "[data-testid=spec-repository]", nth: 1 } }] },
    { say: "reader", acts: [{ do: "press", at: part("fold-check") }, { do: "wait", seconds: 0.4 }, { do: "look", at: test("spec-mark"), zoom }] },
    { say: "yes", time: "09:20", acts: [{ do: "look", at: part("gesture"), zoom }, { do: "wait", seconds: 1 }, { do: "press", at: part("save") }, { do: "pass", app: 6, seconds: 2 }] },
    { say: "saved", acts: [{ do: "look", at: test("spec-panel-build"), zoom }, { do: "wait", seconds: 1.4 }, { do: "mark", at: saved, shape: "line" }], rest: 0.6 },
  ],
};
