import { useEffect, useState, type ReactNode } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import ObservabilityDemo from "@/components/demos/LegacyObservabilityDemo";
import { DemoWorldProvider, useDemoWorld, type DemoWorldApi } from "@/components/demos/world";
import { I18nProvider } from "@/lib/i18n";

function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/** An estimated amount reads "~$x" plus an sr-only " estimated". */
function estimated(amount: string) {
  return screen.getAllByText((_, el) => el?.textContent === `~${amount} estimated`);
}

/** The job's toast: its title, the command, and the action that opens the run. */
function toast(title: string | RegExp) {
  return screen.getByText(title).closest('[role="status"]') as HTMLElement;
}

/** The run window opens from the toast's action, over the analytics dialog. */
function openRunWindow() {
  fireEvent.click(within(toast("Job failed")).getByRole("button", { name: "View" }));
  return screen.getByRole("region", { name: "Run window" });
}

/** Reports what the visitor did in other scenes, then mounts the scene; the probe prints the world. */
function World({ seed, children }: { seed?: (api: DemoWorldApi) => void; children: ReactNode }) {
  return (
    <DemoWorldProvider>
      <Seeded seed={seed}>{children}</Seeded>
    </DemoWorldProvider>
  );
}

function Seeded({ seed, children }: { seed?: (api: DemoWorldApi) => void; children: ReactNode }) {
  const api = useDemoWorld();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    seed?.(api);
    setReady(true);
    // Seeds once, before the scene mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <output data-testid="world">{JSON.stringify(api.world.runs)}</output>
      {ready ? children : null}
    </>
  );
}

