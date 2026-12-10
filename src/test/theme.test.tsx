import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "@/components/ThemeToggle";
import { THEME_KEY } from "@/lib/theme";
import indexHtml from "../../index.html?raw";

const root = document.documentElement;
const realMatchMedia = window.matchMedia;
let systemLight = false;
let systemChanged: (() => void) | undefined;

beforeEach(() => {
  root.dataset.theme = "dark";
  systemLight = false;
  window.matchMedia = vi.fn((query: string) => ({
    matches: query.includes("light") && systemLight,
    addEventListener: (_: string, listener: () => void) => { if (query.includes("light")) systemChanged = listener; },
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  window.matchMedia = realMatchMedia;
  delete root.dataset.theme;
});

function boot() {
  const script = indexHtml.match(/<script>([\s\S]*?)<\/script>/)![1];
  if (!document.querySelector('meta[name="theme-color"]')) {
    document.head.insertAdjacentHTML("beforeend", '<meta name="theme-color" content="#1a1a1a">');
  }
  new Function(script)();
}

describe("site theme", () => {
  it("opens light on a light system and dark on a dark one", () => {
    boot();
    expect(root.dataset.theme).toBe("dark");
    systemLight = true;
    boot();
    expect(root.dataset.theme).toBe("light");
  });

  it("opens in the theme the visitor chose, whatever the system says", () => {
    systemLight = true;
    localStorage.setItem(THEME_KEY, "dark");
    boot();
    expect(root.dataset.theme).toBe("dark");
  });

  it("switches and remembers the choice", async () => {
    render(<ThemeToggle />);
    await userEvent.click(screen.getByRole("button", { name: "Change color theme" }));
    expect(root.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
    await userEvent.click(screen.getByRole("button"));
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
  });

  it("follows the system live until the visitor chooses", async () => {
    render(<ThemeToggle />);
    systemLight = true;
    act(() => systemChanged?.());
    expect(root.dataset.theme).toBe("light");
    await userEvent.click(screen.getByRole("button"));
    act(() => systemChanged?.());
    expect(root.dataset.theme).toBe("dark");
  });

  it("takes the choice made in another tab", () => {
    render(<ThemeToggle />);
    localStorage.setItem(THEME_KEY, "light");
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: THEME_KEY })); });
    expect(root.dataset.theme).toBe("light");
  });
});
