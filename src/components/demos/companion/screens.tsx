import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowUp,
  Briefcase,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleEllipsis,
  CircleHelp,
  CirclePlay,
  CirclePlus,
  CircleX,
  Clock3,
  Code,
  Copy,
  Ellipsis,
  FilePenLine,
  Folder,
  GitMerge,
  GitPullRequestArrow,
  LayoutGrid,
  LoaderCircle,
  MessageSquareDiff,
  MessagesSquare,
  Plus,
  Reply,
  Settings,
  Sparkles,
  Split,
  Square,
  Trash2,
  Waves,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import type { CompanionAppCopy } from "@/lib/companion-demo-copy";
import { cn } from "@/lib/utils";
import { current, streamStep, type DemoAction, type DemoState, type ScreenId } from "./model";
import {
  BrandMark,
  fmt,
  INFO_BG,
  INFO_BORDER,
  INFO_TEXT,
  OutlineButton,
  PrimaryButton,
  Segmented,
  SectionLabel,
  StatusChip,
  Tap,
} from "./ui";

export interface ScreenCtx {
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

function CenterTitle({ title, sub, subTone }: { title: string; sub?: string; subTone?: string }) {
  return (
    <div className="min-w-0 text-center">
      <h3 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-companion-fg">{title}</h3>
      {sub ? <p className={cn("truncate text-[13px]", subTone ?? "text-companion-muted")}>{sub}</p> : null}
    </div>
  );
}

function RoundButton({ tap, label, onClick, children }: { tap?: string; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tap
      tap={tap}
      aria-label={label}
      onClick={onClick}
      className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-companion-surface-alt text-companion-fg shadow-[0_2px_10px_rgb(0_0_0/0.35)]"
    >
      {children}
    </Tap>
  );
}

/** Chat · Board · Analytics, at the bottom of a mission and of a project. */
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
            "flex h-[40px] w-[64px] items-center justify-center rounded-full transition-colors duration-200",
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

function NeedsYouCard({ s, t, act }: ScreenCtx) {
  const count = needCount(s);
  if (count === 0) return null;
  return (
    <section aria-label={t.needsYou} className="rounded-[20px] bg-companion-surface px-[16px] pb-[8px] pt-[14px]">
      <Tap
        onClick={() => act({ type: "root", screen: "inbox" })}
        className="flex w-full items-center gap-[10px] rounded-[8px] text-left"
      >
        <span className="h-[8px] w-[8px] rounded-full bg-companion-warning" aria-hidden="true" />
        <span className="flex-1 text-[17px] font-semibold text-companion-fg">{fmt(t.needYouCount, { n: count })}</span>
        <ChevronRight className="h-[18px] w-[18px] text-companion-muted" aria-hidden="true" />
      </Tap>
      <ul className="mt-[6px]">
        {s.answer ? null : (
          <li>
            <Tap
              tap="needs-question"
              onClick={() => act({ type: "root", screen: "inbox" })}
              className="flex w-full items-center gap-[14px] rounded-[10px] py-[9px] text-left"
            >
              <CircleHelp className="h-[22px] w-[22px] shrink-0 text-companion-fg" strokeWidth={1.8} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-[16px] text-companion-fg">{QUESTION_TITLE}</span>
                <span className="block truncate text-[13px] text-companion-muted">
                  {t.agentQuestion} · {PROJECT} · {fmt(t.minAgo, { n: 7 })}
                </span>
              </span>
            </Tap>
          </li>
        )}
        {s.prCreated ? null : (
          <li>
            <Tap
              tap="needs-review"
              onClick={() => act({ type: "push", screen: "review" })}
              className="flex w-full items-center gap-[14px] rounded-[10px] py-[9px] text-left"
            >
              <MessageSquareDiff
                className="h-[22px] w-[22px] shrink-0 text-companion-success"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block truncate text-[16px] text-companion-fg">{REVIEW_ITEM_TITLE}</span>
                <span className="block truncate text-[13px] text-companion-muted">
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

function HomeScreen(ctx: ScreenCtx): ScreenParts {
  const { t, act } = ctx;
  return {
    label: t.homeTitle,
    pushed: false,
    body: (
      <div className="flex h-full flex-col px-[16px] pt-[2px]">
        <NeedsYouCard {...ctx} />
        <div className="flex flex-1 flex-col items-center justify-center pb-[24px]">
          <BrandMark className="h-[15px] w-[66px]" />
          <h3 className="mt-[26px] text-center text-[27px] font-semibold leading-[1.15] tracking-[-0.025em] text-companion-fg">
            {t.homeTitle}
          </h3>
        </div>
      </div>
    ),
    footer: (
      <div className="px-[12px] pb-[14px]">
        <div className="mb-[8px] flex justify-center gap-[8px]">
          <Tap
            onClick={notInReplica(act)}
            className="flex h-[34px] items-center gap-[8px] rounded-full bg-companion-surface px-[12px] text-[15px] text-companion-fg"
          >
            <Folder className="h-[16px] w-[16px] text-companion-muted" aria-hidden="true" />
            {PROJECT}
          </Tap>
          <Tap
            onClick={notInReplica(act)}
            className="flex h-[34px] items-center gap-[7px] rounded-full bg-companion-surface px-[12px] text-[15px] text-companion-fg"
          >
            <Sparkles className="h-[15px] w-[15px] text-companion-muted" aria-hidden="true" />
            Claude
            <ChevronDown className="h-[14px] w-[14px] text-companion-muted" aria-hidden="true" />
          </Tap>
        </div>
        <form
          className="flex h-[54px] items-center rounded-full bg-companion-surface pl-[18px] pr-[6px]"
          onSubmit={(e) => {
            e.preventDefault();
            act({ type: "toast", key: "notInReplica" });
          }}
        >
          <input
            aria-label={t.newMission}
            placeholder={t.homeComposer}
            className="min-w-0 flex-1 bg-transparent text-[17px] text-companion-fg placeholder:text-companion-muted focus:outline-none"
          />
          <Tap
            type="submit"
            aria-label={t.send}
            className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-companion-surface-alt text-companion-muted"
          >
            <ArrowUp className="h-[20px] w-[20px]" aria-hidden="true" />
          </Tap>
        </form>
      </div>
    ),
  };
}

// ─── Inbox ──────────────────────────────────────────────────────────────────

function InboxScreen({ s, t, act }: ScreenCtx): ScreenParts {
  const count = needCount(s);
  return {
    label: t.inbox,
    pushed: false,
    title: <CenterTitle title={t.inbox} />,
    body: (
      <div className="px-[12px] pt-[12px]">
        <div className="flex items-center justify-between px-[6px] pb-[10px] text-[13px] font-semibold text-companion-muted">
          <span>{PROJECT}</span>
          <span className="tabular-nums">{count}</span>
        </div>
        {count === 0 ? (
          <p className="flex flex-col items-center gap-[12px] px-[24px] pt-[120px] text-center text-[16px] text-companion-muted motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
            <CircleCheck className="h-[30px] w-[30px] text-companion-success" strokeWidth={1.6} aria-hidden="true" />
            {t.allClear}
          </p>
        ) : null}
        <ul className="space-y-[10px]">
          {s.answer ? null : (
            <li className="rounded-[18px] border border-companion-border bg-companion-surface p-[14px]">
              <div className="flex gap-[12px]">
                <CircleHelp className="mt-[1px] h-[20px] w-[20px] shrink-0 text-companion-fg" strokeWidth={1.8} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-companion-muted">
                    <span className="font-semibold text-companion-fg">{t.agentQuestion}</span> · {fmt(t.minAgo, { n: 7 })}
                  </p>
                  <p className="mt-[3px] text-[17px] font-semibold leading-snug text-companion-fg">{QUESTION_TITLE}</p>
                  <p className="mt-[4px] text-[15px] leading-[1.4] text-companion-muted">{t.questionText}</p>
                  <Tap
                    tap="answer"
                    onClick={() => act({ type: "sheet", sheet: "answer" })}
                    className="mt-[10px] flex h-[34px] items-center gap-[8px] rounded-full bg-companion-primary px-[16px] text-[15px] text-companion-on-primary"
                  >
                    <Reply className="h-[16px] w-[16px]" aria-hidden="true" />
                    {t.answer}
                  </Tap>
                </div>
              </div>
            </li>
          )}
          {s.prCreated ? null : (
            <li className="rounded-[18px] border border-companion-border bg-companion-surface p-[14px]">
              <div className="flex gap-[12px]">
                <MessageSquareDiff
                  className="mt-[1px] h-[20px] w-[20px] shrink-0 text-companion-success"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-companion-muted">
                    <span className="font-semibold text-companion-success">{t.reviewReady}</span> ·{" "}
                    {fmt(t.hoursAgo, { n: 2 })}
                  </p>
                  <p className="mt-[3px] text-[17px] font-semibold leading-snug text-companion-fg">{REVIEW_ITEM_TITLE}</p>
                  <div className="mt-[10px] flex flex-wrap gap-[8px]">
                    <Tap
                      onClick={() => act({ type: "push", screen: "review" })}
                      className="flex h-[34px] items-center gap-[8px] rounded-full border border-companion-border px-[16px] text-[15px] text-companion-fg"
                    >
                      <MessageSquareDiff className="h-[16px] w-[16px]" aria-hidden="true" />
                      {t.reviewChanges}
                    </Tap>
                    <Tap
                      onClick={() => act({ type: "sheet", sheet: "confirmPr" })}
                      className="flex h-[34px] items-center gap-[8px] rounded-full bg-companion-primary px-[16px] text-[15px] text-companion-on-primary"
                    >
                      <GitMerge className="h-[16px] w-[16px]" aria-hidden="true" />
                      {t.createDraftPr}
                    </Tap>
                  </div>
                </div>
              </div>
            </li>
          )}
        </ul>
      </div>
    ),
  };
}

// ─── Delivery review ────────────────────────────────────────────────────────

function ReviewScreen({ s, t, act }: ScreenCtx): ScreenParts {
  const files = [
    { path: "src/auth/reset.ts", add: 22, del: 4 },
    { path: "src/auth/reset.test.ts", add: 9, del: 0 },
  ];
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
      <div className="px-[16px] pb-[16px] pt-[14px]">
        <div className="flex items-center gap-[10px]">
          <span className="h-[9px] w-[9px] rounded-full bg-companion-success" aria-hidden="true" />
          <span className="flex-1 text-[17px] font-semibold text-companion-success">
            {s.prCreated ? t.prOpen : t.readyForReview}
          </span>
          <span className="text-[15px] tabular-nums text-companion-muted">1/1</span>
        </div>
        <p className="mt-[8px] truncate font-mono text-[12.5px] text-companion-muted">
          {REVIEW_BRANCH} → main
        </p>
        <dl className="mt-[14px] space-y-[14px] text-[15.5px] leading-[1.4] text-companion-fg">
          <div>
            <SectionLabel>{t.specs}</SectionLabel>
            <dd className="mt-[4px]">• {t.reviewSpec}</dd>
          </div>
          <div>
            <SectionLabel>{t.whatChanged}</SectionLabel>
            <dd className="mt-[4px]">{t.reviewWhat}</dd>
          </div>
          <div>
            <SectionLabel>{t.howChecked}</SectionLabel>
            <dd className="mt-[4px]">• {t.verificationPassed}</dd>
            <dd>• {t.testFilesChanged}</dd>
          </div>
          <div>
            <SectionLabel>{t.lookAt}</SectionLabel>
            <dd className="mt-[4px]">• {t.reviewLook}</dd>
            <dd className="text-companion-muted">{t.oneCheckHuman}</dd>
          </div>
          <div>
            <SectionLabel>{t.merge}</SectionLabel>
            <dd className="mt-[4px] flex items-center gap-[8px]">
              <GitMerge className="h-[16px] w-[16px] text-companion-muted" aria-hidden="true" />
              {t.mergesCleanly}
            </dd>
          </div>
        </dl>
        <SectionLabel className="mt-[16px]">
          {t.filesChanged} · 2 <span className="ml-[4px] text-companion-success">+31</span>{" "}
          <span className="text-companion-danger">−4</span>
        </SectionLabel>
        <ul className="mt-[4px]">
          {files.map((f, i) => (
            <li key={f.path}>
              <Tap
                tap={`file-${i}`}
                aria-expanded={i === 0 ? s.diffOpen : undefined}
                aria-label={fmt(t.showDiff, { file: f.path })}
                onClick={i === 0 ? () => act({ type: "toggleDiff" }) : notInReplica(act)}
                className="flex h-[40px] w-full items-center gap-[14px] rounded-[8px] text-left"
              >
                <FilePenLine className="h-[18px] w-[18px] shrink-0 text-companion-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-mono text-[13.5px] text-companion-fg">{f.path}</span>
                <span className="font-mono text-[13px] tabular-nums text-companion-muted">
                  +{f.add} −{f.del}
                </span>
              </Tap>
              {i === 0 && s.diffOpen ? (
                <pre className="mb-[6px] overflow-hidden rounded-[10px] border border-companion-border bg-companion-surface py-[6px] font-mono text-[11.5px] leading-[1.6] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-300">
                  {DIFF.map((line, n) => (
                    <div
                      key={n}
                      className={cn(
                        "truncate px-[10px]",
                        line.sign === "+" && "bg-companion-success/10 text-companion-success",
                        line.sign === "-" && "bg-companion-danger/10 text-companion-danger",
                        line.sign === " " && "text-companion-muted",
                      )}
                    >
                      <span aria-hidden="true">{line.sign} </span>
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
      <div className="space-y-[8px] px-[16px] pb-[14px] pt-[6px]">
        {s.prCreated ? (
          <div className="flex h-[50px] items-center justify-center gap-[8px] rounded-full bg-companion-success/10 text-[16px] font-medium text-companion-success">
            <GitPullRequestArrow className="h-[18px] w-[18px]" aria-hidden="true" />
            {t.prOpen} · #{PR_NUMBER}
          </div>
        ) : (
          <>
            <PrimaryButton tap="create-pr" onClick={() => act({ type: "sheet", sheet: "confirmPr" })}>
              {t.createPr}
            </PrimaryButton>
            <OutlineButton onClick={notInReplica(act)}>{t.requestChanges}</OutlineButton>
          </>
        )}
      </div>
    ),
  };
}

export const CONFIRM_BRANCH = REVIEW_BRANCH;
export const PR_ID = PR_NUMBER;

// ─── Mission ────────────────────────────────────────────────────────────────

function Bubble({ role, children, className }: { role: "user" | "agent"; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-[88%] rounded-[20px] px-[14px] py-[10px] text-[16px] leading-[1.42] text-companion-fg",
        role === "user" ? "ml-auto bg-companion-surface-alt" : "bg-companion-surface",
        className,
      )}
    >
      {children}
    </div>
  );
}

function InlineCode({ children }: { children: ReactNode }) {
  return <code className="rounded-[4px] bg-companion-surface-alt px-[4px] font-mono text-[14px]">{children}</code>;
}

function TurnTools({ t, act }: Pick<ScreenCtx, "t" | "act">) {
  return (
    <div className="flex items-center gap-[4px] pl-[6px] text-companion-muted">
      <Tap aria-label={t.copy} onClick={notInReplica(act)} className="flex h-[32px] w-[32px] items-center justify-center rounded-full">
        <Copy className="h-[17px] w-[17px]" aria-hidden="true" />
      </Tap>
      <Tap aria-label={t.branchHere} onClick={notInReplica(act)} className="flex h-[32px] w-[32px] items-center justify-center rounded-full">
        <Split className="h-[17px] w-[17px]" aria-hidden="true" />
      </Tap>
      <span className="ml-[4px] text-[12px] tabular-nums">10:42</span>
    </div>
  );
}

function ImplementationCard({ s, t }: Pick<ScreenCtx, "s" | "t">) {
  const ready = s.mission.storefrontReady;
  return (
    <article
      aria-label={t.implementation}
      className={cn("overflow-hidden rounded-[22px] border bg-companion-surface", INFO_BORDER)}
    >
      <header className={cn("flex items-center gap-[12px] px-[14px] py-[12px]", INFO_BG)}>
        <span className="flex h-[32px] w-[32px] items-center justify-center rounded-[9px] bg-companion-bg">
          <Workflow className={cn("h-[17px] w-[17px]", INFO_TEXT)} aria-hidden="true" />
        </span>
        <h4 className="text-[17px] font-semibold text-companion-fg">{t.implementation}</h4>
      </header>
      <div className="px-[16px] pb-[14px] pt-[12px]">
        <p
          className={cn(
            "flex items-center gap-[8px] text-[16px] font-semibold transition-colors duration-500",
            ready ? "text-companion-success" : INFO_TEXT,
          )}
        >
          {ready ? (
            <CircleCheck className="h-[19px] w-[19px]" aria-hidden="true" />
          ) : (
            <CircleEllipsis className="h-[19px] w-[19px]" aria-hidden="true" />
          )}
          {ready ? t.readyForReview : t.inProgress}
        </p>
        <span className="mt-[10px] inline-flex h-[26px] items-center rounded-[7px] bg-companion-surface-alt px-[8px] text-[13px] text-companion-muted">
          #16
        </span>
        <ul className="mt-[8px] space-y-[6px] text-[15px]">
          {[
            { repo: "Storefront", status: ready ? t.readyForReview : t.inProgress },
            { repo: "Checkout API", status: t.readyForReview },
          ].map((r) => (
            <li key={r.repo} className="flex items-center gap-[10px]">
              <Folder className="h-[17px] w-[17px] text-companion-muted" aria-hidden="true" />
              <span className="flex-1 text-companion-fg">{r.repo}</span>
              <span className="w-[44%] text-[14px] text-companion-fg/85">{r.status}</span>
            </li>
          ))}
        </ul>
        <p className="mt-[10px] text-[13px] text-companion-muted">{t.reviewOnDesktop}</p>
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
    <div className="space-y-[12px] px-[14px] pb-[12px] pt-[12px]">
      <Bubble role="user">{t.userAsk}</Bubble>
      <Bubble role="agent">
        <p>{t.agentDone}</p>
        <pre className="my-[8px] overflow-hidden rounded-[12px] border border-companion-border bg-companion-bg px-[12px] py-[9px] font-mono text-[13px] text-companion-fg">
          npm run test -- checkout/payment.test.ts
        </pre>
        <p>
          {t.agentFile.split("{file}")[0]}
          <InlineCode>src/checkout/payment.ts</InlineCode>
          {t.agentFile.split("{file}")[1]}
        </p>
      </Bubble>
      <TurnTools t={t} act={act} />
      <ImplementationCard s={s} t={t} />
      {m.turns.map((turn) => (
        <div key={turn.id} className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
          <Bubble role={turn.role}>{turn.key ? t[turn.key] : turn.text}</Bubble>
          {turn.role === "agent" ? <div className="mt-[6px]"><TurnTools t={t} act={act} /></div> : null}
        </div>
      ))}
      {m.stream && streamed ? (
        <Bubble role="agent">
          {streamed.slice(0, shownChars).join("")}
          <span className="ml-[2px] inline-block h-[15px] w-[7px] translate-y-[2px] rounded-[2px] bg-companion-fg/70 motion-safe:animate-pulse" aria-hidden="true" />
        </Bubble>
      ) : m.working ? (
        <Bubble role="agent" className="italic text-companion-muted">
          <span className="motion-safe:animate-pulse">{t.thinking}</span>
        </Bubble>
      ) : null}
      {m.queued ? (
        <div className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
          <Bubble role="user" className="text-companion-fg/75">
            {m.queued.key ? t[m.queued.key] : m.queued.text}
          </Bubble>
          <div className="mt-[6px] flex items-center justify-end gap-[6px] pr-[4px] text-[13px]">
            <span className="mr-auto flex items-center gap-[6px] pl-[10px] text-companion-warning">
              <Clock3 className="h-[14px] w-[14px]" aria-hidden="true" />
              {t.queued}
            </span>
          </div>
          <div className="mt-[4px] flex justify-end gap-[6px]">
            <Tap onClick={() => act({ type: "editQueued" })} className="h-[30px] rounded-full px-[10px] text-[13px] text-companion-muted">
              {t.edit}
            </Tap>
            <Tap
              tap="steer-now"
              onClick={() => act({ type: "steerNow" })}
              className="h-[30px] rounded-full border border-companion-border px-[12px] text-[13px] text-companion-fg"
            >
              {t.steerNow}
            </Tap>
            <Tap onClick={() => act({ type: "removeQueued" })} className="h-[30px] rounded-full px-[10px] text-[13px] text-companion-muted">
              {t.remove}
            </Tap>
          </div>
        </div>
      ) : null}
      <div className="flex justify-center pt-[4px]">
        <span className="flex h-[32px] items-center gap-[8px] rounded-full bg-companion-surface px-[12px] text-[13.5px] text-companion-muted">
          <CirclePlay className={cn("h-[16px] w-[16px]", INFO_TEXT)} aria-hidden="true" />
          npm run dev -- --host · Storefront
        </span>
      </div>
      <div ref={end} />
    </div>
  );
}

function MissionComposer({ s, t, act }: ScreenCtx) {
  const m = s.mission;
  const text = draftText(m.draft, t);
  const hasText = text.trim().length > 0;
  return (
    <form
      className="mx-[12px] flex h-[54px] items-center gap-[4px] rounded-full bg-companion-surface pl-[6px] pr-[6px]"
      onSubmit={(e) => {
        e.preventDefault();
        act({ type: "send" });
      }}
    >
      <Tap
        aria-label={t.attach}
        onClick={notInReplica(act)}
        className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full text-companion-muted"
      >
        <Plus className="h-[20px] w-[20px]" aria-hidden="true" />
      </Tap>
      <input
        data-tap="composer"
        aria-label={t.missionComposer.replace("…", "")}
        placeholder={t.missionComposer}
        value={text}
        onChange={(e) => act({ type: "draft", text: e.target.value })}
        className="min-w-0 flex-1 bg-transparent text-[16px] text-companion-fg placeholder:text-companion-muted focus:outline-none"
      />
      {hasText ? (
        <Tap
          tap="send"
          type="submit"
          aria-label={t.send}
          className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-companion-primary text-companion-on-primary"
        >
          <ArrowUp className="h-[20px] w-[20px]" aria-hidden="true" />
        </Tap>
      ) : m.working ? (
        <Tap
          aria-label={t.stop}
          onClick={() => act({ type: "stop" })}
          className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full text-companion-muted"
        >
          <Square className="h-[15px] w-[15px] fill-current" aria-hidden="true" />
        </Tap>
      ) : (
        <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-companion-surface-alt text-companion-muted">
          <ArrowUp className="h-[20px] w-[20px]" aria-hidden="true" />
        </span>
      )}
    </form>
  );
}

/** Context ring + "…": the header pill of a mission. */
function MissionPill({ s, t, act, forward }: ScreenCtx & { forward: number }) {
  return (
    <div className="flex h-[44px] items-center gap-[2px] rounded-full bg-companion-surface px-[4px]">
      <span
        role="img"
        aria-label={`${t.contextUsed} 38%`}
        className="flex h-[36px] w-[36px] items-center justify-center"
      >
        <svg viewBox="0 0 24 24" className={cn("h-[22px] w-[22px]", s.mission.working && "motion-safe:animate-spin [animation-duration:2.4s]")} aria-hidden="true">
          <circle cx="12" cy="12" r="9" className="fill-none stroke-companion-surface-alt" strokeWidth="2.6" />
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
        <ChevronRight className="absolute h-[20px] w-[20px]" style={{ opacity: forward }} aria-hidden="true" />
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
        <h3 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-companion-fg">{MISSION_TITLE}</h3>
        <p className="truncate text-[13px] text-companion-muted">{PROJECT} · Claude · Sonnet</p>
      </div>
    ),
    right: <MissionPill {...ctx} />,
    body: (
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 bg-companion-bg">
          <div className={cn("flex h-[40px] items-center gap-[8px] px-[16px] text-[15px]", INFO_BG, INFO_TEXT)}>
            <span className="h-[8px] w-[8px] rounded-full bg-current opacity-80" aria-hidden="true" />
            <span className="font-semibold">{t.appRunning}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">192.168.1.20:5173/</span>
            <ChevronRight className="ml-auto h-[18px] w-[18px] shrink-0" aria-hidden="true" />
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

function BoardScreen(ctx: ScreenCtx): ScreenParts {
  const { s, t, act } = ctx;
  const specs = [
    { id: 19, title: "Redesign the onboarding checklist", prio: t.medium, flow: true, status: "info" as const },
    { id: 16, title: "Add Apple Pay to the checkout flow", prio: t.high, flow: false, status: "muted" as const },
    { id: 17, title: "Search: typo tolerance for product names", prio: t.medium, flow: false, status: "muted" as const },
    { id: 18, title: "Nightly job to prune abandoned carts", prio: t.low, flow: false, status: "muted" as const },
  ];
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
            <div className="flex items-center justify-between px-[4px] pb-[8px] pt-[16px]">
              <span className="flex items-center gap-[8px] text-[13px] font-semibold uppercase tracking-[0.08em] text-companion-muted">
                {t.specs}
                <span className="rounded-full bg-companion-surface-alt px-[8px] py-[1px] text-companion-fg">4</span>
              </span>
              <Tap aria-label={t.specs} onClick={notInReplica(act)} className="rounded-full text-companion-fg">
                <CirclePlus className="h-[22px] w-[22px]" strokeWidth={1.8} aria-hidden="true" />
              </Tap>
            </div>
            <div className="flex border-b border-companion-border text-[16px]" role="presentation">
              <span className="relative flex-1 pb-[10px] text-center text-companion-fg">
                {t.todo} <span className="ml-[4px] rounded-full bg-companion-surface-alt px-[7px] text-[13px]">4</span>
                <span className="absolute bottom-0 left-1/2 h-[3px] w-[64px] -translate-x-1/2 rounded-full bg-companion-fg" aria-hidden="true" />
              </span>
              <span className="flex-1 pb-[10px] text-center text-companion-muted">
                {t.done} <span className="ml-[4px] rounded-full bg-companion-surface-alt px-[7px] text-[13px]">3</span>
              </span>
            </div>
            <ul className="space-y-[10px] pt-[12px]">
              {specs.map((spec) => (
                <li key={spec.id}>
                  <Tap
                    onClick={notInReplica(act)}
                    className="flex w-full items-center gap-[10px] rounded-[18px] border border-companion-border bg-companion-surface px-[14px] py-[12px] text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[16px] leading-[1.35] text-companion-fg">
                        #{spec.id} · {spec.title}
                      </span>
                      <span className="mt-[4px] flex items-center gap-[8px] text-[13px] text-companion-muted">
                        {spec.flow ? (
                          <span className="inline-flex h-[22px] items-center gap-[4px] rounded-full bg-companion-surface-alt px-[8px] font-semibold">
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
        ) : (
          <div key="rails" className="space-y-[10px] pt-[16px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
            {[
              { name: "Rail 1 · Checkout", specs: "#16 · #17", engine: "Claude · Sonnet" },
              { name: "Rail 2 · Accounts", specs: "#18", engine: "Codex" },
            ].map((rail) => (
              <div key={rail.name} className="rounded-[18px] border border-companion-border bg-companion-surface p-[14px]">
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-semibold text-companion-fg">{rail.name}</span>
                  <StatusChip tone="success">{t.ready}</StatusChip>
                </div>
                <p className="mt-[4px] text-[13px] text-companion-muted">
                  {rail.specs} · {rail.engine}
                </p>
                <OutlineButton onClick={notInReplica(act)} className="mt-[10px] h-[38px] text-[15px]">
                  {t.launch}
                </OutlineButton>
              </div>
            ))}
            <PrimaryButton onClick={notInReplica(act)}>{fmt(t.launchAll, { n: 2 })}</PrimaryButton>
          </div>
        )}
      </div>
    ),
    footer: <Sections {...ctx} />,
  };
}

// ─── Analytics ──────────────────────────────────────────────────────────────

const ANALYTICS = {
  7: { spend: "$18.42", runs: "23", tokens: "4.1M", avg: "$0.80", fail: "8.7%", bars: [0.35, 0.6, 0.45, 0.9, 0.7, 0.3, 0.55] },
  30: { spend: "$71.06", runs: "94", tokens: "16.8M", avg: "$0.76", fail: "6.4%", bars: [0.5, 0.75, 0.6, 0.8, 0.65, 0.9, 0.7] },
  90: { spend: "$203.90", runs: "281", tokens: "49.2M", avg: "$0.73", fail: "5.9%", bars: [0.6, 0.55, 0.8, 0.7, 0.95, 0.75, 0.85] },
} as const;

function AnalyticsScreen(ctx: ScreenCtx): ScreenParts {
  const { s, t, act } = ctx;
  const d = ANALYTICS[s.range];
  const tiles = [
    { label: t.runs, value: d.runs },
    { label: t.tokens, value: d.tokens },
    { label: t.avgPerRun, value: d.avg },
    { label: t.failureRate, value: d.fail },
  ];
  return {
    label: t.analytics,
    pushed: false,
    title: <CenterTitle title={t.analytics} />,
    body: (
      <div className="px-[16px] pt-[10px]">
        <div className="flex gap-[8px]" role="radiogroup" aria-label={t.analytics}>
          {([7, 30, 90] as const).map((r) => (
            <Tap
              key={r}
              role="radio"
              aria-checked={s.range === r}
              onClick={() => act({ type: "range", range: r })}
              className={cn(
                "h-[32px] rounded-full px-[14px] text-[14px] transition-colors",
                s.range === r ? "bg-companion-primary text-companion-on-primary" : "bg-companion-surface text-companion-fg",
              )}
            >
              {fmt(t.days, { n: r })}
            </Tap>
          ))}
        </div>
        <div className="mt-[16px] rounded-[20px] bg-companion-surface p-[16px]">
          <p className="text-[13px] font-semibold text-companion-muted">{t.aiSpend}</p>
          <p className="mt-[2px] text-[34px] font-semibold tabular-nums tracking-[-0.02em] text-companion-fg">{d.spend}</p>
          <p className="text-[13px] font-semibold text-companion-muted">Claude · Codex</p>
        </div>
        <div className="mt-[10px] grid grid-cols-2 gap-[10px]">
          {tiles.map((tile) => (
            <div key={tile.label} className="rounded-[16px] bg-companion-surface px-[14px] py-[12px]">
              <p className="truncate text-[13px] text-companion-muted">{tile.label}</p>
              <p className="mt-[2px] text-[20px] font-semibold tabular-nums text-companion-fg">{tile.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-[16px] text-[13px] font-semibold text-companion-muted">{t.dailyActivity}</p>
        <div className="mt-[8px] flex h-[96px] items-end gap-[8px] rounded-[16px] bg-companion-surface px-[14px] pb-[12px] pt-[12px]" aria-hidden="true">
          {d.bars.map((h, i) => (
            <span key={i} className="h-full flex-1 origin-bottom rounded-[4px] bg-companion-fg/70 transition-transform duration-500 ease-out" style={{ transform: `scaleY(${h})` }} />
          ))}
        </div>
      </div>
    ),
    footer: <Sections {...ctx} />,
  };
}

// ─── Jobs ───────────────────────────────────────────────────────────────────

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
      <ul className="space-y-[10px] px-[12px] pt-[14px]">
        {rows.map((r) => (
          <li key={r.id}>
            <Tap
              tap={`job-${r.id}`}
              onClick={r.onClick}
              className="flex w-full items-center gap-[12px] rounded-[18px] border border-companion-border bg-companion-surface px-[16px] py-[13px] text-left"
            >
              {r.tone === "info" ? <Zap className={cn("h-[18px] w-[18px] shrink-0", INFO_TEXT)} aria-hidden="true" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] text-companion-fg">{r.cmd}</span>
                <span className="block text-[13px] tabular-nums text-companion-muted">{r.sub}</span>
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

function RunScreen({ s, t, act }: ScreenCtx): ScreenParts {
  const resumed = s.run === "resumed";
  const steps = [
    { name: "derive", desc: t.stepDerive, time: "38s", state: "done" as const },
    { name: "tag", desc: t.stepTag, time: "52s", state: "done" as const },
    { name: "check", desc: resumed ? t.running : t.blockedAtCheck, time: resumed ? "" : "4s", state: resumed ? ("running" as const) : ("failed" as const) },
  ];
  const log = [
    "▸ derive  spec #9 → 3 tasks, 5 requirements",
    "▸ tag     change tagged, workflow pinned",
    "▸ check   no test script or verify command",
    resumed ? "▸ check   resumed with the same spec…" : "✕ check   stopped",
  ];
  return {
    label: "Intent → Spec #9",
    pushed: true,
    title: (
      <CenterTitle
        title="Intent → Spec #9"
        sub={resumed ? `${t.running} · check` : `${t.failed} · 2m 4s · $0.404`}
        subTone={resumed ? INFO_TEXT : "text-companion-danger"}
      />
    ),
    right: (
      <Tap aria-label={t.missionActions} onClick={notInReplica(act)} className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-companion-fg">
        <Ellipsis className="h-[20px] w-[20px]" aria-hidden="true" />
      </Tap>
    ),
    body: (
      <div className="px-[16px] pb-[16px] pt-[12px]">
        {resumed ? (
          <section
            key="resumed"
            className={cn("rounded-[22px] border p-[16px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300", INFO_BORDER, INFO_BG)}
          >
            <h4 className="flex items-center gap-[10px] text-[19px] font-semibold text-companion-fg">
              <LoaderCircle className={cn("h-[20px] w-[20px] motion-safe:animate-spin", INFO_TEXT)} aria-hidden="true" />
              {t.resumedTitle}
            </h4>
            <p className="mt-[6px] text-[15.5px] leading-[1.4] text-companion-fg/90">{t.resumedBody}</p>
          </section>
        ) : (
          <section className="rounded-[22px] border border-companion-danger/35 bg-companion-danger/[0.08] p-[16px]">
            <h4 className="flex items-center gap-[10px] text-[19px] font-semibold text-companion-fg">
              <CircleX className="h-[22px] w-[22px] text-companion-danger" aria-hidden="true" />
              {t.stoppedAtCheck}
            </h4>
            <p className="mt-[6px] text-[15.5px] leading-[1.4] text-companion-fg">{t.stoppedWhy}</p>
            <OutlineButton onClick={() => act({ type: "runTab", tab: "log" })} className="mt-[10px] h-[36px] w-auto px-[18px] text-[15px]">
              {t.showInLog}
            </OutlineButton>
            <PrimaryButton tap="run-continue" onClick={() => act({ type: "continueRun" })} className="mt-[12px] h-[44px] text-[16px]">
              {t.continue}
            </PrimaryButton>
            <p className="mt-[6px] text-center text-[13.5px] text-companion-muted">{t.continueHint}</p>
            <div className="mt-[10px] space-y-[8px]">
              <OutlineButton onClick={notInReplica(act)} className="h-[42px] text-[15px]">{t.continueWithInstruction}</OutlineButton>
              <OutlineButton onClick={notInReplica(act)} className="h-[42px] text-[15px]">{t.continueToReview}</OutlineButton>
              <OutlineButton onClick={notInReplica(act)} className="h-[42px] text-[15px]">{t.startOver}</OutlineButton>
            </div>
          </section>
        )}
        <dl className="mt-[16px] grid grid-cols-[auto_auto_1fr_auto] gap-x-[18px]">
          {[
            [t.cost, "$0.404"],
            [t.duration, resumed ? "2m 9s" : "2m 4s"],
            [t.model, "Codex"],
            [t.steps, "3"],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="truncate text-[13px] text-companion-muted">{k}</dt>
              <dd className="text-[17px] font-semibold tabular-nums text-companion-fg">{v}</dd>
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
          <ol className="mt-[12px] overflow-hidden rounded-[18px] bg-companion-surface">
            {steps.map((step, i) => (
              <li key={step.name} className={cn("flex gap-[12px] px-[14px] py-[12px]", i > 0 && "border-t border-companion-border")}>
                <span className="pt-[2px]">
                  {step.state === "done" ? (
                    <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-companion-success text-companion-on-primary">
                      <Check className="h-[13px] w-[13px]" strokeWidth={3} aria-hidden="true" />
                    </span>
                  ) : step.state === "failed" ? (
                    <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-companion-danger text-companion-on-primary">
                      <X className="h-[13px] w-[13px]" strokeWidth={3} aria-hidden="true" />
                    </span>
                  ) : (
                    <LoaderCircle className={cn("h-[20px] w-[20px] motion-safe:animate-spin", INFO_TEXT)} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold text-companion-fg">{step.name}</span>
                  <span
                    className={cn(
                      "line-clamp-2 text-[14px] leading-[1.35]",
                      step.state === "failed" ? "text-companion-warning" : step.state === "running" ? INFO_TEXT : "text-companion-muted",
                    )}
                  >
                    {step.desc}
                  </span>
                </span>
                <span className="pt-[3px] text-[14px] tabular-nums text-companion-muted">{step.time}</span>
              </li>
            ))}
          </ol>
        ) : (
          <pre className="mt-[12px] overflow-hidden rounded-[14px] bg-companion-surface p-[12px] font-mono text-[11.5px] leading-[1.7] text-companion-muted">
            {log.map((line) => (
              <div key={line} className={cn("truncate", line.startsWith("✕") && "text-companion-danger")}>
                {line}
              </div>
            ))}
          </pre>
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
      return RunScreen(ctx);
  }
}

// Icons used by the shell's menu and sheets.
export { Briefcase, Code, Settings, Trash2 };
