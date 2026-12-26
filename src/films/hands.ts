/*
 * What a person does in the app, done by a film: find something on the screen,
 * press it, write in it. In Specrails Desktop a target is named by the key of
 * its label in the app's own locales, so one script serves the eight
 * languages; in Companion, by the key its code gives it.
 */
export interface Target {
  /** A label of the app, by its locale key: `specPanel:actions.save`. */
  key?: string;
  /** What fills the label's gaps. */
  vars?: Record<string, unknown>;
  /** A text as it is on the screen. */
  text?: string;
  /** Enough that it starts, or contains, the text. */
  match?: "exact" | "starts" | "has";
  css?: string;
  /** Where to look for it. */
  in?: Target;
  /** Which one, when there are several; -1 is the last. */
  nth?: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What a demo build lends the page around it. */
interface DemoHandle {
  /** Desktop: a label in the language of the scene. */
  t?: (key: string, vars?: Record<string, unknown>) => string;
  /** Companion: where a widget is on its screen. */
  find?: (target: Target) => Rect | null;
  reveal?: (target: Target) => void;
  /** Companion: writes in the field that has the focus. */
  write?: (text: string) => void;
  /** Companion: closes every screen and sheet over the first one. */
  start?: () => void;
}

export type StageWindow = Window & typeof globalThis & { specrailsDemo?: DemoHandle };

const CLICKABLE = "button,a,input,textarea,select,label,summary,[role=button],[role=tab],[role=menuitem],[role=menuitemradio],[role=option],[role=switch],[role=checkbox],[role=radio],[contenteditable=true]";
const LABELS = ["aria-label", "placeholder", "title", "alt"] as const;
const clean = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").trim();

function visible(element: Element): boolean {
  const box = element.getBoundingClientRect();
  if (box.width < 1 || box.height < 1) return false;
  return element.checkVisibility?.({ checkOpacity: false, checkVisibilityCSS: true }) ?? true;
}

function byText(root: ParentNode, wanted: string, match: NonNullable<Target["match"]>): Element[] {
  const says = (text: string) => (match === "exact" ? text === wanted : match === "starts" ? text.startsWith(wanted) : text.includes(wanted));
  const found: Element[] = [];
  for (const element of root.querySelectorAll("*")) {
    if (element.closest("script,style,svg:not([aria-label])")) continue;
    const labelled = LABELS.some((name) => element.hasAttribute(name) && says(clean(element.getAttribute(name))));
    if (!labelled && !says(clean(element.textContent))) continue;
    if (visible(element)) found.push(element);
  }
  // The smallest one that says it, and what a person would press around it.
  const inner = found.filter((element) => !found.some((other) => other !== element && element.contains(other)));
  const pressable = inner.map((element) => element.closest(CLICKABLE) ?? element);
  return [...new Set(pressable)];
}

export function findElement(win: StageWindow, target: Target): Element | null {
  const root = target.in ? findElement(win, target.in) : win.document;
  if (!root) return null;
  const wanted = target.text ?? (target.key ? clean(win.specrailsDemo?.t?.(target.key, target.vars)) : undefined);
  let found: Element[] = target.css ? [...root.querySelectorAll(target.css)].filter(visible) : [];
  if (wanted !== undefined) found = target.css ? found.filter((element) => byText({ querySelectorAll: () => [element, ...element.querySelectorAll("*")] } as unknown as ParentNode, wanted, target.match ?? "exact").length) : byText(root, wanted, target.match ?? "exact");
  const nth = target.nth ?? 0;
  return found[nth < 0 ? found.length + nth : nth] ?? null;
}

export function find(win: StageWindow, target: Target): Rect | null {
  if (win.specrailsDemo?.find) return win.specrailsDemo.find(target);
  const element = findElement(win, target);
  return element && rectOf(element);
}

/** True while the app does not let it be used: it is still doing the thing before. */
export const resting = (win: StageWindow, target: Target): boolean => !win.specrailsDemo?.find && (findElement(win, target)?.matches(":disabled") ?? false);

function rectOf(element: Element): Rect {
  const { x, y, width: w, height: h } = element.getBoundingClientRect();
  return { x, y, w, h };
}

/** The words of a target; none of a control, which is marked whole. */
function wordsOf(win: StageWindow, target: Target): { element: Element; range: Range } | null {
  const element = win.specrailsDemo?.find ? null : findElement(win, target);
  // What can be ticked, or chosen from several, is read and not only pressed; and the next choice is too close to go round the whole.
  if (!element || (!element.matches("label,summary,[aria-pressed]") && (element.matches(CLICKABLE) || element.querySelector(CLICKABLE)))) return null;
  const range = win.document.createRange();
  range.selectNodeContents(element);
  return { element, range };
}

/** What is seen of a line of words: the app cuts the end of one that does not fit, and it is measured whole. */
function seen(win: StageWindow, element: Element, line: Rect): Rect {
  let box: Element | null = element;
  while (box && win.getComputedStyle(box).overflowX === "visible") box = box.parentElement;
  if (!box) return line;
  const { x, w } = rectOf(box);
  return { ...line, w: Math.min(line.w, x + w - line.x) };
}

/** What a pencil would go round: the words of a target rather than the line they are on. */
export function ink(win: StageWindow, target: Target): Rect | null {
  const words = wordsOf(win, target);
  const box = words?.range.getBoundingClientRect();
  return words && box && box.width > 0 && box.height > 0 ? seen(win, words.element, { x: box.x, y: box.y, w: box.width, h: box.height }) : null;
}

/** What it would go under: each line of a sentence that takes more than one. */
export function lines(win: StageWindow, target: Target): Rect[] {
  const words = wordsOf(win, target);
  const whole = ink(win, target);
  if (!words || !whole) return [];
  // Things one under another are not a sentence.
  if (![...words.element.querySelectorAll("*")].every((child) => win.getComputedStyle(child).display.startsWith("inline"))) return [whole];
  const rows: Rect[] = [];
  for (const { x, y, width: w, height: h } of words.range.getClientRects()) {
    if (w < 1 || h < 1) continue;
    const row = rows.find((other) => y + h / 2 > other.y && y + h / 2 < other.y + other.h);
    if (!row) rows.push({ x, y, w, h });
    else Object.assign(row, { x: Math.min(row.x, x), y: Math.min(row.y, y), w: Math.max(row.x + row.w, x + w) - Math.min(row.x, x), h: Math.max(row.y + row.h, y + h) - Math.min(row.y, y) });
  }
  return rows.length ? rows.map((row) => seen(win, words.element, row)) : [whole];
}

/** Where a person would press it: its centre, or its start when it is a wide field. */
export const centre = ({ x, y, w, h }: Rect) => ({ x: x + Math.min(w / 2, 160), y: y + h / 2 });

function elementAt(win: StageWindow, x: number, y: number): Element {
  let element: Element | null = win.document.elementFromPoint(x, y);
  while (element?.shadowRoot) {
    const inner = element.shadowRoot.elementFromPoint(x, y);
    if (!inner || inner === element) break;
    element = inner;
  }
  return element ?? win.document.body;
}

function send(win: StageWindow, element: Element, type: string, x: number, y: number, buttons: number): void {
  const init = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, buttons, view: win, detail: 1 };
  element.dispatchEvent(type.startsWith("pointer") ? new win.PointerEvent(type, { ...init, pointerId: 1, pointerType: "mouse", isPrimary: true }) : new win.MouseEvent(type, init));
}

