import type { StageWindow } from "@/films/hands";

/** Where in the page a visitor is by keyboard. What a screen reader is on is there too, and an app of a film is hidden from it. */
function place(): HTMLElement | null {
  const element = document.activeElement;
  return element instanceof HTMLElement && element.tagName !== "IFRAME" && element.matches(":focus-visible") ? element : null;
}

/*
 * The focus of an app in a film. The browser has only one and it goes with the visitor: to a button of the page, to
 * another program. An app that loses it in the middle of a sentence takes the sentence for finished, so here each one
 * has its own, as it has its own clock: only the app and the hand of the film move it, and it never hears of the other.
 *
 * On a touch screen the focus of a field brings a keyboard, over whatever is there, and an app that knows of one makes
 * room for it. In a film nobody types: no keyboard comes, and no app expects it.
 */
export function lendFocus(win: StageWindow): void {
  const { document: page } = win;
  Object.defineProperty(win.navigator, "maxTouchPoints", { configurable: true, get: () => 0 });
  const proto = win.HTMLElement.prototype;
  const browsers = Object.getOwnPropertyDescriptor(win.Document.prototype, "activeElement")!.get!;
  const given = (): Element | null => {
    const element = browsers.call(page) as Element | null;
    return element === page.body ? null : element;
  };
  let at = given();

  const move = (to: Element | null) => {
    const from = at;
    if (from === to) return;
    at = to;
    const tell = (element: Element | null, type: string, relatedTarget: Element | null, bubbles: boolean) =>
      element?.isConnected && element.dispatchEvent(new win.FocusEvent(type, { relatedTarget, bubbles, composed: true }));
    tell(from, "blur", to, false);
    tell(from, "focusout", to, true);
    // Who was told may have sent it somewhere else.
    if (at !== to) return;
    tell(to, "focus", from, false);
    tell(to, "focusin", from, true);
  };

  for (const type of ["focus", "blur", "focusin", "focusout"])
    win.addEventListener(
      type,
      (event) => {
        if (!event.isTrusted) return;
        event.stopImmediatePropagation();
        // The app also gives it without asking for it: with a selection, or the label of a field.
        if (type === "focus" && event.target instanceof win.Element) move(event.target);
      },
      true,
    );
  page.hasFocus = () => true;
  Object.defineProperty(page, "activeElement", { configurable: true, get: () => given() ?? (at?.isConnected && !at.matches(":disabled") ? at : page.body) });

  let focus = proto.focus;
  const lent = function (this: HTMLElement, options?: FocusOptions) {
    const theirs = place();
    if (this.matches("input,textarea,[contenteditable]")) this.setAttribute("inputmode", "none");
    focus.call(this, options);
    // With another program in front the browser moves it and says nothing.
    if (given() === this) move(this);
    theirs?.focus({ preventScroll: true });
  };
  // The demo has its own, which it changes when somebody touches the app: this one stays around it.
  Object.defineProperty(proto, "focus", { configurable: true, get: () => lent, set: (next: typeof focus) => void (focus = next) });
  const { blur } = proto;
  proto.blur = function () {
    const had = page.activeElement === this;
    blur.call(this);
    if (had) move(null);
  };
}
