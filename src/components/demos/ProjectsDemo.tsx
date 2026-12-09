import { useEffect, useId, useRef, useState, type ComponentType, type FormEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  Code2,
  Compass,
  FileText,
  Flag,
  Folder,
  FolderGit2,
  FolderOpen,
  Gauge,
  GitBranch,
  Github,
  Hammer,
  Home,
  Layers,
  ListChecks,
  Loader2,
  MessageSquare,
  MessagesSquare,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  SendHorizontal,
  Sparkles,
  Wand2,
  Waves,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { AppButton, AppWindow, LiveDot, RailTrack, StatusPill } from "@/components/demos/AppFrame";
import { MissionComposer } from "@/components/demos/MissionComposer";
import { useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Projects demo: how a project gets into Specrails Desktop. "Add project" (the
 * sidebar row under the project list) opens the chooser with its three modes:
 *
 *   Talk it through in a mission → a Home mission whose agent finds the
 *   repositories that fit and proposes one "Workspace for this work" card;
 *   approving it clones / reuses / creates the repositories and the project,
 *   then the conversation carries on with an Intent card.
 *
 *   Existing project → the wide form (prerequisites, path, Clone from GitHub,
 *   display name, multi-repository setup) → toast + the new sidebar row,
 *   which shows "Setting up workspace…" until the silent setup settles.
 *
 *   New project → the Project Builder: a short interview fills the Blueprint,
 *   "Approve & generate specs" writes the Milestone-1 specs, "Create specs"
 *   swaps the conversation for the commit form (same column, not a modal), the
 *   creation steps tick, then "Project created" with the Milestone-1 launch.
 *
 * Strings are the desktop app's English locale. The autoplay script walks the
 * mission mode; every mode is reachable by clicking.
 */

// ─── Sample data ──────────────────────────────────────────────────────────────

interface Project {
  key: number;
  name: string;
  path: string;
  setup: "running" | "done";
  /** The mission pinned to this project (shown nested in the sidebar). */
  mission?: string;
  /** Backlog size shown under the greeting ("6 to do"); the Builder inserts the Milestone-1 specs. */
  todo?: number;
}

const BASE_PROJECTS: Project[] = [
  { key: 1, name: "my-saas-app", path: "~/code/my-saas-app", setup: "done" },
  { key: 2, name: "shop-web", path: "~/code/shop-web", setup: "done" },
];

// Existing project
const BROWSED_PATH = "/Users/me/code/billing-service";
const CLONE_URL = "https://github.com/your-org/billing-service";
const CLONE_DEST = "/Users/me/projects/billing-service";

// Project Builder
const IDEA = "An app that splits household chores fairly between flatmates";
const PRODUCT = "Chore Board";
const Q1 = { text: "Nice idea. Who shares the chores: flatmates, or a family with kids?", options: ["Flatmates", "A family with kids"] } as const;
const Q2 = {
  text: "Got it. Should it be a web app everyone opens on their phone, or a native mobile app?",
  options: ["Web app", "Native mobile app"],
} as const;
const ASSUMPTIONS = ["One shared household per account", "Email sign-in links, no passwords", "Reminders by email first, push later"] as const;

interface BlueprintSpec {
  title: string;
  summary: string;
  priority: "high" | "medium" | "low";
  criteria: number;
  label?: string;
  buildsOn?: number;
}

const M1_SPECS: BlueprintSpec[] = [
  { title: "Scaffold the app and API", summary: "Project skeleton, database, CI and a health check.", priority: "high", criteria: 7, label: "scaffold" },
  { title: "Households and email sign-in", summary: "Create a household and invite the others by email link.", priority: "high", criteria: 8, buildsOn: 1 },
  { title: "Create and edit chores", summary: "Name, how often, and how long each chore takes.", priority: "high", criteria: 7, buildsOn: 2 },
  { title: "Weekly rotation", summary: "Chores rotate every week, balanced by effort.", priority: "medium", criteria: 9, buildsOn: 3 },
  { title: "Tick off and history", summary: "Mark a chore done and see the last weeks.", priority: "medium", criteria: 6, buildsOn: 3 },
  { title: "Fairness summary", summary: "Who did what this month, at a glance.", priority: "low", criteria: 6, buildsOn: 4 },
];

const GEN_DONE = 6;
const GEN_REPLY = "All six Milestone-1 specs are written in full and the audit found no issues. Create the specs when you’re ready.";

const CREATE_STEPS = [
  "Create project folder",
  "Initialize git repository + README",
  "Assemble the Specrails workspace (offline)",
  "Write the blueprint",
  "Insert Milestone-1 specs",
  "Register the project",
] as const;
const GITHUB_STEP = "Create GitHub repository";

// Mission
const MISSION_MESSAGE = "Add checkout to the shop: the web storefront and the API both need changes.";
const MISSION_TITLE = "Checkout for the shop";
const OPENING_STEPS = [
  { icon: Search, title: "I look for the code", hint: "In your Specrails projects, your GitHub, or wherever you tell me." },
  { icon: FolderGit2, title: "I prepare the repositories", hint: "Cloned, reused, or created from scratch." },
  { icon: Rocket, title: "We get to work", hint: "Your project ready in Specrails, and we keep going here." },
] as const;

const SEARCH_ROWS = [
  { active: "Looking in your Specrails projects…", done: "Found shop-web in your Specrails projects" },
  { active: "Searching your GitHub…", done: "Found shop-api on your GitHub" },
  { active: "Looking for a payments service…", done: "No payments service yet: I’ll propose a new one" },
] as const;

type RepoId = "web" | "api" | "payments";

interface PlanRepo {
  id: RepoId;
  name: string;
  /** Mono URL or path; null for a new repository. */
  source: string | null;
  why: string;
  action: "registered" | "clone" | "new_repository";
  destination?: string;
}

const PLAN_REASON = "Checkout spans the storefront and the API; payment confirmation gets its own small service.";
const PLAN_REPOS: PlanRepo[] = [
  { id: "web", name: "shop-web", source: "~/code/shop-web", why: "The storefront: cart and checkout pages live here.", action: "registered" },
  {
    id: "api",
    name: "shop-api",
    source: "https://github.com/your-org/shop-api",
    why: "Orders and stock: checkout needs an orders endpoint.",
    action: "clone",
    destination: "~/repos/shop-api",
  },
  {
    id: "payments",
    name: "shop-payments",
    source: null,
    why: "A small worker that confirms payments, apart from the API.",
    action: "new_repository",
    destination: "~/repos/shop-payments",
  },
];

const REPLY = "Noted. I’ll keep that in mind as we go.";

// ─── State machine ────────────────────────────────────────────────────────────

type Surface = "home" | "builder" | "mission";
type Modal = null | "chooser" | "existing" | "clone";

type BuilderStage = "hero" | "thinking" | "asking" | "approve" | "generating" | "ready";
type BItem =
  | { kind: "user"; id: number; text: string }
  | { kind: "agent"; id: number; text: string; options?: readonly string[] }
  | { kind: "surprise"; id: number }
  | { kind: "approve"; id: number }
  | { kind: "gen"; id: number };

interface BuilderState {
  stage: BuilderStage;
  /** Interview turns answered: 0 none, 1 product, 2 core flow, 3 every dimension. */
  turn: number;
  items: BItem[];
  draft: string;
  audience: string | null;
  platform: string | null;
  approved: boolean;
  /** 0 not started · 1 outline · 2–4 writing two specs each · 5 audit · 6 done. */
  gen: number;
  /** Narrow screens: Blueprint shown instead of the chat. */
  showPanel: boolean;
  name: string;
  location: string | null;
  claude: boolean;
  codex: boolean;
  github: boolean;
  /** The commit form / creation progress / done screen replaces the conversation. */
  commit: boolean;
  /** -1 the form; 0…n-1 the running step; n created. */
  createStep: number;
  continueAuto: boolean;
  /** The project this Builder session created. */
  created: number | null;
  /** Milestone 1 was launched from the done screen. */
  launched: boolean;
}

type MissionStage =
  | "opening"
  | "thinking"
  | "searching"
  | "planLoading"
  | "plan"
  | "applying"
  | "continuing"
  | "intent"
  | "chosen"
  | "dismissed";
type MItem =
  | { kind: "user"; id: number; text: string }
  | { kind: "agent"; id: number; text: string }
  | { kind: "search"; id: number }
  | { kind: "plan"; id: number }
  | { kind: "intent"; id: number };

interface MissionState {
  stage: MissionStage;
  items: MItem[];
  draft: string;
  search: number;
  include: Record<RepoId, boolean>;
  destinations: Record<RepoId, string>;
  projectName: string;
  percent: number;
  path: "explore" | "delegate" | null;
  /** The project the mission is pinned to, once the workspace is ready. */
  project: number | null;
  pending: number;
}

interface State {
  surface: Surface;
  modal: Modal;
  projects: Project[];
  active: number;
  nextKey: number;
  toast: { id: number; text: string } | null;
  path: string;
  displayName: string;
  adding: boolean;
  prereqChecking: boolean;
  cloneUrl: string;
  cloneDest: string;
  cloning: boolean;
  /** The clone dialog was opened from "Additional folders". */
  cloneExtra: boolean;
  /** Additional folders of the existing-project form. */
  folders: string[];
  b: BuilderState;
  m: MissionState;
  nextId: number;
}

const INITIAL_BUILDER: BuilderState = {
  stage: "hero",
  turn: 0,
  items: [],
  draft: "",
  audience: null,
  platform: null,
  approved: false,
  gen: 0,
  showPanel: false,
  name: PRODUCT,
  location: null,
  claude: true,
  codex: false,
  github: false,
  commit: false,
  createStep: -1,
  continueAuto: true,
  created: null,
  launched: false,
};

const INITIAL_MISSION: MissionState = {
  stage: "opening",
  items: [],
  draft: "",
  search: 0,
  include: { web: true, api: true, payments: true },
  destinations: { web: "", api: "~/repos/shop-api", payments: "~/repos/shop-payments" },
  projectName: "shop",
  percent: 0,
  path: null,
  project: null,
  pending: 0,
};

const INITIAL: State = {
  surface: "home",
  modal: null,
  projects: BASE_PROJECTS,
  active: 1,
  nextKey: 3,
  toast: null,
  path: "",
  displayName: "",
  adding: false,
  prereqChecking: false,
  cloneUrl: CLONE_URL,
  cloneDest: CLONE_DEST,
  cloning: false,
  cloneExtra: false,
  folders: [],
  b: INITIAL_BUILDER,
  m: INITIAL_MISSION,
  nextId: 1,
};

type Action =
  | { type: "openChooser" }
  | { type: "closeModal" }
  | { type: "chooseExisting" }
  | { type: "chooseNew" }
  | { type: "chooseMission" }
  | { type: "selectProject"; key: number }
  | { type: "openMission" }
  | { type: "setPath"; value: string }
  | { type: "setName"; value: string }
  | { type: "setFolders"; value: string[] }
  | { type: "browse" }
  | { type: "refreshPrereq" }
  | { type: "prereqDone" }
  | { type: "openClone"; extra?: boolean }
  | { type: "setCloneUrl"; value: string }
  | { type: "setCloneDest"; value: string }
  | { type: "chooseParent" }
  | { type: "clone" }
  | { type: "cloned" }
  | { type: "backToExisting" }
  | { type: "add" }
  | { type: "added" }
  | { type: "settle"; key: number }
  | { type: "hideToast"; id: number }
  | { type: "bDraft"; text: string }
  | { type: "bSubmit"; text?: string }
  | { type: "bSurprise" }
  | { type: "bReply" }
  | { type: "bApprove" }
  | { type: "bGen" }
  | { type: "bPanel"; show: boolean }
  | { type: "createSpecs" }
  | { type: "cBack" }
  | { type: "cName"; value: string }
  | { type: "cLocation"; value: string }
  | { type: "cProvider"; id: "claude" | "codex" }
  | { type: "cGithub" }
  | { type: "cCreate" }
  | { type: "cTick" }
  | { type: "cAuto" }
  | { type: "launchM1" }
  | { type: "openProject" }
  | { type: "mType"; count: number }
  | { type: "mDraft"; text: string }
  | { type: "mSubmit"; text?: string }
  | { type: "mFound" }
  | { type: "mSearch" }
  | { type: "mPlanReady" }
  | { type: "mToggle"; id: RepoId }
  | { type: "mDest"; id: RepoId; value: string }
  | { type: "mName"; value: string }
  | { type: "mApprove" }
  | { type: "mDismiss" }
  | { type: "mApplyTick" }
  | { type: "mIntent" }
  | { type: "mChoose"; path: "explore" | "delegate" }
  | { type: "mReply" };

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";

const basename = (path: string) => path.split(/[\\/]/).filter(Boolean).pop() ?? "";

const createSteps = (github: boolean): readonly string[] => (github ? [...CREATE_STEPS, GITHUB_STEP] : CREATE_STEPS);

const commitLocation = (b: BuilderState) => b.location ?? `~/projects/${slug(b.name)}`;

function addProject(state: State, project: Omit<Project, "key">): State {
  const key = state.nextKey;
  return { ...state, projects: [...state.projects, { ...project, key }], active: key, nextKey: key + 1 };
}

function bItem(state: State, make: (id: number) => BItem, patch: Partial<BuilderState> = {}): State {
  return { ...state, b: { ...state.b, ...patch, items: [...state.b.items, make(state.nextId)] }, nextId: state.nextId + 1 };
}

function mItem(state: State, make: (id: number) => MItem, patch: Partial<MissionState> = {}): State {
  return { ...state, m: { ...state.m, ...patch, items: [...state.m.items, make(state.nextId)] }, nextId: state.nextId + 1 };
}

const included = (m: MissionState) => PLAN_REPOS.filter((repo) => m.include[repo.id]);

function builderReply(state: State): State {
  const { b } = state;
  if (b.turn === 0) return bItem(state, (id) => ({ kind: "agent", id, text: Q1.text, options: Q1.options }), { stage: "asking", turn: 1 });
  if (b.turn === 1)
    return bItem(state, (id) => ({ kind: "agent", id, text: Q2.text, options: Q2.options }), { stage: "asking", turn: 2 });
  if (b.turn === 2) {
    const mobile = b.platform === "Native mobile app";
    const audience = b.audience === "A family with kids" ? "families" : "flatmates";
    const text = `Here’s my proposal: ${PRODUCT}, a ${mobile ? "mobile app" : "web app"} where ${audience} add chores, rotate them weekly and tick them off. TypeScript, ${mobile ? "React Native" : "React"} and SQLite, in 3 milestones. The assumptions are in the blueprint.`;
    const next = bItem(state, (id) => ({ kind: "agent", id, text }), { turn: 3 });
    return bItem(next, (id) => ({ kind: "approve", id }), { stage: "approve" });
  }
  return bItem(state, (id) => ({ kind: "agent", id, text: "Updated the blueprint. Approve it when it looks right." }), { stage: "approve" });
}

function reducer(state: State, action: Action): State {
  const { b, m } = state;
  switch (action.type) {
    // ── Chooser ──
    case "openChooser":
      return { ...state, modal: "chooser" };
    case "closeModal":
      if (state.adding || state.cloning) return state;
      if (state.modal === "clone") return { ...state, modal: "existing" };
      return { ...state, modal: null };
    case "chooseExisting":
      if (state.modal !== "chooser") return state;
      return { ...state, modal: "existing", path: "", displayName: "", folders: [], cloneUrl: CLONE_URL, cloneDest: CLONE_DEST };
    case "chooseNew":
      if (state.modal !== "chooser") return state;
      return { ...state, modal: null, surface: "builder", b: INITIAL_BUILDER };
    case "chooseMission":
      if (state.modal !== "chooser") return state;
      return { ...state, modal: null, surface: "mission", m: INITIAL_MISSION };
    case "selectProject":
      return { ...state, surface: "home", active: action.key };
    case "openMission":
      return m.project === null && m.items.length === 0 ? state : { ...state, surface: "mission" };

    // ── Existing project ──
    case "setPath":
      return { ...state, path: action.value };
    case "setName":
      return { ...state, displayName: action.value };
    case "setFolders":
      return { ...state, folders: action.value };
    case "browse":
      // The native picker ("Select project folder") also pre-fills the display name.
      return { ...state, path: BROWSED_PATH, displayName: state.displayName || basename(BROWSED_PATH) };
    case "refreshPrereq":
      return { ...state, prereqChecking: true };
    case "prereqDone":
      return { ...state, prereqChecking: false };
    case "openClone":
      if (state.modal !== "existing" || state.adding) return state;
      return { ...state, modal: "clone", cloneExtra: !!action.extra };
    case "setCloneUrl":
      return { ...state, cloneUrl: action.value };
    case "setCloneDest":
      return { ...state, cloneDest: action.value };
    case "chooseParent":
      return { ...state, cloneDest: `/Users/me/projects/${basename(state.cloneUrl) || "repo"}` };
    case "clone":
      if (state.modal !== "clone" || !state.cloneUrl.trim() || !state.cloneDest.trim()) return state;
      return { ...state, cloning: true };
    case "cloned":
      if (!state.cloning) return state;
      // Cloned from "Additional folders": the checkout joins that list instead of the project path.
      if (state.cloneExtra) return { ...state, cloning: false, modal: "existing", folders: [...state.folders, state.cloneDest.trim()] };
      return { ...state, cloning: false, modal: "existing", path: state.cloneDest.trim() };
    case "backToExisting":
      if (state.cloning) return state;
      return { ...state, modal: "existing" };
    case "add":
      if (state.modal !== "existing" || state.adding || state.prereqChecking || !state.path.trim()) return state;
      return { ...state, adding: true };
    case "added": {
      if (!state.adding) return state;
      const path = state.path.trim();
      const name = state.displayName.trim() || basename(path) || "my-project";
      const next = addProject({ ...state, adding: false, modal: null, surface: "home" }, { name, path, setup: "running" });
      return { ...next, toast: { id: state.nextId, text: `Project "${name}" registered` }, nextId: state.nextId + 1 };
    }
    case "settle":
      return { ...state, projects: state.projects.map((p) => (p.key === action.key ? { ...p, setup: "done" } : p)) };
    case "hideToast":
      return state.toast?.id === action.id ? { ...state, toast: null } : state;

    // ── Project Builder ──
    case "bDraft":
      return { ...state, b: { ...b, draft: action.text } };
    case "bSubmit": {
      const text = (action.text ?? b.draft).trim();
      if (!text || b.commit || b.stage === "thinking" || b.stage === "generating") return state;
      const patch: Partial<BuilderState> = { draft: "", stage: "thinking" };
      if (b.turn === 1) patch.audience = text;
      if (b.turn === 2) patch.platform = text;
      return bItem(state, (id) => ({ kind: "user", id, text }), patch);
    }
    case "bSurprise": {
      // From the composer pill or the decision card: the decision stays in the thread as a settled card.
      if (b.stage !== "hero" && b.stage !== "asking") return state;
      const text =
        "Here’s a blueprint I’d build: Chore Board, a web app where flatmates add chores, rotate them weekly and tick them off. TypeScript, React and SQLite, in 3 milestones.";
      const next = bItem(state, (id) => ({ kind: "surprise", id }), { draft: "", platform: null });
      const proposal = bItem(next, (id) => ({ kind: "agent", id, text }), { turn: 3 });
      return bItem(proposal, (id) => ({ kind: "approve", id }), { stage: "approve" });
    }
    case "bReply":
      return b.stage === "thinking" ? builderReply(state) : state;
    case "bApprove":
      if (b.stage !== "approve") return state;
      return bItem(state, (id) => ({ kind: "gen", id }), { stage: "generating", approved: true, gen: 1 });
    case "bGen": {
      if (b.stage !== "generating") return state;
      const gen = Math.min(GEN_DONE, b.gen + 1);
      if (gen < GEN_DONE) return { ...state, b: { ...b, gen } };
      return bItem(state, (id) => ({ kind: "agent", id, text: GEN_REPLY }), { gen, stage: "ready" });
    }
    case "bPanel":
      return { ...state, b: { ...b, showPanel: action.show } };
    case "createSpecs":
      if (b.stage !== "ready" || b.commit) return state;
      return { ...state, b: { ...b, commit: true, createStep: -1, showPanel: false } };
    case "cBack":
      if (!b.commit || b.createStep !== -1) return state;
      return { ...state, b: { ...b, commit: false } };
    case "cName":
      return { ...state, b: { ...b, name: action.value } };
    case "cLocation":
      return { ...state, b: { ...b, location: action.value } };
    case "cProvider": {
      const next = action.id === "claude" ? { ...b, claude: !b.claude } : { ...b, codex: !b.codex };
      return next.claude || next.codex ? { ...state, b: next } : state;
    }
    case "cGithub":
      return { ...state, b: { ...b, github: !b.github } };
    case "cCreate":
      if (!b.commit || b.createStep !== -1 || !b.name.trim() || !commitLocation(b).trim()) return state;
      return { ...state, b: { ...b, createStep: 0 } };
    case "cTick": {
      const total = createSteps(b.github).length;
      if (!b.commit || b.createStep < 0 || b.createStep >= total) return state;
      const createStep = b.createStep + 1;
      // "Register the project": the project appears in the sidebar, set up offline already.
      if (createStep === CREATE_STEPS.length) {
        const next = { ...state, b: { ...b, createStep, created: state.nextKey } };
        return { ...addProject(next, { name: slug(b.name.trim()), path: commitLocation(b), setup: "done", todo: M1_SPECS.length }), active: state.active };
      }
      return { ...state, b: { ...b, createStep } };
    }
    case "cAuto":
      return { ...state, b: { ...b, continueAuto: !b.continueAuto } };
    case "launchM1":
      // The done screen stays: the launch button becomes the live Milestone-1 card.
      if (!b.commit || b.created === null || b.launched || b.createStep < createSteps(b.github).length) return state;
      return {
        ...state,
        b: { ...b, launched: true },
        projects: state.projects.map((p) => (p.key === b.created ? { ...p, todo: M1_SPECS.length - 1 } : p)),
      };
    case "openProject":
      if (!b.commit || b.created === null || b.createStep < createSteps(b.github).length) return state;
      return { ...state, surface: "home", active: b.created };

    // ── Talk it through in a mission ──
    case "mType":
      if (m.stage !== "opening") return state;
      return { ...state, m: { ...m, draft: MISSION_MESSAGE.slice(0, action.count) } };
    case "mDraft":
      return { ...state, m: { ...m, draft: action.text } };
    case "mSubmit": {
      const text = (action.text ?? m.draft).trim();
      if (!text) return state;
      if (m.stage === "opening") return mItem(state, (id) => ({ kind: "user", id, text }), { draft: "", stage: "thinking" });
      return mItem(state, (id) => ({ kind: "user", id, text }), { draft: "", pending: m.pending + 1 });
    }
    case "mFound": {
      if (m.stage !== "thinking") return state;
      const next = mItem(state, (id) => ({ kind: "agent", id, text: "Let me find the repositories this needs." }));
      return mItem(next, (id) => ({ kind: "search", id }), { stage: "searching", search: 0 });
    }
    case "mSearch": {
      if (m.stage !== "searching") return state;
      const search = m.search + 1;
      if (search < SEARCH_ROWS.length) return { ...state, m: { ...m, search } };
      const next = mItem({ ...state, m: { ...m, search } }, (id) => ({ kind: "agent", id, text: "Here’s the workspace I propose." }));
      return mItem(next, (id) => ({ kind: "plan", id }), { stage: "planLoading" });
    }
    case "mPlanReady":
      return m.stage === "planLoading" ? { ...state, m: { ...m, stage: "plan" } } : state;
    case "mToggle":
      if (m.stage !== "plan") return state;
      return { ...state, m: { ...m, include: { ...m.include, [action.id]: !m.include[action.id] } } };
    case "mDest":
      if (m.stage !== "plan") return state;
      return { ...state, m: { ...m, destinations: { ...m.destinations, [action.id]: action.value } } };
    case "mName":
      if (m.stage !== "plan") return state;
      return { ...state, m: { ...m, projectName: action.value } };
    case "mApprove":
      if (m.stage !== "plan" || included(m).length === 0 || !m.projectName.trim()) return state;
      return { ...state, m: { ...m, stage: "applying", percent: 0 } };
    case "mDismiss":
      if (m.stage !== "plan") return state;
      return mItem(state, (id) => ({ kind: "agent", id, text: "No problem. Tell me what to change, or set it up later from Add project." }), {
        stage: "dismissed",
      });
    case "mApplyTick": {
      if (m.stage !== "applying") return state;
      const percent = Math.min(100, m.percent + (m.include.api ? 17 : 50));
      if (percent < 100) return { ...state, m: { ...m, percent } };
      const name = m.projectName.trim();
      const first = included(m)[0];
      const path = first.action === "registered" ? (first.source ?? "") : m.destinations[first.id] || (first.destination ?? "");
      const next = addProject(state, { name, path, setup: "running", mission: MISSION_TITLE });
      return { ...next, m: { ...m, percent, stage: "continuing", project: next.active } };
    }
    case "mIntent": {
      if (m.stage !== "continuing") return state;
      const next = mItem(state, (id) => ({ kind: "agent", id, text: "The workspace is ready. Before building, let’s agree on what this means." }));
      return mItem(next, (id) => ({ kind: "intent", id }), { stage: "intent" });
    }
    case "mChoose": {
      if (m.stage !== "intent") return state;
      const names = included(m)
        .map((repo) => repo.name)
        .join(", ");
      const text =
        action.path === "explore"
          ? `Opening an Intent session: I’ll build checkout on its own branch in ${names}, and you’ll see every change live.`
          : `I’ll write the spec from this intent for you to review; then a rail builds it, one branch per repository (${names}).`;
      return mItem(state, (id) => ({ kind: "agent", id, text }), { stage: "chosen", path: action.path });
    }
    case "mReply":
      if (m.pending === 0) return state;
      return mItem(state, (id) => ({ kind: "agent", id, text: REPLY }), { pending: m.pending - 1 });
  }
}

// ─── Timing ───────────────────────────────────────────────────────────────────

const ADD_MS = 700;
const CLONE_MS = 1400;
const PREREQ_MS = 700;
const SETUP_MS = 3600;
const TOAST_MS = 4000;
const CREATE_STEP_MS = 550;
const BUILDER_THINK_MS = 900;
const GEN_STEP_MS = 1000;
const MISSION_THINK_MS = 900;
const SEARCH_MS = 700;
const PLAN_LOAD_MS = 800;
const APPLY_TICK_MS = 260;
const CONTINUE_MS = 800;
const REPLY_MS = 1000;

/** Modal flows that advance by themselves. */
function modalStep(state: State): [number, Action] | null {
  if (state.adding) return [ADD_MS, { type: "added" }];
  if (state.cloning) return [CLONE_MS, { type: "cloned" }];
  if (state.prereqChecking) return [PREREQ_MS, { type: "prereqDone" }];
  const { b } = state;
  if (b.commit && b.createStep >= 0 && b.createStep < createSteps(b.github).length) return [CREATE_STEP_MS, { type: "cTick" }];
  return null;
}

function builderStep(b: BuilderState): [number, Action] | null {
  if (b.stage === "thinking") return [BUILDER_THINK_MS, { type: "bReply" }];
  if (b.stage === "generating") return [GEN_STEP_MS, { type: "bGen" }];
  return null;
}

function missionStep(m: MissionState): [number, Action] | null {
  switch (m.stage) {
    case "thinking":
      return [MISSION_THINK_MS, { type: "mFound" }];
    case "searching":
      return [SEARCH_MS, { type: "mSearch" }];
    case "planLoading":
      return [PLAN_LOAD_MS, { type: "mPlanReady" }];
    case "applying":
      return [APPLY_TICK_MS, { type: "mApplyTick" }];
    case "continuing":
      return [CONTINUE_MS, { type: "mIntent" }];
    default:
      return m.pending > 0 ? [REPLY_MS, { type: "mReply" }] : null;
  }
}

// Script (mission mode): chooser ~0.7 s, mission ~2.6 s, typing 3.8–6 s, send
// ~6.3 s, search 7.2–9.3 s, plan ready ~10.1 s, Create project ~13.4 s,
// workspace ready ~15.2 s, Intent card ~16 s (the visitor picks the path).
const TYPE_START = 3800;
const TYPE_END = 6000;

const SCRIPT: DemoStep<Action>[] = [
  { at: 700, action: { type: "openChooser" } },
  { at: 2600, action: { type: "chooseMission" } },
  ...Array.from(
    { length: MISSION_MESSAGE.length },
    (_, i): DemoStep<Action> => ({
      at: Math.round(TYPE_START + ((TYPE_END - TYPE_START) * (i + 1)) / MISSION_MESSAGE.length),
      action: { type: "mType", count: i + 1 },
    }),
  ),
  { at: 6300, action: { type: "mSubmit" } },
  { at: 13400, action: { type: "mApprove" } },
];

// ─── Shared pieces ────────────────────────────────────────────────────────────

const ENTER = "motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/60";
const INPUT =
  "h-8 w-full min-w-0 rounded-md border border-app-line/15 bg-app-bg px-3 text-[12.5px] text-app-fg outline-none transition-colors placeholder:text-app-muted focus:ring-2 focus:ring-app-primary/40 disabled:opacity-60";
const LABEL = "text-[12px] font-medium text-app-fg";
const HINT = "text-[11.5px] leading-snug text-app-muted";

/** Keeps the newest content of a scrolling log in view (inside the log only). */
function useFollow(ref: RefObject<HTMLDivElement>, reducedMotion: boolean, active: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !active || typeof MutationObserver === "undefined") return;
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
  }, [ref, reducedMotion, active]);
}

