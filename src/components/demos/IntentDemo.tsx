import { useEffect, useId, useRef, useState, type ComponentType, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Ban,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  CircleHelp,
  Clock3,
  Compass,
  Copy,
  CornerDownLeft,
  ExternalLink,
  Eye,
  FileCode2,
  FileDiff,
  FilePen,
  FilePlus2,
  FileText,
  Gauge,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Info,
  LogIn,
  LogOut,
  Maximize2,
  MessageSquare,
  MoreHorizontal,
  MoreVertical,
  Pause,
  PauseCircle,
  Play,
  RefreshCw,
  Rocket,
  ScrollText,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrainFront,
  Trash2,
  Waves,
  Workflow,
  X,
} from "lucide-react";
import { AppWindow, LiveDot, RailTrack, StatusPill } from "@/components/demos/AppFrame";
import { MissionComposer } from "@/components/demos/MissionComposer";
import { useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Intent demo: a mission conversation where the agent agrees the meaning of a
 * request before building (the Intent card). Then the visitor either delegates
 * it to a spec, or explores it the way Specrails Desktop does:
 *
 *   Explore → the entry card ("Explore with the agent", Start exploring) →
 *   "Entered Intent · <branch>" in the history and the Intent session: the code
 *   pane opens beside the conversation and files change live, while the run
 *   strip above the composer reads "Exploring · N files" with Pause / Resume,
 *   Hand off and a chevron that opens the Intent's panel above the strip
 *   (branch, changes, cost so far) →
 *   Hand off → "Ready to turn into a PR" and the one-line launch panel
 *   ("Rail 1 will turn your N changed files into a reviewed PR…", Change how,
 *   Not yet, Launch) → Launch → "Left Intent · handed off to a rail" and the
 *   rail's Intent hand-off run card (writes the spec from the diff, verifies,
 *   reviews, files it) → "Your Intent is now a reviewed PR" with Create PR /
 *   Review → the PR arrives and the closing "Ready for review" card.
 *
 *   Delegate → the reply "Write the spec from this intent for me to review." →
 *   the Spec draft card with Create → "Assign spec #N to a rail?".
 *
 * Labels are the desktop app's English locale strings. Every scripted step is
 * a click away; the composer is a real input.
 */

// ─── Copy ─────────────────────────────────────────────────────────────────────

const FIRST_MESSAGE = "Add Google sign-in and a dark mode that follows the system.";
const INTRO = "Before building, let’s agree on what this means.";
const TITLE = "Google sign-in + system theme";
const PROBLEM =
  "People can only sign in with email and password, and the app ignores the system’s light or dark setting.";
const PROJECT = "my-saas-app";
const BRANCH = "intent/google-sign-in";
const RAIL = "Rail 1";
const SPEC_ID = 142;
const PR_NUMBER = 58;
const BASE_BRANCH = "main";
const DELEGATE_REPLY = "Write the spec from this intent for me to review.";

type Reading = "understood" | "alternative";

const READINGS: Record<Reading, string> = {
  understood: "Add Google next to email sign-in, and make the theme follow the OS appearance by default.",
  alternative: "Replace email sign-in with Google only, and add a manual dark-mode toggle in settings.",
};

const DISCRIMINATOR = "Does Google sit alongside email sign-in, and does the theme follow the system on its own?";

const SIGNALS = [
  "A new user signs in with Google without creating a password",
  "The theme switches as soon as the OS appearance changes",
  "Existing email accounts keep working",
] as const;

/** Open questions of the intent; the agreed card shows them answered. */
const QUESTIONS = [
  { question: "Does a first Google sign-in create the account?", answer: "Yes, without asking for a password." },
  { question: "Should the theme update while the app is open?", answer: "Yes, as soon as the OS appearance changes." },
] as const;

const SPEC_DESCRIPTION =
  "Add Google as a second way to sign in and sign up, next to email. Make the theme follow the operating system's appearance by default and update live.";

const SPEC_LABELS = ["auth", "theme"] as const;

const CRITERIA = [
  "Google button on the sign-in and sign-up screens",
  "A first Google sign-in creates the account",
  "The theme follows the OS setting and updates live",
  "Email sign-in still works for existing users",
] as const;

const REPLIES = [
  "Noted. I folded that into the intent under “How we will know”, so the spec will check it.",
  "Good call. I kept it as a constraint on the intent; nothing else changes.",
  "Got it. That fits the agreed reading, and I added it to the intent’s notes for the spec.",
] as const;

/** The agent's closing turn of the session (the test count is set apart as inline code). */
const EXPLORED_LEAD =
  "Both parts are on the Intent branch: Google sits next to email sign-in, and the theme follows the system. The tests ran:";
const EXPLORED_TESTS = "24 passed";
const EXPLORED_TAIL = ". Hand off when you’re happy with it.";

// ─── The Intent session's work ───────────────────────────────────────────────

interface CodeLine {
  kind: "add" | "del" | "ctx";
  text: string;
}

interface ChangedFile {
  path: string;
  kind: "added" | "modified";
  additions: number;
  deletions: number;
  lines: CodeLine[];
}

const add = (text: string): CodeLine => ({ kind: "add", text });
const del = (text: string): CodeLine => ({ kind: "del", text });
const ctx = (text: string): CodeLine => ({ kind: "ctx", text });

/** A sample of the files the agent touches, in the order it touches them. */
const FILES: ChangedFile[] = [
  {
    path: "src/auth/google.ts",
    kind: "added",
    additions: 86,
    deletions: 0,
    lines: [
      add('import { OAuth2Client } from "google-auth-library";'),
      add(""),
      add("export async function signInWithGoogle(idToken: string) {"),
      add("  const ticket = await client.verifyIdToken({ idToken });"),
      add("  return upsertUser(ticket.getPayload());"),
      add("}"),
    ],
  },
  {
    path: "src/auth/providers.ts",
    kind: "modified",
    additions: 12,
    deletions: 3,
    lines: [
      ctx("export const providers = {"),
      ctx("  email: emailProvider,"),
      add("  google: googleProvider,"),
      del("} as const;"),
      add("} satisfies Record<ProviderId, Provider>;"),
    ],
  },
  {
    path: "src/pages/SignIn.tsx",
    kind: "modified",
    additions: 41,
    deletions: 6,
    lines: [
      ctx("<form onSubmit={signInWithEmail}>"),
      ctx("  <EmailFields />"),
      ctx("</form>"),
      add('<Divider label="or" />'),
      add("<GoogleButton onCredential={signInWithGoogle} />"),
    ],
  },
  {
    path: "src/theme/system.ts",
    kind: "added",
    additions: 54,
    deletions: 0,
    lines: [
      add('const query = matchMedia("(prefers-color-scheme: dark)");'),
      add(""),
      add("export function followSystem(apply: (dark: boolean) => void) {"),
      add("  apply(query.matches);"),
      add('  query.addEventListener("change", (e) => apply(e.matches));'),
      add("}"),
    ],
  },
  {
    path: "src/theme/ThemeProvider.tsx",
    kind: "modified",
    additions: 29,
    deletions: 11,
    lines: [
      del('const [theme, setTheme] = useState("light");'),
      add('const [theme, setTheme] = useState<Theme>("system");'),
      ctx(""),
      add('useEffect(() => followSystem((dark) => setResolved(dark ? "dark" : "light")), []);'),
    ],
  },
  {
    path: "src/pages/SignUp.tsx",
    kind: "modified",
    additions: 33,
    deletions: 4,
    lines: [
      ctx("<h1>Create your account</h1>"),
      add("<GoogleButton onCredential={signUpWithGoogle} />"),
      add('<Divider label="or" />'),
      ctx("<EmailFields />"),
    ],
  },
  {
    path: "src/auth/session.ts",
    kind: "modified",
    additions: 18,
    deletions: 7,
    lines: [
      del("export function createSession(user: User) {"),
      add('export function createSession(user: User, provider: ProviderId = "email") {'),
      ctx("  const token = sign({ sub: user.id });"),
      add("  audit.log({ type: \"sign-in\", provider });"),
    ],
  },
  {
    path: "src/styles/tokens.css",
    kind: "modified",
    additions: 47,
    deletions: 12,
    lines: [
      ctx(":root {"),
      ctx("  --surface: 0 0% 100%;"),
      ctx("}"),
      add('[data-theme="dark"] {'),
      add("  --surface: 231 15% 18%;"),
      add("}"),
    ],
  },
  {
    path: "tests/auth/google.test.ts",
    kind: "added",
    additions: 72,
    deletions: 0,
    lines: [
      add('it("creates the account on a first Google sign-in", async () => {'),
      add("  const user = await signInWithGoogle(validToken);"),
      add("  expect(user.provider).toBe(\"google\");"),
      add("});"),
    ],
  },
  {
    path: "tests/theme/system.test.ts",
    kind: "added",
    additions: 38,
    deletions: 0,
    lines: [
      add('it("follows the OS appearance live", () => {'),
      add("  setSystemDark(true);"),
      add('  expect(document.documentElement.dataset.theme).toBe("dark");'),
      add("});"),
    ],
  },
];

/**
 * The tool the agent is on at each tick of the session: the one activity chip
 * of the conversation mutates through these (desktop AgentActivityChip).
 */
const ACTIVITY = ["Editing", "Editing", "Editing", "Editing", "Editing", "Editing", "Editing", "Terminal"] as const;

const EXPLORE_TICKS = ACTIVITY.length;

/** Live diff and billed cost after each tick (the strip, panel and hand-off read these). */
const TOTALS: ReadonlyArray<{ files: number; additions: number; deletions: number; cost: number; unpriced: number }> = [
  { files: 4, additions: 96, deletions: 8, cost: 0.58, unpriced: 2 },
  { files: 11, additions: 248, deletions: 21, cost: 1.21, unpriced: 4 },
  { files: 19, additions: 431, deletions: 46, cost: 1.97, unpriced: 7 },
  { files: 28, additions: 612, deletions: 79, cost: 2.74, unpriced: 9 },
  { files: 37, additions: 820, deletions: 118, cost: 3.52, unpriced: 12 },
  { files: 46, additions: 1031, deletions: 152, cost: 4.31, unpriced: 15 },
  { files: 57, additions: 1264, deletions: 187, cost: 5.36, unpriced: 18 },
  { files: 67, additions: 1482, deletions: 213, cost: 6.34, unpriced: 21 },
];

function totalsAt(step: number) {
  return step <= 0 ? { files: 0, additions: 0, deletions: 0, cost: 0, unpriced: 0 } : TOTALS[Math.min(step, TOTALS.length) - 1];
}

function visibleFiles(step: number): ChangedFile[] {
  return step <= 0 ? [] : FILES.slice(0, Math.min(FILES.length, step + 2));
}

/** The steps of the Intent hand-off run (`factory:flow-spec`), in the app's words. */
const RUN_STEPS = [
  "Writing the spec from your changes",
  "Verifying your changes",
  "Reviewing the change",
  "Filing the finished spec",
  "Handing the result back",
] as const;

const filesLabel = (n: number) => (n === 1 ? "1 file" : `${n} files`);
const num = (n: number) => n.toLocaleString("en-US");
const usd = (n: number) => `$${n.toFixed(2)}`;

// ─── State machine ────────────────────────────────────────────────────────────

/** "Question — answer" pairs, in the card's order, as one reply. */
function composeAnswers(answers: readonly string[]): string {
  return QUESTIONS.map(({ question }, i) => [question, (answers[i] ?? "").trim()] as const)
    .filter(([, answer]) => answer)
    .map(([question, answer]) => `${question} — ${answer}`)
    .join("\n\n");
}

type Stage =
  | "idle" // empty mission, composer ready
  | "thinking" // first message sent
  | "intro" // agent said it wants to agree first
  | "card" // Intent card with two readings
  | "settling" // a reading (or the answers) went as a reply: the agent settles the intent
  | "agreed" // a reading was picked: Explore / Delegate offered
  | "entry" // Explore: the entry confirmation, in place
  | "exploring" // Intent session open (working, done or paused)
  | "handoff" // Hand off: "Ready to turn into a PR" + the launch panel
  | "launching" // Launch pressed: handing off to the rail
  | "running" // the rail's Intent hand-off run
  | "delivered" // "Your Intent is now a reviewed PR"
  | "writing" // Delegate: the agent writes the spec draft
  | "draft" // the Spec draft card, Create offered
  | "created"; // spec created: "Assign spec #N to a rail?", then its rail launch card

type BoundaryEvent = "entered" | "left" | "paused" | "resumed";

type Item =
  | { kind: "user"; id: number; text: string }
  | { kind: "agent"; id: number; text: string; intent: boolean }
  | { kind: "explored"; id: number }
  /** `settled`: the agreed intent the agent re-emits; `answers` are the person's own, when sent from the card. */
  | { kind: "card"; id: number; settled: boolean; answers: readonly string[] | null }
  | { kind: "boundary"; id: number; event: BoundaryEvent }
  | { kind: "run"; id: number }
  | { kind: "delivered"; id: number }
  | { kind: "specDraft"; id: number }
  | { kind: "specCreated"; id: number };

