import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GuideLink } from "@/components/GuideLink";
import CloudPage from "@/pages/CloudPage";
import CompanionPage from "@/pages/CompanionPage";
import Index from "@/pages/Index";
import { getDocBySlug } from "@/lib/docs-registry";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";

/*
 * The site names an article of the guide by its slug, and draws no link to one that is not there: a mistaken slug
 * would only be a link that nobody sees. Here all of them are drawn, and each has to lead to an article, and to a
 * heading of it when it names one.
 */
vi.mock("@/lib/docs-registry", async (original) => ({ ...(await original<typeof import("@/lib/docs-registry")>()), getDocBySlug: vi.fn() }));
const guide = await vi.importActual<typeof import("@/lib/docs-registry")>("@/lib/docs-registry");
/** The articles about Cloud come all at once, with the guide of the Desktop that has it. */
const cloudIsThere = guide.DOCS.some(({ category }) => category === "cloud");

beforeEach(() => void vi.mocked(getDocBySlug).mockReturnValue(guide.DOCS[0]));
afterEach(async () => void (await act(async () => cleanup())));

const show = (page: React.ReactNode) =>
  render(
    <I18nProvider>
      <MemoryRouter>{page}</MemoryRouter>
    </I18nProvider>,
  );

describe("the links to the guide", () => {
  it.each([
    ["the landing", <Index key="landing" />, 10],
    ["Cloud", <CloudPage key="cloud" />, 12],
    ["Companion", <CompanionPage key="companion" />, 2],
  ])("of the page of %s lead to an article that is there", async (_name, page, atLeast) => {
    show(page);
    const links = new Set([...document.querySelectorAll('main a[href^="/docs/"]')].map((link) => link.getAttribute("href")!.slice("/docs/".length)));
    expect(links.size).toBeGreaterThanOrEqual(atLeast);
    for (const link of links) {
      const [slug, heading] = link.split("#");
      if (slug.startsWith("cloud-") && !cloudIsThere) continue;
      for (const language of LANGUAGE_IDS) {
        const article = guide.getDocBySlug(slug, language);
        expect(article, `${link} in ${language}`).toBeDefined();
        if (heading) expect(await guide.loadDocContent(article!), `${link} in ${language}`).toContain(`{#${heading}}`);
      }
    }
  });

  it("does not draw one to an article that is not there", () => {
    vi.mocked(getDocBySlug).mockImplementation(guide.getDocBySlug);
    show(
      <>
        <GuideLink to="integrations-mobile-companion#notifications" about="Companion" />
        <GuideLink to="integrations-another-thing" about="Another thing" />
      </>,
    );
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/docs/integrations-mobile-companion#notifications"]);
  });
});
