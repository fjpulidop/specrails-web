import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AgentTerminal, type AgentSession } from "@/components/demos/AgentTerminal";
import { I18nProvider } from "@/lib/i18n";
import { TERMINAL_COPY } from "@/lib/terminal-copy";

const copy = TERMINAL_COPY.en;
const ASK = "Launch the chain";
const idle: AgentSession = { project: "my-saas-app", lines: [], busy: false, suggestions: [{ id: "chain", text: ASK }] };
const question = { id: 3, kind: "confirm", text: "Launch 3 Specs?", yes: "Yes, launch", no: "Not now" } as const;

const onPrompt = vi.fn();
const onAnswer = vi.fn();
const terminal = (session: AgentSession, more: Partial<Parameters<typeof AgentTerminal>[0]> = {}) => (
  <I18nProvider>
    <AgentTerminal session={session} onPrompt={onPrompt} onAnswer={onAnswer} {...more} />
  </I18nProvider>
);
const field = () => screen.getByRole("textbox", { name: copy.input });

beforeEach(() => {
  onPrompt.mockClear();
  onAnswer.mockClear();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the terminal beside the app", () => {
  it("types a suggestion before it sends it", () => {
    render(terminal(idle));
    expect(screen.getByText(copy.empty)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: ASK }));
    act(() => void vi.advanceTimersByTime(30));
    expect(field()).toHaveValue("L");
    expect(field()).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: ASK })).toBeDisabled();
    expect(onPrompt).not.toHaveBeenCalled();
    for (let i = 0; i < ASK.length + 1; i += 1) act(() => void vi.advanceTimersByTime(230));
    expect(onPrompt).toHaveBeenCalledExactlyOnceWith(ASK);
    expect(field()).toHaveValue("");
  });

  it("sends a suggestion at once when motion is reduced", () => {
    vi.stubGlobal("matchMedia", (media: string) => ({ media, matches: true, addEventListener() {}, removeEventListener() {} }));
    render(terminal(idle));
    fireEvent.click(screen.getByRole("button", { name: ASK }));
    expect(onPrompt).toHaveBeenCalledWith(ASK);
  });

  it("sends what is written, and nothing when there is nothing", () => {
    render(terminal(idle));
    fireEvent.submit(field());
    fireEvent.change(field(), { target: { value: "  what is left?  " } });
    fireEvent.submit(field());
    expect(onPrompt).toHaveBeenCalledExactlyOnceWith("what is left?");
    expect(field()).toHaveValue("");
  });

  it("shows each kind of line, and that it is working", () => {
    render(
      terminal({
        ...idle,
        busy: true,
        lines: [
          { id: 1, kind: "prompt", text: ASK },
          { id: 2, kind: "call", tool: "specrails_specs", args: 'action: "launch"' },
          { id: 4, kind: "result", text: "3 Specs" },
          { id: 5, kind: "say", text: "They are on their way." },
        ],
      }),
    );
    const log = within(screen.getByRole("log", { name: copy.log }));
    expect(log.getByText("specrails - specrails_specs")).toBeInTheDocument();
    for (const text of [ASK, "3 Specs", "They are on their way.", copy.working]) expect(log.getByText(text)).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(150));
    expect(log.getByText("✳")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: copy.suggestions })).toBeNull();
    fireEvent.submit(field());
    expect(onPrompt).not.toHaveBeenCalled();
  });

  it("asks before what needs a yes, once", () => {
    const { rerender } = render(terminal({ ...idle, busy: true, lines: [question] }, { aimed: true }));
    // While it asks it is the person's turn.
    expect(screen.queryByText(copy.working)).toBeNull();
    const asked = within(screen.getByRole("group", { name: question.text }));
    expect(asked.getByRole("button", { name: question.yes }).className).toContain("ring-2 ring-app-primary/70");
    fireEvent.click(asked.getByRole("button", { name: question.no }));
    expect(onAnswer).toHaveBeenLastCalledWith(false);
    fireEvent.click(asked.getByRole("button", { name: question.yes }));
    expect(onAnswer).toHaveBeenLastCalledWith(true);
    rerender(terminal({ ...idle, busy: true, lines: [{ ...question, answer: "yes" }] }));
    expect(asked.getByRole("button", { name: /Yes, launch/ })).toHaveAttribute("aria-pressed", "true");
    for (const button of asked.getAllByRole("button")) expect(button).toBeDisabled();
    expect(screen.getByText(copy.working)).toBeInTheDocument();
  });

  it("shows what a film writes in it, and takes nothing from the visitor", () => {
    render(terminal(idle, { typed: "Launch" }));
    expect(field()).toHaveValue("Launch");
    expect(field()).toHaveAttribute("readonly");
    expect(screen.queryByRole("button", { name: ASK })).toBeNull();
    // Nor invites to press what is not there.
    expect(screen.queryByText(copy.empty)).toBeNull();
  });
});
