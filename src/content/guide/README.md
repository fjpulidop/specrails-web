# Maintaining the current product guide

The public guide is curated from the Desktop implementation and its internal documentation. The navigation index contains metadata only; article bodies are loaded separately by `docs-content.ts`. Navbar's Docs menu must not import Markdown eagerly.

## Update an article

1. Verify the behavior against the corresponding Desktop source and current capability contract. Useful starting points are Desktop's own `docs/guide/<language>/` (often the most detailed, but check it against the code: parts of it lag behind), `docs/agents/mcp.md`, and the client locales in `client/src/locales/<language>/*.json`, which hold the exact UI labels for each language.
2. Update the English file first, then the same file in every other language. Preserve existing route keys when changing the title. Put `<!-- guide-revision: mission-first-v1 -->` on the first line only when that article describes the current workflow.
3. Translate the change into Spanish, French, German, Portuguese, Italian, Chinese and Japanese, naturally and with each language's existing terminology. If a translation cannot be updated in the same change, remove its revision marker: the reader then receives the current English article with an explicit notice. Never mark an old translation current just to remove that notice.
4. Run `npm run docs:sync`, `npm run docs:check`, `npm run test:docs-sync` and the documentation tests. Commit `docs-generated.json`, `docs-loaders.ts` and `public/sitemap.xml` with the articles.

All eight languages currently cover all 42 articles. A translation without the current revision marker stays in source but is excluded from the catalog. New articles also need the expected count and the last route in `src/test/docs-registry.test.ts` updated. Interface text is localized independently in `lib/docs-copy.ts`.

## Routes and synchronization

`node scripts/sync-guide.mjs` deterministically generates the lightweight search index and sitemap from current article metadata. `--check` detects stale outputs without writing. Both production and development builds run that guard. The sitemap includes the public landing, downloads, Companion, privacy and guide routes; it excludes redirected legacy product pages.

Specrails Core is the engine built into Desktop, not a separate product. Describe it only as part of Desktop: never as a package or CLI that people install, run or update themselves, and never with `npx specrails-core` commands. Core versions and updates are shown in **Desktop Settings → Updates → Specrails Core**. The website does not track Core releases; do not import Core's repository documentation into this guide.

The guide describes current source behavior; visitors must check installed-version availability. Keep provider charges, cross-repository delivery limits, mobile grants, native/browser differences and network boundaries explicit. Demo or illustrative UI must not be described as a live execution.
