import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RailsDemo from "@/components/demos/RailsDemo";

const rail = (n: number) => screen.getByRole("group", { name: `Rail ${n}` });

function moveToRail(spec: number, n: number) {
  fireEvent.click(screen.getByRole("button", { name: `Move #${spec} to a rail` }));
  fireEvent.click(screen.getByRole("menuitem", { name: new RegExp(`Rail ${n}`) }));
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

  it("swaps the previous spec back to the grid when a rail is reused", () => {
    render(<RailsDemo />);
    moveToRail(142, 1);
    moveToRail(145, 1);
    expect(within(rail(1)).getByText("Drag-and-drop ticket order")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Move #142 to a rail" })).toBeInTheDocument();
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
    expect(within(rail(3)).getByText("Release to add it to this rail")).toBeInTheDocument();
    fireEvent.drop(rail(3), { dataTransfer });
    expect(within(rail(3)).getByText("Export job reports")).toBeInTheDocument();
  });

  it("launches every loaded rail with the rocket, reaches review and merges into Done", () => {
    render(<RailsDemo />);
    moveToRail(142, 1);
    moveToRail(143, 2);
    fireEvent.click(screen.getByRole("button", { name: "Launch all" }));

    expect(within(rail(1)).getByText("Running")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Running")).toBeInTheDocument();
    expect(screen.getByText("2 running")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(within(rail(1)).getByText("Building…")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(within(rail(1)).getByText("Ready for review")).toBeInTheDocument();
    expect(within(rail(2)).getByText("Ready for review")).toBeInTheDocument();
    expect(within(rail(1)).getByText("PR #214 ready")).toBeInTheDocument();
    expect(screen.getByText("2 ready")).toBeInTheDocument();

    expect(screen.getByText("11")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Merge PR #214" }));
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(within(rail(1)).getByText(/#142 merged/)).toBeInTheDocument();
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
    expect(screen.getByText("3 running")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getAllByText("Ready for review")).toHaveLength(3);
  });
});
