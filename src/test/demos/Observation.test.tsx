import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import CompanionSection from "@/components/CompanionSection";
import MobileLanding from "@/components/MobileLanding";
import { observe, sample, tour } from "@/components/demos/companion/observation-model";
import { targets } from "@/components/demos/companion/frames";
import { SCRIPT } from "@/components/demos/companion/model";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";

describe("Companion observation only", () => {
  it.each([MobileLanding, CompanionSection])("guards state changes on %s", (Page) => {
    const { container } = render(
      <MemoryRouter>
        <I18nProvider>
          <Page />
        </I18nProvider>
      </MemoryRouter>,
    );
    const phone = within(container.querySelector<HTMLElement>('[aria-roledescription="phone"]')!);
    const tap = (name: string) => fireEvent.click(phone.getByRole("button", { name }));
    function blocked(name: string, current: string) {
      tap(name);
      expect(phone.getByRole("status")).toHaveTextContent(COMPANION_COPY.en.caption);
      expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", current);
      expect(container.querySelector("[aria-pressed=true] svg.lucide-check")).toBeNull();
    }
    tap("Need you: 2");
    blocked("Retry now", "inbox");
    tap("See options · Spec stopped");
    blocked("Build it with me", "options");
    tap("Open the Spec");
    blocked("Relaunch with more margin", "recover");
    blocked("Discard", "recover");
    tap("Back");
    fireEvent.drop(container.querySelector("[data-screen=board]")!);
    expect(phone.getByRole("status")).toHaveTextContent(COMPANION_COPY.en.caption);
    tap("#14 · Intent");
    blocked("Accept", "delivery");
    tap("Back");
    tap("Rails");
    blocked("Hold", "rails");
    tap("Missions");
    tap("Checkout across web and API");
    blocked("Stop mission", "mission");
    blocked("Message the mission", "mission");
    expect(screen.queryByText("Draft PR")).toBeNull();
  });
  it("only follows local reads even if a connected script is dispatched", () => {
    for (const { action } of [...SCRIPT, ...tour]) {
      const result = observe(sample, action);
      expect(result).toMatchObject({
        sent: null,
        prCreated: false,
        answer: null,
        mission: sample.mission,
        run: "failed",
      });
      if (action.type === "observe") expect(targets[result.screen!]).toBeDefined();
    }
  });
});

describe("public phone navigation", () => {
  function open() {
    const { container } = render(
      <MemoryRouter>
        <I18nProvider>
          <CompanionSection standalone />
        </I18nProvider>
      </MemoryRouter>,
    );
    const phone = container.querySelector<HTMLElement>('[aria-roledescription="phone"]')!;
    const visit = (name: string) => fireEvent.click(within(phone).getByRole("button", { name }));
    const view = () => phone.querySelector<HTMLElement>("[data-screen]")!;
    return { phone, visit, view };
  }

  function gesture(from: Element, to: Element, x: number, end: number) {
    for (const [target, type, clientX] of [
      [from, "pointerdown", x],
      [from, "pointermove", (x + end) / 2],
      [to, "pointerup", end],
    ] as const) {
      fireEvent(target, new MouseEvent(type, { bubbles: true, clientX, clientY: 100 }));
    }
  }

  it("keeps Spec 12 Saved in Open when dragged toward Closed", () => {
    const { phone, visit, view } = open();
    visit("Menu");
    visit("acme-storefront");
    visit("Board");
    const saved = () => within(phone).getByRole("button", { name: "#12 · Saved" });
    const closed = within(phone).getByRole("button", { name: "Closed" });
    expect(view().dataset.screen).toBe("board");
    gesture(saved(), closed, 30, 290);
    expect(within(phone).getByRole("status")).toHaveTextContent(COMPANION_COPY.en.caption);
    expect(view().dataset.screen).toBe("board");
    expect(saved()).toBeInTheDocument();
    fireEvent.dragStart(saved());
    fireEvent.dragOver(closed);
    fireEvent.drop(closed);
    expect(view().dataset.screen).toBe("board");
    expect(saved()).toBeInTheDocument();
    visit("Closed");
    expect(view().dataset.screen).toBe("closed");
    expect(within(phone).queryByRole("button", { name: /#12/ })).toBeNull();
    visit("Open");
    expect(saved()).toBeInTheDocument();
    visit("#12 · Saved");
    expect(view().dataset.screen).toBe("saved");
    expect(view().querySelector("img")).toHaveAttribute("src", expect.stringContaining("screen-saved.webp"));
  });

  it("closes the menu over the same screen by tapping outside or pressing Escape", () => {
    const { phone, visit, view } = open();
    visit("Need you: 2");
    for (const id of ["inbox", "mission", "board"]) {
      if (id === "mission") {
        visit("Menu");
        visit("Checkout across web and API");
      }
      if (id === "board") visit("Board");
      visit("Menu");
      visit("Close");
      expect(view().dataset.screen).toBe(id);
      visit("Menu");
      fireEvent.keyDown(phone, { key: "Escape" });
      expect(view().dataset.screen).toBe(id);
    }
  });

  it("supports menu, history, Escape, swipes and replay in the public pair", () => {
    const { phone, visit, view } = open();
    expect(view().dataset.screen).toBe("start");
    visit("Menu");
    visit("Checkout across web and API");
    visit("Board");
    fireEvent.keyDown(phone, { altKey: true, key: "ArrowLeft" });
    expect(view().dataset.screen).toBe("mission");
    fireEvent.keyDown(phone, { altKey: true, key: "ArrowRight" });
    expect(view().dataset.screen).toBe("board");
    visit("Menu");
    fireEvent.keyDown(phone, { key: "Escape" });
    expect(view().dataset.screen).toBe("board");
    gesture(view(), view(), 10, 175);
    expect(view().dataset.screen).toBe("mission");
    gesture(view(), view(), 180, 15);
    expect(view().dataset.screen).toBe("board");
    fireEvent.click(screen.getByRole("button", { name: COMPANION_DEMO_COPY.en.replay }));
    expect(view().dataset.screen).toBe("start");
    fireEvent.keyDown(phone, { altKey: true, key: "ArrowRight" });
    expect(view().dataset.screen).toBe("start");
  });

  it.each(LANGUAGE_IDS)("localizes the public explanation, triggers and replay in %s", (lang) => {
    window.localStorage.setItem("specrails-web:language", lang);
    const { phone, visit, view } = open();
    const copy = COMPANION_COPY[lang];
    for (const [i, id] of ["delivery", "inbox", "mission", "recover"].entries()) {
      const trigger = screen.getByRole("button", { name: new RegExp(copy.moments[i].title) });
      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute("aria-pressed", "true");
      expect(view().dataset.screen).toBe(id);
    }
    visit("Discard");
    expect(within(phone).getByRole("status")).toHaveTextContent(copy.caption);
    fireEvent.click(screen.getByRole("button", { name: COMPANION_DEMO_COPY[lang].replay }));
    expect(view().dataset.screen).toBe("start");
    window.localStorage.removeItem("specrails-web:language");
  });
});
