import { afterEach, expect, it } from "vitest";
import { unfold } from "@/films/episodes/places";
import { findElement, type StageWindow } from "@/films/hands";
import { layOut } from "./stage";

let restore = () => {};
afterEach(() => restore());

it.each([
  { panel: "folded", open: false, pressed: "BUTTON" },
  { panel: "open", open: true, pressed: "H2" },
])("presses to have the panel of a Spec open, when it is $panel", ({ open, pressed }) => {
  restore = layOut(window, `
    <div data-testid="mission-run-strip-panel" data-at="0 0 ${open ? "400 300" : "0 0"}"><h2 data-testid="spec-panel-title">Read a contract aloud</h2></div>
    <button data-testid="mission-run-strip-toggle" data-at="0 320 400 30" aria-expanded="${open}">Every criterion passes</button>`);
  expect(findElement(window as StageWindow, unfold.at)?.tagName).toBe(pressed);
});
