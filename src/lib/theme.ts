/**
 * Site theme: Graphite (dark) or Graphite Light. A first visit follows the
 * system's appearance, live; once the visitor picks one, that choice stays.
 * index.html applies the same rules before the first paint.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "specrails:theme";
const CANVAS: Record<Theme, string> = { dark: "#1a1a1a", light: "#fcfcfc" };
const SYSTEM_LIGHT = "(prefers-color-scheme: light)";

const listeners = new Set<() => void>();

function storedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null; // storage blocked: follow the system
  }
}

function preferredTheme(): Theme {
  return storedTheme() ?? (window.matchMedia?.(SYSTEM_LIGHT).matches ? "light" : "dark");
}

/** The theme on screen. */
export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme: Theme) {
  if (theme === currentTheme()) return;
  const root = document.documentElement;
  root.dataset.themeSwitching = "";
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  root.style.backgroundColor = CANVAS[theme];
  root.style.colorScheme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", CANVAS[theme]);
  listeners.forEach((listener) => listener());
  window.setTimeout(() => delete root.dataset.themeSwitching, 60);
}

/** The visitor's choice: remembered from now on. */
export function setTheme(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage blocked: the choice lasts until the page is left.
  }
  applyTheme(theme);
}

const follow = () => applyTheme(preferredTheme());
// Other tabs and the framed replicas share the choice through storage.
const onStorage = (event: StorageEvent) => {
  if (event.key === THEME_KEY || event.key === null) follow();
};
let system: MediaQueryList | undefined;
const onSystem = () => {
  if (!storedTheme()) follow();
};

export function subscribeTheme(listener: () => void) {
  if (listeners.size === 0) {
    system = window.matchMedia?.(SYSTEM_LIGHT);
    system?.addEventListener("change", onSystem);
    window.addEventListener("storage", onStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    system?.removeEventListener("change", onSystem);
    window.removeEventListener("storage", onStorage);
  };
}
