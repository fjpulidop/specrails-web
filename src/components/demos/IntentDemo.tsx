import { useEffect, useId, useRef, useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import {
  Activity,
  Brain,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock,
  Compass,
  Copy,
  CornerDownLeft,
  Eye,
  FileDiff,
  FileText,
  FolderGit2,
  FolderTree,
  Gauge,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Info,
  ListTree,
  Maximize2,
  MoreVertical,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Trash2,
  Waves,
  X,
} from "lucide-react";
import { AppButton, AppWindow, LiveDot, RailTrack, StatusPill } from "@/components/demos/AppFrame";
import { useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Intent demo: a mission conversation where the agent agrees the meaning of a
 * request before building (the Intent card). Then the visitor either delegates
 * it to a spec, or explores it the way Specrails Desktop does:
 *
 *   Explore → the entry card ("Explore with the agent", Start exploring) →
 *   the Intent session: the code pane opens beside the conversation and files
 *   change live, while the run strip above the composer reads
 *   "Exploring · N files" with Pause / Resume, Hand off and a chevron that
 *   opens the Intent's panel (branch, changes, cost so far) →
 *   Hand off → "Ready to turn into a PR" and the one-line launch panel
 *   ("Rail 1 will turn your N changed files into a reviewed PR…", Change how,
 *   Not yet, Launch) → Launch → the rail's Intent hand-off run (writes the
 *   spec from the diff, verifies, reviews, files it) → "Your Intent is now a
 *   reviewed PR".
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

const EXPLORED_MESSAGE =
  "Both parts are on the Intent branch: Google sits next to email sign-in, and the theme follows the system. 24 tests pass. Hand off when you’re happy with it.";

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

/** What the agent does on each tick of the session (shown in the conversation). */
const ACTIVITY: ReadonlyArray<{ active: ReactNode; done: ReactNode }> = [
  { active: <>Editing <Mono>src/auth/google.ts</Mono></>, done: <>Edited <Mono>src/auth/google.ts</Mono></> },
  { active: <>Editing <Mono>src/pages/SignIn.tsx</Mono></>, done: <>Edited <Mono>src/pages/SignIn.tsx</Mono></> },
  { active: <>Editing <Mono>src/theme/system.ts</Mono></>, done: <>Edited <Mono>src/theme/system.ts</Mono></> },
  { active: <>Editing <Mono>src/theme/ThemeProvider.tsx</Mono></>, done: <>Edited <Mono>src/theme/ThemeProvider.tsx</Mono></> },
  { active: <>Editing <Mono>src/pages/SignUp.tsx</Mono></>, done: <>Edited <Mono>src/pages/SignUp.tsx</Mono></> },
  { active: <>Editing <Mono>src/auth/session.ts</Mono></>, done: <>Edited <Mono>src/auth/session.ts</Mono></> },
  { active: <>Writing <Mono>tests/auth/google.test.ts</Mono></>, done: <>Wrote <Mono>tests/auth/google.test.ts</Mono></> },
  { active: <>Running the tests…</>, done: <>Ran the tests · <span className="text-app-success">24 passed</span></> },
];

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

type Stage =
  | "idle" // empty mission, composer ready
  | "thinking" // first message sent
  | "intro" // agent said it wants to agree first
  | "card" // Intent card with two readings
  | "agreed" // a reading was picked: Explore / Delegate offered
  | "entry" // Explore: the entry confirmation, in place
  | "exploring" // Intent session open (working, done or paused)
  | "handoff" // Hand off: "Ready to turn into a PR" + the launch panel
  | "launching" // Launch pressed: handing off to the rail
  | "running" // the rail's Intent hand-off run
  | "delivered" // "Your Intent is now a reviewed PR"
  | "writing" // Delegate: the agent writes the spec
  | "verifying" // criteria checking off
  | "ready"; // spec Ready

type Item =
  | { kind: "user"; id: number; text: string }
  | { kind: "agent"; id: number; text: string }
  | { kind: "card"; id: number }
  | { kind: "activity"; id: number }
  | { kind: "run"; id: number }
  | { kind: "spec"; id: number };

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
  reviewOpen: boolean;
  prCreated: boolean;
  checked: number;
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
  | { type: "explore" }
  | { type: "cancelEntry" }
  | { type: "startExploring" }
  | { type: "exploreTick" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "togglePanel" }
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
  | { type: "toggleReview" }
  | { type: "createPr" }
  | { type: "delegate" }
  | { type: "specDrafted" }
  | { type: "verify" }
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
  reviewOpen: false,
  prCreated: false,
  checked: 0,
  pending: 0,
  replies: 0,
  nextId: 1,
};

function withItem(state: State, make: (id: number) => Item): State {
  return { ...state, items: [...state.items, make(state.nextId)], nextId: state.nextId + 1 };
}

