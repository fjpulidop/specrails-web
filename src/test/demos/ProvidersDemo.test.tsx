import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProvidersDemo from "@/components/demos/ProvidersDemo";

const rail = (n: number) => screen.getByRole("group", { name: `Rail ${n}` });
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

function pushClaudeToTheLimit() {
  fireEvent.click(screen.getByRole("button", { name: "Simulate heavy usage" }));
  advance(5000);
}

describe("ProvidersDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renders three rails on three engines with the plan meters", () => {
    render(<ProvidersDemo />);
    expect(screen.getByRole("region", { name: /Claude Code, Codex and a local engine/ })).toBeInTheDocument();
    expect(within(rail(1)).getByText("Claude Code")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Codex CLI")).toBeInTheDocument();
    expect(within(rail(3)).getByText("Local engine")).toBeInTheDocument();
    expect(screen.getByText("58%")).toBeInTheDocument();
    expect(screen.getByText("28%")).toBeInTheDocument();
    expect(screen.getByText("Local · $0")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("warns at 80% and 90% before the limit", () => {
    render(<ProvidersDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Simulate heavy usage" }));
    advance(2300);
    expect(screen.getByText(/80% of the Claude limit/)).toBeInTheDocument();
    advance(1000);
    expect(screen.getByText(/90% of the Claude limit/)).toBeInTheDocument();
  });

  it("pauses Claude rails at the limit and continues the run on Codex", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();

    const toast = screen.getByRole("alert");
    expect(within(toast).getByText("Claude usage limit reached")).toBeInTheDocument();
    expect(within(toast).getByText(/Resume at the reset \(2h 14m\)/)).toBeInTheDocument();
    expect(within(rail(1)).getByText("Paused · usage limit")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Running")).toBeInTheDocument();
    expect(within(rail(3)).getByText("Running")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();

    fireEvent.click(within(toast).getByRole("button", { name: "Continue on Codex" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(within(rail(1)).getByText("Codex CLI")).toBeInTheDocument();
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();

    const codexBefore = Number.parseInt(screen.getByTestId("codex-usage").textContent ?? "0", 10);
    advance(4000);
    const codexAfter = Number.parseInt(screen.getByTestId("codex-usage").textContent ?? "0", 10);
    expect(codexAfter).toBeGreaterThan(codexBefore);
  });

  it("waits for the reset with a visible countdown, then resumes on Claude", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();
    fireEvent.click(screen.getByRole("button", { name: "Wait for reset" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    const countdown = within(rail(1)).getByText(/^Resumes in 2h 1\dm \d\ds$/);
    const first = countdown.textContent;
    advance(2000);
    expect(within(rail(1)).getByText(/^Resumes in/).textContent).not.toBe(first);
    expect(within(rail(1)).getByText("Paused · usage limit")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Skip ahead to the Claude reset" }));
    advance(3500);
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    expect(within(rail(1)).getByText("Claude Code")).toBeInTheDocument();
    expect(screen.queryByText(/resets in/)).not.toBeInTheDocument();
  });

  it("lets the user switch engines by hand; a limited provider pauses, another resumes", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();
    fireEvent.click(screen.getByRole("button", { name: "Wait for reset" }));

    fireEvent.click(screen.getByRole("button", { name: /^Rail 3 engine:/ }));
    const list = screen.getByRole("listbox", { name: "Rail 3 engine" });
    expect(within(list).getByRole("option", { name: /Local engine/ })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(within(list).getByRole("option", { name: /Claude Code/ }));
    expect(within(rail(3)).getByText("Paused · usage limit")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Rail 1 engine:/ }));
    const list1 = screen.getByRole("listbox", { name: "Rail 1 engine" });
    fireEvent.keyDown(list1, { key: "ArrowDown" });
    fireEvent.keyDown(list1, { key: "ArrowDown" });
    fireEvent.keyDown(list1, { key: "Enter" });
    expect(within(rail(1)).getByText("Local engine")).toBeInTheDocument();
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
  });

  it("autoplays: Claude climbs to the limit and the run continues on Codex", () => {
    let intersect: IntersectionObserverCallback = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn(function (callback: IntersectionObserverCallback) {
        intersect = callback;
        return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn() };
      }),
    );
    render(<ProvidersDemo />);
    act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    advance(4800);
    expect(screen.getByRole("alert")).toHaveTextContent("Claude usage limit reached");
    advance(2000);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(within(rail(1)).getByText("Codex CLI")).toBeInTheDocument();
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
  });
});
