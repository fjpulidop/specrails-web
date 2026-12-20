import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowUp,
  Briefcase,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDot,
  CircleEllipsis,
  CircleHelp,
  CirclePlay,
  CirclePlus,
  CircleX,
  Clock3,
  Code,
  Coins,
  Copy,
  Ellipsis,
  FilePenLine,
  Folder,
  HeartPulse,
  LayoutGrid,
  LoaderCircle,
  Merge,
  MessageSquareDiff,
  MessagesSquare,
  Network,
  Play,
  Plus,
  Reply,
  Settings,
  Sparkles,
  Split,
  Square,
  Trash2,
  Waves,
  X,
  Zap,
} from "lucide-react";
import type { CompanionAppCopy } from "@/lib/companion-demo-copy";
import { cn } from "@/lib/utils";
import { current, streamStep, type DemoAction, type DemoState, type ScreenId } from "./model";
import {
  BrandMark,
  FLOAT,
  fmt,
  INFO_TEXT,
  LinkDot,
  OutlineButton,
  PrimaryButton,
  Segmented,
  SectionLabel,
  StatusChip,
  Tap,
} from "./ui";

/*
 * The screens of Specrails Companion, measured from the app's own widgets
 * (lib/features/*, lib/widgets/*): type sizes, radii, paddings and tones are
 * the Flutter values in points, on the app's iPhone layout.
 */

export interface ScreenCtx {
  access?: string;
  s: DemoState;
  t: CompanionAppCopy;
  act: (a: DemoAction) => void;
}

export interface ScreenParts {
  /** Accessible name of the screen. */
  label: string;
  /** Pushed screens show a back chevron instead of the menu button. */
  pushed: boolean;
  title?: ReactNode;
  titleAlign?: "left" | "center";
  right?: ReactNode;
  body: ReactNode;
  footer?: ReactNode;
}

// ─── Sample data (English-neutral, like the app's demo catalog) ─────────────

export const PROJECT = "acme-storefront";
export const MISSION_TITLE = "Checkout across web and API";
const REVIEW_TITLE = "#14 Rate-limit the password reset endpoint";
const REVIEW_BRANCH = "specrails/rail-2-reset-rate-limit";
const PR_NUMBER = 41;
export const QUESTION_TITLE = "Add dark mode toggle · #12";
const REVIEW_ITEM_TITLE = "Rate-limit the password reset endpoint · #14";
const DIFF: { sign: "+" | "-" | " "; text: string }[] = [
  { sign: " ", text: "export async function requestReset(account, ip) {" },
  { sign: "+", text: '  const limit = rateLimit({ max: 5, per: "1h" });' },
  { sign: "+", text: "  if (!limit.allow(account.id, ip)) return tooMany();" },
  { sign: "-", text: "  sendResetEmail(account);" },
  { sign: "+", text: "  await sendResetEmail(account);" },
];

/** Needs-you items still waiting (the review leaves once its PR exists, the question once answered). */
export function needCount(s: DemoState): number {
  return (s.prCreated ? 0 : 1) + (s.answer ? 0 : 1);
}

function notInReplica(act: ScreenCtx["act"]) {
  return () => act({ type: "toast", key: "notInReplica" });
}

/** The scripted draft types itself in three beats; anything else is the visitor's text. */
export function draftText(draft: string, t: CompanionAppCopy): string {
  const full = Array.from(t.queuedText);
  if (draft === "__typing1__") return full.slice(0, Math.ceil(full.length / 3)).join("");
  if (draft === "__typing2__") return full.slice(0, Math.ceil((full.length * 2) / 3)).join("");
  if (draft === "__queued__") return t.queuedText;
  return draft;
}

// ─── Shared pieces ──────────────────────────────────────────────────────────

/** `AppNavBar` on iOS: a 17-pt semibold title, centred, over a 12-pt status line. */
function CenterTitle({ title, sub, subTone }: { title: string; sub?: string; subTone?: string }) {
  return (
    <div className="min-w-0 text-center">
      <h3 className="truncate text-[17px] font-semibold tracking-[-0.4px] text-companion-fg">{title}</h3>
      {sub ? <p className={cn("truncate text-[12px]", subTone ?? "text-companion-muted")}>{sub}</p> : null}
    </div>
  );
}

function RoundButton({ tap, label, onClick, children }: { tap?: string; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tap
      tap={tap}
      aria-label={label}
      onClick={onClick}
      className={cn("flex h-[44px] w-[44px] items-center justify-center rounded-full bg-companion-surface-alt text-companion-fg", FLOAT)}
    >
      {children}
    </Tap>
  );
}

/** Material's compact buttons (32 pt, stadium, a 16-pt icon before a 14-pt medium label). */
const COMPACT = "flex h-[32px] w-fit items-center gap-[8px] rounded-full pl-[16px] pr-[24px] text-[14px] font-medium";
const COMPACT_FILLED = cn(COMPACT, "bg-companion-primary text-companion-on-primary");
const COMPACT_OUTLINED = cn(COMPACT, "border border-companion-border text-companion-primary");
/** Material's default buttons (40 pt, stadium, 14-pt medium label). */
const M3_BUTTON = "h-[40px] text-[14px] font-medium";

/** Missions · Board · Analytics, at the bottom of a mission and of a project (`ProjectSectionsBar`). */
function Sections({ s, t, act }: ScreenCtx) {
  const here = current(s);
  const items: { id: ScreenId; label: string; Icon: typeof MessagesSquare; tap: string }[] = [
    { id: "mission", label: t.chat, Icon: MessagesSquare, tap: "section-chat" },
    { id: "board", label: t.board, Icon: LayoutGrid, tap: "section-board" },
    { id: "analytics", label: t.analytics, Icon: ChartColumn, tap: "section-analytics" },
  ];
  return (
    <nav aria-label={PROJECT} className="flex items-center justify-center gap-[20px] pb-[14px] pt-[6px]">
      {items.map(({ id, label, Icon, tap }) => (
        <Tap
          key={id}
          tap={tap}
          aria-label={label}
          aria-current={here === id ? "page" : undefined}
          onClick={() => act({ type: "root", screen: id })}
          className={cn(
            "flex h-[40px] w-[64px] items-center justify-center rounded-[20px] transition-colors [transition-duration:260ms]",
            here === id ? "bg-companion-surface-alt text-companion-fg" : "text-companion-muted hover:text-companion-fg",
          )}
        >
          <Icon className="h-[22px] w-[22px]" strokeWidth={1.8} aria-hidden="true" />
        </Tap>
      ))}
    </nav>
  );
}

// ─── Home ───────────────────────────────────────────────────────────────────

