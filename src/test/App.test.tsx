/**
 * App routing tests.
 *
 * We mock every page-level component with lightweight stubs so that
 * importing and rendering the *real* App module is fast, and the coverage
 * tool sees App.tsx as exercised.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";

// --- Mock page modules BEFORE importing App ---

vi.mock("@/pages/Index", () => ({
  default: () => <div data-testid="page-index">Index</div>,
}));
vi.mock("@/pages/NotFound", () => ({
  default: () => <div data-testid="page-not-found">404</div>,
}));
vi.mock("@/pages/DocsLayout", () => ({
  default: () => <div data-testid="page-docs-layout">DocsLayout</div>,
}));
vi.mock("@/pages/DocPage", () => ({
  default: () => <div data-testid="page-doc">DocPage</div>,
}));
vi.mock("@/pages/DocsIndex", () => ({
  default: () => <div data-testid="page-docs-index">DocsIndex</div>,
}));
vi.mock("@/pages/CloudPage", () => ({
  default: () => <div data-testid="page-cloud">CloudPage</div>,
}));
// Import App *after* mocks are in place
import App from "@/App";

describe("App", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("renders without crashing", () => {
    expect(() => render(<App />)).not.toThrow();
  });

  it("renders the Index page at the default route", () => {
    render(<App />);
    expect(screen.getByTestId("page-index")).toBeInTheDocument();
  });

  it("has a page for Specrails Cloud", async () => {
    window.history.replaceState(null, "", "/cloud");
    render(<App />);
    expect(await screen.findByTestId("page-cloud")).toBeInTheDocument();
  });

  it("sends legacy /core links to the start of the guide", async () => {
    window.history.replaceState(null, "", "/core");
    render(<App />);
    expect(await screen.findByTestId("page-docs-layout")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/docs/getting-started");
  });

  it("sends a guide page that no longer exists to the page that replaced it", async () => {
    window.history.replaceState(null, "", "/docs/pipeline-batch-implement-and-multi-feature");
    render(<App />);
    expect(await screen.findByTestId("page-docs-layout")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/docs/building-live-or-alone");
  });

  it("sends a removed guide page nothing replaced to the guide index", async () => {
    window.history.replaceState(null, "", "/docs/integrations-mobile-app-testing");
    render(<App />);
    expect(await screen.findByTestId("page-docs-layout")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/docs");
  });
});
