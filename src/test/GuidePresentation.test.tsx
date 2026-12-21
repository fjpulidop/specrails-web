import { afterEach, expect, it, vi } from "vitest";
import { render, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { getDocBySlug } from "@/lib/docs-registry";
import DocPage from "@/pages/DocPage";

afterEach(() => localStorage.removeItem("specrails-web:language"));

it.each(LANGUAGE_IDS)("renders focused articles, providers and Companion in the existing responsive layout (%s)", async language => {
  localStorage.setItem("specrails-web:language", language);
  for (const slug of [
    "integrations-ai-providers", "integrations-mobile-companion", "integrations-mobile-app-testing",
    "agents-meet-the-agents", "agents-profiles-and-the-balanced-default",
    "agents-customizing-models-per-agent", "specs-add-spec-quick-mode", "specs-add-spec-explore-mode",
  ]) {
    const { container, unmount } = render(
      <I18nProvider>
        <MemoryRouter initialEntries={[`/docs/${slug}`]}>
          <Routes><Route path="/docs/:slug" element={<DocPage />} /></Routes>
        </MemoryRouter>
      </I18nProvider>
    );
    await waitFor(() => expect(container.querySelector("article h1")).toHaveTextContent(getDocBySlug(slug, language)!.title));
    expect(container.querySelector("article")).toHaveAttribute("lang", language);
    expect(container.querySelector("article")).toHaveClass("min-w-0");
    expect(container.querySelector("aside")).toHaveClass("hidden", "xl:block");
    const anchors = Array.from(container.querySelectorAll("article h2[id], article h3[id]"), h => "#" + h.id);
    expect(anchors.length).toBeGreaterThan(0);
    const links = (scope: string) => Array.from(container.querySelectorAll(scope + " a[href^='#']"), a => a.getAttribute("href"));
    await waitFor(() => expect(links("aside")).toEqual(anchors));
    const compact = ".xl\\:hidden";
    const trigger = container.querySelector(compact + " button")!;
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(links(compact)).toEqual(anchors));
    const first = container.querySelector("article h2[id]")!;
    const scroll = vi.spyOn(first, "scrollIntoView");
    fireEvent.click(container.querySelector(compact + " a")!);
    expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ block: "start" }));
    expect(decodeURIComponent(window.location.hash)).toBe(anchors[0]);
    scroll.mockRestore();
    expect(container.querySelector("article a.docs-link")).toHaveAttribute("href", expect.stringMatching(/^\/docs\//));
    unmount();
  }
});
