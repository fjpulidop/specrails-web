import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lendFocus } from "@/films/focus";
import type { StageWindow } from "@/films/hands";

let frame: HTMLIFrameElement;
let app: StageWindow;
/** What the app is told, in order. */
let told: string[];
const field = (name: string) => app.document.getElementById(name) as HTMLInputElement;
const listen = () => {
  for (const type of ["focus", "blur", "focusin", "focusout"])
    for (const target of [app, field("one"), field("two")])
      target.addEventListener(type, (event) => event.target === target && told.push(`${type} ${target === app ? "window" : (target as HTMLElement).id}`));
};

describe("the focus of an app in a film", () => {
  beforeEach(() => {
    document.body.innerHTML = '<iframe></iframe><button id="mute">Mute</button>';
    frame = document.querySelector("iframe")!;
    app = frame.contentWindow as StageWindow;
    app.document.body.innerHTML = '<input id="one"><input id="two"><p id="text">Text</p>';
    told = [];
    listen();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("goes where the app and the hand of the film take it", () => {
    lendFocus(app);
    field("one").focus();
    expect(told).toEqual(["focus one", "focusin one"]);
    told.length = 0;
    field("two").focus();
    expect(told).toEqual(["blur one", "focusout one", "focus two", "focusin two"]);
    expect(app.document.activeElement).toBe(field("two"));
    told.length = 0;
    field("two").blur();
    expect(told).toEqual(["blur two", "focusout two"]);
    expect(app.document.activeElement).toBe(app.document.body);
  });

  it("stays when the visitor's goes somewhere else, and the app does not hear of it", () => {
    const { focus, blur } = app.HTMLElement.prototype;
    lendFocus(app);
    field("one").focus();
    told.length = 0;
    // What the browser does when the focus leaves the frame, and when it is back.
    blur.call(field("one"));
    expect(app.document.activeElement).toBe(field("one"));
    expect(app.document.hasFocus()).toBe(true);
    focus.call(field("one"));
    expect(told).toEqual([]);
    // Who left it can still leave it for good.
    blur.call(field("one"));
    field("one").blur();
    expect(told).toEqual(["blur one", "focusout one"]);
  });

  it("moves the same when the browser is not in front, and says nothing of its own", () => {
    let given = "body";
    Object.defineProperty(app.Document.prototype, "activeElement", { configurable: true, get: () => app.document.querySelector(given) });
    app.HTMLElement.prototype.focus = function () {
      if (this.matches("input")) given = `#${this.id}`;
    };
    lendFocus(app);
    field("one").focus();
    field("two").focus();
    expect(told).toEqual(["focus one", "focusin one", "blur one", "focusout one", "focus two", "focusin two"]);
    app.document.getElementById("text")!.focus();
    expect(app.document.activeElement).toBe(field("two"));
  });

  it("is nobody's while its element cannot be used, or once it is gone", () => {
    const { blur } = app.HTMLElement.prototype;
    lendFocus(app);
    const one = field("one");
    one.focus();
    blur.call(one);
    one.disabled = true;
    expect(app.document.activeElement).toBe(app.document.body);
    one.disabled = false;
    expect(app.document.activeElement).toBe(one);
    one.remove();
    expect(app.document.activeElement).toBe(app.document.body);
  });

  it("keeps the one of the demo under it", () => {
    lendFocus(app);
    const demos = vi.fn();
    app.HTMLElement.prototype.focus = demos;
    field("one").focus({ preventScroll: true });
    expect(demos).toHaveBeenCalledWith({ preventScroll: true });
    expect(told).toEqual([]);
  });

  it("brings no keyboard to a touch screen, and the app makes no room for one", () => {
    Object.defineProperty(app.navigator, "maxTouchPoints", { configurable: true, get: () => 5 });
    app.document.body.insertAdjacentHTML("beforeend", '<div id="message" contenteditable tabindex="0"></div><button id="send">Send</button>');
    lendFocus(app);
    expect(app.navigator.maxTouchPoints).toBe(0);
    const modes: Array<string | null> = [];
    app.HTMLElement.prototype.focus = function () {
      modes.push(this.getAttribute("inputmode"));
    };
    for (const id of ["one", "message", "send"]) app.document.getElementById(id)!.focus();
    // The browser looks at it when the field gets the focus, not later.
    expect(modes).toEqual(["none", "none", null]);
  });

  it("leaves a visitor who goes by keyboard where they are", () => {
    lendFocus(app);
    const mute = document.getElementById("mute")!;
    const back = vi.spyOn(mute, "focus");
    const visible = vi.spyOn(mute, "matches").mockReturnValue(true);
    mute.focus();
    field("one").focus();
    expect(back).toHaveBeenCalledTimes(2);
    expect(app.document.activeElement).toBe(field("one"));
    // From who uses the pointer, the app takes it.
    visible.mockReturnValue(false);
    field("two").focus();
    expect(back).toHaveBeenCalledTimes(2);
  });
});
