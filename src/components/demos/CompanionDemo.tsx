import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  Archive,
  BatteryFull,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  CirclePlay,
  Code,
  Folder,
  Inbox,
  MessageSquareDiff,
  Pencil,
  RotateCcw,
  Search,
  SendHorizontal,
  Settings,
  Signal,
  Split,
  SquarePen,
  Star,
  Trash2,
  Wifi,
  Zap,
} from "lucide-react";
import {
  ANSWER_SCRIPTED,
  canBack,
  canForward,
  current,
  ROOT_SCREENS,
  type SheetId,
} from "@/components/demos/companion/model";
import {
  CONFIRM_BRANCH,
  MISSION_TITLE,
  needCount,
  PROJECT,
  QUESTION_TITLE,
  screenParts,
  type ScreenCtx,
} from "@/components/demos/companion/screens";
import {
  Badge,
  FLOAT,
  FOCUS,
  LinkDot,
  MenuGlyph,
  PrimaryButton,
  Tap,
} from "@/components/demos/companion/ui";
import { useCompanionDemo, type CompanionDemoController } from "@/components/demos/companion/useCompanionDemo";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { useTour } from "./useTour";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

/*
 * Playable replica of Specrails Companion as it ships now: the graphite
 * full-screen shell with its floating menu button, the sidebar menu, history
 * navigation (swipe right = Back, left = Forward, the hamburger folding into a
 * chevron as the finger moves), fade transitions, the composer pill and the
 * mission's header pill. The tour loops through Needs you → a review → Create
 * the pull request → a mission (queue, steer, streaming, Implementation card)
 * → a failed run's recovery moves → back by swipe and menu.
 *
 * The screen is laid out on the real 402 × 874 point canvas and scaled to the
 * frame, so the app's type scale and spacing carry over unchanged.
 */

const CANVAS_W = 402;
const CANVAS_H = 874;
/** Without the drawn device (no status bar or home indicator) the screen is that much shorter. */
const FRAMELESS_H = 800;
const STATUS_H = 54;
const MENU_W = 336;
const SWIPE_COMMIT = 72;
/** Corner radii of the device and its screen, in canvas points (they scale with the phone). */
const BEZEL_RADIUS = 61;
const SCREEN_RADIUS = 52;

interface CompanionDemoProps {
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

const EASE = "[transition-timing-function:cubic-bezier(0.22,1,0.36,1)]";

// ─── Chrome ─────────────────────────────────────────────────────────────────

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-40 flex h-[54px] items-center justify-between px-[34px] pt-[6px] text-companion-fg" aria-hidden="true">
      <span className="w-[54px] text-center text-[17px] font-semibold tabular-nums">9:41</span>
      <span className="absolute left-1/2 top-[11px] h-[36px] w-[124px] -translate-x-1/2 rounded-full bg-companion-island" />
      <span className="flex items-center gap-[6px]">
        <Signal className="h-[17px] w-[17px]" strokeWidth={2.4} />
        <Wifi className="h-[17px] w-[17px]" strokeWidth={2.4} />
        <BatteryFull className="h-[22px] w-[22px]" strokeWidth={1.8} />
      </span>
    </div>
  );
}

