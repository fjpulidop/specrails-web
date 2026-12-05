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
      expect(copy.bullets, id).toHaveLength(4);
      const values = [
        copy.bulletsTitle,
        ...copy.bullets,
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
      expect(COMPANION_DEMO_COPY[id].bullets[0], id).not.toBe(COMPANION_DEMO_COPY.en.bullets[0]);
      expect(COMPANION_DEMO_COPY[id].replay, id).not.toBe(COMPANION_DEMO_COPY.en.replay);
    }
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
    for (const bullet of COMPANION_DEMO_COPY.en.bullets) {
      expect(screen.getByText(bullet)).toBeInTheDocument();
    }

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
    expect(screen.getByText(COMPANION_DEMO_COPY.es.bullets[0])).toBeInTheDocument();
    expect(screen.getByRole("button", { name: COMPANION_DEMO_COPY.es.replay })).toBeInTheDocument();
    expect(screen.getByText(PRODUCT_COPY.es.companionCta)).toBeInTheDocument();
  });
});
