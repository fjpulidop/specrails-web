import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import {
  ArrowLeft,
  Brain,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  FileUp,
  Flag,
  GitPullRequest,
  Grid3x3,
  Info,
  MoreHorizontal,
  MoveHorizontal,
  MoveVertical,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppButton, AppWindow, LiveDot, StatusPill } from "@/components/demos/AppFrame";
import { en, loaders, type LoopsText } from "@/components/demos/i18n/loops";
import { fmt, useReplicaText } from "@/components/demos/i18n/replica";
import { useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Interactive replica of the Specrails Desktop Loops surface: the dialog that
 * the sidebar's Loops entry opens. It starts on the Loops list (LoopsPage:
 * built-in loops and the template gallery); Edit on Implement opens the Loop
 * Builder (LoopBuilderPage) and its Back arrow returns to the list.
 * The builder shows the built-in Implement loop reduced to its main path: Architect →
 * Validate OpenSpec → Developer → Verify candidate → Reviewer → acceptance
 * policy → Archive OpenSpec → End, with a Fixer that sends failed checks and
 * rejected reviews back to Verify. Implement has no Loop Decider: correction
 * budgets bound it. Chrome, palette, node boxes, inspector and copy follow the
 * app; the strip above the canvas (Run loop, scenario, run state) is the demo's
 * own simulation. Everything is driven by one reducer.
 */

// ── Graph model ──────────────────────────────────────────────────────────────

type NodeKind = "start" | "core" | "end";

type TemplateKey =
  | "start"
  | "prompt"
  | "agent"
  | "decision"
  | "verify"
  | "shell"
  | "artifact"
  | "openspec"
  | "archive"
  | "condition"
  | "approval"
  | "question"
  | "gate"
  | "map"
  | "join"
  | "component"
  | "assign"
  | "end";

interface Field {
  key: string;
  value: string;
  multiline?: boolean;
}

interface Template {
  type: string;
  kind: NodeKind;
  /** Second line of the node box: roleId, ref, body, text or expr, as in the app. */
  summary: string;
  ports: string[];
  fields: Field[];
  params: string[];
  retry: boolean;
}

interface LoopNode {
  id: string;
  template: TemplateKey;
  type: string;
  kind: NodeKind;
  name: string;
  summary: string;
  ports: string[];
  fields: Field[];
  params: string[];
  retry: boolean;
  /** Optional params / retry settings the visitor switched on in the inspector. */
  enabled: string[];
  x: number;
  y: number;
  added: boolean;
}

type EdgeTone = "muted" | "danger" | "success";

interface Edge {
  id: string;
  from: string;
  port: number;
  to: string;
  label: string;
  tone: EdgeTone;
  /** x of a vertical channel the edge is routed through, clear of the nodes. */
  lane?: number;
}

const CHANGE = "{{run.changeId}}";
const DECIDER_GOAL =
  "Stop only when behavioral evidence proves every frozen acceptance criterion is implemented across every selected ticket and repository.";
const AGENT_TASK = "Execute the task defined for this step using the workflow context.";
const GATE_EXPR = "$run.costUsd <= 2";
const ASSIGN_SET = "Set values";

/* Piece names, groups and outcomes as the builder's catalog publishes them. */
const TEMPLATES: Record<TemplateKey, Template> = {
  start: { type: "Start", kind: "start", summary: "", ports: [""], fields: [], params: [], retry: false },
  prompt: {
    type: "Prompt",
    kind: "core",
    summary: "",
    ports: ["next", "failed"],
    fields: [
      { key: "text", value: "", multiline: true },
      { key: "provider", value: "claude" },
      { key: "access", value: "read" },
    ],
    params: ["sentinel", "timeoutMs"],
    retry: true,
  },
  agent: {
    type: "Agent step",
    kind: "core",
    summary: "agent-step",
    ports: ["next", "failed"],
    fields: [
      { key: "roleId", value: "agent-step" },
      { key: "prompt", value: AGENT_TASK, multiline: true },
    ],
    params: ["timeoutMs", "idleTimeoutMs"],
    retry: true,
  },
  decision: {
    type: "Decision",
    kind: "core",
    summary: "loop-decider",
    ports: ["continue", "stop", "failed"],
    fields: [
      { key: "roleId", value: "loop-decider" },
      { key: "goal", value: DECIDER_GOAL, multiline: true },
    ],
    params: ["timeoutMs", "idleTimeoutMs", "continueWhen"],
    retry: true,
  },
  verify: {
    type: "Verify",
    kind: "core",
    summary: "",
    ports: ["pass", "fail", "failed"],
    fields: [{ key: "commands", value: "configured" }],
    params: ["timeoutMs"],
    retry: true,
  },
  shell: {
    type: "Shell",
    kind: "core",
    summary: "",
    ports: ["next", "failed"],
    fields: [{ key: "argv", value: "npm run build" }],
    params: ["cwd", "timeoutMs"],
    retry: true,
  },
  artifact: {
    type: "Artifact contract",
    kind: "core",
    summary: "",
    ports: ["pass", "fail", "failed"],
    fields: [
      { key: "change", value: CHANGE },
      { key: "contractId", value: "plan" },
      { key: "action", value: "freeze" },
    ],
    params: [],
    retry: false,
  },
  openspec: {
    type: "Validate OpenSpec",
    kind: "core",
    summary: "",
    ports: ["pass", "fail", "failed"],
    fields: [{ key: "change", value: CHANGE }],
    params: ["timeoutMs"],
    retry: false,
  },
  archive: {
    type: "Archive OpenSpec",
    kind: "core",
    summary: "",
    ports: ["next", "failed"],
    fields: [
      { key: "change", value: CHANGE },
      { key: "requiresVerified", value: "true" },
    ],
    params: ["timeoutMs"],
    retry: false,
  },
  condition: {
    type: "Condition",
    kind: "core",
    summary: "$vars.attempts < $vars.limit",
    ports: ["true", "false"],
    fields: [{ key: "expr", value: "$vars.attempts < $vars.limit", multiline: true }],
    params: [],
    retry: false,
  },
  approval: {
    type: "Approval",
    kind: "core",
    summary: "",
    ports: ["next"],
    fields: [{ key: "reason", value: "Approve the release notes before publishing.", multiline: true }],
    params: ["timeoutMs"],
    retry: false,
  },
  question: {
    type: "Question",
    kind: "core",
    summary: "Which migration strategy should this change use?",
    ports: ["next"],
    fields: [{ key: "text", value: "Which migration strategy should this change use?", multiline: true }],
    params: ["timeoutMs"],
    retry: false,
  },
  gate: {
    type: "Gate",
    kind: "core",
    summary: GATE_EXPR,
    ports: ["pass", "fail"],
    fields: [{ key: "expr", value: GATE_EXPR, multiline: true }],
    params: [],
    retry: false,
  },
  map: {
    type: "Map",
    kind: "core",
    summary: "per-repository",
    ports: ["next", "failed"],
    fields: [
      { key: "body", value: "per-repository" },
      { key: "items", value: "{{run.repositories}}" },
    ],
    params: ["concurrency"],
    retry: false,
  },
  join: {
    type: "Join",
    kind: "core",
    summary: "",
    ports: ["next", "failed"],
    fields: [{ key: "mode", value: "all" }],
    params: [],
    retry: false,
  },
  component: {
    type: "Component",
    kind: "core",
    summary: "per-repository",
    ports: ["next", "failed"],
    fields: [{ key: "ref", value: "per-repository" }],
    params: [],
    retry: false,
  },
  assign: {
    type: "Set variables",
    kind: "core",
    summary: "",
    ports: ["next", "failed"],
    fields: [{ key: ASSIGN_SET, value: "attempts: 0" }],
    params: ["increment"],
    retry: false,
  },
  end: {
    type: "End",
    kind: "end",
    summary: "success",
    ports: [],
    fields: [{ key: "outcome", value: "success" }],
    params: [],
    retry: false,
  },
};

/* Piece names in the visitor's language. Graph data (ids, params, outcomes, log lines) stays as the engine writes it. */
const PIECE_TEXT: Record<TemplateKey, keyof LoopsText> = {
  start: "pieceStart",
  prompt: "piecePrompt",
  agent: "pieceAgent",
  decision: "pieceDecision",
  verify: "pieceVerify",
  shell: "pieceShell",
  artifact: "pieceArtifact",
  openspec: "pieceOpenspec",
  archive: "pieceArchive",
  condition: "pieceCondition",
  approval: "pieceApproval",
  question: "pieceQuestion",
  gate: "pieceGate",
  map: "pieceMap",
  join: "pieceJoin",
  component: "pieceComponent",
  assign: "pieceAssign",
  end: "pieceEnd",
};

