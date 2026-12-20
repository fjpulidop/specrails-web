import { useEffect, useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import McpDemo from "@/components/demos/LegacyMcpDemo";
import { DemoWorldProvider, useDemoWorld, type WorldRun } from "@/components/demos/world";
import { I18nProvider } from "@/lib/i18n";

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
    // The compact rail card names its state on its lamp; the toolbar sums the rails up.
    expect(screen.getAllByRole("img", { name: "Idle" })).toHaveLength(3);
    expect(screen.getByText("3 ready")).toBeInTheDocument();
    expect(screen.getByText("3 rails")).toBeInTheDocument();
    // The world's rails: specs 142–144 as id pills (the title is the pill's tooltip).
    const rails = screen.getByRole("list", { name: "Rails" });
    for (const text of ["Rail 1", "#142", "#143", "#144"]) {
      expect(within(rails).getByText(text)).toBeInTheDocument();
    }
    for (const title of ["#142 Google sign-in + system theme", "#143 Stream job events over WebSocket", "#144 Cost breakdown by command"]) {
      expect(within(rails).getByTitle(title)).toBeInTheDocument();
    }
    for (const name of [LAUNCH, INBOX, SPEND]) {
      expect(screen.getByRole("button", { name })).toBeEnabled();
    }
  });

  it("launches the ready specs: tool calls stream and the rails go running → review → draft PR", () => {
    render(<McpDemo />);
    fireEvent.click(screen.getByRole("button", { name: LAUNCH }));

    // Chips are disabled while the prompt streams.
    expect(screen.getByRole("button", { name: INBOX })).toBeDisabled();

    advance(2100); // typing + enter
    expect(within(terminal()).getByText(LAUNCH)).toBeInTheDocument();

    advance(1100);
    expect(within(terminal()).getByText("specrails_runs")).toBeInTheDocument();
    expect(within(terminal()).getByText("(launch_all)")).toBeInTheDocument();
    expect(within(terminal()).getByText(/Launches 3 rail\(s\) with their own settings\. .* Estimated cost 2\.40–5\.10 USD\. It starts 3 runs\. Go ahead\?/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/Started 3 run\(s\)/)).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: "Running" }).length).toBeGreaterThan(0);
    expect(screen.getByText("2 running")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Queued" })).toBeInTheDocument();

    advance(3500);
    expect(within(terminal()).getByText("specrails_wait")).toBeInTheDocument();
    expect(screen.getAllByText("Ready for review").length).toBeGreaterThan(0);

    advance(4000);
    expect(within(terminal()).getAllByText("specrails_deliveries")).toHaveLength(3);
    expect(screen.getAllByText("Draft PR")).toHaveLength(3);
    for (const pr of ["#214", "#215", "#216"]) {
      expect(screen.getByText(pr)).toBeInTheDocument();
    }
    expect(screen.queryByRole("img", { name: "Queued" })).not.toBeInTheDocument();
    // A delivered spec left its rail: the delivery strip carries it.
    expect(screen.getAllByRole("img", { name: "Idle" })).toHaveLength(3);
    expect(screen.queryByTitle(/^#142 /)).not.toBeInTheDocument();
    expect(within(terminal()).getByText(/Pushes feat\/142-google-sign-in and opens a draft pull request into main/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/Create the pull request: done for Cost breakdown by command\. Now Ready for review\./)).toBeInTheDocument();

    advance(800);
    expect(within(terminal()).getByText(/PRs #214–#216 are open/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: INBOX })).toBeEnabled();
  });

  it("answers what needs the person from the inbox", () => {
    render(<McpDemo />);
    fireEvent.click(screen.getByRole("button", { name: INBOX }));
    advance(4000);
    expect(within(terminal()).getByText("specrails_inbox")).toBeInTheDocument();
    expect(within(terminal()).getByText(/2 things need the person/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/Stripe webhooks — Ready for review/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/2\. Review Stripe webhooks/)).toBeInTheDocument();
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

  it("launching again finds no idle rail: the agent reads the rails instead of undoing the work", () => {
    render(<McpDemo />);
    fireEvent.click(screen.getByRole("button", { name: LAUNCH }));
    advance(13000);
    expect(screen.getAllByText("Draft PR")).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: LAUNCH }));
    advance(4000);
    expect(screen.getAllByText("Draft PR")).toHaveLength(3);
    expect(within(terminal()).getByText("specrails_rails")).toBeInTheDocument();
    expect(within(terminal()).getByText("3 rails: 0 free, 0 busy, 3 waiting for a decision.")).toBeInTheDocument();
    expect(within(terminal()).getByText(/Nothing to launch: no rail is idle/)).toBeInTheDocument();
    expect(within(terminal()).getAllByText("specrails_runs")).toHaveLength(1);
  });
});

/** Puts runs in the world before the scene mounts, as another scene would have. */
function Seeded({ runs, children }: { runs: Record<number, WorldRun>; children: React.ReactNode }) {
  const { reportRun } = useDemoWorld();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    for (const [id, run] of Object.entries(runs)) reportRun(Number(id), run);
    setReady(true);
  }, [runs, reportRun]);
  return ready ? <>{children}</> : null;
}

function WorldProbe() {
  const { world } = useDemoWorld();
  return <output data-testid="world">{JSON.stringify(world.runs)}</output>;
}

function worldRuns(): Record<string, WorldRun> {
  return JSON.parse(screen.getByTestId("world").textContent ?? "{}") as Record<string, WorldRun>;
}

