import { test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep8-text";

/** Another agent, in a terminal, that works through Specrails. */
export const film: Film = {
  id: "ep8",
  episode: 8,
  scene: "mcp",
  from: "2026-12-17T15:30",
  view: "terminal",
  music: { src: "/videos/score-8.m4a", seconds: 158.67 },
  beats: [
    { say: "terminal", acts: [{ do: "wait", seconds: 2 }] },
    { say: "ask", acts: [{ do: "ask", seconds: 3.4 }, { do: "pass", app: 4, seconds: 3 }] },
    { say: "real", acts: [{ do: "show", view: "desktop" }, { do: "look", at: test("spec-chain"), zoom: 1.3 }, { do: "pass", app: 16, seconds: 6 }] },
    { say: "tells", time: "16:40", acts: [{ do: "look", at: "all" }, { do: "show", view: "terminal" }, { do: "settle" }] },
    { say: "merge", acts: [{ do: "ask", seconds: 2.2 }, { do: "pass", app: 3, seconds: 1.5 }] },
    { say: "yes", acts: [{ do: "answer", yes: true }, { do: "settle" }] },
    { say: "closed", acts: [{ do: "show", view: "desktop" }, { do: "wait", seconds: 1.5 }] },
    { say: "idea", time: "16:55", acts: [{ do: "show", view: "terminal" }, { do: "ask", seconds: 3 }, { do: "pass", app: 10, seconds: 4 }] },
    { say: "relay", acts: [{ do: "settle" }] },
    { say: "build", acts: [{ do: "ask", seconds: 2 }, { do: "pass", app: 5, seconds: 2 }] },
    { say: "rail", acts: [{ do: "show", view: "desktop" }, { do: "pass", app: 10, seconds: 4 }] },
  ],
};
