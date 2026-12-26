import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { LandingStage } from "@/components/LandingStage";
import { ProductIndex } from "@/components/ProductLanding";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { DEMO_COPY, DEMO_IDS, type DemoId } from "@/lib/demo-copy";
import { getDocBySlug } from "@/lib/docs-registry";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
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

const tab = (id: DemoId) => screen.getByRole("tab", { name: new RegExp(DEMO_COPY.en.tabs[id].label) });
const sceneOf = (frame: HTMLElement) => new URL((frame as HTMLIFrameElement).src).searchParams.get("scene");

describe("LandingStage", () => {
  it("opens on the product: the headline and the app itself, on a mission", async () => {
    renderStage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(PRODUCT_COPY.en.title);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(DEMO_IDS.length);
    DEMO_IDS.forEach((id, index) => expect(tabs[index]).toHaveTextContent(DEMO_COPY.en.tabs[id].label));
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(sceneOf(await screen.findByTitle(/^Specrails Desktop/))).toBe("intent");
    expect(screen.getByRole("heading", { name: DEMO_COPY.en.tabs.intent.title })).toBeVisible();
    expect(screen.getByText(DEMO_COPY.en.tabs.intent.hint)).toBeVisible();
    expect(screen.getByRole("link", { name: /download/i })).toHaveAttribute("href", "/download");
  });

  it("switches scenes with clicks, arrow keys and Next", async () => {
    renderStage();
    fireEvent.click(tab("projects"));
    expect(tab("projects")).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByRole("heading", { name: DEMO_COPY.en.tabs.projects.title })).toBeVisible();
    fireEvent.keyDown(tab("projects"), { key: "ArrowRight" });
    expect(tab("analytics")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tab("analytics"), { key: "End" });
    expect(tab("cloud")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tab("cloud"), { key: "ArrowRight" });
    expect(tab("intent")).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getAllByRole("button", { name: new RegExp(`^${LANDING_COPY.en.next}`) })[0]);
    expect(tab("rails")).toHaveAttribute("aria-selected", "true");
  });

  it.each(DEMO_IDS)("opens the scene %s when the address names it, with the apps it needs", async (id) => {
    renderStage(`/#demo-${id}`);
    expect(tab(id)).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByTitle(/^Specrails Desktop/)).toBeInTheDocument();
    expect(screen.queryAllByTitle(/^Specrails Companion/)).toHaveLength(id === "companion" ? 1 : 0);
  });

  it("lists the app in an index whose rows open a scene, a page or a guide", () => {
    renderStage();
    const index = screen.getByRole("heading", { name: LANDING_COPY.en.indexTitle }).closest("section")!;
    const live = within(index).getAllByRole("link", { name: LANDING_COPY.en.showMe });
    expect(live.length).toBeGreaterThanOrEqual(8);
    for (const link of live) expect(DEMO_IDS.map((id) => `/#demo-${id}`)).toContain(link.getAttribute("href"));
    // Desktop's guide brings the article about Cloud with it: until it is here, that row has only its page.
    const guides = within(index).getAllByRole("link", { name: new RegExp(`^${LANDING_COPY.en.guide} `) });
    expect(guides).toHaveLength(PRODUCT_COPY.en.features.length - (getDocBySlug("cloud-ask-another-computer") ? 0 : 1));
    expect(within(index).getByRole("link", { name: CLOUD_COPY.en.discover })).toHaveAttribute("href", "/cloud");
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
