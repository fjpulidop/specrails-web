import { vi, describe, it, expect } from "vitest";
import {
  DOCS,
  docPathToSlug,
  getDocs,
  getDocBySlug,
  getAdjacentDocs,
  resolveDocHref,
  loadDocContent,
  searchDocs,
} from "@/lib/docs-registry";
import { shownMarks } from "@/lib/marks";

// Every article is translated now: drop one French translation so the English fallback stays covered.
vi.mock('@/lib/docs-generated.json', async original => {
  const actual = await original<{ default: { entries: Array<{ slug: string; translations: Record<string, unknown> }> } }>();
  const data = structuredClone(actual.default);
  delete data.entries.find(entry => entry.slug === 'building-rules-and-limits')!.translations.fr;
  return { default: data };
});
describe("docs-registry", () => {
  it("has 46 English guide entries", () => {
    expect(DOCS).toHaveLength(46);
  });

  it("getDocBySlug returns correct entry", () => {
    expect(getDocBySlug("getting-started")?.title).toBe("What is Specrails");
  });

  it("getDocBySlug returns undefined for unknown slug", () => {
    expect(getDocBySlug("nonexistent")).toBeUndefined();
  });

  it("getAdjacentDocs: first entry has no prev", () => {
    expect(getAdjacentDocs("getting-started").prev).toBeNull();
  });

  it("getAdjacentDocs: last entry has no next", () => {
    expect(getAdjacentDocs("settings-server-recovery-and-problem-reports").next).toBeNull();
  });

  it("Installing & first run follows the first getting started page", () => {
    const { next } = getAdjacentDocs("getting-started");
    expect(next?.slug).toBe("getting-started-installing-and-first-run");
  });

  it("keeps article bodies out of synchronous navigation metadata", () => {
    DOCS.forEach(doc => { expect(doc).not.toHaveProperty('content'); expect(doc.description.length).toBeGreaterThan(20); });
  });
  it("loads complete current English and Spanish guides on demand", async () => {
    for (const language of ['en','es'] as const) for (const doc of getDocs(language)) {
      expect(doc.isFallback).toBe(false);
      expect(shownMarks(language, await loadDocContent(doc))).toContain(`# ${doc.title}`);
    }
  });
  it("does not serve a stale translation as current", async () => {
    const doc = getDocBySlug('building-rules-and-limits', 'fr')!;
    expect(doc).toMatchObject({language:'fr',contentLanguage:'en',isFallback:true});
    expect(await loadDocContent(doc)).toContain('# Rules and limits');
    for (const language of ['fr','de','pt','it','zh','ja'] as const) {
      for (const slug of ['getting-started','missions-first-mission','building-verification-review-and-delivery']) {
        const translated = getDocBySlug(slug, language)!;
        expect(translated.isFallback).toBe(false);
        expect(shownMarks(language, await loadDocContent(translated))).toContain(`# ${translated.title}`);
      }
    }
  });
  it("searches normalized localized titles, summaries and headings", () => {
    expect(searchDocs('MISION', 'es').some(doc => doc.slug === 'missions-first-mission')).toBe(true);
    expect(searchDocs('receipts', 'en').some(doc => doc.slug === 'missions-steering-and-receipts')).toBe(true);
    expect(searchDocs('processes')[0].title.toLowerCase()).toContain('processes');
    expect(searchDocs('unfindable-xyz')).toEqual([]);
    expect(searchDocs('  ', 'es')).toEqual(getDocs('es'));
  });
  it("finds a page with either apostrophe, whichever its title was typed with", () => {
    for (const [words, language] of [["l'intent", "fr"], ["l’intent", "fr"], ["dall'intent", "it"], ["dall’intent", "it"]] as const) {
      expect(searchDocs(words, language)[0].slug).toBe("missions-from-intent-to-spec");
    }
  });
  it("finds the pages of a section by its name in each language", () => {
    for (const [words, language] of [['cloud','en'],['nube','es'],['クラウド','ja']] as const) {
      expect(searchDocs(words, language).filter(({ category }) => category === 'cloud')).toHaveLength(5);
    }
  });

  it("returns localized entries", () => {
    const spanishDocs = getDocs("es");
    expect(spanishDocs).toHaveLength(46);
    expect(getDocBySlug("getting-started", "es")?.title).toBe("Qué es Specrails");
  });

  it("leaves non-doc links unchanged", () => {
    expect(resolveDocHref("https://example.com")).toBe("https://example.com");
    expect(resolveDocHref("#overview")).toBe("#overview");
    expect(resolveDocHref("mailto:hello@example.com")).toBe("mailto:hello@example.com");
    expect(resolveDocHref("/download")).toBe("/download");
  });

  it("resolves relative markdown links against the current doc category", () => {
    const currentDoc = { category: "getting-started", sourceSlug: "what-is-specrails" };

    expect(resolveDocHref("installing-and-first-run.md", currentDoc)).toBe(
      "/docs/getting-started-installing-and-first-run",
    );
    expect(resolveDocHref("installing-and-first-run.md#setup", currentDoc)).toBe(
      "/docs/getting-started-installing-and-first-run#setup",
    );
    expect(resolveDocHref("02-installing-and-first-run.md", currentDoc)).toBe(
      "/docs/getting-started-installing-and-first-run",
    );
  });

  it("resolves cross-section markdown links and keeps unknown links untouched", () => {
    const currentDoc = { category: "specs", sourceSlug: "specs-and-the-board" };

    expect(resolveDocHref("../building/chains.md", currentDoc)).toBe(
      "/docs/building-chains",
    );
    expect(resolveDocHref("not-a-real-doc.md", currentDoc)).toBe("not-a-real-doc.md");
  });

  it("converts source documentation paths to route slugs", () => {
    expect(docPathToSlug("./docs/guide/en/getting-started/01-what-is-specrails.md")).toBe(
      "getting-started",
    );
    expect(docPathToSlug("../docs/specs/01-specs-and-the-board.md")).toBe(
      "specs-specs-and-the-board",
    );
    expect(docPathToSlug("chains.md")).toBe("building-chains");
  });
});