/** `_MenuPanel`: what waits on the person, the projects, recent missions; settings, search and a new mission at its foot. */
function SideMenu({ s, t, act, open }: ScreenCtx & { open: boolean }) {
  const here = current(s);
  const row = "flex min-h-[48px] w-full items-center rounded-[12px] px-[12px] py-[10px] text-left text-[17px] tracking-[-0.4px] text-companion-fg";
  const selected = "bg-companion-surface-alt";
  const heading = "flex items-center justify-between pb-[8px] pl-[20px] pr-[16px] pt-[22px] text-[15px] font-semibold text-companion-muted";
  const chevron = <ChevronRight className="h-[17px] w-[17px] shrink-0 text-companion-muted/70" aria-hidden="true" />;
  return (
    <nav
      aria-label="Specrails"
      aria-hidden={!open}
      {...({ inert: open ? undefined : "" } as Record<string, string | undefined>)}
      className="relative flex h-full flex-col bg-companion-bg-deep"
    >
      <div className="flex items-center pl-[20px] pr-[12px] pt-[10px]">
        <h3 className="min-w-0 flex-1 truncate text-[28px] font-bold leading-[1.2] tracking-[-0.6px] text-companion-fg">Specrails</h3>
        <LinkDot />
      </div>
      <div className="px-[8px] pt-[14px]">
        <Tap
          tap="menu-needs-you"
          aria-current={here === "inbox" ? "page" : undefined}
          onClick={() => act({ type: "root", screen: "inbox" })}
          className={cn(row, here === "inbox" && selected)}
        >
          <Inbox className="mr-[14px] h-[22px] w-[22px] shrink-0 text-companion-muted" strokeWidth={1.6} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{needCount(s) > 0 ? t.needsYou : t.inbox}</span>
          {needCount(s) > 0 ? <Badge count={needCount(s)} /> : chevron}
        </Tap>
      </div>
      <div className={heading}>
        <span>{t.projects}</span>
        <ChevronUp className="h-[16px] w-[16px]" aria-hidden="true" />
      </div>
      <div className="px-[8px]">
        <Tap
          tap="menu-project"
          aria-current={here === "board" ? "page" : undefined}
          onClick={() => act({ type: "root", screen: "board" })}
          className={cn(row, (here === "board" || here === "analytics") && selected)}
        >
          <Folder className="mr-[14px] h-[22px] w-[22px] shrink-0 text-companion-muted" strokeWidth={1.6} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{PROJECT}</span>
          {chevron}
        </Tap>
      </div>
      <div className={heading}>{t.recents}</div>
      <div className="px-[8px]">
        <Tap
          tap="recent-0"
          aria-current={here === "mission" ? "page" : undefined}
          onClick={() => act({ type: "root", screen: "mission" })}
          className={cn(row, here === "mission" && selected)}
        >
          <span className="min-w-0 flex-1 truncate">{MISSION_TITLE}</span>
          {s.mission.working ? (
            <span className="ml-[8px] h-[9px] w-[9px] shrink-0 rounded-full bg-companion-info" aria-hidden="true" />
          ) : null}
        </Tap>
        <Tap onClick={() => act({ type: "toast", key: "notInReplica" })} className={row}>
          <span className="min-w-0 flex-1 truncate">Review the accessibility spec</span>
        </Tap>
        <Tap onClick={() => act({ type: "toast", key: "notInReplica" })} className={row}>
          <span className="min-w-0 flex-1 truncate text-companion-muted">{t.seeAll}</span>
          {chevron}
        </Tap>
      </div>
      <div className="absolute inset-x-[16px] bottom-[22px] flex items-center gap-[10px]">
        <Tap
          aria-label={t.settings}
          onClick={() => act({ type: "toast", key: "notInReplica" })}
          className={cn("flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-companion-surface-alt text-companion-fg", FLOAT)}
        >
          <Settings className="h-[23px] w-[23px]" strokeWidth={1.7} aria-hidden="true" />
        </Tap>
        <Tap
          onClick={() => act({ type: "toast", key: "notInReplica" })}
          className={cn(
            "flex h-[52px] min-w-0 flex-1 items-center gap-[8px] rounded-[26px] bg-companion-surface-alt pl-[16px] pr-[6px] text-[17px] text-companion-muted",
            FLOAT,
          )}
        >
          <Search className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
          <span className="truncate">{t.search}</span>
        </Tap>
        <Tap
          tap="new-mission"
          aria-label={t.newMission}
          onClick={() => act({ type: "root", screen: "home" })}
          className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full bg-companion-primary text-companion-on-primary shadow-[0_4px_12px_rgb(0_0_0/0.18)]"
        >
          <SquarePen className="h-[25px] w-[25px]" strokeWidth={1.8} aria-hidden="true" />
        </Tap>
      </div>
    </nav>
  );
}

/** Material's modal bottom sheet: the surface with 28-pt top corners, a drag handle when the app shows one. */
function BottomSheet({
  open,
  title,
  onClose,
  children,
  closeLabel,
  handle = false,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  closeLabel: string;
  handle?: boolean;
}) {
  return (
    <div
      className={cn("absolute inset-0 z-30", !open && "pointer-events-none")}
      aria-hidden={!open}
      {...({ inert: open ? undefined : "" } as Record<string, string | undefined>)}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={closeLabel}
        onClick={onClose}
        className={cn("absolute inset-0 bg-black/55 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "absolute inset-x-0 bottom-0 rounded-t-[28px] bg-companion-surface pb-[34px] transition-transform [transition-duration:380ms] motion-reduce:transition-none",
          EASE,
          open ? "translate-y-0" : "translate-y-full",
        )}
      >
        {handle ? (
          <span className="flex h-[48px] items-center justify-center" aria-hidden="true">
            <span className="h-[4px] w-[32px] rounded-full bg-companion-muted/40" />
          </span>
        ) : null}
        {children}
      </div>
    </div>
  );
}