/** The pointer rests on a point. */
export function hover(win: StageWindow, x: number, y: number): void {
  const element = elementAt(win, x, y);
  for (const type of ["pointerover", "pointerenter", "mouseover", "mouseenter", "pointermove", "mousemove"]) send(win, element, type, x, y, 0);
}

export function press(win: StageWindow, x: number, y: number): void {
  const element = elementAt(win, x, y);
  send(win, element, "pointerdown", x, y, 1);
  send(win, element, "mousedown", x, y, 1);
  const field = element.closest<HTMLElement>("input,textarea,[contenteditable=true],button,[tabindex]");
  // Pressing anywhere else leaves the field one was in.
  if (field) field.focus({ preventScroll: true });
  else (win.document.activeElement as HTMLElement | null)?.blur?.();
}

export function release(win: StageWindow, x: number, y: number): void {
  const element = elementAt(win, x, y);
  send(win, element, "pointerup", x, y, 0);
  send(win, element, "mouseup", x, y, 0);
  if (!win.specrailsDemo?.find) send(win, element, "click", x, y, 0);
}

/** The field says `text`, as if its last letter had just been typed. */
export function write(win: StageWindow, target: Target, text: string): void {
  if (win.specrailsDemo?.write) return win.specrailsDemo.write(text);
  const element = findElement(win, target);
  if (!element) return;
  if (element instanceof win.HTMLInputElement || element instanceof win.HTMLTextAreaElement) {
    const owner = element instanceof win.HTMLInputElement ? win.HTMLInputElement : win.HTMLTextAreaElement;
    Object.getOwnPropertyDescriptor(owner.prototype, "value")?.set?.call(element, text);
    element.dispatchEvent(new win.InputEvent("input", { bubbles: true, inputType: "insertText", data: text.slice(-1) }));
  } else {
    element.textContent = text;
    element.dispatchEvent(new win.InputEvent("input", { bubbles: true, inputType: "insertText", data: text.slice(-1) }));
  }
}

/** A key pressed where the focus is. */
export function key(win: StageWindow, name: string): void {
  const element = win.document.activeElement ?? win.document.body;
  const init = { key: name, code: name, bubbles: true, cancelable: true };
  const goes = element.dispatchEvent(new win.KeyboardEvent("keydown", init));
  // What the browser itself does with a real key: Enter in a one-line field sends its form.
  if (goes && name === "Enter" && element.matches("input")) (element as HTMLInputElement).form?.requestSubmit();
  element.dispatchEvent(new win.KeyboardEvent("keyup", init));
}

/** True when nothing around it hides its middle: a list that scrolls, or another panel over it. */
function inSight(win: StageWindow, element: Element): boolean {
  const { x, y } = centre(rectOf(element));
  if (x < 0 || y < 0 || x > win.innerWidth || y > win.innerHeight) return false;
  const there = elementAt(win, x, y);
  return element.contains(there) || there.contains(element);
}

/**
 * Brings a target to where it can be seen, and says where it will be. The
 * scrolling itself takes a moment on the screen; its end is known at once.
 */
export function reveal(win: StageWindow, target: Target, now = false): Rect | null {
  if (win.specrailsDemo?.find) {
    const rect = win.specrailsDemo.find(target);
    if (!rect) win.specrailsDemo.reveal?.(target);
    return rect;
  }
  const element = findElement(win, target);
  if (!element) return null;
  if (inSight(win, element)) return rectOf(element);
  const around: Array<[Element, number]> = [];
  for (let parent = element.parentElement; parent; parent = parent.parentElement) around.push([parent, parent.scrollTop]);
  element.scrollIntoView({ block: "center", behavior: "instant" });
  const rect = rectOf(element);
  if (now) return rect;
  for (const [parent, top] of around) {
    const end = parent.scrollTop;
    if (end === top) continue;
    parent.scrollTop = top;
    parent.scrollTo({ top: end, behavior: "smooth" });
  }
  return rect;
}
