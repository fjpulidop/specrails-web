import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  SquareSplitHorizontal,
  Activity,
  AlertTriangle,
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
  CircleDollarSign,
  CircleHelp,
  CircleSlash,
  Clock3,
  Compass,
  Copy,
  CornerDownLeft,
  ExternalLink,
  Eye,
  File as FileIcon,
  FileDiff,
  FilePen,
  FilePlus2,
  FileText,
  Files,
  Gauge,
  GitBranch,
  GitMerge,
  GitPullRequest,
  History,
  Info,
  LogIn,
  LogOut,
  Maximize2,
  MessageCircleQuestion,
  MessageSquare,
  MoreHorizontal,
  MoreVertical,
  Pause,
  PauseCircle,
  Play,
  RefreshCw,
  Rocket,
  ScrollText,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrainFront,
  Trash2,
  Waves,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppWindow, LiveDot, RailMark, RailTrack } from "@/components/demos/AppFrame";
import { MissionComposer } from "@/components/demos/MissionComposer";
import { en as chromeEn, loaders as chromeLoaders } from "@/components/demos/i18n/chrome";
import { en, loaders, type IntentText } from "@/components/demos/i18n/intent";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { WORLD_PROJECT, WORLD_SPECS, useDemoWorld, worldSpec, type DemoWorldApi, type WorldRun, type WorldRunState } from "@/components/demos/world";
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
 * Labels are the desktop app's own locale strings, in the site's language
 * (`i18n/intent`). Every scripted step is a click away; the composer is a real
 * input.
 *
 * This is where spec #142 of the shared world is born: the scene reports its
 * run as it launches, settles and becomes a PR, and a visitor coming back to
 * the tab finds the mission as that run left it.
 */

// ─── Sample data ──────────────────────────────────────────────────────────────

const SPEC_ID = 142;
/** The spec this mission gives birth to, as every other scene knows it. */
const SPEC = worldSpec(SPEC_ID);
const PROJECT = WORLD_PROJECT;
/** The Intent session's own branch; the delivery travels on the spec's branch. */
const BRANCH = "intent/google-sign-in";
const DELIVERY_BRANCH = SPEC?.branch ?? "feat/142-google-sign-in";
const PR_NUMBER = SPEC?.pr ?? 214;
const BASE_BRANCH = "main";
const DEFAULT_RAIL = 1;
const PROVIDER = "Claude";
const MODEL = "Claude Sonnet 5.5";
/** A product noun: the app keeps it in every language. */
const INTENT = "Intent";
/** Tool output, as the test runner prints it. */
const TESTS_PASSED = "24 passed";
const SPEC_LABELS = ["auth", "theme"] as const;

// ─── Copy (the active language's table) ──────────────────────────────────────

const TextContext = createContext<IntentText>(en);
const useText = () => useContext(TextContext);

type Reading = "understood" | "alternative";

const readingText = (t: IntentText, reading: Reading) =>
  reading === "understood" ? t.readingUnderstoodText : t.readingAlternativeText;

const signals = (t: IntentText) => [t.signal1, t.signal2, t.signal3];

/** Open questions of the intent; the agreed card shows them answered. */
const questions = (t: IntentText) => [
  { question: t.question1, answer: t.answer1 },
  { question: t.question2, answer: t.answer2 },
];
const QUESTION_COUNT = 2;

const criteria = (t: IntentText) => [t.criterion1, t.criterion2, t.criterion3, t.criterion4];

/** The agent's answers to comments typed in the composer, in turn. */
const agentReplies = (t: IntentText) => [t.reply1, t.reply2, t.reply3];
const REPLY_COUNT = 3;

const railLabel = (t: IntentText, rail: number) => fmt(t.railN, { index: rail });
const unavailable = (t: IntentText, action: string) => fmt(t.unavailable, { action });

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

/** Ticks of the Intent session: the agent edits on all but the last, where it runs the tests. */
const EXPLORE_TICKS = 8;

/**
 * The tool the agent is on at a tick: the one activity chip of the
 * conversation mutates through these (desktop AgentActivityChip).
 */
const activityAt = (t: IntentText, step: number) => (step >= EXPLORE_TICKS - 1 ? t.activityTerminal : t.activityEditing);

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
const runSteps = (t: IntentText) => [t.runStep1, t.runStep2, t.runStep3, t.runStep4, t.runStep5];
const RUN_STEP_COUNT = 5;
const runStepAt = (t: IntentText, step: number) => runSteps(t)[Math.min(step, RUN_STEP_COUNT - 1)];