const sessionStarted = (state: State) => state.items.some((item) => item.kind === "activity");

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
      return { ...withItem(state, (id) => ({ kind: "agent", id, text: INTRO })), stage: "intro" };
    case "card":
      if (state.stage !== "intro") return state;
      return { ...withItem(state, (id) => ({ kind: "card", id })), stage: "card" };
    case "choose":
      if (state.stage !== "card") return state;
      return { ...state, reading: action.reading, stage: "agreed" };
    case "explore":
      if (state.stage !== "agreed") return state;
      return { ...state, stage: "entry" };
    case "cancelEntry":
      if (state.stage !== "entry") return state;
      return { ...state, stage: "agreed" };
    case "startExploring":
      if (state.stage !== "entry") return state;
      return {
        ...withItem(state, (id) => ({ kind: "activity", id })),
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
      return exploreStep >= EXPLORE_TICKS ? withItem(next, (id) => ({ kind: "agent", id, text: EXPLORED_MESSAGE })) : next;
    }
    case "pause":
      if (state.stage !== "exploring" || state.paused) return state;
      return { ...state, paused: true };
    case "resume":
      if (state.stage !== "exploring" || !state.paused) return state;
      return { ...state, paused: false };
    case "togglePanel":
      if (state.stage !== "exploring" && state.stage !== "handoff") return state;
      return { ...state, panelOpen: !state.panelOpen };
    case "openCode":
      if (!sessionStarted(state)) return state;
      return { ...state, codeOpen: true };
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
      return { ...withItem(state, (id) => ({ kind: "run", id })), stage: "running", runStep: 0 };
    case "runTick": {
      if (state.stage !== "running") return state;
      const runStep = state.runStep + 1;
      return runStep >= RUN_STEPS.length ? { ...state, runStep: RUN_STEPS.length, stage: "delivered" } : { ...state, runStep };
    }
    case "toggleReview":
      if (state.stage !== "delivered") return state;
      return { ...state, reviewOpen: !state.reviewOpen };
    case "createPr":
      if (state.stage !== "delivered") return state;
      return { ...state, prCreated: true };
    case "delegate":
      if (state.stage !== "agreed") return state;
      return { ...withItem(state, (id) => ({ kind: "spec", id })), stage: "writing", checked: 0 };
    case "specDrafted":
      if (state.stage !== "writing") return state;
      return { ...state, stage: "verifying" };
    case "verify": {
      if (state.stage !== "verifying") return state;
      const checked = Math.min(CRITERIA.length, state.checked + 1);
      return { ...state, checked, stage: checked >= CRITERIA.length ? "ready" : "verifying" };
    }
    case "reply":
      if (state.pending === 0) return state;
      return {
        ...withItem(state, (id) => ({ kind: "agent", id, text: REPLIES[state.replies % REPLIES.length] })),
        pending: state.pending - 1,
        replies: state.replies + 1,
      };
  }
}

// Timings (ms). Script: typing 400–1800, send ~1950 (Thinking…), card ~3300,
// reading ~6200, Explore ~9000 (entry card), Start exploring ~10600, files
// change every 900 ms (paused 13800–15600), panel opened ~18800, done ~20100,
// Hand off ~21600, Launch ~24000, the rail run settles ~30400.
const TYPE_START = 400;
const TYPE_END = 1800;
const THINK_MS = 750;
const CARD_MS = 600;
const EXPLORE_TICK_MS = 900;
const LAUNCH_MS = 900;
const RUN_STEP_MS = 1100;
const WRITE_MS = 1000;
const VERIFY_MS = 850;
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
];

/** The follow-up a timed stage resolves to, and after how long. */
function timedStep(stage: Stage, exploreStep: number, paused: boolean): [number, Action] | null {
  switch (stage) {
    case "thinking":
      return [THINK_MS, { type: "intro" }];
    case "intro":
      return [CARD_MS, { type: "card" }];
    case "exploring":
      return paused || exploreStep >= EXPLORE_TICKS ? null : [EXPLORE_TICK_MS, { type: "exploreTick" }];
    case "launching":
      return [LAUNCH_MS, { type: "launched" }];
    case "running":
      return [RUN_STEP_MS, { type: "runTick" }];
    case "writing":
      return [WRITE_MS, { type: "specDrafted" }];
    case "verifying":
      return [VERIFY_MS, { type: "verify" }];
    case "idle":
    case "card":
    case "agreed":
    case "entry":
    case "handoff":
    case "delivered":
    case "ready":
      return null;
  }
}

// ─── Pieces ───────────────────────────────────────────────────────────────────

const ENTER = "motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300";
const STAGGER = ["", "[animation-delay:90ms]", "[animation-delay:180ms]", "[animation-delay:270ms]", "[animation-delay:360ms]", "[animation-delay:450ms]"];
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/60";
const PRIMARY =
  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md bg-app-primary px-2.5 text-[12px] font-semibold text-app-bg transition hover:brightness-110";
const QUIET =
  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-app-fg transition-colors hover:bg-app-surface";

