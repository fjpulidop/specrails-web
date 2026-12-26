import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { SpecrailsLogo } from "@/components/SpecrailsLogo";

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: reduce && query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("SpecrailsLogo", () => {
  it("renders the decorative mark with default dimensions and no text", () => {
    const { container } = render(<SpecrailsLogo />);

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("viewBox", "0 0 372 84");
    expect(svg).toHaveAttribute("height", "40");
    expect(svg).toHaveAttribute("width", "177");
    expect(container.querySelector("text")).toBeNull();
    expect(svg?.textContent).toBe("");
  });

  it("derives width from a custom height and keeps the class name", () => {
    const { container } = render(<SpecrailsLogo height={84} className="brand-mark" />);

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("height", "84");
    expect(svg).toHaveAttribute("width", "372");
    expect(svg).toHaveClass("brand-mark");
  });

  it("cuts the arrow out of a flat white pill through a mask", () => {
    const { container } = render(<SpecrailsLogo />);

    const mask = container.querySelector("mask");
    const pill = container.querySelector("rect[mask]");
    expect(mask).not.toBeNull();
    expect(pill?.getAttribute("mask")).toBe(`url(#${mask?.id})`);
    expect(pill?.getAttribute("fill")).toBe("hsl(var(--foreground))");
    expect(container.querySelector("linearGradient")).toBeNull();
    expect(container.querySelector("[data-testid='specrails-logo-cut']")).not.toBeNull();
  });

  it("gives every instance its own mask id", () => {
    const { container } = render(
      <>
        <SpecrailsLogo />
        <SpecrailsLogo />
      </>,
    );

    const ids = Array.from(container.querySelectorAll("[id]")).map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is static unless animated is set", () => {
    mockReducedMotion(false);
    const { container } = render(<SpecrailsLogo />);

    expect(container.querySelector("animateTransform")).toBeNull();
  });

  it("moves the arrow a few turns when animated and motion is allowed, and then rests", () => {
    mockReducedMotion(false);
    const { container } = render(<SpecrailsLogo animated />);

    const anim = container.querySelector("animateTransform");
    expect(Number(anim?.getAttribute("repeatCount"))).toBeGreaterThan(0);
    expect(anim?.getAttribute("values")).toMatch(/^0 0;.*;0 0$/);
    expect(container.querySelector("svg")).toHaveAttribute("data-animated", "true");
  });

  it("moves again when the pointer comes to it, without cutting a turn short", () => {
    mockReducedMotion(false);
    const { container } = render(<SpecrailsLogo animated />);
    const begin = vi.fn();
    Object.assign(container.querySelector("animateTransform")!, { beginElement: begin });

    fireEvent.pointerEnter(container.querySelector("svg")!);
    expect(begin).toHaveBeenCalledOnce();
    expect(container.querySelector("animateTransform")).toHaveAttribute("restart", "whenNotActive");
  });

  it("stays still under prefers-reduced-motion", () => {
    mockReducedMotion(true);
    const { container } = render(<SpecrailsLogo animated />);

    expect(container.querySelector("animateTransform")).toBeNull();
    expect(container.querySelector("svg")).not.toHaveAttribute("data-animated");
  });
});
