import { act, fireEvent, render, screen, within } from "@testing-library/react";
import McpDemo from "@/components/demos/McpDemo";

const LAUNCH = "Launch the ready specs and ping me";
const INBOX = "What needs me right now?";
const SPEND = "How much did we spend today?";

/** Advance fake time in small steps so effects re-arm their timers between ticks. */
function advance(ms: number, step = 50) {
  for (let t = 0; t < ms; t += step) {
    act(() => {
      vi.advanceTimersByTime(step);
    });
  }
}

function terminal() {
  return screen.getByRole("log", { name: "Claude Code output" });
}

describe("McpDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the terminal, the Rails window and three prompt chips", () => {
    render(<McpDemo />);
    expect(screen.getByRole("group", { name: /interactive demo/i })).toBeInTheDocument();
    expect(screen.getByText("claude — ~/my-saas-app")).toBeInTheDocument();
    expect(screen.getByText("Claude Code")).toBeInTheDocument();
    expect(screen.getByText("Specrails · Rails")).toBeInTheDocument();
    expect(screen.getAllByText("Queued")).toHaveLength(3);
    for (const name of [LAUNCH, INBOX, SPEND]) {
      expect(screen.getByRole("button", { name })).toBeEnabled();
    }
  });

  it("launches the ready specs: tool calls stream and the rails go running → review → PR opened", () => {
    render(<McpDemo />);
    fireEvent.click(screen.getByRole("button", { name: LAUNCH }));

    // Chips are disabled while the prompt streams.
    expect(screen.getByRole("button", { name: INBOX })).toBeDisabled();

    advance(2100); // typing + enter
    expect(within(terminal()).getByText(LAUNCH)).toBeInTheDocument();

    advance(1100);
    expect(within(terminal()).getByText("specrails_runs")).toBeInTheDocument();
    expect(within(terminal()).getByText("(launch_all)")).toBeInTheDocument();
    expect(within(terminal()).getByText(/3 runs started/)).toBeInTheDocument();
    expect(screen.getAllByText("Running").length).toBeGreaterThan(0);

    advance(3500);
    expect(within(terminal()).getByText("specrails_wait")).toBeInTheDocument();
    expect(screen.getAllByText("Ready for review").length).toBeGreaterThan(0);

    advance(4000);
    expect(within(terminal()).getByText("specrails_deliveries")).toBeInTheDocument();
    expect(within(terminal()).getByText(/3 PRs opened/)).toBeInTheDocument();
    expect(screen.getByText("PR #214 opened")).toBeInTheDocument();
    expect(screen.getByText("PR #215 opened")).toBeInTheDocument();
    expect(screen.getByText("PR #216 opened")).toBeInTheDocument();
    expect(screen.queryByText("Queued")).not.toBeInTheDocument();

    advance(800);
    expect(within(terminal()).getByText(/PRs #214–#216 are open/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: INBOX })).toBeEnabled();
  });

  it("answers what needs the person from the inbox", () => {
    render(<McpDemo />);
    fireEvent.click(screen.getByRole("button", { name: INBOX }));
    advance(4000);
    expect(within(terminal()).getByText("specrails_inbox")).toBeInTheDocument();
    expect(within(terminal()).getByText("2 items need you")).toBeInTheDocument();
    expect(within(terminal()).getByText(/Stripe webhooks — CI green/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/Want me to merge #211\?/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: SPEND })).toBeEnabled();
  });

  it("reports today's spend as an aligned table", () => {
    render(<McpDemo />);
    fireEvent.click(screen.getByRole("button", { name: SPEND }));
    advance(4000);
    const out = terminal();
    expect(within(out).getByText("specrails_overview")).toBeInTheDocument();
    expect(within(out).getByText("Implementation")).toBeInTheDocument();
    expect(within(out).getByText("Missions")).toBeInTheDocument();
    expect(within(out).getByText("Specs")).toBeInTheDocument();
    expect(within(out).getByText("$6.83")).toBeInTheDocument();
  });

  it("replies to free text typed in the terminal with a suggestion", () => {
    render(<McpDemo />);
    const input = screen.getByLabelText("Prompt for Claude Code") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "deploy to prod" } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);

    expect(input.value).toBe("");
    expect(within(terminal()).getByText("deploy to prod")).toBeInTheDocument();
    advance(1000);
    expect(within(terminal()).getByText(/try “Launch the ready specs and ping me”/)).toBeInTheDocument();
  });

  it("runs a chip's prompt when its text is typed by hand", () => {
    render(<McpDemo />);
    const input = screen.getByLabelText("Prompt for Claude Code");
    fireEvent.change(input, { target: { value: "how much did we spend today" } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);
    advance(3000);
    expect(within(terminal()).getByText("$6.83")).toBeInTheDocument();
  });
});