/** A sheet's rows (Material `ListTile`): a 24-pt icon, a 16-pt label. */
const SHEET_ROW = "flex h-[56px] w-full items-center gap-[16px] px-[16px] text-left text-[16px]";

function Sheets({ s, t, act, access }: ScreenCtx) {
  const labelFor = useTour();
  // Keep the last sheet's content while it slides away.
  const last = useRef<SheetId>(null);
  if (s.sheet) last.current = s.sheet;
  const shown = s.sheet ?? last.current;
  const close = () => act({ type: "sheet", sheet: null });
  const comingSoon = () => act({ type: "toast", key: "notInReplica" });
  const branchParts = t.confirmPrBody.split("{branch}");
  // The inbox's own one-tap action asks in its words; a delivery's decision shows Desktop's preview.
  const fromInbox = current(s) === "inbox";
  const confirmTitle = fromInbox ? t.draftPrTitle : t.confirmPrTitle;
  const answerText = s.answerDraft === ANSWER_SCRIPTED ? t.answerA : s.answerDraft;
  const queuedText = s.mission.queued ? (s.mission.queued.key ? t[s.mission.queued.key] : (s.mission.queued.text ?? "")) : "";

  const actions = [
    { label: t.branchMission, Icon: Split },
    { label: t.rename, Icon: Pencil },
    { label: t.favorite, Icon: Star },
    { label: t.archive, Icon: Archive },
    { label: t.moveToTrash, Icon: Trash2, danger: true },
  ];
  const queued = [
    { label: t.edit, Icon: Pencil, onClick: () => act({ type: "editQueued" }) },
    { label: t.steerNow, Icon: Zap, onClick: () => act({ type: "steerNow" }), tap: "steer-now" },
    { label: t.removeQueued, Icon: Trash2, onClick: () => act({ type: "removeQueued" }), danger: true },
  ];
  const options = [
    { label: t.deliveries, Icon: MessageSquareDiff, onClick: comingSoon, tap: "option-deliveries" },
    { label: t.jobs, Icon: Briefcase, onClick: () => act({ type: "push", screen: "jobs" }), tap: "option-jobs" },
    { label: t.settings, Icon: Settings, onClick: comingSoon, tap: "option-settings" },
    { label: t.code, Icon: Code, onClick: comingSoon, tap: "option-code" },
    { label: t.trash, Icon: Trash2, onClick: comingSoon, tap: "option-trash" },
  ];
  const label = "text-[11px] font-bold uppercase tracking-[1.2px] text-companion-muted";

  const optionsOpen = s.sheet === "options";
  return (
    <>
      <BottomSheet
        open={s.sheet === "confirmPr" || s.sheet === "missionActions" || s.sheet === "answer" || s.sheet === "queued"}
        title={
          shown === "missionActions" ? MISSION_TITLE : shown === "answer" ? QUESTION_TITLE : shown === "queued" ? t.queued : confirmTitle
        }
        onClose={close}
        closeLabel={t.cancel}
        handle={shown !== "confirmPr"}
      >
        {shown === "missionActions" ? (
          <>
            <p className="line-clamp-4 px-[20px] pb-[8px] text-[14px] leading-[1.3] text-companion-muted">{MISSION_TITLE}</p>
            <ul>
              {actions.map(({ label: text, Icon, danger }) => (
                <li key={text}>
                  <Tap onClick={comingSoon} className={cn(SHEET_ROW, "text-companion-fg")}>
                    <Icon className={cn("h-[24px] w-[24px]", danger ? "text-companion-danger" : "text-companion-muted")} strokeWidth={1.7} aria-hidden="true" />
                    <span className={cn(danger && "text-companion-danger")}>{text}</span>
                  </Tap>
                </li>
              ))}
            </ul>
          </>
        ) : shown === "queued" ? (
          <>
            <p className="line-clamp-3 px-[20px] pb-[8px] text-[14px] leading-[1.3] text-companion-muted">{queuedText}</p>
            <ul>
              {queued.map(({ label: text, Icon, onClick, danger, tap }) => (
                <li key={text}>
                  <Tap tap={tap} onClick={onClick} className={cn(SHEET_ROW, "text-companion-fg")}>
                    <Icon className={cn("h-[24px] w-[24px]", danger ? "text-companion-danger" : "text-companion-muted")} strokeWidth={1.7} aria-hidden="true" />
                    <span className={cn(danger && "text-companion-danger")}>{text}</span>
                  </Tap>
                </li>
              ))}
            </ul>
          </>
        ) : shown === "answer" ? (
          /* `AnswerSheet`: the agent's question, the person's own words, Send. */
          <form
            className="px-[20px] pb-[16px]"
            onSubmit={(e) => {
              e.preventDefault();
              act({ type: "answer" });
            }}
          >
            <p className="flex items-center gap-[8px] text-[12px] font-semibold text-companion-muted">
              <CircleHelp className="h-[18px] w-[18px] text-companion-primary" aria-hidden="true" />
              {t.agentQuestion}
            </p>
            <h4 className="mt-[4px] text-[16px] font-semibold text-companion-fg">{QUESTION_TITLE}</h4>
            <p className="mt-[14px] rounded-[12px] bg-companion-surface-alt p-[12px] text-[14px] leading-[1.4] text-companion-fg">
              {t.questionText}
            </p>
            <textarea
              data-tap="answer-field"
              aria-label={t.yourAnswer}
              placeholder={t.yourAnswer}
              rows={2}
              value={answerText}
              onChange={(e) => act({ type: "answerDraft", text: e.target.value })}
              className={cn(
                "mt-[12px] block w-full resize-none rounded-[12px] border border-companion-border bg-companion-surface-alt px-[12px] py-[14px] text-[16px] leading-[1.5] text-companion-fg placeholder:text-companion-muted",
                FOCUS,
              )}
            />
            <div className="mt-[12px] flex justify-end">
              <Tap
                tap="answer-send"
                type="submit"
                disabled={!answerText.trim()}
                className="flex h-[40px] items-center gap-[8px] rounded-full bg-companion-primary pl-[16px] pr-[24px] text-[14px] font-medium text-companion-on-primary disabled:bg-companion-fg/[0.12] disabled:text-companion-fg/40"
              >
                <SendHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />
                {t.sendAnswer}
              </Tap>
            </div>
          </form>
        ) : (
          /* Desktop's preview of a held call (`showMcpConfirmSheet`): what it will do, then yes or cancel. */
          <div className="px-[20px] pt-[20px]">
            <h4 className="text-[17px] font-bold text-companion-fg">{confirmTitle}</h4>
            {access && <p className="mt-2 text-sm text-companion-primary">{labelFor("prPermission")}</p>}
            <p className="mt-[10px] text-[15px] leading-[1.4] text-companion-fg">
              {fromInbox ? (
                t.draftPrBody
              ) : (
                <>
                  {branchParts[0]}
                  <code className="break-all font-mono text-[13.5px]">{CONFIRM_BRANCH}</code>
                  {branchParts[1]}
                </>
              )}
            </p>
            <PrimaryButton tap="confirm-pr" onClick={() => act({ type: "confirmPr" })} className="mt-[18px] h-[40px] text-[14px] font-medium">
              {t.confirmYes}
            </PrimaryButton>
            <Tap onClick={close} className="flex h-[40px] w-full items-center justify-center rounded-full text-[14px] font-medium text-companion-primary">
              {t.cancel}
            </Tap>
          </div>
        )}
      </BottomSheet>

      {/* `RightPanelDrawer`: the project's places and controls, from the far edge. */}
      <div
        className={cn("absolute inset-0 z-30", !optionsOpen && "pointer-events-none")}
        aria-hidden={!optionsOpen}
        {...({ inert: optionsOpen ? undefined : "" } as Record<string, string | undefined>)}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={t.cancel}
          onClick={close}
          className={cn("absolute inset-0 bg-black/55 transition-opacity duration-300", optionsOpen ? "opacity-100" : "opacity-0")}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.projectOptions}
          className={cn(
            "absolute bottom-0 right-0 top-0 w-[360px] max-w-[90%] rounded-l-[16px] bg-companion-surface transition-transform [transition-duration:380ms] motion-reduce:transition-none",
            EASE,
            optionsOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="px-[20px] pb-[6px] pt-[18px]">
            <p className={label}>{t.project}</p>
            <p className="mt-[2px] truncate text-[16px] font-bold text-companion-fg">{PROJECT}</p>
          </div>
          <div className="my-[6px] h-px bg-companion-border" aria-hidden="true" />
          <ul>
            {options.filter(option => !access || option.tap !== "option-jobs").map(({ label: text, Icon, onClick, tap }) => (
              <li key={text}>
                <Tap tap={tap} onClick={onClick} className={cn(SHEET_ROW, "pr-[24px] text-companion-fg")}>
                  <Icon className="h-[24px] w-[24px]" strokeWidth={1.7} aria-hidden="true" />
                  <span className="flex-1">{text}</span>
                  <ChevronRight className="h-[18px] w-[18px] text-companion-muted" aria-hidden="true" />
                </Tap>
              </li>
            ))}
          </ul>
          <div className="my-[10px] h-px bg-companion-border" aria-hidden="true" />
          <p className={cn("px-[20px] py-[4px]", label)}>{t.projectControls}</p>
          <div className="flex min-h-[72px] items-center gap-[16px] pl-[16px] pr-[24px]">
            <CirclePlay className="h-[24px] w-[24px] shrink-0 text-companion-success" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] text-companion-fg">{t.queue}</span>
              <span className="block text-[12px] text-companion-success">{t.running}</span>
            </span>
            <Tap onClick={comingSoon} className="h-[40px] rounded-full border border-companion-border px-[24px] text-[14px] font-medium text-companion-primary">
              {t.pause}
            </Tap>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Main ───────────────────────────────────────────────────────────────────

type DragMode = "back" | "forward" | "menu" | "none";

interface CompanionPhoneProps {
  demo: CompanionDemoController;
  /** Accessible name of the phone. */
  label: string;
  /**
   * Lay the app out at the frame's own size instead of scaling the 402-pt
   * canvas down to it. For phone-width pages: in-app controls keep touch size.
   */
  native?: boolean;
  /**
   * On a real phone: no drawn device (no bezel, status bar or home indicator).
   * The whole app, in a phone's proportions, scaled to the height there is;
   * its scroll hands over to the page.
   */
  frameless?: boolean;
  /** Sizes the device (it keeps the phone's proportions at any width). */
  className?: string;
}

/** The phone itself: device frame, the app's screens and gestures. */
export function CompanionPhone({ demo, label, frameless = false, native = false, className }: CompanionPhoneProps) {
  const theme = useTheme();
  const { ref, s, t, act, mode } = demo;
  const here = current(s);

  // ── Scale the 402-pt canvas to the frame ──
  const screenRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ w: CANVAS_W, h: CANVAS_H, scale: 0.83 });
  const { w: canvasW, h: canvasH, scale } = frame;
  const menuW = Math.min(MENU_W, canvasW - 62);
  useLayoutEffect(() => {
    const node = screenRef.current;
    if (!node) return;
    const measure = () => {
      const w = node.clientWidth;
      if (w <= 0) return;
      // Native: the app is laid out at the screen's own size, so its controls keep their real (touch) size.
      setFrame(native ? { w, h: node.clientHeight || CANVAS_H, scale: 1 } : { w: CANVAS_W, h: frameless ? FRAMELESS_H : CANVAS_H, scale: w / CANVAS_W });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [native, frameless]);

  // ── Autoplay's finger ──
  const [finger, setFinger] = useState<{ x: number; y: number; key: string } | null>(null);
  useEffect(() => {
    if (!s.pointer || mode !== "auto") {
      setFinger(null);
      return;
    }
    const canvas = canvasRef.current;
    const target = canvas?.querySelector<HTMLElement>(`[data-tap="${s.pointer}"]`);
    if (!canvas || !target) {
      setFinger(null);
      return;
    }
    const c = canvas.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const k = c.width / canvasW || 1;
    setFinger({ x: (r.left + r.width / 2 - c.left) / k, y: (r.top + r.height / 2 - c.top) / k, key: `${s.pointer}-${s.seq}` });
  }, [s.pointer, s.seq, mode]);

  // ── Swipe: right = Back (or the menu at the root), left = Forward ──
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; axis: "x" | "y" | null; id: number } | null>(null);
  const suppressClick = useRef(false);
  const blocked = s.menu || s.sheet !== null;

  const offset = dragging ? dx : s.ghostSwipe * canvasW * 0.55;
  const dragMode: DragMode =
    offset > 0 ? (canBack(s) ? "back" : ROOT_SCREENS.has(here) ? "menu" : "none") : offset < 0 && canForward(s) ? "forward" : "none";
  const progress = Math.min(1, Math.abs(offset) / 120);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (blocked || e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, axis: null, id: e.pointerId };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const mx = (e.clientX - d.x) / scale;
    const my = (e.clientY - d.y) / scale;
    if (!d.axis) {
      if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) * 1.2) {
        d.axis = "x";
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // Synthetic or already-released pointers cannot be captured; the drag still works.
        }
        setDragging(true);
      } else if (Math.abs(my) > 10) {
        d.axis = "y";
      }
    }
    if (d.axis === "x") setDx(mx);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.axis !== "x") return;
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 0);
    const mx = (e.clientX - d.x) / scale;
    setDragging(false);
    setDx(0);
    if (mx > SWIPE_COMMIT) {
      if (canBack(s)) act({ type: "back" });
      else if (ROOT_SCREENS.has(here)) act({ type: "menu", open: true });
    } else if (mx < -SWIPE_COMMIT && canForward(s)) {
      act({ type: "forward" });
    }
  };

  // ── Keyboard (manual mode): Esc closes or goes Back, Alt+←/→ walk history ──
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      if (s.sheet) act({ type: "sheet", sheet: null });
      else if (s.menu) act({ type: "menu", open: false });
      else if (canBack(s)) act({ type: "back" });
      else return;
      e.preventDefault();
    } else if (e.altKey && e.key === "ArrowLeft" && canBack(s)) {
      act({ type: "back" });
      e.preventDefault();
    } else if (e.altKey && e.key === "ArrowRight" && canForward(s)) {
      act({ type: "forward" });
      e.preventDefault();
    }
  };

  // Move focus into a sheet or the menu when the visitor opens it.
  useEffect(() => {
    if (mode !== "manual") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const selector = s.sheet ? '[role="dialog"][aria-modal="true"]' : s.menu ? 'nav[aria-label="Specrails"]' : null;
    if (!selector) return;
    const containers = Array.from(canvas.querySelectorAll<HTMLElement>(selector)).filter((el) => !el.closest('[aria-hidden="true"]'));
    containers[0]?.querySelector<HTMLElement>("button, input, textarea")?.focus({ preventScroll: true });
  }, [s.sheet, s.menu, mode]);

  const labelFor = useTour();
  const ctx: ScreenCtx = { s, t, act, access: demo.publicTour ? labelFor("access") : undefined };
  const parts = screenParts(here, { ...ctx, forward: dragMode === "forward" ? progress : 0 });
  const neighbour =
    dragMode === "back" ? s.history[s.index - 1] : dragMode === "forward" ? s.history[s.index + 1] : null;
  const neighbourParts = neighbour ? screenParts(neighbour, { ...ctx, forward: 0 }) : null;

  const menuShift = s.menu ? menuW : dragMode === "menu" ? Math.min(menuW, offset) : 0;
  const bodyShift = dragMode === "back" || dragMode === "forward" ? offset : dragMode === "none" ? offset * 0.2 : 0;
  const animating = !dragging;
  const viewKey = `${here}-${s.seq}`;
  const backMorph = !parts.pushed && dragMode === "back" ? progress : 0;

  const leading = parts.pushed ? (
    <Tap
      tap="header-back"
      aria-label={t.back}
      onClick={() => act({ type: "back" })}
      className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-companion-primary"
    >
      <ChevronLeft className="h-[26px] w-[26px]" strokeWidth={2.2} aria-hidden="true" />
    </Tap>
  ) : (
    <Tap
      tap="menu-button"
      aria-label={t.openMenu}
      aria-expanded={s.menu}
      onClick={() => act({ type: "menu", open: true })}
      className={cn("relative flex h-[44px] w-[44px] items-center justify-center rounded-full bg-companion-surface-alt text-companion-fg", FLOAT)}
    >
      <MenuGlyph progress={backMorph} animate={animating} />
      <Badge count={needCount(s)} className="absolute -right-[3px] -top-[3px]" />
    </Tap>
  );

  return (
      <div ref={ref} className={cn("relative w-full", !frameless && "max-w-[22rem]", className)}>
        {/* Side buttons */}
        {!frameless && (
          <>
        <span className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l bg-companion-bezel-edge" aria-hidden="true" />
        <span className="absolute -left-[3px] top-40 h-14 w-[3px] rounded-l bg-companion-bezel-edge" aria-hidden="true" />
        <span className="absolute -left-[3px] top-[14.5rem] h-14 w-[3px] rounded-l bg-companion-bezel-edge" aria-hidden="true" />
        <span className="absolute -right-[3px] top-44 h-20 w-[3px] rounded-r bg-companion-bezel-edge" aria-hidden="true" />
          </>
        )}
        <div
          role="group"
          aria-roledescription="phone"
          aria-label={label}
          onKeyDown={onKeyDown}
          style={frameless ? undefined : { borderRadius: BEZEL_RADIUS * scale }}
          className={cn(
            "relative ring-1",
            frameless
              ? "mx-auto w-fit ring-border max-w-full overflow-hidden rounded-[28px]"
              : "w-full bg-companion-bezel ring-companion-bezel-edge p-[0.55rem] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6),0_12px_24px_-12px_rgb(0_0_0/0.4)]",
          )}
        >
          <div
            ref={screenRef}
            data-companion-theme={theme}
            style={frameless ? undefined : { borderRadius: SCREEN_RADIUS * scale }}
            className={cn("relative overflow-hidden bg-companion-bg", !frameless && "w-full", frameless ? "mx-auto aspect-[402/800] h-[clamp(480px,calc(100svh-13rem),700px)] w-auto max-w-full" : native ? "aspect-[9/16]" : "aspect-[402/874]")}
          >
            <div
              ref={canvasRef}
              className="absolute left-0 top-0 origin-top-left select-none overflow-hidden bg-companion-bg font-sans text-companion-fg antialiased"
              style={{ width: canvasW, height: canvasH, transform: `scale(${scale})` }}
            >
              {!frameless && <StatusBar />}
              <div className="absolute inset-x-0 bottom-0" style={{ top: frameless ? 0 : STATUS_H }}>
                {demo.publicTour && (
                  <div className="absolute inset-x-0 top-0 z-40 bg-companion-primary px-2 py-1 text-center text-[15px] font-semibold text-companion-on-primary">
                    {labelFor("sample")}
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0" style={{ top: demo.publicTour ? 32 : 0 }}>
                {/* Sidebar, under the content */}
                <div
                  className={cn("absolute inset-y-0 left-0", animating && "transition-[transform,opacity] [transition-duration:420ms] motion-reduce:transition-none", EASE)}
                  style={{
                    width: menuW,
                    transform: `translateX(${(menuShift / menuW - 1) * 30}%)`,
                    opacity: 0.35 + (menuShift / menuW) * 0.65,
                  }}
                >
                  <SideMenu {...ctx} open={s.menu} />
                </div>

                {/* Content */}
                <div
                  className={cn(
                    "absolute inset-0 flex flex-col overflow-hidden bg-companion-bg",
                    animating && "transition-transform [transition-duration:420ms] motion-reduce:transition-none",
                    EASE,
                    menuShift > 0 && "rounded-l-[28px] shadow-[-10px_0_30px_rgb(0_0_0/0.4)]",
                  )}
                  style={{ transform: `translateX(${menuShift}px)` }}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                  onClickCapture={(e) => {
                    if (suppressClick.current) {
                      e.stopPropagation();
                      e.preventDefault();
                    }
                  }}
                  aria-hidden={s.menu || s.sheet !== null || undefined}
                  {...({ inert: s.menu || s.sheet !== null ? "" : undefined } as Record<string, string | undefined>)}
                >
                  <header className="relative z-20 flex h-[58px] shrink-0 items-center gap-[10px] px-[12px]">
                    {leading}
                    <div key={`h-${viewKey}`} className="flex min-w-0 flex-1 items-center gap-[10px] motion-safe:animate-in motion-safe:fade-in-30 motion-safe:duration-200">
                      <div className={cn("min-w-0 flex-1", parts.titleAlign !== "left" && "flex justify-center")}>{parts.title}</div>
                      {parts.right ?? <span className="w-[44px] shrink-0" aria-hidden="true" />}
                    </div>
                  </header>

                  <div className="relative min-h-0 flex-1">
                    {neighbourParts ? (
                      <div
                        className="absolute inset-0 overflow-hidden"
                        style={{ opacity: 0.35 + progress * 0.65 }}
                        aria-hidden="true"
                        {...({ inert: "" } as Record<string, string>)}
                      >
                        {neighbourParts.body}
                      </div>
                    ) : null}
                    <div
                      key={viewKey}
                      data-scroll
                      aria-label={parts.label}
                      role="region"
                      className={cn(
                        "absolute inset-0 overflow-y-auto bg-companion-bg [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                        !frameless && "overscroll-contain",
                        animating && "transition-transform [transition-duration:420ms] motion-reduce:transition-none",
                        EASE,
                        s.seq > 0 && "motion-safe:animate-in motion-safe:fade-in-30 motion-safe:duration-300",
                        bodyShift !== 0 && "shadow-[-12px_0_24px_rgb(0_0_0/0.45)]",
                      )}
                      style={{ transform: `translateX(${bodyShift}px)` }}
                    >
                      {parts.body}
                    </div>
                  </div>

                  {parts.footer ? (
                    <div key={`f-${here}`} className="relative z-10 shrink-0 bg-companion-bg pb-[14px]">
                      {parts.footer}
                    </div>
                  ) : (
                    <div className="h-[24px] shrink-0" aria-hidden="true" />
                  )}

                  {/* Toast */}
                  {/* Material `SnackBar`: a bar across the foot of the screen, in the inverse surface. */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30" role="status" aria-live="polite">
                    {s.toast ? (
                      <span
                        key={s.toast.id}
                        className="block bg-companion-fg px-[16px] pb-[30px] pt-[14px] text-[14px] leading-[1.43] text-companion-bg motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300"
                      >
                        {s.toast.key === "prCreated"
                          ? t.prCreated
                          : s.toast.key === "answerSent"
                            ? t.answerSent
                            : t.notInReplica}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Tap outside the open menu to close it */}
                {s.menu ? (
                  <button
                    type="button"
                    aria-label={t.closeMenu}
                    onClick={() => act({ type: "menu", open: false })}
                    className={cn("absolute inset-y-0 right-0 z-20", FOCUS)}
                    style={{ left: menuW }}
                  />
                ) : null}

                <Sheets {...ctx} />
                </div>
              </div>

              {/* Autoplay finger: a touch that lands, and the Back swipe it performs */}
              {finger ? (
                <span
                  key={finger.key}
                  className="pointer-events-none absolute z-50 h-[46px] w-[46px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-companion-fg/25 ring-2 ring-companion-fg/50 motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in-0 motion-safe:duration-300"
                  style={{ left: finger.x, top: finger.y }}
                  aria-hidden="true"
                />
              ) : null}
              {s.ghostSwipe > 0 && mode === "auto" ? (
                <span
                  className="pointer-events-none absolute top-[440px] z-50 h-[46px] w-[46px] rounded-full bg-companion-fg/25 ring-2 ring-companion-fg/50 motion-safe:animate-in motion-safe:slide-in-from-left-[221px] motion-safe:[animation-duration:420ms] motion-safe:[animation-timing-function:cubic-bezier(0.22,1,0.36,1)]"
                  style={{ left: 14 + canvasW * 0.55 }}
                  aria-hidden="true"
                />
              ) : null}

              {!frameless && (
                <span className="pointer-events-none absolute bottom-[8px] left-1/2 z-50 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-companion-fg/70" aria-hidden="true" />
              )}
            </div>
          </div>
        </div>
      </div>
  );
}

type ControlLabels = Pick<NonNullable<CompanionDemoProps["labels"]>, "auto" | "manual" | "replay" | "hint">;

/** Caption, tour status and Replay. */
export function CompanionControls({
  demo,
  labels,
  className,
}: {
  demo: CompanionDemoController;
  labels: ControlLabels;
  className?: string;
}) {
  const { mode, restart } = demo;
  return (
    <div className={cn("flex w-full flex-col items-center gap-3 text-center", className)}>
      <p className="text-pretty text-sm text-muted-foreground">{labels.hint}</p>
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              mode === "auto" ? "bg-foreground motion-safe:animate-pulse" : "bg-muted-foreground",
            )}
            aria-hidden="true"
          />
          {mode === "auto" ? labels.auto : labels.manual}
        </span>
        <button
          type="button"
          onClick={restart}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border px-4 text-xs text-foreground transition-colors hover:border-foreground/40 hover:bg-surface-2/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {labels.replay}
        </button>
      </div>
    </div>
  );
}

/** The phone replica on its own. */
export function CompanionDemo({ className, labels = DEFAULT_LABELS }: CompanionDemoProps) {
  const demo = useCompanionDemo();
  return (
    <div className={cn("flex w-full flex-col items-center", className)}>
      <CompanionPhone demo={demo} label={labels.phone} />
      <CompanionControls demo={demo} labels={labels} className="mt-6 max-w-[22rem]" />
    </div>
  );
}

export default CompanionDemo;
