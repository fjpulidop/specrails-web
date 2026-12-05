import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Link, Route, Routes } from "react-router-dom";
import SplitReveal from "@/components/SplitReveal";

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes("reduce"), media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Link to="/download">Download</Link>} />
      <Route path="/download" element={<SplitReveal />} />
    </Routes>
  );
}

afterEach(() => { vi.useRealTimers(); });

describe("SplitReveal", () => {
  it("opens the screen when the visitor arrives from another page, then goes away", () => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    render(<MemoryRouter initialEntries={["/"]}><App /></MemoryRouter>);
    fireEvent.click(screen.getByText("Download"));
    const layer = screen.getByTestId("split-reveal");
    expect(layer).toHaveAttribute("aria-hidden", "true");
    act(() => { vi.advanceTimersByTime(1200); });
    expect(screen.queryByTestId("split-reveal")).toBeNull();
  });

  it("does not play on a direct load of the page", () => {
    mockReducedMotion(false);
    render(<MemoryRouter initialEntries={["/download"]}><App /></MemoryRouter>);
    expect(screen.queryByTestId("split-reveal")).toBeNull();
  });

  it("does not play under reduced motion", () => {
    mockReducedMotion(true);
    render(<MemoryRouter initialEntries={["/"]}><App /></MemoryRouter>);
    fireEvent.click(screen.getByText("Download"));
    expect(screen.queryByTestId("split-reveal")).toBeNull();
  });
});
