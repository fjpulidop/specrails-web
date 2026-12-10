import type { DemoStep } from "@/hooks/useScriptedDemo";

/*
 * State machine of the Companion replica. Navigation is a browser-like
 * history (Back / Forward), like the real app: root screens (Home, Inbox, a
 * mission's Chat / Board / Analytics) keep the round menu button; pushed
 * screens (a review, Jobs, a run) show a back chevron in their header.
 */

export type ScreenId = "home" | "inbox" | "mission" | "board" | "analytics" | "review" | "jobs" | "run";
export type SheetId = "confirmPr" | "missionActions" | "options" | null;
export type ToastKey = "prCreated" | "notInReplica";

export const ROOT_SCREENS: ReadonlySet<ScreenId> = new Set(["home", "inbox", "mission", "board", "analytics"]);

export interface ChatTurn {
  id: number;
  role: "user" | "agent";
  /** Copy key for scripted turns, or literal text typed by the visitor. */
  key?: "queuedText" | "replyA" | "replyB" | "replyC";
  text?: string;
}

export interface MissionState {
  /** The agent is in a turn (thinking or writing). */
  working: boolean;
  /** Reply being streamed, and how many characters are visible. */
  stream: { key: "replyA" | "replyB" | "replyC"; shown: number } | null;
  turns: ChatTurn[];
  /** A message waiting for the next turn. */
  queued: { key?: "queuedText"; text?: string } | null;
  /** The visitor steered the current turn: the reply addresses it. */
  steered: boolean;
  draft: string;
  /** Storefront reached review (after the last reply). */
  storefrontReady: boolean;
}

export interface DemoState {
  history: ScreenId[];
  index: number;
  /** Direction of the last navigation, for the transition. */
  nav: "push" | "back" | "forward" | "root";
  menu: boolean;
  sheet: SheetId;
  prCreated: boolean;
  diffOpen: boolean;
  boardTab: "specs" | "rails";
  run: "failed" | "resumed";
  runTab: "summary" | "log";
  range: 7 | 30 | 90;
  mission: MissionState;
  toast: { id: number; key: ToastKey } | null;
  /** Autoplay's finger: the `data-tap` target it is about to touch. */
  pointer: string | null;
  /** Autoplay's demonstration of the Back swipe (0 → 1). */
  ghostSwipe: number;
  /** The scripted tour reached its last step. */
  ended: boolean;
  seq: number;
}

export const INITIAL_MISSION: MissionState = {
  working: true,
  stream: null,
  turns: [],
  queued: null,
  steered: false,
  draft: "",
  storefrontReady: false,
};

export const INITIAL_STATE: DemoState = {
  history: ["home"],
  index: 0,
  nav: "root",
  menu: false,
  sheet: null,
  prCreated: false,
  diffOpen: false,
  boardTab: "specs",
  run: "failed",
  runTab: "summary",
  range: 7,
  mission: INITIAL_MISSION,
  toast: null,
  pointer: null,
  ghostSwipe: 0,
  ended: false,
  seq: 0,
};

export type DemoAction =
  | { type: "point"; target: string | null }
  | { type: "push"; screen: ScreenId }
  | { type: "root"; screen: ScreenId }
  | { type: "back" }
  | { type: "forward" }
  | { type: "menu"; open: boolean }
  | { type: "sheet"; sheet: SheetId }
  | { type: "toggleDiff" }
  | { type: "confirmPr" }
  | { type: "boardTab"; tab: "specs" | "rails" }
  | { type: "runTab"; tab: "summary" | "log" }
  | { type: "range"; range: 7 | 30 | 90 }
  | { type: "continueRun" }
  | { type: "draft"; text: string }
  | { type: "send" }
  | { type: "steerNow" }
  | { type: "removeQueued" }
  | { type: "editQueued" }
  | { type: "stop" }
  | { type: "startStream" }
  | { type: "streamTick" }
  | { type: "toast"; key: ToastKey }
  | { type: "clearToast"; id: number }
  | { type: "ghostSwipe"; progress: number }
  | { type: "end" };

export function current(s: DemoState): ScreenId {
  return s.history[s.index];
}

export function canBack(s: DemoState): boolean {
  return s.index > 0;
}

export function canForward(s: DemoState): boolean {
  return s.index < s.history.length - 1;
}

