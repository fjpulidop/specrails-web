import { useEffect, useId, useRef, useState, type ComponentType, type FormEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Code2,
  Compass,
  FileText,
  Folder,
  FolderGit2,
  FolderOpen,
  Gauge,
  GitBranch,
  Hammer,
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
} from "lucide-react";
import { AppButton, AppWindow, LiveDot, StatusPill } from "@/components/demos/AppFrame";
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
 *   opens the commit form, the creation steps tick and "Project created".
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
  /** Created by the Project Builder: its Milestone-1 backlog is on the board. */
  specs?: boolean;
  launched?: boolean;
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
type Modal = null | "chooser" | "existing" | "clone" | "commit";

type BuilderStage = "hero" | "thinking" | "asking" | "approve" | "generating" | "ready";
type BItem =
  | { kind: "user"; id: number; text: string }
  | { kind: "agent"; id: number; text: string; options?: readonly string[] }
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
  /** -1 the form; 0…n-1 the running step; n created. */
  createStep: number;
  continueAuto: boolean;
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
  createStep: -1,
  continueAuto: true,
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
  | { type: "browse" }
  | { type: "refreshPrereq" }
  | { type: "prereqDone" }
  | { type: "openClone" }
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
  | { type: "exitBuilder" }
  | { type: "createSpecs" }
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
      if (state.modal === "commit" && b.createStep >= 0 && b.createStep < createSteps(b.github).length) return state;
      return { ...state, modal: "chooser" };
    case "closeModal":
      if (state.adding || state.cloning) return state;
      if (state.modal === "commit" && b.createStep >= 0 && b.createStep < createSteps(b.github).length) return state;
      if (state.modal === "clone") return { ...state, modal: "existing" };
      if (state.modal === "commit" && b.createStep >= createSteps(b.github).length) return reducer(state, { type: "openProject" });
      return { ...state, modal: null };
    case "chooseExisting":
      if (state.modal !== "chooser") return state;
      return { ...state, modal: "existing", path: "", displayName: "", cloneUrl: CLONE_URL, cloneDest: CLONE_DEST };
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
    case "browse":
      // The native picker ("Select project folder") also pre-fills the display name.
      return { ...state, path: BROWSED_PATH, displayName: state.displayName || basename(BROWSED_PATH) };
    case "refreshPrereq":
      return { ...state, prereqChecking: true };
    case "prereqDone":
      return { ...state, prereqChecking: false };
    case "openClone":
      if (state.modal !== "existing" || state.adding) return state;
      return { ...state, modal: "clone" };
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
      if (!text || b.stage === "thinking" || b.stage === "generating" || b.stage === "ready") return state;
      const patch: Partial<BuilderState> = { draft: "", stage: "thinking" };
      if (b.turn === 1) patch.audience = text;
      if (b.turn === 2) patch.platform = text;
      return bItem(state, (id) => ({ kind: "user", id, text }), patch);
    }
    case "bSurprise": {
      if (b.stage !== "hero") return state;
      const text =
        "Here’s a blueprint I’d build: Chore Board, a web app where flatmates add chores, rotate them weekly and tick them off. TypeScript, React and SQLite, in 3 milestones.";
      const next = bItem(state, (id) => ({ kind: "user", id, text: "Surprise me" }), { draft: "" });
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
      return { ...state, b: { ...b, gen, stage: gen >= GEN_DONE ? "ready" : "generating" } };
    }
    case "bPanel":
      return { ...state, b: { ...b, showPanel: action.show } };
    case "exitBuilder":
      return { ...state, surface: "home" };
    case "createSpecs":
      if (b.stage !== "ready" || state.modal) return state;
      return { ...state, modal: "commit", b: { ...b, createStep: -1 } };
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
      if (state.modal !== "commit" || b.createStep !== -1 || !b.name.trim() || !commitLocation(b).trim()) return state;
      return { ...state, b: { ...b, createStep: 0 } };
    case "cTick": {
      const total = createSteps(b.github).length;
      if (state.modal !== "commit" || b.createStep < 0 || b.createStep >= total) return state;
      const createStep = b.createStep + 1;
      const next = { ...state, b: { ...b, createStep } };
      // "Register the project": the project appears in the sidebar, set up offline already.
      if (createStep === CREATE_STEPS.length)
        return { ...addProject(next, { name: slug(b.name.trim()), path: commitLocation(b), setup: "done", specs: true }), active: state.active };
      return next;
    }
    case "cAuto":
      return { ...state, b: { ...b, continueAuto: !b.continueAuto } };
    case "launchM1":
    case "openProject": {
      if (state.modal !== "commit" || b.createStep < createSteps(b.github).length) return state;
      const created = state.projects[state.projects.length - 1];
      const launched = action.type === "launchM1";
      return {
        ...state,
        modal: null,
        surface: "home",
        active: created.key,
        projects: state.projects.map((p) => (p.key === created.key ? { ...p, launched: p.launched || launched } : p)),
      };
    }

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
  if (state.modal === "commit" && b.createStep >= 0 && b.createStep < createSteps(b.github).length)
    return [CREATE_STEP_MS, { type: "cTick" }];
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
  "h-8 w-full min-w-0 rounded-md border border-app-line/15 bg-app-bg px-2.5 text-[12.5px] text-app-fg outline-none transition-colors placeholder:text-app-muted focus:border-app-primary/50 focus:ring-2 focus:ring-app-primary/20 disabled:opacity-60";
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
    <div role="status" className={cn("flex items-center gap-2 text-[12.5px] text-app-muted", ENTER)}>
      <LiveDot tone="primary" live={live} />
      Thinking…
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
  footer,
  children,
}: {
  size?: "form" | "wide";
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  onClose: () => void;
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
          "flex max-h-full w-full flex-col overflow-hidden rounded-xl border border-app-line/15 bg-app-card shadow-glow-elevated motion-safe:animate-in zoom-in-95 duration-200",
          size === "wide" ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="flex shrink-0 items-start gap-3 px-4 pb-3 pt-4 sm:px-5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-app-primary/10 text-app-primary" aria-hidden="true">
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 id={`${id}-title`} className="text-[15px] font-semibold leading-tight text-app-fg">
              {title}
            </h3>
            {description && (
              <p id={`${id}-desc`} className="mt-1 text-[12.5px] leading-snug text-app-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={cn("-mr-1 rounded-md p-1 text-app-muted transition-colors hover:bg-app-surface hover:text-app-fg", FOCUS)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 [scrollbar-width:thin] sm:px-5">{children}</div>
        {footer && <div className="flex shrink-0 items-center justify-end gap-2 border-t border-app-line/10 px-4 py-3 sm:px-5">{footer}</div>}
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
  onSelect,
  onMission,
  onAdd,
}: {
  projects: Project[];
  active: number;
  surface: Surface;
  live: boolean;
  chooserOpen: boolean;
  onSelect: (key: number) => void;
  onMission: () => void;
  onAdd: () => void;
}) {
  const row = cn("flex w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors", FOCUS);
  return (
    <nav aria-label="Projects">
      <p className="px-2.5 pb-1 text-[11px] text-app-muted">Projects</p>
      <ul className="flex flex-col gap-0.5">
        {projects.map((project) => {
          const selected = surface === "home" && project.key === active;
          return (
            <li key={project.key} className="motion-safe:animate-in fade-in slide-in-from-left-1 duration-300">
              <button
                type="button"
                onClick={() => onSelect(project.key)}
                aria-current={selected ? "page" : undefined}
                title={project.setup === "running" ? "Setting up workspace…" : undefined}
                className={cn(row, "relative", selected ? "bg-app-surface text-app-fg" : "text-app-soft hover:bg-app-line/5 hover:text-app-fg")}
              >
                {selected && <span aria-hidden="true" className="absolute inset-y-1.5 left-0 w-0.5 rounded bg-app-primary" />}
                <Folder className={cn("h-3.5 w-3.5 shrink-0", selected ? "text-app-primary" : "text-app-muted")} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{project.name}</span>
                  {project.setup === "running" && (
                    <span className="block truncate text-[10.5px] leading-tight text-app-muted">Setting up workspace…</span>
                  )}
                </span>
                {project.setup === "running" && <LiveDot tone="primary" live={live} small />}
              </button>
              {project.mission && (
                <button
                  type="button"
                  onClick={onMission}
                  aria-current={surface === "mission" ? "page" : undefined}
                  className={cn(
                    row,
                    "ml-2 w-[calc(100%-0.5rem)] py-1 text-[12.5px]",
                    surface === "mission" ? "bg-app-line/5 text-app-fg" : "text-app-soft hover:bg-app-line/5 hover:text-app-fg",
                  )}
                >
                  <MessageSquare className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
                  <span className="truncate">{project.mission}</span>
                </button>
              )}
            </li>
          );
        })}
        <li className="sticky bottom-0 bg-app-sidebar">
          <button
            type="button"
            onClick={onAdd}
            aria-haspopup="dialog"
            aria-expanded={chooserOpen}
            className={cn(row, chooserOpen ? "bg-app-primary/10 text-app-primary" : "text-app-muted hover:bg-app-line/5 hover:text-app-fg")}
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
function MobileAdd({ onAdd }: { onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-app-line/15 px-2 text-[12px] text-app-fg transition-colors hover:border-app-primary/50 md:hidden",
        FOCUS,
      )}
    >
      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Add project</span>
    </button>
  );
}

// ─── Chooser ─────────────────────────────────────────────────────────────────

function Chooser({ onMission, onExisting, onNew, onClose }: { onMission: () => void; onExisting: () => void; onNew: () => void; onClose: () => void }) {
  const card = cn("flex rounded-lg border p-3.5 text-left transition-colors sm:p-4", FOCUS);
  return (
    <Modal icon={FolderOpen} title="Add project" description="Bring an existing repository, or build a brand-new project from an idea." onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onMission}
          className={cn(card, "col-span-2 items-start gap-3 border-app-primary/40 bg-app-primary/5 hover:border-app-primary/60 hover:bg-app-primary/10")}
        >
          <MessagesSquare className="mt-0.5 h-5 w-5 shrink-0 text-app-primary" aria-hidden="true" />
          <span className="flex flex-col gap-1">
            <span className="text-[13.5px] font-medium text-app-fg">Talk it through in a mission</span>
            <span className="text-[12px] leading-snug text-app-muted">
              Tell the agent what you want to achieve: it finds the repositories that fit (or creates a new one) and sets the project up for you.
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={onExisting}
          className={cn(card, "flex-col items-start gap-2 border-app-line/15 hover:border-app-primary/50 hover:bg-app-primary/5")}
        >
          <FolderGit2 className="h-5 w-5 text-app-info" aria-hidden="true" />
          <span className="text-[13.5px] font-medium text-app-fg">Existing project</span>
          <span className="text-[12px] leading-snug text-app-muted">Use a local repository or clone one from GitHub.</span>
        </button>
        <button
          type="button"
          onClick={onNew}
          className={cn(card, "flex-col items-start gap-2 border-app-line/15 hover:border-app-highlight/50 hover:bg-app-highlight/5")}
        >
          <Sparkles className="h-5 w-5 text-app-highlight" aria-hidden="true" />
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
        <div className="flex items-center gap-2 rounded-md border border-app-success/30 bg-app-success/10 px-3 py-2 text-[12.5px] text-app-success">
          {prereqChecking ? (
            <Loader2 className="h-4 w-4 shrink-0 motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="min-w-0 flex-1" role="status">
            {prereqChecking ? "Checking developer tools…" : "All required tools detected"}
          </span>
          <button
            type="button"
            onClick={() => act({ type: "refreshPrereq" })}
            disabled={prereqChecking}
            className={cn("inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] text-app-success hover:bg-app-success/10", FOCUS)}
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
              className={cn(INPUT, "font-mono text-[12px]")}
            />
            <button
              type="button"
              onClick={() => act({ type: "browse" })}
              disabled={adding}
              aria-label="Browse for folder"
              title="Browse for folder"
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-app-line/15 text-app-fg transition-colors hover:border-app-primary/50 hover:bg-app-primary/5",
                FOCUS,
              )}
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className={HINT}>Absolute path to the project root</p>
          <div>
            <AppButton onClick={() => act({ type: "openClone" })} disabled={adding} className="mt-0.5">
              <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clone from GitHub
            </AppButton>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-name`} className={LABEL}>
            Display name <span className="font-normal text-app-muted">(optional)</span>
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

        <details className="group rounded-md border border-app-line/15 px-3 py-2">
          <summary className={cn("flex cursor-pointer select-none list-none items-center [&::-webkit-details-marker]:hidden gap-1.5 rounded text-[12px] font-medium text-app-fg", FOCUS)}>
            <ChevronRight className="h-3.5 w-3.5 text-app-muted transition-transform group-open:rotate-90" aria-hidden="true" />
            Multi-repository setup
          </summary>
          <div className="mt-3 flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className={LABEL}>Code workspace path</span>
              <textarea
                rows={2}
                placeholder={state.path || "/Users/me/my-project"}
                className={cn(INPUT, "h-auto resize-none py-1.5 font-mono text-[12px]")}
              />
              <span className={HINT}>
                Optional. One directory per line, absolute or relative to this repository. Empty uses the repository folder. Implement and loop
                runs verify each listed code workspace.
              </span>
            </label>
            <div className="flex flex-col gap-1.5">
              <span className={LABEL}>Additional folders</span>
              <p className={HINT}>
                A project has one shared backlog and one or more code workspaces. A workspace may be the project folder or a folder inside a
                repository.
              </p>
              <div>
                <AppButton disabled>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add folder
                </AppButton>
              </div>
            </div>
          </div>
        </details>
      </form>
    </Modal>
  );
}

function CloneForm({ state, act }: { state: State; act: (action: Action) => void }) {
  const id = useId();
  const { cloning } = state;
  return (
    <Modal
      icon={FolderGit2}
      title="Clone from GitHub"
      description="Create a local copy, then add it to your project."
      onClose={() => act({ type: "backToExisting" })}
      footer={
        <>
          <AppButton variant="ghost" onClick={() => act({ type: "backToExisting" })} disabled={cloning}>
            Cancel
          </AppButton>
          <AppButton variant="primary" onClick={() => act({ type: "clone" })} disabled={cloning || !state.cloneUrl.trim() || !state.cloneDest.trim()}>
            {cloning && <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />}
            Clone repository
          </AppButton>
        </>
      }
    >
      <div className="flex flex-col gap-3.5">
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
            className={cn(INPUT, "font-mono text-[12px]")}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-dest`} className={LABEL}>
            Destination (new folder)
          </label>
          <div className="flex gap-2">
            <input
              id={`${id}-dest`}
              value={state.cloneDest}
              onChange={(event) => act({ type: "setCloneDest", value: event.target.value })}
              placeholder="/Users/me/projects/repo"
              disabled={cloning}
              autoComplete="off"
              className={cn(INPUT, "font-mono text-[12px]")}
            />
            <AppButton onClick={() => act({ type: "chooseParent" })} disabled={cloning} className="shrink-0">
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Choose parent folder</span>
              <span className="sr-only sm:hidden">Choose parent folder</span>
            </AppButton>
          </div>
          <p className={HINT}>
            The parent folder must exist; the new folder must not. Uses Git credentials configured on this computer. A completed clone stays on
            disk even if you cancel adding it.
          </p>
        </div>
        <p className="rounded-md border border-app-line/10 bg-app-surface/40 px-2.5 py-1.5 text-[12px] text-app-muted" role="status">
          {cloning ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
              Cloning… This may take a few minutes.
            </span>
          ) : (
            <>
              Clone into: <Mono>{state.cloneDest || "…"}</Mono>
            </>
          )}
        </p>
      </div>
    </Modal>
  );
}