interface State {
  stage: Stage;
  items: Item[];
  draft: string;
  reading: Reading | null;
  exploreStep: number;
  paused: boolean;
  /** The run strip's panel (the Intent's panel, or the hand-off). */
  panelOpen: boolean;
  /** "Change how" in the hand-off. */
  howOpen: boolean;
  verifyInCi: boolean;
  codeOpen: boolean;
  /** The file shown in the code pane; null follows the latest change. */
  selectedFile: string | null;
  runStep: number;
  /** The settled run's line in the history, expanded to its card in place. */
  runLineOpen: boolean;
  /** A surface over the mission: the "Intent changes" dialog or the run's review packet. */
  overlay: "changes" | "review" | null;
  prCreated: boolean;
  /** The answers sent from the open intent card, kept for the settled one. */
  answers: readonly string[] | null;
  /** The decision on "Assign spec #N to a rail?". */
  followUp: "assigned" | "dismissed" | null;
  /** The decision on the rail launch card that Assign opens. */
  railLaunch: "launched" | "dismissed" | null;
  /** Comments typed in the composer that still wait for a reply. */
  pending: number;
  replies: number;
  nextId: number;
}

type Action =
  | { type: "type"; count: number }
  | { type: "draft"; text: string }
  | { type: "submit"; text?: string }
  | { type: "intro" }
  | { type: "card" }
  | { type: "choose"; reading: Reading }
  | { type: "answer"; answers: readonly string[] }
  | { type: "settled" }
  | { type: "explore" }
  | { type: "cancelEntry" }
  | { type: "startExploring" }
  | { type: "exploreTick" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "togglePanel" }
  | { type: "foldPanel" }
  | { type: "showRun" }
  | { type: "toggleRunLine" }
  | { type: "openCode" }
  | { type: "closeCode" }
  | { type: "selectFile"; path: string }
  | { type: "handOff" }
  | { type: "notYet" }
  | { type: "toggleHow" }
  | { type: "toggleCi" }
  | { type: "launch" }
  | { type: "launched" }
  | { type: "runTick" }
  | { type: "viewChanges" }
  | { type: "openReview" }
  | { type: "closeOverlay" }
  | { type: "createPr" }
  | { type: "delegate" }
  | { type: "specDrafted" }
  | { type: "createSpec" }
  | { type: "followUp"; decision: "assigned" | "dismissed" }
  | { type: "railLaunch"; decision: "launched" | "dismissed" }
  | { type: "reply" };

const INITIAL: State = {
  stage: "idle",
  items: [],
  draft: "",
  reading: null,
  exploreStep: 0,
  paused: false,
  panelOpen: false,
  howOpen: false,
  verifyInCi: false,
  codeOpen: false,
  selectedFile: null,
  runStep: 0,
  runLineOpen: false,
  overlay: null,
  prCreated: false,
  answers: null,
  followUp: null,
  railLaunch: null,
  pending: 0,
  replies: 0,
  nextId: 1,
};

function withItem(state: State, make: (id: number) => Item): State {
  return { ...state, items: [...state.items, make(state.nextId)], nextId: state.nextId + 1 };
}

const withBoundary = (state: State, event: BoundaryEvent) => withItem(state, (id) => ({ kind: "boundary", id, event }));

/** The mission entered Intent at some point (its boundary is in the history). */
const sessionStarted = (state: State) => state.items.some((item) => item.kind === "boundary");

const inIntentStage = (stage: Stage) => stage === "exploring" || stage === "handoff" || stage === "launching";

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "type":
      if (state.stage !== "idle") return state;
      return { ...state, draft: FIRST_MESSAGE.slice(0, action.count) };
    case "draft":
      return { ...state, draft: action.text };
    case "submit": {
      const text = (action.text ?? state.draft).trim();
      if (!text) return state;
      const next = withItem({ ...state, draft: "" }, (id) => ({ kind: "user", id, text }));
      if (state.stage === "idle") return { ...next, stage: "thinking" };
      return { ...next, pending: state.pending + 1 };
    }
    case "intro":
      if (state.stage !== "thinking") return state;
      return { ...withItem(state, (id) => ({ kind: "agent", id, text: INTRO, intent: false })), stage: "intro" };
    case "card":
      if (state.stage !== "intro") return state;
      return { ...withItem(state, (id) => ({ kind: "card", id, settled: false, answers: null })), stage: "card" };
    case "choose":
      if (state.stage !== "card") return state;
      // A reading is a one-click reply: the same send() the composer uses.
      return {
        ...withItem(state, (id) => ({ kind: "user", id, text: READINGS[action.reading] })),
        reading: action.reading,
        answers: null,
        stage: "settling",
      };
    case "answer": {
      if (state.stage !== "card") return state;
      const text = composeAnswers(action.answers);
      if (!text) return state;
      // The answers go together as ONE reply (one agent turn).
      return {
        ...withItem(state, (id) => ({ kind: "user", id, text })),
        reading: "understood",
        answers: action.answers,
        stage: "settling",
      };
    }
    case "settled":
      if (state.stage !== "settling") return state;
      return {
        ...withItem(state, (id) => ({ kind: "card", id, settled: true, answers: state.answers })),
        stage: "agreed",
      };
    case "explore":
      if (state.stage !== "agreed") return state;
      return { ...state, stage: "entry" };
    case "cancelEntry":
      if (state.stage !== "entry") return state;
      return { ...state, stage: "agreed" };
    case "startExploring":
      if (state.stage !== "entry") return state;
      return {
        ...withBoundary(state, "entered"),
        stage: "exploring",
        exploreStep: 0,
        paused: false,
        panelOpen: false,
        codeOpen: true,
        selectedFile: null,
      };
    case "exploreTick": {
      if (state.stage !== "exploring" || state.paused || state.exploreStep >= EXPLORE_TICKS) return state;
      const exploreStep = state.exploreStep + 1;
      const next = { ...state, exploreStep };
      return exploreStep >= EXPLORE_TICKS ? withItem(next, (id) => ({ kind: "explored", id })) : next;
    }
    case "pause":
      if (state.stage !== "exploring" || state.paused) return state;
      return { ...withBoundary(state, "paused"), paused: true };
    case "resume":
      if (state.stage !== "exploring" || !state.paused) return state;
      return { ...withBoundary(state, "resumed"), paused: false };
    case "togglePanel":
      // Every run with a panel: the Intent, its hand-off and the rail's run card.
      if (state.stage !== "exploring" && state.stage !== "handoff" && state.stage !== "running" && state.stage !== "delivered") return state;
      return { ...state, panelOpen: !state.panelOpen };
    case "showRun":
      if (state.stage !== "delivered" || state.panelOpen) return state;
      return { ...state, panelOpen: true };
    case "toggleRunLine":
      if (state.stage !== "delivered") return state;
      return { ...state, runLineOpen: !state.runLineOpen };
    case "foldPanel":
      return state.panelOpen ? { ...state, panelOpen: false } : state;
    case "openCode":
      return { ...state, codeOpen: true, panelOpen: false };
    case "closeCode":
      return { ...state, codeOpen: false };
    case "selectFile":
      return { ...state, selectedFile: action.path };
    case "handOff":
      if (state.stage !== "exploring") return state;
      return { ...state, stage: "handoff", panelOpen: true, howOpen: false };
    case "notYet":
      if (state.stage !== "handoff") return state;
      return { ...state, stage: "exploring", panelOpen: false, howOpen: false };
    case "toggleHow":
      if (state.stage !== "handoff") return state;
      return { ...state, howOpen: !state.howOpen };
    case "toggleCi":
      return { ...state, verifyInCi: !state.verifyInCi };
    case "launch":
      if (state.stage !== "handoff") return state;
      // The work now belongs to the rail: the code pane steps aside for its card.
      return { ...state, stage: "launching", panelOpen: false, howOpen: false, codeOpen: false };
    case "launched":
      if (state.stage !== "launching") return state;
      return { ...withItem(withBoundary(state, "left"), (id) => ({ kind: "run", id })), stage: "running", runStep: 0 };
    case "runTick": {
      if (state.stage !== "running") return state;
      const runStep = state.runStep + 1;
      return runStep >= RUN_STEPS.length ? { ...state, runStep: RUN_STEPS.length, stage: "delivered" } : { ...state, runStep };
    }
    case "viewChanges":
      if (state.stage !== "exploring") return state;
      return { ...state, overlay: "changes", panelOpen: false };
    case "openReview":
      if (state.stage !== "delivered" || state.prCreated) return state;
      return { ...state, overlay: "review", panelOpen: false };
    case "closeOverlay":
      return state.overlay ? { ...state, overlay: null } : state;
    case "createPr":
      if (state.stage !== "delivered" || state.prCreated) return state;
      // The PR exists: the closing card tells the Intent's story in one place.
      return { ...withItem(state, (id) => ({ kind: "delivered", id })), prCreated: true, overlay: null };
    case "delegate":
      if (state.stage !== "agreed") return state;
      // Delegate is a reply: the same send() the composer uses.
      return { ...withItem(state, (id) => ({ kind: "user", id, text: DELEGATE_REPLY })), stage: "writing" };
    case "specDrafted":
      if (state.stage !== "writing") return state;
      return { ...withItem(state, (id) => ({ kind: "specDraft", id })), stage: "draft" };
    case "createSpec":
      if (state.stage !== "draft") return state;
      return { ...withItem(state, (id) => ({ kind: "specCreated", id })), stage: "created", followUp: null };
    case "followUp":
      if (state.stage !== "created" || state.followUp) return state;
      return { ...state, followUp: action.decision };
    case "railLaunch":
      if (state.followUp !== "assigned" || state.railLaunch) return state;
      return { ...state, railLaunch: action.decision };
    case "reply":
      if (state.pending === 0) return state;
      return {
        ...withItem(state, (id) => ({
          kind: "agent",
          id,
          text: REPLIES[state.replies % REPLIES.length],
          intent: inIntentStage(state.stage),
        })),
        pending: state.pending - 1,
        replies: state.replies + 1,
      };
  }
}

// Timings (ms). Script: typing 400–1800, send ~1950 (Thinking…), card ~3300,
// reading ~6200, Explore ~9000 (entry card), Start exploring ~10600, files
// change every 900 ms (paused 13800–15600), panel opened ~18800, done ~20100,
// Hand off ~21600, Launch ~24000, the rail run settles ~30400, its card opens ~31200.
const TYPE_START = 400;
const TYPE_END = 1800;
const THINK_MS = 750;
const CARD_MS = 600;
const SETTLE_MS = 700;
const EXPLORE_TICK_MS = 900;
const LAUNCH_MS = 900;
const RUN_STEP_MS = 1100;
const WRITE_MS = 1000;
const REPLY_MS = 1100;

/** Below this conversation-area width (px) the code pane covers the thread instead of splitting it. */
const SPLIT_MIN_WIDTH = 720;

const SCRIPT: DemoStep<Action>[] = [
  ...Array.from(
    { length: FIRST_MESSAGE.length },
    (_, i): DemoStep<Action> => ({
      at: Math.round(TYPE_START + ((TYPE_END - TYPE_START) * (i + 1)) / FIRST_MESSAGE.length),
      action: { type: "type", count: i + 1 },
    }),
  ),
  { at: 1950, action: { type: "submit" } },
  { at: 6200, action: { type: "choose", reading: "understood" } },
  { at: 9000, action: { type: "explore" } },
  { at: 10600, action: { type: "startExploring" } },
  { at: 13800, action: { type: "pause" } },
  { at: 15600, action: { type: "resume" } },
  { at: 18800, action: { type: "togglePanel" } },
  { at: 21600, action: { type: "handOff" } },
  { at: 24000, action: { type: "launch" } },
  // The run settles ~30400: open its card from the strip, as "Create PR" there does.
  { at: 31200, action: { type: "showRun" } },
];

/** The follow-up a timed stage resolves to, and after how long. */
function timedStep(stage: Stage, exploreStep: number, paused: boolean): [number, Action] | null {
  switch (stage) {
    case "thinking":
      return [THINK_MS, { type: "intro" }];
    case "intro":
      return [CARD_MS, { type: "card" }];
    case "settling":
      return [SETTLE_MS, { type: "settled" }];
    case "exploring":
      return paused || exploreStep >= EXPLORE_TICKS ? null : [EXPLORE_TICK_MS, { type: "exploreTick" }];
    case "launching":
      return [LAUNCH_MS, { type: "launched" }];
    case "running":
      return [RUN_STEP_MS, { type: "runTick" }];
    case "writing":
      return [WRITE_MS, { type: "specDrafted" }];
    case "idle":
    case "card":
    case "agreed":
    case "entry":
    case "handoff":
    case "delivered":
    case "draft":
    case "created":
      return null;
  }
}

// ─── Pieces ───────────────────────────────────────────────────────────────────

const ENTER = "motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300";
const STAGGER = ["", "[animation-delay:90ms]", "[animation-delay:180ms]", "[animation-delay:270ms]", "[animation-delay:360ms]", "[animation-delay:450ms]"];
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/60";
/** Desktop PRIMARY_ACTION: the one filled action of a card or of the strip. */
const PRIMARY =
  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md bg-app-primary px-2.5 text-[12px] font-semibold text-app-bg shadow-sm transition-colors hover:bg-app-primary/90";
