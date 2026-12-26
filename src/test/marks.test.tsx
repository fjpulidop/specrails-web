import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { FILM_UI } from "@/films/film-copy";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { DEMO_COPY } from "@/lib/demo-copy";
import { getDocs } from "@/lib/docs-registry";
import { DOWNLOAD_COPY } from "@/lib/download-copy";
import { LANGUAGE_IDS, SITE_COPY } from "@/lib/i18n";
import { LANDING_COPY } from "@/lib/landing-copy";
import { keepMarks } from "@/lib/marks";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { TERMINAL_COPY } from "@/lib/terminal-copy";
import { VIDEOS_COPY } from "@/lib/videos-copy";

const said = (words: unknown): string[] =>
  typeof words === "string" ? [words] : words && typeof words === "object" ? Object.values(words).flatMap(said) : [];

describe("the marks that go apart from their word", () => {
  it("stay with it, where a line cannot break", () => {
    expect(keepMarks("fr", "Un oui : « tout de suite » ? 80 % !")).toBe("Un oui\u00a0: «\u00a0tout de suite\u00a0»\u00a0? 80\u00a0%\u00a0!");
    expect(keepMarks("de", "ab 80 % : rot")).toBe("ab 80\u00a0% : rot");
  });

  it.each(
    Object.entries({ CLOUD_COPY, COMPANION_COPY, COMPANION_DEMO_COPY, DEMO_COPY, DOWNLOAD_COPY, FILM_UI, LANDING_COPY, MOBILE_COPY, PRODUCT_COPY, SITE_COPY, TERMINAL_COPY, VIDEOS_COPY }),
  )("never begin a line of %s", (_, copy) => {
    for (const language of LANGUAGE_IDS) {
      for (const text of said(copy[language])) expect(text).toBe(keepMarks(language, text));
    }
  });

  it("never begin a line of the guide, whose code and anchors stay as they are written", () => {
    for (const { title, description, contentLanguage } of LANGUAGE_IDS.flatMap(getDocs)) {
      for (const text of [title, description]) expect(text).toBe(keepMarks(contentLanguage, text));
    }
    render(
      <MemoryRouter>
        <MarkdownRenderer content={"## Et maintenant ?\n\nChoisissez **Oui** : `a ? b : c` attend."} doc={{ category: "missions", sourceSlug: "first-mission", contentLanguage: "fr" }} />
      </MemoryRouter>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.textContent).toBe("Et maintenant\u00a0?");
    expect(heading.id).toBe("et-maintenant-");
    expect(heading.nextElementSibling!.textContent).toBe("Choisissez Oui\u00a0: a ? b : c attend.");
  });
});
