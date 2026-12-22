import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import McpScene from "@/components/demos/McpScene";
import { I18nProvider } from "@/lib/i18n";
import { TERMINAL_COPY } from "@/lib/terminal-copy";

afterEach(cleanup);

const frame = () => screen.getByTitle(/^Specrails Desktop/) as HTMLIFrameElement;
const say = (data: unknown) => act(() => void window.dispatchEvent(new MessageEvent("message", { data, source: frame().contentWindow })));
const session = (more = {}) => ({ type: "specrails-demo:session", session: { project: "my-saas-app", lines: [], busy: false, suggestions: [], ...more } });

it("the terminal says what the app's demo tells it, and hands it each prompt and each answer", () => {
  render(<I18nProvider><McpScene /></I18nProvider>);
  expect(new URL(frame().src).searchParams.get("scene")).toBe("mcp");
  const post = vi.spyOn(frame().contentWindow!, "postMessage");
  say({ type: "specrails-demo:ready" });
  say(session());
  const field = screen.getByRole("textbox", { name: TERMINAL_COPY.en.input });
  fireEvent.change(field, { target: { value: "What is waiting?" } });
  fireEvent.submit(field);
  expect(post).toHaveBeenLastCalledWith({ type: "specrails-demo:prompt", text: "What is waiting?" }, window.location.origin);
  say(session({ busy: true, lines: [{ id: 1, kind: "confirm", text: "Merge #47?", yes: "Yes, merge", no: "No" }] }));
  fireEvent.click(screen.getByRole("button", { name: "Yes, merge" }));
  expect(post).toHaveBeenLastCalledWith({ type: "specrails-demo:answer", yes: true }, window.location.origin);
});

it("whichever window is used comes to the front", () => {
  render(<I18nProvider><McpScene /></I18nProvider>);
  const app = () => frame().closest(".app-window")!.className;
  expect(app()).not.toContain("md:z-10");
  act(() => frame().focus());
  fireEvent.blur(window);
  expect(app()).toContain("md:z-10");
  fireEvent.pointerDown(screen.getByRole("region", { name: "Claude Code" }));
  expect(app()).not.toContain("md:z-10");
});
