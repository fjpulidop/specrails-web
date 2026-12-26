import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CornerDownLeft } from "lucide-react";
import { useInterval } from "@/hooks/useInterval";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useI18n } from "@/lib/i18n";
import { TERMINAL_COPY } from "@/lib/terminal-copy";
import { cn } from "@/lib/utils";

/*
 * Claude Code in a terminal, driving the app beside it through Specrails' MCP
 * server. The page only draws it: what it says, call by call, comes from the
 * app's demo (`client/src/demo-mode/world/agent-session.ts` in
 * specrails-desktop), where each call reaches the real screens and is answered
 * with the MCP server's own words.
 */

export type SessionLine =
  | { kind: "prompt"; text: string }
  | { kind: "call"; tool: string; args: string }
  | { kind: "confirm"; text: string; yes: string; no: string; answer?: "yes" | "no" }
  | { kind: "result"; text: string }
  | { kind: "say"; text: string };

export interface AgentSession {
  project: string;
  lines: (SessionLine & { id: number })[];
  busy: boolean;
  suggestions: { id: string; text: string }[];
}

const TYPE_MS = 24;
const ENTER = "motion-safe:animate-in fade-in slide-in-from-bottom-1 duration-200";
const SPINNER = ["✻", "✳", "✢", "·", "✢", "✳"] as const;

function Line({ line, onAnswer, aimed }: { line: SessionLine; onAnswer: (yes: boolean) => void; aimed?: boolean }) {
  switch (line.kind) {
    case "prompt":
      return (
        <div className={cn("mt-3 flex gap-2 rounded-md bg-app-line/[0.06] px-2 py-1 first:mt-0", ENTER)}>
          <span className="text-app-muted" aria-hidden="true">
            &gt;
          </span>
          <span className="min-w-0 break-words text-app-fg">{line.text}</span>
        </div>
      );
    case "call":
      return (
        <div className={cn("mt-2 flex gap-2", ENTER)}>
          <span className="text-app-success" aria-hidden="true">
            ⏺
          </span>
          <span className="min-w-0 break-words">
            <span className="font-semibold text-app-fg">specrails - {line.tool}</span>
            <span className="text-app-muted"> (MCP)({line.args})</span>
          </span>
        </div>
      );
    case "confirm":
      return (
        <div role="group" aria-label={line.text} className={cn("ml-4 mt-1.5 rounded-md border border-app-primary/40 px-2.5 py-2", ENTER)}>
          <p className="min-w-0 break-words text-app-fg">{line.text}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["yes", "no"] as const).map((answer) => (
              <button
                key={answer}
                type="button"
                disabled={line.answer !== undefined}
                aria-pressed={line.answer === undefined ? undefined : line.answer === answer}
                onClick={() => onAnswer(answer === "yes")}
                className={cn(
                  "min-h-7 rounded border px-2.5 py-0.5 text-app-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70",
                  line.answer === undefined && (answer === "yes" ? "border-app-primary/60 bg-app-primary/10 hover:bg-app-primary/20" : "border-app-line/20 hover:bg-app-line/10"),
                  aimed === (answer === "yes") && line.answer === undefined && "ring-2 ring-app-primary/70",
                  line.answer === answer && "border-app-line/25 bg-app-line/10",
                  line.answer !== undefined && line.answer !== answer && "border-transparent text-app-muted/60",
                )}
              >
                {line.answer === answer && <span aria-hidden="true">✔ </span>}
                {line[answer]}
              </button>
            ))}
          </div>
        </div>
      );
    case "result":
      return (
        <div className={cn("flex gap-2 pl-4 text-app-muted", ENTER)}>
          <span aria-hidden="true">⎿</span>
          <span className="line-clamp-3 min-w-0 break-words" title={line.text}>
            {line.text}
          </span>
        </div>
      );
    case "say":
      return (
        <div className={cn("mt-2 flex gap-2 text-app-fg", ENTER)}>
          <span aria-hidden="true">⏺</span>
          <span className="min-w-0 whitespace-pre-line break-words">{line.text}</span>
        </div>
      );
  }
}

