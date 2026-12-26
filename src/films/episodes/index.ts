/* The films of the Learn series. Each is its own piece of code: the page loads the one that plays. */
import type { Film, FilmTexts } from "@/films/script";

export interface Episode {
  film: Film;
  texts: FilmTexts;
}

export const EPISODES: Record<string, () => Promise<Episode>> = {
  ep0: () => import("@/films/episodes/ep0"),
  ep1: () => import("@/films/episodes/ep1"),
  ep2: () => import("@/films/episodes/ep2"),
  ep3: () => import("@/films/episodes/ep3"),
  ep4: () => import("@/films/episodes/ep4"),
  ep5: () => import("@/films/episodes/ep5"),
  ep6: () => import("@/films/episodes/ep6"),
  ep7: () => import("@/films/episodes/ep7"),
  ep8: () => import("@/films/episodes/ep8"),
  ep9: () => import("@/films/episodes/ep9"),
  ep10: () => import("@/films/episodes/ep10"),
};
