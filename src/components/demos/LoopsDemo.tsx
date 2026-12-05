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
  Eye,
  Flag,
  GitBranch,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  Terminal,
  Trash2,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppButton, AppWindow, LiveDot, StatusPill } from "@/components/demos/AppFrame";
import { useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { cn } from "@/lib/utils";

/*
 * Interactive replica of the Specrails Desktop Loop Builder showing the
 * built-in Implement loop as Core runs it: Architect → Validate OpenSpec →
 * Developer → Verify candidate → Reviewer → acceptance policy → Archive
 * OpenSpec → End, with a Fixer that sends failed checks and rejected reviews
 * back to Verify. Implement has no Loop Decider: correction budgets bound it.
 * The visitor can run it under three scenarios, select, drag and nudge nodes,
 * and add new steps from the palette. Everything is driven by one reducer.
 */

// ── Graph model ──────────────────────────────────────────────────────────────

type NodeKind = "start" | "core" | "shell" | "decider" | "condition" | "end";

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
  | "end"
  | "approval"
  | "question"
  | "gate";

interface Field {
  key: string;
  value: string;
  multiline?: boolean;
}

interface Template {
  type: string;
  kind: NodeKind;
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

type EdgeTone = "muted" | "danger" | "highlight" | "success" | "warning";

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

const DECIDER_GOAL =
  "Stop only when behavioral evidence proves every frozen acceptance criterion is implemented across every selected ticket and repository.";

const TEMPLATES: Record<TemplateKey, Template> = {
  start: { type: "Start", kind: "start", summary: "", ports: [""], fields: [], params: [], retry: false },
  prompt: {
    type: "Prompt",
    kind: "core",
    summary: "{{cmd:review}}",
    ports: ["next", "blocked", "failed"],
    fields: [
      { key: "roleId", value: "loop-implementer" },
      { key: "body", value: "{{cmd:review}}" },
    ],
    params: ["timeoutMs", "idleTimeoutMs"],
    retry: true,
  },
  agent: {
    type: "Agent step",
    kind: "core",
    summary: "loop-agent",
    ports: ["next", "invalid", "failed"],
    fields: [
      { key: "roleId", value: "loop-agent" },
      { key: "goal", value: "Summarize the change for reviewers and list follow-ups.", multiline: true },
    ],
    params: ["timeoutMs", "idleTimeoutMs"],
    retry: true,
  },
  decision: {
    type: "Decision",
    kind: "decider",
    summary: "loop-decider",
    ports: ["continue", "stop", "failed"],
    fields: [
      { key: "roleId", value: "loop-decider" },
      { key: "goal", value: DECIDER_GOAL, multiline: true },
      { key: "noProgress", value: "3" },
    ],
    params: ["timeoutMs", "idleTimeoutMs", "continueWhen"],
    retry: true,
  },
  verify: {
    type: "Verify",
    kind: "core",
    summary: "tests · lint · types",
    ports: ["pass", "fail", "failed"],
    fields: [
      { key: "checks", value: "tests, lint, types" },
      { key: "command", value: "npm test && npm run lint && tsc --noEmit" },
    ],
    params: ["timeoutMs"],
    retry: true,
  },
  shell: {
    type: "Shell",
    kind: "shell",
    summary: "npm run build",
    ports: ["next", "failed"],
    fields: [
      { key: "command", value: "npm run build" },
      { key: "cwd", value: "." },
    ],
    params: ["timeoutMs"],
    retry: true,
  },
  artifact: {
    type: "Artifact contract",
    kind: "core",
    summary: "freeze approved artifacts",
    ports: ["next", "failed"],
    fields: [{ key: "mode", value: "freeze" }],
    params: [],
    retry: false,
  },
  openspec: {
    type: "Validate OpenSpec",
    kind: "core",
    summary: "openspec validate",
    ports: ["pass", "fail", "failed"],
    fields: [{ key: "strict", value: "true" }],
    params: ["timeoutMs"],
    retry: false,
  },
  archive: {
    type: "Archive OpenSpec",
    kind: "core",
    summary: "openspec archive",
    ports: ["next", "failed"],
    fields: [],
    params: ["timeoutMs"],
    retry: false,
  },
  condition: {
    type: "Condition",
    kind: "condition",
    summary: "AND",
    ports: ["true", "false"],
    fields: [{ key: "expr", value: "vars.changedFiles > 0" }],
    params: [],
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
  approval: {
    type: "Approval",
    kind: "core",
    summary: "human sign-off",
    ports: ["approved", "rejected"],
    fields: [{ key: "text", value: "Approve the release notes before publishing.", multiline: true }],
    params: ["timeoutMs"],
    retry: false,
  },
  question: {
    type: "Question",
    kind: "core",
    summary: "ask the team",
    ports: ["answered", "timeout"],
    fields: [{ key: "text", value: "Which migration strategy should this change use?", multiline: true }],
    params: ["timeoutMs"],
    retry: false,
  },
  gate: {
    type: "Gate",
    kind: "core",
    summary: "budget ≤ $2.00",
    ports: ["pass", "fail"],
    fields: [{ key: "expr", value: "run.estimatedCost <= 2.00" }],
    params: [],
    retry: false,
  },
};

const PALETTE: { group: string; items: TemplateKey[] }[] = [
  { group: "AI", items: ["prompt", "agent", "decision"] },
  { group: "Verification", items: ["verify", "shell"] },
  { group: "OpenSpec", items: ["artifact", "openspec", "archive"] },
  { group: "Control flow", items: ["condition", "end", "approval", "question", "gate"] },
];

const PARAM_DEFAULTS: Record<string, string> = {
  timeoutMs: "600000",
  idleTimeoutMs: "120000",
  continueWhen: "criteria.open > 0",
  maxAttempts: "3",
  backoffMs: "2000",
  retryOn: "failed",
};
const RETRY_KEYS = ["maxAttempts", "backoffMs", "retryOn"];

const KIND_STYLE: Record<NodeKind, { border: string; icon: LucideIcon }> = {
  start: { border: "border-app-success/60", icon: Play },
  core: { border: "border-app-primary/60", icon: Brain },
  shell: { border: "border-app-warning/60", icon: Terminal },
  decider: { border: "border-app-highlight/60", icon: GitBranch },
  condition: { border: "border-app-info/60", icon: GitBranch },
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
  overrides: Partial<Pick<LoopNode, "summary" | "fields" | "name">> = {},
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
    ports: t.ports,
    fields: overrides.fields ?? t.fields,
    params: t.params,
    retry: t.retry,
    enabled: [],
    x,
    y,
    added,
  };
}

function agentStep(id: string, name: string, role: string, goal: string, x: number, y: number): LoopNode {
  return makeNode(id, "agent", x, y, {
    name,
    summary: `role · ${role}`,
    fields: [
      { key: "roleId", value: role },
      { key: "goal", value: goal, multiline: true },
    ],
  });
}

/* Two columns: plan and build on the left, check and ship on the right. */
const COL_L = 16;
const COL_R = 176;

const BASE_NODES: LoopNode[] = [
  makeNode("start", "start", COL_L, 8),
  agentStep("architect", "Architect", "plan", "Plan the spec as OpenSpec artifacts: proposal, design and tasks.", COL_L, 54),
  makeNode("validate", "openspec", COL_L, 130),
  agentStep("developer", "Developer", "build", "Implement every task of the frozen plan in the worktree.", COL_L, 206),
  agentStep("fixer", "Fixer", "correct", "Fix the failing checks or the review findings, then hand back to Verify.", COL_L, 300),
  makeNode("verify", "verify", COL_R, 54, { name: "Verify candidate" }),
  agentStep("reviewer", "Reviewer", "assess", "Review the candidate against the spec's acceptance criteria and score it.", COL_R, 130),
  makeNode("acceptance", "gate", COL_R, 206, {
    name: "Acceptance",
    summary: "score ≥ 70 · security ≥ 75",
    fields: [{ key: "expr", value: "review.score >= 70 && review.security >= 75 && review.others >= 60" }],
  }),
  makeNode("archive", "archive", COL_R, 282),
  makeNode("end", "end", COL_R, 358, {
    summary: "success · verified",
    fields: [
      { key: "outcome", value: "success" },
      { key: "requiresVerified", value: "true" },
    ],
  }),
];

const EDGES: Edge[] = [
  { id: "e-start", from: "start", port: 0, to: "architect", label: "", tone: "muted" },
  { id: "e-plan", from: "architect", port: 0, to: "validate", label: "next", tone: "muted" },
  { id: "e-valid", from: "validate", port: 0, to: "developer", label: "pass", tone: "muted" },
  { id: "e-build", from: "developer", port: 0, to: "verify", label: "next", tone: "muted", lane: 156 },
  { id: "e-pass", from: "verify", port: 0, to: "reviewer", label: "pass", tone: "muted" },
  { id: "e-verify-fail", from: "verify", port: 1, to: "fixer", label: "fail", tone: "danger", lane: 168 },
  { id: "e-review", from: "reviewer", port: 0, to: "acceptance", label: "next", tone: "muted" },
  { id: "e-reject", from: "acceptance", port: 1, to: "fixer", label: "fail", tone: "danger", lane: 168 },
  { id: "e-accept", from: "acceptance", port: 0, to: "archive", label: "pass", tone: "success" },
  { id: "e-archive", from: "archive", port: 0, to: "end", label: "next", tone: "success" },
  { id: "e-retry", from: "fixer", port: 0, to: "verify", label: "retry", tone: "warning", lane: 6 },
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
      { edge: "e-review", node: "acceptance", result: "fail", note: "64 < 70", iter, ms: 500 },
      { edge: "e-reject", node: "fixer", result: "ok", note: "review notes addressed", iter: ++iter, ms: 800 },
      { edge: "e-retry", node: "verify", result: "ok", note: "24 passed", iter, ms: 700 },
    );
  }
  steps.push(
    { edge: "e-pass", node: "reviewer", result: "ok", note: "score 86", iter, ms: 800 },
    { edge: "e-review", node: "acceptance", result: "ok", note: "accepted", iter, ms: 500 },
    { edge: "e-accept", node: "archive", result: "ok", note: "change archived", iter, ms: 500 },
    { edge: "e-archive", node: "end", result: "ok", note: "success · verified", iter, ms: 300 },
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

interface State {
  nodes: LoopNode[];
  selected: string | null;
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
  | { type: "publish" };

const INITIAL: State = {
  nodes: BASE_NODES,
  selected: null,
  scenario: "verify",
  run: IDLE_RUN,
  doc: "clean",
  addedCount: 0,
};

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
      return { ...state, selected: action.id };
    case "move":
      return {
        ...state,
        doc: "dirty",
        nodes: updateNode(state, action.id, (n) => ({ ...n, ...clampPos(n, action.x, action.y) })),
      };
    case "nudge":
      return {
        ...state,
        selected: action.id,
        doc: "dirty",
        nodes: updateNode(state, action.id, (n) => ({ ...n, ...clampPos(n, n.x + action.dx, n.y + action.dy) })),
      };
    case "add": {
      const id = `added-${state.addedCount + 1}`;
      const t = TEMPLATES[action.template];
      const pos = freeSpot(state.nodes, nodeHeight(t), state.addedCount);
      const node = makeNode(id, action.template, pos.x, pos.y, {}, true);
      return { ...state, nodes: [...state.nodes, node], selected: id, addedCount: state.addedCount + 1, doc: "dirty" };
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
      return { ...state, doc: "published" };
  }
}

const SCRIPT: DemoStep<Action>[] = [
  { at: 1200, action: { type: "select", id: "verify" } },
  { at: 2400, action: { type: "run" } },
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
  const { run } = state;
  const boxRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const box = useSize(boxRef, { w: 800, h: 560 });
  const viewport = useSize(viewportRef, { w: CANVAS_W + 24, h: CANVAS_H + 16 });
  const layout: Layout = box.w >= 700 ? "wide" : box.w >= 470 ? "medium" : "narrow";
  const fitW = (viewport.w - 16) / CANVAS_W;
  // Fixed-height panes also fit vertically (minus the run log line).
  const fitH = layout === "narrow" ? Infinity : (viewport.h - 30) / CANVAS_H;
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
  const running = run.status === "running";

  return (
    <div ref={ref} aria-label="Interactive Loop Builder demo" role="region">
      <AppWindow active="Loops">
        <div ref={boxRef} className="flex flex-col">
          <Toolbar state={state} layout={layout} onRun={() => act({ type: "run" })} act={act} />
          <div className={cn("flex", layout === "narrow" ? "flex-col" : "h-[508px]")}>
            {layout === "wide" && <Palette onAdd={(t) => act({ type: "add", template: t })} />}
            <div className="flex min-w-0 flex-1 flex-col">
              {layout !== "wide" && <PaletteChips onAdd={(t) => act({ type: "add", template: t })} />}
              <CanvasBar
                scenario={state.scenario}
                running={running}
                completed={run.status === "completed"}
                onRun={() => act({ type: "run" })}
                onScenario={(s) => act({ type: "scenario", scenario: s })}
              />
              <Canvas
                viewportRef={viewportRef}
                state={state}
                scale={scale}
                fixedHeight={layout !== "narrow"}
                reducedMotion={reducedMotion}
                act={act}
              />
            </div>
            <Inspector
              node={selected}
              run={run}
              layout={layout}
              act={act}
            />
          </div>
        </div>
      </AppWindow>
    </div>
  );
}

// ── Toolbar ──────────────────────────────────────────────────────────────────

function RunPill({ run }: { run: RunState }) {
  if (run.status === "running") {
    return (
      <StatusPill tone="info" live>
        Running · iter {run.iter}
      </StatusPill>
    );
  }
  if (run.status === "completed") return <StatusPill tone="success">Completed</StatusPill>;
  return (
    <StatusPill tone="muted" dot={false}>
      Ready
    </StatusPill>
  );
}

function Toolbar({
  state,
  layout,
  onRun,
  act,
}: {
  state: State;
  layout: Layout;
  onRun: () => void;
  act: (a: Action) => void;
}) {
  const compact = layout === "narrow";
  return (
    <div className="flex h-11 items-center gap-2 border-b border-app-line/10 px-3">
      <span className="flex min-w-0 items-center gap-2">
        <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-app-muted" aria-hidden="true" />
        <span className="truncate text-[13px] font-semibold text-app-fg">Implement</span>
      </span>
      <span aria-live="polite">
        <RunPill run={state.run} />
      </span>
      <div className="ml-auto flex items-center gap-1.5">
        {layout === "wide" && (
          <AppButton variant="outline" className="hidden xl:inline-flex" aria-label="Advanced settings">
            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
            Advanced settings
          </AppButton>
        )}
        <AppButton variant="outline" onClick={onRun} aria-label="Preview (runs the loop)">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          {!compact && "Preview"}
        </AppButton>
        <AppButton variant="outline" onClick={() => act({ type: "save" })} aria-label={state.doc === "saved" ? "Saved" : "Save"}>
          {state.doc === "saved" || state.doc === "published" ? (
            <Check className="h-3.5 w-3.5 text-app-success" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {!compact && (state.doc === "saved" ? "Saved" : "Save")}
        </AppButton>
        <AppButton variant="primary" onClick={() => act({ type: "publish" })} aria-label={state.doc === "published" ? "Published" : "Publish"}>
          {state.doc === "published" ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {!compact && (state.doc === "published" ? "Published" : "Publish")}
        </AppButton>
      </div>
    </div>
  );
}

// ── Palette ──────────────────────────────────────────────────────────────────

function Palette({ onAdd }: { onAdd: (t: TemplateKey) => void }) {
  return (
    <nav aria-label="Add node" className="w-[138px] shrink-0 overflow-y-auto border-r border-app-line/10 bg-app-sidebar px-2 py-2.5">
      <p className="px-1.5 text-[11px] font-medium text-app-muted">Add node</p>
      {PALETTE.map((g) => (
        <div key={g.group} className="mt-2.5">
          <p className="px-1.5 pb-0.5 text-[10px] text-app-muted">{g.group}</p>
          {g.items.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onAdd(key)}
              className="flex w-full items-center gap-1.5 rounded px-1.5 py-[3px] text-left text-[12px] text-app-soft transition-colors hover:bg-app-line/5 hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
            >
              <Plus className="h-3 w-3 shrink-0 text-app-muted" aria-hidden="true" />
              <span className="truncate">{TEMPLATES[key].type}</span>
            </button>
          ))}
        </div>
      ))}
      <p className="mt-3 px-1.5 text-[10px] leading-snug text-app-muted">Click to drop a step on the canvas, then drag it into place.</p>
    </nav>
  );
}

function PaletteChips({ onAdd }: { onAdd: (t: TemplateKey) => void }) {
  const items: TemplateKey[] = ["shell", "approval", "question", "gate", "agent", "condition", "end"];
  return (
    <nav aria-label="Add node" className="flex items-center gap-1.5 overflow-x-auto border-b border-app-line/10 px-2.5 py-1.5">
      <span className="shrink-0 text-[11px] text-app-muted">Add node</span>
      {items.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onAdd(key)}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-app-line/10 px-2 py-0.5 text-[11px] text-app-soft transition-colors hover:border-app-primary/40 hover:text-app-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
        >
          <Plus className="h-3 w-3 text-app-muted" aria-hidden="true" />
          {TEMPLATES[key].type}
        </button>
      ))}
    </nav>
  );
}

