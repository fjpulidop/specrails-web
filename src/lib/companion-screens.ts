import type { LanguageId } from "@/lib/i18n";

/** Bump when the pictures are taken again (`node scripts/companion-screens.mjs`). */
const VERSION = "20261222";

/** The screens of Companion the site shows still: `home`, then the ends of the walks of `companion-walks.json`. */
export const MOMENT_SCREENS = ["merge", "question", "chain", "stopped"] as const;
export const MORE_SCREENS = ["board", "search", "analytics"] as const;
export type CompanionScreen = "home" | (typeof MOMENT_SCREENS)[number] | (typeof MORE_SCREENS)[number];

export const companionScreen = (language: LanguageId, screen: CompanionScreen | "home-light") => `/companion-pictures/${language}/${screen}.webp?v=${VERSION}`;
