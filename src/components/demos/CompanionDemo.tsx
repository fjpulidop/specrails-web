import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BatteryFull,
  Check,
  CheckCheck,
  ChevronRight,
  CircleAlert,
  CircleDashed,
  CircleDot,
  CircleDotDashed,
  CircleHelp,
  CirclePlay,
  CircleStop,
  ClipboardCheck,
  Copy,
  FlaskConical,
  FolderOpen,
  GitPullRequestDraft,
  Inbox,
  Keyboard,
  Link2Off,
  LoaderCircle,
  LogOut,
  MessageSquare,
  Moon,
  Network,
  PanelRightOpen,
  Plus,
  QrCode,
  Reply,
  RotateCcw,
  RotateCw,
  Send,
  Settings,
  Signal,
  Square,
  SquareKanban,
  Sun,
  TrendingUp,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { useInterval, useScriptedDemo, type DemoStep } from "@/hooks/useScriptedDemo";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { cn } from "@/lib/utils";

/*
 * Interactive replica of Specrails Companion (specrails-companion, Flutter).
 * Screens, labels and palette follow the real app: Welcome → Pair with
 * Specrails Desktop, Home (Projects · Inbox), the project shell (Missions ·
 * Board · Analytics), the mission conversation with its options, follow-up
 * composer (Queue next turn / Steer current work), delivery card and the
 * Inbox's Answer / Create draft PR actions. App text stays in English, like
 * the app's default catalog.
 */

// ─── Demo data ──────────────────────────────────────────────────────────────

const LEAD_MISSION = "m-checkout";
const QUESTION_OPTIONS = ["Cards only", "Cards and Apple Pay", "Cards, Apple Pay and PayPal"];
const STEER_TEXT = "Keep Apple Pay behind a feature flag.";
const QUESTION_SHORT = "Which payment methods should the first release support?";
const QUESTION =
  "The checkout API changes are mapped. Before I wire the payment step: which payment methods should the first release support?";
const BUILD_STEPS = [
  "Updating payment intents in Checkout API",
  "Adding the Apple Pay button to Storefront",
  "Running checkout integration tests",
];
const SUMMARY = "Both repositories are ready for review. Checkout integration tests pass on web and API.";
const TOOLS = ["Read", "Grep", "Edit", "Bash"];
const PROJECT = "acme-storefront";
const SPEC_REF = "#16";

type Phase = "working" | "question" | "resuming" | "building" | "review" | "stopped";
type Receipt = "sent" | "received" | "read";
type FollowUp = "queue" | "steer";
type Screen = "welcome" | "pair-scan" | "pair-answer" | "pair-connecting" | "home" | "settings" | "project";
type HomeTab = "projects" | "inbox";
type ProjectTab = "missions" | "board" | "analytics";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "delivery";
  text: string;
  options?: string[];
  receipt?: Receipt;
}

interface PendingInput {
  id: string;
  text: string;
  mode: FollowUp;
}

interface Mission {
  id: string;
  title: string;
  provider: "claude" | "codex";
  model: string;
  repos: string[];
  messages: ChatMessage[];
  pending: PendingInput[];
  /** Agent replies still being "written" (shown as the live bubble). */
  replies: string[];
  draft: string;
}

export interface DemoState {
  screen: Screen;
  nav: "forward" | "back";
  homeTab: HomeTab;
  projectTab: ProjectTab;
  settingsFrom: "home" | "project";
  selected: string | null;
  lastSelected: string | null;
  missions: Mission[];
  phase: Phase;
  step: number;
  answer: string;
  mode: FollowUp;
  banner: "question" | "review" | null;
  flash: "question" | "review" | null;
  sheet: "answer" | null;
  sheetDraft: string;
  dialog: "create-pr" | "unpair" | null;
  toast: { id: number; text: string } | null;
  prCreated: boolean;
  retried: boolean;
  railFrontend: boolean;
  light: boolean;
  demo: boolean;
  seq: number;
}

export type DemoAction =
  | { type: "ask" }
  | { type: "tapBanner" }
  | { type: "dismissBanner" }
  | { type: "openMission"; id: string }
  | { type: "closeMission" }
  | { type: "forwardMission" }
  | { type: "newMission" }
  | { type: "setDraft"; text: string }
  | { type: "choose"; text: string }
  | { type: "setMode"; mode: FollowUp }
  | { type: "send" }
  | { type: "resume" }
  | { type: "advance" }
  | { type: "deliverPending"; id: string }
  | { type: "steerNow"; id: string }
  | { type: "editPending"; id: string }
  | { type: "removePending"; id: string }
  | { type: "reply"; missionId: string }
  | { type: "receipt"; missionId: string; messageId: string }
  | { type: "stop" }
  | { type: "copy" }
  | { type: "setProjectTab"; tab: ProjectTab }
  | { type: "setHomeTab"; tab: HomeTab }
  | { type: "openProject" }
  | { type: "leaveProject" }
  | { type: "openSettings" }
  | { type: "back" }
  | { type: "askUnpair" }
  | { type: "confirmUnpair" }
  | { type: "closeDialog" }
  | { type: "connect" }
  | { type: "scan" }
  | { type: "paired" }
  | { type: "connected" }
  | { type: "startDemo" }
  | { type: "openAnswerSheet" }
  | { type: "closeSheet" }
  | { type: "setSheetDraft"; text: string }
  | { type: "sendAnswer" }
  | { type: "askCreatePr" }
  | { type: "confirmCreatePr" }
  | { type: "retry" }
  | { type: "toggleRail" }
  | { type: "setLight"; light: boolean }
  | { type: "clearFlash" }
  | { type: "clearToast"; id: number };

const INITIAL_MISSIONS: Mission[] = [
  {
    id: LEAD_MISSION,
    title: "Checkout across web and API",
    provider: "claude",
    model: "Sonnet",
    repos: ["Storefront", "Checkout API"],
    messages: [
      { id: "l1", role: "user", text: "Implement #16 across Storefront and Checkout API.", receipt: "read" },
      {
        id: "l2",
        role: "assistant",
        text: "The shared spec covers both repositories. I'm reading the checkout flow before touching the payment step.",
      },
    ],
    pending: [],
    replies: [],
    draft: "",
  },
  {
    id: "m-dark",
    title: "Add dark mode toggle to settings",
    provider: "claude",
    model: "Opus",
    repos: ["Storefront"],
    messages: [
      { id: "d1", role: "user", text: "Can we ship #12 this week?", receipt: "read" },
      {
        id: "d2",
        role: "assistant",
        text: "Yes. #12 is small: a settings toggle persisted per user that follows the system theme by default. I can put it on Rail Frontend whenever you're ready.",
      },
    ],
    pending: [],
    replies: [],
    draft: "",
  },
  {
    id: "m-rate",
    title: "Rate-limit the password reset endpoint",
    provider: "codex",
    model: "Default model",
    repos: ["Checkout API"],
    messages: [
      { id: "r1", role: "user", text: "What's left on #14?", receipt: "read" },
      {
        id: "r2",
        role: "assistant",
        text: "Only the integration tests for the `429` response. The sliding-window limiter is already in place.",
      },
    ],
    pending: [],
    replies: [],
    draft: "",
  },
];

const INITIAL_STATE: DemoState = {
  screen: "project",
  nav: "forward",
  homeTab: "projects",
  projectTab: "missions",
  settingsFrom: "home",
  selected: null,
  lastSelected: null,
  missions: INITIAL_MISSIONS,
  phase: "working",
  step: 0,
  answer: "",
  mode: "queue",
  banner: null,
  flash: null,
  sheet: null,
  sheetDraft: "",
  dialog: null,
  toast: null,
  prCreated: false,
  retried: false,
  railFrontend: false,
  light: false,
  demo: false,
  seq: 1,
};

/**
 * The guided tour. Phase changes (the agent asking, the build progressing,
 * replies arriving) come from timers inside the demo; the script only plays
 * the person's taps.
 */
const COMPANION_SCRIPT: DemoStep<DemoAction>[] = [
  { at: 5200, action: { type: "tapBanner" } },
  { at: 6900, action: { type: "choose", text: QUESTION_OPTIONS[1] } },
  { at: 8000, action: { type: "send" } },
  { at: 11200, action: { type: "setMode", mode: "steer" } },
  { at: 11800, action: { type: "setDraft", text: "Keep Apple Pay" } },
  { at: 12200, action: { type: "setDraft", text: "Keep Apple Pay behind a" } },
  { at: 12600, action: { type: "setDraft", text: STEER_TEXT } },
  { at: 13300, action: { type: "send" } },
  { at: 20400, action: { type: "tapBanner" } },
  { at: 22000, action: { type: "askCreatePr" } },
  { at: 23400, action: { type: "confirmCreatePr" } },
  { at: 25800, action: { type: "setHomeTab", tab: "projects" } },
  { at: 27000, action: { type: "openProject" } },
];

// ─── State machine ──────────────────────────────────────────────────────────

function isRunning(phase: Phase): boolean {
  return phase === "working" || phase === "resuming" || phase === "building";
}

function viewingLead(s: DemoState): boolean {
  return s.screen === "project" && s.projectTab === "missions" && s.selected === LEAD_MISSION;
}

function updateMission(s: DemoState, id: string, fn: (m: Mission) => Mission): DemoState {
  return { ...s, missions: s.missions.map((m) => (m.id === id ? fn(m) : m)) };
}

function findMission(s: DemoState, id: string | null): Mission | undefined {
  return id === null ? undefined : s.missions.find((m) => m.id === id);
}

