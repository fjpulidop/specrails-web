import { useEffect, useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProvidersDemo from "@/components/demos/LegacyProvidersDemo";
import { DemoWorldProvider, useDemoWorld, type WorldRun } from "@/components/demos/world";
import { I18nProvider } from "@/lib/i18n";

const rail = (n: number) => screen.getByRole("group", { name: `Rail ${n}` });
const engine = (n: number) => within(rail(n)).getByRole("button", { name: new RegExp(`^Rail ${n} engine:`) });
/** The rail's Log chip: the way into its run's window. */
const openRun = (n: number) => fireEvent.click(within(rail(n)).getByRole("button", { name: `Rail ${n}: View job log` }));
const runWindow = () => screen.getByRole("region", { name: "Run window" });
const pauseCard = () => within(runWindow()).getByRole("region", { name: "Paused at the Claude usage limit" });
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

function pushClaudeToTheLimit() {
  fireEvent.click(screen.getByRole("button", { name: "Simulate heavy usage" }));
  advance(5000);
}

/** The scene inside a shared world where other scenes already reported `runs`. */
function Seeded({ runs }: { runs: Record<number, WorldRun> }) {
  const { world, reportRun } = useDemoWorld();
  const [seeded, setSeeded] = useState(false);
  useEffect(() => {
    for (const [id, run] of Object.entries(runs)) reportRun(Number(id), run);
    setSeeded(true);
    // Seeds once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {seeded && <ProvidersDemo />}
      <output data-testid="world">{JSON.stringify(world.runs)}</output>
    </>
  );
}

const renderInWorld = (runs: Record<number, WorldRun> = {}) =>
  render(
    <DemoWorldProvider>
      <Seeded runs={runs} />
    </DemoWorldProvider>,
  );
const worldRuns = (): Record<string, WorldRun> => JSON.parse(screen.getByTestId("world").textContent ?? "{}");

describe("ProvidersDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renders three rails with the plan-usage rings; only an idle rail picks its provider", () => {
    render(<ProvidersDemo />);
    expect(screen.getByRole("region", { name: /Claude Code, Codex and a local engine/ })).toBeInTheDocument();
    // As in the app, a running rail has no selector strip.
    expect(within(rail(1)).queryByRole("button", { name: /engine:/ })).not.toBeInTheDocument();
    expect(within(rail(2)).queryByRole("button", { name: /engine:/ })).not.toBeInTheDocument();
    expect(engine(3)).toHaveAccessibleName("Rail 3 engine: local · Local engine");
    expect(engine(3)).toBeEnabled();
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    expect(within(rail(3)).getByText("Idle")).toBeInTheDocument();
    expect(screen.getByText("2 running")).toBeInTheDocument();
    expect(screen.getByText("1 ready")).toBeInTheDocument();
    expect(screen.getByText("3 rails")).toBeInTheDocument();
    expect(screen.getByTestId("claude-usage")).toHaveTextContent("58%");
    expect(screen.getByTestId("codex-usage")).toHaveTextContent("28%");
    expect(screen.getByRole("button", { name: "Plan usage: Claude at 58%. Show details Plan usage: Codex at 28%. Show details" })).toBeInTheDocument();
    expect(screen.queryByText(/usage limit reached/)).not.toBeInTheDocument();
  });

  it("the Log chip opens the run's window, which names the run's model", () => {
    render(<ProvidersDemo />);
    openRun(1);
    const win = runWindow();
    expect(within(win).getByText("Loop run · #5d2e9a41")).toBeInTheDocument();
    expect(within(win).getByText(/Implement · #142 Google sign-in/)).toBeInTheDocument();
    expect(within(win).getByTestId("run-model")).toHaveTextContent("Claude Sonnet 5.5");
    expect(within(win).getByText("Developer · Working…")).toBeInTheDocument();
    expect(within(win).queryByRole("region", { name: /Paused at/ })).not.toBeInTheDocument();
    fireEvent.click(within(win).getByRole("button", { name: "Close window" }));
    expect(screen.queryByRole("region", { name: "Run window" })).not.toBeInTheDocument();
  });

  it("announces 80% and 90% before the limit; the toast leaves on its own", () => {
    render(<ProvidersDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Simulate heavy usage" }));
    advance(2300);
    expect(screen.getByText("Claude usage at 80%")).toBeInTheDocument();
    expect(screen.getByText("Claude has used 80% of its 5-hour limit. New runs may pause at the limit.")).toBeInTheDocument();
    advance(1000);
    expect(screen.getByText("Claude usage at 90%")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Claude usage at 90%")).not.toBeInTheDocument();
  });

  it("pauses the Claude run at the limit: the rail names the hold, the run window continues it on Codex", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();

    expect(screen.getByText("Claude usage limit reached")).toBeInTheDocument();
    expect(screen.getByText("Claude refuses requests until 15:00. Runs paused at the limit resume then on their own.")).toBeInTheDocument();
    // On the rail: the run card with its hold. The pause card is not here.
    const card = within(rail(1)).getByRole("region", { name: "Implementation" });
    expect(within(card).getByText("Usage limit")).toBeInTheDocument();
    expect(within(rail(1)).getByText("waiting")).toBeInTheDocument();
    expect(within(rail(1)).queryByRole("region", { name: /Paused at/ })).not.toBeInTheDocument();
    expect(within(rail(2)).getByText("Running")).toBeInTheDocument();
    expect(screen.getByText("1 blocked")).toBeInTheDocument();
    expect(screen.getByTestId("claude-usage")).toHaveTextContent("100%");
    expect(screen.getByRole("button", { name: /Plan usage: Claude limit reached\. Show details/ })).toBeInTheDocument();

    // The toast leaves on its own, as in the app.
    advance(4000);
    expect(screen.queryByText("Claude usage limit reached")).not.toBeInTheDocument();

    // The run's window, from the card's own link.
    fireEvent.click(within(card).getByRole("button", { name: "View job log" }));
    expect(within(runWindow()).getByText("Waiting for the provider's usage limit to reset.")).toBeInTheDocument();
    const pause = pauseCard();
    expect(within(pause).getByText(/^Resumes on its own at 15:00 \(in 2h \d+m\)\.$/)).toBeInTheDocument();

    // The switch is folded until asked for; it offers provider, model and reasoning effort.
    expect(within(pause).queryByRole("button", { name: "Resume with Codex" })).not.toBeInTheDocument();
    fireEvent.click(within(pause).getByRole("button", { name: "Continue now with another provider" }));
    expect(within(pause).getByRole("button", { name: "Rail 1 provider: Codex" })).toBeInTheDocument();
    fireEvent.click(within(pause).getByRole("button", { name: "Rail 1 model: GPT-6.2 Sol" }));
    fireEvent.click(screen.getByRole("option", { name: "GPT-6.1 Terra" }));
    fireEvent.click(within(pause).getByRole("button", { name: "Rail 1 reasoning effort: Medium" }));
    expect(within(screen.getByRole("listbox", { name: "Reasoning effort" })).getAllByRole("option")).toHaveLength(4);
    fireEvent.keyDown(screen.getByRole("listbox", { name: "Reasoning effort" }), { key: "Escape" });
    expect(within(pause).getByText(/every later step that used Claude switch to Codex.*The project's settings don't change\./)).toBeInTheDocument();
    fireEvent.click(within(pause).getByRole("checkbox", { name: "Remember for this project" }));
    expect(within(pause).getByText(/route these roles to Codex from now on\./)).toBeInTheDocument();

    fireEvent.click(within(pause).getByRole("button", { name: "Resume with Codex" }));
    // The window stays on the run, now working with the chosen model; the rail runs again.
    expect(within(runWindow()).queryByRole("region", { name: /Paused at/ })).not.toBeInTheDocument();
    expect(within(runWindow()).getByTestId("run-model")).toHaveTextContent("GPT-6.1 Terra");
    expect(within(rail(1)).queryByRole("region", { name: "Implementation" })).not.toBeInTheDocument();
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();

    const codexBefore = Number.parseInt(screen.getByTestId("codex-usage").textContent ?? "0", 10);
    advance(4000);
    const codexAfter = Number.parseInt(screen.getByTestId("codex-usage").textContent ?? "0", 10);
    expect(codexAfter).toBeGreaterThan(codexBefore);

    // The switch moved the run, not the rail: stopped, the rail still launches on Claude.
    fireEvent.click(screen.getByRole("button", { name: "Stop Rail 1" }));
    expect(screen.queryByRole("region", { name: "Run window" })).not.toBeInTheDocument();
    expect(engine(1)).toHaveAccessibleName("Rail 1 engine: Claude");
  });

  it("a local engine is offered as a switch target and takes no reasoning effort", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();
    openRun(1);
    const pause = pauseCard();
    fireEvent.click(within(pause).getByRole("button", { name: "Continue now with another provider" }));
    fireEvent.click(within(pause).getByRole("button", { name: "Rail 1 provider: Codex" }));
    fireEvent.click(within(screen.getByRole("listbox", { name: "Provider" })).getByRole("option", { name: "Local" }));
    expect(within(pause).getByRole("button", { name: "Rail 1 model: qwen3-coder" })).toBeInTheDocument();
    expect(within(pause).queryByRole("button", { name: /reasoning effort/ })).not.toBeInTheDocument();
    fireEvent.click(within(pause).getByRole("button", { name: "Resume with Local" }));
    expect(within(runWindow()).getByTestId("run-model")).toHaveTextContent("qwen3-coder");
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
  });

  it("Resume now retries; while the provider still refuses, the run waits again", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();
    openRun(1);
    fireEvent.click(within(pauseCard()).getByRole("button", { name: "Resume now" }));
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    advance(1500);
    expect(within(rail(1)).getByText("Usage limit")).toBeInTheDocument();
    expect(pauseCard()).toBeInTheDocument();
  });

  it("waits for the reset and resumes on Claude, unless the automatic resume is off", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();
    openRun(1);
    fireEvent.click(within(pauseCard()).getByRole("button", { name: "Don't resume on its own" }));
    expect(within(pauseCard()).getByText("The limit resets at 15:00. Automatic resume is off.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Skip ahead to the Claude reset" }));
    advance(3500);
    // The limit lifted, the run still waits for the person.
    expect(screen.queryByRole("button", { name: "Skip ahead to the Claude reset" })).not.toBeInTheDocument();
    expect(within(rail(1)).getByText("Usage limit")).toBeInTheDocument();
    fireEvent.click(within(runWindow()).getByRole("button", { name: "Resume now" }));
    advance(2000);
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    expect(within(runWindow()).getByTestId("run-model")).toHaveTextContent("Claude Sonnet 5.5");
  });

  it("resumes on its own at the reset", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();
    openRun(1);
    fireEvent.click(within(pauseCard()).getByRole("button", { name: "Don't resume on its own" }));
    fireEvent.click(within(pauseCard()).getByRole("button", { name: "Resume at 15:00" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip ahead to the Claude reset" }));
    advance(3500);
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /Paused at/ })).not.toBeInTheDocument();
  });

  it("the run window's own Cancel run stops the held run and closes", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();
    openRun(1);
    fireEvent.click(within(runWindow()).getByRole("button", { name: "Rail 1: Cancel run" }));
    expect(screen.queryByRole("region", { name: "Run window" })).not.toBeInTheDocument();
    expect(within(rail(1)).getByText("Idle")).toBeInTheDocument();
  });

  it("picks the provider on an idle rail; launched at the limit, the run waits", () => {
    render(<ProvidersDemo />);
    pushClaudeToTheLimit();

    fireEvent.click(engine(3));
    const list = screen.getByRole("listbox", { name: "Rail 3 engine" });
    expect(within(list).getByRole("option", { name: "local · Local engine" })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(list, { key: "Home" });
    fireEvent.keyDown(list, { key: "Enter" });
    expect(engine(3)).toHaveAccessibleName("Rail 3 engine: Claude");

    fireEvent.click(screen.getByRole("button", { name: /^Launch all/ }));
    expect(within(rail(3)).getByText("Usage limit")).toBeInTheDocument();
    expect(within(rail(3)).queryByRole("button", { name: /engine:/ })).not.toBeInTheDocument();
    expect(screen.getByText("2 blocked")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Launch all/ })).toBeDisabled();
  });

  it("stops a rail to change its provider, then plays it", () => {
    render(<ProvidersDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Stop Rail 1" }));
    expect(within(rail(1)).getByText("Idle")).toBeInTheDocument();
    fireEvent.click(engine(1));
    fireEvent.click(within(screen.getByRole("listbox", { name: "Rail 1 engine" })).getByRole("option", { name: "Codex" }));
    fireEvent.click(screen.getByRole("button", { name: "Play Rail 1" }));
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    openRun(1);
    expect(within(runWindow()).getByTestId("run-model")).toHaveTextContent("GPT-6.2 Sol");
  });

  it("a finished run leaves its rail, which is idle and empty again", () => {
    renderInWorld();
    fireEvent.click(screen.getByRole("button", { name: /^Launch all/ }));
    // Rail 2 is the furthest along (52%): it finishes first.
    advance(40_000);
    expect(within(rail(2)).getByText("Drop a spec onto this rail")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Idle")).toBeInTheDocument();
    expect(screen.queryByText("Stream job events over WebSocket")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play Rail 2" })).toBeDisabled();
    expect(worldRuns()[143]).toEqual({ state: "review", rail: 2, provider: "Codex" });
  });

  it("opens the usage popover from the status-bar rings", () => {
    render(<ProvidersDemo />);
    fireEvent.focus(screen.getByRole("button", { name: /^Plan usage: Claude at 58%/ }));
    const popover = screen.getByRole("dialog", { name: "Subscription usage" });
    expect(within(popover).getAllByText("5 hours")).toHaveLength(2);
    expect(within(popover).getAllByText("7 days")).toHaveLength(2);
    expect(within(popover).getByRole("progressbar", { name: "claude 5 hours" })).toHaveAttribute("aria-valuenow", "58");
    expect(within(popover).getByText("Spent today")).toBeInTheDocument();
    fireEvent.keyDown(popover, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Subscription usage" })).not.toBeInTheDocument();
  });

  it("autoplays: Claude climbs to the limit, the run's window opens and the run continues on Codex", () => {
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
    expect(screen.getByText("Claude usage limit reached")).toBeInTheDocument();
    expect(within(rail(1)).getByText("Usage limit")).toBeInTheDocument();
    advance(2000);
    expect(within(pauseCard()).getByRole("button", { name: "Resume with Codex" })).toBeInTheDocument();
    advance(1400);
    expect(within(runWindow()).getByTestId("run-model")).toHaveTextContent("GPT-6.2 Sol");
    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    advance(1800);
    expect(screen.queryByRole("region", { name: "Run window" })).not.toBeInTheDocument();
    expect(screen.queryByText("Claude usage limit reached")).not.toBeInTheDocument();
  });

  describe("in the shared world", () => {
    it("starts from what the visitor did elsewhere", () => {
      renderInWorld({
        // Handed off and already waiting for review: not running here any more.
        142: { state: "review", rail: 1 },
        // Running on Rail 2, where the visitor moved it to the local engine.
        143: { state: "running", rail: 2, provider: "local" },
        // Launched on Rail 3 with no provider named: the rail's own.
        145: { state: "running", rail: 3 },
      });
      // Rail 1 is idle with the next backlog spec (145 is taken).
      expect(within(rail(1)).getByText("#146")).toBeInTheDocument();
      expect(within(rail(1)).getByText("Export job reports")).toBeInTheDocument();
      expect(within(rail(1)).getByText("Idle")).toBeInTheDocument();
      expect(engine(1)).toHaveAccessibleName("Rail 1 engine: Claude");
      expect(within(rail(2)).getByText("#143")).toBeInTheDocument();
      expect(within(rail(2)).getByText("Running")).toBeInTheDocument();
      openRun(2);
      expect(within(runWindow()).getByTestId("run-model")).toHaveTextContent("qwen3-coder");
      expect(within(rail(3)).getByText("Drag-and-drop ticket order")).toBeInTheDocument();
      expect(within(rail(3)).getByText("Running")).toBeInTheDocument();
      expect(screen.queryByText("Google sign-in + system theme")).not.toBeInTheDocument();
      expect(screen.getByText("2 running")).toBeInTheDocument();
      expect(screen.getByText("1 ready")).toBeInTheDocument();
    });

    it("a run left paused at the limit is still paused (old news: no toast), and a stopped one is idle on its rail", () => {
      renderInWorld({
        142: { state: "held", rail: 1, provider: "Claude" },
        143: { state: "stopped", rail: 2, provider: "Codex" },
      });
      expect(within(within(rail(1)).getByRole("region", { name: "Implementation" })).getByText("Usage limit")).toBeInTheDocument();
      expect(screen.queryByText("Claude usage limit reached")).not.toBeInTheDocument();
      expect(screen.getByTestId("claude-usage")).toHaveTextContent("100%");
      openRun(1);
      expect(pauseCard()).toBeInTheDocument();
      expect(within(rail(2)).getByText("#143")).toBeInTheDocument();
      expect(within(rail(2)).getByText("Idle")).toBeInTheDocument();
      expect(within(rail(3)).getByText("#144")).toBeInTheDocument();
    });

    it("reports the launch, the pause at the limit, the switch and the stop", () => {
      renderInWorld();
      expect(worldRuns()).toEqual({});

      fireEvent.click(screen.getByRole("button", { name: /^Launch all/ }));
      expect(worldRuns()).toEqual({ 144: { state: "running", rail: 3, provider: "local" } });

      pushClaudeToTheLimit();
      expect(worldRuns()[142]).toEqual({ state: "held", rail: 1, provider: "Claude" });

      // Resume now against a provider that still refuses: the run stays held.
      openRun(1);
      fireEvent.click(within(pauseCard()).getByRole("button", { name: "Resume now" }));
      expect(worldRuns()[142].state).toBe("held");
      advance(1500);

      fireEvent.click(within(pauseCard()).getByRole("button", { name: "Continue now with another provider" }));
      fireEvent.click(within(pauseCard()).getByRole("button", { name: "Resume with Codex" }));
      expect(worldRuns()[142]).toEqual({ state: "running", rail: 1, provider: "Codex" });

      fireEvent.click(screen.getByRole("button", { name: "Stop Rail 2" }));
      expect(worldRuns()[143]).toEqual({ state: "stopped", rail: 2, provider: "Codex" });
      fireEvent.click(screen.getByRole("button", { name: "Play Rail 2" }));
      expect(worldRuns()[143]).toEqual({ state: "running", rail: 2, provider: "Codex" });
    });

    it("reports the resume at the reset", () => {
      renderInWorld();
      pushClaudeToTheLimit();
      fireEvent.click(screen.getByRole("button", { name: "Skip ahead to the Claude reset" }));
      advance(3500);
      expect(worldRuns()[142]).toEqual({ state: "running", rail: 1, provider: "Claude" });
    });

    it("the autoplay's own story stays out of the world, and launches a rail the world left idle", () => {
      let intersect: IntersectionObserverCallback = () => {};
      vi.stubGlobal(
        "IntersectionObserver",
        vi.fn(function (callback: IntersectionObserverCallback) {
          intersect = callback;
          return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn() };
        }),
      );
      renderInWorld({ 142: { state: "merged", rail: 1 } });
      const seeded = worldRuns();
      act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
      advance(500);
      expect(within(rail(1)).getByText("#145")).toBeInTheDocument();
      expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
      advance(7300);
      expect(pauseCard()).toBeInTheDocument();
      advance(1600);
      expect(within(runWindow()).getByTestId("run-model")).toHaveTextContent("GPT-6.2 Sol");
      expect(worldRuns()).toEqual(seeded);
    });
  });
});

describe("ProvidersDemo in the site's language", () => {
  afterEach(() => {
    window.localStorage.removeItem("specrails-web:language");
  });

  it("speaks Spanish with the app's own strings", async () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <ProvidersDemo />
      </I18nProvider>,
    );
    expect(await screen.findByRole("button", { name: /^Lanzar todos/ })).toBeInTheDocument();
    expect(screen.getByText("2 en ejecución")).toBeInTheDocument();
    expect(screen.getByText("Inicio de sesión con Google + tema del sistema")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Motor de Rail 3: local · Motor local" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Uso del plan: Claude al 58 %. Ver detalles Uso del plan: Codex al 28 %. Ver detalles" })).toBeInTheDocument();
  });
});
