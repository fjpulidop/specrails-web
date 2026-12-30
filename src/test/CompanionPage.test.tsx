import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import CompanionPage from "@/pages/CompanionPage";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { I18nProvider } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/companion"]}>
      <I18nProvider>
        <CompanionPage />
      </I18nProvider>
    </MemoryRouter>,
  );
}

describe("CompanionPage", () => {
  it("leads with the Companion heading and sets the page title", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { level: 1, name: PRODUCT_COPY.en.companionTitle }),
    ).toBeInTheDocument();
    expect(document.title).toContain("Specrails Companion");
  });

  it("adds the rest of the app and the two ways of using it", () => {
    renderPage();
    const copy = COMPANION_COPY.en;
    expect(screen.getByRole("heading", { level: 3, name: copy.moreTitle })).toBeInTheDocument();
    for (const item of [...copy.moments, ...copy.more]) {
      expect(screen.getByAltText(item.alt)).toBeInTheDocument();
    }
    expect(screen.getByText(copy.tablet)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: copy.waysTitle })).toBeInTheDocument();
    const open = [
      { name: PRODUCT_COPY.en.companionCta, href: "/companion-app/" },
      { name: copy.signIn, href: "https://companion.specrails.dev" },
    ];
    copy.ways.forEach(({ title, rows }, index) => {
      const way = within(screen.getByRole("region", { name: index === 1 ? `${title} ${CLOUD_COPY.en.soon}` : title }));
      expect(way.getAllByRole("term").map((question) => question.textContent)).toEqual(copy.waysRows);
      expect(way.getAllByRole("definition").map((answer) => answer.textContent)).toEqual(rows);
      expect(way.getByRole("link", { name: open[index].name })).toHaveAttribute("href", open[index].href);
    });
  });

  it("points both CTAs at the app and the guide", () => {
    renderPage();
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs.filter((href) => href === "/companion-app/").length).toBeGreaterThanOrEqual(2);
    expect(hrefs).toContain("/docs/integrations-mobile-companion");
  });
});