function replyFor(text: string, lead: boolean): string {
  if (/flag/i.test(text)) {
    return "Done. The Apple Pay button now renders only when `checkout.applePay` is on. The flag defaults to off in production and on in staging.";
  }
  if (lead) return "Understood. I'll fold that into the current step and mention it in the delivery notes.";
  return "Got it. I'll look into it here and come back with a short plan before touching any code.";
}

function withToast(s: DemoState, text: string): DemoState {
  return { ...s, toast: { id: s.seq, text }, seq: s.seq + 1 };
}

function answerQuestion(s: DemoState, raw: string): DemoState {
  const text = raw.trim();
  if (s.phase !== "question" || !text) return s;
  const id = `u${s.seq}`;
  const next = updateMission(s, LEAD_MISSION, (m) => ({
    ...m,
    draft: "",
    messages: [...m.messages, { id, role: "user", text, receipt: "sent" }],
  }));
  return {
    ...next,
    seq: s.seq + 1,
    phase: "resuming",
    answer: text,
    banner: s.banner === "question" ? null : s.banner,
    flash: null,
  };
}

function finishBuild(s: DemoState): DemoState {
  let seq = s.seq;
  const next = updateMission(s, LEAD_MISSION, (m) => {
    const delivered: ChatMessage[] = m.pending.map((p): ChatMessage => ({
      id: `u${seq++}`,
      role: "user",
      text: p.text,
      receipt: "sent",
    }));
    return {
      ...m,
      pending: [],
      messages: [...m.messages, { id: `a${seq++}`, role: "assistant", text: SUMMARY }, ...delivered],
      replies: [...m.replies, ...m.pending.map((p) => replyFor(p.text, true))],
    };
  });
  const onInbox = s.screen === "home" && s.homeTab === "inbox";
  return { ...next, seq, phase: "review", step: BUILD_STEPS.length, banner: onInbox ? s.banner : "review" };
}

function companionReducer(s: DemoState, a: DemoAction): DemoState {
  switch (a.type) {
    case "ask": {
      if (s.phase !== "working") return s;
      const next = updateMission(s, LEAD_MISSION, (m) => ({
        ...m,
        messages: [...m.messages, { id: "question", role: "assistant", text: QUESTION, options: QUESTION_OPTIONS }],
      }));
      return { ...next, phase: "question", banner: viewingLead(s) ? s.banner : "question" };
    }
    case "tapBanner": {
      if (s.banner === "question") {
        return {
          ...s,
          banner: null,
          screen: "project",
          projectTab: "missions",
          selected: LEAD_MISSION,
          sheet: null,
          dialog: null,
          nav: "forward",
        };
      }
      if (s.banner === "review") {
        return { ...s, banner: null, screen: "home", homeTab: "inbox", flash: "review", sheet: null, dialog: null, nav: "forward" };
      }
      return s;
    }
    case "dismissBanner":
      return { ...s, banner: null };
    case "openMission": {
      const banner = a.id === LEAD_MISSION && s.banner === "question" ? null : s.banner;
      return { ...s, selected: a.id, lastSelected: null, banner, nav: "forward" };
    }
    case "closeMission":
      return s.selected ? { ...s, lastSelected: s.selected, selected: null, nav: "back" } : s;
    case "forwardMission":
      return s.lastSelected ? { ...s, selected: s.lastSelected, lastSelected: null, nav: "forward" } : s;
    case "newMission": {
      const id = `m-new-${s.seq}`;
      const mission: Mission = {
        id,
        title: "New mission",
        provider: "claude",
        model: "Sonnet",
        repos: [],
        messages: [],
        pending: [],
        replies: [],
        draft: "",
      };
      return { ...s, missions: [mission, ...s.missions].slice(0, 6), selected: id, seq: s.seq + 1, nav: "forward" };
    }
    case "setDraft":
      return s.selected ? updateMission(s, s.selected, (m) => ({ ...m, draft: a.text })) : s;
    case "choose":
      return s.selected
        ? updateMission(s, s.selected, (m) => ({
            ...m,
            draft: m.draft.trim() ? `${m.draft}\n${a.text}` : a.text,
          }))
        : s;
    case "setMode":
      return { ...s, mode: a.mode };
    case "send": {
      const mission = findMission(s, s.selected);
      if (!mission) return s;
      const text = mission.draft.trim();
      if (!text) return s;
      const lead = mission.id === LEAD_MISSION;
      if (lead && s.phase === "question") return answerQuestion(s, text);
      if (lead && isRunning(s.phase)) {
        const next = updateMission(s, mission.id, (m) => ({
          ...m,
          draft: "",
          pending: [...m.pending, { id: `p${s.seq}`, text, mode: s.mode }],
        }));
        return { ...next, seq: s.seq + 1 };
      }
      const next = updateMission(s, mission.id, (m) => ({
        ...m,
        draft: "",
        messages: [...m.messages, { id: `u${s.seq}`, role: "user", text, receipt: "sent" }],
        replies: [...m.replies, replyFor(text, lead)],
      }));
      return { ...next, seq: s.seq + 1 };
    }
    case "resume": {
      if (s.phase !== "resuming") return s;
      const next = updateMission(s, LEAD_MISSION, (m) => ({
        ...m,
        messages: [
          ...m.messages,
          {
            id: `a${s.seq}`,
            role: "assistant",
            text: `Thanks, going with “${s.answer}”. Implementing across Storefront and Checkout API on Rail 1.`,
          },
          ...(m.messages.some((x) => x.role === "delivery") ? [] : [{ id: "delivery", role: "delivery" as const, text: "" }]),
        ],
      }));
      return { ...next, seq: s.seq + 1, phase: "building", step: 0 };
    }
    case "advance":
      if (s.phase !== "building") return s;
      return s.step + 1 >= BUILD_STEPS.length ? finishBuild(s) : { ...s, step: s.step + 1 };
    case "deliverPending": {
      const lead = findMission(s, LEAD_MISSION);
      const item = lead?.pending.find((p) => p.id === a.id);
      if (!lead || !item || !isRunning(s.phase)) return s;
      const next = updateMission(s, LEAD_MISSION, (m) => ({
        ...m,
        pending: m.pending.filter((p) => p.id !== a.id),
        messages: [...m.messages, { id: `u${s.seq}`, role: "user", text: item.text, receipt: "sent" }],
        replies: [...m.replies, replyFor(item.text, true)],
      }));
      return { ...next, seq: s.seq + 1 };
    }
    case "steerNow":
      return updateMission(s, LEAD_MISSION, (m) => ({
        ...m,
        pending: m.pending.map((p): PendingInput => (p.id === a.id ? { ...p, mode: "steer" } : p)),
      }));
    case "editPending": {
      const item = findMission(s, LEAD_MISSION)?.pending.find((p) => p.id === a.id);
      if (!item) return s;
      return updateMission(s, LEAD_MISSION, (m) => ({
        ...m,
        draft: m.draft.trim() ? `${m.draft}\n${item.text}` : item.text,
        pending: m.pending.filter((p) => p.id !== a.id),
      }));
    }
    case "removePending":
      return updateMission(s, LEAD_MISSION, (m) => ({ ...m, pending: m.pending.filter((p) => p.id !== a.id) }));
    case "reply": {
      const mission = findMission(s, a.missionId);
      const text = mission?.replies[0];
      if (!mission || text === undefined) return s;
      const next = updateMission(s, a.missionId, (m) => ({
        ...m,
        replies: m.replies.slice(1),
        messages: [...m.messages, { id: `a${s.seq}`, role: "assistant", text }],
      }));
      return { ...next, seq: s.seq + 1 };
    }
    case "receipt":
      return updateMission(s, a.missionId, (m) => ({
        ...m,
        messages: m.messages.map((x): ChatMessage =>
          x.id === a.messageId && x.receipt
            ? { ...x, receipt: x.receipt === "sent" ? "received" : "read" }
            : x,
        ),
      }));
    case "stop": {
      if (!isRunning(s.phase)) return s;
      const next = updateMission(s, LEAD_MISSION, (m) => ({ ...m, pending: [] }));
      return { ...next, phase: "stopped" };
    }
    case "copy":
      return withToast(s, "Copied");
    case "setProjectTab":
      return { ...s, projectTab: a.tab, nav: "forward" };
    case "setHomeTab":
      return { ...s, homeTab: a.tab, nav: "forward" };
    case "openProject":
      return { ...s, screen: "project", projectTab: "missions", nav: "forward" };
    case "leaveProject":
      return { ...s, screen: "home", homeTab: "projects", nav: "back" };
    case "openSettings":
      return {
        ...s,
        screen: "settings",
        settingsFrom: s.screen === "project" ? "project" : "home",
        nav: "forward",
      };
    case "back":
      switch (s.screen) {
        case "settings":
          return { ...s, screen: s.settingsFrom, nav: "back" };
        case "pair-scan":
          return { ...s, screen: "welcome", nav: "back" };
        case "pair-answer":
        case "pair-connecting":
          return { ...s, screen: "pair-scan", nav: "back" };
        default:
          return s;
      }
    case "askUnpair":
      return { ...s, dialog: "unpair" };
    case "confirmUnpair":
      return { ...s, dialog: null, screen: "welcome", banner: null, demo: false, nav: "back" };
    case "closeDialog":
      return { ...s, dialog: null };
    case "connect":
      return { ...s, screen: "pair-scan", nav: "forward" };
    case "scan":
      return s.screen === "pair-scan" ? { ...s, screen: "pair-answer", nav: "forward" } : s;
    case "paired":
      return s.screen === "pair-answer" ? { ...s, screen: "pair-connecting" } : s;
    case "connected":
      return s.screen === "pair-connecting"
        ? { ...s, screen: "home", homeTab: "projects", demo: false, nav: "forward" }
        : s;
    case "startDemo":
      return { ...s, screen: "home", homeTab: "projects", demo: true, nav: "forward" };
    case "openAnswerSheet":
      return s.phase === "question" ? { ...s, sheet: "answer", sheetDraft: "" } : s;
    case "closeSheet":
      return { ...s, sheet: null };
    case "setSheetDraft":
      return { ...s, sheetDraft: a.text };
    case "sendAnswer": {
      if (!s.sheetDraft.trim()) return s;
      const next = answerQuestion(s, s.sheetDraft);
      return next === s ? s : withToast({ ...next, sheet: null, sheetDraft: "" }, "Answer sent");
    }
    case "askCreatePr":
      return s.phase === "review" && !s.prCreated ? { ...s, dialog: "create-pr" } : s;
    case "confirmCreatePr":
      return s.dialog === "create-pr" ? withToast({ ...s, dialog: null, prCreated: true }, "Draft PR created") : s;
    case "retry":
      return s.retried ? s : withToast({ ...s, retried: true }, "Retry started");
    case "toggleRail":
      return { ...s, railFrontend: !s.railFrontend };
    case "setLight":
      return { ...s, light: a.light };
    case "clearFlash":
      return { ...s, flash: null };
    case "clearToast":
      return s.toast?.id === a.id ? { ...s, toast: null } : s;
    default:
      return s;
  }
}