/** Characters revealed per tick while a reply streams. */
export function streamStep(length: number): number {
  return Math.max(2, Math.ceil(length / 36));
}

function go(s: DemoState, screen: ScreenId, nav: DemoState["nav"]): DemoState {
  if (current(s) === screen) return { ...s, menu: false, sheet: null, pointer: null };
  const history = [...s.history.slice(0, s.index + 1), screen];
  return {
    ...s,
    history,
    index: history.length - 1,
    nav,
    menu: false,
    sheet: null,
    pointer: null,
    ghostSwipe: 0,
    seq: s.seq + 1,
  };
}

function withMission(s: DemoState, fn: (m: MissionState) => MissionState): DemoState {
  return { ...s, mission: fn(s.mission) };
}

let turnId = 100;

export function reducer(s: DemoState, a: DemoAction): DemoState {
  switch (a.type) {
    case "point":
      return { ...s, pointer: a.target };
    case "push":
      return go(s, a.screen, "push");
    case "root":
      return go(s, a.screen, "root");
    case "back":
      if (!canBack(s)) return { ...s, ghostSwipe: 0, pointer: null };
      return { ...s, index: s.index - 1, nav: "back", sheet: null, menu: false, pointer: null, ghostSwipe: 0, seq: s.seq + 1 };
    case "forward":
      if (!canForward(s)) return s;
      return { ...s, index: s.index + 1, nav: "forward", sheet: null, menu: false, pointer: null, seq: s.seq + 1 };
    case "menu":
      return { ...s, menu: a.open, sheet: null, pointer: null };
    case "sheet":
      return { ...s, sheet: a.sheet, pointer: null };
    case "toggleDiff":
      return { ...s, diffOpen: !s.diffOpen, pointer: null };
    case "confirmPr":
      return {
        ...s,
        prCreated: true,
        sheet: null,
        pointer: null,
        toast: { id: s.seq + 1, key: "prCreated" },
        seq: s.seq + 1,
      };
    case "boardTab":
      return { ...s, boardTab: a.tab, pointer: null };
    case "runTab":
      return { ...s, runTab: a.tab, pointer: null };
    case "range":
      return { ...s, range: a.range, pointer: null };
    case "continueRun":
      return { ...s, run: "resumed", pointer: null };
    case "draft":
      return withMission(s, (m) => ({ ...m, draft: a.text }));
    case "send": {
      const text = s.mission.draft.trim();
      if (!text) return { ...s, pointer: null };
      const scripted = text === "__queued__";
      const queued = scripted ? { key: "queuedText" as const } : { text };
      // While the agent works, a message waits for the next turn.
      if (s.mission.working) {
        return { ...withMission(s, (m) => ({ ...m, draft: "", queued })), pointer: null };
      }
      return {
        ...withMission(s, (m) => ({
          ...m,
          draft: "",
          working: true,
          steered: false,
          turns: [...m.turns, { id: ++turnId, role: "user", ...queued }],
        })),
        pointer: null,
      };
    }
    case "steerNow":
      if (!s.mission.queued) return s;
      return {
        ...withMission(s, (m) => ({
          ...m,
          queued: null,
          steered: true,
          stream: null,
          turns: [...m.turns, { id: ++turnId, role: "user", ...m.queued }],
        })),
        pointer: null,
      };
    case "removeQueued":
      return withMission(s, (m) => ({ ...m, queued: null }));
    case "editQueued":
      return withMission(s, (m) => ({ ...m, queued: null, draft: m.queued?.text ?? "__queued__" }));
    case "stop":
      return withMission(s, (m) => ({ ...m, working: false, stream: null }));
    case "startStream": {
      const m = s.mission;
      if (!m.working || m.stream) return s;
      const lastUser = [...m.turns].reverse().find((t) => t.role === "user");
      const key = m.steered || lastUser?.key === "queuedText" ? "replyB" : lastUser ? "replyC" : "replyA";
      return withMission(s, (x) => ({ ...x, stream: { key, shown: 0 } }));
    }
    case "streamTick": {
      const m = s.mission;
      if (!m.stream) return s;
      // The length check lives in the component, which knows the copy.
      return withMission(s, (x) => ({ ...x, stream: x.stream && { ...x.stream, shown: x.stream.shown + 1 } }));
    }
    case "toast":
      return { ...s, toast: { id: s.seq + 1, key: a.key }, seq: s.seq + 1, pointer: null };
    case "clearToast":
      return s.toast?.id === a.id ? { ...s, toast: null } : s;
    case "ghostSwipe":
      return { ...s, ghostSwipe: a.progress, pointer: null };
    case "end":
      return { ...s, ended: true, pointer: null };
    default:
      return s;
  }
}

