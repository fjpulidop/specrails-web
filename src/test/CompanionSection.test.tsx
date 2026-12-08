import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CompanionSection } from "@/components/CompanionSection";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";

function renderSection(standalone = false) {
  return render(
    <MemoryRouter>
      <I18nProvider>
        <CompanionSection standalone={standalone} />
      </I18nProvider>
    </MemoryRouter>,
  );
}

function hrefs(): (string | null)[] {
  return screen.getAllByRole("link").map((link) => link.getAttribute("href"));
}

describe("Companion demo copy", () => {
  it("covers all 8 languages with complete strings", () => {
    expect(LANGUAGE_IDS).toHaveLength(8);
    for (const id of LANGUAGE_IDS) {
      const copy = COMPANION_DEMO_COPY[id];
      expect(copy, id).toBeDefined();
      const values = [
        copy.tryIt,
        copy.auto,
        copy.manual,
        copy.replay,
        copy.phoneLabel,
      ];
      for (const value of values) expect(value.trim().length, id).toBeGreaterThan(0);
    }
  });

  it("is actually translated outside English", () => {
    for (const id of LANGUAGE_IDS.filter((language) => language !== "en")) {
      expect(COMPANION_DEMO_COPY[id].tryIt, id).not.toBe(COMPANION_DEMO_COPY.en.tryIt);
      expect(COMPANION_DEMO_COPY[id].replay, id).not.toBe(COMPANION_DEMO_COPY.en.replay);
    }
  });
});

describe("Companion copy", () => {
  it("covers all 8 languages with complete, translated strings", () => {
    for (const id of LANGUAGE_IDS) {
      const copy = COMPANION_COPY[id];
      expect(copy, id).toBeDefined();
      expect(copy.moments, id).toHaveLength(4);
      expect(copy.more, id).toHaveLength(3);
      expect(copy.how, id).toHaveLength(4);
      const values = [
        copy.hero,
        copy.discover,
        copy.caption,
        copy.screensTitle,
        copy.screensNote,
        copy.moreTitle,
        copy.tablet,
        copy.howTitle,
        copy.demoTitle,
        ...[...copy.moments, ...copy.more].flatMap((m) => [m.title, m.body, m.alt]),
        ...copy.how.flatMap((h) => [h.title, h.body]),
        PRODUCT_COPY[id].companionTitle,
        PRODUCT_COPY[id].companionBody,
        PRODUCT_COPY[id].companionNote,
      ];
      for (const value of values) expect(value.trim().length, id).toBeGreaterThan(0);
      if (id !== "en") {
        expect(copy.moments[0].title, id).not.toBe(COMPANION_COPY.en.moments[0].title);
        expect(copy.how[1].body, id).not.toBe(COMPANION_COPY.en.how[1].body);
        expect(PRODUCT_COPY[id].companionTitle, id).not.toBe(PRODUCT_COPY.en.companionTitle);
      }
    }
  });

  it("stays honest about how Companion works", () => {
    const note = PRODUCT_COPY.en.companionNote;
    expect(note).toMatch(/encrypted/i);
    expect(note).toMatch(/no cloud workspace/i);
    expect(note).toMatch(/local/i);
    expect(note).toMatch(/latest/i);
  });
});

describe("CompanionSection", () => {
  it("keeps the anchor, heading, copy and CTAs of the Companion showcase", () => {
    const { container } = renderSection();
    expect(container.querySelector("section#companion")).not.toBeNull();
    expect(
      screen.getByRole("heading", { level: 2, name: PRODUCT_COPY.en.companionTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(PRODUCT_COPY.en.companionBody)).toBeInTheDocument();
    expect(screen.getByText(PRODUCT_COPY.en.companionNote)).toBeInTheDocument();
    expect(screen.getByText(COMPANION_COPY.en.caption)).toBeInTheDocument();

    const links = hrefs();
    expect(links).toContain("/companion-app/");
    expect(links).toContain("/docs/integrations-mobile-companion");
    expect(links).toContain("/companion");
    expect(screen.getByText(PRODUCT_COPY.en.companionCta)).toBeInTheDocument();
    expect(screen.getByText(COMPANION_COPY.en.discover)).toBeInTheDocument();
  });

  it("embeds the playable phone replica", () => {
    renderSection();
    expect(
      screen.getByRole("group", { name: COMPANION_DEMO_COPY.en.phoneLabel }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: COMPANION_DEMO_COPY.en.replay })).toBeInTheDocument();
  });

  it("shows the four moments as real app screens", () => {
    renderSection();
    for (const moment of COMPANION_COPY.en.moments) {
      expect(screen.getByText(moment.title)).toBeInTheDocument();
      expect(screen.getByAltText(moment.alt).getAttribute("src")).toMatch(/^\/companion\/screen-[a-z]+\.webp\?v=/);
    }
    // The extra screens and how-it-works live on /companion only.
    expect(screen.queryByText(COMPANION_COPY.en.howTitle)).toBeNull();
    expect(screen.queryByText(COMPANION_COPY.en.more[0].title)).toBeNull();
  });

  it("renders as the page heading when standalone", () => {
    renderSection(true);
    expect(
      screen.getByRole("heading", { level: 1, name: PRODUCT_COPY.en.companionTitle }),
    ).toBeInTheDocument();
    expect(hrefs()).not.toContain("/companion");
    expect(hrefs()).toContain("/companion-app/");
  });

  it("follows the selected language", () => {
    window.localStorage.setItem("specrails-web:language", "es");
    renderSection();
    expect(
      screen.getByRole("heading", { level: 2, name: PRODUCT_COPY.es.companionTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(COMPANION_COPY.es.moments[0].title)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: COMPANION_DEMO_COPY.es.replay })).toBeInTheDocument();
    expect(screen.getByText(PRODUCT_COPY.es.companionCta)).toBeInTheDocument();
  });
});