/** Elapsed time and billed cost of the hand-off run after each step (the strip's meta). */
const RUN_VITALS: ReadonlyArray<{ seconds: number; cost: number }> = [
  { seconds: 9, cost: 0.08 },
  { seconds: 52, cost: 0.47 },
  { seconds: 118, cost: 0.96 },
  { seconds: 171, cost: 1.42 },
  { seconds: 214, cost: 1.73 },
  { seconds: 236, cost: 1.84 },
];
/** Desktop formatRunElapsed: "52s", "3m56s". */
const runElapsed = (seconds: number) => (seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m${String(seconds % 60).padStart(2, "0")}s`);

const filesLabel = (t: IntentText, n: number) => fmt(n === 1 ? t.filesOne : t.filesOther, { count: n });
const usd = (n: number) => `$${n.toFixed(2)}`;

// ─── State machine ────────────────────────────────────────────────────────────

/** "Question — answer" pairs, in the card's order, as one reply. */
function composeAnswers(t: IntentText, answers: readonly string[]): string {
  return questions(t)
    .map(({ question }, i) => [question, (answers[i] ?? "").trim()] as const)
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

/** What the person "said" with one click: sample turns, shown in the active language. */
type Say = "first" | Reading | "delegate";

type Item =
  /** Typed by the visitor: theirs, verbatim. */
  | { kind: "user"; id: number; text: string }
  | { kind: "said"; id: number; say: Say }
  /** The open questions answered on the card, sent together as one reply. */
  | { kind: "answers"; id: number; answers: readonly string[] }
  /** The agent's opening turn, or its n-th answer to a typed comment. */
  | { kind: "agent"; id: number; reply: "intro" | number; intent: boolean }
  | { kind: "explored"; id: number }
  /** `settled`: the agreed intent the agent re-emits; `answers` are the person's own, when sent from the card. */
  | { kind: "card"; id: number; settled: boolean; answers: readonly string[] | null }
  | { kind: "boundary"; id: number; event: BoundaryEvent }
  | { kind: "run"; id: number }
  | { kind: "delivered"; id: number }
  | { kind: "specDraft"; id: number }
  | { kind: "specCreated"; id: number };

/** An item before it gets its place in the history. */
type NewItem<I = Item> = I extends unknown ? Omit<I, "id"> : never;

/** A run that is not moving: paused at the provider's usage limit, or stopped by the person. */
type RunHold = "held" | "stopped";

interface State {
  stage: Stage;
  items: Item[];
  draft: string;
  /** Progress of the scripted first message (0…TYPE_STEPS); 0 once the visitor types. */
  typed: number;
  /** The rail (1-based) that takes the work. */
  rail: number;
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
  published: boolean;
  merged: boolean;
  /** The rail's run is not moving (it was paused or stopped elsewhere). */
  runHold: RunHold | null;
  /** Delegate path: where the launched spec's run stands, once it is past running. */
  delegateRun: WorldRunState | null;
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
  | { type: "type"; step: number }
  | { type: "draft"; text: string }
  /** `first`: the sample first message; no text: whatever the composer holds. */
  | { type: "submit"; text?: string; first?: boolean }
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
  | { type: "publish" }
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
  typed: 0,
  rail: DEFAULT_RAIL,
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
  published: false,
  merged: false,
  runHold: null,
  delegateRun: null,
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
      return { ...state, typed: action.step };
    case "draft":
      return { ...state, draft: action.text, typed: 0 };
    case "submit": {
      // The scripted message goes as the sample turn, so it follows the language.
      const first = state.stage === "idle" && (action.first || (action.text === undefined && state.typed > 0));
      const text = (action.text ?? state.draft).trim();
      if (!first && !text) return state;
      const cleared = { ...state, draft: "", typed: 0 };
      const next = first
        ? withItem(cleared, (id) => ({ kind: "said", id, say: "first" }))
        : withItem(cleared, (id) => ({ kind: "user", id, text }));
      if (state.stage === "idle") return { ...next, stage: "thinking" };
      return { ...next, pending: state.pending + 1 };
    }
    case "intro":
      if (state.stage !== "thinking") return state;
      return { ...withItem(state, (id) => ({ kind: "agent", id, reply: "intro", intent: false })), stage: "intro" };
    case "card":
      if (state.stage !== "intro") return state;
      return { ...withItem(state, (id) => ({ kind: "card", id, settled: false, answers: null })), stage: "card" };
    case "choose":
      if (state.stage !== "card") return state;
      // A reading is a one-click reply: the same send() the composer uses.
      return {
        ...withItem(state, (id) => ({ kind: "said", id, say: action.reading })),
        reading: action.reading,
        answers: null,
        stage: "settling",
      };
    case "answer": {
      if (state.stage !== "card") return state;
      if (!action.answers.some((answer) => answer.trim())) return state;
      // The answers go together as ONE reply (one agent turn).
      return {
        ...withItem(state, (id) => ({ kind: "answers", id, answers: action.answers })),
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
      if (state.stage !== "running" || state.runHold) return state;
      const runStep = state.runStep + 1;
      return runStep >= RUN_STEP_COUNT ? { ...state, runStep: RUN_STEP_COUNT, stage: "delivered" } : { ...state, runStep };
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
    case "publish":
      if (state.stage !== "delivered" || !state.prCreated || state.published) return state;
      return { ...state, published: true };
    case "delegate":
      if (state.stage !== "agreed") return state;
      // Delegate is a reply: the same send() the composer uses.
      return { ...withItem(state, (id) => ({ kind: "said", id, say: "delegate" })), stage: "writing" };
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
          reply: state.replies % REPLY_COUNT,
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

/**
 * The first message types itself in this many steps, whatever its length in
 * the active language (in English: one character a step).
 */
const TYPE_STEPS = 59;

const typedText = (message: string, step: number) =>
  message.slice(0, Math.round((message.length * Math.min(step, TYPE_STEPS)) / TYPE_STEPS));

const SCRIPT: DemoStep<Action>[] = [
  ...Array.from(
    { length: TYPE_STEPS },
    (_, i): DemoStep<Action> => ({
      at: Math.round(TYPE_START + ((TYPE_END - TYPE_START) * (i + 1)) / TYPE_STEPS),
      action: { type: "type", step: i + 1 },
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

/** A mission that opens where the visitor left it has nothing to replay. */
const NO_SCRIPT: DemoStep<Action>[] = [];

// ─── The shared world ─────────────────────────────────────────────────────────

type Path = "explore" | "delegate";

/**
 * Which way the visitor took spec #142 to its rail, per world (keyed by the
 * world's own `reportRun`), so the mission reopens with the conversation they had.
 */
const PATHS = new WeakMap<DemoWorldApi["reportRun"], Path>();

/** Where the mission's run stands, as the world tells it; null while the spec has no run. */
function worldStateOf(state: State): WorldRunState | null {
  if (state.stage === "running") return state.runHold ?? "running";
  if (state.stage === "delivered") return state.merged ? "merged" : state.published ? "ready" : state.prCreated ? "draft" : "review";
  if (state.stage === "created" && state.railLaunch === "launched") return state.delegateRun ?? "running";
  return null;
}

/**
 * The mission as it stands when spec #142 already has a run in the world (the
 * visitor came back to this scene): the conversation is in the history and the
 * run strip, its card and the closing card show the run's state.
 */
function hydrate(run: WorldRun | undefined, path: Path): State {
  if (!run) return INITIAL;
  let state: State = { ...INITIAL, rail: run.rail, reading: "understood" };
  const push = (item: NewItem) => {
    state = withItem(state, (id) => ({ ...item, id }) as Item);
  };
  push({ kind: "said", say: "first" });
  push({ kind: "agent", reply: "intro", intent: false });
  push({ kind: "card", settled: false, answers: null });
  push({ kind: "said", say: "understood" });
  push({ kind: "card", settled: true, answers: null });

  if (path === "delegate") {
    push({ kind: "said", say: "delegate" });
    push({ kind: "specDraft" });
    push({ kind: "specCreated" });
    return {
      ...state,
      stage: "created",
      followUp: "assigned",
      railLaunch: "launched",
      delegateRun: run.state === "running" ? null : run.state,
    };
  }

  push({ kind: "boundary", event: "entered" });
  push({ kind: "explored" });
  push({ kind: "boundary", event: "left" });
  push({ kind: "run" });
  state = { ...state, exploreStep: EXPLORE_TICKS };
  if (run.state === "running" || run.state === "held" || run.state === "stopped") {
    return { ...state, stage: "running", runHold: run.state === "running" ? null : run.state };
  }
  const prCreated = run.state !== "review";
  if (prCreated) push({ kind: "delivered" });
  return {
    ...state,
    stage: "delivered",
    runStep: RUN_STEP_COUNT,
    prCreated,
    published: run.state === "ready" || run.state === "merged",
    merged: run.state === "merged",
  };
}

/** The follow-up a timed stage resolves to, and after how long. */
function timedStep(stage: Stage, exploreStep: number, paused: boolean, held: boolean): [number, Action] | null {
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
      return held ? null : [RUN_STEP_MS, { type: "runTick" }];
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
/** Desktop `Button size="sm"` (default variant): the filled action of a card that is not a run's primary. */
const BUTTON_SM =
  "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-app-primary px-2 text-[12px] font-medium text-app-bg transition-colors hover:bg-app-primary/90";
/** Neutral chip of a run card (loop, spec count, base branch). */
const CHIP =
  "inline-flex min-w-0 items-center gap-1 rounded-full border border-app-line/[0.06] bg-app-surface/60 px-2 py-0.5 text-[11px] text-app-muted";
/** The run strip's bar and panel shadows (desktop AgentRunStrip). */
const STRIP_BAR_SHADOW = "shadow-[0_6px_18px_-12px_rgb(0_0_0/0.45)]";
const STRIP_PANEL_SHADOW = "shadow-[0_-12px_32px_-10px_rgb(0_0_0/0.55),0_14px_36px_-14px_rgb(0_0_0/0.5)]";

/** The one activity chip of a live turn: "Thinking…" until a tool fires, then the tool (desktop AgentActivityChip). */
function ActivityChip({ label, live }: { label: string; live: boolean }) {
  return (
    <div
      role="status"
      className={cn(
        "inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-app-line/5 bg-app-surface/60 px-3 py-1 text-[12px] font-medium text-app-fg",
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
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm border border-app-line/5 bg-app-fg/[0.06] px-3.5 py-2 text-[14px] leading-5 text-app-fg">
        {text}
      </p>
    </div>
  );
}

/** The discreet mark under an agent turn produced while the mission was in Intent. */
function TurnMark() {
  const t = useText();
  return (
    <span className="mt-1 inline-flex select-none items-center gap-1 text-[11px] leading-none text-app-muted" title={t.intentModeTitle}>
      <Waves className="h-3 w-3 shrink-0 text-app-intent" aria-hidden="true" />
      {INTENT}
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
  const base = "flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-left text-[12px] font-medium leading-4";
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
  const t = useText();
  switch (event) {
    case "entered":
      return (
        <EventLine icon={LogIn} tone="intent" detail={<span className="font-mono">{BRANCH}</span>}>
          {t.boundaryEntered}
        </EventLine>
      );
    case "left":
      return (
        <EventLine icon={LogOut} tone="intent" detail={t.boundaryLeftDetail}>
          {t.boundaryLeft}
        </EventLine>
      );
    case "paused":
      return (
        <EventLine icon={Pause} tone="intent" detail={t.boundaryPausedDetail}>
          {t.boundaryPaused}
        </EventLine>
      );
    case "resumed":
      return (
        <EventLine icon={Play} tone="intent" detail={t.boundaryResumedDetail}>
          {t.boundaryResumed}
        </EventLine>
      );
  }
}

function Section({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <div className="text-[12px] font-medium text-app-muted">{label}</div>
      {children}
    </div>
  );
}

const CHOICE =
  "group/choice flex min-w-0 flex-col gap-1.5 rounded-lg border border-app-line/5 bg-app-surface/50 p-2.5 text-left transition-colors";
const CHOICE_HINT =
  "mt-0.5 inline-flex items-center gap-1 text-[12px] font-medium text-app-primary opacity-0 transition-opacity group-hover/choice:opacity-100 group-focus-visible/choice:opacity-100 [@media(hover:none)]:opacity-100";

function ReadingTile({ label, reading, onPick }: { label: string; reading: Reading; onPick: (reading: Reading) => void }) {
  const t = useText();
  return (
    <button
      type="button"
      onClick={() => onPick(reading)}
      className={cn(CHOICE, FOCUS, "cursor-pointer hover:border-app-primary/45 hover:bg-app-primary/[0.09]")}
    >
      <span className="text-[12px] font-medium text-app-muted">{label}</span>
      <span className="text-[13px] leading-5 text-app-fg">{readingText(t, reading)}</span>
      <span aria-hidden="true" className={CHOICE_HINT}>
        <CornerDownLeft className="h-2.5 w-2.5" />
        {t.replyWithThis}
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
          ? "border-app-line/[0.06] bg-app-surface/50 text-app-fg hover:border-app-primary/45 hover:bg-app-primary/[0.06]"
          : "cursor-default border-app-line/[0.04] bg-app-surface/30 text-app-muted",
      )}
    >
      <span className="flex items-center gap-1.5 text-[12px] font-semibold">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="text-[11px] leading-4 text-app-muted">{hint}</span>
    </button>
  );
}

/** Explore's entry confirmation, in place on the intent card (desktop IntentEntryCard, embedded). */
function EntryCard({ onCancel, onStart }: { onCancel: () => void; onStart: () => void }) {
  const t = useText();
  const titleId = useId();
  return (
    <div role="group" aria-labelledby={titleId} className={cn("border-t border-app-line/[0.04] pt-2.5", ENTER)}>
      <div className="flex items-center gap-2 pb-1">
        <Waves className="h-3.5 w-3.5 text-app-intent" aria-hidden="true" />
        <span id={titleId} className="text-[14px] font-semibold leading-5 tracking-[-0.005em] text-app-fg">
          {t.entryTitle}
        </span>
      </div>
      <div className="flex flex-col gap-3 py-2">
        <p className="flex items-start gap-2 text-[13px] leading-5 text-app-fg">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-success" aria-hidden="true" />
          <span>{t.entryBody}</span>
        </p>
        <blockquote className="line-clamp-4 rounded-lg border border-app-line/[0.04] bg-app-surface/40 px-3 py-2 text-[13px] italic leading-5 text-app-fg">
          <span className="mb-0.5 block font-medium not-italic">{t.specTitle_142}</span>
          {t.problem}
        </blockquote>
        <div className="flex items-center gap-1.5 text-[11px] text-app-muted">
          <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
          <p className="min-w-0">{fmt(t.entryProvider, { provider: PROVIDER })}</p>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1" aria-hidden="true">
            {t.learnMore}
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={cn("rounded-md px-2.5 py-1 text-[12px] font-medium text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            {t.cancel}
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
            {t.startExploring}
          </button>
        </div>
      </div>
    </div>
  );
}

function OpenPill() {
  const t = useText();
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-app-intent/30 px-1.5 py-px text-[11px] font-medium text-app-intent">
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-app-intent" />
      {t.questionOpen}
    </span>
  );
}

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
  const t = useText();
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
          <span className="min-w-0 break-words text-[13px] leading-5 text-app-fg">{question}</span>
          <OpenPill />
        </label>
        <textarea
          id={fieldId}
          ref={fieldRef}
          rows={1}
          value={value}
          placeholder={t.answerPlaceholder}
          aria-describedby={`${fieldId}-keys`}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          className="w-full resize-none rounded-md border border-app-line/10 bg-app-bg px-2.5 py-1.5 text-[13px] leading-5 text-app-fg outline-none transition-colors placeholder:text-app-muted focus-visible:border-app-primary/60 focus-visible:ring-2 focus-visible:ring-app-primary/20"
        />
        <span id={`${fieldId}-keys`} className="text-[11px] text-app-muted">
          {t.answerKeys}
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
        <span className="min-w-0 break-words text-[13px] leading-5 text-app-fg">{question}</span>
        {answered ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-app-success/35 px-1.5 py-px text-[11px] font-medium text-app-success">
            <Check className="h-2.5 w-2.5" aria-hidden="true" />
            {t.answered}
          </span>
        ) : (
          <OpenPill />
        )}
      </span>
      {answered ? (
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="shrink-0 text-[11px] text-app-muted">{t.yourAnswer}</span>
          <span className="min-w-0 whitespace-pre-wrap break-words text-[13px] text-app-fg">{value.trim()}</span>
        </span>
      ) : (
        <span aria-hidden="true" className={CHOICE_HINT}>
          <MessageSquare className="h-2.5 w-2.5" />
          {t.answerHere}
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
  const t = useText();
  const { reading, stage } = state;
  const hintId = useId();
  const [answers, setAnswers] = useState<string[]>(() => Array.from({ length: QUESTION_COUNT }, () => ""));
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
      aria-label={INTENT}
      className={cn("overflow-hidden rounded-xl border border-app-intent/25 bg-app-card/80 shadow-sm", ENTER)}
    >
      <div className="flex items-center gap-1.5 border-b border-app-line/[0.04] bg-app-intent/[0.06] px-3.5 py-2 text-[12px] font-semibold text-app-intent">
        <Compass className="h-3 w-3" aria-hidden="true" />
        <span>{INTENT}</span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-app-intent/30 px-2 py-0.5 text-[11px] font-medium">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-app-intent" />
          {settled ? t.cardAgreed : fmt(t.cardOpenCount, { count: QUESTION_COUNT })}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className={cn("text-[14px] font-semibold leading-snug tracking-[-0.005em] text-app-fg", enter(0))}>{t.specTitle_142}</div>
        <Section label={t.cardProblem} className={enter(1)}>
          <p className="text-[13px] leading-5 text-app-fg">{t.problem}</p>
        </Section>
        <Section label={t.cardOutcome} className={enter(2)}>
          <p className="text-[13px] leading-5 text-app-fg">{t.outcome}</p>
        </Section>
        <Section label={t.cardSignals} className={enter(3)}>
          <ul className="flex flex-col gap-0.5">
            {signals(t).map((signal) => (
              <li key={signal} className="flex items-start gap-1.5 text-[13px] leading-5 text-app-fg">
                <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-app-fg/30" />
                <span className="min-w-0">{signal}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section label={settled ? t.cardQuestions : `${t.cardQuestions} · ${QUESTION_COUNT}`} className={enter(4)}>
          <ul className="flex flex-col gap-1">
            {questions(t).map(({ question, answer }, i) =>
              answerable ? (
                <li key={i}>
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
                <li key={i} className="flex flex-col gap-0.5">
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0 break-words text-[13px] leading-5 text-app-fg">{question}</span>
                    {!settled && <OpenPill />}
                  </span>
                  {settled && (
                    <span className="flex min-w-0 items-baseline gap-1.5 pl-3">
                      <span className="shrink-0 text-[11px] text-app-muted">{t.cardAnswer}</span>
                      <span className="min-w-0 break-words text-[13px] leading-5 text-app-fg">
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
                answeredCount > 0 ? "mt-2.5 border-t border-app-line/[0.04] pt-2.5" : "mt-1",
              )}
            >
              <p id={hintId} className="text-[11px] text-app-muted">
                {t.answerHint}
              </p>
              {answeredCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers(answers.map(() => ""));
                      setEditing(null);
                    }}
                    className={cn(QUIET, FOCUS)}
                  >
                    {t.clear}
                  </button>
                  <button type="button" onClick={() => onAnswer(answers)} className={cn(BUTTON_SM, FOCUS)}>
                    <Send className="h-3 w-3" aria-hidden="true" />
                    {answeredCount === 1 ? t.sendAnswerOne : fmt(t.sendAnswerOther, { count: answeredCount })}
                  </button>
                </span>
              )}
            </div>
          )}
        </Section>

        {settled ? (
          <p className="text-[11px] leading-4 text-app-muted">
            {t.readingConfirmed}: {readingText(t, reading ?? "understood")}
          </p>
        ) : (
          <>
            <div className={cn("grid gap-2 sm:grid-cols-2", enter(5))}>
              {answerable ? (
                <>
                  <ReadingTile label={t.readingUnderstood} reading="understood" onPick={onChoose} />
                  <ReadingTile label={t.readingAlternative} reading="alternative" onPick={onChoose} />
                </>
              ) : (
                (["understood", "alternative"] as const).map((key) => (
                  <div key={key} className={CHOICE}>
                    <span className="text-[12px] font-medium text-app-muted">{key === "understood" ? t.readingUnderstood : t.readingAlternative}</span>
                    <span className="text-[13px] leading-5 text-app-fg">{readingText(t, key)}</span>
                  </div>
                ))
              )}
            </div>
            <div
              className={cn(
                "flex items-start gap-2 rounded-lg border px-2.5 py-2",
                answerable ? "border-app-primary/25 bg-app-primary/[0.07]" : "border-app-line/[0.04] bg-app-surface/40 text-app-muted",
                enter(5),
              )}
            >
              <CircleHelp className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", answerable ? "text-app-primary" : "text-app-muted")} aria-hidden="true" />
              <div className="min-w-0">
                <div className={cn("text-[12px] font-semibold", answerable ? "text-app-primary" : "text-app-muted")}>{t.whichIsIt}</div>
                <div className={cn("mt-0.5 text-[13px] leading-5", answerable ? "text-app-fg" : "text-app-muted")}>{t.discriminator}</div>
              </div>
            </div>
          </>
        )}

        {pathsShown && (
          <div
            role="group"
            aria-label={t.pathsTitle}
            className="flex flex-col gap-2 border-t border-app-line/[0.04] pt-2.5"
          >
            {!inIntent && <div className="text-[12px] font-medium text-app-muted">{t.pathsTitle}</div>}
            {inIntent ? (
              // Once the mission is in Intent, Explore occupies the whole paths block.
              <div className="flex items-center gap-1.5 rounded-lg border border-app-line/5 bg-app-surface/40 p-2.5 text-[11px] text-app-muted motion-safe:animate-in fade-in">
                <Waves className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="min-w-0">{t.pathsInIntent}</span>
              </div>
            ) : stage === "entry" ? (
              // While the entry card is open, Delegate steps aside (one primary at a time).
              <EntryCard onCancel={onCancelEntry} onStart={onStart} />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <PathTile
                  icon={Waves}
                  label={t.pathExplore}
                  hint={t.pathExploreHint}
                  enabled={!waiting}
                  onClick={onExplore}
                />
                <PathTile
                  icon={FileText}
                  label={t.pathDelegate}
                  hint={t.pathDelegateHint}
                  enabled={!waiting}
                  onClick={onDelegate}
                />
              </div>
            )}
            {waiting && <p className="text-[11px] text-app-muted">{t.pathsWaiting}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Code pane (Files) ───────────────────────────────────────────────────────

/** The explorer's views (desktop CodePage): Files is the one this replica shows. */
const CODE_VIEWS = [
  ["files", Files],
  ["codeSearch", Search],
  ["codeActivity", History],
] as const;

function CodePane({
  step,
  selected,
  split,
  onSelect,
  onClose,
}: {
  step: number;
  selected: string | null;
  /** Beside the conversation (room enough) or over it (narrow replicas). */
  split: boolean;
  onSelect: (path: string) => void;
  onClose: () => void;
}) {
  const t = useText();
  const files = visibleFiles(step);
  const total = totalsAt(step).files;
  const current = files.find((file) => file.path === selected) ?? files[files.length - 1] ?? null;
  const more = Math.max(0, total - files.length);
  const crumbs = current ? current.path.split("/") : [];
  return (
    <section
      aria-label={t.codeLabel}
      className={cn(
        "z-10 flex min-h-0 min-w-0 flex-col overflow-hidden border-app-line/10 bg-app-bg motion-safe:animate-in fade-in slide-in-from-right-4 duration-300",
        split ? "col-start-2 row-span-full row-start-1 border-l" : "col-start-1 row-start-1 border-b",
      )}
    >
      {/* Desktop AgentModeCodePane header. */}
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-app-line/10 bg-app-surface/40 px-3">
        <span className="min-w-0 truncate text-[12px] font-medium text-app-muted">{t.files}</span>
        <span className="ml-auto flex items-center gap-1">
          <span className="rounded-md p-1 text-app-muted" aria-hidden="true">
            <Maximize2 className="h-4 w-4" />
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeCode}
            title={t.closeCode}
            className={cn("rounded-md p-1 text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </span>
      </div>

      {/* Desktop CodePage: the explorer's views, the selected one underlined. */}
      <div className="flex shrink-0 gap-0.5 border-b border-app-line/10 px-2 pt-2" aria-hidden="true">
        {CODE_VIEWS.map(([key, Icon], i) => (
          <span
            key={key}
            className={cn(
              "flex min-w-0 flex-1 items-center justify-center gap-1.5 border-b-2 px-1 py-2 text-[12px]",
              i === 0 ? "border-app-primary text-app-primary" : "border-transparent text-app-muted",
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t[key]}</span>
          </span>
        ))}
      </div>

      {/* Desktop FileTree: the "Touched by AI" filter, its count and the rows. */}
      <div className="flex shrink-0 flex-col border-b border-app-line/10">
        <div className="flex flex-col gap-2 border-b border-app-line/10 px-2 py-2 text-[12px]">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="rounded-md bg-app-primary/20 px-2 py-1 text-app-primary">{t.touchedByAi}</span>
            <span className="rounded-md px-2 py-1 text-app-muted">{t.codeAllFiles}</span>
            <span className="flex-1" />
            <span className="rounded p-1 text-app-muted">
              <RefreshCw className="h-3.5 w-3.5" />
            </span>
            <span className="rounded-md px-1.5 py-1 text-app-muted">
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
            <span className="rounded-md px-1.5 py-1 text-app-muted">
              <ChevronDown className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="text-[11px] tabular-nums text-app-muted">
            {fmt(total === 1 ? t.aiTouchedOne : t.aiTouchedOther, { count: total })}
          </div>
        </div>
        <ul aria-label={t.touchedByAi} className="max-h-[132px] overflow-y-auto py-1 [scrollbar-width:thin]">
          {files.length === 0 && <li className="px-4 py-3 text-center text-[12px] text-app-muted">{t.aiTouchedEmpty}</li>}
          {files.map((file) => {
            const active = current?.path === file.path;
            const added = file.kind === "added";
            return (
              <li key={file.path} className="motion-safe:animate-in fade-in slide-in-from-left-1 duration-300">
                <button
                  type="button"
                  onClick={() => onSelect(file.path)}
                  aria-current={active ? "true" : undefined}
                  title={file.path}
                  className={cn(
                    "flex h-6 w-full min-w-0 items-center gap-2 px-2 text-left text-[12px] transition-colors",
                    FOCUS,
                    active ? "bg-app-primary/10 text-app-fg" : "text-app-fg hover:bg-app-segment/50",
                  )}
                >
                  <FileIcon className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{file.path}</span>
                  {/* The latest AI change: created (success) or modified (info), as a lamp. */}
                  <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", added ? "bg-app-success" : "bg-app-info")} />
                  <span className="sr-only"> ({added ? t.fileAdded : t.fileChanged})</span>
                </button>
              </li>
            );
          })}
          {more > 0 && <li className="px-2 py-0.5 text-[11px] text-app-muted">{fmt(t.moreFiles, { count: more })}</li>}
        </ul>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        {current ? (
          <>
            {/* Desktop CodePage breadcrumb. */}
            <div className="flex shrink-0 items-center gap-1 overflow-hidden border-b border-app-line/[0.06] px-3 py-2 text-[11px]">
              <FileText className="mr-1 h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
              {crumbs.map((part, i) => (
                <span
                  key={i}
                  className={cn(
                    "flex items-center gap-1",
                    i === crumbs.length - 1 ? "min-w-0 font-medium text-app-fg" : "shrink-0 text-app-muted",
                  )}
                >
                  {i > 0 && <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  <span className="truncate">{part}</span>
                </span>
              ))}
            </div>
            <pre
              key={current.path}
              aria-label={fmt(t.changesIn, { path: current.path })}
              className="min-h-0 flex-1 overflow-auto px-0 py-2 font-mono text-[11px] leading-[1.6] [scrollbar-width:thin] motion-safe:animate-in fade-in duration-300"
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
          <p className="m-auto px-4 text-center text-[12px] text-app-muted">{t.selectFile}</p>
        )}
      </div>
    </section>
  );
}

// ─── Run strip (the mission's live runs) ─────────────────────────────────────

/** The states of the status vocabulary the strip shows (desktop run-state.ts). */
type RunState = "working" | "idle" | "paused" | "review" | "queued" | "stopped";

/** Desktop RUN_STATE_LOOK: each state's icon (none: the working lamp), tone and pill border. */
const RUN_STATE_LOOK: Record<Exclude<RunState, "working" | "idle">, { icon: LucideIcon; text: string; border: string }> = {
  paused: { icon: PauseCircle, text: "text-app-warning", border: "border-app-warning/30" },
  review: { icon: Eye, text: "text-app-review", border: "border-app-review/30" },
  queued: { icon: Circle, text: "text-app-muted", border: "border-app-line/10" },
  stopped: { icon: CircleSlash, text: "text-app-muted", border: "border-app-line/10" },
};

/**
 * A state's shape in its tone (desktop RunStateGlyph): the info lamp for
 * working, an icon for the rest — never colour alone. `xs` is the pill and
 * badge size, `sm` the strip's mark.
 */
function StateGlyph({ state, live, size = "sm", badge = false }: { state: RunState; live: boolean; size?: "xs" | "sm"; badge?: boolean }) {
  const box = badge ? "h-2 w-2" : size === "xs" ? "h-3 w-3" : "h-3.5 w-3.5";
  if (state === "working" || state === "idle") {
    return (
      <span className={cn("inline-flex shrink-0 items-center justify-center", box)}>
        <LiveDot tone="info" live={live && state === "working"} small={badge || size === "xs"} />
      </span>
    );
  }
  const look = RUN_STATE_LOOK[state];
  return <look.icon className={cn("shrink-0", box, look.text)} />;
}

/** Desktop RunStatePill: the state's glyph and the card's words, transparent fill, 30% border. */
function RunStatePill({ state, live, children }: { state: RunState; live: boolean; children: ReactNode }) {
  const working = state === "working" || state === "idle";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border bg-transparent px-2 py-0.5 text-[11px] font-medium",
        working ? "border-app-info/30 text-app-info" : cn(RUN_STATE_LOOK[state].border, RUN_STATE_LOOK[state].text),
      )}
    >
      <StateGlyph state={state} live={live} size="xs" />
      {children}
    </span>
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
  const t = useText();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-keyshortcuts={shortcut}
      title={shortcut ? fmt(t.withShortcut, { label, keys: shortcut }) : label}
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
    <div className={cn("flex min-w-0 items-center gap-2 text-[12px] font-medium", className)}>
      <span className="w-20 shrink-0 break-words leading-4 text-app-muted">{label}</span>
      {children}
    </div>
  );
}

const partialNote = (t: IntentText, turns: number) => fmt(turns === 1 ? t.partialOne : t.partialOther, { count: turns });

/** The Intent's panel (desktop IntentPanel): branch, changes, cost so far, Discard. */
function IntentPanel({ step, paused, onViewChanges }: { step: number; paused: boolean; onViewChanges: () => void }) {
  const t = useText();
  const totals = totalsAt(step);
  const copyBranch = `${fmt(t.copyBranchOf, { repository: PROJECT })}: ${BRANCH}`;
  return (
    <div className="flex flex-col gap-2 px-0.5">
      <PanelRow label={t.panelBranch}>
        <span className="min-w-0 max-w-[40%] shrink-0 truncate text-app-muted">{PROJECT}</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(BRANCH).catch(() => undefined);
          }}
          aria-label={copyBranch}
          title={copyBranch}
          className={cn("inline-flex min-w-0 items-center gap-1 rounded-md px-1 py-0.5 font-mono text-[12px] text-app-fg hover:bg-app-surface", FOCUS)}
        >
          <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{BRANCH}</span>
          <Copy className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
        </button>
      </PanelRow>
      <PanelRow label={t.panelChanges}>
        <button
          type="button"
          onClick={onViewChanges}
          title={t.changesTitle}
          aria-label={
            totals.files > 0
              ? `${t.viewChanges} · ${filesLabel(t, totals.files)}, +${totals.additions} −${totals.deletions}`
              : `${t.viewChanges} · ${filesLabel(t, totals.files)}`
          }
          className={cn("inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 tabular-nums text-app-fg hover:bg-app-surface", FOCUS)}
        >
          <FileDiff className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{filesLabel(t, totals.files)}</span>
          {totals.files > 0 && (
            <>
              <span className="text-app-success">+{totals.additions}</span>
              <span className="text-app-danger">−{totals.deletions}</span>
            </>
          )}
        </button>
      </PanelRow>
      <PanelRow label={t.costSoFar} className="flex-wrap">
        <span className="tabular-nums text-app-fg" title={t.costTitle}>
          {totals.cost > 0 ? `${usd(totals.cost)}${totals.unpriced > 0 ? "*" : ""}` : "—"}
        </span>
        {totals.cost > 0 && totals.unpriced > 0 && (
          <span className="min-w-0 text-app-muted">* {partialNote(t, totals.unpriced)}</span>
        )}
      </PanelRow>
      {paused && (
        <p className="text-[12px] font-medium leading-4 text-app-muted">{t.pausedNote}</p>
      )}
      <div className="flex items-center gap-1 pt-0.5" role="toolbar" aria-label={t.moreIntentActions}>
        <span className="flex-1" aria-hidden="true" />
        <button
          type="button"
          aria-disabled="true"
          title={unavailable(t, t.discard)}
          className={cn("inline-flex h-7 shrink-0 cursor-not-allowed items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-app-muted", FOCUS)}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {t.discard}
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
  rail,
  howOpen,
  verifyInCi,
  onToggleHow,
  onToggleCi,
  onNotYet,
  onLaunch,
}: {
  step: number;
  rail: number;
  howOpen: boolean;
  verifyInCi: boolean;
  onToggleHow: () => void;
  onToggleCi: () => void;
  onNotYet: () => void;
  onLaunch: () => void;
}) {
  const t = useText();
  const howId = useId();
  const totals = totalsAt(step);
  const railName = railLabel(t, rail);
  const costWords =
    totals.cost > 0 ? fmt(t.handOffCost, { cost: `${usd(totals.cost)}${totals.unpriced > 0 ? "*" : ""}` }) : t.handOffNoCost;
  const line = fmt(totals.files === 0 ? t.handOffLineNone : totals.files === 1 ? t.handOffLineOne : t.handOffLineOther, {
    rail: railName,
    count: totals.files,
  });
  return (
    <div role="group" aria-label={t.handOffLabel} className="flex flex-col gap-2 px-0.5 text-[12px]">
      <p className="text-[13px] leading-5 text-app-fg">
        <span>{line}</span>
        <span className="tabular-nums text-app-muted"> · {costWords}</span>
      </p>
      {totals.cost > 0 && totals.unpriced > 0 && (
        <p className="text-[12px] font-medium leading-4 text-app-muted">* {partialNote(t, totals.unpriced)}</p>
      )}
      <p className="flex items-center gap-1 text-[11px] tabular-nums text-app-muted">
        <Clock3 className="h-3 w-3 shrink-0" aria-hidden="true" />
        {t.noHistory}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleHow}
          aria-expanded={howOpen}
          aria-controls={howId}
          className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[12px] font-medium text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
        >
          <ChevronRight
            className={cn("h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none", howOpen && "rotate-90")}
            aria-hidden="true"
          />
          {t.changeHow}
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
          {t.notYet}
        </button>
        <button type="button" onClick={onLaunch} className={cn(PRIMARY, FOCUS)}>
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          {t.launch}
        </button>
      </div>
      <div
        id={howId}
        hidden={!howOpen}
        className="flex flex-col gap-2 rounded-lg border border-app-line/5 bg-app-surface/30 p-2.5"
      >
        <p className="text-[12px] font-medium leading-4 tabular-nums text-app-muted">
          {filesLabel(t, totals.files)}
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
        <label className="flex items-start gap-2 text-[12px] font-medium leading-4 text-app-muted">
          <input
            type="checkbox"
            checked={verifyInCi}
            onChange={onToggleCi}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-app-primary"
          />
          <span>
            <span className="text-app-fg">{t.ciTitle}</span>
            <span className="block">{t.ciBody}</span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Selector icon={TrainFront} label={t.rail} value={railName} />
        </div>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <Selector icon={Brain} label={t.model} value={MODEL} />
          <Selector icon={Gauge} label={t.effort} value={t.effortMedium} />
        </div>
      </div>
    </div>
  );
}

// ─── The rail's run card (Intent hand-off) ───────────────────────────────────

/** Deliveries whose arrival already played (keyed by the delivery's item in the history). */
const ARRIVED = new WeakSet<object>();

/**
 * Desktop DeliveryArrival, the peak of a delivery: the mark runs its arrow into
 * rest, a check follows and the PR number becomes the link.
 */
function DeliveryArrival({ delivery, announcement, title }: { delivery: object | undefined; announcement: string; title: string }) {
  // The arrival plays once per delivery, never again on a remount (the panel reopening).
  const [animate] = useState(() => !!delivery && !ARRIVED.has(delivery));
  useEffect(() => {
    if (delivery) ARRIVED.add(delivery);
  }, [delivery]);
  return (
    <div className="mt-2 inline-flex items-center gap-2.5">
      <span className="sr-only">{announcement}</span>
      <span aria-hidden="true" className="inline-flex items-center gap-1.5">
        <RailMark size={34} state={animate ? "arrive" : "idle"} />
        <Check
          className={cn("h-3.5 w-3.5 text-app-success", animate && "motion-safe:animate-in fade-in fill-mode-both duration-500 [animation-delay:450ms]")}
          strokeWidth={2.5}
        />
      </span>
      <span title={title} className="text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-app-info">
        #{PR_NUMBER}
      </span>
    </div>
  );
}

/** The run's card (desktop AgentPrDecisionCard): in the strip's panel, and in place under its settled line. */
function RunCard({
  state,
  embedded,
  live,
  onReview,
  onCreatePr,
  onPublish,
}: {
  state: State;
  /** Inside the strip's panel: the panel is the card. */
  embedded: boolean;
  live: boolean;
  onReview: () => void;
  onCreatePr: () => void;
  onPublish: () => void;
}) {
  const t = useText();
  const { stage, runStep, prCreated, published, merged, runHold } = state;
  const settled = stage === "delivered";
  const railName = railLabel(t, state.rail);
  const loopChip = (
    <span title={fmt(t.loopChipTitle, { name: t.loopIntentHandOff })} className={cn(CHIP, "max-w-[180px]")}>
      <GitMerge className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
      <span className="min-w-0 truncate">{t.loopIntentHandOff}</span>
    </span>
  );
  // Desktop AgentRefChip (a spec): the primary-tinted reference chip.
  const specChip = (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-app-primary/35 bg-app-primary/10 px-1.5 text-[11px] leading-[1.45] text-app-primary">
      <Ticket className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
      <span className="font-mono">#{SPEC_ID}</span>
    </span>
  );
  const railBadge = (
    <span className="shrink-0 rounded-full border border-app-line/[0.06] bg-app-surface/60 px-2 py-0.5 text-[11px] font-medium text-app-muted">
      {railName}
    </span>
  );
  const title = merged ? t.runMerged : published ? t.runPublished : t.runDelivered;
  // Desktop deliveryLook: the object of the delivery in its state's tone.
  const HeaderIcon = merged ? GitMerge : prCreated ? GitPullRequest : GitBranch;

  return (
    <section
      aria-label={fmt(t.runCardLabel, { rail: railName, tickets: `#${SPEC_ID}` })}
      className={cn(
        "text-[12px]",
        !embedded && "rounded-xl border bg-app-card px-3.5 py-3 shadow-sm",
        !embedded && (merged ? "border-app-success/30" : "border-app-line/[0.06]"),
        !embedded && ENTER,
      )}
    >
      {settled ? (
        <>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <HeaderIcon className={cn("h-4 w-4 shrink-0", merged ? "text-app-success" : "text-app-review")} aria-hidden="true" />
            <span key={title} className="min-w-0 flex-1 basis-[12rem] truncate text-[14px] font-medium leading-5 text-app-fg motion-safe:animate-in fade-in">
              {title}
            </span>
            {!merged && (
              <span className="inline-grid h-6 w-6 shrink-0 place-items-center text-app-muted" aria-hidden="true">
                <Info className="h-3.5 w-3.5" />
              </span>
            )}
            <span className="max-w-[140px] shrink truncate text-[12px] font-medium text-app-muted">{PROJECT}</span>
            {railBadge}
          </div>
          {prCreated && !merged && (
            <DeliveryArrival
              delivery={state.items.find((item) => item.kind === "delivered")}
              announcement={fmt(t.arrivedAtReview, { number: PR_NUMBER })}
              title={t.openPr}
            />
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span title={t.baseBranch} className={cn(CHIP, "font-mono")}>
              <GitBranch className="h-3 w-3 text-app-primary" aria-hidden="true" />
              {"→ "}
              {BASE_BRANCH}
              <span className="sr-only"> ({t.baseBranch})</span>
            </span>
            {loopChip}
            <span className={CHIP}>
              <Ticket className="h-3 w-3 text-app-violet" aria-hidden="true" />
              {fmt(t.specCountOne, { count: 1 })}
            </span>
            {specChip}
            {merged && (
              <span title={t.openPr} className="inline-flex items-center gap-1 rounded-full border border-app-line/[0.06] bg-app-surface/60 px-2 py-0.5 font-mono text-[11px] text-app-info">
                <GitPullRequest className="h-3 w-3" aria-hidden="true" />#{PR_NUMBER}
                <ExternalLink className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
              </span>
            )}
          </div>
          {merged && <p className="mt-2 text-[12px] font-medium text-app-muted">{t.runMergedNote}</p>}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {!prCreated ? (
              <>
                <button type="button" onClick={onCreatePr} className={cn(PRIMARY, FOCUS)}>
                  {t.createPr}
                </button>
                <button
                  type="button"
                  onClick={onReview}
                  title={t.reviewTitle}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border border-app-primary/40 bg-app-primary/10 px-2 py-1 text-[11px] font-medium text-app-primary transition-colors hover:bg-app-primary/20",
                    FOCUS,
                  )}
                >
                  <Eye className="h-3 w-3" aria-hidden="true" />
                  {t.review}
                </button>
              </>
            ) : (
              !published && (
                <button type="button" onClick={onPublish} className={cn(PRIMARY, FOCUS)}>
                  {t.publish}
                </button>
              )
            )}
            <button
              type="button"
              aria-disabled="true"
              aria-label={t.moreActions}
              title={unavailable(t, t.moreActions)}
              className={cn("inline-flex h-6 w-6 cursor-not-allowed items-center justify-center rounded-md text-app-muted", FOCUS)}
            >
              <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        // Desktop BuildingRunBody: the card's own text is muted; a paused run names itself in amber.
        <div className="text-app-muted">
          <div className="flex items-center gap-2">
            {runHold === "held" ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-app-warning" aria-hidden="true" />
            ) : (
              <RailTrack running={!runHold} className="w-16 shrink-0" />
            )}
            <span className={cn("min-w-0 flex-1 truncate text-[12px]", runHold === "held" && "text-app-warning")}>
              {runHold === "held" ? t.runPaused : t.runWorking}
            </span>
            <RunStatePill state={runHold === "held" ? "paused" : runHold === "stopped" ? "stopped" : "working"} live={live}>
              {runHold === "held" ? t.statusPaused : runHold === "stopped" ? t.statusStopped : t.statusRunning}
            </RunStatePill>
            {railBadge}
          </div>
          <div className="mt-1 flex items-center pl-[22px]">
            <span key={runStep} className="inline-flex min-w-0 items-center gap-1 truncate text-[12px] font-medium text-app-muted motion-safe:animate-in fade-in">
              <Activity className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
              <span className="truncate">{runHold === "held" ? t.stripHeld : runHold === "stopped" ? t.runStopped : runStepAt(t, runStep)}</span>
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-[22px]">
            {loopChip}
            {specChip}
          </div>
        </div>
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
  onPublish,
}: {
  state: State;
  onShowRun: () => void;
  onToggle: () => void;
  onReview: () => void;
  onCreatePr: () => void;
  onPublish: () => void;
}) {
  const t = useText();
  const { stage, runLineOpen, prCreated, merged } = state;
  const railName = railLabel(t, state.rail);
  if (stage !== "delivered") {
    return (
      <EventLine icon={Rocket} detail={`#${SPEC_ID} · ${t.loopIntentHandOff}`} actionLabel={t.showRun} onActivate={onShowRun}>
        {fmt(state.runHold === "stopped" ? t.eventStopped : t.eventLaunched, { run: railName })}
      </EventLine>
    );
  }
  const pr = `#${PR_NUMBER}`;
  return (
    <div>
      <EventLine
        icon={merged ? GitMerge : prCreated ? GitPullRequest : CheckCircle2}
        tone="success"
        detail={t.loopIntentHandOff}
        expanded={runLineOpen}
        actionLabel={runLineOpen ? t.hideDetails : t.showDetails}
        onActivate={onToggle}
      >
        {merged ? fmt(t.eventDelivered, { pr }) : prCreated ? fmt(t.eventInReview, { pr }) : fmt(t.eventInReviewNoPr, { run: railName })}
      </EventLine>
      {/* One card at a time: while the strip's panel shows it, the line stays a line. */}
      {runLineOpen && !state.panelOpen && (
        <div className="mt-1">
          <RunCard state={state} embedded={false} live={false} onReview={onReview} onCreatePr={onCreatePr} onPublish={onPublish} />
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
        <LiveDot tone="success" live={false} small />
      </span>
      <Icon className="mt-px h-3 w-3 shrink-0 text-app-success" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

/** The Intent's closing card (desktop AgentFlowDeliveredCard): "Ready for review" until the PR is merged. */
function DeliveredCard({ published, merged }: { published: boolean; merged: boolean }) {
  const t = useText();
  const totals = totalsAt(EXPLORE_TICKS);
  const chip =
    "inline-flex h-7 min-w-0 items-center gap-1.5 rounded-md border border-app-line/[0.06] px-2.5 text-[12px] font-medium text-app-fg";
  const eyebrow = merged ? t.deliveredDone : t.deliveredReview;
  return (
    <section
      aria-label={eyebrow}
      className={cn("rounded-xl border border-app-success/30 bg-app-success/[0.05] px-3.5 py-3 text-[12px]", ENTER)}
    >
      <header className="flex items-start gap-2.5">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-app-success" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-app-success">{eyebrow}</p>
          <h3 className="mt-0.5 break-words text-[13px] font-semibold leading-5 text-app-fg">{t.specTitle_142}</h3>
          <p className="mt-0.5 text-[12px] font-medium leading-4 text-app-muted">{merged ? t.deliveredDoneSubtitle : t.deliveredReviewSubtitle}</p>
        </div>
      </header>
      <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] font-medium leading-4 tabular-nums text-app-muted">
        <span>
          {filesLabel(t, totals.files)} <span className="text-app-success">+{totals.additions}</span>{" "}
          <span className="text-app-danger">−{totals.deletions}</span>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {usd(totals.cost)}
          {totals.unpriced > 0 ? "*" : ""}
        </span>
        <span aria-hidden="true">·</span>
        <span className="min-w-0 break-all font-mono">{DELIVERY_BRANCH}</span>
      </p>
      {totals.unpriced > 0 && <p className="mt-0.5 text-[11px] leading-4 text-app-muted">* {partialNote(t, totals.unpriced)}</p>}
      <ul className="mt-2.5 flex flex-col gap-1.5 text-[12px] font-medium">
        <StoryLine icon={merged ? GitMerge : GitPullRequest}>
          {merged ? t.deliveredPrMerged : published ? t.deliveredPrOpen : t.deliveredPrDraft}{" "}
          <span className="inline-flex items-center gap-1 font-medium text-app-info">
            {fmt(t.pullRequestN, { number: PR_NUMBER })}
            <ExternalLink className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
          </span>
        </StoryLine>
        <StoryLine icon={FileText}>
          <span className="font-medium text-app-info">{fmt(t.specRewritten, { id: SPEC_ID })}</span>
        </StoryLine>
        <StoryLine icon={MessageCircleQuestion}>{fmt(t.questionsAnswered, { count: QUESTION_COUNT })}</StoryLine>
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-hidden="true">
        <span className={chip}>
          <FileText className="h-3 w-3 shrink-0" />
          <span className="truncate">{t.openSpec}</span>
        </span>
        <span className={chip}>
          <GitPullRequest className="h-3 w-3 shrink-0" />
          <span className="truncate">{t.viewPr}</span>
          <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" />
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
  onPublish,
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
  onPublish: () => void;
}) {
  const t = useText();
  const panelId = useId();
  const { stage, exploreStep, paused, runStep, prCreated, published, merged, runHold } = state;
  const railName = railLabel(t, state.rail);
  const totals = totalsAt(exploreStep);
  const working = stage === "exploring" && !paused && exploreStep < EXPLORE_TICKS;
  const inIntent = inIntentStage(stage);
  const expandable = stage !== "launching";
  const panelOpen = expandable && state.panelOpen;
  const label = inIntent ? INTENT : railName;

  const headline =
    stage === "exploring"
      ? `${paused ? t.stripPaused : t.stripExploring} · ${filesLabel(t, totals.files)}`
      : stage === "handoff"
        ? t.stripHandOff
        : stage === "launching"
          ? fmt(t.stripLaunching, { rail: railName })
          : stage === "running"
            ? runHold === "held"
              ? t.stripHeld
              : runHold === "stopped"
                ? t.runStopped
                : runStepAt(t, runStep)
            : merged
              ? t.runMerged
              : published
                ? t.runPublished
                : prCreated
                  ? t.stripDraft
                  : t.stripReview;

  const runState: RunState =
    stage === "handoff" || stage === "delivered"
      ? "review"
      : stage === "launching"
        ? "queued"
        : paused || runHold === "held"
          ? "paused"
          : runHold === "stopped"
            ? "stopped"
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
  const primaryLabel = panelOpen
    ? null
    : stage === "handoff"
      ? t.launch
      : stage === "delivered"
        ? !prCreated
          ? t.createPr
          : !published
            ? t.publish
            : null
        : null;

  const headlineEl = (
    <span key={headline} role="status" className="min-w-0 truncate text-[12px] font-medium text-app-fg motion-safe:animate-in fade-in duration-200">
      {headline}
    </span>
  );
  // A rail's run shows its elapsed time and billed cost beside the step (the Intent keeps them in its panel).
  const vitals = stage === "running" || stage === "delivered" ? RUN_VITALS[Math.min(runStep, RUN_VITALS.length - 1)] : null;
  const metaEl = vitals && (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium tabular-nums text-app-muted" aria-hidden="true">
      <span>{runElapsed(vitals.seconds)}</span>
      <span>·</span>
      <span>{usd(vitals.cost)}</span>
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
    <section aria-label={t.liveRuns} onKeyDown={onKeyDown} className="relative col-start-1 row-start-2 mx-3 mb-2 sm:mx-4">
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
          aria-label={fmt(t.runDetails, { run: label })}
          className={cn(
            "absolute inset-x-0 bottom-full z-20 mb-2 max-h-[300px] overflow-y-auto overscroll-contain rounded-xl border border-app-line/10 bg-app-card p-3 text-[12px] [scrollbar-width:thin] motion-safe:animate-in fade-in slide-in-from-bottom-1 duration-200",
            STRIP_PANEL_SHADOW,
          )}
        >
          {stage === "handoff" ? (
            <HandOffPanel
              step={exploreStep}
              rail={state.rail}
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
            <RunCard state={state} embedded live={live} onReview={onReview} onCreatePr={onCreatePr} onPublish={onPublish} />
          )}
        </div>
      )}

      <div
        className={cn(
          "flex min-h-10 flex-wrap items-center gap-x-1.5 gap-y-1 rounded-xl border bg-app-card px-1.5 py-1 motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300",
          STRIP_BAR_SHADOW,
          // A run waiting for the person outlines the bar in its state's tone.
          stage === "delivered" && !merged ? "border-app-review/30" : "border-app-line/[0.06]",
        )}
      >
        {expandable ? (
          <button
            type="button"
            onClick={onTogglePanel}
            aria-expanded={panelOpen}
            aria-controls={panelOpen ? panelId : undefined}
            title={panelOpen ? t.hideDetails : t.showDetails}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-app-surface/70",
              FOCUS,
            )}
          >
            {mark}
            {headlineEl}
            {metaEl}
            {/* One disclosure cue: when the primary opens the card it carries the chevron. */}
            {!primaryLabel && (
              <ChevronUp
                className={cn("ml-auto h-3.5 w-3.5 shrink-0 text-app-muted transition-transform duration-200 motion-reduce:transition-none", panelOpen && "rotate-180")}
                aria-hidden="true"
              />
            )}
            <span className="sr-only">{panelOpen ? t.hideDetails : t.showDetails}</span>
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
          <div role="toolbar" aria-label={t.intentActions} className="flex items-center gap-0.5">
            {paused ? (
              <StripButton label={t.resumeIntent} shortLabel={t.resume} shortcut="P" icon={Play} primary onClick={onResume} />
            ) : (
              <StripButton label={t.pauseIntent} shortLabel={t.pause} shortcut="P" icon={Pause} onClick={onPause} />
            )}
            <StripButton label={t.handOff} shortcut="H" icon={Check} primary={!paused && totals.files > 0} onClick={onHandOff} />
          </div>
        )}
        {primaryLabel && (
          <button
            type="button"
            onClick={onTogglePanel}
            title={t.opensCard}
            className={cn(PRIMARY, FOCUS)}
          >
            {primaryLabel}
            <ChevronUp className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
          </button>
        )}

        {/* Narrow replicas give the headline the room (the name stays for assistive tech). */}
        <div className="sr-only shrink-0 items-center border-l border-app-line/5 pl-1.5 sm:not-sr-only sm:flex">
          <span className="max-w-[11rem] truncate px-1 text-[12px] font-medium text-app-muted">{label}</span>
        </div>
      </div>
    </section>
  );
}

