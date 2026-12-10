import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import CompanionPage from "@/pages/CompanionPage";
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

  it("adds the rest of the app and how it works", () => {
    renderPage();
    const copy = COMPANION_COPY.en;
    expect(screen.getByRole("heading", { level: 3, name: copy.moreTitle })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: copy.howTitle })).toBeInTheDocument();
    for (const item of [...copy.moments, ...copy.more]) {
      expect(screen.getByAltText(item.alt)).toBeInTheDocument();
    }
    for (const item of copy.how) expect(screen.getByText(item.title)).toBeInTheDocument();
    expect(screen.getByText(copy.tablet)).toBeInTheDocument();
    expect(screen.getByText(/Tailscale/)).toBeInTheDocument();
  });

  it("points both CTAs at the app and the guide", () => {
    renderPage();
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs.filter((href) => href === "/companion-app/").length).toBeGreaterThanOrEqual(2);
    expect(hrefs).toContain("/docs/integrations-mobile-companion");
  });
});
