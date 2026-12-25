import { rail, test } from "@/films/episodes/places";
import type { Act, Film } from "@/films/script";

export { texts } from "@/films/episodes/ep8-text";

/** The closed ones. Where the filter's names do not fit in a row they are in a menu: its first press opens it there, and shows them all here. */
const closed: Act[] = [
  { do: "press", at: { css: "[data-testid=specs-status-chip-all], [data-testid=specs-status-more]" } },
  { do: "press", at: { css: "[data-testid=specs-status-option-done], [data-testid=specs-status-chip-done]" } },
];

const chain = test("spec-chain");
/** As close as the rails can be seen whole beside the terminal. */
const BESIDE = 1.24;

/** Another agent, in a terminal, that works through Specrails. */
export const film: Film = {
  id: "ep8",
  episode: 8,
  scene: "mcp",
  from: "2026-12-17T15:30",
  view: "terminal",
  music: { src: "/scores/score-8.m4a", seconds: 158.67 },
  beats: [
    { say: "terminal", acts: [{ do: "wait", seconds: 2 }] },
    { say: "ask", acts: [{ do: "ask", seconds: 3.4 }, { do: "look", at: chain, zoom: BESIDE }, { do: "pass", app: 4, seconds: 2.6 }] },
    { say: "real", acts: [{ do: "show", view: "desktop" }, { do: "look", at: chain, zoom: 1.35 }, { do: "wait", seconds: 4 }] },
    { say: "tells", time: "16:40", acts: [{ do: "look", at: chain, zoom: BESIDE }, { do: "show", view: "terminal" }, { do: "pass", app: 52, seconds: 7 }] },
    { say: "merge", acts: [{ do: "ask", seconds: 2.2 }, { do: "pass", app: 3, seconds: 1.5 }] },
    { say: "yes", acts: [{ do: "wait", seconds: 4.4 }, { do: "answer", yes: true }, { do: "settle" }] },
    { say: "closed", acts: [{ do: "show", view: "desktop" }, { do: "wait", seconds: 0.3 }, ...closed, { do: "wait", seconds: 1.8 }] },
    { say: "idea", time: "16:55", acts: [{ do: "show", view: "terminal" }, { do: "ask", seconds: 3 }, { do: "wait", seconds: 2.4 }] },
    { say: "relay", acts: [{ do: "pass", app: 8, seconds: 2 }, { do: "wait", seconds: 2.4 }] },
    { say: "build", acts: [{ do: "ask", seconds: 2 }, { do: "pass", app: 5, seconds: 2 }] },
    { say: "rail", acts: [{ do: "show", view: "desktop" }, { do: "look", at: rail(55), zoom: 1.35 }, { do: "pass", app: 8, seconds: 4 }] },
  ],
};
