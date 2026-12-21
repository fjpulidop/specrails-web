import type { DemoStep } from "@/hooks/useScriptedDemo";

/*
 * State machine of the Companion replica. Navigation is a browser-like
 * history (Back / Forward), like the real app: root screens (Home, Inbox, a
 * mission's Chat / Board / Analytics) keep the round menu button; pushed
 * screens (a review, Jobs, a run) show a back chevron in their header.
 */

export type ScreenId = "home" | "inbox" | "mission" | "board" | "analytics" | "review" | "jobs" | "run";
export type SheetId = "confirmPr" | "answer" | "queued" | "missionActions" | "options" | null;
export type ToastKey = "prCreated" | "answerSent" | "notInReplica";
/** The four things the section is about: each is a phone screen and a row on the Desktop mirror. */
export type MomentId = "delivery" | "inbox" | "mission" | "recover";
export const MOMENTS: readonly MomentId[] = ["delivery", "inbox", "mission", "recover"];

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
  screen?: import("./frames").Screen;
  trail?: import("./frames").Screen[];
  ahead?: import("./frames").Screen[];
  history: ScreenId[];
  index: number;
  /** Direction of the last navigation, for the transition. */
  nav: "push" | "back" | "forward" | "root";
  menu: boolean;
  sheet: SheetId;
  prCreated: boolean;
  /** The agent's question (#12): the answer that was sent (`ANSWER_SCRIPTED` stands for the tour's own). */
  answer: string | null;
  /** What is typed in the answer sheet. */
  answerDraft: string;
  /** Last decision that left the phone for Desktop (drives the link between the two devices). */
  sent: { id: number; moment: MomentId } | null;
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

/** The tour's own answer and the message it queues: the copy fills them in. */
export const ANSWER_SCRIPTED = "__answer__";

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
  answer: null,
  answerDraft: "",
  sent: null,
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
  | { type: "observe"; screen: import("./frames").Screen }
  | { type: "blocked" }
  | { type: "point"; target: string | null }
  | { type: "push"; screen: ScreenId }
  | { type: "root"; screen: ScreenId }
  | { type: "back" }
  | { type: "forward" }
  | { type: "menu"; open: boolean }
  | { type: "sheet"; sheet: SheetId }
  | { type: "toggleDiff" }
  | { type: "confirmPr" }
  | { type: "answerDraft"; text: string }
  | { type: "answer" }
  | { type: "jump"; moment: MomentId }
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

function sent(s: DemoState, moment: MomentId): DemoState["sent"] {
  return { id: (s.sent?.id ?? 0) + 1, moment };
}

/** The phone screen a moment happens on, or null when the screen belongs to none. */
export function momentOf(screen: ScreenId): MomentId | null {
  if (screen === "review") return "delivery";
  if (screen === "inbox") return "inbox";
  if (screen === "mission") return "mission";
  if (screen === "run" || screen === "jobs") return "recover";
  return null;
}

/** Whether the visitor already made that moment's decision. */
export function decided(s: DemoState, moment: MomentId): boolean {
  if (moment === "delivery") return s.prCreated;
  if (moment === "inbox") return s.answer !== null;
  if (moment === "mission") return s.mission.turns.some((turn) => turn.role === "user");
  return s.run === "resumed";
}

/**
 * A "try it" trigger: opens the moment's screen with its decision still to
 * make (a decision already taken is put back), so one tap is left to do.
 */