export function AgentTerminal({
  session,
  onPrompt,
  onAnswer,
  typed,
  aimed,
  className,
}: {
  session: AgentSession;
  onPrompt: (text: string) => void;
  onAnswer: (yes: boolean) => void;
  /** Someone else writes in it (a film): what is in its field, and the answer about to be given. */
  typed?: string;
  aimed?: boolean;
  className?: string;
}) {
  const { languageId } = useI18n();
  const t = TERMINAL_COPY[languageId];
  const still = useReducedMotion();
  const { lines, busy, suggestions, project } = session;
  const [input, setInput] = useState("");
  /** A suggestion types itself before it is sent. */
  const [typing, setTyping] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);
  const log = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const last = lines[lines.length - 1];
  const waiting = last?.kind === "confirm" && last.answer === undefined;
  const working = busy && !waiting;

  useEffect(() => {
    if (typing === null) return;
    const done = input.length >= typing.length;
    const id = window.setTimeout(
      () => {
        if (!done) return setInput(typing.slice(0, input.length + 1));
        setTyping(null);
        setInput("");
        onPrompt(typing);
      },
      done ? 220 : TYPE_MS,
    );
    return () => window.clearTimeout(id);
  }, [typing, input, onPrompt]);

  useInterval(() => setFrame((now) => now + 1), 140, working && !still);

  // The newest output stays in view, inside the terminal only.
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    if (typeof el.scrollTo === "function") el.scrollTo({ top: el.scrollHeight, behavior: still ? "auto" : "smooth" });
    else (el as HTMLElement).scrollTop = el.scrollHeight;
  }, [lines, busy, still]);

  const choose = (text: string) => {
    if (busy || typing !== null) return;
    if (still) return onPrompt(text);
    setInput("");
    setTyping(text);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy || typing !== null) return;
    setInput("");
    onPrompt(text);
  };

  return (
    <section
      aria-label="Claude Code"
      className={cn("app-window flex flex-col overflow-hidden rounded-[12px] border border-app-line/15 bg-app-chrome font-mono text-[12px] leading-relaxed text-app-fg antialiased", className)}
    >
      <header className="relative flex h-8 shrink-0 items-center border-b border-app-line/10 px-3">
        <span className="flex gap-2" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-app-traffic-red" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-yellow" />
          <span className="h-3 w-3 rounded-full bg-app-traffic-green" />
        </span>
        <span className="pointer-events-none absolute inset-x-20 truncate text-center font-[system-ui] text-xs text-app-muted">claude — ~/{project}</span>
      </header>

      <div ref={log} role="log" aria-label={t.log} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2.5 [scrollbar-width:thin]">
        <div className="mb-2 rounded-md border border-app-line/15 px-3 py-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <span>
              <span className="text-app-muted" aria-hidden="true">
                ✻{" "}
              </span>
              <span className="font-semibold">Claude Code</span>
            </span>
            <span className="text-app-success">
              mcp: specrails <span aria-hidden="true">●</span>
              <span className="sr-only">({t.connected})</span>
            </span>
          </div>
        </div>
        {lines.length === 0 && typed === undefined && <p className="text-app-muted">{t.empty}</p>}
        {lines.map((line) => (
          <Line key={line.id} line={line} onAnswer={onAnswer} aimed={line === last ? aimed : undefined} />
        ))}
        {working && (
          <div className="mt-2 flex gap-2 text-app-muted" aria-hidden="true">
            <span className="inline-block w-3 text-center">{SPINNER[frame % SPINNER.length]}</span>
            <span>{t.working}</span>
          </div>
        )}
      </div>

      {!busy && typed === undefined && suggestions.length > 0 && (
        <div role="group" aria-label={t.suggestions} className="flex shrink-0 flex-col items-start gap-1 px-3 pb-2">
          {suggestions.map(({ id, text }) => (
            <button
              key={id}
              type="button"
              disabled={typing !== null}
              onClick={() => choose(text)}
              className="inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-md border border-app-line/15 bg-app-card px-2 py-0.5 text-left text-[12px] leading-snug text-app-fg transition-colors hover:border-app-primary/50 hover:bg-app-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70 disabled:opacity-60"
            >
              <CornerDownLeft className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
              {text}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={submit} className="mx-3 mb-3 shrink-0">
        <div className="flex items-center gap-2 rounded-md border border-app-line/15 px-3 py-1.5 transition-colors focus-within:border-app-primary/50">
          <label htmlFor={inputId} className="text-app-muted" aria-hidden="true">
            &gt;
          </label>
          <input
            id={inputId}
            aria-label={t.input}
            value={typed ?? input}
            readOnly={busy || typing !== null || typed !== undefined}
            onChange={(event) => setInput(event.target.value)}
            placeholder={busy ? "" : t.placeholder}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-app-fg outline-none placeholder:text-app-muted/70"
          />
        </div>
      </form>
    </section>
  );
}
