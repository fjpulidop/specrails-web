import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import { MemoryRouter, Link, Route, Routes } from "react-router-dom";
import { DownloadSplitTransition } from "@/components/DownloadSplitTransition";

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes("reduce"), media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

function App() {
  return (
    <>
      <DownloadSplitTransition />
      <Routes>
        <Route path="/" element={<Link to="/download">Download</Link>} />
        <Route path="/download" element={<h1>Downloads</h1>} />
      </Routes>
    </>
  );
}

function renderApp() {
  const root = document.createElement("div");
  root.id = "root";
  document.body.append(root);
  return render(<MemoryRouter initialEntries={["/"]}><App /></MemoryRouter>, { container: root });
}

beforeEach(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => {
  vi.useRealTimers();
  document.querySelectorAll(".page-split, #root").forEach((el) => el.remove());
  delete document.documentElement.dataset.pageSplit;
});

describe("DownloadSplitTransition", () => {
  it("splits the page in view into two copies, opens into the downloads and cleans up", async () => {
    mockReducedMotion(false);
    renderApp();
    fireEvent.click(screen.getByText("Download"));
    const layer = document.querySelector(".page-split");
    expect(layer).not.toBeNull();
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer!.querySelectorAll(".page-split__half--left, .page-split__half--right")).toHaveLength(2);
    expect(layer!.querySelector(".page-split__page")?.textContent).toContain("Download");
    await screen.findByRole("heading", { name: "Downloads" });
    await waitFor(() => expect(document.querySelector(".page-split")).toBeNull(), { timeout: 2000 });
  });

  it("leaves modified clicks to the browser", () => {
    mockReducedMotion(false);
    renderApp();
    fireEvent.click(screen.getByText("Download"), { metaKey: true });
    expect(document.querySelector(".page-split")).toBeNull();
  });

  it("navigates without the split under reduced motion", async () => {
    mockReducedMotion(true);
    renderApp();
    await act(async () => { fireEvent.click(screen.getByText("Download")); });
    expect(document.querySelector(".page-split")).toBeNull();
    expect(screen.getByRole("heading", { name: "Downloads" })).toBeInTheDocument();
  });
});
