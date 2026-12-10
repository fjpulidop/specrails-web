import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { LandingStage } from "@/components/LandingStage";
import { ProductIndex } from "@/components/ProductLanding";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { DEMO_COPY, DEMO_IDS, STAGE_ORDER } from "@/lib/demo-copy";
import { LANDING_COPY } from "@/lib/landing-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";

afterEach(async () => {
  await act(async () => {
    cleanup();
  });
});

function renderStage(entry = "/") {
  return render(
    <I18nProvider>
      <MemoryRouter initialEntries={[entry]}>
        <LandingStage />
        <ProductIndex />
      </MemoryRouter>
    </I18nProvider>,
  );
}

const tab = (id: (typeof DEMO_IDS)[number]) => screen.getByRole("tab", { name: new RegExp(DEMO_COPY.en.tabs[id].label) });

describe("LandingStage", () => {
  it("opens on the product: the headline and a live mission the visitor can type into", async () => {
    renderStage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(PRODUCT_COPY.en.title);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(DEMO_IDS.length);
    expect([...STAGE_ORDER].sort()).toEqual([...DEMO_IDS].sort());
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveTextContent(DEMO_COPY.en.tabs.intent.label);
    expect(await screen.findByRole("textbox", { name: "Message to the agent" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: DEMO_COPY.en.tabs.intent.title })).toBeVisible();
    expect(screen.getByText(DEMO_COPY.en.tabs.intent.hint)).toBeVisible();
    expect(screen.getByRole("link", { name: /download/i })).toHaveAttribute("href", "/download");
  });

  it("switches scenes with clicks, arrow keys and Next", async () => {
    renderStage();
    fireEvent.click(tab("loops"));
    expect(tab("loops")).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByRole("heading", { name: DEMO_COPY.en.tabs.loops.title })).toBeVisible();
    fireEvent.keyDown(tab("loops"), { key: "ArrowRight" });
    expect(tab("providers")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tab("providers"), { key: "End" });
    expect(tab("projects")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tab("projects"), { key: "ArrowRight" });
    expect(tab("intent")).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getAllByRole("button", { name: new RegExp(`^${LANDING_COPY.en.next}`) })[0]);
    expect(tab("rails")).toHaveAttribute("aria-selected", "true");
  });

  it("opens the scene named by the address", () => {
    renderStage("/#demo-mcp");
    expect(tab("mcp")).toHaveAttribute("aria-selected", "true");
  });

  it("lists the app in an index whose rows open a scene or a guide", () => {
    renderStage();
    const index = screen.getByRole("heading", { name: LANDING_COPY.en.indexTitle }).closest("section")!;
    const live = within(index).getAllByRole("link", { name: LANDING_COPY.en.showMe });
    expect(live.length).toBeGreaterThanOrEqual(8);
    for (const link of live) expect(link.getAttribute("href")).toMatch(/^\/#demo-(intent|rails|loops|providers|observability|mcp|projects)$/);
    expect(within(index).getAllByRole("link", { name: LANDING_COPY.en.guide })).toHaveLength(PRODUCT_COPY.en.features.length);
    expect(within(index).getAllByRole("listitem").length).toBe(PRODUCT_COPY.en.steps.length + PRODUCT_COPY.en.features.length);
  });

  it("has complete copy for every scene in every site language", () => {
    for (const lang of LANGUAGE_IDS) {
      const c = DEMO_COPY[lang];
      for (const id of DEMO_IDS) {
        const scene = c.tabs[id];
        expect(scene.label && scene.title && scene.body && scene.hint).toBeTruthy();
      }
      for (const value of Object.values(LANDING_COPY[lang])) expect(value).toBeTruthy();
    }
  });
});
