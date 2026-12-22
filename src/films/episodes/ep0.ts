import { composer, send, test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep0-text";

/** A whole morning: an idea at five to nine, and its work merged from the street before noon. */
export const film: Film = {
  id: "ep0",
  episode: 0,
  scene: "day",
  from: "2026-12-17T08:55",
  music: { src: "/videos/score-0.m4a", seconds: 140.89 },
  beats: [
    { say: "idea", acts: [{ do: "write", at: composer, text: "ask", seconds: 5 }, { do: "press", at: send }] },
    { say: "intent", time: "08:57", acts: [{ do: "pass", app: 20, seconds: 3 }, { do: "look", at: { key: "specPanel:fields.outcome" } }] },
    { say: "agree", acts: [{ do: "press", at: test("spec-intent-accept-all") }, { do: "wait", seconds: 0.8 }, { do: "press", at: { key: "specPanel:intent.mark.delegate" } }] },
    { say: "save", time: "09:03", acts: [{ do: "press", at: { key: "specPanel:intent.save" } }, { do: "pass", app: 6, seconds: 2 }] },
    { say: "launch", acts: [{ do: "press", at: test("spec-build-alone") }, { do: "wait", seconds: 1 }, { do: "press", at: test("spec-launch-confirm") }, { do: "look", at: "all" }] },
    { say: "leaves", time: "09:06", acts: [{ do: "show", view: "both" }, { do: "pass", app: 6, seconds: 3 }] },
    { say: "works", time: "09:31", acts: [{ do: "pass", app: 24, seconds: 6 }] },
    { say: "ready", time: "10:12", acts: [{ do: "pass", app: 16, seconds: 3 }, { do: "press", at: { key: "open-menu" }, on: "phone" }, { do: "press", at: { key: "menu-mission-demo-mission-export" }, on: "phone" }] },
    { say: "merge", acts: [{ do: "press", at: { key: "pill-spec" }, on: "phone" }, { do: "wait", seconds: 1.4 }, { do: "press", at: { key: "spec-merge-action" }, on: "phone" }, { do: "wait", seconds: 1 }, { do: "press", at: { key: "mcp-confirm-yes" }, on: "phone" }, { do: "pass", app: 3, seconds: 1.5 }] },
    { say: "done", time: "10:14", acts: [{ do: "wait", seconds: 2 }] },
  ],
};
