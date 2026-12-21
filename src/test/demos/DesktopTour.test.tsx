import { act, fireEvent, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { controls, paths } from "@/components/demos/DesktopTour";
import { SCENE_LOADERS } from "@/components/demos/scenes";
import { DEMO_IDS } from "@/lib/demo-copy";
import { I18nProvider } from "@/lib/i18n";

describe("public Desktop scenes", () => {
  it.each(DEMO_IDS)("follows the %s script using only the actual controls", async (id) => {
    const { default: Scene } = await SCENE_LOADERS[id]();
    const { container } = render(
      <I18nProvider>
        <Scene />
      </I18nProvider>,
    );
    const frame = () => container.querySelector<HTMLElement>("[data-desktop-screen]")!;
    const steps = paths[id];
    expect(frame().dataset.desktopScreen).toBe(steps[0]);
    for (const [index, next] of steps.slice(1).entries()) {
      const [label] = controls[steps[index]].find(([, dest]) => dest === next)!;
      fireEvent.click(within(frame()).getByRole("button", { name: label }));
      expect(frame().dataset.desktopScreen).toBe(next);
      expect(frame().querySelector("img")!.src).toContain("/" + next + ".webp");
    }
  });
  it("keeps all hit areas on the recorded client", () => {
    for (const list of Object.values(controls))
      for (const [, next, x, y, w, h] of list) {
        expect(controls[next]).toBeDefined();
        expect(Math.min(x, y, w, h)).toBeGreaterThanOrEqual(0);
        expect(x + w).toBeLessThanOrEqual(1280);
        expect(y + h).toBeLessThanOrEqual(800);
      }
  });
});

describe("public autoplay", () => {
  async function autoplay(id: "intent" | "mcp") {
    const { default: Scene } = await SCENE_LOADERS[id]();
    vi.useFakeTimers();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
        observe() {
          this.callback([{ isIntersecting: true }]);
        }
        disconnect() {}
      },
    );
    return render(
      <I18nProvider>
        <Scene />
      </I18nProvider>,
    );
  }
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const advance = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });

  it("chooses the project reference in the same draft as the problem", async () => {
    const { container } = await autoplay("intent");
    advance(12800);
    expect(container.querySelector("[data-desktop-screen=ref]")).toBeTruthy();
    advance(2650);
    expect(container.querySelector('button[aria-label="my-saas-app"] span')).toBeTruthy();
    advance(550);
    expect(container.querySelector("textarea")?.value).toBe("I want to solve this problem: @my-saas-app ");
  });
  it("keeps the MCP line lit through 949 ms, then starts its fade at 950 ms", async () => {
    const { container } = await autoplay("mcp");
    const line = container.querySelector<HTMLElement>("[data-beam]")!;
    expect(line.style.opacity).toBe("0");
    advance(2650);
    expect(line.style.opacity).toBe("1");
    advance(550);
    expect(line.querySelector("span")).not.toBeNull();
    advance(399);
    expect(line.style.opacity).toBe("1");
    advance(1);
    expect(line.style.opacity).toBe("0");
  });
});
