import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import { MemoryRouter, Link, Route, Routes } from "react-router-dom";
import { PageSplitTransition, isOtherSitePage, splitsOnTheWayTo } from "@/components/PageSplitTransition";

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes("reduce"), media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

function App() {
  return (
    <>
      <PageSplitTransition />
      <Routes>
        <Route path="/" element={<><Link to="/download">Download</Link><a href="#demos">Demos</a></>} />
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

describe("PageSplitTransition", () => {
  it("splits the page in view into two copies, opens into the downloads and cleans up", async () => {
    mockReducedMotion(false);
    renderApp();
    fireEvent.click(screen.getByText("Download"));
    await waitFor(() => expect(document.querySelector(".page-split")).not.toBeNull());
    const layer = document.querySelector(".page-split");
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

  it("keeps links to a section of the same page as a plain scroll", () => {
    mockReducedMotion(false);
    renderApp();
    fireEvent.click(screen.getByText("Demos"));
    expect(document.querySelector(".page-split")).toBeNull();
  });
});

describe("isOtherSitePage", () => {
  const here = new URL("https://specrails.dev/") as unknown as Location;
  const url = (path: string) => new URL(path, "https://specrails.dev/");
  it("is true for another page of the site", () => {
    expect(isOtherSitePage(url("/download"), here)).toBe(true);
    expect(isOtherSitePage(url("/docs/getting-started"), here)).toBe(true);
  });
  it("is false for the same page, static files, the companion web app and other sites", () => {
    expect(isOtherSitePage(url("/#product"), here)).toBe(false);
    expect(isOtherSitePage(url("/videos/specrails-ep0.html"), here)).toBe(false);
    expect(isOtherSitePage(url("/companion-app/"), here)).toBe(false);
    expect(isOtherSitePage(new URL("https://github.com/fjpulidop/specrails-desktop"), here)).toBe(false);
  });
});

describe("splitsOnTheWayTo", () => {
  const url = (path: string) => new URL(path, "https://specrails.dev/");
  const at = (path: string) => url(path) as unknown as Location;
  it("plays between pages, and into or out of the documentation", () => {
    expect(splitsOnTheWayTo(url("/download"), at("/"))).toBe(true);
    expect(splitsOnTheWayTo(url("/docs"), at("/"))).toBe(true);
    expect(splitsOnTheWayTo(url("/download"), at("/docs/getting-started"))).toBe(true);
  });
  it("stays out of the way while reading the documentation", () => {
    expect(splitsOnTheWayTo(url("/docs/getting-started"), at("/docs"))).toBe(false);
    expect(splitsOnTheWayTo(url("/docs/pipeline-rails-and-jobs"), at("/docs/getting-started"))).toBe(false);
  });
});
