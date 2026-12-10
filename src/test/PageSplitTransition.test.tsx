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
  document.querySelectorAll(".page-split, #root, [data-state]").forEach((el) => el.remove());
  delete document.documentElement.dataset.pageSplit;
});

const layer = () => document.querySelector<HTMLElement>('[data-testid="page-split"]');
/** Waits for the transition in flight to finish, so tests do not overlap. */
const finished = () => waitFor(() => expect(layer()).toBeNull(), { timeout: 2000 });

describe("PageSplitTransition", () => {
  // Runs first: the module remembers that the visit has seen the full transition.
  it("parts the page along a rail into the downloads, then cleans up", async () => {
    mockReducedMotion(false);
    window.sessionStorage.clear();
    renderApp();
    const link = screen.getByText("Download");
    link.focus();
    fireEvent.click(link);
    await waitFor(() => expect(layer()).not.toBeNull());
    const split = layer()!;
    expect(split).toHaveAttribute("aria-hidden", "true");
    expect(split).not.toHaveClass("page-split--quick");
    expect(split.querySelectorAll(".page-split__half--top, .page-split__half--bottom")).toHaveLength(2);
    expect(split.querySelectorAll(".page-split__rail .page-split__runner .page-split__mark svg")).toHaveLength(1);
    // Two still, inert copies of the page that was in view.
    const copies = split.querySelectorAll<HTMLElement>(".page-split__viewport");
    expect(copies).toHaveLength(2);
    copies.forEach((copy) => {
      expect(copy.inert).toBe(true);
      expect(copy.querySelector(".page-split__page")?.textContent).toContain("Download");
      expect(copy.querySelector("#root")).toBeNull();
    });
    await screen.findByRole("heading", { name: "Downloads" });
    await waitFor(() => expect(split).toHaveClass("is-open"));
    expect(document.documentElement.dataset.pageSplit).toBe("");
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.activeElement).toBe(document.body);
    await finished();
    expect(document.documentElement).not.toHaveAttribute("data-page-split");
    expect(window.sessionStorage.getItem("specrails:page-split")).toBe("1");
  });

  it("plays the short variant on the following page changes", async () => {
    mockReducedMotion(false);
    renderApp();
    fireEvent.click(screen.getByText("Download"));
    await waitFor(() => expect(layer()).toHaveClass("page-split--quick", "is-open"));
    expect(document.documentElement.dataset.pageSplit).toBe("quick");
    const opened = performance.now();
    await finished();
    expect(performance.now() - opened).toBeLessThan(700);
  });

  it("carries what is open over the page (the mobile menu) into the copies", async () => {
    mockReducedMotion(false);
    const menu = document.createElement("div");
    menu.setAttribute("role", "dialog");
    menu.dataset.state = "open";
    menu.id = "menu";
    menu.textContent = "Menu";
    document.body.append(menu);
    renderApp();
    fireEvent.click(screen.getByText("Download"));
    await waitFor(() => expect(layer()).not.toBeNull());
    const copies = layer()!.querySelectorAll('.page-split__viewport > [role="dialog"]');
    expect(copies).toHaveLength(2);
    copies.forEach((copy) => expect(copy).not.toHaveAttribute("id"));
    await finished();
  });

  it("keeps the navigation bar out of the copies, so the real one stays on screen", async () => {
    mockReducedMotion(false);
    const root = document.createElement("div");
    root.id = "root";
    document.body.append(root);
    render(
      <MemoryRouter initialEntries={["/"]}>
        <PageSplitTransition />
        <Routes>
          <Route path="/" element={<div><nav className="fixed top-0">Site</nav><main><Link to="/download">Download</Link></main></div>} />
          <Route path="/download" element={<div><nav className="fixed top-0">Site</nav><main><h1>Downloads</h1></main></div>} />
        </Routes>
      </MemoryRouter>,
      { container: root },
    );
    fireEvent.click(screen.getByText("Download"));
    await waitFor(() => expect(layer()).not.toBeNull());
    expect(document.documentElement).toHaveAttribute("data-page-split-nav");
    const copies = layer()!.querySelectorAll<HTMLElement>(".page-split__viewport nav");
    expect(copies).toHaveLength(2);
    copies.forEach((copy) => expect(copy.style.visibility).toBe("hidden"));
    expect(root.querySelector("nav")!.style.visibility).toBe("");
    await finished();
    expect(document.documentElement).not.toHaveAttribute("data-page-split-nav");
  });

  it("navigates plainly while a transition is in flight", async () => {
    mockReducedMotion(false);
    render(
      <MemoryRouter initialEntries={["/"]}>
        <PageSplitTransition />
        <Link to="/download">Download</Link>
        <Link to="/other">Other</Link>
        <Routes>
          <Route path="/" element={<p>Home</p>} />
          <Route path="/download" element={<h1>Downloads</h1>} />
          <Route path="/other" element={<h1>Other page</h1>} />
        </Routes>
      </MemoryRouter>,
      { container: (() => { const root = document.createElement("div"); root.id = "root"; document.body.append(root); return root; })() },
    );
    fireEvent.click(screen.getByText("Download"));
    await waitFor(() => expect(layer()).not.toBeNull());
    await act(async () => { fireEvent.click(screen.getAllByText("Other")[0]); });
    expect(document.querySelectorAll(".page-split")).toHaveLength(1);
    await finished();
    expect(screen.getByRole("heading", { name: "Other page" })).toBeInTheDocument();
  });

  it("loads the next page's code before stepping into it, and on pointing at its link", async () => {
    mockReducedMotion(false);
    const preload = vi.fn(() => Promise.resolve());
    const root = document.createElement("div");
    root.id = "root";
    document.body.append(root);
    render(
      <MemoryRouter initialEntries={["/"]}>
        <PageSplitTransition preload={preload} />
        <Routes>
          <Route path="/" element={<Link to="/download">Download</Link>} />
          <Route path="/download" element={<h1>Downloads</h1>} />
        </Routes>
      </MemoryRouter>,
      { container: root },
    );
    fireEvent.focusIn(screen.getByText("Download"));
    expect(preload).toHaveBeenCalledWith("/download");
    fireEvent.click(screen.getByText("Download"));
    await screen.findByRole("heading", { name: "Downloads" });
    expect(preload).toHaveBeenCalledTimes(2);
    await finished();
  });

  it("leaves modified clicks to the browser", () => {
    mockReducedMotion(false);
    renderApp();
    fireEvent.click(screen.getByText("Download"), { metaKey: true });
    expect(layer()).toBeNull();
  });

  it("leaves links that open elsewhere to the browser", () => {
    mockReducedMotion(false);
    renderApp();
    const link = screen.getByText("Download");
    link.setAttribute("target", "_blank");
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(layer()).toBeNull();
  });

  it("navigates without the transition under reduced motion", async () => {
    mockReducedMotion(true);
    renderApp();
    await act(async () => { fireEvent.click(screen.getByText("Download")); });
    expect(layer()).toBeNull();
    expect(screen.getByRole("heading", { name: "Downloads" })).toBeInTheDocument();
  });

  it("keeps links to a section of the same page as a plain scroll", () => {
    mockReducedMotion(false);
    renderApp();
    fireEvent.click(screen.getByText("Demos"));
    expect(layer()).toBeNull();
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
