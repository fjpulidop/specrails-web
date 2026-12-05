import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProductDemos } from "@/components/ProductDemos";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { DEMO_COPY, DEMO_IDS } from "@/lib/demo-copy";

afterEach(async () => {
  await act(async () => {
    cleanup();
  });
});

function renderDemos() {
  return render(
    <I18nProvider>
      <ProductDemos />
    </I18nProvider>,
  );
}

describe("ProductDemos", () => {
  it("renders one tab per demo with the first one selected", () => {
    renderDemos();
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(DEMO_IDS.length);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveTextContent(DEMO_COPY.en.tabs.projects.label);
    expect(screen.getByRole("heading", { name: DEMO_COPY.en.tabs.projects.title })).toBeVisible();
    expect(screen.getByText(DEMO_COPY.en.tabs.projects.hint)).toBeVisible();
  });

  it("switches demos with clicks and arrow keys", () => {
    renderDemos();
    fireEvent.click(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.loops.label }));
    expect(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.loops.label })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("heading", { name: DEMO_COPY.en.tabs.loops.title })).toBeVisible();
    fireEvent.keyDown(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.loops.label }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.providers.label })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.providers.label }), { key: "End" });
    expect(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.mcp.label })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.mcp.label }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.projects.label })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.projects.label }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: DEMO_COPY.en.tabs.intent.label })).toHaveAttribute("aria-selected", "true");
  });

  it("has complete copy for every demo in every site language", () => {
    for (const lang of LANGUAGE_IDS) {
      const c = DEMO_COPY[lang];
      for (const id of DEMO_IDS) {
        const tab = c.tabs[id];
        expect(tab.label && tab.title && tab.body && tab.hint).toBeTruthy();
      }
    }
  });
});
