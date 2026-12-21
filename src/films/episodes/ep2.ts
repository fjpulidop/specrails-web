import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep2-text";

const composer: Target = { css: "[data-testid=agent-composer-box] [contenteditable]" };
const send: Target = { key: "agent:send", in: { css: "[data-testid=agent-composer-box]" } };

/** From the idea to the Intent: the agreement, written down before anything is built. */
export const film: Film = {
  id: "ep2",
  episode: 2,
  scene: "idea",
  from: "2026-12-17T09:15",
  music: { src: "/videos/score-1.m4a", seconds: 121.68 },
  beats: [
    { say: "idea", acts: [{ do: "write", at: composer, text: "ask", seconds: 6 }, { do: "press", at: send }] },
    { say: "looks", acts: [{ do: "pass", app: 8, seconds: 4 }] },
    { say: "intent", time: "09:17", acts: [{ do: "pass", app: 12, seconds: 3 }, { do: "look", at: { key: "specPanel:fields.outcome" } }] },
    { say: "criteria", acts: [{ do: "look", at: { key: "specPanel:fields.criteria" } }, { do: "mark", at: { key: "specPanel:fields.criteria" }, shape: "line" }] },
    { say: "accept", time: "09:18", acts: [{ do: "press", at: { key: "specPanel:intent.accept" } }, { do: "wait", seconds: 1 }] },
    { say: "judgement", acts: [{ do: "look", at: { key: "specPanel:intent.kindLabel", vars: { id: "C3" } } }, { do: "mark", at: { key: "specPanel:intent.kindLabel", vars: { id: "C3" } } }] },
    { say: "all", acts: [{ do: "press", at: { key: "specPanel:intent.acceptAll", vars: { count: 2 } } }, { do: "wait", seconds: 1 }] },
    { say: "reader", time: "09:20", acts: [{ do: "look", at: { key: "specPanel:intent.readerHeading" } }, { do: "mark", at: { key: "specPanel:intent.readerHeading" }, shape: "line" }] },
    { say: "answer", acts: [{ do: "write", at: { key: "specPanel:intent.mark.answerPlaceholder" }, text: "comma", seconds: 2.6 }, { do: "key", name: "Enter" }, { do: "wait", seconds: 1 }] },
    { say: "repositories", time: "09:22", acts: [{ do: "look", at: { key: "specPanel:repositories.label" } }, { do: "mark", at: { key: "specPanel:repositories.label" }, shape: "line" }] },
    { say: "save", acts: [{ do: "press", at: { key: "specPanel:intent.save" } }] },
    { say: "second", acts: [{ do: "pass", app: 6, seconds: 3 }] },
    { say: "saved", time: "09:25", acts: [{ do: "pass", app: 6, seconds: 2 }, { do: "look", at: "all" }, { do: "point", at: { key: "specPanel:build.alone" } }] },
  ],
};
