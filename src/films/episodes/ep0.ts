import { board, card, closed, composer, send, test, title } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep0-text";

/** A whole morning: an idea at five to nine, and its work merged from the street before noon. */
export const film: Film = {
  id: "ep0",
  episode: 0,
  scene: "day",
  from: "2026-12-15T08:55",
  music: { src: "/scores/score-0.m4a", seconds: 140.89 },
  beats: [
    { say: "idea", acts: [{ do: "wait", seconds: 0.8 }, { do: "look", at: composer }, { do: "write", at: composer, text: "ask", seconds: 5 }, { do: "press", at: send }, { do: "wait", seconds: 0.8 }, { do: "hold" }] },
    { say: "intent", time: "08:57", acts: [{ do: "look", at: test("agent-tool-row"), zoom: 1.3 }, { do: "pass", app: 0.8, seconds: 2.8 }, { do: "look", at: { key: "specPanel:fields.outcome" } }] },
    { say: "agree", acts: [{ do: "press", at: test("spec-intent-accept-all") }, { do: "wait", seconds: 1.4 }, { do: "press", at: { key: "specPanel:intent.mark.delegate" } }] },
    { say: "save", time: "09:03", acts: [{ do: "press", at: { key: "specPanel:intent.save" } }, { do: "pass", app: 6, seconds: 2 }] },
    { say: "launch", acts: [{ do: "press", at: test("spec-build-alone") }, { do: "look", at: test("spec-launch-dialog"), zoom: 1.3 }, { do: "wait", seconds: 2 }, { do: "press", at: test("spec-launch-confirm") }, { do: "look", at: "all" }, { do: "hold" }] },
    { say: "leaves", time: "09:06", acts: [{ do: "show", view: "both" }, { do: "press", at: { key: "open-menu" }, on: "phone" }, { do: "press", at: { key: "menu-mission-demo-mission-export" }, on: "phone" }] },
    { say: "works", time: "09:31", acts: [{ do: "press", at: { key: "pill-spec" }, on: "phone" }, { do: "pass", app: 5.6, seconds: 5 }, { do: "hold" }] },
    { say: "ready", time: "10:12", acts: [{ do: "pass", app: 11.4, seconds: 3 }] },
    {
      say: "merge",
      time: "10:14",
      acts: [{ do: "look", at: { key: "Passed, and it describes the content as it is now." }, on: "phone" }, { do: "wait", seconds: 2.4 }, { do: "press", at: { key: "spec-merge-action" }, on: "phone" }, { do: "wait", seconds: 1 }, { do: "press", at: { key: "mcp-confirm-yes" }, on: "phone" }, { do: "pass", app: 3, seconds: 1.5 }],
    },
    { say: "done", time: "10:40", acts: [{ do: "show", view: "desktop" }, { do: "press", at: board }, ...closed, { do: "look", at: title(41) }, { do: "wait", seconds: 1 }, { do: "mark", at: card(41) }], rest: 1 },
  ],
};
