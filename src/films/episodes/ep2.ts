import { composer, panel, send, test } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep2-text";

/** Only in the panel: outside it, some languages say the same of other things. */
const label = (key: string): Target => ({ key: `specPanel:${key}`, in: panel });
const [problem, outcome, criteria, reader, repositories, ready, saved] = ["fields.problem", "fields.outcome", "fields.criteria", "intent.readerHeading", "repositories.label", "intent.readyChanged", "build.prompt"].map(label);
/** Who can tell that the third criterion is met. */
const third: Target = { key: "specPanel:intent.kindLabel", vars: { id: "C3" } };

/** From the idea to the Intent: the agreement, written down before anything is built. */
export const film: Film = {
  id: "ep2",
  episode: 2,
  scene: "idea",
  from: "2026-12-17T09:15",
  music: { src: "/scores/score-2.m4a", seconds: 126.23 },
  beats: [
    { say: "idea", acts: [{ do: "wait", seconds: 0.8 }, { do: "look", at: composer }, { do: "write", at: composer, text: "ask", seconds: 6 }, { do: "press", at: send }, { do: "wait", seconds: 0.8 }, { do: "hold" }] },
    { say: "looks", acts: [{ do: "look", at: test("agent-tool-row"), zoom: 1.3 }, { do: "pass", app: 0.8, seconds: 3.6 }, { do: "hold" }] },
    { say: "intent", time: "09:17", acts: [{ do: "look", at: outcome }, { do: "wait", seconds: 1.4 }, { do: "mark", at: problem, shape: "line" }, { do: "wait", seconds: 1.4 }, { do: "mark", at: outcome, shape: "line" }] },
    { say: "criteria", acts: [{ do: "look", at: criteria }, { do: "wait", seconds: 0.6 }, { do: "mark", at: criteria, shape: "line" }] },
    { say: "accept", time: "09:18", acts: [{ do: "wait", seconds: 0.8 }, { do: "press", at: { key: "specPanel:intent.accept" } }, { do: "wait", seconds: 1 }] },
    { say: "judgement", acts: [{ do: "look", at: third }, { do: "wait", seconds: 1 }, { do: "mark", at: { key: "specPanel:criteria.kind.judgement", in: third } }] },
    { say: "all", acts: [{ do: "press", at: { key: "specPanel:intent.acceptAll", vars: { count: 2 } } }, { do: "wait", seconds: 1 }] },
    { say: "reader", time: "09:20", acts: [{ do: "look", at: reader }, { do: "wait", seconds: 0.6 }, { do: "mark", at: reader, shape: "line" }] },
    { say: "answer", acts: [{ do: "write", at: { key: "specPanel:intent.mark.answerPlaceholder" }, text: "comma", seconds: 2.6 }, { do: "press", at: reader }, { do: "wait", seconds: 1 }] },
    { say: "repositories", time: "09:22", acts: [{ do: "look", at: repositories }, { do: "wait", seconds: 0.6 }, { do: "mark", at: repositories, shape: "line" }, { do: "wait", seconds: 2.4 }, { do: "point", at: { css: "[data-testid=spec-repository]", nth: 1 } }] },
    { say: "save", acts: [{ do: "look", at: ready }, { do: "wait", seconds: 0.6 }, { do: "mark", at: ready, shape: "line" }, { do: "wait", seconds: 0.6 }, { do: "press", at: { key: "specPanel:intent.save" } }, { do: "pass", app: 6, seconds: 3 }] },
    { say: "saved", time: "09:25", acts: [{ do: "look", at: saved }, { do: "wait", seconds: 2 }, { do: "mark", at: saved, shape: "line" }], rest: 0.6 },
  ],
};