const pieceName = (t: LoopsText, template: TemplateKey): string => t[PIECE_TEXT[template]];
/** The name the visitor gave the step, else its piece name. */
const stepTitle = (t: LoopsText, node: LoopNode): string => node.name.trim() || pieceName(t, node.template);
/** Field labels and default values the app translates; everything else is shown as stored. */
const fieldLabel = (t: LoopsText, key: string): string => (key === ASSIGN_SET ? t.assignSet : key);
const fieldValue = (t: LoopsText, value: string): string => (value === AGENT_TASK ? t.agentTaskDefault : value);

const PALETTE: { group: keyof LoopsText; items: TemplateKey[] }[] = [
  { group: "groupAi", items: ["prompt", "agent", "decision"] },
  { group: "groupVerification", items: ["verify", "shell"] },
  { group: "groupOpenspec", items: ["artifact", "openspec", "archive"] },
  { group: "groupControl", items: ["condition", "approval", "question", "gate", "map", "join", "component", "assign", "end"] },
];

const PARAM_DEFAULTS: Record<string, string> = {
  timeoutMs: "600000",
  idleTimeoutMs: "120000",
  continueWhen: "$vars.open > 0",
  sentinel: "verification",
  cwd: ".",
  concurrency: "2",
  increment: "attempts: 1",
  maxAttempts: "3",
  backoffMs: "2000",
  retryOn: "failed",
};
const RETRY_KEYS = ["maxAttempts", "backoffMs", "retryOn"];

/* Node accents as in the builder: every Core piece is a primary box with the Brain glyph. */
const KIND_STYLE: Record<NodeKind, { border: string; icon: LucideIcon }> = {
  start: { border: "border-app-success/60", icon: Play },
  core: { border: "border-app-primary/60", icon: Brain },
  end: { border: "border-app-violet/60", icon: Flag },
};

/** Logical canvas size; the canvas layer is scaled to fit its pane. */
const CANVAS_W = 324;
const CANVAS_H = 448;
const NODE_W = 132;

function makeNode(
  id: string,
  template: TemplateKey,
  x: number,
  y: number,
  overrides: Partial<Pick<LoopNode, "summary" | "fields" | "name" | "ports">> = {},
  added = false,
): LoopNode {
  const t = TEMPLATES[template];
  return {
    id,
    template,
    type: t.type,
    kind: t.kind,
    name: overrides.name ?? "",
    summary: overrides.summary ?? t.summary,
    ports: overrides.ports ?? t.ports,
    fields: overrides.fields ?? t.fields,
    params: t.params,
    retry: t.retry,
    enabled: [],
    x,
    y,
    added,
  };
}

/* Implement's role turns return structured output, so they also expose `invalid`. */
function agentStep(id: string, name: string, role: string, prompt: string, x: number, y: number): LoopNode {
  return makeNode(id, "agent", x, y, {
    name,
    summary: role,
    ports: ["next", "invalid", "failed"],
    fields: [
      { key: "roleId", value: role },
      { key: "prompt", value: prompt, multiline: true },
      { key: "sessionContinuity", value: "none" },
    ],
  });
}

const ACCEPTANCE_EXPR =
  "$outputs.reviewer.structured.approved == true && $outputs.reviewer.structured.issues.length == 0 && $outputs.reviewer.structured.score >= 70 && $outputs.reviewer.structured.aspects.security >= 75";

/* Two columns: plan and build on the left, check and ship on the right. */
const COL_L = 16;
const COL_R = 176;

const BASE_NODES: LoopNode[] = [
  makeNode("start", "start", COL_L, 8),
  agentStep(
    "architect",
    "Architect",
    "plan",
    `Plan the frozen ticket requirements for OpenSpec change ${CHANGE}. Author complete proposal, design, delta specs and actionable tasks.`,
    COL_L,
    54,
  ),
  makeNode("validate", "openspec", COL_L, 130),
  agentStep(
    "developer",
    "Developer",
    "build",
    `Implement every approved task for change ${CHANGE}. Preserve proposal, design and specs; only tick tasks you completed.`,
    COL_L,
    206,
  ),
  agentStep(
    "fixer",
    "Fixer",
    "correct",
    `Correct the reported implementation, test or review failure for change ${CHANGE}, preserving approved artifacts.`,
    COL_L,
    300,
  ),
  makeNode("verify", "verify", COL_R, 54, {
    name: "Verify candidate",
    fields: [
      { key: "commands", value: "configured" },
      { key: "additionalCommandsFrom", value: "architect" },
    ],
  }),
  agentStep(
    "reviewer",
    "Reviewer",
    "assess",
    `Review change ${CHANGE} read-only against all approved artifacts and frozen ticket acceptance criteria. Return approved, summary, issues, score (0-100), and aspects.`,
    COL_R,
    130,
  ),
  makeNode("acceptance", "condition", COL_R, 206, {
    name: "Review acceptance policy",
    summary: ACCEPTANCE_EXPR,
    fields: [{ key: "expr", value: ACCEPTANCE_EXPR, multiline: true }],
  }),
  makeNode("archive", "archive", COL_R, 282),
  makeNode("end", "end", COL_R, 358),
];

const EDGES: Edge[] = [
  { id: "e-start", from: "start", port: 0, to: "architect", label: "", tone: "muted" },
  { id: "e-plan", from: "architect", port: 0, to: "validate", label: "next", tone: "muted" },
  { id: "e-valid", from: "validate", port: 0, to: "developer", label: "pass", tone: "muted" },
  { id: "e-build", from: "developer", port: 0, to: "verify", label: "next", tone: "muted", lane: 156 },
  { id: "e-pass", from: "verify", port: 0, to: "reviewer", label: "pass", tone: "muted" },
  { id: "e-verify-fail", from: "verify", port: 1, to: "fixer", label: "fail", tone: "danger", lane: 168 },
  { id: "e-review", from: "reviewer", port: 0, to: "acceptance", label: "next", tone: "muted" },
  { id: "e-reject", from: "acceptance", port: 1, to: "fixer", label: "false", tone: "danger", lane: 168 },
  { id: "e-accept", from: "acceptance", port: 0, to: "archive", label: "true", tone: "success" },
  { id: "e-archive", from: "archive", port: 0, to: "end", label: "next", tone: "success" },
  { id: "e-retry", from: "fixer", port: 0, to: "verify", label: "next", tone: "muted", lane: 6 },
];
const EDGE_BY_ID = new Map(EDGES.map((e) => [e.id, e]));

function nodeHeight(node: Pick<LoopNode, "kind" | "ports" | "summary">): number {
  if (node.kind === "start") return 34;
  if (node.ports.length === 0) return node.summary ? 48 : 34;
  return 64;
}

interface Pt {
  x: number;
  y: number;
}

function portPoint(node: LoopNode, port: number): Pt {
  const count = Math.max(1, node.ports.length);
  return { x: node.x + (NODE_W * (port + 1)) / (count + 1), y: node.y + nodeHeight(node) };
}