/** `_NeedsYou`: the decisions waiting on the person, first thing on the home screen. */
function NeedsYouCard({ s, t, act }: ScreenCtx) {
  const count = needCount(s);
  if (count === 0) return null;
  const row = "flex min-h-[48px] w-full items-center gap-[12px] px-[16px] py-[8px] text-left";
  return (
    <section aria-label={t.needsYou} className="overflow-hidden rounded-[16px] bg-companion-surface pb-[6px]">
      <Tap
        onClick={() => act({ type: "root", screen: "inbox" })}
        className="flex w-full items-center gap-[8px] pb-[6px] pl-[16px] pr-[12px] pt-[12px] text-left"
      >
        <span className="h-[8px] w-[8px] rounded-full bg-companion-warning" aria-hidden="true" />
        <span className="flex-1 text-[15px] font-semibold text-companion-fg">{fmt(t.needYouCount, { n: count })}</span>
        <ChevronRight className="h-[15px] w-[15px] text-companion-muted" aria-hidden="true" />
      </Tap>
      <ul>
        {s.answer ? null : (
          <li>
            <Tap tap="needs-question" onClick={() => act({ type: "root", screen: "inbox" })} className={row}>
              <CircleHelp className="h-[18px] w-[18px] shrink-0 text-companion-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] text-companion-fg">{QUESTION_TITLE}</span>
                <span className="block truncate text-[12px] text-companion-muted">
                  {t.agentQuestion} · {PROJECT} · {fmt(t.minAgo, { n: 7 })}
                </span>
              </span>
            </Tap>
          </li>
        )}
        {s.prCreated ? null : (
          <li>
            <Tap tap="needs-review" onClick={() => act({ type: "push", screen: "review" })} className={row}>
              <MessageSquareDiff className="h-[18px] w-[18px] shrink-0 text-companion-success" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] text-companion-fg">{REVIEW_ITEM_TITLE}</span>
                <span className="block truncate text-[12px] text-companion-muted">
                  {t.reviewReady} · {PROJECT} · {fmt(t.hoursAgo, { n: 2 })}
                </span>
              </span>
            </Tap>
          </li>
        )}
      </ul>
    </section>
  );
}

/** `_ComposeView`: the mark, a question, the project and model chips, and the composer. */
function HomeScreen(ctx: ScreenCtx): ScreenParts {
  const { t, act } = ctx;
  const chip =
    "flex min-h-[34px] items-center gap-[6px] rounded-[17px] border-[0.5px] border-companion-border bg-companion-surface-alt px-[12px] text-[14px] text-companion-fg";
  return {
    label: t.homeTitle,
    pushed: false,
    right: <LinkDot />,
    body: (
      <div className="flex h-full flex-col pt-[4px]">
        <div className="px-[16px]">
          <NeedsYouCard {...ctx} />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center px-[32px]">
          <BrandMark className="h-[15px] w-[66px]" />
          <h3 className="mt-[27px] text-center text-[26px] font-semibold leading-[1.2] tracking-[-0.6px] text-companion-fg">
            {t.homeTitle}
          </h3>
        </div>
      </div>
    ),
    footer: (
      <div className="px-[12px]">
        <div className="mb-[8px] flex flex-wrap justify-center gap-[8px]">
          <span className={chip}>
            <Folder className="h-[15px] w-[15px] text-companion-muted" aria-hidden="true" />
            <span className="max-w-[180px] truncate">{PROJECT}</span>
          </span>
          <Tap onClick={notInReplica(act)} className={chip}>
            <Sparkles className="h-[15px] w-[15px] text-companion-muted" aria-hidden="true" />
            Claude
            <ChevronDown className="-ml-[2px] h-[13px] w-[13px] text-companion-muted" aria-hidden="true" />
          </Tap>
        </div>
        <form
          className="flex min-h-[54px] items-center rounded-[26px] border-[0.5px] border-companion-border bg-companion-surface-alt py-[4px] pl-[16px] pr-[6px]"
          onSubmit={(e) => {
            e.preventDefault();
            act({ type: "toast", key: "notInReplica" });
          }}
        >
          <input
            aria-label={t.newMission}
            placeholder={t.homeComposer}
            className="min-w-0 flex-1 bg-transparent text-[17px] tracking-[-0.4px] text-companion-fg placeholder:text-companion-muted focus:outline-none"
          />
          <Tap
            type="submit"
            aria-label={t.send}
            className="ml-[6px] flex h-[38px] w-[38px] items-center justify-center rounded-full bg-companion-surface text-companion-muted"
          >
            <ArrowUp className="h-[20px] w-[20px]" aria-hidden="true" />
          </Tap>
        </form>
      </div>
    ),
  };
}

// ─── Inbox ──────────────────────────────────────────────────────────────────

/** `InboxRow`: lamp, kind and age, title, why, and its actions stacked; "more" at the far edge. */
function InboxRow({
  Icon,
  tone,
  kind,
  age,
  title,
  headline,
  more,
  onMore,
  children,
}: {
  Icon: typeof CircleHelp;
  tone: string;
  kind: string;
  age: string;
  title: string;
  headline?: string;
  more: string;
  onMore: () => void;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start rounded-[16px] border border-companion-border bg-companion-surface py-[12px] pl-[14px] pr-[6px]">
      <Icon className={cn("mr-[10px] mt-[3px] h-[18px] w-[18px] shrink-0", tone)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] text-companion-muted">
          <span className={cn("font-bold", tone)}>{kind}</span> · {age}
        </p>
        <p className="mt-[3px] line-clamp-2 text-[15px] font-semibold leading-[1.35] text-companion-fg">{title}</p>
        {headline ? <p className="mt-[3px] line-clamp-2 text-[13px] leading-[1.35] text-companion-muted">{headline}</p> : null}
        <div className="mt-[10px] flex flex-col items-start gap-[8px]">{children}</div>
      </div>
      <Tap aria-label={more} onClick={onMore} className="-mt-[6px] flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full text-companion-muted">
        <Ellipsis className="h-[22px] w-[22px]" aria-hidden="true" />
      </Tap>
    </li>
  );
}

