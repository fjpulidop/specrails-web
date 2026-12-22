import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep6-text";

/** The same missions, Specs and rails, from the phone. */
export const film: Film = {
  id: "ep6",
  episode: 6,
  scene: "companion",
  from: "2026-12-17T17:45",
  music: { src: "/scores/score-6.m4a", seconds: 169.33 },
  beats: [
    { say: "leaves", acts: [{ do: "show", view: "both" }, { do: "wait", seconds: 2 }] },
    { say: "same", acts: [{ do: "press", at: { key: "open-menu" }, on: "phone" }, { do: "wait", seconds: 1.4 }] },
    { say: "question", acts: [{ do: "press", at: { key: "menu-mission-demo-mission-55" }, on: "phone" }, { do: "wait", seconds: 1 }] },
    { say: "answer", time: "17:52", acts: [{ do: "write", at: { key: "mission-composer" }, on: "phone", text: "reply", seconds: 3 }, { do: "press", at: { key: "mission-send" }, on: "phone" }, { do: "pass", app: 8, seconds: 3 }] },
    { say: "intent", acts: [{ do: "press", at: { key: "pill-spec" }, on: "phone" }, { do: "wait", seconds: 1 }] },
    { say: "save", acts: [{ do: "press", at: { key: "spec-intent-accept-all" }, on: "phone" }, { do: "wait", seconds: 0.6 }, { do: "press", at: { key: "spec-intent-save" }, on: "phone" }, { do: "pass", app: 5, seconds: 1.5 }] },
    { say: "launch", acts: [{ do: "press", at: { key: "spec-build-alone" }, on: "phone" }, { do: "wait", seconds: 0.8 }, { do: "press", at: { key: "spec-launch-confirm" }, on: "phone" }, { do: "pass", app: 4, seconds: 2 }] },
    { say: "both", acts: [{ do: "pass", app: 8, seconds: 4 }] },
    { say: "ready", time: "18:40", acts: [{ do: "pass", app: 24, seconds: 3 }] },
    { say: "merge", acts: [{ do: "press", at: { key: "spec-merge-action" }, on: "phone" }, { do: "wait", seconds: 0.8 }, { do: "press", at: { key: "mcp-confirm-yes" }, on: "phone" }, { do: "pass", app: 3, seconds: 1.5 }] },
  ],
};