const worldRuns = () => JSON.parse(screen.getByTestId("world").textContent ?? "{}") as Record<string, { state: string; rail: number; provider?: string }>;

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
    // The failed run is a run of the sample world: spec #143.
    expect(within(run).getByText("Implement · #143 Stream job events over WebSocket")).toBeInTheDocument();
    expect(within(run).getByText(/2 e2e tests time out waiting for the page to load/)).toBeInTheDocument();
    expect(within(run).getByText("12/9/26, 2:06:34 PM")).toBeInTheDocument();
    // The analytics dialog stays open behind the run window.
    expect(screen.getByRole("heading", { name: "Desktop analytics" })).toBeInTheDocument();

    // A failed run asks for its AI reading as it opens; nobody has to click for it.
    expect(within(run).getByText("Reading the log to find why it stopped…")).toBeInTheDocument();
    expect(within(run).queryByText("Pick how to go on")).not.toBeInTheDocument();
    tick(1400);
    expect(within(run).getByText("Pick how to go on")).toBeInTheDocument();
    expect(within(run).getByText("Make Playwright wait for the dev server and raise the page wait in job-events.spec.ts.")).toBeInTheDocument();

    fireEvent.click(within(run).getByRole("button", { name: /Wait for the server before the tests/ }));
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
    expect(within(toast("Job completed")).getByText("[my-saas-app] loop: Implement #143")).toBeInTheDocument();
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

  it("counts the world in the analytics and diagnoses a spec no other scene has touched", () => {
    render(
      <World
        seed={(api) => {
          api.reportRun(142, { state: "running", rail: 1, provider: "Claude" });
          api.reportRun(143, { state: "review", rail: 2 });
          api.reportProject("billing-api");
        }}
      >
        <ObservabilityDemo />
      </World>,
    );
    // Two runs of the world: two more jobs today, on the sample project.
    expect(screen.getByText("98")).toBeInTheDocument();
    expect(screen.getByText("16 today")).toBeInTheDocument();
    expect(estimated("$29.02").length).toBeGreaterThan(0);
    const projects = screen.getByRole("region", { name: "Project comparison" });
    const added = within(projects).getByText("billing-api").closest("li") as HTMLElement;
    expect(within(added).getByText("0 jobs")).toBeInTheDocument();
    expect(within(added).queryByText(/success/)).not.toBeInTheDocument();

    // #142 is running and #143 is in review elsewhere: the failed run here is the next free spec.
    const run = openRunWindow();
    expect(within(run).getByText("Implement · #144 Cost breakdown by command")).toBeInTheDocument();
    fireEvent.click(within(run).getByRole("tab", { name: "Log detail" }));
    expect(within(run).getByText(/cost-breakdown\.spec\.ts › groups the cost by command/)).toBeInTheDocument();

    // Continued on the first rail no active run holds; the other runs are untouched.
    fireEvent.click(within(run).getByRole("tab", { name: "Failure reasons" }));
    fireEvent.click(within(run).getByRole("button", { name: "Continue from Verification" }));
    tick(6000);
    expect(worldRuns()).toEqual({
      142: { state: "running", rail: 1, provider: "Claude" },
      143: { state: "review", rail: 2 },
      144: { state: "review", rail: 3 },
    });
  });

  it("reports the continued run to the world: running on its rail, then ready for review", () => {
    render(
      <World>
        <ObservabilityDemo />
      </World>,
    );
    expect(worldRuns()).toEqual({});
    const run = openRunWindow();
    fireEvent.click(within(run).getByRole("button", { name: "Continue from Verification" }));
    expect(worldRuns()).toEqual({ 143: { state: "running", rail: 2 } });
    tick(6000);
    expect(within(run).getByText("Completed")).toBeInTheDocument();
    expect(worldRuns()).toEqual({ 143: { state: "review", rail: 2 } });
    // The run it reported itself is the continued attempt, counted once.
    fireEvent.click(within(run).getByRole("button", { name: "Close window" }));
    tick(1000);
    expect(screen.getByText("97")).toBeInTheDocument();
  });

  it("opens on the recovered run when every spec is already on its way, and leaves the world alone", () => {
    const seeded = { 142: "merged", 143: "merged", 144: "running", 145: "review", 146: "draft", 147: "ready" } as const;
    render(
      <World
        seed={(api) => {
          Object.entries(seeded).forEach(([id, state], i) => api.reportRun(Number(id), { state, rail: (i % 3) + 1 }));
        }}
      >
        <ObservabilityDemo />
      </World>,
    );
    const before = worldRuns();
    fireEvent.click(within(toast("Job completed")).getByRole("button", { name: "View" }));
    const run = screen.getByRole("region", { name: "Run window" });
    expect(within(run).getByText("Implement · #143 Stream job events over WebSocket")).toBeInTheDocument();
    expect(within(run).getByText("Completed")).toBeInTheDocument();
    expect(within(run).queryByRole("tab", { name: "Failure reasons" })).not.toBeInTheDocument();
    tick(6000);
    expect(worldRuns()).toEqual(before);
  });

  it("keeps the autoplay out of the world until the visitor takes over", () => {
    // Let the scene come into view so its script plays.
    const observers: IntersectionObserverCallback[] = [];
    const original = window.IntersectionObserver;
    window.IntersectionObserver = class {
      constructor(callback: IntersectionObserverCallback) {
        observers.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    } as unknown as typeof IntersectionObserver;
    try {
      render(
        <World>
          <ObservabilityDemo />
        </World>,
      );
      act(() => observers.forEach((notify) => notify([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver)));
      // The script continues the run, then the attempt runs step by step.
      tick(10000);
      tick(6000);
      const run = screen.getByRole("region", { name: "Run window" });
      expect(within(run).getByText("Completed")).toBeInTheDocument();
      expect(worldRuns()).toEqual({});

      // The first interaction makes what is on screen part of the world.
      fireEvent.click(within(run).getByRole("tab", { name: "Log detail" }));
      expect(worldRuns()).toEqual({ 143: { state: "review", rail: 2 } });
    } finally {
      window.IntersectionObserver = original;
    }
  });

  it("speaks the site's language with the app's own strings", async () => {
    vi.useRealTimers();
    window.localStorage.setItem("specrails-web:language", "es");
    try {
      render(
        <I18nProvider>
          <ObservabilityDemo />
        </I18nProvider>,
      );
      expect(await screen.findByRole("heading", { name: "Analíticas de Desktop" })).toBeInTheDocument();
      expect(screen.getByText("Últimos 7 días")).toBeInTheDocument();
      // Amounts and dates follow the language; the currency stays USD.
      expect(screen.getByRole("button", { name: /^9 dic: 5,07\sUS\$/ })).toBeInTheDocument();

      fireEvent.click(within(toast("Trabajo fallido")).getByRole("button", { name: "Ver" }));
      const run = screen.getByRole("region", { name: "Ventana de la ejecución" });
      expect(within(run).getByText("Implement · #143 Emitir eventos de jobs por WebSocket")).toBeInTheDocument();
      expect(within(run).getByRole("tab", { name: "Motivos del fallo" })).toHaveAttribute("aria-selected", "true");
      expect(within(run).getByRole("button", { name: "Continuar desde Verificación" })).toBeInTheDocument();
    } finally {
      window.localStorage.removeItem("specrails-web:language");
    }
  });
});