function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-mono text-[11.5px] text-app-soft", className)}>{children}</span>;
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

function Thinking({ live }: { live: boolean }) {
  return (
    <div className={ENTER}>
      <span role="status" className="inline-flex max-w-full items-center gap-2 rounded-full border border-app-line/15 bg-app-surface/60 px-3 py-1 text-[12px] text-app-fg">
        <LiveDot tone="info" live={live} small />
        Thinking…
      </span>
    </div>
  );
}

/** A modal of the desktop app (`Dialog`, sizes `form` and `wide`), drawn over the replica window. */
function Modal({
  size = "form",
  icon: Icon,
  title,
  description,
  onClose,
  closable = true,
  footer,
  children,
}: {
  size?: "form" | "wide";
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  onClose: () => void;
  /** The close button is hidden while the dialog is busy. */
  closable?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    }
  };
  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-app-bg/70 p-3 backdrop-blur-sm motion-safe:animate-in fade-in duration-200 sm:p-5"
      onKeyDown={onKey}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-desc` : undefined}
        className={cn(
          "flex max-h-full w-full flex-col overflow-hidden rounded-xl border border-app-line/20 bg-app-card shadow-glow-elevated motion-safe:animate-in zoom-in-95 duration-200",
          size === "wide" ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-app-line/10 px-4 py-3.5 text-left sm:px-5 sm:py-4">
          <span className="mt-0.5 shrink-0 text-app-primary" aria-hidden="true">
            <Icon className="h-4 w-4" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 id={`${id}-title`} className="text-[15px] font-semibold leading-snug tracking-tight text-app-fg">
              {title}
            </h3>
            {description && (
              <p id={`${id}-desc`} className="text-[12.5px] leading-relaxed text-app-muted">
                {description}
              </p>
            )}
          </div>
          {closable && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={cn(
                "-mr-1.5 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg",
                FOCUS,
              )}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 [scrollbar-width:thin] sm:px-5">{children}</div>
        {footer && <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-app-line/10 px-4 py-3 sm:px-5">{footer}</div>}
      </div>
    </div>
  );
}

// ─── Sidebar: projects + Add project ─────────────────────────────────────────

function ProjectsNav({
  projects,
  active,
  surface,
  live,
  chooserOpen,
  homeMission,
  onSelect,
  onMission,
  onAdd,
}: {
  projects: Project[];
  active: number;
  surface: Surface;
  live: boolean;
  chooserOpen: boolean;
  /** A mission with no project yet: listed under "Unassigned missions". */
  homeMission: string | null;
  onSelect: (key: number) => void;
  onMission: () => void;
  onAdd: () => void;
}) {
  const row = cn("flex w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors", FOCUS);
  const idle = "text-app-muted hover:bg-app-line/5 hover:text-app-fg";
  const missionRow = (title: string) => (
    <button
      type="button"
      onClick={onMission}
      aria-current={surface === "mission" ? "page" : undefined}
      className={cn(row, "py-1 pl-7 text-[12.5px]", surface === "mission" ? "bg-app-surface text-app-fg" : idle)}
    >
      <MessageSquare className={cn("h-3.5 w-3.5 shrink-0", surface === "mission" && "text-app-primary")} aria-hidden="true" />
      <span className="truncate">{title}</span>
    </button>
  );
  return (
    <nav aria-label="Projects">
      <ul className="flex flex-col gap-0.5">
        {homeMission && (
          <li className="motion-safe:animate-in fade-in slide-in-from-left-1 duration-300">
            <p className={cn(row, "text-app-muted")}>
              <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Unassigned missions</span>
            </p>
            {missionRow(homeMission)}
          </li>
        )}
        {projects.map((project) => {
          const selected = surface === "home" && project.key === active;
          const assembling = project.setup === "running";
          return (
            <li key={project.key} className="motion-safe:animate-in fade-in slide-in-from-left-1 duration-300">
              <button
                type="button"
                onClick={() => onSelect(project.key)}
                aria-current={selected ? "page" : undefined}
                title={assembling ? "Setting up workspace…" : undefined}
                className={cn(row, "relative", selected ? "bg-app-surface text-app-fg" : idle)}
              >
                {selected && <span aria-hidden="true" className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-app-primary" />}
                <FolderOpen className={cn("h-3.5 w-3.5 shrink-0", selected && "text-app-primary")} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{project.name}</span>
                {assembling && (
                  <>
                    <LiveDot tone="info" live={live} small />
                    <span className="sr-only">Setting up workspace…</span>
                  </>
                )}
              </button>
              {project.mission && missionRow(project.mission)}
            </li>
          );
        })}
        <li className="sticky bottom-0 bg-app-sidebar">
          <button
            type="button"
            onClick={onAdd}
            aria-haspopup="dialog"
            aria-expanded={chooserOpen}
            className={cn(row, chooserOpen ? "bg-app-line/5 text-app-fg" : idle)}
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Add project
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** On narrow replicas the sidebar is hidden: the header carries the same entry point. */
function MobileAdd({ onAdd, className }: { onAdd: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-app-line/15 px-2 text-[12px] text-app-fg transition-colors hover:bg-app-line/5 md:hidden",
        FOCUS,
        className,
      )}
    >
      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Add project</span>
    </button>
  );
}

// ─── Chooser ─────────────────────────────────────────────────────────────────

function Chooser({ onMission, onExisting, onNew, onClose }: { onMission: () => void; onExisting: () => void; onNew: () => void; onClose: () => void }) {
  const card = cn(
    "group flex flex-col items-start gap-2 rounded-lg border border-app-line/15 p-3.5 text-left transition-colors hover:border-app-line/25 hover:bg-app-line/[0.03] sm:p-4",
    FOCUS,
  );
  const icon = "h-5 w-5 text-app-muted transition-colors group-hover:text-app-fg";
  return (
    <Modal icon={FolderOpen} title="Add project" description="Bring an existing repository, or build a brand-new project from an idea." onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onMission}
          className={cn(
            "col-span-2 flex items-start gap-3 rounded-lg border border-app-line/25 bg-app-line/[0.03] p-3.5 text-left transition-colors hover:border-app-line/35 hover:bg-app-line/[0.06] sm:p-4",
            FOCUS,
          )}
        >
          <MessagesSquare className="mt-0.5 h-5 w-5 shrink-0 text-app-fg" aria-hidden="true" />
          <span className="flex flex-col gap-1">
            <span className="text-[13.5px] font-medium text-app-fg">Talk it through in a mission</span>
            <span className="text-[12px] leading-snug text-app-muted">
              Tell the agent what you want to achieve: it finds the repositories that fit (or creates a new one) and sets the project up for you.
            </span>
          </span>
        </button>
        <button type="button" onClick={onExisting} className={card}>
          <FolderGit2 className={icon} aria-hidden="true" />
          <span className="text-[13.5px] font-medium text-app-fg">Existing project</span>
          <span className="text-[12px] leading-snug text-app-muted">Use a local repository or clone one from GitHub.</span>
        </button>
        <button type="button" onClick={onNew} className={card}>
          <Sparkles className={icon} aria-hidden="true" />
          <span className="text-[13.5px] font-medium text-app-fg">New project</span>
          <span className="text-[12px] leading-snug text-app-muted">Describe an idea and get a bootstrapped repo with a Milestone-1 backlog.</span>
        </button>
      </div>
    </Modal>
  );
}

// ─── Existing project ────────────────────────────────────────────────────────

function ExistingForm({ state, act }: { state: State; act: (action: Action) => void }) {
  const id = useId();
  const { adding, prereqChecking } = state;
  const { folders } = state;
  const setFolders = (update: (all: string[]) => string[]) => act({ type: "setFolders", value: update(folders) });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    act({ type: "add" });
  };
  return (
    <Modal
      size="wide"
      icon={FolderOpen}
      title="Add project"
      description="Add a local folder or clone a GitHub repository to manage it from Specrails."
      onClose={() => act({ type: "closeModal" })}
      footer={
        <>
          <AppButton variant="ghost" onClick={() => act({ type: "closeModal" })} disabled={adding}>
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={() => act({ type: "add" })} disabled={adding || prereqChecking || !state.path.trim()}>
            {adding ? "Adding..." : "Add project"}
          </AppButton>
        </>
      }
    >
      <form id={`${id}-form`} onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-app-success/25 bg-app-success/5 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-app-success" aria-hidden="true" />
            <p className="text-[12px] font-medium text-app-fg" role="status">
              All required tools detected
            </p>
          </div>
          <button
            type="button"
            onClick={() => act({ type: "refreshPrereq" })}
            disabled={prereqChecking}
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[11.5px] text-app-muted transition-colors hover:bg-app-line/5 hover:text-app-fg disabled:opacity-50",
              FOCUS,
            )}
          >
            <RefreshCw className={cn("h-3 w-3", prereqChecking && "motion-safe:animate-spin")} aria-hidden="true" />
            Refresh
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-path`} className={LABEL}>
            Project path <span className="text-app-danger">*</span>
          </label>
          <div className="flex gap-2">
            <input
              id={`${id}-path`}
              value={state.path}
              onChange={(event) => act({ type: "setPath", value: event.target.value })}
              placeholder="/Users/me/my-project"
              autoComplete="off"
              disabled={adding}
              className={INPUT}
            />
            <button
              type="button"
              onClick={() => act({ type: "browse" })}
              disabled={adding}
              aria-label="Browse for folder"
              title="Browse for folder"
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-app-line/15 text-app-fg transition-colors hover:bg-app-line/5",
                FOCUS,
              )}
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className={HINT}>Absolute path to the project root</p>
          <div>
            <AppButton onClick={() => act({ type: "openClone" })} disabled={adding}>
              <FolderGit2 className="h-4 w-4" aria-hidden="true" />
              Clone from GitHub
            </AppButton>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-name`} className={LABEL}>
            Display name <span className="text-app-muted">(optional)</span>
          </label>
          <input
            id={`${id}-name`}
            value={state.displayName}
            onChange={(event) => act({ type: "setName", value: event.target.value })}
            placeholder="My project"
            autoComplete="off"
            disabled={adding}
            className={INPUT}
          />
          <p className={HINT}>Defaults to the directory name</p>
        </div>

        <details className="rounded-md border border-app-line/15 px-3 py-2">
          <summary className={cn("cursor-pointer select-none rounded text-[12px] font-medium text-app-fg", FOCUS)}>Multi-repository setup</summary>
          <div className="mt-3 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={LABEL}>Code workspace path</span>
              <textarea
                placeholder={state.path}
                disabled={adding}
                className={cn(INPUT, "h-auto min-h-20 resize-none py-2 text-[12px]")}
              />
              <span className={HINT}>
                Optional. One directory per line, absolute or relative to this repository. Empty uses the repository folder. Implement and loop
                runs verify each listed code workspace.
              </span>
            </label>
            <fieldset className="flex flex-col gap-2" disabled={adding}>
              <legend className={LABEL}>Additional folders</legend>
              <p className={HINT}>
                A project has one shared backlog and one or more code workspaces. A workspace may be the project folder or a folder inside a
                repository.
              </p>
              {folders.map((folder, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    aria-label={`Folder ${index + 2}`}
                    value={folder}
                    placeholder="/Users/me/my-project"
                    autoComplete="off"
                    onChange={(event) => setFolders((all) => all.map((value, i) => (i === index ? event.target.value : value)))}
                    className={INPUT}
                  />
                  <button
                    type="button"
                    aria-label="Remove folder"
                    onClick={() => setFolders((all) => all.filter((_, i) => i !== index))}
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-app-muted transition-colors hover:bg-app-line/5 hover:text-app-fg",
                      FOCUS,
                    )}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <div>
                <AppButton onClick={() => setFolders((all) => [...all, ""])}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add folder
                </AppButton>
              </div>
              <div>
                <AppButton onClick={() => act({ type: "openClone", extra: true })}>
                  <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                  Clone from GitHub
                </AppButton>
              </div>
            </fieldset>
          </div>
        </details>
      </form>
    </Modal>
  );
}

function CloneForm({ state, act }: { state: State; act: (action: Action) => void }) {
  const id = useId();
  const { cloning } = state;
  const destination = state.cloneDest.trim();
  return (
    <Modal
      icon={FolderGit2}
      title="Clone from GitHub"
      description="Create a local copy, then add it to your project."
      onClose={() => act({ type: "backToExisting" })}
      closable={!cloning}
      footer={
        <>
          <AppButton variant="ghost" onClick={() => act({ type: "backToExisting" })} disabled={cloning}>
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={() => act({ type: "clone" })} disabled={cloning || !state.cloneUrl.trim() || !destination}>
            Clone repository
          </AppButton>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-url`} className={LABEL}>
            GitHub repository
          </label>
          <input
            id={`${id}-url`}
            value={state.cloneUrl}
            onChange={(event) => act({ type: "setCloneUrl", value: event.target.value })}
            placeholder="https://github.com/owner/repo"
            disabled={cloning}
            autoComplete="off"
            className={INPUT}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-dest`} className={LABEL}>
            Destination (new folder)
          </label>
          <input
            id={`${id}-dest`}
            value={state.cloneDest}
            onChange={(event) => act({ type: "setCloneDest", value: event.target.value })}
            placeholder="/Users/me/projects/repo"
            disabled={cloning}
            autoComplete="off"
            className={INPUT}
          />
        </div>
        <div>
          <AppButton onClick={() => act({ type: "chooseParent" })} disabled={cloning}>
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
            Choose parent folder
          </AppButton>
        </div>
        <p className={HINT}>
          The parent folder must exist; the new folder must not. Uses Git credentials configured on this computer. A completed clone stays on disk
          even if you cancel adding it.
        </p>
        {destination && <p className="break-all rounded-md bg-app-surface p-3 text-[12px] text-app-fg">Clone into: {destination}</p>}
        {cloning && (
          <p role="status" className="text-[13px] text-app-muted">
            Cloning… This may take a few minutes.
          </p>
        )}
      </div>
    </Modal>
  );
}

// ─── Home (the selected project: an empty mission) ───────────────────────────

/** The Specrails mark: a pill with the travelling arrow cut out. */
function BrandMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 372 84" className={className} aria-hidden="true">
      <defs>
        <mask id={`projects-mark-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="372" height="84">
          <rect width="372" height="84" fill="#fff" />
          <polyline points="168,-24 234,42 168,108" fill="none" stroke="#000" strokeWidth="28" />
        </mask>
      </defs>
      <rect width="372" height="84" rx="42" className="fill-app-fg" mask={`url(#projects-mark-${id})`} />
    </svg>
  );
}

