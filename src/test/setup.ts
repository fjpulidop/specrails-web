import "@testing-library/jest-dom";
import { beforeEach } from "vitest";

// Node 26 also exposes localStorage, which can shadow jsdom's implementation.
// Keep browser storage deterministic and isolated for every test.
beforeEach(() => {
  const values = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => {
      values.delete(key);
    },
    setItem: (key, value) => {
      values.set(String(key), String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: storage,
    configurable: true,
  });
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
  });
});

// Polyfill pointer capture and scroll APIs missing in jsdom — required by Radix UI components
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
}
if (!Element.prototype.setPointerCapture) {
  Element.prototype.setPointerCapture = () => undefined;
}
if (!Element.prototype.releasePointerCapture) {
  Element.prototype.releasePointerCapture = () => undefined;
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => undefined;
}

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// jsdom plays no sound, and complains about it
HTMLMediaElement.prototype.play = () => Promise.resolve();
HTMLMediaElement.prototype.pause = () => undefined;

// jsdom defines window.scrollTo but throws "Not implemented" — override unconditionally
Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => undefined,
});

// IntersectionObserver stub for components using useScrollAnimation
if (!window.IntersectionObserver) {
  window.IntersectionObserver = class IntersectionObserver {
    constructor(cb: IntersectionObserverCallback) {
      void cb;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
}

// requestAnimationFrame stub — prevents canvas animation loops from continuing
// after test environment teardown (avoids "document is not defined" post-test errors)
let _rafId = 0;
window.requestAnimationFrame = (_cb: FrameRequestCallback) => ++_rafId;
window.cancelAnimationFrame = () => {};