// ─── Home (the selected project) ─────────────────────────────────────────────

function ProjectHome({ project, live, onAdd }: { project: Project; live: boolean; onAdd: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-app-line/10 px-4 text-[13px]">
        <Folder className="h-3.5 w-3.5 shrink-0 text-app-primary" aria-hidden="true" />
        <span className="min-w-0 truncate font-medium text-app-fg">{project.name}</span>
        {project.setup === "running" && (
          <StatusPill tone="primary" live={live} className="hidden sm:inline-flex">
            Setting up workspace…
          </StatusPill>
        )}
        <span className="ml-auto flex items-center gap-2">
          <MobileAdd onAdd={onAdd} />
        </span>
      </div>
      {project.specs ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 [scrollbar-width:thin]">
          <p className="flex items-center gap-2 text-[12px] text-app-muted">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Milestone 1 · {M1_SPECS.length} specs on the board
          </p>
          <ul className="mt-3 flex flex-col gap-2" aria-label="Milestone 1 specs">
            {M1_SPECS.map((spec, i) => (
              <li key={spec.title} className={cn("flex items-center gap-2.5 rounded-lg border border-app-line/10 bg-app-card px-3 py-2", ENTER)}>
                <span className="w-6 shrink-0 font-mono text-[11px] text-app-muted">#{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-app-fg">{spec.title}</span>
                <span className="hidden rounded bg-app-primary/10 px-1.5 py-px text-[11px] text-app-primary sm:inline">M1</span>
                {project.launched &&
                  (i === 0 ? (
                    <StatusPill tone="primary" live={live}>
                      M1 · #1 running
                    </StatusPill>
                  ) : (
                    <StatusPill tone="muted" dot={false}>
                      Queued
                    </StatusPill>
                  ))}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="m-auto flex max-w-sm flex-col items-center gap-3 px-6 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-app-primary/10 text-app-primary" aria-hidden="true">
            <FolderOpen className="h-5 w-5" />
          </span>
          <p className="text-[14px] font-medium text-app-fg">{project.name}</p>
          <Mono>{project.path}</Mono>
          <p className="text-[12.5px] leading-relaxed text-app-muted">
            {project.setup === "running"
              ? "Specrails is setting up this project’s workspace in the background. Your repository stays clean."
              : "Bring in another repository, start one from an idea, or let a mission set it up for you."}
          </p>
          <AppButton variant="primary" onClick={onAdd} aria-haspopup="dialog">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add project
          </AppButton>
        </div>
      )}
    </div>
  );
}

// ─── Project Builder ─────────────────────────────────────────────────────────

const PRIORITY_TONE: Record<BlueprintSpec["priority"], string> = {
  high: "border-app-warning/35 bg-app-warning/15 text-app-warning",
  medium: "border-app-info/35 bg-app-info/15 text-app-info",
  low: "border-app-line/20 bg-app-surface/70 text-app-muted",
};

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

function BlueprintPanel({ b, live, split, onCreateSpecs }: { b: BuilderState; live: boolean; split: boolean; onCreateSpecs: () => void }) {
  const rows = blueprintRows(b);
  const written = writtenAt(b.gen);
  const ready = b.stage === "ready";
  return (
    <aside aria-label="Blueprint" className={cn("flex min-h-0 flex-1 flex-col border-app-line/10 bg-app-sidebar/60", split && "border-l")}>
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
                  ready ? "border-app-success/35 bg-app-success/10 text-app-success" : "border-app-warning/35 bg-app-warning/10 text-app-warning",
                )}
              >
                {ready ? "Complete" : "In progress"}
              </span>
            </h4>
            <ul className="space-y-1.5">
              {M1_SPECS.map((spec, i) => {
                const isWritten = i < written;
                const writing = !isWritten && b.stage === "generating" && b.gen >= 2 && b.gen <= 4 && i < written + 2;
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
                                writing ? "border-app-info/35 bg-app-info/10 text-app-info" : "border-app-line/15 bg-app-surface/70 text-app-muted",
                              )}
                            >
                              {writing ? <LiveDot tone="info" live={live} small /> : <ListChecks className="h-2.5 w-2.5" aria-hidden="true" />}
                              {writing ? "writing…" : "not written yet"}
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

        {b.turn === 0 && <p className="text-[11.5px] italic text-app-muted">The blueprint fills in as you talk.</p>}
      </div>
      <div className="shrink-0 border-t border-app-line/10 p-3">
        <button
          type="button"
          onClick={onCreateSpecs}
          disabled={!ready}
          title={ready ? undefined : "Available once the Milestone-1 specs pass the audit"}
          className={cn(
            "inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-app-primary text-[12.5px] font-semibold text-app-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-app-primary/20 disabled:text-app-primary",
            FOCUS,
          )}
        >
          <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
          Create specs
        </button>
      </div>
    </aside>
  );
}

function ApproveCard({ decided, onApprove }: { decided: boolean; onApprove: () => void }) {
  if (decided) {
    return (
      <div className={cn("rounded-xl border border-app-success/25 bg-app-success/5 px-3.5 py-2.5", ENTER)}>
        <p className="flex items-center gap-1.5 text-[11px] text-app-muted">
          <Check className="h-3 w-3 text-app-success" aria-hidden="true" />
          Decision taken · just now
        </p>
        <p className="mt-1 text-[12.5px] leading-snug text-app-fg">
          <span className="font-semibold">Blueprint approved</span> — The Builder is generating the Milestone-1 backlog from this blueprint.
        </p>
      </div>
    );
  }
  return (
    <section aria-label="Approve the blueprint" className={cn("overflow-hidden rounded-xl border border-app-highlight/30 bg-app-card/80", ENTER)}>
      <div className="flex items-center gap-1.5 border-b border-app-line/10 bg-app-highlight/[0.06] px-3.5 py-2 text-[11.5px] font-semibold text-app-highlight">
        <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
        Blueprint ready
        <span className="ml-auto font-normal text-app-muted">Or type what you want to change</span>
      </div>
      <div className="flex flex-col gap-2.5 px-3.5 py-3">
        <p className="text-[14px] font-semibold text-app-fg">Approve the blueprint</p>
        <p className="text-[12.5px] leading-snug text-app-muted">
          Every dimension is decided. Approve it and the Builder writes the Milestone-1 specs in full, two at a time, then audits the batch.
        </p>
        <div>
          <AppButton variant="primary" onClick={onApprove}>
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
            Approve &amp; generate specs
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppButton>
        </div>
      </div>
    </section>
  );
}

function GenerationCard({ gen, live, inline, onCreateSpecs }: { gen: number; live: boolean; inline: boolean; onCreateSpecs: () => void }) {
  const total = M1_SPECS.length;
  if (gen >= GEN_DONE) {
    const steps = [
      ["Blueprint approved", "5/5 dimensions"],
      ["Milestone-1 specs generated", `${total} specs · complete`],
      ["Quality audit", "no issues"],
    ] as const;
    return (
      <section aria-label="Ready to create specs?" className={cn("rounded-xl border border-app-success/25 bg-app-card/80 px-3.5 py-3", ENTER)}>
        <p className="text-[13px] font-semibold text-app-fg">Ready to create specs?</p>
        <ul className="mt-2 flex flex-col gap-1.5">
          {steps.map(([label, detail]) => (
            <li key={label} className="flex items-center gap-2 text-[12.5px]">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-app-success text-app-bg">
                <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
              </span>
              <span className="text-app-fg">{label}</span>
              <span className="ml-auto text-[11.5px] text-app-muted">{detail}</span>
            </li>
          ))}
        </ul>
        {inline && (
          <div className="mt-3">
            <AppButton variant="primary" onClick={onCreateSpecs}>
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              Create specs
            </AppButton>
          </div>
        )}
      </section>
    );
  }
  const label =
    gen <= 1
      ? "Outlining the Milestone-1 specs…"
      : gen <= 4
        ? `Writing specs ${(gen - 2) * 2 + 1}–${(gen - 2) * 2 + 2} of ${total} in full…`
        : `Auditing all ${total} specs…`;
  return (
    <div role="status" className={cn("rounded-xl border border-app-info/25 bg-app-info/[0.05] px-3.5 py-2.5", ENTER)}>
      <div className="flex items-center gap-2 text-[12.5px] text-app-fg">
        <LiveDot tone="info" live={live} />
        <span key={label} className="min-w-0 flex-1 motion-safe:animate-in fade-in">
          {label}
        </span>
        {gen >= 2 && gen <= 4 && (
          <span className="shrink-0 rounded-full border border-app-info/30 px-1.5 py-px text-[10.5px] text-app-info">turn {gen - 1}/3</span>
        )}
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-app-line/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-app-info to-app-primary transition-[width] duration-700"
          style={{ width: `${Math.round((gen / GEN_DONE) * 100)}%` }}
        />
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
            "rounded-full border border-app-line/15 bg-app-card px-2.5 py-1 text-[12px] text-app-fg transition-colors hover:border-app-highlight/50 hover:bg-app-highlight/[0.06]",
            FOCUS,
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function BuilderComposer({
  draft,
  hero,
  disabled,
  onDraft,
  onSubmit,
  onSurprise,
}: {
  draft: string;
  hero: boolean;
  disabled: boolean;
  onDraft: (text: string) => void;
  onSubmit: () => void;
  onSurprise: () => void;
}) {
  const id = useId();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={submit} className={cn("shrink-0", hero ? "w-full" : "px-3 pb-3 pt-1 sm:px-4")}>
      <div
        className={cn(
          "rounded-[14px] border bg-app-card px-3 pb-2 pt-2.5 transition-colors focus-within:border-app-highlight/50 focus-within:ring-2 focus-within:ring-app-highlight/20",
          hero ? "border-app-highlight/35 shadow-glow-violet" : "border-app-line/10",
        )}
      >
        <label htmlFor={id} className="sr-only">
          Describe your app idea
        </label>
        <input
          id={id}
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          placeholder="An app that…"
          autoComplete="off"
          disabled={disabled}
          className="w-full bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted disabled:opacity-60"
        />
        <div className="mt-2.5 flex items-center gap-2 text-[12px]">
          <span aria-hidden="true" className="flex min-w-0 items-center gap-2.5 text-app-muted">
            <span className="flex items-center gap-1 text-app-fg">
              <Bot className="h-3.5 w-3.5 text-app-claude" />
              <span className="hidden sm:inline">Claude</span>
            </span>
            <span className="hidden items-center gap-1 sm:flex">
              <Gauge className="h-3.5 w-3.5" />
              High
            </span>
            <span className="flex items-center gap-1 text-app-highlight">
              <Hammer className="h-3.5 w-3.5" />
              Builder
            </span>
          </span>
          {hero && (
            <button
              type="button"
              onClick={onSurprise}
              className={cn(
                "ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border border-app-highlight/40 bg-app-highlight/10 px-2 py-0.5 text-[11.5px] text-app-highlight transition-colors hover:bg-app-highlight/20",
                FOCUS,
              )}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Surprise me
            </button>
          )}
          <button
            type="submit"
            aria-label="Send"
            disabled={disabled || !draft.trim()}
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-app-primary text-app-bg transition hover:brightness-110 disabled:bg-app-primary/20 disabled:text-app-primary",
              !hero && "ml-auto",
              FOCUS,
            )}
          >
            <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}

/** Below this body width (px) the Blueprint panel is a tab beside the chat instead of a column. */
const SPLIT_MIN_WIDTH = 600;

function BuilderView({ state, act, live, reducedMotion, onAdd }: { state: State; act: (action: Action) => void; live: boolean; reducedMotion: boolean; onAdd: () => void }) {
  const { b } = state;
  const logRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useFollow(logRef, reducedMotion, b.stage !== "hero");

  // The desktop shows the Blueprint beside the chat; narrow replicas switch between them.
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
  const tab = cn("rounded px-2 py-0.5 text-[11.5px] transition-colors", FOCUS);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-app-line/10 px-3 sm:px-4">
        <Hammer className="h-3.5 w-3.5 shrink-0 text-app-highlight" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium leading-tight text-app-fg">Project Builder</span>
          <span className="hidden truncate text-[11px] leading-tight text-app-muted sm:block">The agent is building a new project</span>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5">
          <span role="group" aria-label="View" className={cn("flex rounded-md border border-app-line/10 p-0.5", wide && "hidden")}>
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
            </button>
          </span>
          <MobileAdd onAdd={onAdd} />
          <AppButton variant="ghost" onClick={() => act({ type: "exitBuilder" })}>
            Exit
          </AppButton>
        </span>
      </div>

      <div ref={bodyRef} className={cn("grid min-h-0 flex-1", wide ? "grid-cols-[minmax(0,1fr)_15rem]" : "grid-cols-1")}>
        <div className={cn("min-h-0 min-w-0 flex-col", chatShown ? "flex" : "hidden")}>
          {hero ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-4 py-6 text-center sm:px-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-app-highlight/10 text-app-highlight" aria-hidden="true">
                <Sparkles className="h-5 w-5" />
              </span>
              <div className="space-y-1.5">
                <h4 className="text-[17px] font-semibold text-app-fg">Describe your app idea</h4>
                <p className="mx-auto max-w-md text-[12.5px] leading-relaxed text-app-muted">
                  One or two sentences are enough — the Builder will interview you briefly and propose a full blueprint. You can also ask it to
                  decide everything for you.
                </p>
              </div>
              <div className="w-full max-w-md">
                <BuilderComposer
                  draft={b.draft}
                  hero
                  disabled={false}
                  onDraft={(text) => act({ type: "bDraft", text })}
                  onSubmit={() => act({ type: "bSubmit" })}
                  onSurprise={() => act({ type: "bSurprise" })}
                />
              </div>
              <button
                type="button"
                onClick={() => act({ type: "bSubmit", text: IDEA })}
                className={cn(
                  "inline-flex max-w-md items-start gap-2 rounded-xl border border-app-line/15 bg-app-card px-3 py-2 text-left text-[12px] text-app-soft transition-colors hover:border-app-highlight/50 hover:text-app-fg",
                  FOCUS,
                )}
              >
                <span className="text-app-muted">Try:</span>
                {IDEA}
              </button>
            </div>
          ) : (
            <>
              <div
                ref={logRef}
                role="log"
                aria-label="Builder conversation"
                className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-3 py-4 [scrollbar-width:thin] sm:px-4 [&>*]:shrink-0"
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
                    case "approve":
                      return <ApproveCard key={item.id} decided={b.approved} onApprove={() => act({ type: "bApprove" })} />;
                    case "gen":
                      return (
                        <GenerationCard key={item.id} gen={b.gen} live={live} inline={!wide} onCreateSpecs={() => act({ type: "createSpecs" })} />
                      );
                  }
                })}
                {b.stage === "thinking" && <Thinking live={live} />}
              </div>
              <BuilderComposer
                draft={b.draft}
                hero={false}
                disabled={b.stage === "thinking" || b.stage === "generating" || b.stage === "ready"}
                onDraft={(text) => act({ type: "bDraft", text })}
                onSubmit={() => act({ type: "bSubmit" })}
                onSurprise={() => act({ type: "bSurprise" })}
              />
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