function ProjectHome({ project, onAdd }: { project: Project; onAdd: () => void }) {
  const chip = "inline-flex h-7 items-center gap-1.5 rounded-md border border-app-line/15 px-2.5 text-[12px] text-app-fg";
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-y-auto px-4 py-6 [scrollbar-width:thin] sm:px-8">
      <MobileAdd onAdd={onAdd} className="absolute right-3 top-2.5" />
      <div className="w-full max-w-[520px]">
        <div className="mb-5 flex flex-col items-center gap-3 text-center">
          <BrandMark className="h-4 w-auto" />
          <h4 className="text-balance text-[17px] font-semibold leading-snug text-app-fg">What should ship next in {project.name}?</h4>
          <p className="min-h-4 text-[11.5px] tabular-nums text-app-muted">{project.todo ? `${project.todo} to do` : null}</p>
        </div>
        {/* The mission composer and its starters, as the app shows them; not wired in this demo. */}
        <MissionComposer project={project.name} branch="main" />
        <div aria-hidden="true">
          <div className="mt-3 flex flex-col items-center gap-2">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className={chip}>
                <span className="font-mono text-app-primary">@</span>Reference a spec
              </span>
              <span className={chip}>
                <span className="font-mono text-app-highlight">/</span>Run an action
              </span>
              <span className={chip}>
                <Compass className="h-3 w-3 text-app-intent" />
                Start from a problem
              </span>
            </div>
            <p className="text-center text-[11.5px] text-app-muted">⇧⇥ changes what the agent may do · ↑ recalls your last prompt</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Project Builder ─────────────────────────────────────────────────────────

const PRIORITY_TONE: Record<BlueprintSpec["priority"], string> = {
  high: "border-app-warning/35 bg-app-warning/15 text-app-warning",
  medium: "border-app-info/35 bg-app-info/15 text-app-info",
  low: "border-app-line/20 bg-app-surface/70 text-app-muted",
};

const M1_TITLE = "The weekly chore loop";
const LATER_MILESTONES = [
  { title: "Reminders and swaps", planned: ["Email reminders", "Swap a chore", "Away mode"] },
  { title: "Polish and sharing", planned: ["Activity feed", "Installable app", "Export history"] },
] as const;

/** Specs written in full at each generation phase (two per detail turn). */
const writtenAt = (gen: number) => (gen <= 2 ? 0 : gen === 3 ? 2 : gen === 4 ? 4 : M1_SPECS.length);

function blueprintRows(b: BuilderState) {
  const mobile = b.platform === "Native mobile app";
  return [
    { label: "Product", value: b.turn >= 1 ? PRODUCT : "" },
    { label: "Core flow", value: b.turn >= 2 ? "Add chores · rotate weekly · tick off" : "" },
    { label: "Platform", value: b.turn >= 3 ? (mobile ? "Mobile" : "Web") : "" },
    { label: "Stack", value: b.turn >= 3 ? (mobile ? "TypeScript · React Native · SQLite" : "TypeScript · React · SQLite") : "" },
    { label: "Milestones", value: b.turn >= 3 ? "3 planned" : "" },
  ];
}

type StepState = "done" | "pending" | "writing";

/** The commit gate under the Blueprint: blueprint · specs · audit, and what is still missing. */
function readiness(b: BuilderState) {
  const rows = blueprintRows(b);
  const filled = rows.filter((row) => row.value).length;
  const total = M1_SPECS.length;
  const done = b.stage === "ready";
  const writing = b.stage === "generating";
  const later: StepState = done ? "done" : writing ? "writing" : "pending";
  const steps: { label: string; state: StepState; detail: string }[] = [
    { label: "Blueprint approved", state: filled === rows.length ? "done" : "pending", detail: `${filled}/${rows.length} dimensions` },
    {
      label: "Milestone-1 specs generated",
      state: later,
      detail: done ? `${total} specs · complete` : writing ? `${writtenAt(b.gen)} of ${total} written` : "0 of 5–10",
    },
    { label: "Quality audit", state: later, detail: done ? "no issues" : writing ? "after the specs are written" : "waiting for specs" },
  ];
  const hint = done
    ? null
    : filled < rows.length
      ? `Finish the interview or say "surprise me" — ${filled}/${rows.length} dimensions so far.`
      : writing
        ? "The Builder is writing every spec in full — the quality audit runs once the batch is complete."
        : "Approve the blueprint and the Builder will generate the Milestone-1 backlog.";
  return { steps, hint, ready: done };
}

function BlueprintPanel({ b, live, split, onCreateSpecs }: { b: BuilderState; live: boolean; split: boolean; onCreateSpecs: () => void }) {
  const rows = blueprintRows(b);
  const written = writtenAt(b.gen);
  const generating = b.stage === "generating";
  const gate = readiness(b);
  return (
    <aside aria-label="Blueprint" className={cn("flex min-h-0 flex-1 flex-col border-app-line/10 bg-app-sidebar", split && "border-l")}>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3.5 [scrollbar-width:thin]">
        <div className="space-y-1.5">
          <h4 className="text-[12px] font-semibold text-app-fg">Blueprint</h4>
          <ul className="space-y-1">
            {rows.map((row) => (
              <li
                key={row.label}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[12px] transition-colors duration-500",
                  row.value ? "border-app-success/30 bg-app-success/5" : "border-app-line/10",
                )}
              >
                {row.value ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-app-success motion-safe:animate-in zoom-in-50" aria-label="✓" />
                ) : (
                  <X className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-label="✗" />
                )}
                <span className="shrink-0 font-medium text-app-fg">{row.label}</span>
                {row.value && (
                  <span className="ml-auto min-w-0 truncate text-app-muted motion-safe:animate-in fade-in" title={row.value}>
                    {row.value}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {b.turn >= 3 && (
          <div className={cn("space-y-1.5", ENTER)}>
            <h4 className="text-[12px] font-semibold text-app-fg">Assumptions</h4>
            <ul className="space-y-0.5">
              {ASSUMPTIONS.map((a) => (
                <li key={a} className="text-[11.5px] text-app-muted before:mr-1.5 before:content-['·']">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}

        {b.gen >= 1 && (
          <div className={cn("space-y-1.5", ENTER)}>
            <h4 className="flex items-center gap-1.5 text-[12px] font-semibold text-app-fg">
              <Layers className="h-3 w-3" aria-hidden="true" />
              Milestone 1 specs ({M1_SPECS.length})
              <span
                className={cn(
                  "ml-auto rounded-full border px-1.5 py-px text-[10.5px] font-medium",
                  gate.ready ? "border-app-success/35 bg-app-success/10 text-app-success" : "border-app-warning/35 bg-app-warning/10 text-app-warning",
                )}
              >
                {gate.ready ? "Complete" : "In progress"}
              </span>
            </h4>
            <ul className="space-y-1.5">
              {M1_SPECS.map((spec, i) => {
                const isWritten = i < written;
                return (
                  <li key={spec.title} className={cn("rounded-lg border border-app-line/10 bg-app-surface/50 p-2.5", ENTER)}>
                    <div className="flex items-start gap-2">
                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-medium leading-tight text-app-fg">{spec.title}</p>
                        {isWritten && <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-app-muted">{spec.summary}</p>}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10.5px]">
                          <span className={cn("rounded-full border px-1.5 py-px font-medium", PRIORITY_TONE[spec.priority])}>
                            {spec.priority === "high" ? "High" : spec.priority === "medium" ? "Medium" : "Low"}
                          </span>
                          {isWritten ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-app-line/15 bg-app-surface/70 px-1.5 py-px text-app-muted">
                              <ListChecks className="h-2.5 w-2.5" aria-hidden="true" />
                              {spec.criteria} acceptance criteria
                            </span>
                          ) : (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-1.5 py-px",
                                generating ? "border-app-info/35 bg-app-info/10 text-app-info" : "border-app-line/15 bg-app-surface/70 text-app-muted",
                              )}
                            >
                              {generating ? <LiveDot tone="info" live={live} small /> : <ListChecks className="h-2.5 w-2.5" aria-hidden="true" />}
                              {generating ? "writing…" : "not written yet"}
                            </span>
                          )}
                          {spec.label && <span className="rounded bg-app-primary/10 px-1.5 py-px text-app-primary">{spec.label}</span>}
                          {spec.buildsOn && <span className="rounded bg-app-line/10 px-1.5 py-px text-app-muted">builds on #{spec.buildsOn}</span>}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {b.turn >= 3 && (
          <div className={cn("space-y-1", ENTER)}>
            <h4 className="text-[12px] font-semibold text-app-fg">Later milestones</h4>
            {LATER_MILESTONES.map((milestone) => (
              <div key={milestone.title} className="rounded-md border border-app-line/10 px-2.5 py-1.5">
                <p className="text-[11.5px] font-medium text-app-fg">{milestone.title}</p>
                <p className="text-[11.5px] text-app-muted">{milestone.planned.join(" · ")}</p>
              </div>
            ))}
          </div>
        )}

        {b.turn === 0 && <p className="text-[11.5px] italic text-app-muted">The blueprint fills in as you talk.</p>}
      </div>
      {!b.commit && (
        <div className="shrink-0 space-y-2.5 border-t border-app-line/10 p-3">
          <ol className="space-y-1" aria-label="Ready to create specs?">
            {gate.steps.map((step) => (
              <li key={step.label} className="flex items-start gap-2 text-[11.5px] leading-4">
                <span className="mt-px flex h-3.5 w-3.5 shrink-0 items-center justify-center" aria-hidden="true">
                  {step.state === "done" ? (
                    <Check className="h-3.5 w-3.5 text-app-success" />
                  ) : step.state === "writing" ? (
                    <LiveDot tone="info" live={live} small />
                  ) : (
                    <CircleDashed className="h-3.5 w-3.5 text-app-muted" />
                  )}
                </span>
                <span className={cn("min-w-0 font-medium", step.state === "pending" ? "text-app-muted" : step.state === "writing" ? "text-app-info" : "text-app-fg")}>
                  {step.label}
                </span>
                <span className="ml-auto shrink-0 pl-1 text-right text-app-muted">
                  {step.detail}
                </span>
              </li>
            ))}
          </ol>
          <div>
            <AppButton variant="primary" onClick={onCreateSpecs} disabled={!gate.ready} className="h-8 w-full justify-center">
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              Create specs
            </AppButton>
            {gate.hint && <p className="mt-1.5 text-center text-[11.5px] leading-snug text-app-muted">{gate.hint}</p>}
          </div>
        </div>
      )}
    </aside>
  );
}

const DECISION = {
  surprise: {
    icon: Wand2,
    label: "Builder",
    hint: "You can adjust any decision afterwards",
    title: "Surprise me",
    description: "Let the Builder decide the product, core flow, platform, stack and milestones, then present the blueprint for you to approve or tweak.",
    cta: "Surprise me",
    settledTitle: "Surprise me",
    settledDescription: "You let the Builder decide every blueprint dimension.",
  },
  approve: {
    icon: Rocket,
    label: "Blueprint ready",
    hint: "Or type what you want to change",
    title: "Approve the blueprint",
    description: "Every dimension is decided. Approve it and the Builder writes the Milestone-1 specs in full, two at a time, then audits the batch.",
    cta: "Approve & generate specs",
    settledTitle: "Blueprint approved",
    settledDescription: "The Builder is generating the Milestone-1 backlog from this blueprint.",
  },
} as const;

/**
 * A Builder decision in the thread: offered as one clickable card after the
 * Builder's reply; once taken it stays as a settled card on the person's side.
 */
function DecisionCard({ kind, settled, onAction }: { kind: keyof typeof DECISION; settled: boolean; onAction?: () => void }) {
  const copy = DECISION[kind];
  const Icon = settled ? Check : copy.icon;
  const tone = settled ? "text-app-success" : "text-app-primary";
  const body = (
    <>
      <span className={cn("flex items-center justify-between gap-2 border-b border-app-line/10 px-3.5 py-2", settled ? "bg-app-success/[0.05]" : "bg-app-primary/[0.06]")}>
        <span className={cn("flex items-center gap-1.5 text-[12px] font-semibold", tone)}>
          {settled ? <Check className="h-3 w-3" aria-hidden="true" /> : <Sparkles className="h-3 w-3" aria-hidden="true" />}
          {settled ? "Decision taken" : copy.label}
        </span>
        <span className="hidden text-[11.5px] text-app-muted min-[420px]:inline">{settled ? "10:42 AM" : copy.hint}</span>
      </span>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-3">
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", settled ? "bg-app-success/15" : "bg-app-primary/15", tone)}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-[10rem] flex-1">
          <span className="block text-[13.5px] font-semibold leading-snug text-app-fg">{settled ? copy.settledTitle : copy.title}</span>
          <span className="mt-0.5 block text-[12px] leading-relaxed text-app-muted">{settled ? copy.settledDescription : copy.description}</span>
        </span>
        {!settled && (
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-app-primary/15 px-2.5 py-1 text-[11.5px] font-medium text-app-primary transition-colors group-hover:bg-app-primary/25">
            {copy.cta}
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        )}
      </span>
    </>
  );
  const shell = "w-full max-w-lg overflow-hidden rounded-xl border text-left shadow-sm";
  if (settled) {
    return (
      <div className={cn("flex justify-end", ENTER)}>
        <div className={cn(shell, "flex flex-col border-app-success/25 bg-app-card/60")}>{body}</div>
      </div>
    );
  }
  return (
    <section aria-label={copy.title} className={ENTER}>
      <button
        type="button"
        onClick={onAction}
        aria-label={copy.cta}
        className={cn(shell, "group flex flex-col border-app-primary/25 bg-app-card/80 transition-colors hover:border-app-primary/50", FOCUS)}
      >
        {body}
      </button>
    </section>
  );
}

/** Live feedback while the Milestone-1 batch is written: phase, turn and a soft progress rail. */
function GenerationProgress({ gen, live }: { gen: number; live: boolean }) {
  const total = M1_SPECS.length;
  const from = (gen - 2) * 2 + 1;
  const label = gen <= 1 ? "Outlining the Milestone-1 specs…" : gen <= 4 ? `Writing specs ${from}–${from + 1} of ${total} in full…` : `Auditing all ${total} specs…`;
  const ratio = gen <= 1 ? 0.06 : gen <= 4 ? Math.max(0.06, (from - 1) / total) : 0.95;
  return (
    <div className={ENTER}>
      <div role="status" className="inline-flex max-w-full flex-col gap-1.5 rounded-xl border border-app-line/15 bg-app-surface/60 px-3 py-2 text-[12px] text-app-fg">
        <div className="flex items-center gap-2">
          <LiveDot tone="info" live={live} small />
          <Sparkles className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
          <span key={label} className="min-w-0 font-medium motion-safe:animate-in fade-in">
            {label}
          </span>
          {gen >= 2 && gen <= 4 && (
            <span className="shrink-0 rounded-full bg-app-line/10 px-2 py-px font-mono text-[10.5px] text-app-muted">turn {gen - 1}/3</span>
          )}
        </div>
        <RailTrack running={false} progress={ratio} className="w-56 max-w-full" />
      </div>
    </div>
  );
}

function OptionChips({ options, enabled, onPick }: { options: readonly string[]; enabled: boolean; onPick: (option: string) => void }) {
  if (!enabled) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", ENTER)} role="group" aria-label="Suggested answers">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onPick(option)}
          className={cn(
            "rounded-full border border-app-line/15 bg-app-card px-2.5 py-1 text-[12px] text-app-fg transition-colors hover:border-app-primary/50 hover:bg-app-primary/[0.06]",
            FOCUS,
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/** A toolbar selector trigger of the app (provider, model, effort): icon, value, chevron; no border. */
const SELECTOR = "flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-[12.5px] font-medium text-app-fg";
/** Each provider's default model, as the app labels it. */
const DEFAULT_MODEL = { claude: "Claude Sonnet 5.5", codex: "GPT-6.2 Sol" } as const;

/** The composer card of builder mode: identity row, provider · effort (+ Surprise me), then the input box. */
function BuilderComposer({
  draft,
  hero,
  surprise,
  disabled,
  onDraft,
  onSubmit,
  onSurprise,
}: {
  draft: string;
  hero: boolean;
  /** "Surprise me" is offered until the conversation gets going. */
  surprise: boolean;
  disabled: boolean;
  onDraft: (text: string) => void;
  onSubmit: () => void;
  onSurprise: () => void;
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };
  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSubmit();
    }
  };
  const selector = SELECTOR;
  return (
    <form
      onSubmit={submit}
      className={cn(
        "w-full rounded-2xl border bg-app-card p-3 transition-colors",
        hero ? "border-app-primary/30 shadow-glow-brand" : "border-app-line/15 shadow-glow-elevated",
      )}
    >
      <div className="mb-2.5 flex items-center gap-2 px-1">
        <Hammer className="h-4 w-4 shrink-0 text-app-primary" aria-hidden="true" />
        <span className="text-[13px] font-medium text-app-fg">Project Builder</span>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span aria-hidden="true" className="flex min-w-0 flex-wrap items-center gap-2">
          <span className={selector}>
            <Bot className="h-3.5 w-3.5 shrink-0 text-app-primary" />
            Claude
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" />
          </span>
          <span className={selector}>
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-app-primary" />
            <span className="truncate">{DEFAULT_MODEL.claude}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" />
          </span>
          <span className={cn(selector, "hidden min-[520px]:flex")}>
            <Gauge className="h-3.5 w-3.5 shrink-0 text-app-primary" />
            Medium
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" />
          </span>
        </span>
        {surprise && (
          <button
            type="button"
            onClick={onSurprise}
            disabled={disabled}
            className={cn(
              "ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-app-highlight/40 bg-app-highlight/10 px-3 py-1 text-[11.5px] text-app-highlight transition-colors hover:bg-app-highlight/20 disabled:opacity-40",
              FOCUS,
            )}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Surprise me
          </button>
        )}
      </div>
      <div className="flex items-end gap-2 rounded-xl border border-app-line/15 bg-app-bg/60 px-3 py-2 transition-colors focus-within:border-app-primary/40">
        <textarea
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          onKeyDown={onKey}
          rows={hero ? 2 : 1}
          placeholder="An app that…"
          aria-label="An app that…"
          autoComplete="off"
          className={cn(
            "min-w-0 flex-1 resize-none bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted",
            // The docked card is kept one line short so the thread stays readable in the small replica.
            hero ? "min-h-[3.25rem]" : "min-h-[1.75rem]",
          )}
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={disabled || !draft.trim()}
          className={cn("shrink-0 rounded-md bg-app-primary p-1.5 text-app-bg transition-opacity disabled:opacity-40", FOCUS)}
        >
          <SendHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

/** The commit phase, in the conversation column: the form, the creation steps, then "Project created". */
function CommitView({ state, act, live }: { state: State; act: (action: Action) => void; live: boolean }) {
  const id = useId();
  const { b } = state;
  const steps = createSteps(b.github);
  const location = commitLocation(b);
  const provider = b.claude ? "Claude" : "Codex";
  const model = b.claude ? DEFAULT_MODEL.claude : DEFAULT_MODEL.codex;

  if (b.createStep >= steps.length) {
    return (
      <div className={cn("mx-auto w-full max-w-md px-5 py-6 text-center sm:px-6 sm:py-8", ENTER)}>
        <Check className="mx-auto h-10 w-10 rounded-full bg-app-success/15 p-2 text-app-success motion-safe:animate-in zoom-in-50" aria-hidden="true" />
        <h4 className="mt-3 text-[14px] font-semibold text-app-fg">Project created</h4>
        <p className="mt-1 text-[12px] text-app-muted">Your Milestone-1 backlog is on the board, labeled M1.</p>
        {b.launched && (
          <div className={cn("mt-4 rounded-md border border-app-line/10 bg-app-card/60 px-2.5 py-2 text-left", ENTER)} role="status">
            <div className="flex items-center gap-2">
              <span className="rounded bg-app-primary/10 px-1.5 py-px text-[10.5px] font-semibold text-app-primary">M1</span>
              <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-app-fg">{M1_TITLE}</span>
              <StatusPill tone="info" live={live}>
                In progress
              </StatusPill>
            </div>
            <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-app-line/10" aria-hidden="true">
              <span className="h-full w-1/6 bg-app-info" />
            </div>
            <div className="mt-1 flex items-center justify-between gap-2 text-[11px] tabular-nums text-app-muted">
              <span>0 of {M1_SPECS.length} delivered · 0 done</span>
              <span className="text-app-info">In progress · 1</span>
            </div>
            <div className="mt-2 rounded-md border border-app-info/30 bg-app-info/5 px-2 py-1.5 text-[11px]">
              <div className="flex items-center gap-1.5">
                <Layers className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
                <span className="font-medium text-app-fg">Sequential chain</span>
                <span className="text-app-muted">rail 1 of {M1_SPECS.length}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-app-muted">
                <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>waiting for rail 1 to settle{b.continueAuto ? "" : " · stops after this rail"}</span>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 rounded-md border border-app-line/10 bg-app-surface/40 px-2 py-1.5">
              <span className="shrink-0 rounded bg-app-line/10 px-1 py-px font-mono text-[11px] tabular-nums text-app-muted">1</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[11px] font-medium text-app-fg">Rail 1</span>
                <span className="truncate text-[11px] text-app-muted">
                  {provider} · {model}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-[11px] text-app-info">
                <LiveDot tone="info" live={live} small />
                Running · 8s
              </span>
            </div>
          </div>
        )}
        <div className="mt-5 flex flex-col gap-2">
          {!b.launched && (
            <>
              <div className="space-y-2 text-left">
                <p className="text-[12px] font-medium text-app-fg">AI for executing M1</p>
                <p className="text-[12px] text-app-muted">Applies to every rail in this milestone, including retries.</p>
                <div aria-hidden="true" className="flex flex-wrap items-center gap-1">
                  <span className={SELECTOR}>
                    <Bot className="h-3.5 w-3.5 shrink-0 text-app-primary" />
                    {provider}
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" />
                  </span>
                  <span className={SELECTOR}>
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-app-primary" />
                    {model}
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" />
                  </span>
                  <span className={SELECTOR}>
                    <Gauge className="h-3.5 w-3.5 shrink-0 text-app-primary" />
                    Provider default
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-app-muted" />
                  </span>
                </div>
                <AppButton variant="primary" onClick={() => act({ type: "launchM1" })} className="h-8 w-full justify-center">
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                  Launch Milestone 1
                </AppButton>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={b.continueAuto}
                aria-label="Continue automatically"
                title={b.continueAuto ? "Integrates each spec before creating the next worktree" : "Stop after each rail and ask before launching the next"}
                onClick={() => act({ type: "cAuto" })}
                className={cn(
                  "inline-flex w-full items-center gap-1.5 rounded-md border px-1.5 py-1 text-left text-[11.5px] transition-colors",
                  b.continueAuto ? "border-app-primary/40 bg-app-primary/5 text-app-fg" : "border-app-line/15 text-app-muted hover:text-app-fg",
                  FOCUS,
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("relative inline-flex h-3 w-5 shrink-0 items-center rounded-full transition-colors", b.continueAuto ? "bg-app-primary" : "bg-app-muted/30")}
                >
                  <span className={cn("absolute h-2 w-2 rounded-full bg-app-bg transition-transform", b.continueAuto ? "translate-x-2.5" : "translate-x-0.5")} />
                </span>
                {b.continueAuto ? (
                  <Zap className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
                ) : (
                  <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1 truncate font-medium">Continue automatically</span>
              </button>
            </>
          )}
          <AppButton onClick={() => act({ type: "openProject" })} className="h-8 w-full justify-center">
            Open the project
          </AppButton>
        </div>
      </div>
    );
  }

  if (b.createStep >= 0) {
    return (
      <div className={cn("mx-auto w-full max-w-md px-5 py-6 sm:px-6 sm:py-8", ENTER)}>
        <h4 id={`${id}-progress`} className="text-[14px] font-semibold text-app-fg">
          Creating your project…
        </h4>
        <ol className="mt-4 flex flex-col gap-2" aria-labelledby={`${id}-progress`}>
          {steps.map((step, i) => {
            const done = i < b.createStep;
            const running = i === b.createStep;
            return (
              <li key={step} className="flex items-center gap-2 text-[12px]">
                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center" aria-hidden="true">
                  {done ? (
                    <Check className="h-3.5 w-3.5 text-app-success motion-safe:animate-in zoom-in-50" />
                  ) : running ? (
                    <LiveDot tone="info" live={live} small />
                  ) : (
                    <CircleDashed className="h-3.5 w-3.5 text-app-muted" />
                  )}
                </span>
                <span className={done || running ? "text-app-fg" : "text-app-muted"}>{step}</span>
                <span className="sr-only">{done ? "(done)" : running ? "(running)" : "(pending)"}</span>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const chip = (on: boolean) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors",
      FOCUS,
      on ? "border-app-primary/60 bg-app-primary/10 text-app-fg" : "border-app-line/15 text-app-muted hover:text-app-fg",
    );
  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      act({ type: "cBack" });
    }
  };
  return (
    <section aria-labelledby={`${id}-title`} onKeyDown={onKey} className={cn("mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-5 sm:p-6", ENTER)}>
      <div>
        <h4 id={`${id}-title`} className="text-[14px] font-semibold text-app-fg">
          Create the project
        </h4>
        <p className="text-[12px] leading-snug text-app-muted">
          Nothing touches disk until you confirm. The repo stays pristine — Specrails artifacts live outside it.
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-name`} className={LABEL}>
          Project name <span className="text-app-danger">*</span>
        </label>
        <input id={`${id}-name`} value={b.name} onChange={(event) => act({ type: "cName", value: event.target.value })} className={INPUT} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-location`} className={LABEL}>
          Location <span className="text-app-danger">*</span>
        </label>
        <input id={`${id}-location`} value={location} onChange={(event) => act({ type: "cLocation", value: event.target.value })} className={INPUT} />
        <p className={HINT}>A new folder will be created here (must be empty or absent).</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-medium text-app-muted">AI providers</span>
        <div className="flex gap-2" role="group" aria-label="AI providers">
          <button type="button" role="checkbox" aria-checked={b.claude} onClick={() => act({ type: "cProvider", id: "claude" })} className={chip(b.claude)}>
            <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Claude
          </button>
          <button type="button" role="checkbox" aria-checked={b.codex} onClick={() => act({ type: "cProvider", id: "codex" })} className={chip(b.codex)}>
            <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Codex
          </button>
        </div>
      </div>
      <label className="flex items-center gap-2 rounded-md border border-app-line/15 px-3 py-2 text-[12px] text-app-fg">
        <input type="checkbox" checked={b.github} onChange={() => act({ type: "cGithub" })} className="h-3.5 w-3.5 accent-app-primary" />
        <Github className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Create private GitHub repository</span>
      </label>
      <div className="flex justify-between pt-2">
        <AppButton onClick={() => act({ type: "cBack" })}>Back</AppButton>
        <AppButton variant="primary" onClick={() => act({ type: "cCreate" })} disabled={!b.name.trim() || !location.trim()}>
          <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
          Create project
        </AppButton>
      </div>
    </section>
  );
}

/** Below this body width (px) the Blueprint panel is a tab beside the chat instead of a column. */
const SPLIT_MIN_WIDTH = 600;

function BuilderView({ state, act, live, reducedMotion, onAdd }: { state: State; act: (action: Action) => void; live: boolean; reducedMotion: boolean; onAdd: () => void }) {
  const { b } = state;
  const logRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useFollow(logRef, reducedMotion, b.stage !== "hero" && !b.commit);

  // The desktop shows the Blueprint in the right sidebar; narrow replicas switch between it and the chat.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWide(entry.contentRect.width >= SPLIT_MIN_WIDTH);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const chatShown = wide || !b.showPanel;
  const panelShown = wide || b.showPanel;
  const hero = b.stage === "hero";
  const lastAgent = [...b.items].reverse().find((item) => item.kind === "agent");
  const tab = cn("inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[11.5px] transition-colors", FOCUS);
  const composer = (
    <BuilderComposer
      draft={b.draft}
      hero={hero}
      surprise={b.items.length <= 1}
      disabled={b.stage === "thinking" || b.stage === "generating"}
      onDraft={(text) => act({ type: "bDraft", text })}
      onSubmit={() => act({ type: "bSubmit" })}
      onSurprise={() => act({ type: "bSurprise" })}
    />
  );

  return (
    <div className="flex h-full flex-col">
      {/* Demo-only strip: the sidebar entry point and the Blueprint, when the replica is too narrow to show them. */}
      <div className={cn("flex h-10 shrink-0 items-center justify-end gap-1.5 border-b border-app-line/10 px-3", wide && "md:hidden")}>
        <span role="group" aria-label="View" className={cn("mr-auto flex rounded-md border border-app-line/10 p-0.5", wide && "hidden")}>
          <button
            type="button"
            aria-pressed={!b.showPanel}
            onClick={() => act({ type: "bPanel", show: false })}
            className={cn(tab, !b.showPanel ? "bg-app-surface text-app-fg" : "text-app-muted")}
          >
            Chat
          </button>
          <button
            type="button"
            aria-pressed={b.showPanel}
            onClick={() => act({ type: "bPanel", show: true })}
            className={cn(tab, b.showPanel ? "bg-app-surface text-app-fg" : "text-app-muted")}
          >
            Blueprint
            {b.stage === "ready" && !b.commit && !b.showPanel && <span className="h-1.5 w-1.5 rounded-full bg-app-primary" aria-hidden="true" />}
          </button>
        </span>
        <MobileAdd onAdd={onAdd} />
      </div>

      <div ref={bodyRef} className={cn("grid min-h-0 flex-1", wide ? "grid-cols-[minmax(0,1fr)_15rem]" : "grid-cols-1")}>
        <div className={cn("min-h-0 min-w-0 flex-col", chatShown ? "flex" : "hidden")}>
          {b.commit ? (
            <div className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto [scrollbar-width:thin]">
              <CommitView state={state} act={act} live={live} />
            </div>
          ) : hero ? (
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-5 [scrollbar-width:thin] sm:px-6">
              <div className="w-full max-w-[520px]">
                <div className="mb-4 text-center">
                  <Sparkles className="mx-auto h-7 w-7 text-app-primary" aria-hidden="true" />
                  <h4 className="mt-2 text-[13.5px] font-medium text-app-fg">Describe your app idea</h4>
                  <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-app-muted">
                    One or two sentences are enough — the Builder will interview you briefly and propose a full blueprint. You can also ask it to
                    decide everything for you.
                  </p>
                </div>
                {composer}
                {/* Demo-only shortcut: a sample idea to send. */}
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => act({ type: "bSubmit", text: IDEA })}
                    className={cn(
                      "inline-flex max-w-full items-start gap-2 rounded-md border border-app-line/15 px-3 py-1.5 text-left text-[12px] text-app-soft transition-colors hover:bg-app-line/5 hover:text-app-fg",
                      FOCUS,
                    )}
                  >
                    <span className="text-app-muted">Try:</span>
                    {IDEA}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div
                ref={logRef}
                role="log"
                aria-label="Builder conversation"
                className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 py-4 [scrollbar-width:thin] sm:px-4 [&>*]:shrink-0"
              >
                {b.items.map((item) => {
                  switch (item.kind) {
                    case "user":
                      return <UserBubble key={item.id} text={item.text} />;
                    case "agent":
                      return (
                        <div key={item.id} className="flex flex-col gap-2">
                          <AgentText text={item.text} />
                          {item.options && (
                            <OptionChips
                              options={item.options}
                              enabled={b.stage === "asking" && item === lastAgent}
                              onPick={(option) => act({ type: "bSubmit", text: option })}
                            />
                          )}
                        </div>
                      );
                    case "surprise":
                      return <DecisionCard key={item.id} kind="surprise" settled />;
                    case "approve":
                      return <DecisionCard key={item.id} kind="approve" settled={b.approved} onAction={() => act({ type: "bApprove" })} />;
                    case "gen":
                      return b.stage === "generating" ? <GenerationProgress key={item.id} gen={b.gen} live={live} /> : null;
                  }
                })}
                {b.stage === "asking" && <DecisionCard kind="surprise" settled={false} onAction={() => act({ type: "bSurprise" })} />}
                {b.stage === "thinking" && <Thinking live={live} />}
              </div>
              <div className="shrink-0 px-3 pb-3 pt-1 sm:px-4">{composer}</div>
            </>
          )}
        </div>
        <div className={cn("min-h-0 min-w-0 flex-col", panelShown ? "flex" : "hidden")}>
          <BlueprintPanel b={b} live={live} split={wide} onCreateSpecs={() => act({ type: "createSpecs" })} />
        </div>
      </div>
    </div>
  );
}

// ─── Talk it through in a mission ────────────────────────────────────────────

function OpeningCard({ waiting, live }: { waiting: boolean; live: boolean }) {
  return (
    <section
      aria-labelledby="projects-demo-opening"
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-app-card/85 px-4 py-4 transition-colors duration-700 sm:px-5",
        waiting ? "border-app-primary/30 shadow-glow-brand" : "border-app-line/15",
        ENTER,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-full bg-app-primary/10 blur-3xl" />
      <div className="relative space-y-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-app-primary/15 text-app-primary ring-1 ring-app-primary/30">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex items-center gap-1.5 text-[12px] text-app-muted">
            {waiting ? <LiveDot tone="success" live={live} /> : <span className="h-2 w-2 rounded-full bg-app-muted/50" aria-hidden="true" />}
            {waiting ? "Listening" : "Mission started"}
          </span>
        </div>
        <div className="space-y-1">
          <h4 id="projects-demo-opening" className="text-[17px] font-semibold text-app-fg">
            What&apos;s your mission today?
          </h4>
          <p className="text-[12.5px] leading-relaxed text-app-muted">
            Tell me the idea or the goal you want to reach. I&apos;ll find the repositories that fit and set the project up for you.
          </p>
        </div>
        <ol className="grid gap-2 sm:grid-cols-3" aria-label="What happens next">
          {OPENING_STEPS.map(({ icon: Icon, title, hint }) => (
            <li key={title} className="flex items-start gap-2 rounded-lg border border-app-line/10 bg-app-surface/40 px-2.5 py-2">
              <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
              <span className="space-y-0.5">
                <span className="block text-[12px] font-medium text-app-fg">{title}</span>
                <span className="block text-[11.5px] leading-snug text-app-muted">{hint}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="flex items-center gap-1.5 text-[11.5px] text-app-muted">
          <Sparkles className="h-3 w-3 shrink-0 text-app-highlight" aria-hidden="true" />
          Want a brand-new project? Just ask: I&apos;ll create it and add it to Specrails for you.
        </p>
        {waiting && (
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-app-primary">
            <ArrowDown className="h-3.5 w-3.5 shrink-0 motion-safe:animate-bounce" aria-hidden="true" />
            Write your idea below
          </p>
        )}
      </div>
    </section>
  );
}

function SearchActivity({ step, live }: { step: number; live: boolean }) {
  const shown = Math.min(SEARCH_ROWS.length, step + 1);
  return (
    <ul aria-label="Agent activity" className={cn("flex flex-col gap-1.5", ENTER)}>
      {SEARCH_ROWS.slice(0, shown).map((row, i) => {
        const done = i < step;
        return (
          <li key={row.done} className={cn("flex min-w-0 items-center gap-2 text-[12.5px]", ENTER)}>
            <span className="flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
              {done ? <Check className="h-3.5 w-3.5 text-app-success motion-safe:animate-in zoom-in-50" /> : <LiveDot tone="primary" live={live} />}
            </span>
            <span className={cn("min-w-0 break-words", done ? "text-app-fg" : "text-app-soft")}>{done ? row.done : row.active}</span>
          </li>
        );
      })}
    </ul>
  );
}

function PlanCard({ m, act }: { m: MissionState; act: (action: Action) => void }) {
  const id = useId();
  const chosen = included(m);
  if (m.stage === "dismissed") {
    return (
      <p className={cn("flex items-center gap-1.5 text-[12px] text-app-muted", ENTER)}>
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Workspace plan dismissed.
      </p>
    );
  }
  if (m.project !== null) {
    return (
      <p className={cn("flex items-start gap-1.5 text-[12px] text-app-muted", ENTER)} role="status">
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-success" aria-hidden="true" />
        <span>
          Workspace ready: created project “{m.projectName.trim()}” with {chosen.map((repo) => repo.name).join(", ")}.
        </span>
      </p>
    );
  }
  const loading = m.stage === "planLoading";
  const applying = m.stage === "applying";
  const busy = loading || applying;
  return (
    <section
      role="group"
      aria-labelledby={`${id}-label`}
      aria-busy={busy || undefined}
      className={cn("overflow-hidden rounded-xl border border-app-line/15 bg-app-card/80 shadow-sm", ENTER)}
    >
      <div className="flex items-center gap-2 border-b border-app-line/10 bg-app-surface/40 px-3.5 py-2">
        <FolderGit2 className="h-3.5 w-3.5 text-app-primary" aria-hidden="true" />
        <span id={`${id}-label`} className="text-[13px] font-semibold text-app-fg">
          Workspace for this work
        </span>
      </div>
      <div className="space-y-3 px-3.5 py-3">
        <p className="text-[13px] leading-snug text-app-fg">{PLAN_REASON}</p>
        {loading ? (
          <p className="flex items-center gap-1.5 text-[12px] text-app-muted">
            <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
            Checking what is already on this computer…
          </p>
        ) : (
          <>
            <label className="block space-y-1 text-[12px]">
              <span className="font-medium text-app-muted">New project</span>
              <input
                value={m.projectName}
                disabled={busy}
                maxLength={80}
                onChange={(event) => act({ type: "mName", value: event.target.value })}
                className={INPUT}
              />
            </label>
            <ul className="space-y-2" aria-label="Repositories">
              {PLAN_REPOS.map((repo) => (
                <PlanRow
                  key={repo.id}
                  repo={repo}
                  checked={m.include[repo.id]}
                  disabled={busy}
                  applying={applying}
                  percent={m.percent}
                  destination={m.destinations[repo.id]}
                  onToggle={() => act({ type: "mToggle", id: repo.id })}
                  onDestination={(value) => act({ type: "mDest", id: repo.id, value })}
                />
              ))}
            </ul>
          </>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 text-[12px] text-app-muted" role="status">
            {applying ? "Setting up the workspace…" : null}
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            <AppButton variant="ghost" disabled={busy} onClick={() => act({ type: "mDismiss" })}>
              Not now
            </AppButton>
            <AppButton variant="primary" disabled={busy || chosen.length === 0 || !m.projectName.trim()} onClick={() => act({ type: "mApprove" })}>
              {applying && <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />}
              Create project
            </AppButton>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlanRow({
  repo,
  checked,
  disabled,
  applying,
  percent,
  destination,
  onToggle,
  onDestination,
}: {
  repo: PlanRepo;
  checked: boolean;
  disabled: boolean;
  applying: boolean;
  percent: number;
  destination: string;
  onToggle: () => void;
  onDestination: (value: string) => void;
}) {
  const id = useId();
  const action =
    repo.action === "registered"
      ? `Already in Specrails at ${repo.source}`
      : repo.action === "clone"
        ? applying && checked
          ? `Cloning… ${percent}%`
          : "Will be cloned here:"
        : applying && checked
          ? "Creating the repository…"
          : "Will be created here:";
  const ActionIcon = repo.action === "registered" ? FolderOpen : GitBranch;
  return (
    <li className={cn("rounded-lg border border-app-line/10 bg-app-surface/30 px-2.5 py-2 transition-opacity", !checked && "opacity-60")}>
      <div className="flex items-start gap-2">
        <input
          id={`${id}-check`}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onToggle}
          aria-describedby={`${id}-action`}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-app-primary"
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          <label htmlFor={`${id}-check`} className="block truncate text-[13px] font-medium text-app-fg">
            {repo.name}
          </label>
          {repo.source ? (
            <p className="truncate font-mono text-[11.5px] text-app-muted" title={repo.source}>
              {repo.source}
            </p>
          ) : (
            <p className="text-[11.5px] text-app-muted">New repository</p>
          )}
          <p className="text-[11.5px] leading-snug text-app-muted">{repo.why}</p>
          <div id={`${id}-action`} className="flex items-center gap-1.5 pt-0.5 text-[11.5px] text-app-muted">
            <ActionIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 tabular-nums">{action}</span>
          </div>
          {repo.action !== "registered" && (
            <input
              value={destination}
              disabled={disabled || !checked}
              aria-label={`Clone destination for ${repo.name}`}
              onChange={(event) => onDestination(event.target.value)}
              className={cn(INPUT, "mt-1 h-7 font-mono text-[11.5px]")}
            />
          )}
        </div>
      </div>
    </li>
  );
}

function IntentCard({ m, onChoose }: { m: MissionState; onChoose: (path: "explore" | "delegate") => void }) {
  const open = m.stage === "intent";
  const paths = [
    { id: "explore" as const, icon: Waves, label: "Explore", hint: "Build it together in an isolated Intent session; the spec comes from what you build." },
    { id: "delegate" as const, icon: FileText, label: "Delegate", hint: "The agent writes the spec from this intent for you to review, then a rail builds it." },
  ];
  return (
    <section aria-label="Intent" className={cn("overflow-hidden rounded-xl border border-app-intent/25 bg-app-card/80 shadow-sm", ENTER)}>
      <div className="flex items-center gap-1.5 border-b border-app-line/10 bg-app-intent/[0.06] px-3.5 py-2 text-[12px] font-semibold text-app-intent">
        <Compass className="h-3 w-3" aria-hidden="true" />
        Intent
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-app-intent/30 px-2 py-0.5 text-[11px] font-medium">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-app-intent" />
          Agreed
        </span>
      </div>
      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <p className="text-[14px] font-semibold leading-snug text-app-fg">{MISSION_TITLE}</p>
        <div>
          <p className="text-[11px] text-app-muted">Problem</p>
          <p className="text-[13px] leading-snug text-app-fg">Shoppers can fill a cart but can’t pay: the storefront has no checkout and the API has no orders.</p>
        </div>
        <div>
          <p className="text-[11px] text-app-muted">Outcome sought</p>
          <p className="text-[13px] leading-snug text-app-fg">A shopper goes from the cart to a paid, confirmed order without leaving the shop.</p>
        </div>
        <div>
          <p className="text-[11px] text-app-muted">How we will know</p>
          <ul className="flex flex-col gap-0.5">
            {["A shopper pays for the cart and sees an order confirmation", "The order is stored once, even if payment is retried", "Stock goes down when the payment is confirmed"].map(
              (signal) => (
                <li key={signal} className="flex items-start gap-1.5 text-[13px] leading-snug text-app-fg">
                  <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-app-fg/30" />
                  <span className="min-w-0">{signal}</span>
                </li>
              ),
            )}
          </ul>
        </div>
        <div role="group" aria-label="How do you want to continue?" className="flex flex-col gap-2 border-t border-app-line/10 pt-2.5">
          <p className="text-[11px] text-app-muted">How do you want to continue?</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {paths.map(({ id, icon: Icon, label, hint }) => {
              const chosen = m.path === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={!open}
                  aria-pressed={chosen}
                  onClick={() => onChoose(id)}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors",
                    FOCUS,
                    chosen
                      ? "border-app-intent/45 bg-app-intent/[0.08]"
                      : open
                        ? "border-app-line/15 bg-app-surface/50 hover:border-app-primary/45 hover:bg-app-primary/[0.06]"
                        : "cursor-default border-app-line/10 bg-app-surface/30 opacity-70",
                  )}
                >
                  <span className="flex w-full items-center gap-1.5 text-[12px] font-semibold text-app-fg">
                    <Icon className={cn("h-3.5 w-3.5", chosen && "text-app-intent")} aria-hidden="true" />
                    {label}
                    {chosen && <Check className="ml-auto h-3.5 w-3.5 text-app-intent" aria-hidden="true" />}
                  </span>
                  <span className="text-[11.5px] leading-snug text-app-muted">{hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function MissionView({
  state,
  act,
  live,
  reducedMotion,
  onAdd,
}: {
  state: State;
  act: (action: Action) => void;
  live: boolean;
  reducedMotion: boolean;
  onAdd: () => void;
}) {
  const { m } = state;
  const id = useId();
  const logRef = useRef<HTMLDivElement>(null);
  useFollow(logRef, reducedMotion, true);
  const project = state.projects.find((p) => p.key === m.project);
  const thinking = m.stage === "thinking" || m.pending > 0;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    act({ type: "mSubmit" });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-app-line/10 px-3 text-[13px] sm:px-4">
        <span className="hidden shrink-0 text-app-muted sm:inline">{project ? project.name : "Home"}</span>
        <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-app-muted sm:inline" aria-hidden="true" />
        <span className="min-w-0 truncate text-app-fg">{m.items.length > 0 ? MISSION_TITLE : "New mission"}</span>
        <span className="ml-auto flex shrink-0 items-center gap-2">
          <MobileAdd onAdd={onAdd} />
        </span>
      </div>
      <div
        ref={logRef}
        role="log"
        aria-label="Mission conversation"
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 py-4 [scrollbar-width:thin] sm:px-4 [&>*]:shrink-0"
      >
        <OpeningCard waiting={m.stage === "opening"} live={live} />
        {m.items.map((item) => {
          switch (item.kind) {
            case "user":
              return <UserBubble key={item.id} text={item.text} />;
            case "agent":
              return <AgentText key={item.id} text={item.text} />;
            case "search":
              return <SearchActivity key={item.id} step={m.search} live={live} />;
            case "plan":
              return <PlanCard key={item.id} m={m} act={act} />;
            case "intent":
              return <IntentCard key={item.id} m={m} onChoose={(path) => act({ type: "mChoose", path })} />;
          }
        })}
        {thinking && <Thinking live={live} />}
      </div>
      <form onSubmit={submit} className="shrink-0 px-3 pb-3 pt-1 sm:px-4">
        {m.stage === "opening" && !m.draft && (
          <button
            type="button"
            onClick={() => act({ type: "mSubmit", text: MISSION_MESSAGE })}
            className={cn(
              "mb-2 inline-flex max-w-full items-start gap-2 rounded-xl border border-app-line/15 bg-app-card px-3 py-1.5 text-left text-[12px] text-app-soft transition-colors hover:border-app-primary/50 hover:text-app-fg",
              FOCUS,
            )}
          >
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
            <span>
              <span className="sr-only">Try: </span>
              {MISSION_MESSAGE}
            </span>
          </button>
        )}
        <MissionComposer canSend={!!m.draft.trim()} onSend={() => act({ type: "mSubmit" })} streaming={thinking || m.stage === "searching"}>
          <label htmlFor={id} className="sr-only">
            Message the agent
          </label>
          <input
            id={id}
            value={m.draft}
            onChange={(event) => act({ type: "mDraft", text: event.target.value })}
            placeholder="Reply, or @ to reference…"
            autoComplete="off"
            className="w-full bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted"
          />
        </MissionComposer>
      </form>
    </div>
  );
}

// ─── Demo ─────────────────────────────────────────────────────────────────────

/** A timer that dispatches `step` while it is defined; re-armed when `deps` change. */
function useTimedStep(step: [number, Action] | null, dispatch: (action: Action) => void, key: string) {
  useEffect(() => {
    if (!step) return;
    const [delay, action] = step;
    const id = window.setTimeout(() => dispatch(action), delay);
    return () => window.clearTimeout(id);
    // `key` captures every value the step depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, dispatch]);
}

export default function ProjectsDemo() {
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
  const live = !reducedMotion;
  const { b, m } = state;

  const modal = modalStep(state);
  useTimedStep(modal, dispatch, `${state.adding}|${state.cloning}|${state.prereqChecking}|${b.commit}|${b.createStep}|${b.github}`);
  useTimedStep(builderStep(b), dispatch, `${b.stage}|${b.gen}|${b.items.length}`);
  useTimedStep(missionStep(m), dispatch, `${m.stage}|${m.search}|${m.percent}|${m.pending}|${m.items.length}`);

  const settling = state.projects.find((p) => p.setup === "running");
  useTimedStep(settling ? [SETUP_MS, { type: "settle", key: settling.key }] : null, dispatch, `settle-${settling?.key ?? "none"}`);
  useTimedStep(state.toast ? [TOAST_MS, { type: "hideToast", id: state.toast.id }] : null, dispatch, `toast-${state.toast?.id ?? "none"}`);

  const openChooser = () => act({ type: "openChooser" });
  const activeProject = state.projects.find((p) => p.key === state.active) ?? state.projects[0];

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Interactive demo: add a project to Specrails by talking it through in a mission, adding an existing repository, or building a new project from an idea"
    >
      <AppWindow
        projects={
          <ProjectsNav
            projects={state.projects}
            active={state.active}
            surface={state.surface}
            live={live}
            chooserOpen={state.modal === "chooser"}
            homeMission={m.project === null && (state.surface === "mission" || m.items.length > 0) ? (m.items.length > 0 ? MISSION_TITLE : "New mission") : null}
            onSelect={(key) => act({ type: "selectProject", key })}
            onMission={() => act({ type: "openMission" })}
            onAdd={openChooser}
          />
        }
      >
        <div className="h-[540px] md:h-[560px]">
          {state.surface === "home" && <ProjectHome key={activeProject.key} project={activeProject} onAdd={openChooser} />}
          {state.surface === "builder" && <BuilderView state={state} act={act} live={live} reducedMotion={reducedMotion} onAdd={openChooser} />}
          {state.surface === "mission" && <MissionView state={state} act={act} live={live} reducedMotion={reducedMotion} onAdd={openChooser} />}
        </div>

        {state.modal === "chooser" && (
          <Chooser
            onMission={() => act({ type: "chooseMission" })}
            onExisting={() => act({ type: "chooseExisting" })}
            onNew={() => act({ type: "chooseNew" })}
            onClose={() => act({ type: "closeModal" })}
          />
        )}
        {state.modal === "existing" && <ExistingForm state={state} act={act} />}
        {state.modal === "clone" && <CloneForm state={state} act={act} />}

        {state.toast && (
          <div
            key={state.toast.id}
            role="status"
            className="absolute bottom-3 right-3 z-40 flex w-[356px] max-w-[calc(100%-1.5rem)] items-start gap-2 overflow-hidden rounded-lg border border-app-success/30 bg-app-card/90 p-3 pr-8 text-[12px] text-app-fg shadow-glow-elevated backdrop-blur motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <CircleCheck className="mt-[2px] h-4 w-4 shrink-0 fill-app-fg text-app-card" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-[13px] font-medium leading-snug">{state.toast.text}</span>
            <button
              type="button"
              aria-label="Close toast"
              onClick={() => act({ type: "hideToast", id: state.toast!.id })}
              className={cn("absolute right-1.5 top-1.5 rounded-md p-0.5 text-app-muted transition-colors hover:text-app-fg", FOCUS)}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </AppWindow>
    </div>
  );
}