function InboxScreen({ s, t, act }: ScreenCtx): ScreenParts {
  const count = needCount(s);
  return {
    label: t.inbox,
    pushed: false,
    title: <CenterTitle title={t.inbox} />,
    body:
      count === 0 ? (
        <div className="flex flex-col items-center px-[24px] pt-[96px] text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
          <CircleCheck className="h-[48px] w-[48px] text-companion-success" strokeWidth={1.5} aria-hidden="true" />
          <p className="mt-[12px] text-[18px] font-semibold text-companion-fg">{t.allClear}</p>
          <p className="mt-[6px] text-[14px] leading-[1.43] text-companion-muted">{t.allClearHint}</p>
        </div>
      ) : (
        <div className="pb-[24px]">
          <div className="flex items-center justify-between px-[18px] pb-[7px] pt-[14px] text-[12px] text-companion-muted">
            <span className="font-bold tracking-[0.4px]">{PROJECT}</span>
            <span className="tabular-nums">{count}</span>
          </div>
          <ul className="space-y-[10px] px-[12px]">
            {s.answer ? null : (
              <InboxRow
                Icon={CircleHelp}
                tone="text-companion-primary"
                kind={t.agentQuestion}
                age={fmt(t.minAgo, { n: 7 })}
                title={QUESTION_TITLE}
                more={t.moreActions}
                onMore={notInReplica(act)}
              >
                <Tap tap="answer" onClick={() => act({ type: "sheet", sheet: "answer" })} className={COMPACT_FILLED}>
                  <Reply className="h-[16px] w-[16px]" aria-hidden="true" />
                  {t.answer}
                </Tap>
              </InboxRow>
            )}
            {s.prCreated ? null : (
              <InboxRow
                Icon={MessageSquareDiff}
                tone="text-companion-success"
                kind={t.reviewReady}
                age={fmt(t.hoursAgo, { n: 2 })}
                title={REVIEW_ITEM_TITLE}
                more={t.moreActions}
                onMore={notInReplica(act)}
              >
                <Tap onClick={() => act({ type: "push", screen: "review" })} className={COMPACT_OUTLINED}>
                  <MessageSquareDiff className="h-[16px] w-[16px]" aria-hidden="true" />
                  {t.reviewChanges}
                </Tap>
                <Tap onClick={() => act({ type: "sheet", sheet: "confirmPr" })} className={COMPACT_FILLED}>
                  <Merge className="h-[16px] w-[16px]" aria-hidden="true" />
                  {t.createDraftPr}
                </Tap>
              </InboxRow>
            )}
          </ul>
        </div>
      ),
  };
}

// ─── Delivery review ────────────────────────────────────────────────────────