// ── Canvas ───────────────────────────────────────────────────────────────────

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: "verify", label: "Tests fail" },
  { id: "review", label: "Review rejects" },
  { id: "pass", label: "Passes" },
];

function CanvasBar({
  scenario,
  running,
  completed,
  onRun,
  onScenario,
}: {
  scenario: Scenario;
  running: boolean;
  completed: boolean;
  onRun: () => void;
  onScenario: (s: Scenario) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-app-line/10 px-2.5 py-1.5">
      <AppButton variant={running ? "outline" : "primary"} onClick={onRun} className="py-1">
        {running || completed ? (
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {running ? "Restart run" : completed ? "Run again" : "Run loop"}
      </AppButton>
      <div role="radiogroup" aria-label="Scenario" className="flex items-center rounded-md border border-app-line/10 p-0.5">
        <span className="px-1.5 text-[10px] text-app-muted" aria-hidden="true">
          Scenario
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
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function edgeStroke(edge: Edge, status: EdgeRun | undefined): string {
  if (status === "active") return "stroke-app-primary";
  if (status === "fail") return "stroke-app-danger";
  if (status === "ok") {
    if (edge.tone === "warning") return "stroke-app-warning";
    if (edge.tone === "highlight") return "stroke-app-highlight";
    if (edge.tone === "success") return "stroke-app-success";
    return "stroke-app-primary/80";
  }
  if (edge.tone === "warning") return "stroke-app-warning/50";
  return "stroke-app-line/25";
}

type Marker = "idle" | "primary" | "danger" | "warning" | "highlight" | "success";

function edgeMarker(edge: Edge, status: EdgeRun | undefined): Marker {
  if (status === "active") return "primary";
  if (status === "fail") return "danger";
  if (status === "ok") {
    if (edge.tone === "warning" || edge.tone === "highlight" || edge.tone === "success") return edge.tone;
    return "primary";
  }
  return edge.tone === "warning" ? "warning" : "idle";
}

const MARKER_FILL: Record<Marker, string> = {
  idle: "fill-app-line/30",
  primary: "fill-app-primary",
  danger: "fill-app-danger",
  warning: "fill-app-warning",
  highlight: "fill-app-highlight",
  success: "fill-app-success",
};

function Canvas({
  viewportRef,
  state,
  scale,
  fixedHeight,
  reducedMotion,
  act,
}: {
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
        if (state.selected && !(e.target as Element).closest("button")) act({ type: "select", id: null });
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
      <div
        className="relative mx-auto my-1.5"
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
                    strokeDasharray={edge.tone === "warning" && !status ? "4 3" : undefined}
                    markerEnd={`url(#${uid}-arrow-${edgeMarker(edge, status)})`}
                  />
                  {edge.label && (
                    <g transform={`translate(${route.label.x} ${route.label.y})`}>
                      <rect x={-edge.label.length * 2.6 - 4} y={-6.5} width={edge.label.length * 5.2 + 8} height={13} rx={3} className="fill-app-bg" />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        className={cn(
                          "text-[8.5px]",
                          status === "fail"
                            ? "fill-app-danger"
                            : edge.tone === "warning"
                              ? "fill-app-warning"
                              : status
                                ? "fill-app-soft"
                                : "fill-app-muted",
                        )}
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
        className="pointer-events-none sticky bottom-0 left-0 truncate px-2.5 pb-1.5 font-mono text-[10px] text-app-muted"
      >
        {run.log || "Drag nodes to rearrange · arrow keys nudge the focused node"}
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
  const statusText = status === "running" ? ", running" : status === "ok" ? ", done" : status === "fail" ? ", failed" : "";
  const summary = note ?? node.summary;
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${nodeTitle(node)} step${node.summary ? `: ${node.summary}` : ""}${statusText}${note ? ` (${note})` : ""}`}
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
        <span className="max-w-[92px] shrink-0 truncate text-[12px] font-semibold text-app-fg">{nodeTitle(node)}</span>
        {node.name.trim() && <span className="min-w-0 truncate text-[10px] text-app-muted">{node.type}</span>}
        <span className="ml-auto flex shrink-0 items-center" aria-hidden="true">
          {status === "running" && <LiveDot tone="info" />}
          {status === "ok" && <Check className="h-3.5 w-3.5 text-app-success" />}
          {status === "fail" && <X className="h-3.5 w-3.5 text-app-danger" />}
        </span>
      </span>
      {summary && (
        <span
          className={cn(
            "truncate font-mono text-[10.5px] transition-colors",
            note
              ? status === "fail"
                ? "text-app-danger"
                : "text-app-success"
              : "text-app-muted",
          )}
        >
          {summary}
        </span>
      )}
      {showPorts && (
        <span className="flex justify-around text-[10px]" aria-hidden="true">
          {node.ports.map((p) => (
            <span
              key={p}
              className={cn(
                node.kind === "decider" && p === "continue"
                  ? "text-app-highlight"
                  : node.kind === "decider" && p === "stop"
                    ? "text-app-success"
                    : "text-app-primary",
              )}
            >
              {p}
            </span>
          ))}
        </span>
      )}
    </button>
  );
}

// ── Inspector ────────────────────────────────────────────────────────────────

function Inspector({
  node,
  run,
  layout,
  act,
}: {
  node: LoopNode | null;
  run: RunState;
  layout: Layout;
  act: (a: Action) => void;
}) {
  const nameId = useId();
  const container = cn(
    "bg-app-sidebar text-[12px]",
    layout === "narrow" ? "border-t border-app-line/10 px-3 py-3" : "w-[214px] shrink-0 overflow-y-auto border-l border-app-line/10 px-3 py-3",
  );
  if (!node) {
    return (
      <aside aria-label="Inspector" className={container}>
        <p className="text-[13px] font-semibold text-app-fg">Implement</p>
        <p className="mt-1.5 leading-relaxed text-app-muted">
          Built-in loop. Plans, builds and reviews each spec, then prepares the delivery. It has no Loop Decider:
          correction budgets keep it bounded. Select a step to inspect it.
        </p>
        <dl className="mt-3 space-y-1.5">
          {[
            ["Steps", String(BASE_NODES.length)],
            ["Corrections", "up to 3"],
            ["Max iterations", "12"],
            ["Exit", "End · verified"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2">
              <dt className="text-app-muted">{k}</dt>
              <dd className="text-app-soft">{v}</dd>
            </div>
          ))}
        </dl>
      </aside>
    );
  }
  const status = run.nodes[node.id] ?? "idle";
  const note = run.notes[node.id];
  const optional = node.params.filter((p) => !node.fields.some((f) => f.key === p));
  return (
    <aside aria-label="Inspector" className={container}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-app-fg">{node.type}</p>
        <button
          type="button"
          onClick={() => act({ type: "remove", id: node.id })}
          disabled={!node.added}
          aria-label={node.added ? `Delete ${nodeTitle(node)}` : "Built-in steps cannot be deleted in this demo"}
          title={node.added ? "Delete step" : "Built-in step"}
          className="rounded p-1 text-app-muted transition-colors hover:text-app-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 disabled:opacity-40 disabled:hover:text-app-muted"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      {status !== "idle" && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {status === "running" && (
            <StatusPill tone="info" live>
              Running
            </StatusPill>
          )}
          {status === "ok" && <StatusPill tone="success">Done</StatusPill>}
          {status === "fail" && <StatusPill tone="danger">Failed</StatusPill>}
          {note && <span className="font-mono text-[11px] text-app-soft">{note}</span>}
        </div>
      )}
      <label htmlFor={nameId} className="mt-3 block text-[11px] text-app-soft">
        Name
      </label>
      <input
        id={nameId}
        value={node.name}
        placeholder={node.type}
        onChange={(e) => act({ type: "rename", id: node.id, name: e.target.value })}
        className="mt-1 w-full rounded-md border border-app-line/10 bg-app-bg px-2 py-1 text-[12px] text-app-fg placeholder:text-app-muted/70 focus-visible:border-app-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/40"
      />
      {node.kind === "start" ? (
        <p className="mt-3 leading-relaxed text-app-muted">Every run enters the loop here. Connect it to the first step.</p>
      ) : (
        <>
          {(optional.length > 0 || node.fields.length > 0) && (
            <p className="mt-3 text-[11px] font-semibold text-app-fg">params</p>
          )}
          {optional.length > 0 && (
            <ChipRow node={node} keys={optional} act={act} />
          )}
          {node.fields.map((f) => (
            <div key={f.key} className="mt-2">
              <p className="text-[11px] text-app-soft">{f.key}</p>
              <div
                className={cn(
                  "mt-1 rounded-md border border-app-line/10 bg-app-bg px-2 py-1 font-mono text-[11px] text-app-fg",
                  f.multiline ? "max-h-[92px] overflow-y-auto whitespace-pre-wrap leading-relaxed" : "truncate",
                )}
              >
                {f.value}
              </div>
            </div>
          ))}
          {node.retry && (
            <>
              <p className="mt-3 text-[11px] font-semibold text-app-fg">retry</p>
              <ChipRow node={node} keys={RETRY_KEYS} act={act} />
            </>
          )}
        </>
      )}
    </aside>
  );
}

function ChipRow({ node, keys, act }: { node: LoopNode; keys: string[]; act: (a: Action) => void }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {keys.map((k) => {
        const on = node.enabled.includes(k);
        return (
          <button
            key={k}
            type="button"
            aria-pressed={on}
            onClick={() => act({ type: "toggleParam", id: node.id, key: k })}
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
              on
                ? "border-app-primary/40 bg-app-primary/10 text-app-fg"
                : "border-app-line/10 text-app-soft hover:border-app-primary/40 hover:text-app-fg",
            )}
          >
            {on ? <X className="h-2.5 w-2.5 text-app-muted" aria-hidden="true" /> : <Plus className="h-2.5 w-2.5" aria-hidden="true" />}
            {k}
            {on && <span className="font-mono text-app-primary">{PARAM_DEFAULTS[k] ?? ""}</span>}
          </button>
        );
      })}
    </div>
  );
}