// ─── Small Material-style primitives ────────────────────────────────────────

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-companion-primary focus-visible:ring-offset-2 focus-visible:ring-offset-companion-bg";
const TAP = "transition duration-150 ease-out motion-safe:active:scale-[0.96]";

type Act = (action: DemoAction) => void;

function IconButton({
  label,
  onClick,
  children,
  className,
  disabled,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-companion-fg hover:bg-companion-fg/10 disabled:pointer-events-none disabled:opacity-40",
        FOCUS,
        TAP,
        className,
      )}
    >
      {children}
    </button>
  );
}

function FilledButton({
  children,
  onClick,
  disabled,
  className,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-companion-primary px-5 text-sm font-medium text-companion-on-primary hover:bg-companion-primary/90 disabled:bg-companion-fg/10 disabled:text-companion-fg/40",
        FOCUS,
        TAP,
        className,
      )}
    >
      {children}
    </button>
  );
}

function TextButton({ children, onClick, className }: { children: ReactNode; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium text-companion-primary hover:bg-companion-primary/10",
        FOCUS,
        TAP,
        className,
      )}
    >
      {children}
    </button>
  );
}

function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("px-4 pb-2 pt-5 text-xs font-medium uppercase tracking-[0.14em] text-companion-muted", className)}>
      {children}
    </p>
  );
}

function LinkPill({ demo }: { demo: boolean }) {
  return demo ? (
    <span className="mr-1 inline-flex items-center gap-1 text-xs text-companion-warning">
      <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
      Demo
    </span>
  ) : (
    <span className="mr-1 inline-flex items-center gap-1.5 text-xs text-companion-success">
      <span className="h-2 w-2 rounded-full bg-companion-success" aria-hidden="true" />
      Live
    </span>
  );
}

function ThemeToggle({ light, act }: { light: boolean; act: Act }) {
  return (
    <IconButton
      label={light ? "Switch to dark appearance" : "Switch to light appearance"}
      onClick={() => act({ type: "setLight", light: !light })}
    >
      {light ? <Moon className="h-5 w-5" aria-hidden="true" /> : <Sun className="h-5 w-5" aria-hidden="true" />}
    </IconButton>
  );
}

function AppBar({
  title,
  onBack,
  backLabel = "Back",
  actions,
}: {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 bg-companion-bg px-1">
      {onBack ? (
        <IconButton label={backLabel} onClick={onBack}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      ) : (
        <span className="w-3" aria-hidden="true" />
      )}
      <h3 className="min-w-0 flex-1 truncate px-1 text-lg font-normal tracking-tight">{title}</h3>
      {actions}
    </header>
  );
}

interface NavItem {
  key: string;
  label: string;
  icon: LucideIcon;
  selected: boolean;
  badge?: number;
  onSelect: () => void;
}

