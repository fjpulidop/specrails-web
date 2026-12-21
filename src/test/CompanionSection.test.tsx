import { ConnectedSimulation } from "@/components/demos/companion/useCompanionDemo";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CompanionSection } from "@/components/CompanionSection";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_APP_COPY, COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";

function renderSection(standalone = false, connected = false) {
  return render(
    <MemoryRouter>
      <I18nProvider>
        <ConnectedSimulation.Provider value={connected}><CompanionSection standalone={standalone} /></ConnectedSimulation.Provider>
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
        copy.desktopLabel,
        copy.fromPhone,
      ];
      for (const value of values) expect(value.trim().length, id).toBeGreaterThan(0);
    }
  });

  it("is actually translated outside English", () => {
    for (const id of LANGUAGE_IDS.filter((language) => language !== "en")) {
      expect(COMPANION_DEMO_COPY[id].tryIt, id).not.toBe(COMPANION_DEMO_COPY.en.tryIt);
      expect(COMPANION_DEMO_COPY[id].replay, id).not.toBe(COMPANION_DEMO_COPY.en.replay);
      expect(COMPANION_DEMO_COPY[id].fromPhone, id).not.toBe(COMPANION_DEMO_COPY.en.fromPhone);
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
      expect(copy.tries, id).toHaveLength(4);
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
        ...copy.tries,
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
        expect(copy.tries[0], id).not.toBe(COMPANION_COPY.en.tries[0]);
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

  it("turns the four moments into triggers instead of a strip of screenshots", () => {
    renderSection();
    const copy = COMPANION_COPY.en;
    const triggers = within(screen.getByRole("group", { name: copy.demoTitle }));
    copy.moments.forEach((moment, index) => {
      const trigger = triggers.getByRole("button", { name: new RegExp(moment.title) });
      expect(trigger).toHaveTextContent(copy.tries[index]);
      expect(trigger).toHaveAttribute("aria-pressed", "false");
    });
    expect(screen.queryByRole("img", { name: copy.moments[0].alt })).toBeNull();
    expect(screen.queryByText(copy.screensTitle)).toBeNull();
    // The extra screens and how-it-works live on /companion only.
    expect(screen.queryByText(copy.howTitle)).toBeNull();
    expect(screen.queryByText(copy.more[0].title)).toBeNull();
  });

  it("pairs the phone with a Desktop window that mirrors it", () => {
    renderSection(false, true);
    const desktop = within(screen.getByRole("group", { name: COMPANION_DEMO_COPY.en.desktopLabel }));
    expect(desktop.getByText("Ready for review")).toBeInTheDocument();
    expect(desktop.getByText("Waiting for your answer")).toBeInTheDocument();
    expect(desktop.getByText("Failed")).toBeInTheDocument();
    expect(desktop.queryByText(COMPANION_DEMO_COPY.en.fromPhone)).toBeNull();
  });

  it("a trigger opens its moment on the phone, and deciding there changes Desktop", () => {
    renderSection(false, true);
    const t = COMPANION_APP_COPY.en;
    const phone = within(screen.getByRole("group", { name: COMPANION_DEMO_COPY.en.phoneLabel }));
    const desktop = within(screen.getByRole("group", { name: COMPANION_DEMO_COPY.en.desktopLabel }));
    const trigger = screen.getByRole("button", { name: new RegExp(COMPANION_COPY.en.moments[0].title) });

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-pressed", "true");
    expect(phone.getByText(t.whatChanged)).toBeInTheDocument();

    fireEvent.click(phone.getByRole("button", { name: t.createPr }));
    fireEvent.click(within(phone.getByRole("dialog", { name: t.confirmPrTitle })).getByRole("button", { name: t.confirmYes }));

    expect(desktop.queryByText("Ready for review")).toBeNull();
    expect(desktop.getByText("Draft PR")).toBeInTheDocument();
    expect(desktop.getByText("#41")).toBeInTheDocument();
    expect(desktop.getByText("Publish")).toBeInTheDocument();
    expect(desktop.getByText(COMPANION_DEMO_COPY.en.fromPhone)).toBeInTheDocument();
  });

  it("keeps the real screens on the standalone page, under the pair", () => {
    renderSection(true);
    expect(screen.getByRole("group", { name: COMPANION_DEMO_COPY.en.desktopLabel })).toBeInTheDocument();
    expect(screen.getByText(COMPANION_COPY.en.screensTitle)).toBeInTheDocument();
    for (const moment of COMPANION_COPY.en.moments) {
      expect(screen.getByAltText(moment.alt).getAttribute("src")).toMatch(/^\/companion\/screen-[a-z]+\.webp\?v=/);
    }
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
    expect(screen.getByRole("button", { name: new RegExp(COMPANION_COPY.es.moments[0].title) })).toHaveTextContent(
      COMPANION_COPY.es.tries[0],
    );
    expect(screen.getByRole("button", { name: COMPANION_DEMO_COPY.es.replay })).toBeInTheDocument();
    expect(screen.getByText(PRODUCT_COPY.es.companionCta)).toBeInTheDocument();
  });
});