function roundedPath(points: Pt[], radius = 6): string {
  const pts = points.filter((p, i) => i === 0 || p.x !== points[i - 1].x || p.y !== points[i - 1].y);
  const first = pts[0];
  let d = `M ${first.x} ${first.y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const next = pts[i + 1];
    const lenIn = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    const lenOut = Math.hypot(next.x - cur.x, next.y - cur.y);
    const r = Math.min(radius, lenIn / 2, lenOut / 2);
    const a = { x: cur.x + ((prev.x - cur.x) / lenIn) * r, y: cur.y + ((prev.y - cur.y) / lenIn) * r };
    const b = { x: cur.x + ((next.x - cur.x) / lenOut) * r, y: cur.y + ((next.y - cur.y) / lenOut) * r };
    d += ` L ${a.x} ${a.y} Q ${cur.x} ${cur.y} ${b.x} ${b.y}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

/** Orthogonal "smoothstep" routing from an output port to the target's top. */
function routeEdge(edge: Edge, nodes: LoopNode[]): { d: string; label: Pt } | null {
  const src = nodes.find((n) => n.id === edge.from);
  const tgt = nodes.find((n) => n.id === edge.to);
  if (!src || !tgt) return null;
  const s = portPoint(src, edge.port);
  if (edge.lane !== undefined) {
    const tl = { x: tgt.x + NODE_W / 2, y: tgt.y };
    const y1 = s.y + 6;
    const y2 = tl.y - 6;
    return {
      d: roundedPath([s, { x: s.x, y: y1 }, { x: edge.lane, y: y1 }, { x: edge.lane, y: y2 }, { x: tl.x, y: y2 }, tl], 5),
      label: { x: edge.lane + (s.x - edge.lane) / 4, y: y1 },
    };
  }
  // Land straight down when the port sits above the target; else on its centre.
  const inside = s.x >= tgt.x + 14 && s.x <= tgt.x + NODE_W - 14;
  const t = { x: inside ? s.x : tgt.x + NODE_W / 2, y: tgt.y };
  if (t.y - s.y >= 12) {
    const m = s.y + Math.min(10, (t.y - s.y) / 2);
    const label = s.x === t.x ? { x: s.x, y: (s.y + t.y) / 2 } : { x: (s.x + t.x) / 2, y: m };
    return { d: roundedPath([s, { x: s.x, y: m }, { x: t.x, y: m }, t]), label };
  }
  const y1 = s.y + 12;
  const y2 = t.y - 6;
  const srcCenter = src.x + NODE_W / 2;
  const lane = srcCenter <= t.x ? Math.min(src.x, tgt.x) - 10 : Math.max(src.x, tgt.x) + NODE_W + 10;
  const label = { x: lane, y: (y1 + y2) / 2 };
  return {
    d: roundedPath([s, { x: s.x, y: y1 }, { x: lane, y: y1 }, { x: lane, y: y2 }, { x: t.x, y: y2 }, t], 8),
    label,
  };
}

function clampPos(node: LoopNode, x: number, y: number): Pt {
  return {
    x: Math.round(Math.min(Math.max(x, 0), CANVAS_W - NODE_W)),
    y: Math.round(Math.min(Math.max(y, 0), CANVAS_H - nodeHeight(node))),
  };
}

const FREE_SPOTS: Pt[] = [
  { x: COL_L, y: 378 },
  { x: COL_R, y: 8 },
];

function overlaps(a: Pt, ah: number, b: LoopNode): boolean {
  const bh = nodeHeight(b);
  return a.x < b.x + NODE_W + 8 && a.x + NODE_W + 8 > b.x && a.y < b.y + bh + 8 && a.y + ah + 8 > b.y;
}

function freeSpot(nodes: LoopNode[], h: number, count: number): Pt {
  const spot = FREE_SPOTS.find((p) => nodes.every((n) => !overlaps(p, h, n)));
  if (spot) return spot;
  const k = count % 6;
  return { x: 30 + k * 10, y: 76 + k * 26 };
}

// ── Run model ────────────────────────────────────────────────────────────────

type Scenario = "verify" | "pass" | "review";
type NodeRun = "idle" | "running" | "ok" | "fail";
type EdgeRun = "active" | "ok" | "fail";

interface Step {
  edge: string | null;
  node: string;
  result: "ok" | "fail";
  note: string;
  iter: number;
  ms: number;
}

interface RunState {
  status: "idle" | "running" | "completed";
  plan: Step[];
  index: number;
  phase: "travel" | "active";
  iter: number;
  nodes: Record<string, NodeRun>;
  notes: Record<string, string>;
  edges: Record<string, EdgeRun>;
  hop: number;
  log: string;
}

const TRAVEL_MS = 360;

function buildPlan(scenario: Scenario): Step[] {
  const steps: Step[] = [
    { edge: null, node: "start", result: "ok", note: "", iter: 1, ms: 300 },
    { edge: "e-start", node: "architect", result: "ok", note: "3 tasks planned", iter: 1, ms: 900 },
    { edge: "e-plan", node: "validate", result: "ok", note: "valid", iter: 1, ms: 500 },
    { edge: "e-valid", node: "developer", result: "ok", note: "6 files changed", iter: 1, ms: 900 },
  ];
  let iter = 1;
  if (scenario === "verify") {
    steps.push(
      { edge: "e-build", node: "verify", result: "fail", note: "2 tests failing", iter, ms: 800 },
      { edge: "e-verify-fail", node: "fixer", result: "ok", note: "2 fixes applied", iter: ++iter, ms: 800 },
      { edge: "e-retry", node: "verify", result: "ok", note: "24 passed", iter, ms: 700 },
    );
  } else {
    steps.push({ edge: "e-build", node: "verify", result: "ok", note: "24 passed", iter, ms: 700 });
  }
  if (scenario === "review") {
    steps.push(
      { edge: "e-pass", node: "reviewer", result: "ok", note: "score 64", iter, ms: 800 },
      { edge: "e-review", node: "acceptance", result: "fail", note: "false · score 64", iter, ms: 500 },
      { edge: "e-reject", node: "fixer", result: "ok", note: "review notes addressed", iter: ++iter, ms: 800 },
      { edge: "e-retry", node: "verify", result: "ok", note: "24 passed", iter, ms: 700 },
    );
  }
  steps.push(
    { edge: "e-pass", node: "reviewer", result: "ok", note: "score 86", iter, ms: 800 },
    { edge: "e-review", node: "acceptance", result: "ok", note: "true", iter, ms: 500 },
    { edge: "e-accept", node: "archive", result: "ok", note: "change archived", iter, ms: 500 },
    { edge: "e-archive", node: "end", result: "ok", note: "success", iter, ms: 300 },
  );
  return steps;
}

const IDLE_RUN: RunState = {
  status: "idle",
  plan: [],
  index: 0,
  phase: "active",
  iter: 1,
  nodes: {},
  notes: {},
  edges: {},
  hop: 0,
  log: "",
};

// ── State machine ────────────────────────────────────────────────────────────

type DocState = "clean" | "dirty" | "saved" | "published";
/** The loop's arrange decision; a hand drag drops it back to manual, as in the app. */
type ArrangeMode = "manual" | "vertical" | "grid";

interface State {
  /** The Loops dialog shows the list first; Edit opens the builder in place. */
  view: "list" | "builder";
  /** Loops ticked on the list (they can be exported together). */
  picked: string[];
  /** Template gallery filter. */
  query: string;
  categories: string[];
  nodes: LoopNode[];
  selected: string | null;
  /** Advanced settings replaces the node inspector until a node or the pane is clicked. */
  settings: boolean;
  /** Dry-run preview dialog. */
  preview: boolean;
  arrange: ArrangeMode;
  scenario: Scenario;
  run: RunState;
  doc: DocState;
  addedCount: number;
}

type Action =
  | { type: "select"; id: string | null }
  | { type: "move"; id: string; x: number; y: number }
  | { type: "nudge"; id: string; dx: number; dy: number }
  | { type: "add"; template: TemplateKey }
  | { type: "remove"; id: string }
  | { type: "rename"; id: string; name: string }
  | { type: "toggleParam"; id: string; key: string }
  | { type: "scenario"; scenario: Scenario }
  | { type: "run" }
  | { type: "advance" }
  | { type: "save" }
  | { type: "publish" }
  | { type: "open" }
  | { type: "back" }
  | { type: "pick"; id: string }
  | { type: "query"; query: string }
  | { type: "category"; category: string }
  | { type: "clearFilter" }
  | { type: "settings" }
  | { type: "preview"; open: boolean }
  | { type: "arrange"; mode: ArrangeMode };

const INITIAL: State = {
  view: "list",
  picked: [],
  query: "",
  categories: [],
  nodes: BASE_NODES,
  selected: null,
  settings: false,
  preview: false,
  arrange: "manual",
  scenario: "verify",
  run: IDLE_RUN,
  doc: "clean",
  addedCount: 0,
};

/** The run log names a step as the engine does: its given name, else its piece type. */
function nodeTitle(node: LoopNode): string {
  return node.name.trim() || node.type;
}

function updateNode(state: State, id: string, patch: (n: LoopNode) => LoopNode): LoopNode[] {
  return state.nodes.map((n) => (n.id === id ? patch(n) : n));
}

function advanceRun(run: RunState, nodes: LoopNode[]): RunState {
  const step = run.plan[run.index];
  if (run.status !== "running" || !step) return run;
  const name = nodes.find((n) => n.id === step.node);
  const title = name ? nodeTitle(name) : step.node;
  if (run.phase === "travel") {
    const notes = { ...run.notes };
    delete notes[step.node];
    return {
      ...run,
      phase: "active",
      nodes: { ...run.nodes, [step.node]: "running" },
      notes,
      edges: step.edge ? { ...run.edges, [step.edge]: EDGE_BY_ID.get(step.edge)?.tone === "danger" ? "fail" : "ok" } : run.edges,
      log: `iter ${step.iter} · ${title} running…`,
    };
  }
  const nodesRun: Record<string, NodeRun> = { ...run.nodes, [step.node]: step.result };
  const notes = step.note ? { ...run.notes, [step.node]: step.note } : run.notes;
  const log = step.note ? `iter ${step.iter} · ${title}: ${step.note}` : `iter ${step.iter} · ${title} done`;
  const next = run.plan[run.index + 1];
  if (!next) {
    const iterations = step.iter;
    return {
      ...run,
      status: "completed",
      nodes: nodesRun,
      notes,
      log: `Loop finished in ${iterations} ${iterations === 1 ? "iteration" : "iterations"}`,
    };
  }
  if (next.edge) {
    return {
      ...run,
      index: run.index + 1,
      phase: "travel",
      iter: next.iter,
      nodes: nodesRun,
      notes,
      edges: { ...run.edges, [next.edge]: "active" },
      hop: run.hop + 1,
      log,
    };
  }
  return { ...run, index: run.index + 1, phase: "active", iter: next.iter, nodes: { ...nodesRun, [next.node]: "running" }, notes, log };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "select":
      return { ...state, selected: action.id, settings: false };
    case "open":
      return { ...state, view: "builder", doc: state.doc === "published" ? "clean" : state.doc };
    case "back":
      return { ...state, view: "list", preview: false, doc: state.doc === "saved" ? "clean" : state.doc };
    case "pick":
      return { ...state, picked: state.picked.includes(action.id) ? state.picked.filter((id) => id !== action.id) : [...state.picked, action.id] };
    case "query":
      return { ...state, query: action.query.slice(0, 40) };
    case "category":
      return {
        ...state,
        categories: state.categories.includes(action.category)
          ? state.categories.filter((c) => c !== action.category)
          : [...state.categories, action.category],
      };
    case "clearFilter":
      return { ...state, query: "", categories: [] };
    case "settings":
      return { ...state, settings: !state.settings };
    case "preview":
      return { ...state, preview: action.open };
    case "arrange": {
      const base = new Map(BASE_NODES.map((n) => [n.id, n]));
      return {
        ...state,
        doc: "dirty",
        arrange: action.mode,
        nodes: state.nodes.map((n) => {
          if (action.mode === "grid") return { ...n, ...clampPos(n, Math.round(n.x / 16) * 16, Math.round(n.y / 16) * 16) };
          const home = base.get(n.id);
          return home ? { ...n, x: home.x, y: home.y } : n;
        }),
      };
    }
    case "move":
      return {
        ...state,
        doc: "dirty",
        arrange: "manual",
        nodes: updateNode(state, action.id, (n) => ({ ...n, ...clampPos(n, action.x, action.y) })),
      };
    case "nudge":
      return {
        ...state,
        selected: action.id,
        settings: false,
        doc: "dirty",
        arrange: "manual",
        nodes: updateNode(state, action.id, (n) => ({ ...n, ...clampPos(n, n.x + action.dx, n.y + action.dy) })),
      };
    case "add": {
      const id = `added-${state.addedCount + 1}`;
      const t = TEMPLATES[action.template];
      const pos = freeSpot(state.nodes, nodeHeight(t), state.addedCount);
      const node = makeNode(id, action.template, pos.x, pos.y, {}, true);
      return { ...state, nodes: [...state.nodes, node], selected: id, settings: false, addedCount: state.addedCount + 1, doc: "dirty" };
    }
    case "remove": {
      const target = state.nodes.find((n) => n.id === action.id);
      if (!target || !target.added) return state;
      return {
        ...state,
        nodes: state.nodes.filter((n) => n.id !== action.id),
        selected: state.selected === action.id ? null : state.selected,
        doc: "dirty",
      };
    }
    case "rename":
      return { ...state, doc: "dirty", nodes: updateNode(state, action.id, (n) => ({ ...n, name: action.name.slice(0, 32) })) };
    case "toggleParam":
      return {
        ...state,
        doc: "dirty",
        nodes: updateNode(state, action.id, (n) => ({
          ...n,
          enabled: n.enabled.includes(action.key) ? n.enabled.filter((k) => k !== action.key) : [...n.enabled, action.key],
        })),
      };
    case "scenario":
      return { ...state, scenario: action.scenario };
    case "run": {
      const plan = buildPlan(state.scenario);
      const first = plan[0];
      return {
        ...state,
        run: {
          ...IDLE_RUN,
          status: "running",
          plan,
          phase: "active",
          iter: first.iter,
          nodes: { [first.node]: "running" },
          log: "iter 1 · Start",
        },
      };
    }
    case "advance":
      return { ...state, run: advanceRun(state.run, state.nodes) };
    case "save":
      return { ...state, doc: "saved" };
    case "publish":
      // Publishing saves, confirms with a toast and returns to the list, as in the app.
      return { ...state, doc: "published", view: "list", preview: false };
  }
}

