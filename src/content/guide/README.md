# The product guide

The articles here are a copy. The guide is written once, in Specrails Desktop's `docs/guide/<language>/`, which is also what the app shows; this site imports it. Never edit an article here: the next import would undo it.

## Update the guide

1. Change it in Desktop (English first, then the other seven languages; see Desktop's `CONTRIBUTING.md`).
2. Here, run `npm run docs:sync -- --desktop-source <Desktop checkout>` at the version being published, then `npm run test:docs-sync` and the documentation tests. Commit the articles with `docs-generated.json`, `docs-loaders.ts` and `public/sitemap.xml`.
3. A new article changes the expected count in `scripts/sync-guide.test.mjs`, `src/test/docs-registry.test.ts` and the root `README.md`.

The versioned web changes in `scripts/guide-web.mjs` describe the bundled Core and qualify mobile instructions against the released PWA. The importer checks the upstream fingerprints before applying them. Keep old links working in `src/lib/docs-redirects.ts`.

The import adds the `guide-revision` marker to each article. Headings may carry a fixed anchor, `## Title {#anchor}`; links between articles name the file, so they also work on GitHub. The navigation index holds metadata only; article bodies load separately through `docs-content.ts`. Interface text is in `lib/docs-copy.ts`.

## Routes and synchronization

`node scripts/sync-guide.mjs` deterministically generates the lightweight search index and sitemap from current article metadata. `--check` detects stale outputs without writing. Both production and development builds run that guard. The sitemap includes the public landing, downloads, Companion, privacy and guide routes; it excludes redirected legacy product pages.

Specrails Core is the engine built into Desktop, not a separate product. Describe it only as part of Desktop: never as a package or CLI that people install, run or update themselves, and never with `npx specrails-core` commands. Core versions and updates are shown in **Desktop Settings → Updates → Specrails Core**. The website does not track Core releases; do not import Core's repository documentation into this guide.

Keep provider charges, cross-repository delivery limits, mobile grants, native/browser differences and network boundaries explicit. Demo or illustrative UI must not be described as a live execution.