describe("McpDemo in the shared world", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts from the world and launches only what is still idle", () => {
    const runs: Record<number, WorldRun> = {
      142: { state: "review", rail: 1, provider: "Claude" },
      143: { state: "draft", rail: 2 },
    };
    render(
      <DemoWorldProvider>
        <Seeded runs={runs}>
          <McpDemo />
        </Seeded>
        <WorldProbe />
      </DemoWorldProvider>,
    );
    expect(screen.getByText("Ready for review")).toBeInTheDocument();
    expect(screen.getByText("Draft PR")).toBeInTheDocument();
    expect(screen.getByText("#215")).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: "Idle" })).toHaveLength(3);
    expect(screen.getByText("1 ready")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: LAUNCH }));
    advance(3200);
    expect(within(terminal()).getByText(/Launches 1 rail\(s\) with their own settings\. It starts AI work that costs money\. Estimated cost 0\.80–1\.70 USD\. Go ahead\?/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/Started 1 run\(s\)/)).toBeInTheDocument();
    expect(worldRuns()[144]).toEqual({ state: "running", rail: 3 });

    advance(600);
    expect(within(terminal()).getByText("(until, refs: [run:my-saas-app/e51a…])")).toBeInTheDocument();
    advance(2600);
    // A finished run reads Done and names the delivery it produced.
    expect(within(terminal()).getByText("run:my-saas-app/e51a… is Done.")).toBeInTheDocument();
    expect(within(terminal()).getByText("delivery: delivery:my-saas-app/c3e7…, deliveryStatus: on_review")).toBeInTheDocument();
    expect(worldRuns()[144].state).toBe("review");

    advance(2500);
    expect(within(terminal()).getAllByText("specrails_deliveries")).toHaveLength(1);
    expect(within(terminal()).getAllByText("specrails_wait")).toHaveLength(1);
    expect(within(terminal()).getByText(/“Cost breakdown by command” is built and ready for review, and draft PR #216 is open\. .* I left #142, #143 alone/)).toBeInTheDocument();
    // What the visitor left elsewhere stays as it was.
    expect(worldRuns()).toEqual({ ...runs, 144: { state: "draft", rail: 3 } });
    expect(screen.getByText("Ready for review")).toBeInTheDocument();
    expect(screen.getAllByText("Draft PR")).toHaveLength(2);
  });

  it("follows a run that is already under way and tells the inbox about reviews waiting", () => {
    render(
      <DemoWorldProvider>
        <Seeded runs={{ 142: { state: "merged", rail: 1 }, 143: { state: "running", rail: 2 }, 144: { state: "review", rail: 3 } }}>
          <McpDemo />
        </Seeded>
        <WorldProbe />
      </DemoWorldProvider>,
    );
    // A merged delivery left its rail idle and empty; the running one shows its live line.
    expect(screen.getAllByRole("img", { name: "Idle" })).toHaveLength(2);
    expect(screen.queryByTitle(/^#142 /)).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Running" })).toBeInTheDocument();
    expect(screen.getByText("1 running")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: INBOX }));
    advance(4500);
    expect(within(terminal()).getByText(/3 things need the person: 1 question\(s\), 2 review\(s\)/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/Review · Cost breakdown by command — Ready for review/)).toBeInTheDocument();
    expect(within(terminal()).getByText(/2\. Review “Cost breakdown by command”/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: SPEND }));
    advance(2500);
    expect(within(terminal()).getByText("1 running, 3 waiting for you, 3 done today; 6.83 USD spent today (partly estimated).")).toBeInTheDocument();
    advance(2000);

    fireEvent.click(screen.getByRole("button", { name: LAUNCH }));
    advance(3600);
    expect(within(terminal()).getByText("3 rails: 1 free, 1 busy, 1 waiting for a decision.")).toBeInTheDocument();
    expect(within(terminal()).getByText(/I will follow what is already running/)).toBeInTheDocument();
    expect(within(terminal()).queryByText("specrails_runs")).not.toBeInTheDocument();
    advance(6000);
    expect(worldRuns()[143]).toEqual({ state: "draft", rail: 2 });
    expect(worldRuns()[144].state).toBe("review");
    expect(screen.getByText("#215")).toBeInTheDocument();
  });
});

describe("McpDemo in Spanish", () => {
  afterEach(() => {
    window.localStorage.removeItem("specrails-web:language");
  });

  it("speaks the site's language: the agent, the server's results and the Rails window", async () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <McpDemo />
      </I18nProvider>,
    );
    const chip = await screen.findByRole("button", { name: "Lanza las specs listas y avísame" });
    expect(screen.getAllByRole("img", { name: "Inactivo" })).toHaveLength(3);
    expect(screen.getByTitle("#142 Inicio de sesión con Google + tema del sistema")).toBeInTheDocument();
    expect(screen.getByLabelText("Prompt para Claude Code")).toBeInTheDocument();

    vi.useFakeTimers();
    try {
      fireEvent.click(chip);
      advance(3200);
      const out = screen.getByRole("log", { name: "Salida de Claude Code" });
      // Tool, action and arguments stay as they are; the first call carries the person's language.
      expect(within(out).getByText("specrails_runs")).toBeInTheDocument();
      expect(within(out).getByText("(launch_all, lang: es)")).toBeInTheDocument();
      expect(within(out).getByText(/Lanza 3 rail\(s\) con sus propios ajustes\. Inicia trabajo de IA que cuesta dinero\. .* ¿Adelante\?/)).toBeInTheDocument();
      expect(within(out).getByText("Sí, adelante")).toBeInTheDocument();
      expect(within(out).getByText(/Se iniciaron 3 ejecución\(es\)/)).toBeInTheDocument();
      expect(screen.getAllByRole("img", { name: "En ejecución" }).length).toBeGreaterThan(0);
      advance(600);
      // Only the session's first call sets the language.
      expect(within(out).getByText("(until, refs: [run:my-saas-app/8f3c…, +2])")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