function NavBar({ label, items }: { label: string; items: NavItem[] }) {
  return (
    <nav aria-label={label} className="grid h-[4.5rem] shrink-0 auto-cols-fr grid-flow-col bg-companion-surface">
      {items.map(({ key, label: itemLabel, icon: Icon, selected, badge, onSelect }) => (
        <button
          key={key}
          type="button"
          onClick={onSelect}
          aria-current={selected ? "page" : undefined}
          className={cn("flex flex-col items-center justify-center gap-1 rounded-2xl", FOCUS)}
        >
          <span
            className={cn(
              "relative flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-300",
              selected ? "bg-companion-primary/15 text-companion-fg" : "text-companion-muted",
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {badge ? (
              <span className="absolute right-3 top-0 min-w-4 rounded-full bg-companion-danger px-1 text-center text-[10px] font-semibold leading-4 text-companion-on-primary">
                {badge}
                <span className="sr-only"> waiting</span>
              </span>
            ) : null}
          </span>
          <span className={cn("text-xs font-medium", selected ? "text-companion-fg" : "text-companion-muted")}>
            {itemLabel}
          </span>
        </button>
      ))}
    </nav>
  );
}

/** Text with `inline code` spans, as the app's markdown renders them. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/);
  return (
    <p className="whitespace-pre-line text-sm leading-relaxed">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="font-mono text-[0.8rem] text-companion-primary">
            {part}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}

function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={cn("motion-safe:animate-spin", className)} aria-hidden="true" />;
}

function SplashMark() {
  return (
    <div className="flex w-28 flex-col gap-3" aria-hidden="true">
      <span className="h-1 rounded-full bg-companion-muted/40" />
      <span className="h-3.5 rounded-full bg-gradient-brand shadow-glow-brand" />
      <span className="h-1 rounded-full bg-companion-muted/40" />
    </div>
  );
}

// ─── Screens ────────────────────────────────────────────────────────────────

function WelcomeScreen({ state, act }: { state: DemoState; act: Act }) {
  const choices = [
    {
      key: "connect",
      icon: QrCode,
      title: "Connect to Desktop",
      subtitle: "Scan the QR shown by Specrails Desktop",
      tone: "primary" as const,
      onClick: () => act({ type: "connect" }),
    },
    {
      key: "demo",
      icon: CirclePlay,
      title: "Demo",
      subtitle: "Explore the app with sample data — no desktop needed",
      tone: "secondary" as const,
      onClick: () => act({ type: "startDemo" }),
    },
  ];
  return (
    <div className="relative flex h-full flex-col overflow-hidden px-5 pb-4">
      <span className="pointer-events-none absolute -top-10 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-companion-primary/10 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-companion-secondary/10 blur-3xl" aria-hidden="true" />
      <div className="relative flex justify-end pt-1">
        <ThemeToggle light={state.light} act={act} />
      </div>
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <SplashMark />
        <p className="mt-6 text-3xl font-extrabold tracking-tight">Specrails</p>
        <p className="mt-2 text-sm leading-relaxed text-companion-muted">
          Your missions, within reach.
          <br />
          Works with your Desktop · no Companion account.
        </p>
      </div>
      <div className="relative space-y-3.5">
        {choices.map(({ key, icon: Icon, title, subtitle, tone, onClick }) => (
          <button
            key={key}
            type="button"
            onClick={onClick}
            className={cn(
              "flex w-full items-center gap-4 rounded-[1.25rem] border bg-companion-surface/70 p-4 text-left hover:bg-companion-surface",
              tone === "primary" ? "border-companion-primary/40" : "border-companion-secondary/40",
              FOCUS,
              TAP,
            )}
          >
            <span
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                tone === "primary" ? "bg-companion-primary/15 text-companion-primary" : "bg-companion-secondary/15 text-companion-secondary",
              )}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold">{title}</span>
              <span className="mt-0.5 block text-xs leading-snug text-companion-muted">{subtitle}</span>
            </span>
            <ChevronRight
              className={cn("h-5 w-5 shrink-0", tone === "primary" ? "text-companion-primary" : "text-companion-secondary")}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
      <p className="relative mt-6 text-center text-xs text-companion-muted">Privacy Policy</p>
    </div>
  );
}

const QR_SIZE = 21;
const QR_CELLS: boolean[] = Array.from({ length: QR_SIZE * QR_SIZE }, (_, i) => {
  const x = i % QR_SIZE;
  const y = Math.floor(i / QR_SIZE);
  for (const [fx, fy] of [
    [0, 0],
    [14, 0],
    [0, 14],
  ] as const) {
    const dx = x - fx;
    const dy = y - fy;
    if (dx >= -1 && dy >= -1 && dx <= 7 && dy <= 7) {
      if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return false;
      const edge = dx === 0 || dy === 0 || dx === 6 || dy === 6;
      const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      return edge || core;
    }
  }
  return (x * 7 + y * 13 + x * y * 3) % 5 < 2;
});

function PairingScreen({ state, act }: { state: DemoState; act: Act }) {
  if (state.screen === "pair-scan") {
    return (
      <div className="flex h-full flex-col">
        <AppBar title="Pair with Specrails Desktop" onBack={() => act({ type: "back" })} />
        <button
          type="button"
          onClick={() => act({ type: "scan" })}
          aria-label="Scan the QR shown by Specrails Desktop"
          className={cn("relative mx-4 flex-1 overflow-hidden rounded-3xl bg-companion-island", FOCUS)}
        >
          <span className="absolute inset-0 bg-gradient-to-b from-companion-primary/5 to-companion-secondary/10" aria-hidden="true" />
          <span className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
            <span className="absolute left-0 top-0 h-7 w-7 rounded-tl-xl border-l-[3px] border-t-[3px] border-companion-primary" />
            <span className="absolute right-0 top-0 h-7 w-7 rounded-tr-xl border-r-[3px] border-t-[3px] border-companion-primary" />
            <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-xl border-b-[3px] border-l-[3px] border-companion-primary" />
            <span className="absolute bottom-0 right-0 h-7 w-7 rounded-br-xl border-b-[3px] border-r-[3px] border-companion-primary" />
            <span className="absolute inset-x-3 top-1/2 h-0.5 rounded-full bg-companion-primary/80 shadow-glow-brand motion-safe:animate-companion-scan" />
          </span>
          <span className="absolute inset-x-0 bottom-5 flex justify-center" aria-hidden="true">
            <span className="rounded-full bg-companion-fg/10 px-3 py-1.5 text-xs text-companion-fg backdrop-blur">
              Tap to scan
            </span>
          </span>
        </button>
        <div className="px-5 pb-4 pt-4 text-center">
          <p className="text-[13px] leading-snug text-companion-muted">
            On Specrails Desktop: Settings → Mobile companion → Pair device, then scan the QR it shows.
          </p>
          <TextButton onClick={() => act({ type: "scan" })} className="mt-2">
            <Keyboard className="h-4 w-4" aria-hidden="true" />
            Enter code manually
          </TextButton>
        </div>
      </div>
    );
  }
  if (state.screen === "pair-answer") {
    return (
      <div className="flex h-full flex-col">
        <AppBar title="Pair with Specrails Desktop" onBack={() => act({ type: "back" })} />
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-lg font-semibold">Show this QR to Specrails Desktop</p>
          <p className="mt-2 text-[13px] text-companion-muted">
            On the desktop, point its camera at this code to finish pairing.
          </p>
          <div className="mt-6 rounded-xl bg-white p-3" aria-label="Pairing QR code" role="img">
            <div className="grid h-40 w-40 grid-cols-[repeat(21,minmax(0,1fr))]">
              {QR_CELLS.map((on, i) => (
                <span key={i} className={on ? "bg-companion-island" : undefined} />
              ))}
            </div>
          </div>
          <p className="mt-6 flex items-center gap-2.5 text-sm text-companion-muted">
            <Spinner className="h-3.5 w-3.5 text-companion-primary" />
            Waiting for the desktop to scan…
          </p>
          <TextButton onClick={() => act({ type: "back" })} className="mt-3">
            Cancel
          </TextButton>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <AppBar title="Pair with Specrails Desktop" />
      <div className="flex flex-1 flex-col items-center justify-center gap-4" role="status">
        <Spinner className="h-8 w-8 text-companion-primary" />
        <p className="text-sm text-companion-muted">Connecting to Specrails Desktop…</p>
      </div>
    </div>
  );
}

function SettingsScreen({ state, act }: { state: DemoState; act: Act }) {
  const rows: [string, string][] = state.demo
    ? [
        ["Name", "Specrails Demo"],
        ["Instance", "—"],
        ["Device id", "—"],
      ]
    : [
        ["Name", "Specrails Desktop"],
        ["Instance", "7f3a9c21…e04b8d17"],
        ["Device id", "c2b91e4f…5a0d7731"],
      ];
  const appearance: { key: string; label: string; light: boolean; icon: LucideIcon }[] = [
    { key: "light", label: "Light", light: true, icon: Sun },
    { key: "dark", label: "Dark", light: false, icon: Moon },
  ];
  return (
    <div className="flex h-full flex-col">
      <AppBar title="Settings" onBack={() => act({ type: "back" })} />
      <div className="flex-1 overflow-y-auto pb-6">
        <SectionLabel>Appearance</SectionLabel>
        <div className="mx-4 grid grid-cols-2 overflow-hidden rounded-full border border-companion-border" role="group" aria-label="Appearance">
          {appearance.map(({ key, label, light, icon: Icon }) => {
            const selected = state.light === light;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                onClick={() => act({ type: "setLight", light })}
                className={cn(
                  "flex h-10 items-center justify-center gap-2 text-sm font-medium",
                  selected ? "bg-companion-secondary/20 text-companion-fg" : "text-companion-muted hover:bg-companion-fg/5",
                  FOCUS,
                )}
              >
                {selected ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}
                {label}
              </button>
            );
          })}
        </div>
        <SectionLabel>Specrails Desktop</SectionLabel>
        <dl className="px-4">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-3 py-2.5 text-sm">
              <dt className="w-24 shrink-0 text-companion-muted">{k}</dt>
              <dd className="min-w-0 truncate font-mono text-[13px]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 px-4">
          {state.demo ? (
            <button
              type="button"
              onClick={() => act({ type: "confirmUnpair" })}
              className={cn(
                "flex h-10 w-full items-center justify-center gap-2 rounded-full border border-companion-warning text-sm font-medium text-companion-warning hover:bg-companion-warning/10",
                FOCUS,
                TAP,
              )}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Exit demo mode
            </button>
          ) : (
            <button
              type="button"
              onClick={() => act({ type: "askUnpair" })}
              className={cn(
                "flex h-10 w-full items-center justify-center gap-2 rounded-full border border-companion-danger text-sm font-medium text-companion-danger hover:bg-companion-danger/10",
                FOCUS,
                TAP,
              )}
            >
              <Link2Off className="h-4 w-4" aria-hidden="true" />
              Unpair this device
            </button>
          )}
        </div>
        <p className="mt-4 px-4 text-xs leading-relaxed text-companion-muted">
          iOS pauses local connections in the background. Keep the app open to get live updates and alerts.
        </p>
      </div>
    </div>
  );
}

interface InboxEntry {
  key: "question" | "review" | "failed";
  kind: string;
  tone: "primary" | "success" | "danger";
  icon: LucideIcon;
  age: string;
  title: string;
  headline: string;
  action: { label: string; icon: LucideIcon; onClick: () => void };
}

function inboxEntries(state: DemoState, act: Act): InboxEntry[] {
  const entries: InboxEntry[] = [];
  if (state.phase === "question") {
    entries.push({
      key: "question",
      kind: "Agent question",
      tone: "primary",
      icon: CircleHelp,
      age: "just now",
      title: `Checkout across web and API · ${SPEC_REF}`,
      headline: QUESTION_SHORT,
      action: { label: "Answer", icon: Reply, onClick: () => act({ type: "openAnswerSheet" }) },
    });
  }
  if (state.phase === "review" && !state.prCreated) {
    entries.push({
      key: "review",
      kind: "Review ready",
      tone: "success",
      icon: ClipboardCheck,
      age: "just now",
      title: `Checkout across web and API · ${SPEC_REF}`,
      headline: "Storefront and Checkout API are ready for review",
      action: { label: "Create draft PR", icon: GitPullRequestDraft, onClick: () => act({ type: "askCreatePr" }) },
    });
  }
  if (!state.retried) {
    entries.push({
      key: "failed",
      kind: "Run failed",
      tone: "danger",
      icon: CircleAlert,
      age: "2 h ago",
      title: "Nightly job to prune abandoned carts · #18",
      headline: "Tests failed",
      action: { label: "Retry", icon: RotateCw, onClick: () => act({ type: "retry" }) },
    });
  }
  return entries;
}

const TONE_TEXT = {
  primary: "text-companion-primary",
  success: "text-companion-success",
  danger: "text-companion-danger",
} as const;

function InboxBody({ state, act }: { state: DemoState; act: Act }) {
  const entries = inboxEntries(state, act);
  if (entries.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
        <CheckCheck className="h-12 w-12 text-companion-success" aria-hidden="true" />
        <p className="mt-3 text-lg font-semibold">Nothing needs you</p>
        <p className="mt-1.5 text-sm text-companion-muted">Runs and reviews that need a decision will show up here.</p>
      </div>
    );
  }
  return (
    <div className="h-full overflow-y-auto pb-6">
      <div className="flex items-center justify-between px-[1.125rem] pb-0.5 pt-3.5 text-xs font-bold tracking-wide text-companion-muted">
        <span>{PROJECT}</span>
        <span>{entries.length}</span>
      </div>
      <ul>
        {entries.map(({ key, kind, tone, icon: Icon, age, title, headline, action }) => {
          const ActionIcon = action.icon;
          const flashing = state.flash === key;
          return (
            <li
              key={key}
              className={cn(
                "mx-3 my-1.5 flex gap-2.5 rounded-2xl border px-3.5 py-3 transition-colors duration-300 motion-safe:animate-in motion-safe:fade-in-0",
                flashing ? "border-companion-primary bg-companion-primary/10" : "border-companion-border bg-companion-surface",
              )}
            >
              <Icon className={cn("mt-0.5 h-[1.125rem] w-[1.125rem] shrink-0", TONE_TEXT[tone])} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px]">
                  <span className={cn("font-bold", TONE_TEXT[tone])}>{kind}</span>
                  <span className="text-companion-muted"> · {age}</span>
                </p>
                <p className="mt-0.5 text-[15px] font-semibold leading-snug">{title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-companion-muted">{headline}</p>
                <FilledButton onClick={action.onClick} className="mt-2.5 h-8 px-3.5 text-[13px]">
                  <ActionIcon className="h-4 w-4" aria-hidden="true" />
                  {action.label}
                </FilledButton>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ProjectsBody({ state, act }: { state: DemoState; act: Act }) {
  const running = isRunning(state.phase) ? 1 : 0;
  return (
    <div className="h-full overflow-y-auto py-2">
      <button
        type="button"
        onClick={() => act({ type: "openProject" })}
        className={cn(
          "mx-3 my-1.5 flex w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl border border-companion-border bg-companion-surface p-4 text-left hover:bg-companion-surface-alt",
          FOCUS,
          TAP,
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold">{PROJECT}</span>
          <span className="mt-1.5 flex items-center gap-1.5 text-xs text-companion-muted">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                running ? "bg-companion-primary motion-safe:animate-pulse" : "bg-companion-muted",
              )}
              aria-hidden="true"
            />
            {running} running · 0 queued
          </span>
        </span>
        <ChevronRight className="h-5 w-5 text-companion-muted" aria-hidden="true" />
      </button>
    </div>
  );
}

function HomeScreen({ state, act }: { state: DemoState; act: Act }) {
  const count = inboxEntries(state, act).length;
  const inbox = state.homeTab === "inbox";
  return (
    <div className="flex h-full flex-col">
      <AppBar
        title={inbox ? "Inbox" : state.demo ? "Specrails Demo" : "Specrails Desktop"}
        actions={
          <>
            <LinkPill demo={state.demo} />
            <ThemeToggle light={state.light} act={act} />
            <IconButton label="Settings" onClick={() => act({ type: "openSettings" })}>
              <Settings className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          </>
        }
      />
      <div
        key={state.homeTab}
        className="min-h-0 flex-1 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
      >
        {inbox ? <InboxBody state={state} act={act} /> : <ProjectsBody state={state} act={act} />}
      </div>
      <NavBar
        label="Home"
        items={[
          {
            key: "projects",
            label: "Projects",
            icon: FolderOpen,
            selected: !inbox,
            onSelect: () => act({ type: "setHomeTab", tab: "projects" }),
          },
          {
            key: "inbox",
            label: "Inbox",
            icon: Inbox,
            selected: inbox,
            badge: count,
            onSelect: () => act({ type: "setHomeTab", tab: "inbox" }),
          },
        ]}
      />
    </div>
  );
}

// ─── Missions ───────────────────────────────────────────────────────────────

function missionBusy(state: DemoState, mission: Mission): boolean {
  return (mission.id === LEAD_MISSION && isRunning(state.phase)) || mission.replies.length > 0;
}

function MissionsList({ state, act }: { state: DemoState; act: Act }) {
  const forward = state.lastSelected ? state.missions.find((m) => m.id === state.lastSelected) : undefined;
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-3 pt-3">
        <div className="flex items-start justify-between">
          <p className="text-xs font-medium tracking-[0.15em] text-companion-primary">MISSIONS</p>
          {forward ? (
            <IconButton label="Forward" onClick={() => act({ type: "forwardMission" })} className="-mr-2 -mt-2">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          ) : null}
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight">What shall we work on?</p>
        <p className="mt-1.5 text-sm text-companion-muted">2 repositories · one shared backlog</p>
        <FilledButton onClick={() => act({ type: "newMission" })} className="mt-3.5">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New mission
        </FilledButton>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto pb-2">
        {state.missions.map((mission) => {
          const busy = missionBusy(state, mission);
          const Icon = busy ? CircleDotDashed : MessageSquare;
          return (
            <li key={mission.id}>
              <button
                type="button"
                onClick={() => act({ type: "openMission", id: mission.id })}
                className={cn(
                  "flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-companion-fg/5",
                  FOCUS,
                  TAP,
                )}
              >
                <Icon
                  className={cn(
                    "h-6 w-6 shrink-0",
                    busy ? "text-companion-primary motion-safe:animate-pulse" : "text-companion-muted",
                  )}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[15px] leading-snug">{mission.title}</span>
                  <span className="mt-0.5 block text-[13px] text-companion-muted">
                    {mission.provider} · {busy ? "Working" : "Conversation"}
                  </span>
                </span>
                <ChevronRight className="h-[1.125rem] w-[1.125rem] shrink-0 text-companion-muted" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function deliveryDecision(state: DemoState): { label: string; tone: "primary" | "danger"; icon: LucideIcon } {
  if (state.phase === "stopped") return { label: "Cancelled", tone: "danger", icon: CircleAlert };
  if (state.prCreated) return { label: "Draft PR", tone: "primary", icon: CircleDot };
  if (state.phase === "review") return { label: "Ready for review", tone: "primary", icon: CircleDot };
  return { label: "In progress", tone: "primary", icon: CircleDashed };
}

function DeliveryCard({ state }: { state: DemoState }) {
  const decision = deliveryDecision(state);
  const DecisionIcon = decision.icon;
  const building = state.phase === "building";
  const done = state.phase === "review";
  const repoLabel = (ready: boolean) =>
    state.phase === "stopped" ? "Cancelled" : state.prCreated ? "Draft PR" : ready ? "Ready for review" : "In progress";
  const tags = ["Rail 1", SPEC_REF, ...(state.prCreated ? ["PR #42"] : [])];
  const tone = decision.tone === "danger" ? "text-companion-danger" : "text-companion-primary";
  return (
    <article
      aria-label="Implementation"
      className={cn(
        "my-2.5 overflow-hidden rounded-[1.25rem] border bg-companion-surface motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500",
        decision.tone === "danger" ? "border-companion-danger/25" : "border-companion-primary/25",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2.5 bg-gradient-to-r p-4",
          decision.tone === "danger"
            ? "from-companion-danger/15 to-companion-danger/[0.03]"
            : "from-companion-primary/15 to-companion-primary/[0.03]",
        )}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-companion-surface">
          <Network className={cn("h-5 w-5", tone)} aria-hidden="true" />
        </span>
        <p className="text-[15px] font-bold">Implementation</p>
      </div>
      <div className="px-4 pb-4 pt-3.5">
        <p className={cn("flex items-center gap-2 text-sm font-bold", tone)}>
          <DecisionIcon
            className={cn("h-[1.125rem] w-[1.125rem]", building && "motion-safe:animate-spin motion-safe:[animation-duration:3s]")}
            aria-hidden="true"
          />
          {decision.label}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-companion-surface-alt px-2 py-1 text-xs text-companion-muted motion-safe:animate-in motion-safe:zoom-in-95"
            >
              {tag}
            </span>
          ))}
        </div>
        {building ? (
          <>
            <p className="pb-1.5 pt-3.5 text-xs font-bold text-companion-muted">Current step</p>
            <p key={state.step} className="text-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1">
              {BUILD_STEPS[Math.min(state.step, BUILD_STEPS.length - 1)]}
            </p>
            <div
              className="mt-3 h-1 overflow-hidden rounded-full bg-companion-surface-alt"
              role="progressbar"
              aria-label="Delivery progress"
              aria-valuemin={0}
              aria-valuemax={BUILD_STEPS.length}
              aria-valuenow={state.step + 1}
            >
              <div
                className={cn(
                  "h-full rounded-full bg-companion-primary transition-[width] duration-700 ease-out",
                  state.step === 0 ? "w-1/3" : state.step === 1 ? "w-2/3" : "w-full",
                )}
              />
            </div>
          </>
        ) : null}
        <ul className="mt-1">
          {[
            { name: "Storefront", ready: done },
            { name: "Checkout API", ready: done || (building && state.step >= 1) },
          ].map(({ name, ready }) => (
            <li key={name} className="flex items-start gap-2 pt-3 text-sm">
              <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-companion-muted" aria-hidden="true" />
              <span className="min-w-0 flex-1">{name}</span>
              <span className="text-xs text-companion-muted">{repoLabel(ready)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3.5 text-xs leading-relaxed text-companion-muted">
          Delivery state reported by Desktop. Review and integration remain on Desktop.
        </p>
      </div>
    </article>
  );
}

function MessageBubble({
  message,
  optionsEnabled,
  act,
}: {
  message: ChatMessage;
  optionsEnabled: boolean;
  act: Act;
}) {
  const user = message.role === "user";
  const copy = () => {
    try {
      void navigator.clipboard?.writeText(message.text).catch(() => undefined);
    } catch {
      // Clipboard access is optional in the replica.
    }
    act({ type: "copy" });
  };
  return (
    <div className={cn("flex flex-col motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300", user ? "items-end" : "items-start")}>
      <div
        className={cn(
          "mb-2.5 max-w-[92%] rounded-[0.875rem] px-3.5 pb-1.5 pt-3",
          user ? "bg-companion-primary/10" : "w-full bg-companion-surface",
        )}
      >
        <RichText text={message.text} />
        {message.options && message.options.length > 0 ? (
          <div className="mt-3.5 space-y-2">
            {message.options.map((option) => (
              <button
                key={option}
                type="button"
                disabled={!optionsEnabled}
                onClick={() => act({ type: "choose", text: option })}
                className={cn(
                  "flex min-h-11 w-full items-center gap-2.5 rounded-full border border-companion-border px-3.5 py-2.5 text-left text-sm text-companion-primary hover:bg-companion-primary/10 disabled:text-companion-fg/40 disabled:hover:bg-transparent",
                  FOCUS,
                  TAP,
                )}
              >
                <span className="flex-1">{option}</span>
                <ArrowRight className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}
        <div className="flex justify-end">
          <IconButton label="Copy message" onClick={copy} className="-mr-2 h-8 w-8 text-companion-muted">
            <Copy className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      </div>
      {user && message.receipt ? (
        <span className="-mt-1.5 mb-3 mr-2" title={`Message ${message.receipt}`}>
          {message.receipt === "sent" ? (
            <Check className="h-3.5 w-3.5 text-companion-muted" aria-label="Message sent" />
          ) : (
            <CheckCheck
              className={cn("h-3.5 w-3.5", message.receipt === "read" ? "text-companion-success" : "text-companion-muted")}
              aria-label={`Message ${message.receipt}`}
            />
          )}
        </span>
      ) : null}
    </div>
  );
}

function MissionDetail({
  state,
  act,
  mission,
  tool,
}: {
  state: DemoState;
  act: Act;
  mission: Mission;
  tool: string | null;
}) {
  const lead = mission.id === LEAD_MISSION;
  const running = lead && isRunning(state.phase);
  const busy = missionBusy(state, mission);
  const selectId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastAssistant = [...mission.messages].reverse().find((m) => m.role === "assistant");
  const draft = mission.draft;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mission.messages.length, mission.pending.length, busy, state.step, state.phase]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    act({ type: "send" });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      act({ type: "send" });
    }
  };
  const liveText = running && tool ? `Using ${tool}…` : "Working on the mission…";

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-1 pb-2 pl-2 pr-3 pt-1.5">
        <IconButton label="All missions" onClick={() => act({ type: "closeMission" })}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </IconButton>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold">{mission.title}</p>
          <p className="truncate text-[11px] text-companion-muted">
            {mission.provider} · {mission.model} · {busy ? "Working" : "Ready for a message"}
          </p>
        </div>
        {running ? (
          <IconButton
            label="Stop mission and cancel queued messages"
            onClick={() => act({ type: "stop" })}
            className="text-companion-danger hover:bg-companion-danger/10"
          >
            <CircleStop className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        ) : null}
      </div>
      {mission.repos.length > 0 ? (
        <div className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-1">
          {mission.repos.map((repo) => (
            <span
              key={repo}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-companion-border px-2.5 py-1.5 text-[11px]"
            >
              <Network className="h-3.5 w-3.5 text-companion-primary" aria-hidden="true" />
              {repo}
            </span>
          ))}
        </div>
      ) : null}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 pt-3" aria-live="polite">
        {mission.messages.map((message) =>
          message.role === "delivery" ? (
            <DeliveryCard key={message.id} state={state} />
          ) : (
            <MessageBubble
              key={message.id}
              message={message}
              act={act}
              optionsEnabled={lead && state.phase === "question" && lastAssistant?.id === message.id}
            />
          ),
        )}
        {busy ? (
          <div className="mb-2.5 flex items-center gap-2.5 rounded-[0.875rem] border border-companion-primary/35 bg-companion-surface px-3.5 py-3 text-sm motion-safe:animate-in motion-safe:fade-in-0">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-companion-primary/60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-companion-primary" />
            </span>
            <span key={liveText} className="motion-safe:animate-in motion-safe:fade-in-0">
              {mission.replies.length > 0 && !running ? "Working on the mission…" : liveText}
            </span>
          </div>
        ) : null}
        {mission.messages.length === 0 && !busy ? (
          <p className="px-2 py-10 text-center text-sm text-companion-muted">
            Describe what you want to build. Reference a spec with # and include the repositories it affects.
          </p>
        ) : null}
        {mission.pending.map((item) => (
          <div
            key={item.id}
            className="my-1.5 rounded-2xl border border-companion-border bg-companion-surface p-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
          >
            <p className="text-[11px] text-companion-warning">
              {item.mode === "steer" ? "Pending steering" : "Queued for the next turn"}
            </p>
            <p className="mt-1.5 text-sm">{item.text}</p>
            <div className="mt-1 flex items-center justify-end">
              <TextButton onClick={() => act({ type: "editPending", id: item.id })} className="h-8">
                Edit
              </TextButton>
              {item.mode === "queue" ? (
                <TextButton onClick={() => act({ type: "steerNow", id: item.id })} className="h-8">
                  Steer now
                </TextButton>
              ) : null}
              <IconButton label="Remove queued message" onClick={() => act({ type: "removePending", id: item.id })} className="h-8 w-8">
                <X className="h-4 w-4" aria-hidden="true" />
              </IconButton>
            </div>
          </div>
        ))}
      </div>
      <div className="shrink-0 border-t border-companion-surface-alt bg-companion-bg px-3 pb-2.5 pt-2">
        {running ? (
          <div className="mb-1.5 flex items-center gap-3">
            <label htmlFor={selectId} className="text-xs text-companion-muted">
              Follow-up
            </label>
            <select
              id={selectId}
              value={state.mode}
              onChange={(event) => act({ type: "setMode", mode: event.target.value === "steer" ? "steer" : "queue" })}
              className={cn(
                "h-8 min-w-0 flex-1 cursor-pointer rounded-md border-b border-companion-muted/50 bg-companion-bg px-1 text-sm text-companion-fg",
                FOCUS,
              )}
            >
              <option value="queue">Queue next turn</option>
              <option value="steer">Steer current work</option>
            </select>
          </div>
        ) : null}
        <form onSubmit={submit} className="flex items-end gap-2">
          <textarea
            aria-label="Message the mission"
            placeholder="Message the mission…"
            rows={1}
            value={draft}
            onChange={(event) => act({ type: "setDraft", text: event.target.value })}
            onKeyDown={onKeyDown}
            className={cn(
              "max-h-24 min-h-11 flex-1 resize-none rounded-xl border border-companion-border bg-companion-surface-alt px-3 py-2.5 text-sm leading-snug text-companion-fg placeholder:text-companion-muted",
              FOCUS,
            )}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={running && state.mode === "queue" ? "Queue message" : "Send message"}
            title={running && state.mode === "queue" ? "Queue message" : "Send message"}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-companion-primary text-companion-on-primary disabled:bg-companion-fg/10 disabled:text-companion-fg/40",
              FOCUS,
              TAP,
            )}
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Board & Analytics ──────────────────────────────────────────────────────

const SPEC_ROWS: { id: string; title: string; status: "in_progress" | "todo" | "done" }[] = [
  { id: "#16", title: "Add Apple Pay to the checkout flow", status: "in_progress" },
  { id: "#12", title: "Add dark mode toggle to the settings page", status: "todo" },
  { id: "#14", title: "Rate-limit the password reset endpoint", status: "todo" },
  { id: "#7", title: "Migrate product images to WebP", status: "done" },
];

const STATUS_PILL = {
  in_progress: "bg-companion-primary/15 text-companion-primary",
  todo: "bg-companion-muted/15 text-companion-muted",
  done: "bg-companion-success/15 text-companion-success",
} as const;

function RailCard({
  name,
  meta,
  spec,
  running,
  onLaunch,
  onCancel,
  empty,
}: {
  name: string;
  meta: string;
  spec?: string;
  running: boolean;
  onLaunch?: () => void;
  onCancel?: () => void;
  empty?: boolean;
}) {
  return (
    <div className="mx-3 my-1.5 rounded-2xl bg-companion-surface p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold">{name}</p>
          <p className="mt-0.5 text-[13px] text-companion-muted">
            {meta}
            {running ? " · running" : ""}
          </p>
        </div>
        {running ? (
          <button
            type="button"
            onClick={onCancel}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border border-companion-danger px-3.5 text-sm text-companion-danger hover:bg-companion-danger/10",
              FOCUS,
              TAP,
            )}
          >
            <Square className="h-3 w-3 fill-current" aria-hidden="true" />
            Cancel
          </button>
        ) : (
          <FilledButton onClick={onLaunch} disabled={!onLaunch} className="h-9 px-4">
            Launch
          </FilledButton>
        )}
      </div>
      {spec ? (
        <span className="mt-3 inline-block rounded-full border border-companion-primary/40 bg-companion-primary/10 px-2.5 py-0.5 text-sm text-companion-primary">
          {spec}
        </span>
      ) : null}
      {empty ? (
        <p className="mt-3 text-[13px] text-companion-muted">No specs assigned — add one from Specs → Move to Rail</p>
      ) : null}
    </div>
  );
}

function BoardBody({ state, act }: { state: DemoState; act: Act }) {
  const leadRunning = isRunning(state.phase);
  return (
    <div className="h-full overflow-y-auto pb-4">
      <SectionLabel>Rails</SectionLabel>
      <RailCard
        name="Rail 1"
        meta="implement · claude"
        spec={SPEC_REF}
        running={leadRunning}
        onCancel={() => act({ type: "stop" })}
      />
      <RailCard
        name="Rail Frontend"
        meta="implement · claude"
        spec="#12"
        running={state.railFrontend}
        onLaunch={() => act({ type: "toggleRail" })}
        onCancel={() => act({ type: "toggleRail" })}
      />
      <RailCard name="Rail 3" meta="implement · default" running={false} empty />
      <SectionLabel>Specs</SectionLabel>
      <ul className="mx-3 overflow-hidden rounded-2xl bg-companion-surface">
        {SPEC_ROWS.map((spec) => {
          const status =
            spec.id === SPEC_REF ? (state.phase === "review" ? "done" : leadRunning || state.phase === "question" ? "in_progress" : "todo") : spec.id === "#12" && state.railFrontend ? "in_progress" : spec.status;
          return (
            <li key={spec.id} className="flex items-center gap-3 border-b border-companion-border px-4 py-3 last:border-b-0">
              <span className="font-mono text-xs text-companion-muted">{spec.id}</span>
              <span className="min-w-0 flex-1 truncate text-sm">{spec.title}</span>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", STATUS_PILL[status])}>{status}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const DAILY_SPEND = [0, 1.2, 0.4, 2.8, 0, 1.9, 3.1, 0.6, 0, 2.2, 1.4, 0.8, 2.4, 1.1];
// Static Tailwind heights (max = $3.10), so no inline styles are needed.
const DAILY_HEIGHT = [
  "h-[3%]",
  "h-[39%]",
  "h-[13%]",
  "h-[90%]",
  "h-[3%]",
  "h-[61%]",
  "h-full",
  "h-[19%]",
  "h-[3%]",
  "h-[71%]",
  "h-[45%]",
  "h-[26%]",
  "h-[77%]",
  "h-[35%]",
];

function AnalyticsBody() {
  const [day, setDay] = useState(DAILY_SPEND.length - 1);
  const kpis = [
    { label: "Total spend", value: "$17.90", note: "+12.4% vs previous" },
    { label: "Runs", value: "23", note: "8.7% failed" },
    { label: "Tokens", value: "8.4M", note: "14 days" },
    { label: "Avg per run", value: "$0.78", note: "all providers" },
  ];
  const daysAgo = DAILY_SPEND.length - 1 - day;
  return (
    <div className="h-full overflow-y-auto px-3 pb-4 pt-3">
      <div className="grid grid-cols-2 gap-2">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-companion-surface p-3.5">
            <p className="text-xs text-companion-muted">{kpi.label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{kpi.value}</p>
            <p className="mt-0.5 text-[11px] text-companion-muted">{kpi.note}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-2xl bg-companion-surface p-4">
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold">Daily spend</p>
          <p className="text-sm tabular-nums text-companion-primary" aria-live="polite">
            ${DAILY_SPEND[day].toFixed(2)}
            <span className="ml-1.5 text-xs text-companion-muted">{daysAgo === 0 ? "today" : `${daysAgo} d ago`}</span>
          </p>
        </div>
        <div className="mt-4 flex h-28 items-end gap-1" role="group" aria-label="Daily spend, last 14 days">
          {DAILY_SPEND.map((value, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${DAILY_SPEND.length - 1 - i === 0 ? "Today" : `${DAILY_SPEND.length - 1 - i} days ago`}: $${value.toFixed(2)}`}
              aria-pressed={day === i}
              onClick={() => setDay(i)}
              className={cn("flex h-full flex-1 items-end rounded-sm", FOCUS)}
            >
              <span
                className={cn(
                  "w-full rounded-sm transition-colors duration-200",
                  DAILY_HEIGHT[i],
                  day === i ? "bg-companion-primary" : "bg-companion-primary/35 hover:bg-companion-primary/60",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectScreen({ state, act, tool }: { state: DemoState; act: Act; tool: string | null }) {
  const mission = state.projectTab === "missions" ? state.missions.find((m) => m.id === state.selected) : undefined;
  const bodyKey = `${state.projectTab}:${mission?.id ?? "list"}`;
  return (
    <div className="flex h-full flex-col">
      <AppBar
        title={PROJECT}
        onBack={() => act({ type: "leaveProject" })}
        actions={
          <>
            <LinkPill demo={state.demo} />
            <ThemeToggle light={state.light} act={act} />
            <IconButton label="Project options" onClick={() => act({ type: "openSettings" })}>
              <PanelRightOpen className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          </>
        }
      />
      <div
        key={bodyKey}
        className={cn(
          "min-h-0 flex-1 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300",
          state.nav === "back" ? "motion-safe:slide-in-from-left-6" : "motion-safe:slide-in-from-right-6",
        )}
      >
        {state.projectTab === "missions" ? (
          mission ? (
            <MissionDetail state={state} act={act} mission={mission} tool={tool} />
          ) : (
            <MissionsList state={state} act={act} />
          )
        ) : state.projectTab === "board" ? (
          <BoardBody state={state} act={act} />
        ) : (
          <AnalyticsBody />
        )}
      </div>
      <NavBar
        label={PROJECT}
        items={[
          {
            key: "missions",
            label: "Missions",
            icon: MessageSquare,
            selected: state.projectTab === "missions",
            onSelect: () => act({ type: "setProjectTab", tab: "missions" }),
          },
          {
            key: "board",
            label: "Board",
            icon: SquareKanban,
            selected: state.projectTab === "board",
            onSelect: () => act({ type: "setProjectTab", tab: "board" }),
          },
          {
            key: "analytics",
            label: "Analytics",
            icon: TrendingUp,
            selected: state.projectTab === "analytics",
            onSelect: () => act({ type: "setProjectTab", tab: "analytics" }),
          },
        ]}
      />
    </div>
  );
}

// ─── Overlays ───────────────────────────────────────────────────────────────

function NotificationBanner({ state, act }: { state: DemoState; act: Act }) {
  if (!state.banner) return null;
  const question = state.banner === "question";
  return (
    <div
      key={state.banner}
      className="absolute inset-x-2 top-1 z-30 flex items-stretch gap-1 rounded-[1.4rem] border border-companion-border bg-companion-surface-alt/95 shadow-glow-elevated backdrop-blur motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-4 motion-safe:duration-500"
    >
      <button
        type="button"
        onClick={() => act({ type: "tapBanner" })}
        className={cn("flex min-w-0 flex-1 items-start gap-3 rounded-[1.4rem] p-3 text-left", FOCUS)}
      >
        <img
          src="/companion-app/icons/Icon-192.png"
          alt=""
          width="38"
          height="38"
          className="h-[2.375rem] w-[2.375rem] shrink-0 rounded-[0.65rem]"
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between text-[11px] uppercase tracking-wide text-companion-muted">
            <span>Specrails</span>
            <span className="normal-case">now</span>
          </span>
          <span className="mt-0.5 block text-sm font-semibold">{question ? "Agent question" : "Review ready"}</span>
          <span className="line-clamp-2 block text-[13px] leading-snug text-companion-fg/85">
            {question
              ? `Checkout across web and API · ${QUESTION_SHORT}`
              : `Checkout across web and API · ${SPEC_REF} · Storefront and Checkout API are ready for review`}
          </span>
        </span>
      </button>
      <IconButton label="Dismiss notification" onClick={() => act({ type: "dismissBanner" })} className="mr-1 mt-1 h-8 w-8 text-companion-muted">
        <X className="h-4 w-4" aria-hidden="true" />
      </IconButton>
    </div>
  );
}

function AnswerSheet({ state, act }: { state: DemoState; act: Act }) {
  if (state.sheet !== "answer") return null;
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end" onKeyDown={(e) => e.key === "Escape" && act({ type: "closeSheet" })}>
      <button
        type="button"
        aria-label="Close"
        onClick={() => act({ type: "closeSheet" })}
        className="absolute inset-0 bg-companion-island/50 motion-safe:animate-in motion-safe:fade-in-0"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Agent question"
        className="relative rounded-t-[1.75rem] bg-companion-surface px-5 pb-5 pt-2.5 motion-safe:animate-in motion-safe:slide-in-from-bottom-10 motion-safe:duration-300"
      >
        <span className="mx-auto mb-3 block h-1 w-8 rounded-full bg-companion-muted/40" aria-hidden="true" />
        <p className="flex items-center gap-2 text-xs font-semibold text-companion-muted">
          <CircleHelp className="h-[1.125rem] w-[1.125rem] text-companion-primary" aria-hidden="true" />
          Agent question
        </p>
        <p className="mt-1 text-base font-semibold">Checkout across web and API · {SPEC_REF}</p>
        <p className="mt-3.5 rounded-xl bg-companion-surface-alt p-3 text-sm leading-relaxed">{QUESTION_SHORT}</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            act({ type: "sendAnswer" });
          }}
        >
          <textarea
            aria-label="Your answer"
            placeholder="Your answer"
            rows={2}
            value={state.sheetDraft}
            onChange={(event) => act({ type: "setSheetDraft", text: event.target.value })}
            className={cn(
              "mt-3 w-full resize-none rounded-xl border border-companion-border bg-companion-surface-alt px-3 py-2.5 text-sm text-companion-fg placeholder:text-companion-muted",
              FOCUS,
            )}
          />
          <div className="mt-2 flex justify-end">
            <FilledButton type="submit" disabled={!state.sheetDraft.trim()}>
              <Send className="h-4 w-4" aria-hidden="true" />
              Send answer
            </FilledButton>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmDialog({ state, act, focus }: { state: DemoState; act: Act; focus: boolean }) {
  const confirmRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const open = state.dialog !== null;
  useEffect(() => {
    if (open && focus) confirmRef.current?.focus({ preventScroll: true });
  }, [open, focus]);
  if (!state.dialog) return null;
  const pr = state.dialog === "create-pr";
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-companion-island/60 px-6 motion-safe:animate-in motion-safe:fade-in-0"
      onKeyDown={(e) => e.key === "Escape" && act({ type: "closeDialog" })}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full rounded-[1.75rem] bg-companion-surface-alt p-6 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:duration-200"
      >
        <p id={titleId} className="text-xl">
          {pr ? "Create a draft PR?" : "Unpair?"}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-companion-muted">
          {pr
            ? "Desktop will push the branch and open a draft pull request. Nothing is merged."
            : "This device will forget Specrails Desktop. You can pair again with a new QR."}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <TextButton onClick={() => act({ type: "closeDialog" })}>Cancel</TextButton>
          <button
            ref={confirmRef}
            type="button"
            onClick={() => act({ type: pr ? "confirmCreatePr" : "confirmUnpair" })}
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium text-companion-on-primary",
              pr ? "bg-companion-primary hover:bg-companion-primary/90" : "bg-companion-danger hover:bg-companion-danger/90",
              FOCUS,
              TAP,
            )}
          >
            {pr ? "Create draft PR" : "Unpair"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Snackbar({ state }: { state: DemoState }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-3 bottom-20 z-30">
      {state.toast ? (
        <p
          key={state.toast.id}
          className="rounded bg-companion-fg px-4 py-3 text-sm text-companion-bg shadow-glow-elevated motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
        >
          {state.toast.text}
        </p>
      ) : null}
    </div>
  );
}

function StatusBar() {
  return (
    <div className="relative flex h-11 shrink-0 items-center justify-between bg-companion-bg px-7 text-[13px] font-semibold" aria-hidden="true">
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <Signal className="h-3.5 w-3.5" />
        <Wifi className="h-3.5 w-3.5" />
        <BatteryFull className="h-4 w-4" />
      </span>
    </div>
  );
}

// ─── Root ───────────────────────────────────────────────────────────────────

export interface CompanionDemoProps {
  className?: string;
  labels?: { phone: string; auto: string; manual: string; replay: string; hint: string };
}

const DEFAULT_LABELS = {
  phone: COMPANION_DEMO_COPY.en.phoneLabel,
  auto: COMPANION_DEMO_COPY.en.auto,
  manual: COMPANION_DEMO_COPY.en.manual,
  replay: COMPANION_DEMO_COPY.en.replay,
  hint: COMPANION_DEMO_COPY.en.tryIt,
};

export function CompanionDemo({ className, labels = DEFAULT_LABELS }: CompanionDemoProps) {
  const { ref, state, act, dispatch, restart, mode, reducedMotion } = useScriptedDemo(
    companionReducer,
    INITIAL_STATE,
    COMPANION_SCRIPT,
  );
  const started = mode !== "idle";
  const leadRunning = isRunning(state.phase);
  const [toolIndex, setToolIndex] = useState(0);
  useInterval(() => setToolIndex((i) => (i + 1) % TOOLS.length), 1800, started && leadRunning && !reducedMotion);
  const tool = reducedMotion || !started ? null : TOOLS[toolIndex];

  // The agent asks its question a moment after the demo comes alive.
  useEffect(() => {
    if (!started || state.phase !== "working") return;
    const id = window.setTimeout(() => dispatch({ type: "ask" }), 3200);
    return () => window.clearTimeout(id);
  }, [started, state.phase, dispatch]);

  // An answered question resumes the run…
  useEffect(() => {
    if (!started || state.phase !== "resuming") return;
    const id = window.setTimeout(() => dispatch({ type: "resume" }), 1400);
    return () => window.clearTimeout(id);
  }, [started, state.phase, dispatch]);

  // …which walks through its delivery steps.
  useEffect(() => {
    if (!started || state.phase !== "building") return;
    const id = window.setTimeout(() => dispatch({ type: "advance" }), 2600);
    return () => window.clearTimeout(id);
  }, [started, state.phase, state.step, dispatch]);

  const lead = state.missions.find((m) => m.id === LEAD_MISSION);
  const steerId = leadRunning ? lead?.pending.find((p) => p.mode === "steer")?.id : undefined;
  useEffect(() => {
    if (!started || !steerId) return;
    const id = window.setTimeout(() => dispatch({ type: "deliverPending", id: steerId }), 1200);
    return () => window.clearTimeout(id);
  }, [started, steerId, dispatch]);

  const replying = state.missions.find((m) => m.replies.length > 0);
  const replyKey = replying ? `${replying.id}:${replying.replies.length}:${replying.messages.length}` : "";
  const replyMission = replying?.id;
  useEffect(() => {
    if (!started || !replyMission) return;
    const id = window.setTimeout(() => dispatch({ type: "reply", missionId: replyMission }), 1700);
    return () => window.clearTimeout(id);
  }, [started, replyKey, replyMission, dispatch]);

  let receiptTarget: { missionId: string; messageId: string; key: string } | undefined;
  for (const m of state.missions) {
    const message = m.messages.find((x) => x.receipt === "sent" || x.receipt === "received");
    if (message) {
      receiptTarget = { missionId: m.id, messageId: message.id, key: `${m.id}:${message.id}:${message.receipt}` };
      break;
    }
  }
  const receiptKey = receiptTarget?.key ?? "";
  const receiptMission = receiptTarget?.missionId;
  const receiptMessage = receiptTarget?.messageId;
  useEffect(() => {
    if (!receiptMission || !receiptMessage) return;
    const id = window.setTimeout(
      () => dispatch({ type: "receipt", missionId: receiptMission, messageId: receiptMessage }),
      700,
    );
    return () => window.clearTimeout(id);
  }, [receiptKey, receiptMission, receiptMessage, dispatch]);

  useEffect(() => {
    if (!state.banner) return;
    const id = window.setTimeout(() => dispatch({ type: "dismissBanner" }), 7000);
    return () => window.clearTimeout(id);
  }, [state.banner, dispatch]);

  useEffect(() => {
    if (!state.flash) return;
    const id = window.setTimeout(() => dispatch({ type: "clearFlash" }), 1800);
    return () => window.clearTimeout(id);
  }, [state.flash, dispatch]);

  const toastId = state.toast?.id;
  useEffect(() => {
    if (toastId === undefined) return;
    const id = window.setTimeout(() => dispatch({ type: "clearToast", id: toastId }), 2600);
    return () => window.clearTimeout(id);
  }, [toastId, dispatch]);

  useEffect(() => {
    if (state.screen !== "pair-answer" && state.screen !== "pair-connecting") return;
    const next: DemoAction = state.screen === "pair-answer" ? { type: "paired" } : { type: "connected" };
    const id = window.setTimeout(() => dispatch(next), state.screen === "pair-answer" ? 2600 : 1400);
    return () => window.clearTimeout(id);
  }, [state.screen, dispatch]);

  const screenGroup = state.screen.startsWith("pair-") ? "pair" : state.screen;
  const screenKey = state.screen === "pair-connecting" ? "pair-answer" : state.screen;

  let screen: ReactNode;
  switch (screenGroup) {
    case "welcome":
      screen = <WelcomeScreen state={state} act={act} />;
      break;
    case "pair":
      screen = <PairingScreen state={state} act={act} />;
      break;
    case "home":
      screen = <HomeScreen state={state} act={act} />;
      break;
    case "settings":
      screen = <SettingsScreen state={state} act={act} />;
      break;
    default:
      screen = <ProjectScreen state={state} act={act} tool={tool} />;
  }

  return (
    <div ref={ref} className={cn("flex w-full flex-col items-center", className)}>
      <div
        className={cn(
          "relative w-full max-w-[22rem]",
          state.banner && !reducedMotion && "motion-safe:animate-companion-buzz",
        )}
      >
        {/* Side buttons */}
        <span className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l bg-companion-bezel-edge" aria-hidden="true" />
        <span className="absolute -left-[3px] top-40 h-14 w-[3px] rounded-l bg-companion-bezel-edge" aria-hidden="true" />
        <span className="absolute -left-[3px] top-[14.5rem] h-14 w-[3px] rounded-l bg-companion-bezel-edge" aria-hidden="true" />
        <span className="absolute -right-[3px] top-44 h-20 w-[3px] rounded-r bg-companion-bezel-edge" aria-hidden="true" />
        <div
          role="group"
          aria-roledescription="phone"
          aria-label={labels.phone}
          className="relative aspect-[9/19.2] w-full rounded-[3.2rem] bg-companion-bezel p-[0.55rem] shadow-glow-brand ring-1 ring-companion-bezel-edge"
        >
          <div
            data-companion-theme={state.light ? "light" : "dark"}
            className="relative flex h-full w-full flex-col overflow-hidden rounded-[2.7rem] bg-companion-bg font-sans text-companion-fg antialiased transition-colors duration-300"
          >
            <span
              className="absolute left-1/2 top-2.5 z-50 h-[1.6rem] w-[6.2rem] -translate-x-1/2 rounded-full bg-companion-island"
              aria-hidden="true"
            />
            <StatusBar />
            <div className="relative min-h-0 flex-1">
              <div
                key={screenKey}
                className={cn(
                  "absolute inset-0 flex flex-col bg-companion-bg motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300",
                  state.nav === "back" ? "motion-safe:slide-in-from-left-8" : "motion-safe:slide-in-from-right-8",
                )}
              >
                {screen}
              </div>
              <NotificationBanner state={state} act={act} />
              <Snackbar state={state} />
              <AnswerSheet state={state} act={act} />
              <ConfirmDialog state={state} act={act} focus={mode === "manual"} />
            </div>
            <div className="flex h-6 shrink-0 items-center justify-center bg-companion-bg" aria-hidden="true">
              <span className="h-1 w-28 rounded-full bg-companion-fg/60" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 flex w-full max-w-[22rem] flex-col items-center gap-3 text-center">
        <p className="text-sm text-muted-foreground">{labels.hint}</p>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                mode === "auto" ? "bg-brand-cyan motion-safe:animate-pulse" : "bg-brand-violet",
              )}
              aria-hidden="true"
            />
            {mode === "auto" ? labels.auto : labels.manual}
          </span>
          <button
            type="button"
            onClick={restart}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-xs text-foreground transition-colors hover:border-brand-cyan hover:text-brand-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.replay}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CompanionDemo;