function jump(s: DemoState, moment: MomentId): DemoState {
  const base = { ...s, toast: null, ended: false };
  switch (moment) {
    case "delivery":
      return go({ ...base, prCreated: false, diffOpen: false }, "review", "push");
    case "inbox":
      return go({ ...base, answer: null, answerDraft: "" }, "inbox", "root");
    case "mission":
      return go({ ...base, mission: { ...INITIAL_MISSION, queued: { key: "queuedText" } } }, "mission", "root");
    case "recover":
      return go({ ...base, run: "failed", runTab: "summary" }, "run", "push");
  }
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
        sent: sent(s, "delivery"),
        sheet: null,
        pointer: null,
        // From the inbox the outcome is a toast; a delivery says it on its own decision dock.
        toast: current(s) === "inbox" ? { id: s.seq + 1, key: "prCreated" } : null,
        seq: s.seq + 1,
      };
    case "answerDraft":
      return { ...s, answerDraft: a.text, pointer: null };
    case "answer":
      if (!s.answerDraft.trim()) return { ...s, pointer: null };
      return {
        ...s,
        answer: s.answerDraft.trim(),
        answerDraft: "",
        sent: sent(s, "inbox"),
        sheet: null,
        pointer: null,
        toast: { id: s.seq + 1, key: "answerSent" },
        seq: s.seq + 1,
      };
    case "jump":
      return jump(s, a.moment);
    case "boardTab":
      return { ...s, boardTab: a.tab, pointer: null };
    case "runTab":
      return { ...s, runTab: a.tab, pointer: null };
    case "range":
      return { ...s, range: a.range, pointer: null };
    case "continueRun":
      return { ...s, run: "resumed", sent: sent(s, "recover"), pointer: null };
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
        sent: sent(s, "mission"),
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
        sent: sent(s, "mission"),
        sheet: null,
        pointer: null,
      };
    case "removeQueued":
      return { ...withMission(s, (m) => ({ ...m, queued: null })), sheet: null };
    case "editQueued":
      return { ...withMission(s, (m) => ({ ...m, queued: null, draft: m.queued?.text ?? "__queued__" })), sheet: null };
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
 * The tour, ~44 s: Needs you → a ready review → what changed → Create the
 * pull request (confirmation) → back → the agent's question, answered from the
 * inbox → menu → a mission working: a message is queued, then steers the turn,
 * (a tap on the waiting bubble offers edit, steer now or remove), the reply streams and the Implementation card turns ready → Board → project
 * options → Jobs → a failed run → Continue → swipe Back to Jobs, the Board and
 * the mission. Then it loops. Every decision also lands on the Desktop mirror.
 */
const T: [number, DemoAction][] = [
  [1300, { type: "point", target: "needs-review" }],
  [1800, { type: "push", screen: "review" }],
  [3300, { type: "point", target: "file-0" }],
  [3700, { type: "toggleDiff" }],
  [5800, { type: "point", target: "create-pr" }],
  [6200, { type: "sheet", sheet: "confirmPr" }],
  [7500, { type: "point", target: "confirm-pr" }],
  [7900, { type: "confirmPr" }],
  [9700, { type: "point", target: "header-back" }],
  [10100, { type: "back" }],
  [11200, { type: "point", target: "needs-question" }],
  [11600, { type: "root", screen: "inbox" }],
  [12800, { type: "point", target: "answer" }],
  [13200, { type: "sheet", sheet: "answer" }],
  [13900, { type: "point", target: "answer-field" }],
  [14200, { type: "answerDraft", text: ANSWER_SCRIPTED }],
  [14800, { type: "point", target: "answer-send" }],
  [15200, { type: "answer" }],
  [17000, { type: "point", target: "menu-button" }],
  [17400, { type: "menu", open: true }],
  [18500, { type: "point", target: "recent-0" }],
  [18900, { type: "root", screen: "mission" }],
  [20400, { type: "point", target: "composer" }],
  [20800, { type: "draft", text: "__typing1__" }],
  [21200, { type: "draft", text: "__typing2__" }],
  [21600, { type: "draft", text: "__queued__" }],
  [22200, { type: "point", target: "send" }],
  [22600, { type: "send" }],
  [23600, { type: "point", target: "queued" }],
  [24000, { type: "sheet", sheet: "queued" }],
  [24800, { type: "point", target: "steer-now" }],
  [25200, { type: "steerNow" }],
  [30000, { type: "point", target: "section-board" }],
  [30400, { type: "root", screen: "board" }],
  [31600, { type: "point", target: "project-options" }],
  [32000, { type: "sheet", sheet: "options" }],
  [33100, { type: "point", target: "option-jobs" }],
  [33500, { type: "push", screen: "jobs" }],
  [34700, { type: "point", target: "job-failed" }],
  [35100, { type: "push", screen: "run" }],
  [36700, { type: "point", target: "run-continue" }],
  [37200, { type: "continueRun" }],
  [39400, { type: "ghostSwipe", progress: 1 }],
  [39900, { type: "back" }],
  [40900, { type: "ghostSwipe", progress: 1 }],
  [41400, { type: "back" }],
  // On a root screen the swipe folds the hamburger into the back chevron.
  [42500, { type: "ghostSwipe", progress: 1 }],
  [43000, { type: "back" }],
  [44000, { type: "end" }],
];

export const SCRIPT: DemoStep<DemoAction>[] = T.map(([at, action]) => ({ at, action }));