const QUIET =
  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-app-fg transition-colors hover:bg-app-surface";
/** Neutral chip of a run card (loop, spec count, base branch). */
const CHIP =
  "inline-flex min-w-0 items-center gap-1 rounded-full border border-app-line/15 bg-app-surface/60 px-2 py-0.5 text-[11px] text-app-muted";
const UNAVAILABLE = "Not available in this demo";

/** The Specrails mark (two rails and the travelling pill), as on the desktop mission home. */
function RailMarkMini() {
  const grad = `intent-railmark-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="64 166 384 182" width={40} height={19} aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" className="[stop-color:hsl(var(--app-rail))]" />
          <stop offset="100%" className="[stop-color:hsl(var(--app-violet))]" />
        </linearGradient>
      </defs>
      <rect x="80" y="182" width="352" height="18" rx="9" className="fill-app-line/20" />
      <rect x="80" y="314" width="352" height="18" rx="9" className="fill-app-line/20" />
      <rect x="304" y="220" width="128" height="72" rx="36" fill={`url(#${grad})`} />
    </svg>
  );
}

/** The one activity chip of a live turn: "Thinking…" until a tool fires, then the tool (desktop AgentActivityChip). */
function ActivityChip({ label, live }: { label: string; live: boolean }) {
  return (
    <div
      role="status"
      className={cn(
        "inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-app-line/10 bg-app-surface/60 px-3 py-1 text-[12px] text-app-fg",
        ENTER,
      )}
    >
      <LiveDot tone="info" live={live} small />
      <span key={label} className="min-w-0 truncate motion-safe:animate-in fade-in duration-200">
        {label}
      </span>
      <ScrollText className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className={cn("flex justify-end", ENTER)}>
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm border border-app-line/10 bg-app-fg/[0.06] px-3.5 py-2 text-[13px] text-app-fg">
        {text}
      </p>
    </div>
  );
}

/** The discreet mark under an agent turn produced while the mission was in Intent. */
function TurnMark() {
  return (
    <span className="mt-1 inline-flex select-none items-center gap-1 text-[11px] leading-none text-app-muted" title="Intent mode: the agent writes on the Intent branch, not on your main branch">
      <Waves className="h-3 w-3 shrink-0 text-app-intent" aria-hidden="true" />
      Intent
    </span>
  );
}

function AgentTurn({ children, intent }: { children: ReactNode; intent: boolean }) {
  return (
    <div className={cn("flex max-w-[92%] flex-col items-start", ENTER)}>
      <p className="break-words text-[13px] leading-relaxed text-app-fg">{children}</p>
      {intent && <TurnMark />}
    </div>
  );
}

/** One event line of the history (desktop AgentRunEventLine): an icon, what happened, a muted detail. */
function EventLine({
  icon: Icon,
  tone = "neutral",
  detail,
  children,
  expanded,
  actionLabel,
  onActivate,
}: {
  icon: ComponentType<{ className?: string }>;
  tone?: "neutral" | "success" | "intent";
  detail?: ReactNode;
  children: ReactNode;
  expanded?: boolean;
  actionLabel?: string;
  onActivate?: () => void;
}) {
  const body = (
    <>
      <Icon
        className={cn(
          "h-3.5 w-3.5 shrink-0",
          tone === "intent" ? "text-app-intent" : tone === "success" ? "text-app-success" : "text-app-muted",
        )}
        aria-hidden="true"
      />
      <span className="min-w-0 truncate text-app-fg">{children}</span>
      {detail && <span className="min-w-0 truncate text-app-muted">{detail}</span>}
      {onActivate && expanded !== undefined && (
        <ChevronRight
          className={cn("ml-auto h-3 w-3 shrink-0 text-app-muted transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-90")}
          aria-hidden="true"
        />
      )}
    </>
  );
  const base = "flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-left text-[12px] leading-4";
  if (!onActivate) return <div className={cn(base, ENTER)}>{body}</div>;
  return (
    <button
      type="button"
      onClick={onActivate}
      aria-expanded={expanded}
      title={actionLabel}
      className={cn(base, ENTER, FOCUS, "transition-colors hover:bg-app-surface/60")}
    >
      {body}
      {actionLabel && <span className="sr-only">. {actionLabel}</span>}
    </button>
  );
}

/** Where the conversation entered, paused, resumed or left Intent (desktop AgentFlowBoundaryLine). */
function BoundaryLine({ event }: { event: BoundaryEvent }) {
  switch (event) {
    case "entered":
      return (
        <EventLine icon={LogIn} tone="intent" detail={<span className="font-mono">{BRANCH}</span>}>
          Entered Intent
        </EventLine>
      );
    case "left":
      return (
        <EventLine icon={LogOut} tone="intent" detail="handed off to a rail">
          Left Intent
        </EventLine>
      );
    case "paused":
      return (
        <EventLine icon={Pause} tone="intent" detail="agent session closed, nothing lost">
          Paused Intent
        </EventLine>
      );
    case "resumed":
      return (
        <EventLine icon={Play} tone="intent" detail="agent session reopened">
          Resumed Intent
        </EventLine>
      );
  }
}

function Section({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <div className="text-[12px] text-app-muted">{label}</div>
      {children}
    </div>
  );
}

const CHOICE =
  "group/choice flex min-w-0 flex-col gap-1.5 rounded-lg border border-app-line/10 bg-app-surface/50 p-2.5 text-left transition-colors";
const CHOICE_HINT =
  "mt-0.5 inline-flex items-center gap-1 text-[12px] text-app-primary opacity-0 transition-opacity group-hover/choice:opacity-100 group-focus-visible/choice:opacity-100 [@media(hover:none)]:opacity-100";

function ReadingTile({ label, reading, onPick }: { label: string; reading: Reading; onPick: (reading: Reading) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(reading)}
      className={cn(CHOICE, FOCUS, "cursor-pointer hover:border-app-primary/45 hover:bg-app-primary/[0.09]")}
    >
      <span className="text-[12px] text-app-muted">{label}</span>
      <span className="text-[13px] leading-snug text-app-fg">{READINGS[reading]}</span>
      <span aria-hidden="true" className={CHOICE_HINT}>
        <CornerDownLeft className="h-2.5 w-2.5" />
        Reply with this
      </span>
    </button>
  );
}

/** One of the two paths of an agreed intent. Equal weight: nothing ranks either. */
function PathTile({
  icon: Icon,
  label,
  hint,
  enabled,
  onClick,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  hint: string;
  enabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      className={cn(
        "flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors",
        FOCUS,
        enabled
          ? "border-app-line/15 bg-app-surface/50 text-app-fg hover:border-app-primary/45 hover:bg-app-primary/[0.06]"
          : "cursor-default border-app-line/10 bg-app-surface/30 text-app-muted",
      )}
    >
      <span className="flex items-center gap-1.5 text-[12px] font-semibold">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="text-[11px] leading-snug text-app-muted">{hint}</span>
    </button>
  );
}

/** Explore's entry confirmation, in place on the intent card (desktop IntentEntryCard, embedded). */
function EntryCard({ onCancel, onStart }: { onCancel: () => void; onStart: () => void }) {
  const titleId = useId();
  return (
    <div role="group" aria-labelledby={titleId} className={cn("border-t border-app-line/10 pt-2.5", ENTER)}>
      <div className="flex items-center gap-2 pb-1">
        <Waves className="h-3.5 w-3.5 text-app-intent" aria-hidden="true" />
        <span id={titleId} className="text-[14px] font-semibold text-app-fg">
          Explore with the agent
        </span>
      </div>
      <div className="flex flex-col gap-3 py-2">
        <p className="flex items-start gap-2 text-[13px] leading-snug text-app-fg">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-success" aria-hidden="true" />
          <span>
            Specrails makes a separate copy of the project on its own Intent branch, where the agent can write code. Your
            main branch is not touched.
          </span>
        </p>
        <blockquote className="rounded-lg border border-app-line/10 bg-app-surface/40 px-3 py-2 text-[13px] italic leading-snug text-app-fg">
          <span className="mb-0.5 block font-medium not-italic">{TITLE}</span>
          {PROBLEM}
        </blockquote>
        <div className="flex items-center gap-1.5 text-[11px] text-app-muted">
          <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
          <p className="min-w-0">{"The agent works with Claude and writes only in the Intent's copy."}</p>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1" aria-hidden="true">
            Learn more
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={cn("rounded-md px-2.5 py-1 text-[12px] text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onStart}
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md bg-app-intent px-2.5 text-[12px] font-semibold text-app-bg shadow-sm transition-colors hover:bg-app-intent/90",
              FOCUS,
            )}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Start exploring
          </button>
        </div>
      </div>
    </div>
  );
}

const OPEN_PILL = (
  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-app-intent/30 px-1.5 py-px text-[11px] font-medium text-app-intent">
    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-app-intent" />
    Open
  </span>
);

/** One open question answered in place: a button until opened, then its own field. */
function QuestionAnswer({
  question,
  value,
  open,
  describedBy,
  onOpen,
  onChange,
  onDone,
  onClose,
}: {
  question: string;
  value: string;
  open: boolean;
  describedBy: string;
  onOpen: () => void;
  onChange: (value: string) => void;
  /** Enter: keep the answer and move on (next open question, or close). */
  onDone: () => void;
  onClose: () => void;
}) {
  const fieldId = useId();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const answered = value.trim().length > 0;

  useEffect(() => {
    if (open) fieldRef.current?.focus({ preventScroll: true });
  }, [open]);

  if (open) {
    const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        onDone();
      }
    };
    return (
      <div className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-app-primary/50 bg-app-primary/[0.06] p-2.5 ring-1 ring-app-primary/20">
        <label htmlFor={fieldId} className="flex items-start justify-between gap-2">
          <span className="min-w-0 break-words text-[13px] leading-snug text-app-fg">{question}</span>
          {OPEN_PILL}
        </label>
        <textarea
          id={fieldId}
          ref={fieldRef}
          rows={1}
          value={value}
          placeholder="Your answer…"
          aria-describedby={`${fieldId}-keys`}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          className="w-full resize-none rounded-md border border-app-line/15 bg-app-bg px-2.5 py-1.5 text-[13px] text-app-fg outline-none transition-colors placeholder:text-app-muted focus-visible:border-app-primary/60 focus-visible:ring-2 focus-visible:ring-app-primary/20"
        />
        <span id={`${fieldId}-keys`} className="text-[11px] text-app-muted">
          Enter to keep it and go to the next · Shift+Enter for a new line · Esc to close
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-describedby={describedBy}
      onClick={onOpen}
      className={cn(
        CHOICE,
        FOCUS,
        "w-full cursor-pointer hover:border-app-primary/45 hover:bg-app-primary/[0.09]",
        answered && "border-app-success/35 bg-app-success/[0.05]",
      )}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0 break-words text-[13px] leading-snug text-app-fg">{question}</span>
        {answered ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-app-success/35 px-1.5 py-px text-[11px] font-medium text-app-success">
            <Check className="h-2.5 w-2.5" aria-hidden="true" />
            Answered
          </span>
        ) : (
          OPEN_PILL
        )}
      </span>
      {answered ? (
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="shrink-0 text-[11px] text-app-muted">Your answer</span>
          <span className="min-w-0 whitespace-pre-wrap break-words text-[13px] text-app-fg">{value.trim()}</span>
        </span>
      ) : (
        <span aria-hidden="true" className={CHOICE_HINT}>
          <MessageSquare className="h-2.5 w-2.5" />
          Answer here
        </span>
      )}
    </button>
  );
}

