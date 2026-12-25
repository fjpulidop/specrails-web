import { act, cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFullscreen } from "@/hooks/useFullscreen";

const element = document.createElement("div");
/** What the browser has as big as the screen, under the name it gives it. */
const holds = (name: "fullscreenElement" | "webkitFullscreenElement", value: Element | null) => {
  Object.defineProperty(document, name, { configurable: true, value });
  fireEvent(document, new Event(name === "fullscreenElement" ? "fullscreenchange" : "webkitfullscreenchange"));
};
const open = () => renderHook(() => useFullscreen({ current: element })).result;

describe("useFullscreen", () => {
  beforeEach(() => {
    document.exitFullscreen = vi.fn(() => Promise.resolve());
  });
  afterEach(() => {
    cleanup();
    for (const name of ["requestFullscreen", "webkitRequestFullscreen"]) delete (element as unknown as Record<string, unknown>)[name];
    for (const name of ["fullscreenElement", "webkitFullscreenElement", "exitFullscreen", "webkitExitFullscreen"]) delete (document as unknown as Record<string, unknown>)[name];
  });

  it("asks the browser for the screen, and gives it back", () => {
    element.requestFullscreen = vi.fn(() => Promise.resolve());
    const full = open();
    act(() => full.current.toggle());
    expect(element.requestFullscreen).toHaveBeenCalledTimes(1);
    act(() => holds("fullscreenElement", element));
    expect(full.current).toMatchObject({ on: true, filling: false });
    act(() => full.current.toggle());
    expect(document.exitFullscreen).toHaveBeenCalledTimes(1);
    act(() => holds("fullscreenElement", null));
    expect(full.current.on).toBe(false);
    // Something else of the page as big as the screen is not this.
    act(() => holds("fullscreenElement", document.body));
    expect(full.current.on).toBe(false);
  });

  it("knows the names an older Safari gives to it", () => {
    const [ask, leave] = [vi.fn(), vi.fn()];
    Object.assign(element, { webkitRequestFullscreen: ask });
    Object.assign(document, { webkitExitFullscreen: leave });
    const full = open();
    act(() => full.current.toggle());
    expect(ask).toHaveBeenCalledTimes(1);
    act(() => holds("webkitFullscreenElement", element));
    expect(full.current.on).toBe(true);
    act(() => full.current.leave());
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it("fills the window where there is none, or it is denied, and the page behind it stays still", async () => {
    document.documentElement.style.overflow = "clip";
    const full = open();
    act(() => full.current.toggle());
    expect(full.current).toMatchObject({ on: true, filling: true });
    expect(document.documentElement.style.overflow).toBe("hidden");
    act(() => full.current.toggle());
    expect(full.current.on).toBe(false);
    expect(document.documentElement.style.overflow).toBe("clip");
    element.requestFullscreen = vi.fn(() => Promise.reject(new TypeError("denied")));
    await act(async () => full.current.toggle());
    expect(full.current.filling).toBe(true);
    act(() => void fireEvent.keyDown(document, { key: "Escape" }));
    expect(full.current.filling).toBe(false);
    document.documentElement.style.overflow = "";
  });
});
