import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useEffect, useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RailsDemo from "@/components/demos/LegacyRailsDemo";
import { DemoWorldProvider, useDemoWorld, type WorldRun } from "@/components/demos/world";
import { I18nProvider } from "@/lib/i18n";

const rail = (n: number) => screen.getByRole("group", { name: `Rail ${n}` });

function moveToRail(spec: number, n: number) {
  fireEvent.click(screen.getByRole("button", { name: `Move #${spec} to a rail` }));
  fireEvent.click(screen.getByRole("menuitem", { name: new RegExp(`Rail ${n}`) }));
}

/** Puts runs in the world (as another scene would have) before the board mounts. */
function Seed({ runs, children }: { runs: Record<number, WorldRun>; children: ReactNode }) {
  const { reportRun } = useDemoWorld();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Object.entries(runs).forEach(([id, run]) => reportRun(Number(id), run));
    setReady(true);
  }, [runs, reportRun]);
  return ready ? <>{children}</> : null;
}

/** The world as the next scene would read it. */
function Probe() {
  const { world } = useDemoWorld();
  return <output data-testid="world">{JSON.stringify(world.runs)}</output>;
}

const worldRuns = () => JSON.parse(screen.getByTestId("world").textContent ?? "{}") as Record<string, WorldRun>;

function renderInWorld(runs: Record<number, WorldRun> = {}) {
  return render(
    <DemoWorldProvider>
      <Seed runs={runs}>
        <RailsDemo />
      </Seed>
      <Probe />
    </DemoWorldProvider>,
  );
}

function stubIntersection() {
  let intersect: IntersectionObserverCallback = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    vi.fn(function (callback: IntersectionObserverCallback) {
      intersect = callback;
      return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn() };
    }),
  );
  return () => act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
}