function Mono({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[11.5px] text-app-soft">{children}</span>;
}

/** The Specrails mark (two rails, a travelling cyan→violet pill), as in the desktop RailMark. */
function RailMarkMini({ animate }: { animate: boolean }) {
  const grad = `intent-railmark-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="64 166 384 182" width={28} height={13} aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" className="[stop-color:hsl(var(--app-primary))]" />
          <stop offset="100%" className="[stop-color:hsl(var(--app-violet))]" />
        </linearGradient>
      </defs>
      <rect x="80" y="182" width="352" height="18" rx="9" className="fill-app-line/20" />
      <rect x="80" y="314" width="352" height="18" rx="9" className="fill-app-line/20" />
      <rect x={animate ? 80 : 304} y="220" width="128" height="72" rx="36" fill={`url(#${grad})`}>
        {animate && (
          <>
            <animate
              attributeName="x"
              values="80;304"
              keyTimes="0;1"
              calcMode="spline"
              keySplines="0.22 0.9 0.25 1"
              dur="1.4s"
              repeatCount="indefinite"
            />
            <animate attributeName="opacity" values="0;1;1" keyTimes="0;0.15;1" dur="1.4s" repeatCount="indefinite" />
          </>
        )}
      </rect>
    </svg>
  );
}

function Thinking({ animate }: { animate: boolean }) {
  return (
    <div role="status" className={cn("flex items-center gap-2 text-[12.5px] text-app-muted", ENTER)}>
      <RailMarkMini animate={animate} />
      Thinking…
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className={cn("flex justify-end", ENTER)}>
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm border border-app-line/10 bg-app-line/[0.06] px-3.5 py-2 text-[13px] leading-relaxed text-app-fg">
        {text}
      </p>
    </div>
  );
}

function AgentText({ text }: { text: string }) {
  return <p className={cn("max-w-[92%] break-words text-[13px] leading-relaxed text-app-fg", ENTER)}>{text}</p>;
}

function Section({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <div className="text-[11px] text-app-muted">{label}</div>
      {children}
    </div>
  );
}

const CHOICE =
  "group/choice flex min-w-0 flex-col gap-1.5 rounded-lg border border-app-line/10 bg-app-surface/50 p-2.5 text-left transition-colors";
const CHOICE_HINT =
  "mt-0.5 inline-flex items-center gap-1 text-[11px] text-app-primary opacity-0 transition-opacity group-hover/choice:opacity-100 group-focus-visible/choice:opacity-100 [@media(hover:none)]:opacity-100";

function ReadingTile({ label, reading, onPick }: { label: string; reading: Reading; onPick: (reading: Reading) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(reading)}
      className={cn(CHOICE, FOCUS, "cursor-pointer hover:border-app-primary/45 hover:bg-app-primary/[0.09]")}
    >
      <span className="text-[11px] text-app-muted">{label}</span>
      <span className="text-[13px] leading-snug text-app-fg">{READINGS[reading]}</span>
      <span aria-hidden="true" className={CHOICE_HINT}>
        <CornerDownLeft className="h-2.5 w-2.5" />
        Pick this reading
      </span>
    </button>
  );
}

