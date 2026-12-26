import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { StageScale } from "@/components/StageScale";

let resized: () => void;
let room = 0;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function show(width: number, from?: number) {
  room = width;
  vi.stubGlobal("ResizeObserver", class {
    constructor(changed: () => void) {
      resized = () => act(changed);
    }
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => room);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(700);
  render(<StageScale from={from}><p>window</p></StageScale>);
  const inner = screen.getByText("window").parentElement!;
  return { inner, outer: inner.parentElement! };
}

it("shows a whole window a little further away when there is less room than it needs", () => {
  const { inner, outer } = show(900);
  expect(inner.style.width).toBe("1080px");
  expect(inner.style.transform).toBe(`scale(${900 / 1080})`);
  expect(outer.style.height).toBe(`${Math.ceil((700 * 900) / 1080)}px`);
  room = 1200;
  resized();
  expect(inner.style.transform).toBe("");
  expect(outer.style.height).toBe("");
});

it("makes the window narrower, not smaller, where its text could no longer be read, unless it is asked for", () => {
  const { inner } = show(600);
  expect(inner.style.transform).toBe(`scale(${800 / 1080})`);
  expect(inner.style.width).toBe("810px");
  cleanup();
  const whole = show(540, 0).inner;
  expect(whole.style.transform).toBe("scale(0.5)");
  expect(whole.style.width).toBe("1080px");
});
