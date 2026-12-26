import { afterEach, describe, expect, it, vi } from "vitest";
import * as hands from "@/films/hands";
import { layOut } from "./stage";

const win = window as hands.StageWindow;
let restore = () => {};
const page = (html: string) => (restore = layOut(win, html));

describe("the hands of a film", () => {
  afterEach(() => {
    restore();
    delete win.specrailsDemo;
  });

  it("finds a label in the language of the app, a text, or the control around it", () => {
    win.specrailsDemo = { t: (key, vars) => (key === "spec:save" ? "Guardar como Spec" : `Aceptar los ${vars?.count}`) };
    page(`
      <button data-at="10 10 100 30" id="save"><span>Guardar como Spec</span></button>
      <button data-at="10 50 100 30" id="all">Aceptar los 3</button>
      <button data-at="10 90 100 30" id="close" aria-label="Cerrar"></button>
      <p data-at="10 130 300 20" id="first">Trabaja en main</p>
      <p data-at="10 160 300 20" id="second">Trabaja en main</p>
      <p data-at="10 190 0 0">Escondido</p>
      <section data-at="400 0 200 200" id="panel"><p data-at="410 10 100 20" id="inside">Trabaja en main</p></section>`);
    const id = (target: hands.Target) => hands.findElement(win, target)?.id;
    expect(id({ key: "spec:save" })).toBe("save");
    expect(id({ key: "spec:all", vars: { count: 3 } })).toBe("all");
    expect(id({ text: "Cerrar" })).toBe("close");
    expect(id({ text: "Trabaja" })).toBeUndefined();
    expect(id({ text: "Trabaja", match: "starts" })).toBe("first");
    expect(id({ text: "en ma", match: "has", nth: 1 })).toBe("second");
    expect(id({ text: "Trabaja en main", nth: -1 })).toBe("inside");
    expect(id({ text: "Trabaja en main", in: { css: "#panel" } })).toBe("inside");
    expect(id({ css: "p", text: "Trabaja en main", nth: 1 })).toBe("second");
    expect(id({ text: "Escondido" })).toBeUndefined();
    expect(id({ text: "Trabaja en main", in: { css: "#nowhere" } })).toBeUndefined();
    expect(hands.find(win, { css: "#save" })).toEqual({ x: 10, y: 10, w: 100, h: 30 });
  });

  it("presses with everything a mouse sends, and leaves the field it was in", () => {
    page(`<input data-at="0 0 100 20" id="field"><button data-at="0 40 100 20" id="go">Go</button><h2 data-at="0 80 100 20" id="title">Title</h2>`);
    const go = document.getElementById("go")!;
    const heard: string[] = [];
    for (const type of ["pointerover", "mousemove", "pointerdown", "mousedown", "pointerup", "mouseup", "click"]) go.addEventListener(type, () => heard.push(type));
    hands.hover(win, 50, 50);
    hands.press(win, 50, 50);
    expect(document.activeElement).toBe(go);
    hands.release(win, 50, 50);
    expect(heard).toEqual(["pointerover", "mousemove", "pointerdown", "mousedown", "pointerup", "mouseup", "click"]);
    hands.press(win, 50, 10);
    expect(document.activeElement?.id).toBe("field");
    hands.press(win, 50, 90);
    expect(document.activeElement).toBe(document.body);
  });

  it("writes so the app hears it, and Enter sends the form of a one-line field", () => {
    page(`<form id="form"><input data-at="0 0 100 20" id="field"></form><textarea data-at="0 40 100 20" id="long"></textarea><div contenteditable="true" data-at="0 80 100 20" id="free"></div>`);
    const field = document.getElementById("field") as HTMLInputElement;
    const heard: string[] = [];
    document.body.addEventListener("input", (event) => heard.push((event as InputEvent).data ?? ""));
    const sent = vi.fn((event: Event) => event.preventDefault());
    document.getElementById("form")!.addEventListener("submit", sent);
    hands.write(win, { css: "#field" }, "CSV");
    hands.write(win, { css: "#long" }, "Una línea");
    hands.write(win, { css: "#free" }, "Libre");
    hands.write(win, { css: "#nowhere" }, "x");
    expect([field.value, (document.getElementById("long") as HTMLTextAreaElement).value, document.getElementById("free")!.textContent]).toEqual(["CSV", "Una línea", "Libre"]);
    expect(heard).toEqual(["V", "a", "e"]);
    field.focus();
    hands.key(win, "Enter");
    expect(sent).toHaveBeenCalledTimes(1);
    field.addEventListener("keydown", (event) => event.preventDefault());
    hands.key(win, "Enter");
    expect(sent).toHaveBeenCalledTimes(1);
  });

  it("scrolls to what is out of sight, at once or with a movement", () => {
    page(`<div id="list" data-at="0 0 200 200"><button id="far" data-at="0 900 100 20">Far</button></div>`);
    const list = document.getElementById("list")!;
    const far = document.getElementById("far")!;
    list.scrollTo = vi.fn() as unknown as typeof list.scrollTo;
    far.scrollIntoView = vi.fn(() => {
      list.scrollTop = 800;
      far.setAttribute("data-at", "0 100 100 20");
    });
    expect(hands.reveal(win, { css: "#far" })).toEqual({ x: 0, y: 100, w: 100, h: 20 });
    expect(list.scrollTo).toHaveBeenCalledWith({ top: 800, behavior: "smooth" });
    expect(list.scrollTop).toBe(0);
    hands.reveal(win, { css: "#far" });
    expect(far.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(hands.reveal(win, { css: "#nowhere" })).toBeNull();
  });

  it("goes round the words of a line, and round the whole of a control", () => {
    page(`<p id="line" data-at="0 0 600 20">shop-web</p><button id="go" data-at="0 40 100 20">Go</button><div id="row" data-at="0 80 600 20"><button data-at="0 80 20 20">x</button>shop</div><label id="tick" data-at="0 120 600 20"><input type="checkbox">shop-web</label><button id="choice" aria-pressed="true" data-at="0 160 80 24">For you to judge</button>`);
    const words = vi.spyOn(Range.prototype, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, width: 62, height: 20 } as DOMRect);
    expect(hands.ink(win, { css: "#line" })).toEqual({ x: 0, y: 0, w: 62, h: 20 });
    expect(hands.ink(win, { css: "#go" })).toBeNull();
    expect(hands.ink(win, { css: "#row" })).toBeNull();
    // A row that can be ticked is read too, and so is one choice of several.
    expect(hands.ink(win, { css: "#tick" })).toEqual({ x: 0, y: 0, w: 62, h: 20 });
    expect(hands.ink(win, { css: "#choice" })).toEqual({ x: 0, y: 0, w: 62, h: 20 });
    words.mockRestore();
  });

  it("tells the lines of a sentence, and takes a list for one thing", () => {
    page(`<p id="sentence" data-at="0 0 300 40">It is ready to go out in <code style="display:inline">main</code>.</p><div id="list" data-at="0 40 300 40"><p>One</p><p>Another</p></div><button id="go" data-at="0 80 100 20">Go</button>`);
    const whole = vi.spyOn(Range.prototype, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, width: 300, height: 40 } as DOMRect);
    const each = vi.spyOn(Range.prototype, "getClientRects").mockReturnValue([
      { x: 0, y: 0, width: 200, height: 20 },
      { x: 200, y: 2, width: 100, height: 16 },
      { x: 0, y: 20, width: 80, height: 20 },
      { x: 80, y: 20, width: 0, height: 20 },
    ] as unknown as DOMRectList);
    expect(hands.lines(win, { css: "#sentence" })).toEqual([{ x: 0, y: 0, w: 300, h: 20 }, { x: 0, y: 20, w: 80, h: 20 }]);
    expect(hands.lines(win, { css: "#list" })).toEqual([{ x: 0, y: 0, w: 300, h: 40 }]);
    expect(hands.lines(win, { css: "#go" })).toEqual([]);
    whole.mockRestore();
    each.mockRestore();
  });

  it("goes no further than what is seen of a line that does not fit", () => {
    page(`<div style="overflow-x:hidden" data-at="10 0 200 20"><p id="cut" style="overflow-x:visible" data-at="10 0 620 20">It needs the test key of the payment service, and only you can make it</p></div>`);
    const long = { x: 10, y: 0, width: 620, height: 20 } as DOMRect;
    const whole = vi.spyOn(Range.prototype, "getBoundingClientRect").mockReturnValue(long);
    const each = vi.spyOn(Range.prototype, "getClientRects").mockReturnValue([long] as unknown as DOMRectList);
    expect(hands.ink(win, { css: "#cut" })).toEqual({ x: 10, y: 0, w: 200, h: 20 });
    expect(hands.lines(win, { css: "#cut" })).toEqual([{ x: 10, y: 0, w: 200, h: 20 }]);
    whole.mockRestore();
    each.mockRestore();
  });

  it("waits for a control the app is not letting anyone use", () => {
    page(`<button id="busy" data-at="0 0 100 20" disabled>Saving</button><button id="free" data-at="0 40 100 20">Save</button>`);
    expect(hands.resting(win, { css: "#busy" })).toBe(true);
    expect(hands.resting(win, { css: "#free" })).toBe(false);
  });

  it("asks the phone's app where its things are, and to write", () => {
    const find = vi.fn((target: hands.Target) => (target.key === "send" ? { x: 1, y: 2, w: 3, h: 4 } : null));
    const reveal = vi.fn();
    const write = vi.fn();
    win.specrailsDemo = { find, reveal, write };
    expect(hands.find(win, { key: "send" })).toEqual({ x: 1, y: 2, w: 3, h: 4 });
    expect(hands.reveal(win, { key: "send" })).toEqual({ x: 1, y: 2, w: 3, h: 4 });
    expect(reveal).not.toHaveBeenCalled();
    expect(hands.reveal(win, { key: "further down" })).toBeNull();
    expect(reveal).toHaveBeenCalledWith({ key: "further down" });
    hands.write(win, { key: "send" }, "hi");
    expect(write).toHaveBeenCalledWith("hi");
    expect(hands.resting(win, { key: "send" })).toBe(false);
    expect(hands.ink(win, { key: "send" })).toBeNull();
  });

  it("presses a wide field near its start", () => {
    expect(hands.centre({ x: 0, y: 0, w: 900, h: 40 })).toEqual({ x: 160, y: 20 });
    expect(hands.centre({ x: 10, y: 0, w: 100, h: 40 })).toEqual({ x: 60, y: 20 });
  });
});
