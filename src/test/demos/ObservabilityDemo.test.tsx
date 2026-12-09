import { act, fireEvent, render, screen, within } from "@testing-library/react";
import ObservabilityDemo from "@/components/demos/ObservabilityDemo";

function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/** An estimated amount reads "~$x" plus an sr-only " estimated". */
function estimated(amount: string) {
  return screen.getAllByText((_, el) => el?.textContent === `~${amount} estimated`);
}

/** The run window opens from the job's notification, over the analytics dialog. */
function openRunWindow() {
  fireEvent.click(screen.getByRole("button", { name: /Job failed/ }));
  return screen.getByRole("region", { name: "Run window" });
}

describe("ObservabilityDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens the all-projects analytics dialog on 7d and switches period", () => {
    render(<ObservabilityDemo />);
    expect(screen.getByRole("heading", { name: "Desktop analytics" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "7d" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Last 7 days")).toBeInTheDocument();
    expect(screen.getByText("Total cost")).toBeInTheDocument();
    expect(estimated("$28.40").length).toBeGreaterThan(0);
    expect(screen.getByText("Total jobs")).toBeInTheDocument();
    expect(screen.getByText("96")).toBeInTheDocument();
    expect(screen.getByText("Success rate")).toBeInTheDocument();
    expect(screen.getByText("91.7%")).toBeInTheDocument();
    expect(screen.getByText("Avg cost / job")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Run window" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "30d" }));
    tick(1000);
    expect(screen.getByRole("button", { name: "30d" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "7d" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Last 30 days")).toBeInTheDocument();
    expect(screen.queryByText("96")).not.toBeInTheDocument();
  });

  it("shows a day's cost in the timeline tooltip, the category split and the projects", () => {
    render(<ObservabilityDemo />);
    fireEvent.focus(screen.getByRole("button", { name: /^Dec 9:/ }));
    expect(screen.getByRole("tooltip")).toHaveTextContent("2026-12-09");
    expect(screen.getByRole("tooltip")).toHaveTextContent("$5.07");

    const split = screen.getByRole("region", { name: "Where the money went" });
    for (const category of ["Implementation", "Missions", "Specs", "Code", "Support"]) {
      expect(within(split).getByText(category)).toBeInTheDocument();
    }
    const projects = screen.getByRole("region", { name: "Project comparison" });
    expect(within(projects).getByText("my-saas-app")).toBeInTheDocument();
    expect(within(projects).getByText("Home & Blueprint")).toBeInTheDocument();
  });

  it("opens the run window from the notification, analyzes the failure and continues the run", () => {
    render(<ObservabilityDemo />);
    const run = openRunWindow();
    expect(within(run).getByRole("heading", { name: "Loop run · #8f3c2a1b" })).toBeInTheDocument();
    expect(within(run).getByText("Failed")).toBeInTheDocument();
    expect(within(run).getByRole("tab", { name: "Failure reasons" })).toHaveAttribute("aria-selected", "true");
    expect(within(run).getByText(/2 e2e tests time out waiting for the OAuth popup/)).toBeInTheDocument();
    // The analytics dialog stays open behind the run window.
    expect(screen.getByRole("heading", { name: "Desktop analytics" })).toBeInTheDocument();

    fireEvent.click(within(run).getByRole("button", { name: "Analyze with AI" }));
    expect(within(run).getByText("Reading the log to find why it stopped…")).toBeInTheDocument();
    tick(1400);
    expect(within(run).getByText("Pick how to go on")).toBeInTheDocument();
    expect(within(run).getByText("Raise the popup wait in login.spec.ts and mock the provider in CI.")).toBeInTheDocument();

    fireEvent.click(within(run).getByRole("button", { name: /Wait for the popup and mock the provider/ }));
    expect(within(run).getAllByText("Running").length).toBeGreaterThan(0);
    expect(within(run).queryByRole("tab", { name: "Failure reasons" })).not.toBeInTheDocument();
    expect(within(run).getByRole("tab", { name: "Execution graph" })).toHaveAttribute("aria-selected", "true");
    expect(within(run).getByText(/Attempt 2 of 2/)).toBeInTheDocument();

    tick(6000);
    expect(within(run).getByText("Completed")).toBeInTheDocument();
    expect(within(run).getByText("3m 39s")).toBeInTheDocument();

    // Closing the window returns to the dialog, refreshed with the new attempt.
    fireEvent.click(within(run).getByRole("button", { name: "Close window" }));
    tick(1000);
    expect(screen.queryByRole("region", { name: "Run window" })).not.toBeInTheDocument();
    expect(estimated("$28.82").length).toBeGreaterThan(0);
    expect(screen.getByText("97")).toBeInTheDocument();
    expect(screen.getByText("91.8%")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Job completed/ })).toBeInTheDocument();
  });

  it("opens the recorded figures from the Details button", () => {
    render(<ObservabilityDemo />);
    const run = openRunWindow();
    const details = within(run).getByRole("button", { name: "Details" });
    expect(details).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(details);
    expect(details).toHaveAttribute("aria-expanded", "true");
    expect(within(run).getByText("Cost")).toBeInTheDocument();
    expect(within(run).getByText("$0.38")).toBeInTheDocument();
    expect(within(run).getByText("Turns")).toBeInTheDocument();
    expect(within(run).getByText("41")).toBeInTheDocument();
    expect(within(run).getByText("1.2M")).toBeInTheDocument();

    fireEvent.keyDown(details, { key: "Escape" });
    expect(details).toHaveAttribute("aria-expanded", "false");
    expect(within(run).queryByText("$0.38")).not.toBeInTheDocument();
  });

  it("hides the steps that never ran with Only the path taken", () => {
    render(<ObservabilityDemo />);
    const run = openRunWindow();
    fireEvent.click(within(run).getByRole("tab", { name: "Execution graph" }));
    expect(within(run).getByText("Verification")).toBeInTheDocument();
    expect(within(run).getByText("Reviewer")).toBeInTheDocument();
    expect(within(run).getByText("Completion")).toBeInTheDocument();

    const pathOnly = within(run).getByRole("button", { name: "Only the path taken" });
    expect(pathOnly).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(pathOnly);
    expect(pathOnly).toHaveAttribute("aria-pressed", "true");
    expect(within(run).getByText("Verification")).toBeInTheDocument();
    expect(within(run).getByText("Fixer")).toBeInTheDocument();
    expect(within(run).queryByText("Reviewer")).not.toBeInTheDocument();
    expect(within(run).queryByText("Completion")).not.toBeInTheDocument();
  });
});