/** Finishes the streamed reply: it becomes a turn, then a queued message (if any) starts the next one. */
export function finishStream(s: DemoState): DemoState {
  const m = s.mission;
  if (!m.stream) return s;
  const turns = [...m.turns, { id: ++turnId, role: "agent" as const, key: m.stream.key }];
  if (m.queued) {
    return withMission(s, (x) => ({
      ...x,
      stream: null,
      steered: false,
      queued: null,
      turns: [...turns, { id: ++turnId, role: "user", ...x.queued }],
    }));
  }
  return withMission(s, (x) => ({
    ...x,
    stream: null,
    working: false,
    steered: false,
    turns,
    storefrontReady: true,
  }));
}

/** Wraps `reducer` with the stream-completion rule (needs each reply's length). */
export function makeReducer(replyLength: (key: "replyA" | "replyB" | "replyC") => number) {
  return (s: DemoState, a: DemoAction): DemoState => {
    const next = reducer(s, a);
    if (a.type === "streamTick" && next.mission.stream) {
      const len = replyLength(next.mission.stream.key);
      if (next.mission.stream.shown * streamStep(len) >= len) return finishStream(next);
    }
    return next;
  };
}

/*
 * The tour, ~43 s: Needs you → a ready review → what changed → Create the
 * pull request (confirmation) → back → menu → a mission working: a message is
 * queued, then steers the turn, the reply streams and the Implementation card
 * turns ready → Board → project options → Jobs → a failed run → Continue →
 * swipe Back to Jobs, the Board and the mission → menu → New mission (Home).
 * Then it loops.
 */
const T: [number, DemoAction][] = [
  [1300, { type: "point", target: "needs-review" }],
  [1800, { type: "push", screen: "review" }],
  [3300, { type: "point", target: "file-0" }],
  [3700, { type: "toggleDiff" }],
  [6000, { type: "point", target: "create-pr" }],
  [6400, { type: "sheet", sheet: "confirmPr" }],
  [7900, { type: "point", target: "confirm-pr" }],
  [8300, { type: "confirmPr" }],
  [10100, { type: "point", target: "header-back" }],
  [10500, { type: "back" }],
  [11700, { type: "point", target: "menu-button" }],
  [12100, { type: "menu", open: true }],
  [13300, { type: "point", target: "recent-0" }],
  [13700, { type: "root", screen: "mission" }],
  [15300, { type: "point", target: "composer" }],
  [15700, { type: "draft", text: "__typing1__" }],
  [16100, { type: "draft", text: "__typing2__" }],
  [16500, { type: "draft", text: "__queued__" }],
  [17100, { type: "point", target: "send" }],
  [17500, { type: "send" }],
  [19000, { type: "point", target: "steer-now" }],
  [19400, { type: "steerNow" }],
  [25200, { type: "point", target: "section-board" }],
  [25600, { type: "root", screen: "board" }],
  [26900, { type: "point", target: "project-options" }],
  [27300, { type: "sheet", sheet: "options" }],
  [28500, { type: "point", target: "option-jobs" }],
  [28900, { type: "push", screen: "jobs" }],
  [30200, { type: "point", target: "job-failed" }],
  [30600, { type: "push", screen: "run" }],
  [32300, { type: "point", target: "run-continue" }],
  [32800, { type: "continueRun" }],
  [35000, { type: "ghostSwipe", progress: 1 }],
  [35500, { type: "back" }],
  [36500, { type: "ghostSwipe", progress: 1 }],
  [37000, { type: "back" }],
  // On a root screen the swipe folds the hamburger into the back chevron.
  [38200, { type: "ghostSwipe", progress: 1 }],
  [38700, { type: "back" }],
  [39900, { type: "point", target: "menu-button" }],
  [40300, { type: "menu", open: true }],
  [41500, { type: "point", target: "new-mission" }],
  [41900, { type: "root", screen: "home" }],
  [42900, { type: "end" }],
];

export const SCRIPT: DemoStep<DemoAction>[] = T.map(([at, action]) => ({ at, action }));
