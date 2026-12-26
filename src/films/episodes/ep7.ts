import { rail, test, unfold } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep7-text";

const stopped = test("spec-task-stopped");
const mission = test("mission-tab-panel");
/** The branch the Spec is built on, wherever it is said. */
const branch = (where: Target): Target => ({ text: "spec/48-", match: "starts", in: where });
/** What a rule of the Spec says. */
const rule = (name: string): Target => ({ css: `[data-testid=spec-rule][data-rule=${name}] span` });

/** When the agent stops instead of guessing: why, where it says so, and how it goes on. */
export const film: Film = {
  id: "ep7",
  episode: 7,
  scene: "rails",
  from: "2026-12-17T16:10",
  music: { src: "/scores/score-7.m4a", seconds: 138.03 },
  beats: [
    { say: "stopped", acts: [{ do: "look", at: rail(48), zoom: 1.35 }, { do: "wait", seconds: 0.8 }, { do: "mark", at: { css: "span > span", in: rail(48) } }, { do: "wait", seconds: 0.8 }] },
    { say: "inbox", acts: [{ do: "look", at: "all" }, { do: "press", at: test("inbox-button") }, { do: "wait", seconds: 0.2 }, { do: "look", at: test("inbox-dialog"), zoom: 1.6 }, { do: "wait", seconds: 1 }] },
    { say: "open", acts: [{ do: "wait", seconds: 0.4 }, { do: "mark", at: { css: "p", in: test("inbox-row"), nth: 1 }, shape: "line" }, { do: "wait", seconds: 1.6 }] },
    { say: "why", acts: [{ do: "press", at: test("inbox-primary") }, { do: "wait", seconds: 0.2 }, { do: "look", at: stopped, zoom: 1.4 }, { do: "wait", seconds: 1 }, { do: "mark", at: { css: "p", in: stopped }, shape: "line" }, { do: "wait", seconds: 2.4 }, { do: "mark", at: branch(test("spec-panel")), shape: "line" }] },
    { say: "rules", acts: [{ do: "look", at: test("spec-rules"), zoom: 1.4 }, { do: "wait", seconds: 1.4 }, { do: "mark", at: rule("personOnly"), shape: "line" }, { do: "wait", seconds: 1.4 }, { do: "mark", at: rule("budget"), shape: "line" }, { do: "wait", seconds: 1.6 }, { do: "mark", at: rule("noProgress"), shape: "line" }] },
    { say: "resume", time: "16:24", acts: [{ do: "look", at: stopped, zoom: 1.4 }, { do: "wait", seconds: 0.2 }, { do: "press", at: test("spec-stopped-resume") }, { do: "wait", seconds: 0.6 }, { do: "press", at: test("spec-panel-open-conversation") }, { do: "wait", seconds: 0.2 }, { do: "look", at: mission }, { do: "point", at: test("agent-composer-box") }] },
    { say: "kept", acts: [{ do: "pass", app: 0.8, seconds: 1.6 }, { do: "mark", at: branch(mission), shape: "line" }, { do: "pass", app: 1, seconds: 3 }] },
    { say: "ready", time: "16:52", acts: [{ do: "pass", app: 24, seconds: 1.6 }, unfold, { do: "scroll", at: { css: "[data-testid=spec-criterion]", nth: 1 } }, { do: "wait", seconds: 0.8 }, { do: "mark", at: test("mission-run-strip-meta"), shape: "line" }, { do: "wait", seconds: 0.6 }] },
  ],
};