function IntentCard({
  state,
  settled,
  sentAnswers,
  onChoose,
  onAnswer,
  onExplore,
  onCancelEntry,
  onStart,
  onDelegate,
}: {
  state: State;
  /** The agreed intent (the card the agent re-emits once a reading is confirmed). */
  settled: boolean;
  /** The person's own answers, when they answered the questions on the card. */
  sentAnswers: readonly string[] | null;
  onChoose: (reading: Reading) => void;
  onAnswer: (answers: readonly string[]) => void;
  onExplore: () => void;
  onCancelEntry: () => void;
  onStart: () => void;
  onDelegate: () => void;
}) {
  const { reading, stage } = state;
  const hintId = useId();
  const [answers, setAnswers] = useState<string[]>(() => QUESTIONS.map(() => ""));
  const [editing, setEditing] = useState<number | null>(null);
  // Readings and questions are answerable only on the newest, still-open card.
  const answerable = !settled && stage === "card";
  const answeredCount = answers.filter((answer) => answer.trim()).length;
  const inIntent = sessionStarted(state);
  // Delegate was sent as a reply: the paths wait for the agent, then leave with its answer.
  const waiting = stage === "writing";
  const pathsShown = settled && stage !== "draft" && stage !== "created";
  const enter = (i: number) => (settled ? "" : cn(ENTER, "fill-mode-both", STAGGER[i]));
  const moveOn = (index: number) => {
    const next = answers.findIndex((answer, i) => i > index && !answer.trim());
    setEditing(next === -1 ? null : next);
  };

  return (
    <section
      aria-label="Intent"
      className={cn("overflow-hidden rounded-xl border border-app-intent/25 bg-app-card/80 shadow-sm", ENTER)}
    >
      <div className="flex items-center gap-1.5 border-b border-app-line/10 bg-app-intent/[0.06] px-3.5 py-2 text-[12px] font-semibold text-app-intent">
        <Compass className="h-3 w-3" aria-hidden="true" />
        <span>Intent</span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-app-intent/30 px-2 py-0.5 text-[11px] font-medium">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-app-intent" />
          {settled ? "Agreed" : `${QUESTIONS.length} open`}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className={cn("text-[14px] font-semibold leading-snug text-app-fg", enter(0))}>{TITLE}</div>
        <Section label="Problem" className={enter(1)}>
          <p className="text-[13px] leading-snug text-app-fg">{PROBLEM}</p>
        </Section>
        <Section label="Outcome sought" className={enter(2)}>
          <p className="text-[13px] leading-snug text-app-fg">
            One-click Google sign-in, and a theme that follows the system automatically.
          </p>
        </Section>
        <Section label="How we will know" className={enter(3)}>
          <ul className="flex flex-col gap-0.5">
            {SIGNALS.map((signal) => (
              <li key={signal} className="flex items-start gap-1.5 text-[13px] leading-snug text-app-fg">
                <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-app-fg/30" />
                <span className="min-w-0">{signal}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section label={settled ? "Open questions" : `Open questions · ${QUESTIONS.length}`} className={enter(4)}>
          <ul className="flex flex-col gap-1">
            {QUESTIONS.map(({ question, answer }, i) =>
              answerable ? (
                <li key={question}>
                  <QuestionAnswer
                    question={question}
                    value={answers[i]}
                    open={editing === i}
                    describedBy={hintId}
                    onOpen={() => setEditing(i)}
                    onChange={(value) => setAnswers(answers.map((current, j) => (j === i ? value : current)))}
                    onDone={() => moveOn(i)}
                    onClose={() => setEditing(null)}
                  />
                </li>
              ) : (
                <li key={question} className="flex flex-col gap-0.5">
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0 break-words text-[13px] leading-snug text-app-fg">{question}</span>
                    {!settled && OPEN_PILL}
                  </span>
                  {settled && (
                    <span className="flex min-w-0 items-baseline gap-1.5 pl-3">
                      <span className="shrink-0 text-[11px] text-app-muted">Answer</span>
                      <span className="min-w-0 break-words text-[13px] leading-snug text-app-fg">
                        {sentAnswers?.[i]?.trim() || answer}
                      </span>
                    </span>
                  )}
                </li>
              ),
            )}
          </ul>
          {answerable && (
            // Its own row, clear of the last question: the hint and the answers' actions.
            <div
              className={cn(
                "flex flex-wrap items-center justify-between gap-2",
                answeredCount > 0 ? "mt-2.5 border-t border-app-line/10 pt-2.5" : "mt-1",
              )}
            >
              <p id={hintId} className="text-[11px] text-app-muted">
                Answer here; send all your answers together.
              </p>
              {answeredCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers(QUESTIONS.map(() => ""));
                      setEditing(null);
                    }}
                    className={cn(QUIET, FOCUS)}
                  >
                    Clear
                  </button>
                  <button type="button" onClick={() => onAnswer(answers)} className={cn(PRIMARY, FOCUS, "px-2")}>
                    <Send className="h-3 w-3" aria-hidden="true" />
                    {answeredCount === 1 ? "Send answer" : `Send ${answeredCount} answers`}
                  </button>
                </span>
              )}
            </div>
          )}
        </Section>

        {settled ? (
          <p className="text-[11px] leading-snug text-app-muted">Reading confirmed: {READINGS[reading ?? "understood"]}</p>
        ) : (
          <>
            <div className={cn("grid gap-2 sm:grid-cols-2", enter(5))}>
              {answerable ? (
                <>
                  <ReadingTile label="What I understood" reading="understood" onPick={onChoose} />
                  <ReadingTile label="It could also mean" reading="alternative" onPick={onChoose} />
                </>
              ) : (
                (["understood", "alternative"] as const).map((key) => (
                  <div key={key} className={CHOICE}>
                    <span className="text-[12px] text-app-muted">{key === "understood" ? "What I understood" : "It could also mean"}</span>
                    <span className="text-[13px] leading-snug text-app-fg">{READINGS[key]}</span>
                  </div>
                ))
              )}
            </div>
            <div
              className={cn(
                "flex items-start gap-2 rounded-lg border px-2.5 py-2",
                answerable ? "border-app-primary/25 bg-app-primary/[0.07]" : "border-app-line/10 bg-app-surface/40 text-app-muted",
                enter(5),
              )}
            >
              <CircleHelp className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", answerable ? "text-app-primary" : "text-app-muted")} aria-hidden="true" />
              <div className="min-w-0">
                <div className={cn("text-[12px] font-semibold", answerable ? "text-app-primary" : "text-app-muted")}>Which is it?</div>
                <div className={cn("mt-0.5 text-[13px] leading-snug", answerable ? "text-app-fg" : "text-app-muted")}>{DISCRIMINATOR}</div>
              </div>
            </div>
          </>
        )}

        {pathsShown && (
          <div
            role="group"
            aria-label="How do you want to continue?"
            className="flex flex-col gap-2 border-t border-app-line/10 pt-2.5"
          >
            {!inIntent && <div className="text-[12px] text-app-muted">How do you want to continue?</div>}
            {inIntent ? (
              // Once the mission is in Intent, Explore occupies the whole paths block.
              <div className="flex items-center gap-1.5 rounded-lg border border-app-line/10 bg-app-surface/40 p-2.5 text-[11px] text-app-muted motion-safe:animate-in fade-in">
                <Waves className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                This mission is exploring on its Intent branch. Continue in the run strip.
              </div>
            ) : stage === "entry" ? (
              // While the entry card is open, Delegate steps aside (one primary at a time).
              <EntryCard onCancel={onCancelEntry} onStart={onStart} />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <PathTile
                  icon={Waves}
                  label="Explore"
                  hint="Build it together in an isolated Intent session; the spec comes from what you build."
                  enabled={!waiting}
                  onClick={onExplore}
                />
                <PathTile
                  icon={FileText}
                  label="Delegate"
                  hint="The agent writes the spec from this intent for you to review, then a rail builds it."
                  enabled={!waiting}
                  onClick={onDelegate}
                />
              </div>
            )}
            {waiting && <p className="text-[11px] text-app-muted">You can choose once the agent finishes this reply.</p>}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Code pane (Files) ───────────────────────────────────────────────────────

function CodePane({
  step,
  started,
  selected,
  split,
  onSelect,
  onClose,
}: {
  step: number;
  /** The Intent session exists: its branch is the checkout shown. */
  started: boolean;
  selected: string | null;
  /** Beside the conversation (room enough) or over it (narrow replicas). */
  split: boolean;
  onSelect: (path: string) => void;
  onClose: () => void;
}) {
  const files = visibleFiles(step);
  const total = totalsAt(step).files;
  const current = files.find((file) => file.path === selected) ?? files[files.length - 1] ?? null;
  const more = Math.max(0, total - files.length);
  return (
    <section
      aria-label="Code"
      className={cn(
        "z-10 flex min-h-0 min-w-0 flex-col overflow-hidden border-app-line/10 bg-app-bg motion-safe:animate-in fade-in slide-in-from-right-4 duration-300",
        split ? "col-start-2 row-start-1 row-end-4 border-l" : "col-start-1 row-start-1 border-b",
      )}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-app-line/10 bg-app-surface/40 px-3">
        <span className="text-[12px] text-app-muted">Files</span>
        <span className="ml-auto flex items-center gap-1">
          <span className="rounded-md p-1 text-app-muted" aria-hidden="true">
            <Maximize2 className="h-4 w-4" />
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close code"
            title="Close code"
            className={cn("rounded-md p-1 text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1 border-b border-app-line/10 px-2 py-1.5 text-[11.5px]" aria-hidden="true">
        <span className="rounded-md bg-app-surface px-2 py-0.5 text-app-fg">Files</span>
        <span className="px-2 py-0.5 text-app-muted">Search</span>
        <span className="px-2 py-0.5 text-app-muted">Activity</span>
        {started && (
          <span className="ml-auto inline-flex min-w-0 items-center gap-1 truncate font-mono text-[11px] text-app-muted">
            <GitBranch className="h-3 w-3 shrink-0 text-app-intent" />
            <span className="truncate">{BRANCH}</span>
          </span>
        )}
      </div>

      <div className="flex shrink-0 flex-col border-b border-app-line/10">
        <div className="flex items-center gap-2 px-3 pb-1 pt-2 text-[11px] text-app-muted">
          <span className="rounded-full border border-app-intent/30 px-1.5 py-px text-app-intent">Touched by AI</span>
          <span className="tabular-nums">{total === 1 ? "1 AI-touched file" : `${total} AI-touched files`}</span>
        </div>
        <ul aria-label="AI-touched files" className="max-h-[132px] overflow-y-auto px-1.5 pb-1.5 [scrollbar-width:thin]">
          {files.length === 0 && (
            <li className="px-1.5 py-1 text-[11.5px] text-app-muted">No AI-touched files yet. Run a job, or switch to All files.</li>
          )}
          {files.map((file) => {
            const active = current?.path === file.path;
            return (
              <li key={file.path} className="motion-safe:animate-in fade-in slide-in-from-left-1 duration-300">
                <button
                  type="button"
                  onClick={() => onSelect(file.path)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex w-full min-w-0 items-center gap-1.5 rounded px-1.5 py-0.5 text-left font-mono text-[11.5px] transition-colors",
                    FOCUS,
                    active ? "bg-app-primary/10 text-app-fg" : "text-app-soft hover:bg-app-surface",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("w-3 shrink-0 text-center font-semibold", file.kind === "added" ? "text-app-success" : "text-app-warning")}
                  >
                    {file.kind === "added" ? "A" : "M"}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{file.path}</span>
                  <span className="sr-only"> ({file.kind === "added" ? "added" : "changed"})</span>
                  <span className="shrink-0 tabular-nums text-app-success">+{file.additions}</span>
                  {file.deletions > 0 && <span className="shrink-0 tabular-nums text-app-danger">−{file.deletions}</span>}
                </button>
              </li>
            );
          })}
          {more > 0 && <li className="px-1.5 py-0.5 text-[11px] text-app-muted">+{more} more</li>}
        </ul>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        {current ? (
          <>
            <div className="flex shrink-0 items-center gap-2 px-3 py-1.5 text-[11px]">
              <span className="min-w-0 truncate font-mono text-app-soft">{current.path}</span>
              <span className="ml-auto shrink-0 text-app-muted">Current file</span>
            </div>
            <pre
              key={current.path}
              aria-label={`Changes in ${current.path}`}
              className="min-h-0 flex-1 overflow-auto px-0 pb-3 font-mono text-[11px] leading-[1.6] [scrollbar-width:thin] motion-safe:animate-in fade-in duration-300"
            >
              {current.lines.map((line, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex min-w-max gap-3 px-3",
                    line.kind === "add" && "bg-app-success/10 text-app-fg",
                    line.kind === "del" && "bg-app-danger/10 text-app-muted line-through",
                    line.kind === "ctx" && "text-app-soft",
                  )}
                >
                  <span aria-hidden="true" className="w-4 shrink-0 select-none text-right text-app-muted">
                    {i + 1}
                  </span>
                  <span aria-hidden="true" className="w-2 shrink-0 select-none">
                    {line.kind === "add" ? "+" : line.kind === "del" ? "−" : " "}
                  </span>
                  <span>{line.text || " "}</span>
                </div>
              ))}
            </pre>
          </>
        ) : (
          <p className="m-auto px-4 text-center text-[12px] text-app-muted">Select a file to preview.</p>
        )}
      </div>
    </section>
  );
}

// ─── Run strip (the mission's live runs) ─────────────────────────────────────

/** The states of the status vocabulary the strip shows (desktop run-state.ts). */
type RunState = "working" | "idle" | "paused" | "review" | "queued";

/** A state's shape in its tone: the info lamp for working, never colour alone for the rest. */
function StateGlyph({ state, live, badge = false }: { state: RunState; live: boolean; badge?: boolean }) {
  const size = badge ? "h-2 w-2" : "h-3.5 w-3.5";
  if (state === "working" || state === "idle") {
    return (
      <span className={cn("inline-flex shrink-0 items-center justify-center", size)}>
        <LiveDot tone="info" live={live && state === "working"} small />
      </span>
    );
  }
  const Icon = state === "paused" ? PauseCircle : state === "review" ? Eye : Circle;
  return (
    <Icon
      className={cn(
        "shrink-0",
        size,
        state === "paused" ? "text-app-warning" : state === "review" ? "text-app-review" : "text-app-muted",
      )}
      strokeWidth={badge ? 3 : 2}
    />
  );
}

/** The Intent's mark: the Waves icon in the Intent colour, the state's shape as a small badge. */
function IntentMark({ state, live }: { state: RunState; live: boolean }) {
  return (
    <span className="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center text-app-intent" aria-hidden="true">
      <Waves className="h-3.5 w-3.5" />
      <span className="absolute -bottom-1 -right-1 inline-flex h-2.5 w-2.5 items-center justify-center rounded-full bg-app-card">
        <StateGlyph state={state} live={live} badge />
      </span>
    </span>
  );
}

function StripButton({
  label,
  shortLabel,
  shortcut,
  icon: Icon,
  primary,
  onClick,
}: {
  label: string;
  shortLabel?: string;
  shortcut?: string;
  icon: ComponentType<{ className?: string }>;
  primary?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-keyshortcuts={shortcut}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={cn(primary ? PRIMARY : QUIET, FOCUS)}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {/* Narrow strips keep only the primary's words visible (the name stays). */}
      <span className={cn(!primary && "sr-only sm:not-sr-only")}>{shortLabel ?? label}</span>
    </button>
  );
}

function PanelRow({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2 text-[12px]", className)}>
      <span className="w-20 shrink-0 text-app-muted">{label}</span>
      {children}
    </div>
  );
}

function partialNote(turns: number) {
  return turns === 1
    ? "1 turn has no provider-reported cost and is not included"
    : `${turns} turns have no provider-reported cost and are not included`;
}

/** The Intent's panel (desktop IntentPanel): branch, changes, cost so far, Discard. */
function IntentPanel({ step, paused, onViewChanges }: { step: number; paused: boolean; onViewChanges: () => void }) {
  const totals = totalsAt(step);
  return (
    <div className="flex flex-col gap-2 px-0.5">
      <PanelRow label="Branch">
        <span className="min-w-0 max-w-[40%] shrink-0 truncate text-app-muted">{PROJECT}</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(BRANCH).catch(() => undefined);
          }}
          aria-label={`Copy the branch of ${PROJECT}: ${BRANCH}`}
          title={`Copy the branch of ${PROJECT}: ${BRANCH}`}
          className={cn("inline-flex min-w-0 items-center gap-1 rounded-md px-1 py-0.5 font-mono text-[12px] text-app-fg hover:bg-app-surface", FOCUS)}
        >
          <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{BRANCH}</span>
          <Copy className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
        </button>
      </PanelRow>
      <PanelRow label="Changes">
        <button
          type="button"
          onClick={onViewChanges}
          title="Files changed on the Intent branch"
          aria-label={
            totals.files > 0
              ? `View changes · ${filesLabel(totals.files)}, +${totals.additions} −${totals.deletions}`
              : `View changes · ${filesLabel(totals.files)}`
          }
          className={cn("inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 tabular-nums text-app-fg hover:bg-app-surface", FOCUS)}
        >
          <FileDiff className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{filesLabel(totals.files)}</span>
          {totals.files > 0 && (
            <>
              <span className="text-app-success">+{totals.additions}</span>
              <span className="text-app-danger">−{totals.deletions}</span>
            </>
          )}
        </button>
      </PanelRow>
      <PanelRow label="Cost so far" className="flex-wrap">
        <span className="tabular-nums text-app-fg" title="Real cost of this Intent's turns, as billed by the provider">
          {totals.cost > 0 ? `${usd(totals.cost)}${totals.unpriced > 0 ? "*" : ""}` : "—"}
        </span>
        {totals.cost > 0 && totals.unpriced > 0 && (
          <span className="min-w-0 text-app-muted">* {partialNote(totals.unpriced)}</span>
        )}
      </PanelRow>
      {paused && (
        <p className="text-[12px] leading-4 text-app-muted">
          Paused. Your changes and the spec are kept; resume whenever you like.
        </p>
      )}
      <div className="flex items-center gap-1 pt-0.5" role="toolbar" aria-label="More Intent actions">
        <span className="flex-1" aria-hidden="true" />
        <button
          type="button"
          aria-disabled="true"
          title={`Discard (${UNAVAILABLE.toLowerCase()})`}
          className={cn("inline-flex h-7 shrink-0 cursor-not-allowed items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-app-muted", FOCUS)}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Discard
        </button>
      </div>
    </div>
  );
}

/** A prefilled choice of the hand-off (desktop AgentToolbarSelector trigger). */
function Selector({ icon: Icon, label, value }: { icon: ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <span title={label} className="inline-flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] font-medium text-app-fg">
      <Icon className="h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
      <span className="sr-only">{label}: </span>
      <span className="max-w-[160px] truncate">{value}</span>
      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
    </span>
  );
}

/** Hand off: the rail launch card reduced to ONE confirmation line (desktop IntentHandOffCard). */
function HandOffPanel({
  step,
  howOpen,
  verifyInCi,
  onToggleHow,
  onToggleCi,
  onNotYet,
  onLaunch,
}: {
  step: number;
  howOpen: boolean;
  verifyInCi: boolean;
  onToggleHow: () => void;
  onToggleCi: () => void;
  onNotYet: () => void;
  onLaunch: () => void;
}) {
  const howId = useId();
  const totals = totalsAt(step);
  const costWords =
    totals.cost > 0 ? `${usd(totals.cost)}${totals.unpriced > 0 ? "*" : ""} so far` : "no billed cost yet";
  const line =
    totals.files === 0
      ? `${RAIL} will turn your changes into a reviewed PR. If it fails, your work is safe.`
      : totals.files === 1
        ? `${RAIL} will turn your changed file into a reviewed PR. If it fails, your work is safe.`
        : `${RAIL} will turn your ${totals.files} changed files into a reviewed PR. If it fails, your work is safe.`;
  return (
    <div role="group" aria-label="Turn this Intent into a reviewed PR" className="flex flex-col gap-2 px-0.5 text-[12px]">
      <p className="text-[13px] leading-snug text-app-fg">
        <span>{line}</span>
        <span className="tabular-nums text-app-muted"> · {costWords}</span>
      </p>
      {totals.cost > 0 && totals.unpriced > 0 && (
        <p className="text-[12px] leading-4 text-app-muted">* {partialNote(totals.unpriced)}</p>
      )}
      <p className="flex items-center gap-1 text-[11px] tabular-nums text-app-muted">
        <Clock3 className="h-3 w-3 shrink-0" aria-hidden="true" />
        Not enough history yet
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleHow}
          aria-expanded={howOpen}
          aria-controls={howId}
          className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[12px] text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
        >
          <ChevronRight
            className={cn("h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none", howOpen && "rotate-90")}
            aria-hidden="true"
          />
          Change how
        </button>
        <span className="inline-grid h-6 w-6 shrink-0 place-items-center text-app-muted" aria-hidden="true">
          <Info className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 flex-1" aria-hidden="true" />
        <button
          type="button"
          onClick={onNotYet}
          className={cn("inline-flex h-7 items-center rounded-md px-2 text-[12px] text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
        >
          Not yet
        </button>
        <button type="button" onClick={onLaunch} className={cn(PRIMARY, FOCUS)}>
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Launch
        </button>
      </div>
      <div
        id={howId}
        hidden={!howOpen}
        className="flex flex-col gap-2 rounded-lg border border-app-line/10 bg-app-surface/30 p-2.5"
      >
        <p className="text-[12px] leading-4 tabular-nums text-app-muted">
          {filesLabel(totals.files)}
          {totals.files > 0 && (
            <>
              {" "}
              <span className="text-app-success">+{totals.additions}</span>{" "}
              <span className="text-app-danger">−{totals.deletions}</span>
            </>
          )}
          {" · "}
          {costWords}
        </p>
        <label className="flex items-start gap-2 text-[12px] leading-4 text-app-muted">
          <input
            type="checkbox"
            checked={verifyInCi}
            onChange={onToggleCi}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-app-primary"
          />
          <span>
            <span className="text-app-fg">{"Leave verification to CI if a check can't run here"}</span>
            <span className="block">
              When this machine lacks a check, its toolchain or a private registry token, the run goes on to review and
              the PR says it was not verified locally. Checks that run still decide.
            </span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Selector icon={TrainFront} label="Rail" value={RAIL} />
        </div>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <Selector icon={Brain} label="Model" value="Claude Sonnet 5.5" />
          <Selector icon={Gauge} label="Reasoning effort" value="Medium" />
        </div>
      </div>
    </div>
  );
}

// ─── The rail's run card (Intent hand-off) ───────────────────────────────────

/** The run's card (desktop AgentPrDecisionCard): in the strip's panel, and in place under its settled line. */
function RunCard({
  stage,
  runStep,
  prCreated,
  embedded,
  onReview,
  onCreatePr,
}: {
  stage: Stage;
  runStep: number;
  prCreated: boolean;
  /** Inside the strip's panel: the panel is the card. */
  embedded: boolean;
  onReview: () => void;
  onCreatePr: () => void;
}) {
  const settled = stage === "delivered";
  const loopChip = (
    <span title="Loop: Intent hand-off" className={cn(CHIP, "max-w-[180px]")}>
      <GitMerge className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
      <span className="min-w-0 truncate">Intent hand-off</span>
    </span>
  );
  const specChip = (
    <span className="inline-flex items-center gap-1 rounded-full border border-app-line/15 bg-app-surface/60 px-2 py-0.5 text-[11px] font-medium text-app-fg">
      <Ticket className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
      <span className="font-mono">#{SPEC_ID}</span>
    </span>
  );
  const railBadge = (
    <span className="shrink-0 rounded-full border border-app-line/15 bg-app-surface/60 px-2 py-0.5 text-[11px] font-medium text-app-muted">
      {RAIL}
    </span>
  );

  return (
    <section
      aria-label={`Implementation card · ${RAIL} #${SPEC_ID}`}
      className={cn(
        "text-[12px]",
        !embedded && "rounded-xl border border-app-line/15 bg-app-card px-3.5 py-3 shadow-sm",
        !embedded && ENTER,
      )}
    >
      {settled ? (
        <>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {prCreated ? (
              <GitPullRequest className="h-4 w-4 shrink-0 text-app-review" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4 shrink-0 text-app-review" aria-hidden="true" />
            )}
            <span className="min-w-0 flex-1 basis-[12rem] truncate text-[13px] font-medium text-app-fg motion-safe:animate-in fade-in">
              Your Intent is now a reviewed PR
            </span>
            <span className="inline-grid h-6 w-6 shrink-0 place-items-center text-app-muted" aria-hidden="true">
              <Info className="h-3.5 w-3.5" />
            </span>
            <span className="max-w-[140px] shrink truncate text-[12px] text-app-muted">{PROJECT}</span>
            {railBadge}
          </div>
          {prCreated && (
            <div className="mt-2 inline-flex items-center gap-2.5 motion-safe:animate-in fade-in zoom-in-95">
              <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                <RailTrack running={false} progress={1} className="w-8 shrink-0" />
                <Check className="h-3.5 w-3.5 text-app-success" />
              </span>
              <span className="sr-only">Arrived at review — PR #{PR_NUMBER}</span>
              <span className="inline-flex items-center gap-1 font-mono text-[12px] font-medium text-app-info" title="Open PR">
                <GitPullRequest className="h-3 w-3" aria-hidden="true" />#{PR_NUMBER}
                <ExternalLink className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
              </span>
            </div>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span title="Base branch" className={cn(CHIP, "font-mono")}>
              <GitBranch className="h-3 w-3 text-app-primary" aria-hidden="true" />
              {"→ "}
              {BASE_BRANCH}
              <span className="sr-only"> (Base branch)</span>
            </span>
            {loopChip}
            <span className={CHIP}>
              <Ticket className="h-3 w-3 text-app-violet" aria-hidden="true" />1 spec
            </span>
            {specChip}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            {prCreated ? (
              <button type="button" aria-disabled="true" title={`Publish (${UNAVAILABLE.toLowerCase()})`} className={cn(PRIMARY, FOCUS, "cursor-not-allowed")}>
                Publish
              </button>
            ) : (
              <>
                <button type="button" onClick={onCreatePr} className={cn(PRIMARY, FOCUS)}>
                  Create PR
                </button>
                <button
                  type="button"
                  onClick={onReview}
                  title="Open the plain-language review"
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border border-app-primary/40 bg-app-primary/10 px-2 py-1 text-[11px] font-medium text-app-primary transition-colors hover:bg-app-primary/20",
                    FOCUS,
                  )}
                >
                  <Eye className="h-3 w-3" aria-hidden="true" />
                  Review
                </button>
              </>
            )}
            <button
              type="button"
              aria-disabled="true"
              aria-label="More actions"
              title={`More actions (${UNAVAILABLE.toLowerCase()})`}
              className={cn("inline-flex h-6 w-6 cursor-not-allowed items-center justify-center rounded-md text-app-muted", FOCUS)}
            >
              <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <RailTrack running className="w-16 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-[12px] text-app-fg">Turning your Intent into a reviewed PR</span>
            <StatusPill tone="info" live className="gap-1 bg-transparent">
              Running
            </StatusPill>
            {railBadge}
          </div>
          <div className="mt-1 flex items-center pl-[22px]">
            <span key={runStep} className="inline-flex min-w-0 items-center gap-1 truncate text-[12px] text-app-muted motion-safe:animate-in fade-in">
              <Activity className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
              <span className="truncate">{RUN_STEPS[Math.min(runStep, RUN_STEPS.length - 1)]}</span>
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-[22px]">
            {loopChip}
            {specChip}
          </div>
        </>
      )}
    </section>
  );
}

/** The run's slot in the history: "Launched on Rail 1" while it is live, its outcome once settled (expands the card in place). */
function RunHistoryLine({
  state,
  onShowRun,
  onToggle,
  onReview,
  onCreatePr,
}: {
  state: State;
  onShowRun: () => void;
  onToggle: () => void;
  onReview: () => void;
  onCreatePr: () => void;
}) {
  const { stage, runLineOpen, prCreated } = state;
  if (stage !== "delivered") {
    return (
      <EventLine icon={Rocket} detail={`#${SPEC_ID} · Intent hand-off`} actionLabel="Show the run" onActivate={onShowRun}>
        Launched on {RAIL}
      </EventLine>
    );
  }
  return (
    <div>
      <EventLine
        icon={prCreated ? GitPullRequest : CheckCircle2}
        tone="success"
        detail="Intent hand-off"
        expanded={runLineOpen}
        actionLabel={runLineOpen ? "Hide details" : "Show details"}
        onActivate={onToggle}
      >
        {prCreated ? `In review: PR #${PR_NUMBER}` : `Ready for review on ${RAIL}`}
      </EventLine>
      {/* One card at a time: while the strip's panel shows it, the line stays a line. */}
      {runLineOpen && !state.panelOpen && (
        <div className="mt-1">
          <RunCard
            stage={stage}
            runStep={state.runStep}
            prCreated={prCreated}
            embedded={false}
            onReview={onReview}
            onCreatePr={onCreatePr}
          />
        </div>
      )}
    </div>
  );
}

/** One line of the closing card's story: a lamp and its words. */
function StoryLine({ icon: Icon, children }: { icon: ComponentType<{ className?: string }>; children: ReactNode }) {
  return (
    <li className="flex min-w-0 items-start gap-2 leading-4 text-app-fg">
      <span className="mt-1 flex h-2 w-2 shrink-0 items-center justify-center" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-app-success" />
      </span>
      <Icon className="mt-px h-3 w-3 shrink-0 text-app-success" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

/** The Intent's closing card (desktop AgentFlowDeliveredCard): "Ready for review" until the PR is merged. */
function DeliveredCard() {
  const totals = totalsAt(EXPLORE_TICKS);
  const chip =
    "inline-flex h-7 items-center gap-1.5 rounded-md border border-app-line/15 px-2.5 text-[12px] text-app-fg";
  return (
    <section
      aria-label="Ready for review"
      className={cn("rounded-xl border border-app-success/30 bg-app-success/[0.05] px-3.5 py-3 text-[12px]", ENTER)}
    >
      <header className="flex items-start gap-2.5">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-app-success" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-app-success">Ready for review</p>
          <h3 className="mt-0.5 break-words text-[13px] font-semibold leading-5 text-app-fg">{TITLE}</h3>
          <p className="mt-0.5 text-[12px] leading-4 text-app-muted">
            Built together and ready for review. It counts as integrated once the pull request is merged.
          </p>
        </div>
      </header>
      <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] leading-4 tabular-nums text-app-muted">
        <span>
          {filesLabel(totals.files)} <span className="text-app-success">+{totals.additions}</span>{" "}
          <span className="text-app-danger">−{totals.deletions}</span>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {usd(totals.cost)}
          {totals.unpriced > 0 ? "*" : ""}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono">{BRANCH}</span>
      </p>
      {totals.unpriced > 0 && <p className="mt-0.5 text-[11px] leading-4 text-app-muted">* {partialNote(totals.unpriced)}</p>}
      <ul className="mt-2.5 flex flex-col gap-1.5 text-[12px]">
        <StoryLine icon={GitPullRequest}>
          Draft: pull request{" "}
          <span className="inline-flex items-center gap-1 font-medium text-app-info">
            Pull request #{PR_NUMBER}
            <ExternalLink className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
          </span>
        </StoryLine>
        <StoryLine icon={FileText}>
          <span className="font-medium text-app-info">Spec #{SPEC_ID} rewritten from what you built</span>
        </StoryLine>
        <StoryLine icon={CircleHelp}>{QUESTIONS.length} open questions answered</StoryLine>
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-hidden="true">
        <span className={chip}>
          <FileText className="h-3 w-3" />
          Open the spec
        </span>
        <span className={chip}>
          <GitPullRequest className="h-3 w-3" />
          View the pull request
          <ExternalLink className="h-2.5 w-2.5 opacity-60" />
        </span>
      </div>
    </section>
  );
}

function RunStrip({
  state,
  live,
  onTogglePanel,
  onFoldPanel,
  onPause,
  onResume,
  onHandOff,
  onNotYet,
  onLaunch,
  onToggleHow,
  onToggleCi,
  onViewChanges,
  onReview,
  onCreatePr,
}: {
  state: State;
  live: boolean;
  onTogglePanel: () => void;
  onFoldPanel: () => void;
  onPause: () => void;
  onResume: () => void;
  onHandOff: () => void;
  onNotYet: () => void;
  onLaunch: () => void;
  onToggleHow: () => void;
  onToggleCi: () => void;
  onViewChanges: () => void;
  onReview: () => void;
  onCreatePr: () => void;
}) {
  const panelId = useId();
  const { stage, exploreStep, paused, runStep, prCreated } = state;
  const totals = totalsAt(exploreStep);
  const working = stage === "exploring" && !paused && exploreStep < EXPLORE_TICKS;
  const inIntent = inIntentStage(stage);
  const expandable = stage !== "launching";
  const panelOpen = expandable && state.panelOpen;
  const label = inIntent ? "Intent" : RAIL;

  const headline =
    stage === "exploring"
      ? `${paused ? "Intent paused" : "Exploring"} · ${filesLabel(totals.files)}`
      : stage === "handoff"
        ? "Ready to turn into a PR"
        : stage === "launching"
          ? `Handing off to ${RAIL}…`
          : stage === "running"
            ? RUN_STEPS[Math.min(runStep, RUN_STEPS.length - 1)]
            : prCreated
              ? "Draft PR ready to publish"
              : "Ready for your review";

  const runState: RunState =
    stage === "handoff" || stage === "delivered"
      ? "review"
      : stage === "launching"
        ? "queued"
        : paused
          ? "paused"
          : working || stage === "running"
            ? "working"
            : "idle";
  const mark = inIntent ? (
    <IntentMark state={runState} live={live} />
  ) : (
    <span className="inline-flex shrink-0" aria-hidden="true">
      <StateGlyph state={runState} live={live} />
    </span>
  );

  // Folded, the strip keeps the waiting action one click away; it opens the card to confirm there.
  const primaryLabel = panelOpen ? null : stage === "handoff" ? "Launch" : stage === "delivered" ? (prCreated ? "Publish" : "Create PR") : null;

  const headlineEl = (
    <span key={headline} role="status" className="min-w-0 truncate text-[12px] font-medium text-app-fg motion-safe:animate-in fade-in duration-200">
      {headline}
    </span>
  );

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || !panelOpen) return;
    event.stopPropagation();
    // Esc is "Not yet" on the hand-off; on any other run it only folds the panel.
    if (stage === "handoff") onNotYet();
    else onFoldPanel();
  };

  return (
    <section aria-label="Live runs" onKeyDown={onKeyDown} className="relative col-start-1 row-start-2 mx-3 mb-2 sm:mx-4">
      {/* While the panel is open, the transcript behind it steps back (a click outside folds it). */}
      {panelOpen && (
        <div
          aria-hidden="true"
          onClick={onFoldPanel}
          className="absolute -inset-x-3 bottom-full z-10 h-[200vh] bg-app-bg/75 backdrop-blur-[2px] motion-safe:animate-in fade-in duration-200 sm:-inset-x-4"
        />
      )}
      {panelOpen && (
        <div
          id={panelId}
          role="region"
          aria-label={`${label} details`}
          className="absolute inset-x-0 bottom-full z-20 mb-2 max-h-[300px] overflow-y-auto overscroll-contain rounded-xl border border-app-line/15 bg-app-card p-3 text-[12px] shadow-lg [scrollbar-width:thin] motion-safe:animate-in fade-in slide-in-from-bottom-1 duration-200"
        >
          {stage === "handoff" ? (
            <HandOffPanel
              step={exploreStep}
              howOpen={state.howOpen}
              verifyInCi={state.verifyInCi}
              onToggleHow={onToggleHow}
              onToggleCi={onToggleCi}
              onNotYet={onNotYet}
              onLaunch={onLaunch}
            />
          ) : stage === "exploring" ? (
            <IntentPanel step={exploreStep} paused={paused} onViewChanges={onViewChanges} />
          ) : (
            <RunCard
              stage={stage}
              runStep={runStep}
                prCreated={prCreated}
              embedded
              onReview={onReview}
              onCreatePr={onCreatePr}
            />
          )}
        </div>
      )}

      <div
        className={cn(
          "flex min-h-10 flex-wrap items-center gap-x-1.5 gap-y-1 rounded-xl border bg-app-card px-1.5 py-1 shadow-sm motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300",
          // A run waiting for the person outlines the bar in its state's tone.
          stage === "delivered" ? "border-app-review/30" : "border-app-line/15",
        )}
      >
        {expandable ? (
          <button
            type="button"
            onClick={onTogglePanel}
            aria-expanded={panelOpen}
            aria-controls={panelOpen ? panelId : undefined}
            title={panelOpen ? "Hide details" : "Show details"}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-app-surface/70",
              FOCUS,
            )}
          >
            {mark}
            {headlineEl}
            {/* One disclosure cue: when the primary opens the card it carries the chevron. */}
            {!primaryLabel && (
              <ChevronUp
                className={cn("ml-auto h-3.5 w-3.5 shrink-0 text-app-muted transition-transform duration-200 motion-reduce:transition-none", panelOpen && "rotate-180")}
                aria-hidden="true"
              />
            )}
            <span className="sr-only">{panelOpen ? "Hide details" : "Show details"}</span>
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2 px-1.5 py-1">
            {mark}
            {headlineEl}
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2 w-8 rounded-full bg-app-fg/10 motion-safe:animate-pulse" />
              <span className="h-2 w-10 rounded-full bg-app-fg/10 motion-safe:animate-pulse" />
            </span>
          </div>
        )}

        {stage === "exploring" && (
          <div role="toolbar" aria-label="Intent actions" className="flex items-center gap-0.5">
            {paused ? (
              <StripButton label="Resume Intent" shortLabel="Resume" shortcut="P" icon={Play} primary onClick={onResume} />
            ) : (
              <StripButton label="Pause Intent" shortLabel="Pause" shortcut="P" icon={Pause} onClick={onPause} />
            )}
            <StripButton label="Hand off" shortcut="H" icon={Check} primary={!paused && totals.files > 0} onClick={onHandOff} />
          </div>
        )}
        {primaryLabel && (
          <button
            type="button"
            onClick={onTogglePanel}
            title="Opens the run's card so you can confirm there"
            className={cn(PRIMARY, FOCUS)}
          >
            {primaryLabel}
            <ChevronUp className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
          </button>
        )}

        {/* Narrow replicas give the headline the room (the name stays for assistive tech). */}
        <div className="sr-only shrink-0 items-center border-l border-app-line/10 pl-1.5 sm:not-sr-only sm:flex">
          <span className="max-w-[11rem] truncate px-1 text-[12px] text-app-muted">{label}</span>
        </div>
      </div>
    </section>
  );
}

