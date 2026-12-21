import { ConnectedSimulation } from "@/components/demos/companion/useCompanionDemo";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CompanionDemo } from "@/components/demos/CompanionDemo";
import { SCRIPT } from "@/components/demos/companion/model";
import { COMPANION_APP_COPY, COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";

const t = COMPANION_APP_COPY.en;
const MISSION = "Checkout across web and API";

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function openMissionFromMenu() {
  click(t.openMenu);
  fireEvent.click(within(screen.getByRole("navigation", { name: "Specrails" })).getByRole("button", { name: MISSION }));
}

/** jsdom has no PointerEvent: a MouseEvent carrying a pointerId stands in. */
function pointer(target: Element, type: string, clientX: number, clientY: number) {
  const event = new MouseEvent(type, { bubbles: true, button: 0, clientX, clientY });
  Object.defineProperty(event, "pointerId", { value: 1 });
  act(() => {
    target.dispatchEvent(event);
  });
}

function screenRegion() {
  const regions = screen.getAllByRole("region");
  return regions[regions.length - 1];
}

describe("CompanionDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts on Home with what needs you, and nothing moves until it starts", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    expect(screen.getByRole("group", { name: COMPANION_DEMO_COPY.en.phoneLabel })).toBeInTheDocument();
    expect(screen.getByText(t.homeTitle)).toBeInTheDocument();
    const needs = screen.getByRole("region", { name: t.homeTitle });
    expect(within(needs).getByText("Need you: 2")).toBeInTheDocument();
    expect(within(needs).getByText("Rate-limit the password reset endpoint · #14")).toBeInTheDocument();
    advance(15000);
    expect(screen.getByText(t.homeTitle)).toBeInTheDocument();
  });

  it("opens a ready review and creates the pull request after confirming", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    click(/Rate-limit the password reset endpoint/);
    expect(screen.getByText(t.whatChanged)).toBeInTheDocument();
    expect(screen.getByText(t.reviewWhat)).toBeInTheDocument();

    // See what changed: the first file unfolds its diff.
    const file = screen.getByRole("button", { name: "Show the changes in src/auth/reset.ts" });
    expect(file).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(file);
    expect(file).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/rateLimit\(\{ max: 5/)).toBeInTheDocument();

    click(t.createPr);
    const sheet = screen.getByRole("dialog", { name: t.confirmPrTitle });
    expect(within(sheet).getByText("specrails/rail-2-reset-rate-limit")).toBeInTheDocument();
    // Desktop's preview of the decision: yes or cancel, as in the app.
    fireEvent.click(within(sheet).getByRole("button", { name: t.confirmYes }));

    expect(screen.queryByRole("dialog", { name: t.confirmPrTitle })).not.toBeInTheDocument();
    // A delivery says what was done on its own decision dock, not in a toast.
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.getByRole("button", { name: t.backToMission })).toBeInTheDocument();
    expect(screen.getAllByText(t.prOpen).length).toBeGreaterThan(0);

    // Back on Home, the review no longer needs you.
    click(t.back);
    expect(screen.getByText("Need you: 1")).toBeInTheDocument();
    expect(screen.queryByText("Rate-limit the password reset endpoint · #14")).not.toBeInTheDocument();
  });

  it("queues a message while the agent works, then steers the turn with it", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    openMissionFromMenu();
    expect(screen.getByText(t.thinking)).toBeInTheDocument();
    const card = screen.getByRole("article", { name: t.implementation });
    expect(within(card).getAllByText(t.inProgress)).toHaveLength(2);

    const composer = screen.getByRole("textbox", { name: "Message the mission" });
    fireEvent.change(composer, { target: { value: t.queuedText } });
    click(t.send);
    expect(composer).toHaveValue("");
    expect(screen.getByText(t.queued)).toBeInTheDocument();

    // A tap on the waiting bubble offers edit, steer now or remove.
    click(t.queuedText);
    fireEvent.click(within(screen.getByRole("dialog", { name: t.queued })).getByRole("button", { name: t.steerNow }));
    expect(screen.queryByText(t.queued)).not.toBeInTheDocument();
    expect(screen.getByText(t.queuedText)).toBeInTheDocument();

    advance(1200);
    advance(2500);
    expect(screen.getByText(t.replyB)).toBeInTheDocument();
    expect(within(card).queryByText(t.inProgress)).not.toBeInTheDocument();
    expect(within(card).getAllByText(t.readyForReview).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(t.thinking)).not.toBeInTheDocument();
  });

  it("delivers a queued message on the next turn when it is not steered", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    openMissionFromMenu();
    fireEvent.change(screen.getByRole("textbox", { name: "Message the mission" }), {
      target: { value: "Add a changelog entry too." },
    });
    click(t.send);
    expect(screen.getByText(t.queued)).toBeInTheDocument();

    advance(6600);
    advance(3000);
    expect(screen.getByText(t.replyA)).toBeInTheDocument();
    expect(screen.getByText("Add a changelog entry too.")).toBeInTheDocument();
    expect(screen.queryByText(t.queued)).not.toBeInTheDocument();
    advance(1700);
    advance(3000);
    expect(screen.getByText(t.replyC)).toBeInTheDocument();
  });

  it("recovers a failed run from the project's Jobs", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    openMissionFromMenu();
    click(t.board);
    expect(screen.getByText("#16 · Add Apple Pay to the checkout flow")).toBeInTheDocument();
    click(t.projectOptions);
    fireEvent.click(within(screen.getByRole("dialog", { name: t.projectOptions })).getByRole("button", { name: t.jobs }));
    expect(screen.getByText(t.executionHistory)).toBeInTheDocument();
    click(/loop: Intent → Spec #9/);

    expect(screen.getByText(t.stoppedAtCheck)).toBeInTheDocument();
    expect(screen.getByText(t.continueHint)).toBeInTheDocument();
    for (const move of [t.continueWithInstruction, t.continueToReview, t.startOver]) {
      expect(screen.getByRole("button", { name: move })).toBeInTheDocument();
    }
    click(t.continue);
    expect(screen.getByText("Running check · step 3")).toBeInTheDocument();
    expect(screen.queryByText(t.stoppedAtCheck)).not.toBeInTheDocument();
  });

  it("walks history like a browser: Back, Forward and Escape", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    const phone = screen.getByRole("group", { name: COMPANION_DEMO_COPY.en.phoneLabel });
    openMissionFromMenu();
    click(t.board);
    expect(screenRegion()).toHaveAccessibleName("acme-storefront · Board");

    fireEvent.keyDown(phone, { key: "ArrowLeft", altKey: true });
    expect(screenRegion()).toHaveAccessibleName(MISSION);
    fireEvent.keyDown(phone, { key: "ArrowRight", altKey: true });
    expect(screenRegion()).toHaveAccessibleName("acme-storefront · Board");

    click(t.openMenu);
    expect(screen.getByRole("navigation", { name: "Specrails" })).toBeInTheDocument();
    fireEvent.keyDown(phone, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Specrails" })).not.toBeInTheDocument();
    fireEvent.keyDown(phone, { key: "Escape" });
    expect(screenRegion()).toHaveAccessibleName(MISSION);
  });

  it("swipes right to go Back", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    click(/Rate-limit the password reset endpoint/);
    const layer = screenRegion().parentElement!.parentElement!;
    pointer(layer, "pointerdown", 20, 300);
    pointer(layer, "pointermove", 60, 302);
    pointer(layer, "pointermove", 200, 305);
    pointer(layer, "pointerup", 200, 305);
    expect(screen.getByText(t.homeTitle)).toBeInTheDocument();
  });

  it("replays the tour from Home", () => {
    render(<ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>);
    openMissionFromMenu();
    click(COMPANION_DEMO_COPY.en.replay);
    expect(screen.getByText(t.homeTitle)).toBeInTheDocument();
  });

  it("speaks the site language", () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <ConnectedSimulation.Provider value><CompanionDemo /></ConnectedSimulation.Provider>
      </I18nProvider>,
    );
    expect(screen.getByText(COMPANION_APP_COPY.es.homeTitle)).toBeInTheDocument();
    expect(screen.getByText("Te necesitan: 2")).toBeInTheDocument();
  });
});