function PathTile({
  icon: Icon,
  label,
  hint,
  chosen,
  enabled,
  onClick,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  hint: string;
  chosen: boolean;
  enabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      aria-pressed={chosen}
      className={cn(
        "flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors",
        FOCUS,
        chosen
          ? "border-app-intent/45 bg-app-intent/[0.08] text-app-fg"
          : enabled
            ? "border-app-line/15 bg-app-surface/50 text-app-fg hover:border-app-primary/45 hover:bg-app-primary/[0.06]"
            : "cursor-default border-app-line/10 bg-app-surface/30 text-app-muted",
      )}
    >
      <span className="flex w-full items-center gap-1.5 text-[12px] font-semibold">
        <Icon className={cn("h-3.5 w-3.5", chosen && "text-app-intent")} />
        {label}
        {chosen && <Check className="ml-auto h-3.5 w-3.5 text-app-intent motion-safe:animate-in zoom-in-50" aria-hidden="true" />}
      </span>
      <span className="text-[11.5px] leading-snug text-app-muted">{hint}</span>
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
        <span id={titleId} className="text-[13px] font-semibold text-app-fg">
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
        <p className="flex items-center gap-1.5 text-[11.5px] text-app-muted">
          <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
          {"The agent works with Claude and writes only in the Intent's copy."}
        </p>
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
              "inline-flex h-7 items-center gap-1.5 rounded-md bg-app-intent px-2.5 text-[12px] font-semibold text-app-bg transition hover:brightness-110",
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

function IntentCard({
  state,
  onChoose,
  onExplore,
  onCancelEntry,
  onStart,
  onDelegate,
}: {
  state: State;
  onChoose: (reading: Reading) => void;
  onExplore: () => void;
  onCancelEntry: () => void;
  onStart: () => void;
  onDelegate: () => void;
}) {
  const { reading, stage } = state;
  const inIntent = sessionStarted(state);
  const delegated = state.items.some((item) => item.kind === "spec");
  const pathsOpen = stage === "agreed";

  return (
    <section
      aria-label="Intent"
      className={cn("overflow-hidden rounded-xl border border-app-intent/25 bg-app-card/80 shadow-sm", ENTER)}
    >
      <div className="flex items-center gap-1.5 border-b border-app-line/10 bg-app-intent/[0.06] px-3.5 py-2 text-[12px] font-semibold text-app-intent">
        <Compass className="h-3 w-3" aria-hidden="true" />
        <span>Intent</span>
        <span
          key={reading ? "agreed" : "open"}
          className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-app-intent/30 px-2 py-0.5 text-[11px] font-medium motion-safe:animate-in fade-in zoom-in-95"
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-app-intent" />
          {reading ? "Agreed" : "2 open"}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <div className={cn("text-[14px] font-semibold leading-snug text-app-fg", ENTER, "fill-mode-both", STAGGER[0])}>
          {TITLE}
        </div>
        <Section label="Problem" className={cn(ENTER, "fill-mode-both", STAGGER[1])}>
          <p className="text-[13px] leading-snug text-app-fg">{PROBLEM}</p>
        </Section>
        <Section label="Outcome sought" className={cn(ENTER, "fill-mode-both", STAGGER[2])}>
          <p className="text-[13px] leading-snug text-app-fg">
            One-click Google sign-in, and a theme that follows the system automatically.
          </p>
        </Section>
        <Section label="How we will know" className={cn(ENTER, "fill-mode-both", STAGGER[3])}>
          <ul className="flex flex-col gap-0.5">
            {SIGNALS.map((signal) => (
              <li key={signal} className="flex items-start gap-1.5 text-[13px] leading-snug text-app-fg">
                <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-app-fg/30" />
                <span className="min-w-0">{signal}</span>
              </li>
            ))}
          </ul>
        </Section>

        {reading ? (
          <p className="text-[12px] leading-snug text-app-muted motion-safe:animate-in fade-in">
            Reading confirmed: {READINGS[reading]}
          </p>
        ) : (
          <>
            <div className={cn("grid gap-2 sm:grid-cols-2", ENTER, "fill-mode-both", STAGGER[4])}>
              <ReadingTile label="What I understood" reading="understood" onPick={onChoose} />
              <ReadingTile label="It could also mean" reading="alternative" onPick={onChoose} />
            </div>
            <div
              className={cn(
                "flex items-start gap-2 rounded-lg border border-app-primary/25 bg-app-primary/[0.07] px-2.5 py-2",
                ENTER,
                "fill-mode-both",
                STAGGER[5],
              )}
            >
              <CircleHelp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-app-primary">Which is it?</div>
                <div className="mt-0.5 text-[13px] leading-snug text-app-fg">{DISCRIMINATOR}</div>
              </div>
            </div>
          </>
        )}

        {reading && (
          <div
            role="group"
            aria-label="How do you want to continue?"
            className={cn("flex flex-col gap-2 border-t border-app-line/10 pt-2.5", ENTER)}
          >
            <div className="text-[11px] text-app-muted">How do you want to continue?</div>
            {inIntent ? (
              // Once the mission is in Intent, Explore occupies the whole paths block.
              <div className="flex items-center gap-1.5 rounded-lg border border-app-line/10 bg-app-surface/40 p-2.5 text-[11.5px] text-app-muted motion-safe:animate-in fade-in">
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
                  chosen={false}
                  enabled={pathsOpen}
                  onClick={onExplore}
                />
                <PathTile
                  icon={FileText}
                  label="Delegate"
                  hint="The agent writes the spec from this intent for you to review, then a rail builds it."
                  chosen={delegated}
                  enabled={pathsOpen}
                  onClick={onDelegate}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** The agent's work during the Intent session, as it streams into the conversation. */
function SessionActivity({ step, working, live }: { step: number; working: boolean; live: boolean }) {
  const shown = Math.min(ACTIVITY.length, step + (working ? 1 : 0));
  if (shown === 0) return null;
  return (
    <ul aria-label="Agent activity" className={cn("flex flex-col gap-1.5", ENTER)}>
      {ACTIVITY.slice(0, shown).map((row, i) => {
        const done = i < step;
        return (
          <li key={i} className={cn("flex min-w-0 items-center gap-2 text-[12.5px] text-app-fg", ENTER)}>
            <span className="flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
              {done ? (
                <Check key="done" className="h-3.5 w-3.5 text-app-success motion-safe:animate-in zoom-in-50" />
              ) : (
                <LiveDot key="live" tone="primary" live={live} />
              )}
            </span>
            <span className={cn("min-w-0 break-words", !done && "text-app-soft")}>{done ? row.done : row.active}</span>
          </li>
        );
      })}
    </ul>
  );
}

// ─── Code pane (Files) ───────────────────────────────────────────────────────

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
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-app-line/10 bg-app-surface/40 px-3">
        <span className="text-[12px] text-app-muted">Files</span>
        <span className="ml-auto flex items-center gap-1">
          <span className="rounded-md p-1 text-app-muted" aria-hidden="true">
            <Maximize2 className="h-3.5 w-3.5" />
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close code"
            title="Close code"
            className={cn("rounded-md p-1 text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1 border-b border-app-line/10 px-2 py-1.5 text-[11.5px]" aria-hidden="true">
        <span className="rounded-md bg-app-surface px-2 py-0.5 text-app-fg">Files</span>
        <span className="px-2 py-0.5 text-app-muted">Search</span>
        <span className="px-2 py-0.5 text-app-muted">Activity</span>
        <span className="ml-auto inline-flex min-w-0 items-center gap-1 truncate font-mono text-[11px] text-app-muted">
          <GitBranch className="h-3 w-3 shrink-0 text-app-intent" />
          <span className="truncate">{BRANCH}</span>
        </span>
      </div>

      <div className="flex shrink-0 flex-col border-b border-app-line/10">
        <div className="flex items-center gap-2 px-3 pb-1 pt-2 text-[11px] text-app-muted">
          <span className="rounded-full border border-app-intent/30 px-1.5 py-px text-app-intent">Touched by AI</span>
          <span className="tabular-nums">{total === 1 ? "1 AI-touched file" : `${total} AI-touched files`}</span>
        </div>
        <ul aria-label="AI-touched files" className="max-h-[132px] overflow-y-auto px-1.5 pb-1.5 [scrollbar-width:thin]">
          {files.length === 0 && <li className="px-1.5 py-1 text-[11.5px] text-app-muted">No AI-touched files yet.</li>}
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

// ─── Run strip (the Intent session bar) ──────────────────────────────────────

type MarkBadge = "working" | "idle" | "paused" | "review";

/** The Intent's mark: the Waves icon in the Intent color, the state's shape as a small badge. */
function IntentMark({ badge, live }: { badge: MarkBadge; live: boolean }) {
  return (
    <span className="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center text-app-intent" aria-hidden="true">
      <Waves className="h-3.5 w-3.5" />
      <span className="absolute -bottom-1 -right-1 inline-flex h-2.5 w-2.5 items-center justify-center rounded-full bg-app-card">
        {badge === "working" && <LiveDot tone="primary" live={live} small />}
        {badge === "idle" && <span className="h-1.5 w-1.5 rounded-full bg-app-primary" />}
        {badge === "paused" && (
          <span className="flex h-2 w-2 items-center justify-center rounded-full bg-app-warning text-app-bg">
            <Pause className="h-1.5 w-1.5" strokeWidth={4} />
          </span>
        )}
        {badge === "review" && <Eye className="h-2 w-2 text-app-info" strokeWidth={3} />}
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
          className={cn("inline-flex min-w-0 items-center gap-1 rounded-md px-1 py-0.5 font-mono text-[11.5px] text-app-fg hover:bg-app-surface", FOCUS)}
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
              <span className="text-app-success">+{num(totals.additions)}</span>
              <span className="text-app-danger">−{num(totals.deletions)}</span>
            </>
          )}
        </button>
      </PanelRow>
      <PanelRow label="Cost so far" className="flex-wrap">
        <span className="tabular-nums text-app-fg" title="Real cost of this Intent's turns, as billed by the provider">
          {totals.cost > 0 ? `${usd(totals.cost)}${totals.unpriced > 0 ? "*" : ""}` : "—"}
        </span>
        {totals.cost > 0 && totals.unpriced > 0 && (
          <span className="min-w-0 text-[11.5px] text-app-muted">* {partialNote(totals.unpriced)}</span>
        )}
      </PanelRow>
      {paused && (
        <p className="text-[11.5px] leading-4 text-app-muted">
          Paused. Your changes and the spec are kept; resume whenever you like.
        </p>
      )}
      <div className="flex items-center gap-1 pt-0.5">
        <span className="flex-1" aria-hidden="true" />
        <button
          type="button"
          disabled
          title="Discard (not available in this demo)"
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-app-muted opacity-60"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Discard
        </button>
      </div>
    </div>
  );
}

function Selector({ icon: Icon, label, value }: { icon: ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <span
      title={label}
      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-app-line/10 bg-app-surface/50 px-2 text-[12px] text-app-fg"
    >
      <Icon className="h-3.5 w-3.5 text-app-muted" aria-hidden="true" />
      <span className="sr-only">{label}: </span>
      {value}
      <ChevronDown className="h-3 w-3 text-app-muted" aria-hidden="true" />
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
        <p className="text-[11.5px] leading-4 text-app-muted">* {partialNote(totals.unpriced)}</p>
      )}
      <p className="flex items-center gap-1.5 text-[11.5px] text-app-muted">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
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
        <Info className="h-3.5 w-3.5 text-app-muted" aria-hidden="true" />
        <span className="min-w-0 flex-1" aria-hidden="true" />
        <button
          type="button"
          onClick={onNotYet}
          className={cn("rounded-md px-2 py-1 text-[12px] text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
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
        <p className="text-[11.5px] leading-4 tabular-nums text-app-muted">
          {filesLabel(totals.files)}
          {totals.files > 0 && (
            <>
              {" "}
              <span className="text-app-success">+{num(totals.additions)}</span>{" "}
              <span className="text-app-danger">−{num(totals.deletions)}</span>
            </>
          )}
          {" · "}
          {costWords}
        </p>
        <label className="flex items-start gap-2 text-[11.5px] leading-4 text-app-muted">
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
        <div className="flex flex-wrap items-center gap-1">
          <Selector icon={TrainFront} label="Rail" value={RAIL} />
          <Selector icon={Brain} label="Model" value="Sonnet 5.5" />
          <Selector icon={Gauge} label="Reasoning effort" value="High" />
        </div>
      </div>
    </div>
  );
}

function RunStrip({
  state,
  live,
  onTogglePanel,
  onPause,
  onResume,
  onHandOff,
  onNotYet,
  onLaunch,
  onToggleHow,
  onToggleCi,
  onViewChanges,
}: {
  state: State;
  live: boolean;
  onTogglePanel: () => void;
  onPause: () => void;
  onResume: () => void;
  onHandOff: () => void;
  onNotYet: () => void;
  onLaunch: () => void;
  onToggleHow: () => void;
  onToggleCi: () => void;
  onViewChanges: () => void;
}) {
  const panelId = useId();
  const { stage, exploreStep, paused, panelOpen, runStep, prCreated } = state;
  const totals = totalsAt(exploreStep);
  const working = stage === "exploring" && !paused && exploreStep < EXPLORE_TICKS;
  const expandable = stage === "exploring" || stage === "handoff";
  const inIntent = stage === "exploring" || stage === "handoff" || stage === "launching";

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

  const mark = inIntent ? (
    <IntentMark badge={stage === "handoff" ? "review" : paused ? "paused" : working || stage === "launching" ? "working" : "idle"} live={live} />
  ) : stage === "running" ? (
    <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center" aria-hidden="true">
      <LiveDot tone="primary" live={live} />
    </span>
  ) : (
    <Eye className="h-3.5 w-3.5 shrink-0 text-app-review" aria-hidden="true" />
  );

  const headlineEl = (
    <span key={headline} role="status" className="min-w-0 truncate motion-safe:animate-in fade-in duration-200">
      {headline}
    </span>
  );

  return (
    <section
      aria-label="Live runs"
      className="col-start-1 row-start-2 mx-3 mb-1 overflow-hidden rounded-xl border border-app-line/10 bg-app-card shadow-sm motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300 sm:mx-4"
    >
      {expandable && panelOpen && (
        <div id={panelId} className="max-h-[230px] overflow-y-auto border-b border-app-line/10 px-3 py-2.5 [scrollbar-width:thin]">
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
          ) : (
            <IntentPanel step={exploreStep} paused={paused} onViewChanges={onViewChanges} />
          )}
        </div>
      )}
      <div className="flex min-h-10 items-center gap-1 px-2 py-1.5">
        {expandable ? (
          <button
            type="button"
            onClick={onTogglePanel}
            aria-expanded={panelOpen}
            aria-controls={panelOpen ? panelId : undefined}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left text-[12.5px] text-app-fg transition-colors hover:bg-app-surface",
              FOCUS,
            )}
          >
            {mark}
            {headlineEl}
            <ChevronDown
              className={cn("h-3.5 w-3.5 shrink-0 text-app-muted transition-transform duration-200 motion-reduce:transition-none", panelOpen && "rotate-180")}
              aria-hidden="true"
            />
            <span className="sr-only">{panelOpen ? "Hide details" : "Show details"}</span>
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2 px-1.5 py-1 text-[12.5px] text-app-fg">
            {mark}
            {headlineEl}
            {stage === "launching" && (
              <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-8 rounded-full bg-app-fg/10 motion-safe:animate-pulse" />
                <span className="h-2 w-10 rounded-full bg-app-fg/10 motion-safe:animate-pulse" />
              </span>
            )}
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
        {stage === "handoff" && !panelOpen && (
          <button type="button" onClick={onLaunch} className={cn(PRIMARY, FOCUS)}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Launch
          </button>
        )}

        <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-app-line/15" />
        <span className="shrink-0 pr-1 text-[12px] text-app-muted">{inIntent ? "Intent" : RAIL}</span>
      </div>
    </section>
  );
}

// ─── The rail's run card (Intent hand-off) ───────────────────────────────────

function RunCard({
  stage,
  runStep,
  reviewOpen,
  prCreated,
  onReview,
  onCreatePr,
}: {
  stage: Stage;
  runStep: number;
  reviewOpen: boolean;
  prCreated: boolean;
  onReview: () => void;
  onCreatePr: () => void;
}) {
  const reviewId = useId();
  const settled = stage === "delivered";
  const chips = (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-[22px]">
      <span
        title="Loop: Intent hand-off"
        className="inline-flex min-w-0 max-w-[180px] items-center gap-1 rounded-full border border-app-line/15 bg-app-surface/60 px-2 py-0.5 text-[11px] text-app-muted"
      >
        <GitMerge className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
        <span className="min-w-0 truncate">Intent hand-off</span>
      </span>
      <span className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-full border border-app-line/15 bg-app-surface/60 px-2 py-0.5 text-[11px] text-app-muted">
        <span className="font-mono">#{SPEC_ID}</span>
        <span className="min-w-0 truncate text-app-soft">{TITLE}</span>
      </span>
      {prCreated && (
        <span className="inline-flex items-center gap-1 rounded-full border border-app-info/40 bg-app-info/10 px-2 py-0.5 font-mono text-[11px] text-app-info motion-safe:animate-in fade-in zoom-in-95">
          <GitPullRequest className="h-3 w-3" aria-hidden="true" />
          PR #{PR_NUMBER}
        </span>
      )}
    </div>
  );
  const railBadge = (
    <span className="shrink-0 rounded-full border border-app-line/15 bg-app-surface/60 px-2 py-0.5 text-[11px] font-medium text-app-muted">
      {RAIL}
    </span>
  );

  return (
    <section
      aria-label={`${RAIL} run`}
      className={cn("overflow-hidden rounded-xl border border-app-primary/25 bg-app-card px-3.5 py-3 shadow-sm text-[12px]", ENTER)}
    >
      {settled ? (
        <>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-app-review/40 bg-app-review/10 text-app-review" aria-hidden="true">
              {prCreated ? <GitPullRequest className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            </span>
            <span className="min-w-0 flex-1 basis-[12rem] truncate text-[13.5px] font-medium text-app-fg motion-safe:animate-in fade-in">
              Your Intent is now a reviewed PR
            </span>
            <span className="max-w-[140px] shrink truncate text-[11.5px] text-app-muted">{PROJECT}</span>
            {railBadge}
          </div>
          {chips}
          <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
            <AppButton variant="outline" onClick={onReview} aria-expanded={reviewOpen} aria-controls={reviewId} title="Open the plain-language review">
              Review
            </AppButton>
            {!prCreated && (
              <AppButton variant="primary" onClick={onCreatePr}>
                <GitPullRequest className="h-3.5 w-3.5" aria-hidden="true" />
                Create PR
              </AppButton>
            )}
          </div>
          <div id={reviewId} hidden={!reviewOpen} className="mt-2.5 rounded-lg border border-app-line/10 bg-app-surface/30 p-2.5">
            <div className="flex items-center gap-1.5 text-[11.5px] text-app-muted">
              <FileText className="h-3 w-3" aria-hidden="true" />
              <span className="font-mono">#{SPEC_ID}</span>
              <span>written from your changes</span>
              <span className="ml-auto tabular-nums text-app-success">
                {CRITERIA.length}/{CRITERIA.length} verified
              </span>
            </div>
            <ul aria-label="Acceptance criteria" className="mt-2 flex flex-col gap-1">
              {CRITERIA.map((criterion) => (
                <li key={criterion} className="flex items-start gap-2 text-[12px] leading-snug text-app-fg">
                  <span className="mt-px flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-app-success text-app-bg">
                    <Check className="h-2 w-2" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {criterion}
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <RailTrack running className="w-16 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-[13px] text-app-fg">Turning your Intent into a reviewed PR</span>
            <StatusPill tone="primary">Running</StatusPill>
            {railBadge}
          </div>
          <div className="mt-1 flex items-center pl-[22px]">
            <span key={runStep} className="inline-flex min-w-0 items-center gap-1 truncate text-[12px] text-app-muted motion-safe:animate-in fade-in">
              <Activity className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
              <span className="truncate">{RUN_STEPS[Math.min(runStep, RUN_STEPS.length - 1)]}</span>
            </span>
          </div>
          {chips}
        </>
      )}
    </section>
  );
}

// ─── Delegate: the spec sheet ────────────────────────────────────────────────

function SpecSheet({ stage, checked, live }: { stage: Stage; checked: number; live: boolean }) {
  if (stage === "writing") {
    return (
      <span
        role="status"
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full border border-app-violet/30 bg-app-violet/10 px-2.5 py-1 text-[12px] text-app-violet",
          ENTER,
        )}
      >
        <LiveDot tone="violet" live={live} small />
        <FileText className="h-3 w-3" aria-hidden="true" />
        Writing the spec…
      </span>
    );
  }
  const ready = stage === "ready";
  return (
    <section
      aria-label={`Spec #${SPEC_ID}`}
      className="overflow-hidden rounded-xl border border-app-line/10 bg-app-card shadow-sm motion-safe:animate-in fade-in slide-in-from-bottom-4 duration-500"
    >
      <div className="flex items-start gap-3 px-4 pt-3.5">
        <div className="min-w-0">
          <div className="font-mono text-[11px] text-app-muted">#{SPEC_ID}</div>
          <h4 className="text-[14px] font-semibold leading-snug text-app-fg">{TITLE}</h4>
        </div>
        <StatusPill
          key={ready ? "ready" : "draft"}
          tone={ready ? "success" : "violet"}
          className="ml-auto mt-0.5 motion-safe:animate-in fade-in zoom-in-95"
        >
          {ready ? "Ready" : "Draft"}
        </StatusPill>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 px-4">
        <span className="inline-flex items-center gap-1 rounded-md border border-app-line/10 bg-app-surface/60 px-2 py-0.5 text-[11px] text-app-soft">
          <FolderGit2 className="h-3 w-3 text-app-muted" aria-hidden="true" />
          Repos: web · api
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-app-line/10 bg-app-surface/60 px-2 py-0.5 text-[11px] text-app-soft">
          <Repeat className="h-3 w-3 text-app-muted" aria-hidden="true" />
          Implement
        </span>
      </div>
      <div className="px-4 pb-3.5 pt-3">
        <div className="flex items-center justify-between text-[11px] text-app-muted">
          <span>Acceptance criteria</span>
          <span className={cn("tabular-nums transition-colors", ready && "text-app-success")}>
            {checked}/{CRITERIA.length} verified
          </span>
        </div>
        <RailTrack running={false} progress={checked / CRITERIA.length} className="mt-1.5" />
        <ul className="mt-2.5 flex flex-col gap-1.5" aria-label="Acceptance criteria">
          {CRITERIA.map((criterion, i) => {
            const ok = i < checked;
            return (
              <li key={criterion} className="flex items-start gap-2 text-[12.5px] leading-snug">
                {ok ? (
                  <span
                    key="ok"
                    className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-app-success text-app-bg ring-2 ring-app-success/25 motion-safe:animate-in zoom-in-50 duration-300"
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                ) : (
                  <span key="todo" className="mt-px h-4 w-4 shrink-0 rounded-full border border-app-line/20" />
                )}
                <span className={cn("min-w-0 transition-colors duration-300", ok ? "text-app-fg" : "text-app-muted")}>
                  {criterion}
                  <span className="sr-only">{ok ? " (verified)" : " (not verified yet)"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Composer({
  draft,
  intent,
  onDraft,
  onSubmit,
}: {
  draft: string;
  /** While an Intent session is open: the composer's Intent chip and placeholder. */
  intent: boolean;
  onDraft: (text: string) => void;
  onSubmit: () => void;
}) {
  const id = useId();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={submit} className="col-start-1 row-start-3 shrink-0 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
      <div className="rounded-[14px] border border-app-line/10 bg-app-card px-3 pb-2 pt-2.5 transition-colors focus-within:border-app-primary/40 focus-within:ring-2 focus-within:ring-app-primary/20">
        <label htmlFor={id} className="sr-only">
          Message the agent
        </label>
        <input
          id={id}
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          placeholder={intent ? "Tell the agent what to build on this branch…" : "Reply, or @ to reference…"}
          autoComplete="off"
          className="w-full bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted"
        />
        <div className="mt-2.5 flex items-center gap-3 text-[12px]">
          <span aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-3">
            <Plus className="h-4 w-4 shrink-0 text-app-muted" />
            {intent ? (
              <span className="flex items-center gap-1 text-app-intent">
                <Waves className="h-3.5 w-3.5" />
                Intent
              </span>
            ) : (
              <span className="flex items-center gap-1 text-app-info">
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </span>
            )}
            <span className="hidden items-center gap-1 text-app-muted sm:flex">
              <ListTree className="h-3.5 w-3.5" />
              Processes
            </span>
            <span className="ml-auto flex items-center gap-1 whitespace-nowrap text-app-fg">
              Sonnet 5.5 <span className="text-app-muted">High</span>
              <ChevronDown className="h-3 w-3 text-app-muted" />
            </span>
          </span>
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim()}
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-app-primary text-app-bg transition",
              "hover:brightness-110 disabled:bg-app-primary/20 disabled:text-app-primary",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-app-card",
            )}
          >
            <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

export default function IntentDemo() {
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const { stage, items, exploreStep, paused, runStep, checked, pending, replies, codeOpen } = state;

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
  }, [stage, exploreStep, paused, runStep, checked, dispatch]);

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

  const thinking = stage === "thinking" || pending > 0;
  const started = sessionStarted(state);
  const inIntent = stage === "exploring" || stage === "handoff" || stage === "launching";
  const stripShown = started && stage !== "writing" && stage !== "verifying" && stage !== "ready";
  const working = stage === "exploring" && !paused && exploreStep < EXPLORE_TICKS;

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Interactive demo: the agent agrees an intent with you, then you explore it in an Intent session or delegate it to a spec"
    >
      <AppWindow mission="Google sign-in">
        <div className="flex h-[540px] flex-col md:h-[560px]">
          <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-app-line/10 px-4 text-[13px]">
            <span className="hidden shrink-0 text-app-muted sm:inline">{PROJECT}</span>
            <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-app-muted sm:inline" aria-hidden="true" />
            <span className="min-w-0 truncate text-app-fg">{TITLE}</span>
            {inIntent && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-app-intent/30 px-1.5 py-px text-[11px] text-app-intent motion-safe:animate-in fade-in">
                <Waves className="h-3 w-3" aria-hidden="true" />
                In Intent
              </span>
            )}
            <span className="ml-auto flex shrink-0 items-center gap-1">
              {started && (
                <button
                  type="button"
                  onClick={() => act(codeOpen ? { type: "closeCode" } : { type: "openCode" })}
                  aria-pressed={codeOpen}
                  aria-label="Files"
                  title="Files"
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] transition-colors",
                    FOCUS,
                    codeOpen ? "bg-app-surface text-app-fg" : "text-app-muted hover:bg-app-surface hover:text-app-fg",
                  )}
                >
                  <FolderTree className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Files</span>
                </button>
              )}
              <MoreVertical className="h-4 w-4 text-app-muted" aria-hidden="true" />
            </span>
          </div>

          <div
            ref={bodyRef}
            className={cn(
              "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto_auto]",
              split ? "grid-cols-[minmax(0,1fr)_44%]" : "grid-cols-1",
            )}
          >
            <div
              ref={scrollRef}
              role="log"
              aria-label="Mission conversation"
              className="col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto px-3 py-4 [scrollbar-width:thin] sm:px-4 [&>*]:shrink-0"
            >
              {stage === "idle" && items.length === 0 && (
                <div className="m-auto flex max-w-sm flex-col items-center gap-3 py-6 text-center">
                  <Compass className="h-5 w-5 text-app-intent" aria-hidden="true" />
                  <p className="text-[13px] text-app-muted">Describe what you want. The agent agrees the intent before building.</p>
                  <button
                    type="button"
                    onClick={() => act({ type: "submit", text: FIRST_MESSAGE })}
                    className={cn(
                      "inline-flex items-start gap-2 rounded-xl border border-app-line/15 bg-app-card px-3 py-2 text-left text-[12.5px] text-app-fg transition-colors hover:border-app-primary/50 hover:bg-app-primary/[0.06]",
                      FOCUS,
                    )}
                  >
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
                    <span>
                      <span className="sr-only">Try: </span>
                      {FIRST_MESSAGE}
                    </span>
                  </button>
                </div>
              )}

              {items.map((item) => {
                switch (item.kind) {
                  case "user":
                    return <UserBubble key={item.id} text={item.text} />;
                  case "agent":
                    return <AgentText key={item.id} text={item.text} />;
                  case "card":
                    return (
                      <IntentCard
                        key={item.id}
                        state={state}
                        onChoose={(reading) => act({ type: "choose", reading })}
                        onExplore={() => act({ type: "explore" })}
                        onCancelEntry={() => act({ type: "cancelEntry" })}
                        onStart={() => act({ type: "startExploring" })}
                        onDelegate={() => act({ type: "delegate" })}
                      />
                    );
                  case "activity":
                    return <SessionActivity key={item.id} step={exploreStep} working={working} live={!reducedMotion} />;
                  case "run":
                    return (
                      <RunCard
                        key={item.id}
                        stage={stage}
                        runStep={runStep}
                        reviewOpen={state.reviewOpen}
                        prCreated={state.prCreated}
                        onReview={() => act({ type: "toggleReview" })}
                        onCreatePr={() => act({ type: "createPr" })}
                      />
                    );
                  case "spec":
                    return <SpecSheet key={item.id} stage={stage} checked={checked} live={!reducedMotion} />;
                }
              })}

              {thinking && <Thinking animate={!reducedMotion} />}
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

            {stripShown && (
              <RunStrip
                state={state}
                live={!reducedMotion}
                onTogglePanel={() => act({ type: "togglePanel" })}
                onPause={() => act({ type: "pause" })}
                onResume={() => act({ type: "resume" })}
                onHandOff={() => act({ type: "handOff" })}
                onNotYet={() => act({ type: "notYet" })}
                onLaunch={() => act({ type: "launch" })}
                onToggleHow={() => act({ type: "toggleHow" })}
                onToggleCi={() => act({ type: "toggleCi" })}
                onViewChanges={() => act({ type: "openCode" })}
              />
            )}

            <Composer
              draft={state.draft}
              intent={inIntent}
              onDraft={(text) => act({ type: "draft", text })}
              onSubmit={() => act({ type: "submit" })}
            />
          </div>
        </div>
      </AppWindow>
    </div>
  );
}
