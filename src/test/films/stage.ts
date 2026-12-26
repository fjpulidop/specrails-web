/** jsdom has no PointerEvent, and does not take the window of the tests for a window. */
const RealMouseEvent = window.MouseEvent;
class Mouse extends RealMouseEvent {
  constructor(type: string, { view: _view, ...init }: MouseEventInit = {}) {
    super(type, init);
  }
}
Range.prototype.getBoundingClientRect ??= () => ({ x: 0, y: 0, width: 0, height: 0 }) as DOMRect;
Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
class Pointer extends Mouse {
  readonly pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? "";
  }
}
Object.assign(window, { MouseEvent: Mouse, PointerEvent: Pointer });

/** jsdom draws nothing: an element is where its `data-at="x y w h"` says, and it is hit there. */
export function layOut(win: Window & typeof globalThis, html: string): () => void {
  const real = win.Element.prototype.getBoundingClientRect;
  const point = win.document.elementFromPoint;
  win.document.body.innerHTML = html;
  const box = (element: Element) => {
    const at = element.closest("[data-at]")?.getAttribute("data-at")?.split(" ").map(Number) ?? [0, 0, 800, 600];
    return { x: at[0], y: at[1], width: at[2], height: at[3], left: at[0], top: at[1], right: at[0] + at[2], bottom: at[1] + at[3], toJSON: () => at } as DOMRect;
  };
  win.Element.prototype.getBoundingClientRect = function () {
    return box(this);
  };
  win.document.elementFromPoint = (x, y) => {
    const hit = [...win.document.body.querySelectorAll("[data-at]")].filter((element) => {
      const { left, right, top, bottom } = box(element);
      return x >= left && x <= right && y >= top && y <= bottom;
    });
    return hit[hit.length - 1] ?? win.document.body;
  };
  return () => {
    win.Element.prototype.getBoundingClientRect = real;
    win.document.elementFromPoint = point;
    win.document.body.innerHTML = "";
  };
}
