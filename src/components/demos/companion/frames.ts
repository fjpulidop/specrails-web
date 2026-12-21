import type { MomentId } from "./model";
// Rectangles in Flutter logical pixels, before scaling the device frame.
type Target = [string, Screen, number, number, number, number];
export type Screen =
  | "start"
  | "search"
  | "project"
  | "board"
  | "closed"
  | "rails"
  | "analytics"
  | "quota"
  | "working"
  | "saved"
  | "network"
  | "options"
  | "review"
  | "more"
  | "intentmore"
  | MomentId;
const menu: Target = ["Menu", "search", 0, 0, 55, 52];
const back: Target = ["Back", "board", 0, 0, 55, 52];
const tabs: Target[] = [
  menu,
  ["AI quotas", "quota", 286, 0, 62, 48],
  ["Missions", "project", 80, 820, 80, 54],
  ["Board", "board", 160, 820, 80, 54],
  ["Analytics", "analytics", 240, 820, 80, 54],
];
const board: Target[] = [...tabs, ["Specs", "board", 12, 60, 189, 40], ["Rails", "rails", 201, 60, 189, 40]];
export const targets: Record<Screen, Target[]> = {
  start: [menu, ["Need you: 2", "inbox", 16, 60, 370, 147]],
  search: [
    ["Needs you", "inbox", 0, 50, 338, 62],
    ["acme-storefront", "project", 0, 163, 338, 48],
    ["Checkout across web and API", "mission", 0, 262, 338, 48],
    ["Review the accessibility spec", "review", 0, 310, 338, 48],
    ["New mission", "start", 266, 810, 56, 56],
  ],
  project: [
    ...tabs,
    ["Checkout across web and API", "mission", 16, 143, 370, 65],
    ["Review the accessibility spec", "review", 16, 209, 370, 65],
  ],
  board: [
    ...board,
    ["Closed", "closed", 201, 158, 201, 48],
    ["#19 · Stopped: Limit", "recover", 12, 214, 378, 95],
    ["#15 · On a rail", "working", 12, 309, 378, 95],
    ["#12 · Saved", "saved", 12, 404, 378, 76],
    ["#14 · Intent", "delivery", 12, 708, 378, 76],
  ],
  closed: [...board, ["Open", "board", 0, 158, 201, 48]],
  rails: [
    ...board,
    ["#15", "working", 26, 271, 350, 104],
    ["#12", "saved", 26, 375, 350, 70],
    ["#19", "recover", 12, 539, 378, 145],
  ],
  analytics: tabs,
  quota: [["Dismiss", "project", 0, 0, 402, 595]],
  mission: [...tabs, ["Spec #15", "working", 12, 649, 378, 52]],
  review: [menu, ...tabs.slice(2), ["Intent", "delivery", 0, 713, 402, 42]],
  inbox: [
    menu,
    ["See options · Connection lost", "network", 195, 194, 143, 32],
    ["See options · Spec stopped", "options", 55, 353, 143, 32],
  ],
  network: [
    ["Dismiss", "inbox", 0, 0, 402, 530],
    ["Open the mission", "review", 20, 807, 362, 47],
  ],
  options: [
    ["Dismiss", "inbox", 0, 0, 402, 469],
    ["Open the Spec", "recover", 20, 708, 362, 47],
  ],
  recover: [back, ["More actions", "more", 342, 102, 40, 40]],
  more: [["Dismiss", "recover", 0, 0, 402, 714]],
  working: [back],
  saved: [back],
  delivery: [back, ["More actions", "intentmore", 342, 68, 40, 40]],
  intentmore: [
    ["Dismiss", "delivery", 0, 0, 402, 746],
    ["Open its conversation", "review", 0, 746, 402, 48],
  ],
};

export type Blocked = [string, number, number, number, number];
export const writes: Partial<Record<Screen, Blocked[]>> = {
  start: [["New mission", 16, 813, 370, 61]],
  board: [["New mission", 346, 102, 56, 56]],
  rails: [["Hold", 26, 451, 81, 36]],
  inbox: [["Retry now", 55, 194, 132, 32]],
  options: [
    ["Build it alone again", 20, 571, 362, 66],
    ["Build it with me", 20, 645, 362, 47],
    ["Discard the Spec", 20, 780, 362, 47],
  ],
  network: [
    ["Retry now", 20, 634, 362, 47],
    ["Wait for the network", 20, 689, 362, 47],
    ["Stop waiting", 20, 744, 362, 47],
  ],
  mission: [
    ["Stop mission", 346, 768, 40, 40],
    ["Message the mission", 27, 768, 319, 46],
    ["Branch from here", 54, 239, 36, 32],
  ],
  review: [
    ["Send message", 27, 768, 359, 46],
    ["Branch from here", 54, 197, 36, 32],
  ],
  working: [["Add a criterion", 20, 653, 153, 32]],
  saved: [["Add a criterion", 20, 452, 153, 32]],
  delivery: [
    ["Edit title", 354, 107, 40, 40],
    ["Edit problem", 354, 159, 40, 40],
    ["Edit outcome", 354, 232, 40, 40],
    ["Remove C1", 348, 396, 34, 32],
    ["Remove C2", 348, 492, 34, 32],
    ["It is fine as it is", 233, 684, 128, 36],
    ["Accept", 272, 517, 76, 36],
    ["Use the suggestion", 67, 684, 158, 36],
    ["Edit", 181, 780, 40, 40],
  ],
  recover: [
    ["Add a criterion", 20, 493, 153, 32],
    ["Discard", 39, 715, 79, 36],
    ["Relaunch with more margin", 126, 715, 223, 36],
    ["Take it up live", 229, 759, 120, 36],
  ],
  more: [
    ["Change its rules", 0, 714, 402, 80],
    ["Discard", 0, 794, 402, 80],
  ],
  intentmore: [["Discard", 0, 794, 402, 80]],
};
for (const id of ["delivery", "working", "saved", "recover"] as const) {
  (writes[id] ??= []).push(["Delete spec", 354, 0, 48, 48]);
}

export const COMPANION_SCREENS_VERSION = "431fd50";
export const screenSrc = (name: string, theme = "dark") =>
  `/companion/${theme === "light" ? "light/" : ""}screen-${name}.webp?v=${COMPANION_SCREENS_VERSION}`;
