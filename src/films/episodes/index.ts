/* The films of the Learn series. Each is its own piece of code: the page loads the one that plays. */
import type { Film, FilmTexts } from "@/films/script";

export interface Episode {
  film: Film;
  texts: FilmTexts;
}

export const EPISODES: Record<string, () => Promise<Episode>> = {
  ep2: () => import("@/films/episodes/ep2"),
};