describe("RailsDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renders the board with six specs and three empty rails", () => {
    render(<RailsDemo />);
    expect(screen.getByRole("region", { name: /Specrails board/ })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /to a rail$/ })).toHaveLength(6);
    expect(screen.getAllByText("Drop a spec onto this rail")).toHaveLength(3);
    expect(screen.getByText("3 rails")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Launch all" })).toBeDisabled();
  });

  it("moves a spec to a rail through the Move to rail menu", () => {
    render(<RailsDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Move #142 to a rail" }));
    const menu = screen.getByRole("menu", { name: "Move #142 to a rail" });
    expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
    fireEvent.click(within(menu).getByRole("menuitem", { name: /Rail 1/ }));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(within(rail(1)).getByText("Google sign-in + system theme")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Move #142 to a rail" })).not.toBeInTheDocument();
    expect(within(rail(1)).getByRole("button", { name: "Launch Rail 1" })).toBeEnabled();
  });

  it("closes the menu with Escape and returns focus to its trigger", () => {
    render(<RailsDemo />);
    const trigger = screen.getByRole("button", { name: "Move #143 to a rail" });
    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: /Rail 1/ })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(within(menu).getByRole("menuitem", { name: /Rail 2/ })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("stacks several specs on one rail and moves one back to Specs", () => {
    render(<RailsDemo />);
    moveToRail(142, 1);
    moveToRail(145, 1);
    expect(within(rail(1)).getByText("Google sign-in + system theme")).toBeInTheDocument();
    expect(within(rail(1)).getByText("Drag-and-drop ticket order")).toBeInTheDocument();
    expect(within(rail(1)).getByText("2")).toBeInTheDocument();
    expect(screen.getByText("Moved to Rail 1")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Move #142 to a rail" })).not.toBeInTheDocument();

    fireEvent.click(within(rail(1)).getByRole("button", { name: /Spec #142/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Move to Specs" }));
    expect(screen.getByRole("button", { name: "Move #142 to a rail" })).toBeInTheDocument();
    expect(within(rail(1)).queryByText("Google sign-in + system theme")).not.toBeInTheDocument();
  });

  it("queues a spec dropped on a running rail behind its run", () => {
    render(<RailsDemo />);
    moveToRail(142, 1);
    fireEvent.click(screen.getByRole("button", { name: "Launch Rail 1" }));
    moveToRail(143, 1);
    expect(screen.getByText("Queued on Rail 1")).toBeInTheDocument();
    expect(screen.getByText("Rail is currently running")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    // The run delivered #142 only; the queued spec is still on the (idle) rail.
    expect(within(rail(1)).getByText("Ready for review")).toBeInTheDocument();
    expect(within(rail(1)).getByText("Stream job events over WebSocket")).toBeInTheDocument();
    expect(within(rail(1)).queryByText("Google sign-in + system theme")).not.toBeInTheDocument();
  });

  it("asks before launching all rails and can be cancelled", () => {
    render(<RailsDemo />);
    moveToRail(142, 1);
    moveToRail(143, 2);
    fireEvent.click(screen.getByRole("button", { name: "Launch all" }));
    const dialog = screen.getByRole("dialog", { name: "Launch all rails" });
    expect(within(dialog).getByText("2 rails · 2 specs")).toBeInTheDocument();
    expect(within(dialog).getByText("Parallel & isolated.")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Launch 2 rails" })).toHaveFocus();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("2 running")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Launch all" })).toHaveFocus();
  });

  it("supports drag and drop onto a rail", () => {
    render(<RailsDemo />);
    const card = screen.getByRole("listitem", { name: /Spec #146/ });
    const data = new Map<string, string>();
    const dataTransfer = {
      setData: (k: string, v: string) => data.set(k, v),
      getData: (k: string) => data.get(k) ?? "",
      effectAllowed: "all",
      dropEffect: "none",
    };
    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(rail(3), { dataTransfer });
    expect(within(rail(3)).getByText("Drop here")).toBeInTheDocument();
    fireEvent.drop(rail(3), { dataTransfer });
    expect(within(rail(3)).getByText("Export job reports")).toBeInTheDocument();
  });

  it("launches every loaded rail with the rocket, reaches review and delivers into Done", () => {
    render(<RailsDemo />);
    moveToRail(142, 1);
    moveToRail(143, 2);
    expect(screen.getByText("2 ready")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Launch all" }));
    fireEvent.click(screen.getByRole("button", { name: "Launch 2 rails" }));
    expect(screen.getByText("2 rails launched in parallel")).toBeInTheDocument();

    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Running")).toBeInTheDocument();
    expect(screen.getByText("2 running")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(within(rail(1)).getByText(/steps · \d+ lines/)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(within(rail(1)).getByText("Ready for review")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Ready for review")).toBeInTheDocument();
    // The rails are idle again; their specs are back in Specs, on review.
    expect(screen.getAllByText("On review")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Move #142 to a rail" })).not.toBeInTheDocument();

    fireEvent.click(within(rail(1)).getByRole("button", { name: "Create PR" }));
    expect(within(rail(1)).getByText("Draft PR")).toBeInTheDocument();
    expect(within(rail(1)).getByText("#214")).toBeInTheDocument();
    fireEvent.click(within(rail(1)).getByRole("button", { name: "Publish" }));
    expect(within(rail(1)).getByText("PR ready")).toBeInTheDocument();

    expect(screen.getByText("11")).toBeInTheDocument();
    fireEvent.click(within(rail(1)).getByRole("button", { name: "Verify PR" }));
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("PR merged — specs moved to Done")).toBeInTheDocument();
    expect(screen.getAllByText("On review")).toHaveLength(1);
  });

  it("stops a running rail", () => {
    render(<RailsDemo />);
    moveToRail(147, 2);
    fireEvent.click(screen.getByRole("button", { name: "Launch Rail 2" }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.click(screen.getByRole("button", { name: "Stop Rail 2" }));
    expect(within(rail(2)).getByText("Stopped")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(within(rail(2)).queryByText("Ready for review")).not.toBeInTheDocument();
    // The stopped run's spec is back in Specs; Continue picks the run up again.
    expect(screen.getByRole("button", { name: "Move #147 to a rail" })).toBeInTheDocument();
    fireEvent.click(within(rail(2)).getByRole("button", { name: "Continue" }));
    expect(within(rail(2)).getByText("CI pipeline with GitHub Actions")).toBeInTheDocument();
    expect(screen.getByText("1 running")).toBeInTheDocument();
  });

  it("autoplays the script once visible", () => {
    let intersect: IntersectionObserverCallback = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn(function (callback: IntersectionObserverCallback) {
        intersect = callback;
        return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn() };
      }),
    );
    render(<RailsDemo />);
    act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(within(rail(1)).getByText("Google sign-in + system theme")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Stream job events over WebSocket")).toBeInTheDocument();
    expect(within(rail(3)).getByText("Cost breakdown by command")).toBeInTheDocument();
    // The script opens the Launch all confirmation, then confirms it.
    expect(within(screen.getByRole("dialog", { name: "Launch all rails" })).getByText("3 rails · 3 specs")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("3 running")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getAllByText("Ready for review")).toHaveLength(3);
  });

  describe("in a shared world", () => {
    it("opens with the runs the visitor already has, each on its rail in its state", () => {
      renderInWorld({
        142: { state: "review", rail: 1, provider: "Claude" },
        143: { state: "running", rail: 2 },
        144: { state: "draft", rail: 3 },
        145: { state: "merged", rail: 1 },
      });
      // Ready for review: the rail is idle with the delivery strip, the spec is in Specs on review.
      expect(within(rail(1)).getByText("Ready for review")).toBeInTheDocument();
      expect(within(rail(1)).getByText("#142")).toBeInTheDocument();
      expect(within(rail(1)).getByRole("button", { name: "Create PR" })).toBeInTheDocument();
      expect(screen.getByRole("listitem", { name: /Spec #142.*On review/ })).toBeInTheDocument();
      // Running: on its rail, with the live counters, Log and Stop.
      expect(within(rail(2)).getByText("Stream job events over WebSocket")).toBeInTheDocument();
      expect(within(rail(2)).getByText("Running")).toBeInTheDocument();
      expect(within(rail(2)).getByText(/steps · \d+ lines/)).toBeInTheDocument();
      expect(within(rail(2)).getByText("Log")).toBeInTheDocument();
      expect(within(rail(2)).getByRole("button", { name: "Stop Rail 2" })).toBeEnabled();
      expect(screen.getByText("1 running")).toBeInTheDocument();
      // Draft PR: the world's PR number and Publish.
      expect(within(rail(3)).getByText("Draft PR")).toBeInTheDocument();
      expect(within(rail(3)).getByText("#216")).toBeInTheDocument();
      expect(within(rail(3)).getByRole("button", { name: "Publish" })).toBeInTheDocument();
      // Merged: counted in Done, gone from Active.
      expect(screen.getByText("12")).toBeInTheDocument();
      expect(screen.queryByRole("listitem", { name: /Spec #145/ })).not.toBeInTheDocument();
      // Specs without a run are still in the backlog.
      expect(screen.getByRole("button", { name: "Move #146 to a rail" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Move #147 to a rail" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Move #143 to a rail" })).not.toBeInTheDocument();
    });

    it("shows a published PR, a held run and a stopped run", () => {
      renderInWorld({
        142: { state: "ready", rail: 1 },
        143: { state: "held", rail: 2, provider: "Codex" },
        144: { state: "stopped", rail: 3 },
      });
      expect(within(rail(1)).getByText("PR ready")).toBeInTheDocument();
      expect(within(rail(1)).getByText("#214")).toBeInTheDocument();
      expect(within(rail(1)).getByRole("button", { name: "Verify PR" })).toBeInTheDocument();
      // The held run is on its rail, waiting: it never settles on its own.
      expect(within(rail(2)).getAllByText("Usage limit").length).toBeGreaterThan(0);
      expect(within(rail(2)).getByText(/· waiting ·/)).toBeInTheDocument();
      expect(screen.getByText("1 blocked")).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(20000);
      });
      expect(within(rail(2)).queryByText("Ready for review")).not.toBeInTheDocument();
      expect(within(rail(2)).getByRole("button", { name: "Stop Rail 2" })).toBeEnabled();
      expect(within(rail(3)).getByText("Stopped")).toBeInTheDocument();
      expect(within(rail(3)).getByRole("button", { name: "Continue" })).toBeInTheDocument();
      expect(worldRuns()[143]).toEqual({ state: "held", rail: 2, provider: "Codex" });
    });

    it("gives a second delivery on the same rail a rail of its own", () => {
      renderInWorld({
        142: { state: "review", rail: 1 },
        143: { state: "draft", rail: 1 },
        144: { state: "running", rail: 1 },
        145: { state: "ready", rail: 2 },
      });
      expect(within(rail(1)).getByText("Cost breakdown by command")).toBeInTheDocument();
      expect(within(rail(2)).getByText("PR ready")).toBeInTheDocument();
      expect(within(rail(3)).getByText("Ready for review")).toBeInTheDocument();
      expect(within(rail(4)).getByText("Draft PR")).toBeInTheDocument();
      expect(screen.getByText("4 rails")).toBeInTheDocument();
    });

    it("reports every transition: launch, review, PR, publish, merge", () => {
      renderInWorld();
      expect(worldRuns()).toEqual({});
      moveToRail(142, 1);
      expect(worldRuns()).toEqual({});
      fireEvent.click(screen.getByRole("button", { name: "Launch Rail 1" }));
      expect(worldRuns()).toEqual({ 142: { state: "running", rail: 1 } });
      act(() => {
        vi.advanceTimersByTime(6000);
      });
      expect(worldRuns()[142]).toEqual({ state: "review", rail: 1 });
      fireEvent.click(within(rail(1)).getByRole("button", { name: "Create PR" }));
      expect(worldRuns()[142].state).toBe("draft");
      fireEvent.click(within(rail(1)).getByRole("button", { name: "Publish" }));
      expect(worldRuns()[142].state).toBe("ready");
      fireEvent.click(within(rail(1)).getByRole("button", { name: "Verify PR" }));
      expect(worldRuns()[142]).toEqual({ state: "merged", rail: 1 });
    });

    it("reports Launch all, stop, continue and discard, and keeps the provider", () => {
      renderInWorld({ 147: { state: "running", rail: 3, provider: "Codex" } });
      moveToRail(142, 1);
      moveToRail(143, 2);
      fireEvent.click(screen.getByRole("button", { name: "Launch all" }));
      fireEvent.click(screen.getByRole("button", { name: "Launch 2 rails" }));
      expect(worldRuns()[142]).toEqual({ state: "running", rail: 1 });
      expect(worldRuns()[143]).toEqual({ state: "running", rail: 2 });

      fireEvent.click(screen.getByRole("button", { name: "Stop Rail 3" }));
      expect(worldRuns()[147]).toEqual({ state: "stopped", rail: 3, provider: "Codex" });
      fireEvent.click(within(rail(3)).getByRole("button", { name: "Continue" }));
      expect(worldRuns()[147]).toEqual({ state: "running", rail: 3, provider: "Codex" });
      fireEvent.click(screen.getByRole("button", { name: "Stop Rail 3" }));
      fireEvent.click(within(rail(3)).getByRole("button", { name: "Discard" }));
      expect(worldRuns()[147]).toBeUndefined();

      // A stopped run whose spec is put on a rail again is back in the backlog until it launches.
      fireEvent.click(screen.getByRole("button", { name: "Stop Rail 1" }));
      expect(worldRuns()[142].state).toBe("stopped");
      moveToRail(142, 3);
      expect(worldRuns()[142]).toBeUndefined();
      fireEvent.click(within(rail(3)).getByRole("button", { name: /Spec #142/ }));
      fireEvent.click(screen.getByRole("menuitem", { name: "Move to Specs" }));
      expect(worldRuns()[142]).toBeUndefined();
      expect(screen.getByRole("button", { name: "Move #142 to a rail" })).toBeInTheDocument();
    });

    it("keeps the state when the board is opened again", () => {
      const { unmount } = renderInWorld();
      moveToRail(146, 2);
      fireEvent.click(screen.getByRole("button", { name: "Launch Rail 2" }));
      act(() => {
        vi.advanceTimersByTime(7000);
      });
      fireEvent.click(within(rail(2)).getByRole("button", { name: "Create PR" }));
      const runs = worldRuns();
      unmount();
      renderInWorld(runs);
      expect(within(rail(2)).getByText("Draft PR")).toBeInTheDocument();
      expect(within(rail(2)).getByText("#218")).toBeInTheDocument();
    });

    it("autoplay only does what is left", () => {
      const show = stubIntersection();
      renderInWorld({ 142: { state: "review", rail: 1 }, 143: { state: "running", rail: 2 } });
      show();
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      // #142 and #143 are where the visitor left them; only #144 is put on its rail and launched.
      expect(within(rail(1)).getByText("Ready for review")).toBeInTheDocument();
      expect(within(rail(3)).getByText("Cost breakdown by command")).toBeInTheDocument();
      expect(within(screen.getByRole("dialog", { name: "Launch all rails" })).getByText("1 rail · 1 spec")).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(worldRuns()[144]).toEqual({ state: "running", rail: 3 });
      expect(worldRuns()[142]).toEqual({ state: "review", rail: 1 });
    });

    it("autoplay does nothing when everything is already launched", () => {
      const show = stubIntersection();
      renderInWorld({
        142: { state: "draft", rail: 1 },
        143: { state: "ready", rail: 2 },
        144: { state: "merged", rail: 3 },
      });
      show();
      act(() => {
        vi.advanceTimersByTime(8000);
      });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getAllByText("Drop a spec onto this rail")).toHaveLength(3);
      expect(within(rail(1)).getByText("Draft PR")).toBeInTheDocument();
      expect(worldRuns()).toEqual({
        142: { state: "draft", rail: 1 },
        143: { state: "ready", rail: 2 },
        144: { state: "merged", rail: 3 },
      });
    });
  });
});

describe("RailsDemo in the site's language", () => {
  afterEach(() => {
    window.localStorage.removeItem("specrails-web:language");
  });

  it("speaks Spanish with the app's own strings", async () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <RailsDemo />
      </I18nProvider>,
    );
    expect(await screen.findByText("Nueva spec")).toBeInTheDocument();
    expect(screen.getAllByText("Suelta una spec en este rail")).toHaveLength(3);
    expect(screen.getByText("Inicio de sesión con Google + tema del sistema")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lanzar todos" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Mover #142 a un rail" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Rail 1/ }));
    expect(screen.getByText("Movida a Rail 1")).toBeInTheDocument();
    expect(screen.getByText("1 listo")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lanzar Rail 1" }));
    expect(screen.getByText("Rail 1 lanzado")).toBeInTheDocument();
    expect(screen.getByText("implement con 1 spec")).toBeInTheDocument();
    expect(screen.getByText("1 en ejecución")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Detener Rail 1" })).toBeEnabled();
  });
});
