# specrails-web

Website and product guide for [Specrails Desktop](https://github.com/fjpulidop/specrails-desktop) — a local workspace for agentic software development — and its mobile Companion. Hosted at [specrails.dev](https://specrails.dev).

## Stack

| Layer | Tech |
|-------|------|
| Framework | React 18 + TypeScript |
| Build | Vite 7 + SWC |
| Styling | Tailwind CSS, Graphite, light and dark (`src/index.css`, `src/lib/theme.ts`) |
| Components | shadcn/ui + Radix UI |
| Icons | Lucide React |
| Routing | React Router 7 (declarative) |
| State | @tanstack/react-query |
| Guide | Markdown in `src/content/guide/<language>/`, rendered with react-markdown |
| Testing | Vitest + @testing-library/react + Playwright |

## Repo layout

```
src/
├── App.tsx            # Routes: /, /download, /companion, /cloud, /privacy, /learn, /docs/:slug and legacy redirects
├── pages/             # Index, DownloadPage, CompanionPage, CloudPage, PrivacyPage, VideosPage, DocsLayout, DocsIndex, DocPage, NotFound
├── components/        # Landing sections, Navbar, FooterSection, demos, docs UI
│   └── ui/            # shadcn/ui primitives
├── content/
│   ├── guide/         # Product guide: 8 languages, same file names (see its README.md)
│   └── for-agents/    # Agent runbook copied from Desktop's docs/agents
├── hooks/             # useReleaseManifest, useSeo, useTheme, usePhoneLayout, ...
├── lib/               # Per-language copy, i18n, docs registry and generated guide index
└── test/              # Vitest suites
scripts/               # Guide/agent-doc generators, audit gate, demo builds and their scenes (demos.mjs, demo-scenes.mjs), Companion pictures
public/                # Static assets, pictures of Companion per language, llms.txt, for-agents/
docs/                  # Contributor notes (films, release verification)
openspec/              # Specs and change history
```

## Dev commands

```bash
npm run dev            # Start dev server (localhost:8080)
npm run build          # Production build (runs docs:check first)
npm run lint           # ESLint
npm run check:types    # Type check
npm test               # Vitest run
npm run test:coverage  # Vitest with 80% thresholds (as in CI)
npm run docs:sync      # Regenerate guide index, loaders, sitemap and agent files
npm run docs:check     # Verify generated guide and agent files are current
npm run test:docs-sync # Generator and audit-gate tests
npm run test:films     # Play every Learn film on dist/ (after npm run build)
```

## Environment

- Node.js 22.22.3 (the CI version), npm with `package-lock.json`
- No backend: a static SPA uploaded by FTP by the Release workflow
- CI (`.github/workflows/ci.yml`) runs a secret scan, the audit gate, types, generator tests, coverage and the build. See `docs/release-verification.md`
- GitHub Issues used for backlog (label: `product-driven-backlog`)
- Open-source project (public repo)

## Conventions

Layer-specific conventions are in `.claude/rules/` (loaded conditionally per layer).

- **File naming**: PascalCase for components, camelCase for hooks/utils, lowercase for shadcn/ui
- **Imports**: `@/` path alias for all src/ imports
- **Styling**: Tailwind utility classes only, on the theme's CSS custom properties
- **Components**: shadcn/ui for standard elements, `cn()` for class merging
- **Commits**: conventional commits (`feat:`, `fix:`, `docs:`, `chore:`)
- **Branches**: `feat/<name>`, `fix/<name>`, `docs/<name>`

## Product narrative

- Specrails is one app: Specrails Desktop, plus Companion on the phone. Download, source and issue links point to `fjpulidop/specrails-desktop`.
- Specrails Core (`specrails-core`) is the engine built into Desktop. Mention it only as part of Desktop — never as a product, CLI or package that people install, run or update: no `npx specrails-core` commands, no Core page, no Core-vs-Desktop comparison. Its version and updates live in Desktop Settings → Updates → Specrails Core.
- Specrails Cloud (`/cloud`) is optional: without it Specrails needs no account and the projects stay on the computer. It builds nothing in the cloud and shares nothing with other people. Say of it only what the apps and its service do, and name computers and phones, never "devices". Companion has two ways, paired with a Desktop and through the cloud: tell apart what only one of them does.
- Requirement: `openspec/specs/product-narrative/spec.md`. `/core` redirects to the guide section "Core is built into Desktop".

## Warnings

- Colors come from the theme's CSS custom properties, in both light and dark themes
- shadcn/ui components must be used where applicable — no custom reimplementations
- `/companion-app/` is published by specrails-companion, not by this repo: never commit a copy of the app, and keep the `companion-app/**` exclude in `release.yml`
- The demos and the Learn films run the real apps: `desktop-demo/` and `companion-demo/` are downloaded from the latest release of each app at every build (`scripts/demos.mjs`), never committed and never redrawn here. CI rehearses every film in every language before publishing (`npm run test:films`)
- The site offers only the scenes its Desktop demo has. Ask `hasScene` (`src/lib/demo-scenes.ts`) before showing one, and leave the page complete without it
- `GuideLink` draws no link to an article the guide does not have yet; `src/test/guide-links.test.tsx` checks the slugs
- Before changing a Learn film or anything in `src/films/`, read `docs/films.md`
- No backend — this is a static SPA, do not add server-side code
- CI enforces 80% coverage — include Vitest tests for new behavior
- Guide changes must be followed by `npm run docs:sync`; commit the generated files with the articles. UI labels in the guide must match Desktop's locale strings for each language
- Public repo: no third-party product names beyond supported AI providers and tools users connect; use generic examples (`acme-…`)

## OpenSpec

- **Specs**: `openspec/specs/` is the source of truth. Read relevant specs before implementing.
- **Changes**: `openspec/changes/<name>/`. Use `/opsx:ff` -> `/opsx:apply` -> `/opsx:archive`.

## Scoped context

- Layer rules: `.claude/rules/frontend.md`
