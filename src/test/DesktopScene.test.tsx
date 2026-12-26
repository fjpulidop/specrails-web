import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DesktopScene } from "@/components/demos/DesktopScene";
import { DEMO_COPY } from "@/lib/demo-copy";
import { I18nProvider } from "@/lib/i18n";
import { setTheme } from "@/lib/theme";

afterEach(() => {
  cleanup();
  act(() => setTheme("dark"));
  vi.useRealTimers();
});

const frame = () => screen.getByTitle(/^Specrails Desktop/) as HTMLIFrameElement;
const say = (data: unknown, source: MessageEventSource | null) => act(() => void window.dispatchEvent(new MessageEvent("message", { data, source })));

describe("DesktopScene", () => {
  it("frames the app's own demo in the site's language and theme, covered until the scene is there", () => {
    render(<I18nProvider><DesktopScene tab="intent" /></I18nProvider>);
    const url = new URL(frame().src);
    expect(url.pathname).toBe("/desktop-demo/demo.html");
    expect(Object.fromEntries(url.searchParams)).toEqual({ scene: "intent", lang: "en", theme: "graphite" });
    expect(screen.getByRole("status")).toHaveTextContent(DEMO_COPY.en.loading);
    say({ type: "specrails-demo:ready" }, window);
    expect(screen.getByRole("status")).toBeInTheDocument();
    say({ type: "specrails-demo:ready" }, frame().contentWindow);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("follows the site's theme without starting the scene over", () => {
    render(<I18nProvider><DesktopScene tab="intent" /></I18nProvider>);
    const before = frame();
    const post = vi.spyOn(before.contentWindow!, "postMessage");
    say({ type: "specrails-demo:ready" }, before.contentWindow);
    act(() => setTheme("light"));
    expect(frame()).toBe(before);
    expect(post).toHaveBeenLastCalledWith({ type: "specrails-demo:theme", theme: "graphite-light" }, window.location.origin);
  });

  it("offers to start again when the scene does not come", () => {
    vi.useFakeTimers();
    render(<I18nProvider><DesktopScene tab="rails" /></I18nProvider>);
    const lost = frame();
    act(() => void vi.advanceTimersByTime(19_000));
    expect(screen.getByRole("status")).toHaveTextContent(DEMO_COPY.en.loading);
    expect(screen.queryByRole("button")).toBeNull();
    act(() => void vi.advanceTimersByTime(2_000));
    expect(screen.getByRole("status")).not.toHaveTextContent(DEMO_COPY.en.loading);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(frame()).not.toBe(lost);
    expect(frame().src).toBe(lost.src);
    expect(screen.getByRole("status")).toHaveTextContent(DEMO_COPY.en.loading);
    // A slow one that gets there in the end is shown all the same.
    act(() => void vi.advanceTimersByTime(21_000));
    say({ type: "specrails-demo:ready" }, frame().contentWindow);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says that a screen did not come when it was opened, instead of leaving the empty window of an app without it", () => {
    render(<I18nProvider><DesktopScene tab="analytics" /></I18nProvider>);
    const lost = frame();
    say({ type: "specrails-demo:ready" }, lost.contentWindow);
    say({ type: "specrails-demo:lost" }, lost.contentWindow);
    expect(screen.getByRole("status")).toHaveTextContent("Part of the demo did not load.");
    expect(lost).toHaveClass("opacity-0");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(frame()).not.toBe(lost);
    expect(screen.getByRole("status")).toHaveTextContent(DEMO_COPY.en.loading);
  });
});