function CommitForm({ state, act, live }: { state: State; act: (action: Action) => void; live: boolean }) {
  const id = useId();
  const { b } = state;
  const steps = createSteps(b.github);
  const location = commitLocation(b);

  if (b.createStep >= steps.length) {
    return (
      <Modal icon={Rocket} title="Create the project" onClose={() => act({ type: "openProject" })}>
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-app-success/15 text-app-success motion-safe:animate-in zoom-in-50">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[15px] font-semibold text-app-fg">Project created</p>
            <p className="mt-1 text-[12.5px] text-app-muted">Your Milestone-1 backlog is on the board, labeled M1.</p>
          </div>
          <div className="flex w-full max-w-xs items-center justify-between gap-2 rounded-lg border border-app-line/10 bg-app-surface/40 px-3 py-2 text-left">
            <span className="text-[12px] text-app-muted">AI for executing M1</span>
            <span className="inline-flex items-center gap-1 text-[12px] text-app-fg">
              {b.claude ? <Bot className="h-3.5 w-3.5 text-app-claude" aria-hidden="true" /> : <Code2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {b.claude ? "Claude" : "Codex"}
              <ChevronDown className="h-3 w-3 text-app-muted" aria-hidden="true" />
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <AppButton variant="primary" onClick={() => act({ type: "launchM1" })}>
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              Launch Milestone 1
            </AppButton>
            <AppButton onClick={() => act({ type: "openProject" })}>Open the project</AppButton>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={b.continueAuto}
            onClick={() => act({ type: "cAuto" })}
            className={cn("inline-flex items-center gap-2 rounded text-[12px] text-app-muted", FOCUS)}
          >
            <span className={cn("relative h-4 w-7 rounded-full transition-colors", b.continueAuto ? "bg-app-primary" : "bg-app-line/20")} aria-hidden="true">
              <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-app-bg transition-all", b.continueAuto ? "left-3.5" : "left-0.5")} />
            </span>
            Continue automatically
          </button>
        </div>
      </Modal>
    );
  }

  if (b.createStep >= 0) {
    return (
      <Modal icon={Rocket} title="Creating your project…" onClose={() => act({ type: "closeModal" })}>
        <ol className="flex flex-col gap-2 py-1" aria-label="Creating your project…">
          {steps.map((step, i) => {
            const done = i < b.createStep;
            const running = i === b.createStep;
            return (
              <li key={step} className="flex items-center gap-2.5 text-[12.5px]">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                  {done ? (
                    <Check className="h-3.5 w-3.5 text-app-success motion-safe:animate-in zoom-in-50" />
                  ) : running ? (
                    <LiveDot tone="info" live={live} />
                  ) : (
                    <CircleDashed className="h-3.5 w-3.5 text-app-muted" />
                  )}
                </span>
                <span className={cn(done ? "text-app-fg" : running ? "text-app-fg" : "text-app-muted")}>{step}</span>
                <span className="sr-only">{done ? "(done)" : running ? "(running)" : "(pending)"}</span>
              </li>
            );
          })}
        </ol>
      </Modal>
    );
  }

  const chip = (on: boolean) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] transition-colors",
      FOCUS,
      on ? "border-app-primary/60 bg-app-primary/10 text-app-fg" : "border-app-line/15 text-app-muted hover:text-app-fg",
    );
  return (
    <Modal
      icon={Rocket}
      title="Create the project"
      description="Nothing touches disk until you confirm. The repo stays pristine — Specrails artifacts live outside it."
      onClose={() => act({ type: "closeModal" })}
      footer={
        <>
          <AppButton onClick={() => act({ type: "closeModal" })}>Back</AppButton>
          <AppButton variant="primary" onClick={() => act({ type: "cCreate" })} disabled={!b.name.trim() || !location.trim()}>
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
            Create project
          </AppButton>
        </>
      }
    >
      <div className="flex flex-col gap-3.5">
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
          <input
            id={`${id}-location`}
            value={location}
            onChange={(event) => act({ type: "cLocation", value: event.target.value })}
            className={cn(INPUT, "font-mono text-[12px]")}
          />
          <p className={HINT}>A new folder will be created here (must be empty or absent).</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className={LABEL}>AI providers</span>
          <div className="flex gap-2" role="group" aria-label="AI providers">
            <button type="button" aria-pressed={b.claude} onClick={() => act({ type: "cProvider", id: "claude" })} className={chip(b.claude)}>
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              Claude
            </button>
            <button type="button" aria-pressed={b.codex} onClick={() => act({ type: "cProvider", id: "codex" })} className={chip(b.codex)}>
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              Codex
            </button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-[12.5px] text-app-fg">
          <input type="checkbox" checked={b.github} onChange={() => act({ type: "cGithub" })} className="h-3.5 w-3.5 accent-app-primary" />
          Create private GitHub repository
        </label>
      </div>
    </Modal>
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
          {applying && checked && repo.action === "clone" && (
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-app-line/10" aria-hidden="true">
              <div className="h-full rounded-full bg-app-primary transition-[width] duration-200" style={{ width: `${percent}%` }} />
            </div>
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
        <div className="rounded-[14px] border border-app-line/10 bg-app-card px-3 pb-2 pt-2.5 transition-colors focus-within:border-app-primary/40 focus-within:ring-2 focus-within:ring-app-primary/20">
          <label htmlFor={id} className="sr-only">
            Message the agent
          </label>
          <input
            id={id}
            value={m.draft}
            onChange={(event) => act({ type: "mDraft", text: event.target.value })}
            placeholder={m.stage === "opening" ? "Tell me the idea or the goal…" : "Reply, or @ to reference…"}
            autoComplete="off"
            className="w-full bg-transparent text-[13px] text-app-fg outline-none placeholder:text-app-muted"
          />
          <div className="mt-2.5 flex items-center gap-3 text-[12px]">
            <span aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-3 text-app-muted">
              <Plus className="h-4 w-4 shrink-0" />
              <span className="flex items-center gap-1 text-app-info">
                <MessagesSquare className="h-3.5 w-3.5" />
                Mission
              </span>
              <span className="ml-auto flex items-center gap-1 whitespace-nowrap text-app-fg">
                Claude <span className="text-app-muted">High</span>
                <ChevronDown className="h-3 w-3 text-app-muted" />
              </span>
            </span>
            <button
              type="submit"
              aria-label="Send"
              disabled={!m.draft.trim()}
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-app-primary text-app-bg transition hover:brightness-110 disabled:bg-app-primary/20 disabled:text-app-primary",
                FOCUS,
              )}
            >
              <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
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
  useTimedStep(modal, dispatch, `${state.adding}|${state.cloning}|${state.prereqChecking}|${state.modal}|${b.createStep}|${b.github}`);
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
            onSelect={(key) => act({ type: "selectProject", key })}
            onMission={() => act({ type: "openMission" })}
            onAdd={openChooser}
          />
        }
      >
        <div className="h-[540px] md:h-[560px]">
          {state.surface === "home" && <ProjectHome project={activeProject} live={live} onAdd={openChooser} />}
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
        {state.modal === "commit" && <CommitForm state={state} act={act} live={live} />}

        {state.toast && (
          <div
            key={state.toast.id}
            role="status"
            className="absolute bottom-3 right-3 z-40 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-lg border border-app-success/30 bg-app-card px-3 py-2 text-[12.5px] text-app-fg shadow-glow-elevated motion-safe:animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-app-success" aria-hidden="true" />
            <span className="min-w-0 truncate">{state.toast.text}</span>
          </div>
        )}
      </AppWindow>
    </div>
  );
}
