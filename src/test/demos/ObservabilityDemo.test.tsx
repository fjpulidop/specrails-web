import { act, fireEvent, render, screen } from "@testing-library/react";
import ObservabilityDemo from "@/components/demos/ObservabilityDemo";

function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("ObservabilityDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("switches range and counts the KPIs to the new values", () => {
    render(<ObservabilityDemo />);
    expect(screen.getByText("$3.94")).toBeInTheDocument();
    expect(screen.getByText("14")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "7 days" }));
    tick(1000);
    expect(screen.getByText("$28.40")).toBeInTheDocument();
    expect(screen.getByText("96")).toBeInTheDocument();
    expect(screen.getByText("92% succeeded")).toBeInTheDocument();
    expect(screen.getAllByText("estimated").length).toBeGreaterThan(0);
  });

  it("shows a per-category tooltip and toggles categories", () => {
    render(<ObservabilityDemo />);
    fireEvent.focus(screen.getByRole("button", { name: /^2pm:/ }));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Implementation");

    const missions = screen.getByRole("button", { name: "Missions" });
    expect(missions).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(missions);
    expect(missions).toHaveAttribute("aria-pressed", "false");
  });

  it("types the AI analysis and retries the failed job with the fix", () => {
    render(<ObservabilityDemo />);
    expect(screen.getByText("Job failed")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Failure reasons" }));
    expect(screen.getByText(/2 e2e tests time out waiting for the OAuth popup/)).toBeInTheDocument();
    tick(500);
    tick(3000);
    expect(screen.getByText("Raise the popup wait in login.spec.ts and mock the provider in CI.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Retry with fix/ }));
    expect(screen.getByText("Job in progress")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Execution graph" })).toHaveAttribute("aria-selected", "true");

    tick(6000);
    expect(screen.getByText("Job completed")).toBeInTheDocument();
    tick(1000);
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("87% succeeded")).toBeInTheDocument();
  });
});