// ─── Delegate: the spec draft ────────────────────────────────────────────────

/** The chip while the agent streams the draft in (desktop AgentSpecDraftPending). */
function SpecDraftPending({ live }: { live: boolean }) {
  return (
    <span
      role="status"
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border border-app-primary/25 bg-app-primary/10 px-2.5 py-1 text-[12px] text-app-primary",
        ENTER,
      )}
    >
      <LiveDot tone="info" live={live} small />
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      Updating draft…
    </span>
  );
}

/** The spec the agent wrote from the intent, to review and create (desktop AgentSpecDraftCard). */
function SpecDraftCard({ created, onCreate }: { created: boolean; onCreate: () => void }) {
  return (
    <section
      aria-label={created ? `Spec #${SPEC_ID} created` : "Spec draft"}
      className="overflow-hidden rounded-xl border border-app-primary/25 bg-app-card shadow-sm motion-safe:animate-in fade-in slide-in-from-bottom-4 duration-500"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-app-line/10 bg-app-primary/[0.06] px-3.5 py-2">
        <h3 key={created ? "created" : "draft"} className="m-0 flex items-center gap-1.5 text-[12px] font-semibold text-app-primary motion-safe:animate-in fade-in">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {created ? `Spec #${SPEC_ID} created` : "Spec draft"}
        </h3>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-app-line/15 px-2 py-0.5 text-[11px] font-medium text-app-muted">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-app-muted" />
          <span className="sr-only">Priority: </span>
          medium
        </span>
      </div>
      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className="min-w-0 break-words text-[14px] font-semibold leading-snug text-app-fg">{TITLE}</div>
        <div className="flex flex-wrap gap-1">
          {SPEC_LABELS.map((label) => (
            <span key={label} className="rounded-full border border-app-line/15 bg-app-surface/70 px-2 py-0.5 text-[11px] text-app-muted">
              {label}
            </span>
          ))}
        </div>
        <p className="text-[13px] leading-relaxed text-app-fg">{SPEC_DESCRIPTION}</p>
        <div>
          <div className="mb-1 text-[12px] text-app-muted">
            Acceptance criteria · <span className="tabular-nums">{CRITERIA.length}</span>
          </div>
          <ul aria-label="Acceptance criteria" className="flex flex-col gap-1">
            {CRITERIA.map((criterion) => (
              <li key={criterion} className="flex min-w-0 items-start gap-1.5 text-[12px] leading-5 text-app-fg">
                <Circle className="mt-[7px] h-1.5 w-1.5 shrink-0 fill-current text-app-muted" aria-hidden="true" />
                <span className="min-w-0 break-words">{criterion}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {!created && (
        <footer className="flex flex-col items-start gap-2 border-t border-app-line/10 px-3.5 py-2.5">
          <button type="button" onClick={onCreate} className={cn(PRIMARY, FOCUS, "self-end px-2")}>
            Create
          </button>
        </footer>
      )}
    </section>
  );
}

/** The follow-up of a created spec (desktop AgentSpecCreatedCard): send it to a rail, or not. */
function SpecCreatedCard({ onDecide }: { onDecide: (decision: "assigned" | "dismissed") => void }) {
  return (
    <div className={cn("ms-auto flex w-fit max-w-full flex-col gap-2 rounded-xl border border-app-primary/25 bg-app-card px-3 py-2 shadow-sm", ENTER)}>
      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
        <h3 className="m-0 flex min-w-0 items-center gap-2 text-[12px] font-semibold text-app-fg">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-app-primary/10 text-app-primary">
            <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 break-words">Assign spec #{SPEC_ID} to a rail?</span>
        </h3>
        <div className="flex flex-wrap justify-end gap-1.5">
          <button type="button" onClick={() => onDecide("assigned")} className={cn(PRIMARY, FOCUS, "px-2")}>
            Assign
          </button>
          <button type="button" onClick={() => onDecide("dismissed")} className={cn(QUIET, FOCUS)}>
            Discard
          </button>
        </div>
      </div>
    </div>
  );
}

/** Assign opens the rail launch card for the new spec (desktop AgentRailLaunchCard): adjust, then Play. */
function RailLaunchCard({
  decision,
  onDecide,
}: {
  decision: State["railLaunch"];
  onDecide: (decision: "launched" | "dismissed") => void;
}) {
  if (decision) {
    const launched = decision === "launched";
    return (
      <div
        className={cn(
          "flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-[12px]",
          launched ? "border-app-success/30 bg-app-success/[0.06] text-app-fg" : "border-app-line/10 bg-app-surface/40 text-app-muted",
          ENTER,
        )}
      >
        {launched ? (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-app-success" aria-hidden="true" />
        ) : (
          <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span className="min-w-0 flex-1 truncate">
          {launched ? `Launched → ${RAIL}` : "Proposal dismissed"} <span className="text-app-muted">#{SPEC_ID}</span>
        </span>
      </div>
    );
  }
  const field =
    "h-7 rounded-md border border-app-line/15 bg-app-surface/50 px-2 text-[12px] text-app-fg outline-none placeholder:text-app-muted focus:border-app-primary/50";
  return (
    <section
      aria-label="Rail launch"
      className={cn("overflow-hidden rounded-xl border border-app-primary/25 bg-app-card shadow-sm", ENTER)}
    >
      <div className="flex items-center gap-2 border-b border-app-line/10 bg-app-primary/[0.06] px-3.5 py-2">
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-app-primary">
          <Rocket className="h-3 w-3" aria-hidden="true" />
          Rail launch
        </span>
        <span className="min-w-0 flex-1 truncate text-[11px] text-app-muted">#{SPEC_ID}</span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-app-primary/30 px-2 py-0.5 text-[11px] font-medium text-app-primary">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-app-primary" />
          Ready
        </span>
      </div>
      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Selector icon={TrainFront} label="Rail" value={RAIL} />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            title={TITLE}
            className="inline-flex max-w-[220px] items-center gap-1 rounded-full border border-app-primary/35 bg-app-primary/10 py-0.5 pl-2 pr-1 text-[11px] font-medium text-app-primary"
          >
            <span className="truncate">
              #{SPEC_ID} {TITLE}
            </span>
            <span className="rounded-full p-0.5" aria-hidden="true">
              <X className="h-3 w-3" />
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <Selector icon={Workflow} label="Loop" value="Implement" />
          <Selector icon={Brain} label="Model" value="Claude Sonnet 5.5" />
          <Selector icon={Gauge} label="Reasoning effort" value="Medium" />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <label className="inline-flex items-center gap-1 text-app-muted">
            <GitPullRequest className="h-3.5 w-3.5 text-app-primary" aria-hidden="true" />
            <span className="sr-only">Target PR #</span>
            <input type="number" min={1} inputMode="numeric" placeholder="Target PR #" className={cn(field, "w-28")} />
          </label>
          <label className="inline-flex items-center gap-1 text-app-muted">
            <GitBranch className="h-3.5 w-3.5 text-app-primary" aria-hidden="true" />
            <span className="sr-only">Base branch</span>
            <input type="text" placeholder="Base branch" className={cn(field, "w-40 max-w-full")} />
          </label>
        </div>
        <p className="flex items-center gap-1 text-[11px] tabular-nums text-app-muted">
          <Clock3 className="h-3 w-3 shrink-0" aria-hidden="true" />
          Not enough history yet
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
          <span className="min-w-0 flex-1 basis-[10rem] text-[11px] text-app-muted">
            Adjust anything, then press Play to launch under your own authority.
          </span>
          <button
            type="button"
            onClick={() => onDecide("dismissed")}
            className={cn("inline-flex h-7 items-center rounded-md px-2 text-[12px] text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            Dismiss
          </button>
          <button type="button" onClick={() => onDecide("launched")} className={cn(PRIMARY, FOCUS)}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Play
          </button>
        </div>
      </div>
    </section>
  );
}

// ─── Surfaces over the mission ───────────────────────────────────────────────

/** Moves focus into a surface when it opens and closes it on Esc. */
function useSurface(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    onClose();
  };
  return { ref, onKeyDown };
}

/** "Intent changes": the files changed on the Intent branch (desktop IntentChangesDialog). */
function ChangesDialog({ step, onClose }: { step: number; onClose: () => void }) {
  const titleId = useId();
  const descId = useId();
  const surface = useSurface(onClose);
  const totals = totalsAt(step);
  const files = visibleFiles(step);
  const more = Math.max(0, totals.files - files.length);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-app-bg/75 backdrop-blur-[2px] motion-safe:animate-in fade-in duration-200" />
      <div
        ref={surface.ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        onKeyDown={surface.onKeyDown}
        className="relative flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-xl border border-app-line/15 bg-app-card shadow-lg outline-none motion-safe:animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex items-start gap-2 border-b border-app-line/10 px-4 py-3">
          <div className="min-w-0 flex-1">
            <h3 id={titleId} className="text-[14px] font-semibold text-app-fg">
              Intent changes
            </h3>
            <p id={descId} className="mt-0.5 break-words text-[12px] text-app-muted">
              Branch {BRANCH} compared with where it started
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[12px] text-app-muted" aria-hidden="true">
            <RefreshCw className="h-3 w-3" />
            Refresh
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={cn("shrink-0 rounded-md p-1 text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-4 py-3 [scrollbar-width:thin]">
          <p className="text-[12px] tabular-nums text-app-muted">
            {filesLabel(totals.files)}
            {" · "}
            <span className="text-app-success">+{totals.additions}</span> <span className="text-app-danger">−{totals.deletions}</span>
          </p>
          {files.length === 0 ? (
            <p className="rounded-lg border border-dashed border-app-line/15 px-3 py-6 text-center text-[12px] text-app-muted">No changes yet.</p>
          ) : (
            <ul aria-label="Intent changes" className="divide-y divide-app-line/10 rounded-lg border border-app-line/10">
              {files.map((file) => {
                const added = file.kind === "added";
                const Icon = added ? FilePlus2 : FilePen;
                return (
                  <li key={file.path} className="flex items-center gap-2 px-3 py-1.5 text-[12px]">
                    <Icon className={cn("h-3.5 w-3.5 shrink-0", added ? "text-app-success" : "text-app-muted")} aria-hidden="true" />
                    <span className="sr-only">{added ? "Added" : "Modified"}</span>
                    <span className="min-w-0 flex-1 truncate font-mono text-app-fg" title={file.path}>
                      {file.path}
                    </span>
                    <span className="shrink-0 tabular-nums text-app-success">+{file.additions}</span>
                    <span className="shrink-0 tabular-nums text-app-danger">−{file.deletions}</span>
                  </li>
                );
              })}
              {more > 0 && <li className="px-3 py-1.5 text-[12px] text-app-muted">+{more} more</li>}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/** A collapsible section of the review packet. */
function PacketSection({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <div className="rounded-lg border border-app-line/15 bg-app-surface/40">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className={cn("flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left", FOCUS)}>
        <Chevron className="h-4 w-4 shrink-0 text-app-muted" aria-hidden="true" />
        <span className="flex-1 text-[13px] font-medium text-app-fg">{title}</span>
      </button>
      {open && <div className="border-t border-app-line/15 px-4 py-3">{children}</div>}
    </div>
  );
}

function ProofTier({
  icon: Icon,
  tone,
  title,
  caveat,
  rows,
}: {
  icon: ComponentType<{ className?: string }>;
  tone: string;
  title: string;
  caveat: string;
  rows: readonly string[];
}) {
  return (
    <div className={cn("rounded-md border px-3 py-2", tone)}>
      <h4 className="mb-1 flex items-center gap-1.5 text-[12px]">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {title}
      </h4>
      <p className="mb-2 text-[12px]">{caveat}</p>
      <ul className="flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row} className="text-[12px] text-app-fg">
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The plain-language review of the delivery (desktop ReviewPacketPage): what was asked, what was done, how it was checked. */
function ReviewPacket({ onClose, onAccept }: { onClose: () => void; onAccept: () => void }) {
  const titleId = useId();
  const surface = useSurface(onClose);
  const totals = totalsAt(EXPLORE_TICKS);
  const testFiles = FILES.filter((file) => file.path.startsWith("tests/")).length;
  const outline =
    "inline-flex items-center gap-1.5 rounded-md border border-app-line/20 px-3 py-1.5 text-[13px] text-app-fg";
  return (
    <div
      ref={surface.ref}
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={surface.onKeyDown}
      className="absolute inset-0 z-40 overflow-y-auto bg-app-bg outline-none [scrollbar-width:thin] motion-safe:animate-in fade-in duration-200"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className={cn("inline-flex w-fit items-center gap-1.5 rounded-md text-[12px] text-app-muted transition-colors hover:text-app-fg", FOCUS)}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to the board
        </button>
        <div className="rounded-lg border border-app-line/15 bg-app-surface/40 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={titleId} className="text-[17px] font-semibold leading-snug text-app-fg">
              Your change is ready for review
            </h3>
            <span
              title="The AI reviewer's own score for its work — not an independent check."
              className="inline-flex h-5 items-center rounded-full border border-app-info/30 px-2 text-[11px] font-medium text-app-info"
            >
              AI reviewer confidence 92/100
            </span>
          </div>
          <p className="mt-1 text-[12px] tabular-nums text-app-muted">This build cost {usd(1.84)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={onAccept} className={cn("inline-flex h-8 items-center gap-1.5 rounded-md bg-app-primary px-3 text-[13px] font-medium text-app-bg transition-colors hover:bg-app-primary/90", FOCUS)}>
              <Check className="h-4 w-4" aria-hidden="true" />
              Accept and open a pull request
            </button>
            <button type="button" aria-disabled="true" title={`Ask for changes (${UNAVAILABLE.toLowerCase()})`} className={cn(outline, FOCUS, "cursor-not-allowed")}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Ask for changes
            </button>
            <button type="button" aria-disabled="true" title={`Throw this away (${UNAVAILABLE.toLowerCase()})`} className={cn(outline, FOCUS, "cursor-not-allowed")}>
              <Ban className="h-4 w-4" aria-hidden="true" />
              Throw this away
            </button>
          </div>
        </div>

        <div role="tablist" aria-label="Review views" className="flex gap-1 border-b border-app-line/15">
          <span role="tab" aria-selected="true" className="-mb-px border-b-2 border-app-primary px-3 py-2 text-[12px] text-app-fg">
            Overview
          </span>
          <span role="tab" aria-selected="false" aria-disabled="true" className="-mb-px border-b-2 border-transparent px-3 py-2 text-[12px] text-app-muted">
            Changes
          </span>
        </div>

        <PacketSection title="What you asked for" defaultOpen>
          <p className="text-[13px]">
            <span className="text-app-primary">
              #{SPEC_ID} {TITLE}
            </span>
          </p>
          <p className="mt-1 text-[13px] leading-snug text-app-muted">{PROBLEM}</p>
        </PacketSection>
        <PacketSection title="What was done" defaultOpen>
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="font-medium text-app-fg">#{SPEC_ID}</span>
            <span className="text-app-fg">{TITLE}</span>
            <span className="inline-flex h-5 items-center rounded-full border border-app-success/30 px-2 text-[11px] font-medium text-app-success">Implemented</span>
          </div>
          <p className="mt-1 text-[12px] tabular-nums text-app-muted">
            {totals.files} files changed · +{totals.additions} / −{totals.deletions} lines · {testFiles} test files touched
          </p>
        </PacketSection>
        <PacketSection title="How it was checked" defaultOpen>
          <div className="flex flex-col gap-4">
            <ProofTier
              icon={ShieldCheck}
              tone="border-app-success/30 bg-app-success/5 text-app-success"
              title="Measured by Specrails"
              caveat="Facts taken from the actual changes."
              rows={[
                `${totals.files} files changed (+${totals.additions} / −${totals.deletions} lines)`,
                `${testFiles} test files were changed`,
              ]}
            />
            <ProofTier
              icon={Sparkles}
              tone="border-app-highlight/30 bg-app-highlight/5 text-app-highlight"
              title="Reported by the AI"
              caveat="The AI's own words. Specrails did not run these checks itself."
              rows={["The AI reported its checks passed (24)"]}
            />
            <ProofTier
              icon={FileDiff}
              tone="border-app-info/30 bg-app-info/5 text-app-info"
              title="AI reviewer's self-assessment"
              caveat="The AI grading its own work — useful, but not an independent review."
              rows={["Overall score 92/100"]}
            />
          </div>
        </PacketSection>
      </div>
    </div>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

export default function IntentDemo() {
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const composerId = useId();
  const [wide, setWide] = useState(false);
  const { stage, items, exploreStep, paused, runStep, pending, replies, codeOpen } = state;

  // The code pane sits beside the conversation only when both keep a usable
  // width (as the desktop split keeps room for the thread); otherwise it
  // covers the conversation, leaving the run strip and composer in view.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWide(entry.contentRect.width >= SPLIT_MIN_WIDTH);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const split = codeOpen && wide;

  // Timed stages advance by themselves (in autoplay and in manual play alike).
  useEffect(() => {
    const step = timedStep(stage, exploreStep, paused);
    if (!step) return;
    const [delay, next] = step;
    const id = window.setTimeout(() => dispatch(next), delay);
    return () => window.clearTimeout(id);
  }, [stage, exploreStep, paused, runStep, dispatch]);

  // Comments typed in the composer get a short "Thinking…" and a reply.
  useEffect(() => {
    if (pending === 0) return;
    const id = window.setTimeout(() => dispatch({ type: "reply" }), REPLY_MS);
    return () => window.clearTimeout(id);
  }, [pending, replies, dispatch]);

  // Keep the newest content in view, inside the chat only (never the page).
  // Follows any content change (new messages, panels growing, typed text), so
  // nothing that appears below the fold stays hidden.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof MutationObserver === "undefined") return;
    let timer = 0;
    const follow = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (el.scrollHeight <= el.clientHeight) return;
        if (typeof el.scrollTo === "function") el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion ? "auto" : "smooth" });
        else el.scrollTop = el.scrollHeight;
      }, 60);
    };
    const observer = new MutationObserver(follow);
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [reducedMotion]);

  const thinking = stage === "thinking" || stage === "settling" || pending > 0;
  const started = sessionStarted(state);
  const inIntent = inIntentStage(stage);
  const working = stage === "exploring" && !paused && exploreStep < EXPLORE_TICKS;
  const unstarted = stage === "idle" && items.length === 0;
  const canSend = state.draft.trim().length > 0;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    act({ type: "submit" });
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Interactive demo: the agent agrees an intent with you, then you explore it in an Intent session or delegate it to a spec"
    >
      <AppWindow mission="Google sign-in">
        <div className="relative flex h-[540px] flex-col md:h-[560px]">
          <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-app-line/10 px-4 text-[13px]">
            <span className="hidden max-w-[42%] shrink-0 truncate text-[12px] text-app-muted sm:inline">{PROJECT}</span>
            <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-app-muted sm:inline" aria-hidden="true" />
            <span className="min-w-0 truncate font-medium text-app-fg">{TITLE}</span>
            {inIntent && (
              <span
                title="Intent mode: the agent writes on the Intent branch, not on your main branch"
                className="inline-flex h-5 shrink-0 select-none items-center gap-1.5 rounded-md border border-app-intent/40 px-1.5 text-[11px] font-medium text-app-fg motion-safe:animate-in fade-in zoom-in-95"
              >
                <Waves className="h-3 w-3 shrink-0 text-app-intent" aria-hidden="true" />
                In Intent
              </span>
            )}
            <span className="ml-auto flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => act(codeOpen ? { type: "closeCode" } : { type: "openCode" })}
                aria-pressed={codeOpen}
                aria-label="Files"
                title="Files"
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] transition-colors",
                  FOCUS,
                  codeOpen ? "bg-app-surface text-app-fg" : "text-app-muted hover:bg-app-surface/60 hover:text-app-fg",
                )}
              >
                <FileCode2 className={cn("h-4 w-4", codeOpen && "text-app-primary")} aria-hidden="true" />
                <span className="hidden sm:inline">Files</span>
              </button>
              <MoreVertical className="h-4 w-4 text-app-muted" aria-hidden="true" />
            </span>
          </div>

          <div
            ref={bodyRef}
            className={cn(
              "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto_auto] overflow-hidden",
              split ? "grid-cols-[minmax(0,1fr)_44%]" : "grid-cols-1",
            )}
          >
            <div
              ref={scrollRef}
              role="log"
              aria-label="Mission conversation"
              className="relative col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto px-3 py-4 [scrollbar-width:thin] sm:px-4 [&>*]:shrink-0"
            >
              {unstarted && (
                <div className="m-auto flex max-w-sm flex-col items-center gap-3 py-6 text-center">
                  <RailMarkMini />
                  <h3 className="text-balance text-[17px] font-semibold leading-snug text-app-fg">
                    What should ship next in {PROJECT}?
                  </h3>
                  <button
                    type="button"
                    onClick={() => act({ type: "submit", text: FIRST_MESSAGE })}
                    className={cn(
                      "inline-flex items-start gap-2 rounded-xl border border-app-line/15 bg-app-card px-3 py-2 text-left text-[12.5px] text-app-fg transition-colors hover:border-app-primary/50 hover:bg-app-primary/[0.06]",
                      FOCUS,
                    )}
                  >
                    <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-intent" aria-hidden="true" />
                    <span>
                      <span className="sr-only">Try: </span>
                      {FIRST_MESSAGE}
                    </span>
                  </button>
                  <p className="text-[12px] text-app-muted" aria-hidden="true">
                    ⇧⇥ changes what the agent may do · ↑ recalls your last prompt
                  </p>
                </div>
              )}

              {items.map((item) => {
                switch (item.kind) {
                  case "user":
                    return <UserBubble key={item.id} text={item.text} />;
                  case "agent":
                    return (
                      <AgentTurn key={item.id} intent={item.intent}>
                        {item.text}
                      </AgentTurn>
                    );
                  case "explored":
                    return (
                      <AgentTurn key={item.id} intent>
                        {EXPLORED_LEAD}{" "}
                        <code className="rounded bg-app-surface px-1 py-px font-mono text-[12px] text-app-fg">{EXPLORED_TESTS}</code>
                        {EXPLORED_TAIL}
                      </AgentTurn>
                    );
                  case "card":
                    return (
                      <IntentCard
                        key={item.id}
                        state={state}
                        settled={item.settled}
                        sentAnswers={item.answers}
                        onChoose={(reading) => act({ type: "choose", reading })}
                        onAnswer={(answers) => act({ type: "answer", answers })}
                        onExplore={() => act({ type: "explore" })}
                        onCancelEntry={() => act({ type: "cancelEntry" })}
                        onStart={() => act({ type: "startExploring" })}
                        onDelegate={() => act({ type: "delegate" })}
                      />
                    );
                  case "boundary":
                    return <BoundaryLine key={item.id} event={item.event} />;
                  case "run":
                    return (
                      <RunHistoryLine
                        key={item.id}
                        state={state}
                        onShowRun={() => act({ type: "togglePanel" })}
                        onToggle={() => act({ type: "toggleRunLine" })}
                        onReview={() => act({ type: "openReview" })}
                        onCreatePr={() => act({ type: "createPr" })}
                      />
                    );
                  case "delivered":
                    return <DeliveredCard key={item.id} />;
                  case "specDraft":
                    return <SpecDraftCard key={item.id} created={stage === "created"} onCreate={() => act({ type: "createSpec" })} />;
                  case "specCreated":
                    return state.followUp === "assigned" ? (
                      <RailLaunchCard
                        key={item.id}
                        decision={state.railLaunch}
                        onDecide={(decision) => act({ type: "railLaunch", decision })}
                      />
                    ) : state.followUp === null ? (
                      <SpecCreatedCard key={item.id} onDecide={(decision) => act({ type: "followUp", decision })} />
                    ) : null;
                }
              })}

              {stage === "writing" && <SpecDraftPending live={!reducedMotion} />}
              {(thinking || working) && (
                <ActivityChip
                  label={thinking ? "Thinking…" : ACTIVITY[Math.min(exploreStep, ACTIVITY.length - 1)]}
                  live={!reducedMotion}
                />
              )}
            </div>

            {codeOpen && (
              <CodePane
                step={exploreStep}
                started={started}
                selected={state.selectedFile}
                split={split}
                onSelect={(path) => act({ type: "selectFile", path })}
                onClose={() => act({ type: "closeCode" })}
              />
            )}

            {started && (
              <RunStrip
                state={state}
                live={!reducedMotion}
                onTogglePanel={() => act({ type: "togglePanel" })}
                onFoldPanel={() => act({ type: "foldPanel" })}
                onPause={() => act({ type: "pause" })}
                onResume={() => act({ type: "resume" })}
                onHandOff={() => act({ type: "handOff" })}
                onNotYet={() => act({ type: "notYet" })}
                onLaunch={() => act({ type: "launch" })}
                onToggleHow={() => act({ type: "toggleHow" })}
                onToggleCi={() => act({ type: "toggleCi" })}
                onViewChanges={() => act({ type: "viewChanges" })}
                onReview={() => act({ type: "openReview" })}
                onCreatePr={() => act({ type: "createPr" })}
              />
            )}

            <form onSubmit={submit} className="col-start-1 row-start-3 min-w-0 shrink-0 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
              <MissionComposer
                tier="edit"
                project={unstarted ? PROJECT : null}
                contextUsage={unstarted ? undefined : Math.min(0.9, 0.06 + items.length * 0.02 + exploreStep * 0.04)}
                streaming={thinking || working || stage === "writing"}
                canSend={canSend}
                onSend={() => act({ type: "submit" })}
                // The Intent bar shows its own branch: the git strip steps aside.
                branch={inIntent ? undefined : BASE_BRANCH}
                tools={
                  inIntent ? (
                    <span
                      title="Intent mode: the agent writes on the Intent branch, not on your main branch"
                      className="inline-flex h-8 shrink-0 select-none items-center gap-1.5 rounded-md border border-app-intent/40 px-2 text-[12px] font-medium text-app-fg motion-safe:animate-in fade-in zoom-in-95"
                    >
                      <Waves className="h-3.5 w-3.5 shrink-0 text-app-intent" aria-hidden="true" />
                      {/* Narrow replicas keep the mark; the name stays for assistive tech. */}
                      <span className="sr-only sm:not-sr-only">Intent</span>
                    </span>
                  ) : undefined
                }
              >
                <label htmlFor={composerId} className="sr-only">
                  Message to the agent
                </label>
                <input
                  id={composerId}
                  value={state.draft}
                  onChange={(event) => act({ type: "draft", text: event.target.value })}
                  placeholder={
                    inIntent ? "Tell the agent what to build on this branch…" : unstarted ? "What's the mission?" : "Reply, or @ to reference…"
                  }
                  autoComplete="off"
                  className="h-10 w-full bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted"
                />
              </MissionComposer>
            </form>
          </div>

          {state.overlay === "changes" && <ChangesDialog step={exploreStep} onClose={() => act({ type: "closeOverlay" })} />}
          {state.overlay === "review" && (
            <ReviewPacket onClose={() => act({ type: "closeOverlay" })} onAccept={() => act({ type: "createPr" })} />
          )}
        </div>
      </AppWindow>
    </div>
  );
}
