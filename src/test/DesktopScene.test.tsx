import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DesktopScene } from "@/components/demos/DesktopScene";
import { DEMO_COPY } from "@/lib/demo-copy";
import { I18nProvider } from "@/lib/i18n";
import { setTheme } from "@/lib/theme";

afterEach(() => {
  cleanup();
  act(() => setTheme("dark"));
});

const frame = () => screen.getByTitle(/^Specrails Desktop/) as HTMLIFrameElement;
const say = (data: unknown, source: MessageEventSource | null) => act(() => void window.dispatchEvent(new MessageEvent("message", { data, source })));

describe("DesktopScene", () => {
  it("frames the app's own demo in the site's language and theme, covered until the scene is there", () => {
    render(<I18nProvider><DesktopScene scene="intent" /></I18nProvider>);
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
    render(<I18nProvider><DesktopScene scene="intent" /></I18nProvider>);
    const before = frame();
    const post = vi.spyOn(before.contentWindow!, "postMessage");
    say({ type: "specrails-demo:ready" }, before.contentWindow);
    act(() => setTheme("light"));
    expect(frame()).toBe(before);
    expect(post).toHaveBeenLastCalledWith({ type: "specrails-demo:theme", theme: "graphite-light" }, window.location.origin);
  });
});