/** `DeliveryScreen`: the review packet in the app's body text, then the files, over a floating decision dock. */
function ReviewScreen({ s, t, act }: ScreenCtx): ScreenParts {
  const files = [
    { path: "src/auth/reset.ts", add: 22, del: 4 },
    { path: "src/auth/reset.test.ts", add: 9, del: 0 },
  ];
  const section = "px-[16px] pt-[14px]";
  return {
    label: REVIEW_TITLE,
    pushed: true,
    title: (
      <CenterTitle
        title={REVIEW_TITLE}
        sub={s.prCreated ? t.prOpen : t.readyForReview}
        subTone="text-companion-success"
      />
    ),
    body: (
      <div className="pb-[24px] text-[14px] leading-[1.43] text-companion-fg">
        <div className="flex items-center gap-[8px] px-[16px] pt-[14px]">
          <span className="h-[10px] w-[10px] rounded-full bg-companion-success" aria-hidden="true" />
          <span className="flex-1 font-bold text-companion-success">{s.prCreated ? t.prOpen : t.readyForReview}</span>
          <span className="tabular-nums text-companion-muted">1/1</span>
        </div>
        <p className="truncate px-[16px] pt-[6px] font-mono text-[12px] text-companion-muted">
          {REVIEW_BRANCH} → main
        </p>
        <dl>
          <div className={section}>
            <SectionLabel>{t.specs}</SectionLabel>
            <dd className="mt-[6px]">• {t.reviewSpec}</dd>
          </div>
          <div className={section}>
            <SectionLabel>{t.whatChanged}</SectionLabel>
            <dd className="mb-[4px] mt-[6px]">{t.reviewWhat}</dd>
          </div>
          <div className={section}>
            <SectionLabel>{t.howChecked}</SectionLabel>
            <dd className="mt-[6px]">• {t.verificationPassed}</dd>
            <dd>• {t.testFilesChanged}</dd>
          </div>
          <div className={section}>
            <SectionLabel>{t.lookAt}</SectionLabel>
            <dd className="mt-[6px]">• {t.reviewLook}</dd>
            <dd>{t.oneCheckHuman}</dd>
          </div>
          <div className={section}>
            <SectionLabel>{t.merge}</SectionLabel>
            <dd className="mt-[6px] flex items-center gap-[6px]">
              <Merge className="h-[16px] w-[16px] shrink-0 text-companion-muted" aria-hidden="true" />
              {t.mergesCleanly}
            </dd>
          </div>
        </dl>
        <SectionLabel className="px-[16px] pb-[6px] pt-[18px]">
          {t.filesChanged} · 2&nbsp;&nbsp;+31 −4
        </SectionLabel>
        <ul>
          {files.map((f, i) => (
            <li key={f.path}>
              <Tap
                tap={`file-${i}`}
                aria-expanded={i === 0 ? s.diffOpen : undefined}
                aria-label={fmt(t.showDiff, { file: f.path })}
                onClick={i === 0 ? () => act({ type: "toggleDiff" }) : notInReplica(act)}
                className="flex h-[48px] w-full items-center gap-[16px] px-[16px] text-left"
              >
                <FilePenLine className="h-[18px] w-[18px] shrink-0 text-companion-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-companion-fg">{f.path}</span>
                <span className="text-[12px] tabular-nums text-companion-muted">
                  +{f.add} −{f.del}
                </span>
              </Tap>
              {i === 0 && s.diffOpen ? (
                <pre className="mb-[6px] overflow-hidden py-[8px] font-mono text-[12.5px] leading-[1.45] text-companion-fg motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-300">
                  <div className="truncate bg-companion-surface-alt px-[12px] py-[4px] text-companion-muted">@@ -18,4 +18,6 @@</div>
                  {DIFF.map((line, n) => (
                    <div
                      key={n}
                      className={cn(
                        "truncate px-[12px]",
                        line.sign === "+" && "bg-companion-success/[0.12]",
                        line.sign === "-" && "bg-companion-danger/[0.12]",
                      )}
                    >
                      <span aria-hidden="true">{line.sign}</span>
                      {line.text}
                    </div>
                  ))}
                </pre>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    ),
    footer: (
      <div className="px-[16px] pb-[12px] pt-[6px]">
        {s.prCreated ? (
          <div className="flex min-h-[40px] items-center gap-[8px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
            <CircleCheck className="h-[20px] w-[20px] shrink-0 text-companion-success" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-[14px] font-semibold text-companion-fg">{t.createPr}</span>
            <Tap onClick={() => act({ type: "back" })} className="h-[40px] shrink-0 rounded-full px-[12px] text-[14px] font-medium text-companion-primary">
              {t.backToMission}
            </Tap>
          </div>
        ) : (
          <>
            <PrimaryButton tap="create-pr" onClick={() => act({ type: "sheet", sheet: "confirmPr" })}>
              {t.createPr}
            </PrimaryButton>
            <OutlineButton onClick={notInReplica(act)} className="mt-[8px]">
              {t.requestChanges}
            </OutlineButton>
          </>
        )}
      </div>
    ),
  };
}

export const CONFIRM_BRANCH = REVIEW_BRANCH;
export const PR_ID = PR_NUMBER;

// ─── Mission ────────────────────────────────────────────────────────────────

/**
 * A chat bubble (`MissionContent._bubble`): the agent's in the raised grey, the
 * person's a touch lighter, each with its speaker-side corner tucked in.
 */
const USER_TINT = "shadow-[inset_0_0_0_999px_hsl(var(--companion-fg)/0.1)]";

function Bubble({ role, children, className }: { role: "user" | "agent"; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "w-fit max-w-[84%] rounded-[20px] bg-companion-surface-alt px-[14px] pb-[10px] pt-[9px] text-[17px] leading-[1.35] tracking-[-0.4px] text-companion-fg",
        role === "user" ? cn("ml-auto rounded-br-[6px]", USER_TINT) : "rounded-bl-[6px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

function InlineCode({ children }: { children: ReactNode }) {
  return <code className="rounded-[3px] bg-companion-muted/[0.16] font-mono text-[14px] tracking-normal">{children}</code>;
}

/** Under each agent turn: copy it, branch from it, and when it was said. */
function TurnTools({ t, act }: Pick<ScreenCtx, "t" | "act">) {
  const tool = "flex h-[32px] w-[36px] items-center justify-center rounded-full";
  return (
    <div className="flex items-center pb-[6px] pl-[2px] text-companion-muted">
      <Tap aria-label={t.copy} onClick={notInReplica(act)} className={tool}>
        <Copy className="h-[17px] w-[17px]" aria-hidden="true" />
      </Tap>
      <Tap aria-label={t.branchHere} onClick={notInReplica(act)} className={tool}>
        <Split className="h-[17px] w-[17px]" aria-hidden="true" />
      </Tap>
      <span className="ml-[4px] text-[11px] tabular-nums">10:42</span>
    </div>
  );
}

/** A fenced command in a turn (`MissionCodeBlock`): its label, the code on one line. */
function CodeBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="my-[8px] overflow-hidden rounded-[12px] border border-companion-muted/20 bg-companion-bg tracking-normal">
      <p className="flex h-[34px] items-center px-[14px] text-[12.5px] font-semibold text-companion-muted">{label}</p>
      <div className="h-px bg-companion-muted/[0.14]" aria-hidden="true" />
      <pre className="overflow-hidden whitespace-nowrap pb-[14px] pl-[14px] pr-[28px] pt-[12px] font-mono text-[13px] leading-[1.5] text-companion-fg">
        {children}
      </pre>
    </div>
  );
}

/** The delivery card (`MissionCard`, kind `delivery`): the info accent, whatever the state. */
function ImplementationCard({ s, t }: Pick<ScreenCtx, "s" | "t">) {
  const ready = s.mission.storefrontReady;
  const tag = "rounded-[8px] bg-companion-surface-alt px-[9px] py-[5px] text-[12px] text-companion-muted";
  return (
    <article
      aria-label={t.implementation}
      className="overflow-hidden rounded-[20px] border border-companion-info/[0.32] bg-companion-surface shadow-[0_4px_16px_rgb(0_0_0/0.04)]"
    >
      <header className="flex items-center gap-[10px] bg-gradient-to-r from-companion-info/20 to-companion-info/[0.04] px-[14px] py-[12px]">
        <span className="flex h-[32px] w-[32px] items-center justify-center rounded-[10px] bg-companion-surface">
          <Network className={cn("h-[18px] w-[18px]", INFO_TEXT)} aria-hidden="true" />
        </span>
        <h4 className="text-[15px] font-bold text-companion-fg">{t.implementation}</h4>
      </header>
      <div className="px-[16px] pb-[16px] pt-[14px] text-[14px] leading-[1.43]">
        <p className={cn("mb-[12px] flex items-center gap-[8px] font-bold", INFO_TEXT)}>
          {ready ? (
            <CircleDot className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <CircleEllipsis className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
          {ready ? t.readyForReview : t.inProgress}
        </p>
        <p className="flex flex-wrap gap-[6px]">
          <span className={tag}>Rail 1</span>
          <span className={tag}>#16</span>
        </p>
        <ul>
          {[
            { repo: "Storefront", status: ready ? t.readyForReview : t.inProgress },
            { repo: "Checkout API", status: t.readyForReview },
          ].map((r) => (
            <li key={r.repo} className="flex items-start gap-[8px] pt-[12px]">
              <Folder className="mt-[1px] h-[17px] w-[17px] shrink-0 text-companion-muted" aria-hidden="true" />
              <span className="flex-1 text-companion-fg">{r.repo}</span>
              <span className="max-w-[50%] text-[12px] text-companion-fg">{r.status}</span>
            </li>
          ))}
        </ul>
        <p className="mt-[14px] text-[12px] leading-[1.4] text-companion-muted">{t.reviewOnDesktop}</p>
      </div>
    </article>
  );
}

function MissionConversation({ s, t, act }: ScreenCtx) {
  const m = s.mission;
  const end = useRef<HTMLDivElement>(null);
  const streamed = m.stream ? Array.from(t[m.stream.key]) : null;
  const shownChars = m.stream && streamed ? Math.min(streamed.length, m.stream.shown * streamStep(streamed.length)) : 0;
  const scrollKey = `${m.turns.length}:${m.queued ? 1 : 0}:${m.working ? 1 : 0}:${shownChars >> 4}`;

  useEffect(() => {
    const node = end.current;
    const scroller = node?.closest("[data-scroll]") as HTMLElement | null;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [scrollKey]);

  return (
    <div className="space-y-[6px] px-[14px] pb-[12px] pt-[12px]">
      <Bubble role="user">{t.userAsk}</Bubble>
      <div className="h-[6px]" aria-hidden="true" />
      <Bubble role="agent">
        <p>{t.agentDone}</p>
        <CodeBlock label={t.command}>npm run test -- checkout/payment.test.ts</CodeBlock>
        <p>
          {t.agentFile.split("{file}")[0]}
          <InlineCode>src/checkout/payment.ts</InlineCode>
          {t.agentFile.split("{file}")[1]}
        </p>
      </Bubble>
      <TurnTools t={t} act={act} />
      <div className="py-[4px]">
        <ImplementationCard s={s} t={t} />
      </div>
      {m.turns.map((turn) => (
        <div key={turn.id} className="pt-[6px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
          <Bubble role={turn.role}>{turn.key ? t[turn.key] : turn.text}</Bubble>
          {turn.role === "agent" ? <TurnTools t={t} act={act} /> : null}
        </div>
      ))}
      {m.stream && streamed ? (
        <Bubble role="agent">{streamed.slice(0, shownChars).join("")}</Bubble>
      ) : m.working ? (
        <Bubble role="agent" className="text-companion-muted">
          {t.thinking}
        </Bubble>
      ) : null}
      {m.queued ? (
        <div className="flex flex-col items-end pb-[6px] pt-[6px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
          <Tap
            tap="queued"
            onClick={() => act({ type: "sheet", sheet: "queued" })}
            onDoubleClick={() => act({ type: "steerNow" })}
            className="max-w-[84%] rounded-[20px] rounded-br-[6px] bg-companion-surface-alt/60 px-[14px] pb-[10px] pt-[9px] text-left text-[17px] leading-[1.35] tracking-[-0.4px] text-companion-muted shadow-[inset_0_0_0_999px_hsl(var(--companion-fg)/0.06)]"
          >
            {m.queued.key ? t[m.queued.key] : m.queued.text}
          </Tap>
          <span className="mr-[6px] mt-[3px] flex items-center gap-[4px] text-[11px] text-companion-warning">
            <Clock3 className="h-[12px] w-[12px]" aria-hidden="true" />
            {t.queued}
          </span>
        </div>
      ) : null}
      <div className="flex justify-center py-[6px]">
        <span className="flex max-w-full items-center gap-[6px] rounded-full bg-companion-surface-alt px-[12px] py-[6px] text-[12px] text-companion-muted">
          <CirclePlay className={cn("h-[14px] w-[14px] shrink-0", INFO_TEXT)} aria-hidden="true" />
          <span className="truncate">npm run dev -- --host · Storefront</span>
        </span>
      </div>
      <div ref={end} />
    </div>
  );
}

/** One pill: attach inside on the left, the text, send (or stop) inside on the right. */
function MissionComposer({ s, t, act }: ScreenCtx) {
  const m = s.mission;
  const text = draftText(m.draft, t);
  const hasText = text.trim().length > 0;
  const line = "flex h-[40px] w-[40px] shrink-0 items-center justify-center";
  const circle = "flex h-[36px] w-[36px] items-center justify-center rounded-full";
  return (
    <form
      className="mx-[12px] flex min-h-[48px] items-center rounded-[24px] border-[0.5px] border-companion-border bg-companion-surface-alt p-[4px]"
      onSubmit={(e) => {
        e.preventDefault();
        act({ type: "send" });
      }}
    >
      <Tap aria-label={t.attach} onClick={notInReplica(act)} className={cn(line, "rounded-full text-companion-muted")}>
        <Plus className="h-[24px] w-[24px]" strokeWidth={1.6} aria-hidden="true" />
      </Tap>
      <input
        data-tap="composer"
        aria-label={t.missionComposer.replace("…", "")}
        placeholder={t.missionComposer}
        value={text}
        onChange={(e) => act({ type: "draft", text: e.target.value })}
        className="min-w-0 flex-1 bg-transparent text-[17px] tracking-[-0.4px] text-companion-fg placeholder:text-companion-muted focus:outline-none"
      />
      {!hasText && m.working ? (
        <Tap aria-label={t.stop} onClick={() => act({ type: "stop" })} className={line}>
          <span className={cn(circle, "bg-companion-danger text-companion-on-danger")}>
            <Square className="h-[13px] w-[13px] fill-current" aria-hidden="true" />
          </span>
        </Tap>
      ) : hasText ? (
        <Tap tap="send" type="submit" aria-label={t.send} className={line}>
          <span className={cn(circle, "bg-companion-primary text-companion-on-primary")}>
            <ArrowUp className="h-[19px] w-[19px]" aria-hidden="true" />
          </span>
        </Tap>
      ) : (
        <span className={line}>
          <span className={cn(circle, "text-companion-muted")}>
            <ArrowUp className="h-[19px] w-[19px]" aria-hidden="true" />
          </span>
        </span>
      )}
    </form>
  );
}

/** Context ring + "…": the header pill of a mission (`MissionHeaderPill`). */
function MissionPill({ s, t, act, forward }: ScreenCtx & { forward: number }) {
  return (
    <div className={cn("flex h-[44px] items-center gap-[2px] rounded-full bg-companion-surface-alt px-[4px]", FLOAT)}>
      <span
        role="img"
        aria-label={fmt(t.contextUsed, { n: 38 })}
        className="flex h-[36px] w-[36px] items-center justify-center"
      >
        <svg viewBox="0 0 24 24" className={cn("h-[20px] w-[20px]", s.mission.working && "motion-safe:animate-spin [animation-duration:2.4s]")} aria-hidden="true">
          <circle cx="12" cy="12" r="9" className="fill-none stroke-companion-fg/15" strokeWidth="2.6" />
          <circle cx="12" cy="12" r="9" className="fill-none stroke-companion-fg/80" strokeWidth="2.6" strokeDasharray="56.5" strokeDashoffset="35" strokeLinecap="round" />
        </svg>
      </span>
      <Tap
        tap="mission-actions"
        aria-label={t.missionActions}
        onClick={() => act({ type: "sheet", sheet: "missionActions" })}
        className="relative flex h-[36px] w-[36px] items-center justify-center rounded-full text-companion-fg"
      >
        <Ellipsis className="h-[20px] w-[20px] transition-opacity" style={{ opacity: 1 - forward }} aria-hidden="true" />
        <ChevronRight className="absolute h-[22px] w-[22px]" style={{ opacity: forward }} aria-hidden="true" />
      </Tap>
    </div>
  );
}

function MissionScreen(ctx: ScreenCtx & { forward: number }): ScreenParts {
  const { t } = ctx;
  return {
    label: MISSION_TITLE,
    pushed: false,
    titleAlign: "left",
    title: (
      <div className="min-w-0">
        <h3 className="truncate text-[17px] font-semibold tracking-[-0.4px] text-companion-fg">{MISSION_TITLE}</h3>
        <p className="truncate text-[12px] text-companion-muted">{PROJECT} · Claude · Sonnet</p>
      </div>
    ),
    right: <MissionPill {...ctx} />,
    body: (
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 bg-companion-bg">
          {/* `_ActivityBar`: the apps the mission started, as a slim live bar. */}
          <div className={cn("flex items-center gap-[8px] bg-companion-info/[0.12] px-[16px] py-[7px] text-[13px]", INFO_TEXT)}>
            <span className="h-[8px] w-[8px] shrink-0 rounded-full bg-current motion-safe:animate-pulse" aria-hidden="true" />
            <span className="shrink-0 font-semibold">{t.appRunning}</span>
            <span aria-hidden="true">·</span>
            <span className="min-w-0 flex-1 truncate">192.168.1.20:5173/</span>
            <ChevronRight className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
          </div>
        </div>
        <MissionConversation {...ctx} />
      </div>
    ),
    footer: (
      <div className="pt-[6px]">
        <MissionComposer {...ctx} />
        <Sections {...ctx} />
      </div>
    ),
  };
}

// ─── Board ──────────────────────────────────────────────────────────────────

/** A zone's heading (`_RailsHeader`): 12-pt bold capitals. */
const ZONE_LABEL = "text-[12px] font-bold uppercase tracking-[1px] text-companion-muted";
/** The app's `Card`: the surface, a hairline and 16-pt corners. */
const CARD = "rounded-[16px] border border-companion-border bg-companion-surface";

function BoardScreen(ctx: ScreenCtx): ScreenParts {
  const { s, t, act } = ctx;
  const specs = [
    { id: 19, title: "Redesign the onboarding checklist", prio: t.medium, flow: true, status: "info" as const },
    { id: 16, title: "Add Apple Pay to the checkout flow", prio: t.high, flow: false, status: "muted" as const },
    { id: 17, title: "Search: typo tolerance for product names", prio: t.medium, flow: false, status: "muted" as const },
    { id: 18, title: "Nightly job to prune abandoned carts", prio: t.low, flow: false, status: "muted" as const },
  ];
  const count = "rounded-[10px] bg-companion-primary/[0.16] px-[7px] py-[1px] text-[11px] font-bold";
  return {
    label: `${PROJECT} · ${t.board}`,
    pushed: false,
    title: <CenterTitle title={PROJECT} />,
    right: (
      <RoundButton tap="project-options" label={t.projectOptions} onClick={() => act({ type: "sheet", sheet: "options" })}>
        <Ellipsis className="h-[20px] w-[20px]" aria-hidden="true" />
      </RoundButton>
    ),
    body: (
      <div className="px-[12px] pt-[10px]">
        <Segmented
          label={t.board}
          value={s.boardTab}
          onChange={(tab) => act({ type: "boardTab", tab })}
          options={[
            { id: "specs", label: t.specs },
            { id: "rails", label: t.rails },
          ]}
        />
        {s.boardTab === "specs" ? (
          <div key="specs" className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
            <div className="flex h-[44px] items-center justify-between px-[4px] pt-[6px]">
              <span className={cn("flex items-center gap-[8px]", ZONE_LABEL)}>
                {t.specs}
                <span className={cn(count, "tracking-normal text-companion-fg")}>4</span>
              </span>
              <Tap aria-label={t.addSpec} onClick={notInReplica(act)} className="rounded-full text-companion-primary">
                <CirclePlus className="h-[24px] w-[24px]" strokeWidth={1.6} aria-hidden="true" />
              </Tap>
            </div>
            {/* Material `TabBar`: 14-pt medium labels, a 3-pt indicator under the current one. */}
            <div className="flex border-b border-companion-border text-[14px] font-medium" role="presentation">
              <span className="relative flex h-[46px] flex-1 items-center justify-center gap-[6px] text-companion-primary">
                {t.todo} <span className={count}>4</span>
                <span className="absolute bottom-0 left-1/2 h-[3px] w-[72px] -translate-x-1/2 rounded-t-[3px] bg-companion-primary" aria-hidden="true" />
              </span>
              <span className="flex h-[46px] flex-1 items-center justify-center gap-[6px] text-companion-muted">
                {t.done} <span className={count}>3</span>
              </span>
            </div>
            <ul className="space-y-[12px] pt-[14px]">
              {specs.map((spec) => (
                <li key={spec.id}>
                  <Tap
                    onClick={notInReplica(act)}
                    className={cn("flex min-h-[56px] w-full items-center gap-[16px] px-[16px] py-[8px] text-left", CARD)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-[16px] leading-[1.5] text-companion-fg">
                        #{spec.id} · {spec.title}
                      </span>
                      <span className="mt-[2px] flex flex-wrap items-center gap-x-[8px] gap-y-[4px] text-[12px] text-companion-muted">
                        {spec.flow ? (
                          <span className="inline-flex items-center gap-[4px] rounded-[20px] bg-companion-secondary/[0.16] px-[8px] py-[3px] text-[11px] font-semibold leading-[1.3] text-companion-secondary">
                            <Waves className="h-[12px] w-[12px]" aria-hidden="true" />
                            {t.inFlow}
                          </span>
                        ) : null}
                        {spec.prio}
                      </span>
                    </span>
                    <StatusChip tone={spec.status}>{spec.status === "info" ? t.inProgress : t.todo}</StatusChip>
                  </Tap>
                </li>
              ))}
            </ul>
          </div>
        ) : ctx.access ? (
          <div className="space-y-4 py-6">
            <p className={cn(CARD, "p-4")}>Spec #16 · Supervisor · {t.inProgress}</p>
            <p className={cn(CARD, "p-4")}>Spec #9 · Supervisor · {t.failed}</p>
            <p>{ctx.access}</p>
          </div>
        ) : (
          <div key="rails" className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
            <p className={cn("px-[4px] pb-[6px] pt-[20px]", ZONE_LABEL)}>{t.rails}</p>
            <ul className="space-y-[12px] pt-[6px]">
              {[
                { name: "Rail 1", engine: "implement · claude", specs: [16, 17] },
                { name: "Rail 2", engine: "implement · codex", specs: [18] },
              ].map((rail) => (
                <li key={rail.name} className={cn("pb-[12px] pl-[16px] pr-[12px] pt-[12px]", CARD)}>
                  <div className="flex items-center gap-[8px]">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold leading-[1.43] text-companion-fg">{rail.name}</span>
                      <span className="block text-[12px] text-companion-muted">{rail.engine}</span>
                    </span>
                    <Tap
                      onClick={notInReplica(act)}
                      className={cn("shrink-0 rounded-full bg-companion-primary px-[24px] text-companion-on-primary", M3_BUTTON)}
                    >
                      {t.launch}
                    </Tap>
                  </div>
                  <p className="mt-[10px] flex flex-wrap gap-[6px]">
                    {rail.specs.map((id) => (
                      <span
                        key={id}
                        className="rounded-[20px] border border-companion-primary/40 bg-companion-primary/[0.16] px-[10px] py-[4px] text-[12px] font-semibold leading-[1.3] text-companion-primary"
                      >
                        #{id}
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
            <OutlineButton onClick={notInReplica(act)} className={cn("mt-[14px] gap-[8px]", M3_BUTTON)}>
              <Play className="h-[18px] w-[18px] fill-current" aria-hidden="true" />
              {fmt(t.launchAll, { n: 2 })}
            </OutlineButton>
          </div>
        )}
      </div>
    ),
    footer: <Sections {...ctx} />,
  };
}

// ─── Analytics ──────────────────────────────────────────────────────────────

const ANALYTICS = {
  7: { spend: "$18.42", runs: "23", tokens: "4.1M", avg: "$0.80", fail: "9%", bars: [0.35, 0.6, 0.45, 0.9, 0.7, 0.3, 0.55] },
  30: { spend: "$71.06", runs: "94", tokens: "16.8M", avg: "$0.76", fail: "6%", bars: [0.5, 0.75, 0.6, 0.8, 0.65, 0.9, 0.7] },
  90: { spend: "$203.90", runs: "281", tokens: "49.2M", avg: "$0.73", fail: "6%", bars: [0.6, 0.55, 0.8, 0.7, 0.95, 0.75, 0.85] },
} as const;

/** `AnalyticsTab`: the period, the spend hero, four KPI tiles and the daily chart. */
function AnalyticsScreen(ctx: ScreenCtx): ScreenParts {
  const { s, t, act } = ctx;
  const d = ANALYTICS[s.range];
  const tiles = [
    { label: t.runs, value: d.runs, Icon: CirclePlay, tone: "text-companion-primary" },
    { label: t.tokens, value: d.tokens, Icon: Zap, tone: "text-companion-secondary" },
    { label: t.avgPerRun, value: d.avg, Icon: Coins, tone: "text-companion-primary" },
    { label: t.failureRate, value: d.fail, Icon: HeartPulse, tone: "text-companion-danger" },
  ];
  return {
    label: t.analytics,
    pushed: false,
    title: <CenterTitle title={t.analytics} />,
    body: (
      <div className="px-[12px] pt-[10px]">
        <Segmented
          label={t.analytics}
          value={String(s.range) as "7" | "30" | "90"}
          onChange={(range) => act({ type: "range", range: Number(range) as 7 | 30 | 90 })}
          options={(["7", "30", "90"] as const).map((r) => ({ id: r, label: fmt(t.days, { n: r }) }))}
        />
        <div className="mt-[14px] rounded-[24px] border border-companion-primary/25 bg-gradient-to-br from-companion-primary/[0.18] to-companion-secondary/[0.08] p-[22px]">
          <p className="flex items-center gap-[8px] text-[14px] text-companion-fg">
            <Sparkles className="h-[20px] w-[20px] text-companion-primary" aria-hidden="true" />
            {t.aiSpend}
          </p>
          <p className="mt-[14px] text-[44px] font-extrabold leading-[1.1] tracking-[-1.5px] tabular-nums text-companion-fg">{d.spend}</p>
          <p className="mt-[12px] text-[12px] text-companion-muted">{fmt(t.lastDays, { n: s.range })}</p>
        </div>
        <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
          {tiles.map(({ label, value, Icon, tone }) => (
            <div key={label} className="rounded-[18px] border border-companion-border bg-companion-surface p-[16px]">
              <Icon className={cn("h-[20px] w-[20px]", tone)} aria-hidden="true" />
              <p className="mt-[12px] text-[23px] font-extrabold leading-[1.2] tabular-nums text-companion-fg">{value}</p>
              <p className="mt-[4px] truncate text-[12px] text-companion-muted">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-[14px] rounded-[18px] border border-companion-border bg-companion-surface p-[16px]">
          <p className="text-[16px] font-bold text-companion-fg">{t.dailyActivity}</p>
          <p className="text-[12px] text-companion-muted">{fmt(t.activityUsage, { n: s.range })}</p>
          <div className="mt-[12px] flex h-[96px] items-end gap-[6px]" aria-hidden="true">
            {d.bars.map((h, i) => (
              <span
                key={i}
                className={cn(
                  "h-full flex-1 origin-bottom rounded-t-[5px] transition-transform duration-500 ease-out",
                  i === d.bars.length - 1 ? "bg-companion-primary" : "bg-companion-primary/20",
                )}
                style={{ transform: `scaleY(${h})` }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    footer: <Sections {...ctx} />,
  };
}

// ─── Jobs ───────────────────────────────────────────────────────────────────

/** `JobHistoryScreen`: one card per run, the live one marked with a bolt. */
function JobsScreen({ t, act }: ScreenCtx): ScreenParts {
  const rows = [
    { id: "run16", cmd: "/specrails:implement #16 --yes", sub: "—", tone: "info" as const, label: t.running, onClick: () => act({ type: "root", screen: "mission" }) },
    { id: "run15", cmd: "/specrails:implement #15 --yes", sub: "$1.83", tone: "success" as const, label: t.done, onClick: notInReplica(act) },
    { id: "run7", cmd: "/specrails:implement #7 --yes", sub: "$2.41", tone: "success" as const, label: t.done, onClick: notInReplica(act) },
    { id: "failed", cmd: "loop: Intent → Spec #9", sub: "$0.404", tone: "danger" as const, label: t.failed, onClick: () => act({ type: "push", screen: "run" }) },
  ];
  return {
    label: t.executionHistory,
    pushed: true,
    title: <CenterTitle title={t.executionHistory} />,
    body: (
      <ul className="space-y-[12px] px-[12px] pt-[14px]">
        {rows.map((r) => (
          <li key={r.id}>
            <Tap
              tap={`job-${r.id}`}
              onClick={r.onClick}
              className={cn("flex min-h-[64px] w-full items-center gap-[16px] px-[16px] py-[8px] text-left", CARD)}
            >
              {r.tone === "info" ? <Zap className={cn("h-[24px] w-[24px] shrink-0", INFO_TEXT)} aria-hidden="true" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] leading-[1.5] text-companion-fg">{r.cmd}</span>
                <span className="block text-[12px] tabular-nums text-companion-muted">{r.sub}</span>
              </span>
              <StatusChip tone={r.tone}>{r.label}</StatusChip>
            </Tap>
          </li>
        ))}
      </ul>
    ),
  };
}

// ─── Failed run ─────────────────────────────────────────────────────────────

type StepState = "done" | "blocked" | "running";

/** `_StepIcon` on iOS: a filled status circle, or the activity indicator while the step runs. */
function StepIcon({ state }: { state: StepState }) {
  const disc = "flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full text-companion-surface";
  if (state === "running") {
    return <LoaderCircle className="h-[20px] w-[20px] shrink-0 text-companion-muted motion-safe:animate-spin" aria-hidden="true" />;
  }
  return state === "done" ? (
    <span className={cn(disc, "bg-companion-success")}>
      <Check className="h-[12px] w-[12px]" strokeWidth={3.2} aria-hidden="true" />
    </span>
  ) : (
    <span className={cn(disc, "bg-companion-warning text-[14px] font-bold leading-none")} aria-hidden="true">
      !
    </span>
  );
}

/** `JobDetailScreen`: what happened (and what the run lets you do), its numbers, then Summary | Log. */
function RunScreen({ s, t, act }: ScreenCtx): ScreenParts {
  const resumed = s.run === "resumed";
  const steps: { name: string; desc: string; time: string; lines: number; state: StepState }[] = [
    { name: "derive", desc: t.stepDerive, time: "38s", lines: 12, state: "done" },
    { name: "tag", desc: t.stepTag, time: "52s", lines: 7, state: "done" },
    { name: "check", desc: resumed ? fmt(t.lines, { n: 4 }) : t.blockedAtCheck, time: resumed ? "" : "4s", lines: resumed ? 4 : 3, state: resumed ? "running" : "blocked" },
  ];
  const log = ["no test script or verify command", resumed ? "resumed with the same spec…" : "step_blocked: check"];
  const outlined = cn("mt-[8px]", M3_BUTTON);
  const compact = "h-[32px] w-auto px-[16px] text-[14px]";
  return {
    label: "Intent → Spec #9",
    pushed: true,
    title: (
      <CenterTitle
        title="Intent → Spec #9"
        sub={resumed ? `${t.running} · 2m 9s · $0.404` : `${t.failed} · 2m 4s · $0.404`}
        subTone={resumed ? INFO_TEXT : "text-companion-danger"}
      />
    ),
    right: (
      <Tap aria-label={t.runActions} onClick={notInReplica(act)} className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-companion-primary">
        <Ellipsis className="h-[22px] w-[22px]" aria-hidden="true" />
      </Tap>
    ),
    body: (
      <div className="px-[16px] pb-[24px] pt-[12px]">
        {resumed ? (
          <section
            key="resumed"
            className="rounded-[16px] border border-companion-info/30 bg-companion-info/10 p-[16px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
          >
            <h4 className="flex items-center gap-[10px] text-[17px] font-bold text-companion-fg">
              <CirclePlay className={cn("h-[22px] w-[22px] shrink-0", INFO_TEXT)} aria-hidden="true" />
              {fmt(t.runningStep, { n: 3 })}
            </h4>
          </section>
        ) : (
          <section className="rounded-[16px] border border-companion-danger/30 bg-companion-danger/10 p-[16px]">
            <h4 className="flex items-center gap-[10px] text-[17px] font-bold text-companion-fg">
              <CircleX className="h-[22px] w-[22px] shrink-0 text-companion-danger" aria-hidden="true" />
              {t.stoppedAtCheck}
            </h4>
            <p className="mt-[8px] text-[15px] leading-[1.35] text-companion-fg">{t.stoppedWhy}</p>
            <div className="flex flex-wrap gap-[8px] pt-[12px]">
              <OutlineButton onClick={() => act({ type: "runTab", tab: "log" })} className={compact}>
                {t.showInLog}
              </OutlineButton>
              <OutlineButton onClick={notInReplica(act)} className={compact}>
                {t.whyStopped}
              </OutlineButton>
            </div>
            <PrimaryButton tap="run-continue" onClick={() => act({ type: "continueRun" })} className={cn("mt-[14px]", M3_BUTTON)}>
              {t.continue}
            </PrimaryButton>
            <p className="pt-[6px] text-center text-[13px] text-companion-muted">{t.continueHint}</p>
            <OutlineButton onClick={notInReplica(act)} className={outlined}>{t.continueWithInstruction}</OutlineButton>
            <OutlineButton onClick={notInReplica(act)} className={outlined}>{t.continueToReview}</OutlineButton>
            <OutlineButton onClick={notInReplica(act)} className={outlined}>{t.startOver}</OutlineButton>
          </section>
        )}
        <dl className="flex flex-wrap gap-x-[22px] gap-y-[10px] pt-[14px]">
          {[
            [t.cost, "$0.404"],
            [t.duration, resumed ? "2m 9s" : "2m 4s"],
            [t.model, "Codex"],
            [t.steps, "3"],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="truncate text-[12px] text-companion-muted">{k}</dt>
              <dd className="mt-[2px] text-[15px] font-semibold tabular-nums text-companion-fg">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-[14px]">
          <Segmented
            label="Intent → Spec #9"
            value={s.runTab}
            onChange={(tab) => act({ type: "runTab", tab })}
            options={[
              { id: "summary", label: t.summary },
              { id: "log", label: t.log },
            ]}
          />
        </div>
        {s.runTab === "summary" ? (
          <ol className="mt-[20px] overflow-hidden rounded-[12px] bg-companion-surface">
            {steps.map((step, i) => (
              <li key={step.name} className="relative flex min-h-[44px] items-center gap-[12px] px-[16px] py-[8px]">
                {i > 0 ? <span className="absolute left-[56px] right-0 top-0 h-[0.5px] bg-companion-border" aria-hidden="true" /> : null}
                <StepIcon state={step.state} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold tracking-[-0.4px] text-companion-fg">{step.name}</span>
                  <span
                    className={cn(
                      "line-clamp-2 text-[13px] leading-[1.35]",
                      step.state === "blocked" ? "text-companion-warning" : "text-companion-muted",
                    )}
                  >
                    {step.desc}
                  </span>
                </span>
                <span className="text-[13px] tabular-nums text-companion-muted">{step.time}</span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-[12px]">
            <p className="flex h-[40px] items-center justify-end px-[12px] text-[14px] font-medium text-companion-primary">{t.expandAll}</p>
            <ol className="space-y-[8px]">
              {steps.map((step, i) => (
                <li key={step.name} className="rounded-[14px] bg-companion-surface">
                  <div className="flex items-center gap-[10px] py-[12px] pl-[14px] pr-[12px]">
                    <StepIcon state={step.state} />
                    <span className="min-w-0 flex-1 truncate text-[16px] font-semibold text-companion-fg">{step.name}</span>
                    <span className="text-[13px] tabular-nums text-companion-muted">
                      {[step.time, fmt(t.lines, { n: step.lines })].filter(Boolean).join(" · ")}
                    </span>
                    <ChevronRight
                      className={cn("h-[16px] w-[16px] text-companion-muted", i === steps.length - 1 && "rotate-90")}
                      aria-hidden="true"
                    />
                  </div>
                  {i === steps.length - 1 ? (
                    <pre className="overflow-hidden px-[14px] pb-[12px] font-mono text-[12.5px] leading-[1.6] text-companion-muted">
                      {log.map((line) => (
                        <div key={line} className={cn("truncate", line.startsWith("step_blocked") && "text-companion-warning")}>
                          {line}
                        </div>
                      ))}
                    </pre>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    ),
  };
}

export function screenParts(id: ScreenId, ctx: ScreenCtx & { forward: number }): ScreenParts {
  switch (id) {
    case "home":
      return HomeScreen(ctx);
    case "inbox":
      return InboxScreen(ctx);
    case "review":
      return ReviewScreen(ctx);
    case "mission":
      return MissionScreen(ctx);
    case "board":
      return BoardScreen(ctx);
    case "analytics":
      return AnalyticsScreen(ctx);
    case "jobs":
      return JobsScreen(ctx);
    case "run":
      if (!ctx.access) return RunScreen(ctx);
      return {
        label: "Desktop",
        title: "Desktop",
        pushed: true,
        body: (
          <div className="space-y-5 px-6 py-10 text-[18px]">
            <h4 className="font-semibold text-companion-danger">Spec #9 · {ctx.t.failed}</h4>
            <p>{ctx.access}</p>
          </div>
        ),
      };
  }
}

// Icons used by the shell's menu and sheets.
export { Briefcase, Code, Settings, Trash2 };