describe("Companion tour script", () => {
  it("tells the story in order and stays short", () => {
    const kinds = SCRIPT.map((step) => step.action);
    const order = (predicate: (a: (typeof kinds)[number]) => boolean) => kinds.findIndex(predicate);
    const review = order((a) => a.type === "push" && a.screen === "review");
    const confirm = order((a) => a.type === "confirmPr");
    const mission = order((a) => a.type === "root" && a.screen === "mission");
    const steer = order((a) => a.type === "steerNow");
    const run = order((a) => a.type === "push" && a.screen === "run");
    const resume = order((a) => a.type === "continueRun");
    const swipe = order((a) => a.type === "ghostSwipe");
    expect(review).toBeGreaterThanOrEqual(0);
    expect([review, confirm, mission, steer, run, resume, swipe]).toEqual(
      [...[review, confirm, mission, steer, run, resume, swipe]].sort((a, b) => a - b),
    );
    const last = SCRIPT[SCRIPT.length - 1];
    expect(last.action.type).toBe("end");
    expect(last.at).toBeLessThan(45000);
  });
});

describe("Companion replica copy", () => {
  it("has every in-app string in all 8 languages", () => {
    const keys = Object.keys(COMPANION_APP_COPY.en) as (keyof typeof t)[];
    for (const id of LANGUAGE_IDS) {
      const copy = COMPANION_APP_COPY[id];
      expect(Object.keys(copy).sort(), id).toEqual([...keys].sort());
      for (const key of keys) expect(copy[key].trim().length, `${id}.${key}`).toBeGreaterThan(0);
      expect(COMPANION_DEMO_COPY[id].app, id).toBe(copy);
    }
  });

  it("keeps placeholders intact and is translated outside English", () => {
    for (const id of LANGUAGE_IDS) {
      const copy = COMPANION_APP_COPY[id];
      expect(copy.needYouCount, id).toContain("{n}");
      expect(copy.confirmPrBody, id).toContain("{branch}");
      expect(copy.showDiff, id).toContain("{file}");
      expect(copy.agentFile, id).toContain("{file}");
      if (id !== "en") {
        expect(copy.homeTitle, id).not.toBe(t.homeTitle);
        expect(copy.continueHint, id).not.toBe(t.continueHint);
      }
    }
  });
});