// ─── Delegate: the spec draft ────────────────────────────────────────────────

/** The chip while the agent streams the draft in (desktop AgentSpecDraftPending). */
function SpecDraftPending({ live }: { live: boolean }) {
  const t = useText();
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
      {t.draftUpdating}
    </span>
  );
}

/** The spec the agent wrote from the intent, to review and create (desktop AgentSpecDraftCard). */
function SpecDraftCard({ created, onCreate }: { created: boolean; onCreate: () => void }) {
  const t = useText();
  const heading = created ? fmt(t.specCreated, { id: SPEC_ID }) : t.specDraft;
  return (
    <section
      aria-label={heading}
      className={cn("overflow-hidden rounded-xl border border-app-primary/25 bg-app-card shadow-sm", ENTER)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-app-line/[0.04] bg-app-primary/[0.06] px-3.5 py-2">
        <h3 key={created ? "created" : "draft"} className="m-0 flex items-center gap-1.5 text-[12px] font-semibold text-app-primary motion-safe:animate-in fade-in">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {heading}
        </h3>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-app-line/[0.06] px-2 py-0.5 text-[11px] font-medium text-app-fg">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-app-fg" />
          <span className="sr-only">{t.priority}: </span>
          {t.priorityHigh}
        </span>
      </div>
      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className="min-w-0 break-words text-[14px] font-semibold leading-snug tracking-[-0.005em] text-app-fg">{t.specTitle_142}</div>
        <div className="flex flex-wrap gap-1">
          {SPEC_LABELS.map((label) => (
            <span key={label} className="rounded-full border border-app-line/[0.06] bg-app-surface/70 px-2 py-0.5 text-[11px] text-app-muted">
              {label}
            </span>
          ))}
        </div>
        <p className="text-[13px] leading-relaxed text-app-fg">{t.specDescription}</p>
        <div>
          <div className="mb-1 text-[12px] font-medium text-app-muted">
            {t.criteria} · <span className="tabular-nums">{criteria(t).length}</span>
          </div>
          <ul aria-label={t.criteria} className="flex flex-col gap-1">
            {criteria(t).map((criterion) => (
              <li key={criterion} className="flex min-w-0 items-start gap-1.5 text-[12px] leading-5 text-app-fg">
                <Circle className="mt-[7px] h-1.5 w-1.5 shrink-0 fill-current text-app-muted" aria-hidden="true" />
                <span className="min-w-0 break-words">{criterion}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {!created && (
        <footer className="flex flex-col items-start gap-2 border-t border-app-line/[0.04] px-3.5 py-2.5">
          <button type="button" onClick={onCreate} className={cn(BUTTON_SM, FOCUS, "self-end")}>
            {t.create}
          </button>
        </footer>
      )}
    </section>
  );
}

/** The follow-up of a created spec (desktop AgentSpecCreatedCard): send it to a rail, or not. */
function SpecCreatedCard({ onDecide }: { onDecide: (decision: "assigned" | "dismissed") => void }) {
  const t = useText();
  return (
    <div className={cn("ms-auto flex w-fit max-w-full flex-col gap-2 rounded-xl border border-app-primary/25 bg-app-card px-3 py-2 shadow-sm", ENTER)}>
      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
        <h3 className="m-0 flex min-w-0 items-center gap-2 text-[12px] font-semibold text-app-fg">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-app-primary/10 text-app-primary">
            <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 break-words">{fmt(t.assignQuestion, { id: SPEC_ID })}</span>
        </h3>
        <div className="flex flex-wrap justify-end gap-1.5">
          <button type="button" onClick={() => onDecide("assigned")} className={cn(BUTTON_SM, FOCUS)}>
            {t.assign}
          </button>
          <button type="button" onClick={() => onDecide("dismissed")} className={cn(QUIET, FOCUS)}>
            {t.specDiscard}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Assign opens the rail launch card for the new spec (desktop AgentRailLaunchCard): adjust, then Play. */
function RailLaunchCard({
  decision,
  rail,
  onDecide,
}: {
  decision: State["railLaunch"];
  rail: number;
  onDecide: (decision: "launched" | "dismissed") => void;
}) {
  const t = useText();
  if (decision) {
    const launched = decision === "launched";
    return (
      <div
        className={cn(
          "flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-[12px]",
          launched ? "border-app-success/30 bg-app-success/[0.06] text-app-fg" : "border-app-line/5 bg-app-surface/40 text-app-muted",
          ENTER,
        )}
      >
        {launched ? (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-app-success" aria-hidden="true" />
        ) : (
          <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span className="min-w-0 flex-1 truncate">
          {launched ? fmt(t.launchedTo, { rail }) : t.proposalDismissed} <span className="text-app-muted">#{SPEC_ID}</span>
        </span>
      </div>
    );
  }
  const field =
    "h-7 rounded-md border border-app-line/[0.06] bg-app-surface/50 px-2 text-[12px] text-app-fg outline-none placeholder:text-app-muted focus:border-app-primary/50";
  return (
    <section
      aria-label={t.railLaunch}
      className={cn("overflow-hidden rounded-xl border border-app-primary/25 bg-app-card shadow-sm", ENTER)}
    >
      <div className="flex items-center gap-2 border-b border-app-line/[0.04] bg-app-primary/[0.06] px-3.5 py-2">
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-app-primary">
          <Rocket className="h-3 w-3" aria-hidden="true" />
          {t.railLaunch}
        </span>
        <span className="min-w-0 flex-1 truncate text-[11px] text-app-muted">#{SPEC_ID}</span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-app-primary/30 px-2 py-0.5 text-[11px] font-medium text-app-primary">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-app-primary" />
          {t.railReady}
        </span>
      </div>
      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Selector icon={TrainFront} label={t.rail} value={railLabel(t, rail)} />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            title={t.specTitle_142}
            className="inline-flex max-w-[220px] items-center gap-1 rounded-full border border-app-primary/35 bg-app-primary/10 py-0.5 pl-2 pr-1 text-[11px] font-medium text-app-primary"
          >
            <span className="truncate">
              #{SPEC_ID} {t.specTitle_142}
            </span>
            <span className="rounded-full p-0.5" aria-hidden="true">
              <X className="h-3 w-3" />
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <Selector icon={Workflow} label={t.loop} value={t.loopImplement} />
          <Selector icon={Brain} label={t.model} value={MODEL} />
          <Selector icon={Gauge} label={t.effort} value={t.effortMedium} />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <label className="inline-flex items-center gap-1 text-app-muted">
            <GitPullRequest className="h-3.5 w-3.5 text-app-primary" aria-hidden="true" />
            <span className="sr-only">{t.targetPr}</span>
            <input type="number" min={1} inputMode="numeric" placeholder={t.targetPr} className={cn(field, "w-28")} />
          </label>
          <label className="inline-flex items-center gap-1 text-app-muted">
            <GitBranch className="h-3.5 w-3.5 text-app-primary" aria-hidden="true" />
            <span className="sr-only">{t.railBaseBranch}</span>
            <input type="text" placeholder={t.railBaseBranch} className={cn(field, "w-40 max-w-full")} />
          </label>
        </div>
        <p className="flex items-center gap-1 text-[11px] tabular-nums text-app-muted">
          <Clock3 className="h-3 w-3 shrink-0" aria-hidden="true" />
          {t.noHistory}
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
          <span className="min-w-0 flex-1 basis-[10rem] text-[11px] text-app-muted">{t.railLaunchHint}</span>
          <button
            type="button"
            onClick={() => onDecide("dismissed")}
            className={cn("inline-flex h-7 items-center rounded-md px-2 text-[12px] text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            {t.dismiss}
          </button>
          <button type="button" onClick={() => onDecide("launched")} className={cn(PRIMARY, FOCUS)}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {t.play}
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
  const t = useText();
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
        className="relative flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-app-line/[0.03] bg-app-card shadow-2xl outline-none motion-safe:animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-app-line/[0.04] px-5 py-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 id={titleId} className="text-[16px] font-semibold leading-snug tracking-tight text-app-fg">
              {t.changesDialogTitle}
            </h3>
            <p id={descId} className="break-words text-[13px] leading-relaxed text-app-muted">
              {fmt(t.changesDialogDesc, { branch: BRANCH })}
            </p>
          </div>
          <span className="-mt-1 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-app-muted" aria-hidden="true">
            <RefreshCw className="h-3 w-3" />
            {t.refresh}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className={cn("-mr-1.5 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-app-muted transition-colors hover:bg-app-segment hover:text-app-fg", FOCUS)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 py-4 [scrollbar-width:thin]">
          <p className="text-[12px] font-medium tabular-nums text-app-muted">
            {filesLabel(t, totals.files)}
            {" · "}
            <span className="text-app-success">+{totals.additions}</span> <span className="text-app-danger">−{totals.deletions}</span>
          </p>
          {files.length === 0 ? (
            <p className="rounded-lg border border-dashed border-app-line/[0.06] px-3 py-6 text-center text-[12px] font-medium text-app-muted">{t.noChanges}</p>
          ) : (
            <ul aria-label={t.changesDialogTitle} className="divide-y divide-app-line/[0.04] rounded-lg border border-app-line/5">
              {files.map((file) => {
                const added = file.kind === "added";
                const Icon = added ? FilePlus2 : FilePen;
                return (
                  <li key={file.path} className="flex items-center gap-2 px-3 py-1.5 text-[12px] font-medium">
                    <Icon className={cn("h-3.5 w-3.5 shrink-0", added ? "text-app-success" : "text-app-muted")} aria-hidden="true" />
                    <span className="sr-only">{added ? t.statusAdded : t.statusModified}</span>
                    <span className="min-w-0 flex-1 truncate font-mono text-app-fg" title={file.path}>
                      {file.path}
                    </span>
                    <span className="shrink-0 tabular-nums text-app-success">+{file.additions}</span>
                    <span className="shrink-0 tabular-nums text-app-danger">−{file.deletions}</span>
                  </li>
                );
              })}
              {more > 0 && <li className="px-3 py-1.5 text-[12px] font-medium text-app-muted">{fmt(t.moreFiles, { count: more })}</li>}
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
    <div className="rounded-lg border border-app-line/[0.06] bg-app-surface/40">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className={cn("flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left", FOCUS)}>
        <Chevron className="h-4 w-4 shrink-0 text-app-muted" aria-hidden="true" />
        <span className="flex-1 text-[14px] font-medium leading-5 text-app-fg">{title}</span>
      </button>
      {open && <div className="border-t border-app-line/[0.06] px-4 py-3">{children}</div>}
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
      <h4 className="mb-1 flex items-center gap-1.5 text-[12px] font-medium">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {title}
      </h4>
      <p className="mb-2 text-[12px]">{caveat}</p>
      <ul className="flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row} className="py-1.5 text-[14px] leading-5 text-app-fg">
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The plain-language review of the delivery (desktop ReviewPacketPage): what was asked, what was done, how it was checked. */
function ReviewPacket({ onClose, onAccept }: { onClose: () => void; onAccept: () => void }) {
  const t = useText();
  const titleId = useId();
  const surface = useSurface(onClose);
  const totals = totalsAt(EXPLORE_TICKS);
  const testFiles = FILES.filter((file) => file.path.startsWith("tests/")).length;
  const churn = { files: totals.files, added: totals.additions, removed: totals.deletions };
  const outline =
    "inline-flex items-center gap-1.5 rounded-md border border-app-line/10 px-3 py-1.5 text-[14px] leading-5 text-app-fg";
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
          {t.backToBoard}
        </button>
        <div className="rounded-xl border border-app-line/[0.07] bg-app-surface/60 p-5 shadow-sm">
          <h3 id={titleId} className="text-[18px] font-semibold leading-7 text-app-fg">
            {t.packetTitle}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]">
            <span
              title={t.packetScoreTitle}
              className="inline-flex items-center gap-1 rounded-full border border-app-info/30 bg-app-info/10 px-2 py-0.5 text-app-info"
            >
              {fmt(t.packetConfidence, { overall: 92 })}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums text-app-muted">
              <CircleDollarSign className="h-3.5 w-3.5" aria-hidden="true" />
              {fmt(t.packetCost, { amount: usd(RUN_VITALS[RUN_VITALS.length - 1].cost) })}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" onClick={onAccept} className={cn("inline-flex min-h-8 items-center justify-center gap-1.5 rounded-md bg-app-primary px-3 py-1.5 text-left text-[14px] font-medium leading-5 text-app-bg transition-colors hover:bg-app-primary/90", FOCUS)}>
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.packetAccept}
            </button>
            <button type="button" aria-disabled="true" title={unavailable(t, t.packetAskChanges)} className={cn(outline, FOCUS, "cursor-not-allowed")}>
              <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.packetAskChanges}
            </button>
            <button type="button" aria-disabled="true" title={unavailable(t, t.packetThrowAway)} className={cn(outline, FOCUS, "cursor-not-allowed")}>
              <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.packetThrowAway}
            </button>
          </div>
        </div>

        <div role="tablist" aria-label={t.packetViews} className="flex gap-1 border-b border-app-line/[0.06]">
          <span role="tab" aria-selected="true" className="-mb-px border-b-2 border-app-primary px-3 py-2 text-[12px] font-medium text-app-fg">
            {t.packetOverview}
          </span>
          <span role="tab" aria-selected="false" aria-disabled="true" className="-mb-px border-b-2 border-transparent px-3 py-2 text-[12px] font-medium text-app-muted">
            {t.packetChanges}
          </span>
        </div>

        <PacketSection title={t.packetAsked} defaultOpen>
          <p className="text-[14px] leading-5">
            <span className="text-app-primary">
              #{SPEC_ID} {t.specTitle_142}
            </span>
          </p>
          <p className="mt-1 text-[14px] leading-relaxed text-app-muted">{t.problem}</p>
        </PacketSection>
        <PacketSection title={t.packetDone}>
          <div className="flex flex-wrap items-center gap-2 text-[14px] leading-5">
            <span className="font-medium text-app-fg">#{SPEC_ID}</span>
            <span className="min-w-0 text-app-fg">{t.specTitle_142}</span>
            <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-app-success/40 bg-app-success/10 px-2 text-[11px] font-medium text-app-success">
              {t.packetImplemented}
            </span>
          </div>
          <p className="mt-1 text-[12px] tabular-nums text-app-muted">
            {fmt(t.packetChurn, churn)} · {fmt(t.packetChurnTests, { count: testFiles })}
          </p>
        </PacketSection>
        <PacketSection title={t.packetChecked}>
          <div className="flex flex-col gap-4">
            <ProofTier
              icon={ShieldCheck}
              tone="border-app-success/30 bg-app-success/5 text-app-success"
              title={t.packetMeasured}
              caveat={t.packetMeasuredCaveat}
              rows={[fmt(t.packetFilesChanged, churn), fmt(t.packetTestFiles, { count: testFiles })]}
            />
            <ProofTier
              icon={Sparkles}
              tone="border-app-highlight/30 bg-app-highlight/5 text-app-highlight"
              title={t.packetReported}
              caveat={t.packetReportedCaveat}
              rows={[fmt(t.packetChecksPassed, { count: 24 })]}
            />
            <ProofTier
              icon={FileDiff}
              tone="border-app-info/30 bg-app-info/5 text-app-info"
              title={t.packetSelf}
              caveat={t.packetSelfCaveat}
              rows={[fmt(t.packetOverall, { overall: 92 })]}
            />
          </div>
        </PacketSection>
      </div>
    </div>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

/** How the delegated spec's run turned out, as its line in the history (hydrated from the world). */
function DelegateRunLine({ run, rail }: { run: WorldRunState; rail: number }) {
  const t = useText();
  const railName = railLabel(t, rail);
  const pr = `#${PR_NUMBER}`;
  switch (run) {
    case "running":
      return null;
    case "held":
      return <EventLine icon={PauseCircle}>{`${railName} · ${t.stripHeld}`}</EventLine>;
    case "stopped":
      return <EventLine icon={Ban}>{fmt(t.eventStopped, { run: railName })}</EventLine>;
    case "review":
      return (
        <EventLine icon={CheckCircle2} tone="success">
          {fmt(t.eventInReviewNoPr, { run: railName })}
        </EventLine>
      );
    case "draft":
    case "ready":
      return (
        <EventLine icon={GitPullRequest} tone="success" detail={run === "draft" ? t.stripDraft : t.runPublished}>
          {fmt(t.eventInReview, { pr })}
        </EventLine>
      );
    case "merged":
      return (
        <EventLine icon={GitMerge} tone="success" detail={t.runMerged}>
          {fmt(t.eventDelivered, { pr })}
        </EventLine>
      );
  }
}

export default function IntentDemo() {
  const t = useReplicaText(en, loaders);
  const chrome = useReplicaText(chromeEn, chromeLoaders);
  const { world, reportRun } = useDemoWorld();
  // The mission opens where the world says spec #142 is (once, at mount).
  const [opening] = useState(() => {
    const run = world.runs[SPEC_ID];
    return { run, state: hydrate(run, PATHS.get(reportRun) ?? "explore") };
  });
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, opening.state, opening.run ? NO_SCRIPT : SCRIPT);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const composerId = useId();
  const composerRef = useRef<HTMLInputElement>(null);
  const [wide, setWide] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const { stage, items, exploreStep, paused, runStep, pending, replies, codeOpen } = state;

  // Tell the world where spec #142 stands as it moves: launched on its rail,
  // ready for review, draft PR, published. Never on mount: a hydrated mission
  // only repeats what the world already knows.
  const worldState = worldStateOf(state);
  const reported = useRef<WorldRunState | null>(opening.run?.state ?? null);
  useEffect(() => {
    if (!worldState || worldState === reported.current) return;
    reported.current = worldState;
    PATHS.set(reportRun, stage === "created" ? "delegate" : "explore");
    reportRun(SPEC_ID, { state: worldState, rail: state.rail, provider: opening.run?.provider ?? PROVIDER });
  }, [worldState, stage, state.rail, opening.run, reportRun]);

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
    const step = timedStep(stage, exploreStep, paused, state.runHold !== null);
    if (!step) return;
    const [delay, next] = step;
    const id = window.setTimeout(() => dispatch(next), delay);
    return () => window.clearTimeout(id);
  }, [stage, exploreStep, paused, runStep, state.runHold, dispatch]);

  // Comments typed in the composer get a short "Thinking…" and a reply.
  useEffect(() => {
    if (pending === 0) return;
    const id = window.setTimeout(() => dispatch({ type: "reply" }), REPLY_MS);
    return () => window.clearTimeout(id);
  }, [pending, replies, dispatch]);

  // A mission reopened where the visitor left it shows its latest turn, not its first.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && opening.run) el.scrollTop = el.scrollHeight;
  }, [opening.run]);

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
  // The mission home: mark, greeting and composer centred, starters under it (desktop MissionHome).
  const home = unstarted && !codeOpen;
  // The project's backlog, as the home's caption counts it: specs no rail has taken yet.
  const todo = WORLD_SPECS.filter((spec) => spec.id !== SPEC_ID && !world.runs[spec.id]).length;
  /** A starter writes into the composer and hands it the focus, as if typed. */
  const starter = (action: Action) => {
    act(action);
    composerRef.current?.focus({ preventScroll: true });
  };
  const STARTER =
    "inline-flex h-8 items-center gap-1.5 rounded-md border border-app-line/[0.06] px-3 text-[12px] font-medium text-app-fg transition-colors duration-150 hover:bg-app-surface motion-safe:animate-in fade-in slide-in-from-bottom-1 fill-mode-both duration-200";
  // The scripted first message types itself in the active language.
  const draft = state.typed > 0 ? typedText(t.firstMessage, state.typed) : state.draft;
  const canSend = draft.trim().length > 0;
  const send = () =>
    act(state.typed > 0 ? (state.typed >= TYPE_STEPS ? { type: "submit", first: true } : { type: "submit", text: draft }) : { type: "submit" });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send();
  };
  const said: Record<Say, string> = {
    first: t.firstMessage,
    understood: t.readingUnderstoodText,
    alternative: t.readingAlternativeText,
    delegate: t.delegateReply,
  };

  return (
    <TextContext.Provider value={t}>
    <div ref={ref} role="group" aria-label={t.demoLabel}>
      <AppWindow
        mission={unstarted ? undefined : t.mission}
        workspace={{
          open: toolsOpen,
          onToggle: () => setToolsOpen((value) => !value),
          active: codeOpen ? "files" : null,
          onTool: { files: () => act(codeOpen ? { type: "closeCode" } : { type: "openCode" }) },
        }}
      >
        <div className="relative flex h-[540px] flex-col md:h-[520px] lg:h-[clamp(520px,calc(100svh-24rem),680px)] short:h-[var(--stage-h)]">
          <div className="flex h-12 shrink-0 items-center gap-1.5 border-b border-app-line/10 px-4 text-[14px]">
            <span className="hidden max-w-[42%] shrink-0 truncate text-[12px] font-medium text-app-muted sm:inline">{PROJECT}</span>
            <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-app-muted sm:inline" aria-hidden="true" />
            {/* A mission nobody has written in yet is "New mission"; then it carries its own title. */}
            <span className="min-w-0 truncate font-medium text-app-fg">{unstarted ? chrome.newMission : t.mission}</span>
            {inIntent && (
              <span
                title={t.intentModeTitle}
                className="inline-flex h-5 shrink-0 select-none items-center gap-1.5 rounded-md border border-app-intent/40 px-1.5 text-[11px] font-medium text-app-fg motion-safe:animate-in fade-in zoom-in-95"
              >
                <Waves className="h-3 w-3 shrink-0 text-app-intent" aria-hidden="true" />
                {t.inIntent}
              </span>
            )}
            {/* Desktop AgentConversationHeader: the pane-layout menu and ⋮. The code pane opens from the right sidebar. */}
            <span className="ml-auto flex shrink-0 items-center gap-1">
              <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-md text-app-muted sm:flex" aria-hidden="true">
                <SquareSplitHorizontal className="h-4 w-4" />
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-app-muted" aria-hidden="true">
                <MoreVertical className="h-4 w-4" />
              </span>
            </span>
          </div>

          <div
            ref={bodyRef}
            className={cn(
              "grid min-h-0 flex-1 overflow-hidden",
              home ? "grid-rows-[auto_auto_auto] content-center" : "grid-rows-[minmax(0,1fr)_auto_auto]",
              split ? "grid-cols-[minmax(0,1fr)_44%]" : "grid-cols-1",
            )}
          >
            <div
              ref={scrollRef}
              role="log"
              aria-label={t.conversation}
              className="relative col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto px-3 py-4 [scrollbar-width:thin] sm:px-4 [&>*]:shrink-0"
            >
              {unstarted && (
                // Desktop MissionHomeHeader: the mark, the greeting that names the project, its backlog.
                <div className={cn("mx-auto flex flex-col items-center gap-3 pb-2 text-center motion-safe:animate-in fade-in slide-in-from-bottom-1 duration-200", !home && "my-auto")}>
                  <RailMark size={40} />
                  <h3 className="text-balance text-[20px] font-semibold leading-[26px] tracking-[-0.015em] text-app-fg">
                    {fmt(t.homeTitle, { project: PROJECT })}
                  </h3>
                  <p className="min-h-4 text-[11px] leading-4 tabular-nums text-app-muted">{todo > 0 ? fmt(t.homeTodo, { count: todo }) : null}</p>
                </div>
              )}

              {items.map((item) => {
                switch (item.kind) {
                  case "user":
                    return <UserBubble key={item.id} text={item.text} />;
                  case "said":
                    return <UserBubble key={item.id} text={said[item.say]} />;
                  case "answers":
                    return <UserBubble key={item.id} text={composeAnswers(t, item.answers)} />;
                  case "agent":
                    return (
                      <AgentTurn key={item.id} intent={item.intent}>
                        {item.reply === "intro" ? t.intro : agentReplies(t)[item.reply]}
                      </AgentTurn>
                    );
                  case "explored":
                    return (
                      <AgentTurn key={item.id} intent>
                        {t.exploredLead}{" "}
                        <code className="whitespace-nowrap rounded bg-app-surface px-1 py-px font-mono text-[12px] text-app-fg">{TESTS_PASSED}</code>
                        {t.exploredTail}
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
                        onPublish={() => act({ type: "publish" })}
                      />
                    );
                  case "delivered":
                    return <DeliveredCard key={item.id} published={state.published} merged={state.merged} />;
                  case "specDraft":
                    return <SpecDraftCard key={item.id} created={stage === "created"} onCreate={() => act({ type: "createSpec" })} />;
                  case "specCreated":
                    return state.followUp === "assigned" ? (
                      <div key={item.id} className="flex flex-col gap-1">
                        <RailLaunchCard
                          decision={state.railLaunch}
                          rail={state.rail}
                          onDecide={(decision) => act({ type: "railLaunch", decision })}
                        />
                        {state.delegateRun && <DelegateRunLine run={state.delegateRun} rail={state.rail} />}
                      </div>
                    ) : state.followUp === null ? (
                      <SpecCreatedCard key={item.id} onDecide={(decision) => act({ type: "followUp", decision })} />
                    ) : null;
                }
              })}

              {stage === "writing" && <SpecDraftPending live={!reducedMotion} />}
              {(thinking || working) && (
                <ActivityChip
                  label={thinking ? t.thinking : activityAt(t, exploreStep)}
                  live={!reducedMotion}
                />
              )}
            </div>

            {codeOpen && (
              <CodePane
                step={exploreStep}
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
                onPublish={() => act({ type: "publish" })}
              />
            )}

            <form onSubmit={submit} className="col-start-1 row-start-3 min-w-0 shrink-0 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
              <MissionComposer
                tier="edit"
                project={unstarted ? PROJECT : null}
                contextUsage={unstarted ? undefined : Math.min(0.9, 0.06 + items.length * 0.02 + exploreStep * 0.04)}
                streaming={thinking || working || stage === "writing"}
                canSend={canSend}
                onSend={send}
                // The Intent bar shows its own branch: the git strip steps aside.
                branch={inIntent ? undefined : BASE_BRANCH}
                tools={
                  inIntent ? (
                    <span
                      title={t.intentModeTitle}
                      className="inline-flex h-8 shrink-0 select-none items-center gap-1.5 rounded-md border border-app-intent/40 px-2 text-[12px] font-medium text-app-fg motion-safe:animate-in fade-in zoom-in-95"
                    >
                      <Waves className="h-3.5 w-3.5 shrink-0 text-app-intent" aria-hidden="true" />
                      {/* Narrow replicas keep the mark; the name stays for assistive tech. */}
                      <span className="sr-only sm:not-sr-only">{INTENT}</span>
                    </span>
                  ) : undefined
                }
              >
                <label htmlFor={composerId} className="sr-only">
                  {t.composerLabel}
                </label>
                <input
                  id={composerId}
                  value={draft}
                  onChange={(event) => act({ type: "draft", text: event.target.value })}
                  placeholder={
                    inIntent ? t.placeholderIntent : unstarted ? t.placeholderNew : t.placeholderReply
                  }
                  autoComplete="off"
                  ref={composerRef}
                  className="h-10 w-full bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted"
                />
              </MissionComposer>
              {unstarted && (
                // Desktop MissionStarters: the composer's three moves and its two shortcuts.
                <div className="mt-3 flex flex-col items-center gap-2">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button type="button" onClick={() => starter({ type: "draft", text: `${draft}@` })} className={cn(STARTER, FOCUS)}>
                      <span aria-hidden="true" className="font-mono text-app-primary">
                        @
                      </span>
                      {t.starterReference}
                    </button>
                    <button type="button" onClick={() => starter({ type: "draft", text: `${draft}/` })} className={cn(STARTER, FOCUS, "[animation-delay:24ms]")}>
                      <span aria-hidden="true" className="font-mono text-app-highlight">
                        /
                      </span>
                      {t.starterAction}
                    </button>
                    {/* The app's starter writes the opening of a problem; here it writes the sample one, ready to send. */}
                    <button type="button" onClick={() => starter({ type: "type", step: TYPE_STEPS })} className={cn(STARTER, FOCUS, "[animation-delay:48ms]")}>
                      <Compass className="h-3 w-3 text-app-intent" aria-hidden="true" />
                      {t.starterPlan}
                    </button>
                  </div>
                  <p className="text-center text-[12px] text-app-muted" aria-hidden="true">
                    {t.homeHint}
                  </p>
                </div>
              )}
            </form>
          </div>

          {state.overlay === "changes" && <ChangesDialog step={exploreStep} onClose={() => act({ type: "closeOverlay" })} />}
          {state.overlay === "review" && (
            <ReviewPacket onClose={() => act({ type: "closeOverlay" })} onAccept={() => act({ type: "createPr" })} />
          )}
        </div>
      </AppWindow>
    </div>
    </TextContext.Provider>
  );
}