const SCRIPT: DemoStep<Action>[] = [
  { at: 1600, action: { type: "open" } },
  { at: 2800, action: { type: "select", id: "verify" } },
  { at: 4000, action: { type: "run" } },
];

// ── Layout measurement ───────────────────────────────────────────────────────

function useSize(ref: RefObject<HTMLElement>, fallback: { w: number; h: number }) {
  const [size, setSize] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) setSize({ w: rect.width, h: rect.height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

type Layout = "wide" | "medium" | "narrow";

// ── Component ────────────────────────────────────────────────────────────────

export default function LoopsDemo() {
  const { ref, state, act, dispatch, reducedMotion } = useScriptedDemo(reducer, INITIAL, SCRIPT);
  const t = useReplicaText(en, loaders);
  const { run } = state;
  const boxRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const box = useSize(boxRef, { w: 800, h: 560 });
  const viewport = useSize(viewportRef, { w: CANVAS_W + 24, h: CANVAS_H + 16 });
  const layout: Layout = box.w >= 700 ? "wide" : box.w >= 470 ? "medium" : "narrow";
  const fitW = (viewport.w - 16) / CANVAS_W;
  // Fixed-height panes also fit vertically (minus the canvas panels and the run log line).
  const fitH = layout === "narrow" ? Infinity : (viewport.h - 70) / CANVAS_H;
  const scale = Math.max(0.55, Math.min(1, fitW, fitH));

  // Advance the run: travel along an edge, then work on the node.
  useEffect(() => {
    if (run.status !== "running") return;
    const step = run.plan[run.index];
    if (!step) return;
    const ms = run.phase === "travel" ? (reducedMotion ? 120 : TRAVEL_MS) : step.ms;
    const id = window.setTimeout(() => dispatch({ type: "advance" }), ms);
    return () => window.clearTimeout(id);
  }, [run.status, run.index, run.phase, run.plan, dispatch, reducedMotion]);

  const selected = state.nodes.find((n) => n.id === state.selected) ?? null;
  const toast = state.doc === "saved" ? t.toastSaved : state.doc === "published" ? t.toastPublished : null;

  return (
    <div ref={ref} aria-label={t.regionLabel} role="region">
      <AppWindow bare>
        <div ref={boxRef} className="relative flex flex-col">
          {/* Header of the full-screen Loops dialog: icon, title, close. */}
          <div className="flex items-center gap-3 border-b border-app-line/10 px-4 py-2.5">
            <Workflow className="h-4 w-4 shrink-0 text-app-primary" aria-hidden="true" />
            <h2 className="min-w-0 flex-1 truncate text-[14px] font-semibold text-app-fg">{t.title}</h2>
            <span className="flex h-6 w-6 items-center justify-center rounded-md text-app-muted" aria-hidden="true">
              <X className="h-4 w-4" />
            </span>
          </div>
          {state.view === "list" ? (
            <LoopsList t={t} state={state} layout={layout} act={act} />
          ) : (
            <>
              <Toolbar t={t} state={state} layout={layout} act={act} />
              <p role="note" className="border-b border-app-line/10 bg-app-info/10 px-3 py-1.5 text-[11px] leading-snug text-app-info">
                {t.builtinNote}
              </p>
              <div className={cn("flex", layout === "narrow" ? "flex-col" : "h-[496px]")}>
                {layout === "wide" && <Palette t={t} onAdd={(t) => act({ type: "add", template: t })} />}
                <div className="flex min-w-0 flex-1 flex-col">
                  {layout !== "wide" && <PaletteChips t={t} onAdd={(t) => act({ type: "add", template: t })} />}
                  <CanvasBar
                    t={t}
                    scenario={state.scenario}
                    run={run}
                    onRun={() => act({ type: "run" })}
                    onScenario={(s) => act({ type: "scenario", scenario: s })}
                  />
                  <Canvas
                    t={t}
                    viewportRef={viewportRef}
                    state={state}
                    scale={scale}
                    fixedHeight={layout !== "narrow"}
                    reducedMotion={reducedMotion}
                    act={act}
                  />
                </div>
                <Inspector t={t} node={state.settings ? null : selected} settings={state.settings} layout={layout} act={act} />
              </div>
            </>
          )}
          {toast && (
            <p
              role="status"
              className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-lg border border-app-line/10 bg-app-card px-3 py-2 text-[12px] text-app-fg shadow-lg"
            >
              <Check className="h-3.5 w-3.5 text-app-success" aria-hidden="true" />
              {toast}
            </p>
          )}
          {state.view === "builder" && state.preview && (
            <PreviewDialog t={t} nodes={state.nodes} onClose={() => act({ type: "preview", open: false })} />
          )}
        </div>
      </AppWindow>
    </div>
  );
}

// ── Loops list ───────────────────────────────────────────────────────────────

interface BuiltInLoop {
  id: string;
  name: keyof LoopsText;
  nodes: number;
  /** Built-ins that run as themselves get their own launcher next to Edit. */
  runLabel?: keyof LoopsText;
  runIcon?: LucideIcon;
}

const BUILT_INS: BuiltInLoop[] = [
  { id: "implement", name: "builtinImplement", nodes: 68 },
  { id: "pr-ci", name: "builtinPrCi", nodes: 43, runLabel: "runOnPr", runIcon: GitPullRequest },
  { id: "mobile-test", name: "builtinMobileTest", nodes: 9, runLabel: "runOnDevice", runIcon: Smartphone },
];

type Category = "Automation" | "CI" | "DevOps" | "Planning" | "Quality" | "Testing";

interface LoopTemplate {
  id: string;
  /** Name and description as the app's catalog publishes them in each language. */
  name: keyof LoopsText;
  category: Category;
  description: keyof LoopsText;
  needsSpec: boolean;
  tags: string[];
}

const LOOP_TEMPLATES: LoopTemplate[] = [
  {
    id: "ship-and-green",
    name: "tmplShipAndGreenName",
    category: "CI",
    description: "tmplShipAndGreenDesc",
    needsSpec: true,
    tags: ["CI", "testing"],
  },
  {
    id: "verify-pass",
    name: "tmplVerifyPassName",
    category: "Testing",
    description: "tmplVerifyPassDesc",
    needsSpec: false,
    tags: ["testing", "quality"],
  },
  {
    id: "ci-watch",
    name: "tmplCiWatchName",
    category: "CI",
    description: "tmplCiWatchDesc",
    needsSpec: false,
    tags: ["CI", "DevOps"],
  },
  {
    id: "lint-and-fix",
    name: "tmplLintAndFixName",
    category: "Quality",
    description: "tmplLintAndFixDesc",
    needsSpec: false,
    tags: ["quality", "lint"],
  },
  {
    id: "type-safe",
    name: "tmplTypeSafeName",
    category: "Quality",
    description: "tmplTypeSafeDesc",
    needsSpec: false,
    tags: ["quality", "types"],
  },
  {
    id: "coverage-climb",
    name: "tmplCoverageClimbName",
    category: "Testing",
    description: "tmplCoverageClimbDesc",
    needsSpec: false,
    tags: ["testing", "coverage"],
  },
  {
    id: "build-fix",
    name: "tmplBuildFixName",
    category: "CI",
    description: "tmplBuildFixDesc",
    needsSpec: false,
    tags: ["CI", "build"],
  },
  {
    id: "deploy-check",
    name: "tmplDeployCheckName",
    category: "DevOps",
    description: "tmplDeployCheckDesc",
    needsSpec: false,
    tags: ["DevOps", "deploy"],
  },
  {
    id: "drift-sweep",
    name: "tmplDriftSweepName",
    category: "Quality",
    description: "tmplDriftSweepDesc",
    needsSpec: false,
    tags: ["specs", "drift", "read-only"],
  },
  {
    id: "quick-sdd-openspec",
    name: "tmplQuickSddOpenspecName",
    category: "Planning",
    description: "tmplQuickSddOpenspecDesc",
    needsSpec: true,
    tags: ["openspec", "spec-driven"],
  },
  {
    id: "freestyle",
    name: "tmplFreestyleName",
    category: "Automation",
    description: "tmplFreestyleDesc",
    needsSpec: true,
    tags: ["freestyle", "autonomous"],
  },
];

const CATEGORY_ORDER: Category[] = ["Automation", "CI", "DevOps", "Planning", "Quality", "Testing"];
const CATEGORY_TEXT: Record<Category, keyof LoopsText> = {
  Automation: "categoryAutomation",
  CI: "categoryCI",
  DevOps: "categoryDevOps",
  Planning: "categoryPlanning",
  Quality: "categoryQuality",
  Testing: "categoryTesting",
};
const CATEGORY_COUNTS = CATEGORY_ORDER.map((category) => ({
  category,
  count: LOOP_TEMPLATES.filter((t) => t.category === category).length,
}));

const CHIP = "inline-flex h-5 shrink-0 items-center rounded px-1.5 text-[11px]";
const OUTLINE_SM = "inline-flex h-7 items-center gap-1.5 rounded-md border border-app-line/15 px-2.5 text-[12px] text-app-fg";
const GHOST_SM = "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] text-app-muted";

function LoopsList({ t, state, layout, act }: { t: LoopsText; state: State; layout: Layout; act: (a: Action) => void }) {
  const grid = cn("grid gap-3", layout === "wide" ? "grid-cols-3" : layout === "medium" ? "grid-cols-2" : "grid-cols-1");
  const query = state.query.trim().toLowerCase();
  const filtering = query !== "" || state.categories.length > 0;
  const templates = LOOP_TEMPLATES.filter(
    (tmpl) =>
      (state.categories.length === 0 || state.categories.includes(tmpl.category)) &&
      (query === "" ||
        `${t[tmpl.name]} ${t[tmpl.description]} ${t[CATEGORY_TEXT[tmpl.category]]} ${tmpl.category} ${tmpl.tags.join(" ")}`
          .toLowerCase()
          .includes(query)),
  );
  return (
    <div className={cn("overflow-y-auto px-4 py-5", layout === "narrow" ? "max-h-[620px]" : "h-[584px]")}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-[11px] text-app-muted">{t.subtitle}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn(OUTLINE_SM, "h-8 px-3")}>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            {t.openInWindow}
          </span>
          {state.picked.length > 0 && (
            <span className={cn(OUTLINE_SM, "h-8 px-3 font-medium")}>
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              {t.export} ({state.picked.length})
            </span>
          )}
          <span className={cn(OUTLINE_SM, "h-8 px-3 font-medium")}>
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            {t.import}
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-md bg-app-primary px-3 text-[12px] font-medium text-app-bg">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t.newLoop}
          </span>
        </div>
      </div>

      <div className="space-y-7">
        <section>
          <h3 className="mb-2 text-[12px] font-semibold text-app-muted">{t.sectionBuiltIn}</h3>
          <div className={grid}>
            {BUILT_INS.map((loop) => {
              const RunIcon = loop.runIcon;
              const name = t[loop.name];
              return (
                <div key={loop.id} className="flex flex-col gap-2 rounded-lg border border-app-line/10 bg-app-card p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <input
                        type="checkbox"
                        checked={state.picked.includes(loop.id)}
                        onChange={() => act({ type: "pick", id: loop.id })}
                        aria-label={fmt(t.select, { name })}
                        className="shrink-0 accent-app-primary"
                      />
                      <span className="truncate text-[13px] font-medium text-app-fg">{name}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <span className={cn(CHIP, "bg-app-surface text-app-muted")}>{t.builtInBadge}</span>
                      <span className={cn(CHIP, "bg-app-success/15 font-medium text-app-success ring-1 ring-inset ring-app-success/40")}>
                        {t.statusPublished}
                      </span>
                    </div>
                  </div>
                  <p className="text-[12px] text-app-muted">{fmt(t.nodesCount, { count: loop.nodes })}</p>
                  <div className="flex items-center gap-1">
                    {RunIcon && (
                      <span className={cn(GHOST_SM, "min-w-0")}>
                        <RunIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{loop.runLabel ? t[loop.runLabel] : null}</span>
                      </span>
                    )}
                    {loop.id === "implement" ? (
                      <button
                        type="button"
                        onClick={() => act({ type: "open" })}
                        aria-label={fmt(t.editNamed, { name })}
                        className={cn(
                          GHOST_SM,
                          "transition-colors hover:bg-app-line/10 hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
                        )}
                      >
                        <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {t.edit}
                      </button>
                    ) : (
                      <span className={GHOST_SM}>
                        <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {t.edit}
                      </span>
                    )}
                    <span className="ml-auto inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-app-muted" aria-hidden="true">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[12px] font-semibold text-app-muted">{t.sectionTemplates}</h3>
            <input
              type="search"
              value={state.query}
              onChange={(e) => act({ type: "query", query: e.target.value })}
              placeholder={t.gallerySearch}
              aria-label={t.gallerySearch}
              className="h-7 w-48 max-w-full rounded-md border border-app-line/10 bg-app-surface/40 px-2.5 text-[12px] text-app-fg placeholder:text-app-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-app-primary"
            />
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {CATEGORY_COUNTS.map(({ category, count }) => {
              const active = state.categories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => act({ type: "category", category })}
                  className={cn(
                    "inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
                    active
                      ? "border-app-primary bg-app-primary/15 text-app-primary"
                      : "border-app-line/10 bg-app-surface/40 text-app-muted hover:bg-app-line/10 hover:text-app-fg",
                  )}
                >
                  {t[CATEGORY_TEXT[category]]}
                  <span className="tabular-nums opacity-60">{count}</span>
                </button>
              );
            })}
            {filtering && (
              <button
                type="button"
                onClick={() => act({ type: "clearFilter" })}
                className="inline-flex h-6 items-center rounded-full px-2 text-[12px] text-app-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
              >
                {t.galleryClear}
              </button>
            )}
          </div>
          {templates.length === 0 ? (
            <div className="rounded-lg border border-dashed border-app-line/15 p-6 text-center">
              <p className="text-[12px] text-app-muted">{t.galleryNoResults}</p>
            </div>
          ) : (
            <div className={grid}>
              {templates.map((tmpl) => (
                <div key={tmpl.id} className="flex flex-col gap-2 rounded-lg border border-app-line/10 bg-app-card p-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
                    <span className="truncate text-[13px] font-medium text-app-fg">{t[tmpl.name]}</span>
                    <span className={cn(CHIP, "ml-auto bg-app-surface text-app-muted")}>{t[CATEGORY_TEXT[tmpl.category]]}</span>
                  </div>
                  <p className="flex-1 text-[12px] text-app-muted">{t[tmpl.description]}</p>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className={cn(CHIP, tmpl.needsSpec ? "bg-app-surface text-app-muted" : "bg-app-success/15 text-app-success")}>
                      {tmpl.needsSpec ? t.needsSpec : t.standalone}
                    </span>
                    {tmpl.tags.map((tag) => (
                      <span key={tag} className={cn(CHIP, "bg-app-surface text-app-muted")}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={OUTLINE_SM}>
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      {t.preview}
                    </span>
                    <span className={OUTLINE_SM}>
                      <Download className="h-3 w-3" aria-hidden="true" />
                      {t.useTemplate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// ── Toolbar ──────────────────────────────────────────────────────────────────

function Toolbar({ t, state, layout, act }: { t: LoopsText; state: State; layout: Layout; act: (a: Action) => void }) {
  const compact = layout === "narrow";
  const icon = "h-3 w-3";
  return (
    <div className="flex h-11 items-center justify-between gap-2 border-b border-app-line/10 px-3">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={() => act({ type: "back" })}
          aria-label={t.back}
          className="shrink-0 rounded text-app-muted transition-colors hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <input
          key={t.builtinImplement}
          defaultValue={t.builtinImplement}
          aria-label={t.nameLabel}
          className="w-full min-w-0 max-w-[160px] border-b border-transparent bg-transparent text-[13px] font-semibold text-app-fg focus-visible:border-app-line/30 focus-visible:outline-none"
        />
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <AppButton
          variant="outline"
          aria-pressed={state.settings}
          aria-label={t.advancedSettings}
          onClick={() => act({ type: "settings" })}
          className={cn(state.settings && "bg-app-line/10")}
        >
          <Settings className={icon} aria-hidden="true" />
          {layout === "wide" && t.advancedSettings}
        </AppButton>
        <AppButton variant="outline" onClick={() => act({ type: "preview", open: true })} aria-label={t.preview}>
          <Eye className={icon} aria-hidden="true" />
          {!compact && t.preview}
        </AppButton>
        {/* The app keeps both labels and confirms with a toast. */}
        <AppButton variant="outline" onClick={() => act({ type: "save" })} aria-label={t.save}>
          <Save className={icon} aria-hidden="true" />
          {!compact && t.save}
        </AppButton>
        <AppButton variant="primary" onClick={() => act({ type: "publish" })} aria-label={t.publish}>
          <Upload className={icon} aria-hidden="true" />
          {!compact && t.publish}
        </AppButton>
        {layout === "wide" && (
          <span
            title={t.more}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-app-line/15 text-app-muted"
            aria-hidden="true"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
    </div>
  );
}

// ── Palette ──────────────────────────────────────────────────────────────────

function Palette({ t, onAdd }: { t: LoopsText; onAdd: (template: TemplateKey) => void }) {
  return (
    <nav aria-label={t.addNode} className="w-[138px] shrink-0 overflow-y-auto border-r border-app-line/10 p-2">
      <p className="mb-1 px-1 text-[12px] font-medium text-app-muted">{t.addNode}</p>
      {PALETTE.map((g) => (
        <div key={g.group} className="pt-2">
          <p className="px-1 text-[12px] font-medium text-app-muted">{t[g.group]}</p>
          {g.items.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onAdd(key)}
              className="flex min-h-7 w-full items-center gap-2 rounded px-2 text-left text-[12px] text-app-fg transition-colors hover:bg-app-line/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
            >
              <Plus className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{pieceName(t, key)}</span>
            </button>
          ))}
        </div>
      ))}
      {/* A graph has one Start, so its entry stays disabled while one exists. */}
      <button
        type="button"
        disabled
        className="mt-1 flex h-7 w-full items-center gap-2 rounded-md px-2 text-[12px] text-app-muted disabled:opacity-60"
      >
        <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{t.pieceStart}</span>
        <Plus className="ml-auto h-3 w-3 opacity-50" aria-hidden="true" />
      </button>
    </nav>
  );
}

function PaletteChips({ t, onAdd }: { t: LoopsText; onAdd: (template: TemplateKey) => void }) {
  const items: TemplateKey[] = ["agent", "verify", "shell", "condition", "approval", "question", "gate", "end"];
  return (
    <nav aria-label={t.addNode} className="flex items-center gap-1.5 overflow-x-auto border-b border-app-line/10 px-2.5 py-1.5">
      <span className="shrink-0 text-[12px] font-medium text-app-muted">{t.addNode}</span>
      {items.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onAdd(key)}
          className="inline-flex shrink-0 items-center gap-1 rounded border border-app-line/10 px-2 py-0.5 text-[12px] text-app-fg transition-colors hover:bg-app-line/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          {pieceName(t, key)}
        </button>
      ))}
    </nav>
  );
}

// ── Canvas ───────────────────────────────────────────────────────────────────

const SCENARIOS: { id: Scenario; label: keyof LoopsText }[] = [
  { id: "verify", label: "scenarioVerify" },
  { id: "review", label: "scenarioReview" },
  { id: "pass", label: "scenarioPass" },
];

function RunPill({ t, run }: { t: LoopsText; run: RunState }) {
  if (run.status === "running") {
    return (
      <StatusPill tone="info" live>
        {fmt(t.runningIter, { n: run.iter })}
      </StatusPill>
    );
  }
  if (run.status === "completed") return <StatusPill tone="success">{t.statusCompleted}</StatusPill>;
  return (
    <StatusPill tone="muted" dot={false}>
      {t.statusReady}
    </StatusPill>
  );
}

/* The demo's own strip: the builder edits a loop, a rail runs it. Here the visitor can watch it run. */
function CanvasBar({
  t,
  scenario,
  run,
  onRun,
  onScenario,
}: {
  t: LoopsText;
  scenario: Scenario;
  run: RunState;
  onRun: () => void;
  onScenario: (s: Scenario) => void;
}) {
  const running = run.status === "running";
  const completed = run.status === "completed";
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-app-line/10 px-2.5 py-1.5">
      <AppButton variant={running ? "outline" : "primary"} onClick={onRun} className="py-1">
        {running || completed ? (
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {running ? t.restartRun : completed ? t.runAgain : t.runLoop}
      </AppButton>
      <div role="radiogroup" aria-label={t.scenario} className="flex flex-wrap items-center rounded-md border border-app-line/10 p-0.5">
        <span className="px-1.5 text-[11px] text-app-muted" aria-hidden="true">
          {t.scenario}
        </span>
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={scenario === s.id}
            onClick={() => onScenario(s.id)}
            className={cn(
              "rounded px-1.5 py-0.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
              scenario === s.id ? "bg-app-surface text-app-fg" : "text-app-muted hover:text-app-fg",
            )}
          >
            {t[s.label]}
          </button>
        ))}
      </div>
      <span aria-live="polite" className="ml-auto">
        <RunPill t={t} run={run} />
      </span>
    </div>
  );
}

const ARRANGE: { label: keyof LoopsText; icon: LucideIcon; mode?: ArrangeMode }[] = [
  { label: "arrangeVertical", icon: MoveVertical, mode: "vertical" },
  { label: "arrangeHorizontal", icon: MoveHorizontal },
  { label: "arrangeGrid", icon: Grid3x3, mode: "grid" },
  { label: "arrangeReset", icon: RotateCcw, mode: "manual" },
];

/* The canvas panels of the builder: arrange, the workflow breadcrumb and the edges help. */
function CanvasPanels({ t, arrange, act }: { t: LoopsText; arrange: ArrangeMode; act: (a: Action) => void }) {
  return (
    <div className="sticky left-0 top-0 z-10 flex items-start justify-between gap-1.5 p-1.5">
      <div role="group" aria-label={t.arrange} className="flex shrink-0 items-center gap-0.5 rounded-md border border-app-line/10 bg-app-card p-0.5">
        {ARRANGE.map(({ label, icon: Icon, mode }) => {
          const active = mode !== undefined && arrange === mode;
          return (
            <button
              key={label}
              type="button"
              title={t[label]}
              aria-label={t[label]}
              aria-pressed={active}
              disabled={mode === undefined}
              onClick={() => mode !== undefined && act({ type: "arrange", mode })}
              className={cn(
                "inline-flex h-6 w-6 items-center justify-center rounded transition-colors hover:bg-app-line/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 disabled:opacity-50",
                active ? "bg-app-line/10 text-app-primary" : "text-app-muted hover:text-app-fg",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <nav aria-label={t.breadcrumbs} className="min-w-0 rounded border border-app-line/10 bg-app-card p-1 text-[12px] text-app-fg">
        <span className="block truncate px-1.5">{t.builtinImplement}</span>
      </nav>
      <button
        type="button"
        title={t.edgesHelpBody}
        className="inline-flex h-6 min-w-0 items-center gap-1 rounded-md border border-app-line/10 bg-app-card px-2 text-[12px] text-app-muted transition-colors hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
      >
        <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{t.edgesHelpLabel}</span>
      </button>
    </div>
  );
}

function edgeStroke(edge: Edge, status: EdgeRun | undefined): string {
  if (status === "active") return "stroke-app-primary";
  if (status === "fail") return "stroke-app-danger";
  if (status === "ok") return edge.tone === "success" ? "stroke-app-success" : "stroke-app-primary/80";
  return "stroke-app-line/25";
}

type Marker = "idle" | "primary" | "danger" | "success";

function edgeMarker(edge: Edge, status: EdgeRun | undefined): Marker {
  if (status === "active") return "primary";
  if (status === "fail") return "danger";
  if (status === "ok") return edge.tone === "success" ? "success" : "primary";
  return "idle";
}

const MARKER_FILL: Record<Marker, string> = {
  idle: "fill-app-line/30",
  primary: "fill-app-primary",
  danger: "fill-app-danger",
  success: "fill-app-success",
};

function Canvas({
  t,
  viewportRef,
  state,
  scale,
  fixedHeight,
  reducedMotion,
  act,
}: {
  t: LoopsText;
  viewportRef: RefObject<HTMLDivElement>;
  state: State;
  scale: number;
  fixedHeight: boolean;
  reducedMotion: boolean;
  act: (a: Action) => void;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { run, nodes } = state;
  const drag = useRef<{ id: string; px: number; py: number; ox: number; oy: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const routes = EDGES.map((e) => ({ edge: e, route: routeEdge(e, nodes) }));
  const travelStep = run.status === "running" && run.phase === "travel" ? run.plan[run.index] : undefined;
  const travelRoute = travelStep?.edge ? routes.find((r) => r.edge.id === travelStep.edge)?.route ?? null : null;

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, node: LoopNode) => {
    if (e.button !== 0) return;
    drag.current = { id: node.id, px: e.clientX, py: e.clientY, ox: node.x, oy: node.y, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.px) / scale;
    const dy = (e.clientY - d.py) / scale;
    if (!d.moved && Math.hypot(dx, dy) < 3) return;
    if (!d.moved) act({ type: "select", id: d.id });
    d.moved = true;
    act({ type: "move", id: d.id, x: d.ox + dx, y: d.oy + dy });
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (d?.moved) suppressClick.current = true;
  };
  const onClick = (node: LoopNode) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    act({ type: "select", id: node.id });
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, node: LoopNode) => {
    const step = e.shiftKey ? 24 : 8;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = delta[e.key];
    if (move) {
      e.preventDefault();
      act({ type: "nudge", id: node.id, dx: move[0], dy: move[1] });
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && node.added) {
      e.preventDefault();
      act({ type: "remove", id: node.id });
    }
  };

  return (
    <div
      ref={viewportRef}
      className={cn("relative min-h-0 overflow-auto bg-app-bg", fixedHeight ? "flex-1" : "")}
      onPointerDown={(e) => {
        if ((state.selected || state.settings) && !(e.target as Element).closest("button")) act({ type: "select", id: null });
      }}
    >
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={`${uid}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.9" className="fill-app-line/10" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${uid}-dots)`} />
      </svg>
      <CanvasPanels t={t} arrange={state.arrange} act={act} />
      <div
        className="relative mx-auto mb-1.5"
        style={{ width: CANVAS_W * scale, height: CANVAS_H * scale }}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ width: CANVAS_W, height: CANVAS_H, transform: `scale(${scale})` }}
        >
          <svg
            className="pointer-events-none absolute inset-0 overflow-visible"
            width={CANVAS_W}
            height={CANVAS_H}
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            aria-hidden="true"
          >
            <defs>
              {(Object.keys(MARKER_FILL) as Marker[]).map((m) => (
                <marker
                  key={m}
                  id={`${uid}-arrow-${m}`}
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M0,0 L8,4 L0,8 z" className={MARKER_FILL[m]} />
                </marker>
              ))}
            </defs>
            {routes.map(({ edge, route }) => {
              if (!route) return null;
              const status = run.edges[edge.id];
              return (
                <g key={edge.id}>
                  <path
                    d={route.d}
                    fill="none"
                    className={cn("transition-[stroke] duration-300", edgeStroke(edge, status))}
                    strokeWidth={status ? 1.75 : 1.25}
                    markerEnd={`url(#${uid}-arrow-${edgeMarker(edge, status)})`}
                  />
                  {edge.label && (
                    <g transform={`translate(${route.label.x} ${route.label.y})`}>
                      <rect x={-edge.label.length * 2.6 - 4} y={-6.5} width={edge.label.length * 5.2 + 8} height={13} rx={3} className="fill-app-bg" />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        className={cn("text-[8.5px]", status === "fail" ? "fill-app-danger" : status ? "fill-app-soft" : "fill-app-muted")}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
            {travelRoute && !reducedMotion && <Token key={run.hop} d={travelRoute.d} />}
          </svg>
          {nodes.map((node) => (
            <NodeBox
              key={node.id}
              t={t}
              node={node}
              selected={state.selected === node.id}
              status={run.nodes[node.id] ?? "idle"}
              note={run.notes[node.id]}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onClick={onClick}
              onKeyDown={onKeyDown}
            />
          ))}
        </div>
      </div>
      <p
        aria-live="polite"
        className="pointer-events-none sticky bottom-0 left-0 truncate px-2.5 pb-1.5 font-mono text-[11px] text-app-muted"
      >
        {run.log}
      </p>
    </div>
  );
}

/** Glowing token that travels along the edge being taken. */
function Token({ d }: { d: string }) {
  const motion = useRef<SVGAnimateMotionElement>(null);
  useLayoutEffect(() => {
    const el = motion.current as (SVGAnimateMotionElement & { beginElement?: () => void }) | null;
    if (el && typeof el.beginElement === "function") el.beginElement();
  }, []);
  return (
    <g>
      <circle r="7" className="fill-app-primary/25" />
      <circle r="3.5" className="fill-app-primary" />
      <animateMotion ref={motion} path={d} dur={`${TRAVEL_MS}ms`} begin="indefinite" fill="freeze" calcMode="paced" />
    </g>
  );
}

function NodeBox({
  t,
  node,
  selected,
  status,
  note,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onClick,
  onKeyDown,
}: {
  t: LoopsText;
  node: LoopNode;
  selected: boolean;
  status: NodeRun;
  note: string | undefined;
  onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>, node: LoopNode) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onClick: (node: LoopNode) => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>, node: LoopNode) => void;
}) {
  const style = KIND_STYLE[node.kind];
  const Icon = style.icon;
  const h = nodeHeight(node);
  const showPorts = node.kind !== "start" && node.ports.length > 0;
  const statusText =
    status === "running" ? `, ${t.stateRunning}` : status === "ok" ? `, ${t.stateDone}` : status === "fail" ? `, ${t.stateFailed}` : "";
  const title = stepTitle(t, node);
  const summary = note ?? node.summary;
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${fmt(t.stepLabel, { name: title })}${node.summary ? `: ${node.summary}` : ""}${statusText}${note ? ` (${note})` : ""}`}
      onPointerDown={(e) => onPointerDown(e, node)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={() => onClick(node)}
      onKeyDown={(e) => onKeyDown(e, node)}
      className={cn(
        "absolute flex touch-none select-none flex-col justify-between rounded-md border-2 bg-app-card px-2.5 py-1.5 text-left shadow-sm",
        "cursor-grab transition-[border-color,box-shadow] duration-300 active:cursor-grabbing",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-fg/60",
        status === "fail" ? "border-app-danger" : style.border,
        selected && "ring-2 ring-app-primary",
      )}
      style={{ left: node.x, top: node.y, width: NODE_W, height: h }}
    >
      {status === "running" && (
        <span className="pointer-events-none absolute -inset-[5px] rounded-lg border border-app-info/50 motion-safe:animate-pulse" aria-hidden="true" />
      )}
      <span className="flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5 shrink-0 text-app-fg" aria-hidden="true" />
        {/* The given name keeps its room; the piece type takes what is left, and neither pushes the run mark out. */}
        <span className="min-w-0 truncate text-[12px] font-semibold text-app-fg">{title}</span>
        {node.name.trim() && <span className="min-w-0 flex-1 basis-0 truncate text-[11px] text-app-muted">{pieceName(t, node.template)}</span>}
        <span className="ml-auto flex shrink-0 items-center" aria-hidden="true">
          {status === "running" && <LiveDot tone="info" />}
          {status === "ok" && <Check className="h-3.5 w-3.5 text-app-success" />}
          {status === "fail" && <X className="h-3.5 w-3.5 text-app-danger" />}
        </span>
      </span>
      {summary && (
        <span
          className={cn(
            "truncate text-[11px] transition-colors",
            note ? (status === "fail" ? "text-app-danger" : "text-app-success") : "text-app-muted",
          )}
        >
          {summary}
        </span>
      )}
      {showPorts && (
        <span className="flex justify-around gap-2 text-[11px] text-app-primary" aria-hidden="true">
          {node.ports.map((p) => (
            <span key={p}>{p}</span>
          ))}
        </span>
      )}
    </button>
  );
}

// ── Inspector ────────────────────────────────────────────────────────────────

const FIELD_BOX = "mt-1 rounded border border-app-line/10 bg-app-bg px-2 py-1 text-[12px] text-app-fg";

const RUN_LIMITS: { label: keyof LoopsText; value: string; hint: keyof LoopsText }[] = [
  { label: "limitsIterations", value: "12", hint: "limitsIterationsHint" },
  { label: "limitsTimeout", value: "0", hint: "limitsTimeoutHint" },
  { label: "limitsCost", value: "", hint: "limitsCostHint" },
];

function Inspector({
  t,
  node,
  settings,
  layout,
  act,
}: {
  t: LoopsText;
  node: LoopNode | null;
  settings: boolean;
  layout: Layout;
  act: (a: Action) => void;
}) {
  const nameId = useId();
  const container = cn(
    "text-[12px]",
    layout === "narrow" ? "border-t border-app-line/10 p-3" : "w-[214px] shrink-0 overflow-y-auto border-l border-app-line/10 p-3",
  );
  if (settings) {
    return (
      <aside aria-label={t.inspector} className={container}>
        <section className="space-y-3 border-b border-app-line/10 pb-4">
          <h3 className="text-[12px] font-semibold text-app-fg">{t.limitsTitle}</h3>
          {RUN_LIMITS.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 text-[12px] font-medium text-app-fg">{t[row.label]}</span>
                <span className="flex h-7 w-20 shrink-0 items-center rounded border border-app-line/10 px-2 tabular-nums text-app-fg">
                  {row.value || <span className="text-app-muted">∞</span>}
                </span>
              </div>
              <p className="leading-relaxed text-app-muted">{t[row.hint]}</p>
            </div>
          ))}
        </section>
        <div className="mt-4 space-y-1">
          <p className="text-app-fg">{t.reviewerStep}</p>
          <div className={cn(FIELD_BOX, "mt-0 truncate")}>reviewer</div>
          <p className="text-app-muted">{t.reviewerHint}</p>
        </div>
      </aside>
    );
  }
  if (!node) {
    return (
      <aside aria-label={t.inspector} className={container}>
        <p className="text-app-muted">{t.inspectorSelect}</p>
      </aside>
    );
  }
  const core = node.kind === "core";
  const optional = node.params.filter((p) => !node.fields.some((f) => f.key === p));
  return (
    <aside aria-label={t.inspector} className={container}>
      <div className="flex items-center justify-between gap-2">
        <h3 className={cn("min-w-0 truncate font-semibold text-app-fg", core ? "text-[13px]" : "text-[12px]")}>{pieceName(t, node.template)}</h3>
        <button
          type="button"
          onClick={() => act({ type: "remove", id: node.id })}
          disabled={!node.added}
          aria-label={node.added ? fmt(t.deleteNamed, { name: stepTitle(t, node) }) : t.builtinLocked}
          title={node.added ? (core ? t.delete : t.deleteNode) : t.builtinStep}
          className="shrink-0 rounded text-app-muted transition-colors hover:text-app-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 disabled:opacity-40 disabled:hover:text-app-muted"
        >
          <Trash2 className={core ? "h-4 w-4" : "h-3.5 w-3.5"} aria-hidden="true" />
        </button>
      </div>
      <label htmlFor={nameId} className={cn("mt-3 block", core ? "text-app-fg" : "font-medium text-app-muted")}>
        {t.inspectorName}
      </label>
      <input
        id={nameId}
        value={node.name}
        placeholder={core ? undefined : pieceName(t, node.template)}
        onChange={(e) => act({ type: "rename", id: node.id, name: e.target.value })}
        className="mt-1 w-full rounded border border-app-line/10 bg-app-bg px-2 py-1 text-[12px] text-app-fg placeholder:text-app-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/40"
      />
      {node.kind === "start" && (
        <p className="mt-3 text-app-muted">{t.inspectorStartNote}</p>
      )}
      {node.kind === "end" && (
        <div className="mt-3">
          <p className="font-medium text-app-muted">{t.inspectorOutcome}</p>
          <div className={cn(FIELD_BOX, "truncate")}>{node.fields[0]?.value ?? "success"}</div>
        </div>
      )}
      {core && (
        <>
          <p className="mt-3 text-[12px] font-semibold text-app-fg">params</p>
          {node.fields.map((f) => (
            <div key={f.key} className="mt-2 border-l border-app-line/10 pl-2">
              <p className="text-app-fg">{fieldLabel(t, f.key)}</p>
              <div
                className={cn(
                  FIELD_BOX,
                  f.multiline ? "max-h-[92px] min-h-[52px] overflow-y-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed" : "truncate",
                )}
              >
                {fieldValue(t, f.value)}
              </div>
            </div>
          ))}
          {optional.length > 0 && <ChipRow t={t} node={node} keys={optional} act={act} />}
          {node.retry && (
            <>
              <p className="mt-3 text-[12px] font-semibold text-app-fg">retry</p>
              <ChipRow t={t} node={node} keys={RETRY_KEYS} act={act} />
            </>
          )}
        </>
      )}
    </aside>
  );
}

/* Optional fields of a piece: a "+ name" chip adds the field as a block, its X removes it again. */
function ChipRow({ t, node, keys, act }: { t: LoopsText; node: LoopNode; keys: string[]; act: (a: Action) => void }) {
  const on = keys.filter((k) => node.enabled.includes(k));
  const off = keys.filter((k) => !node.enabled.includes(k));
  return (
    <>
      {on.map((k) => (
        <div key={k} className="mt-2 border-l border-app-line/10 pl-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-app-fg">{k}</p>
            <button
              type="button"
              aria-label={fmt(t.removeField, { name: k })}
              onClick={() => act({ type: "toggleParam", id: node.id, key: k })}
              className="rounded text-app-muted transition-colors hover:text-app-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className={cn(FIELD_BOX, "truncate tabular-nums")}>{PARAM_DEFAULTS[k] ?? ""}</div>
        </div>
      ))}
      {off.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {off.map((k) => (
            <button
              key={k}
              type="button"
              aria-label={fmt(t.addField, { name: k })}
              onClick={() => act({ type: "toggleParam", id: node.id, key: k })}
              className="inline-flex items-center gap-1 rounded border border-app-line/10 px-2 py-0.5 text-[12px] text-app-fg transition-colors hover:bg-app-line/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              {k}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

// ── Dry-run preview ──────────────────────────────────────────────────────────

/** What the step would send or run; pieces with nothing to resolve show a dash, as in the app. */
function previewText(t: LoopsText, node: LoopNode): string {
  const field = node.fields.find((f) => ["prompt", "text", "goal", "expr", "argv", "reason"].includes(f.key));
  return field?.value ? fieldValue(t, field.value) : "—";
}

function PreviewDialog({ t, nodes, onClose }: { t: LoopsText; nodes: LoopNode[]; onClose: () => void }) {
  const titleId = useId();
  const descId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
  }, []);
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-app-bg/70 p-4">
      <div
        role="dialog"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        className="flex max-h-full w-full max-w-[460px] flex-col rounded-lg border border-app-line/10 bg-app-card shadow-lg"
      >
        <div className="border-b border-app-line/10 px-4 py-3">
          <h3 id={titleId} className="text-[14px] font-semibold text-app-fg">
            {t.previewTitle}
          </h3>
          <p id={descId} className="mt-1 text-[12px] text-app-muted">
            {t.previewSampleNote}
          </p>
        </div>
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {nodes.map((node) => (
            <div key={node.id} className="rounded-md border border-app-line/10">
              <div className="flex items-center gap-1.5 border-b border-app-line/10 px-2.5 py-1 text-[12px]">
                <span className="font-medium text-app-fg">{stepTitle(t, node)}</span>
                <span className="text-app-muted">· {pieceName(t, node.template)}</span>
              </div>
              <pre className="whitespace-pre-wrap break-words px-2.5 py-2 font-mono text-[12px] text-app-fg">{previewText(t, node)}</pre>
            </div>
          ))}
        </div>
        <div className="flex justify-end border-t border-app-line/10 px-4 py-3">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-medium text-app-muted transition-colors hover:bg-app-line/5 hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
