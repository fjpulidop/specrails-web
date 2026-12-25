<p align="center">
  <img src="public/favicon.ico" alt="specrails" width="80" />
</p>

<h1 align="center">specrails-web</h1>

<p align="center">
  Website and product guide for <a href="https://github.com/fjpulidop/specrails-desktop">Specrails Desktop</a> — a local workspace for agentic software development — and its mobile Companion.
</p>

<p align="center">
  <a href="https://specrails.dev">Live site</a> ·
  <a href="https://specrails.dev/download">Download</a> ·
  <a href="https://specrails.dev/docs">Guide</a> ·
  <a href="#contributing">Contributing</a>
</p>

---

## About Specrails

Specrails is one app: [Specrails Desktop](https://github.com/fjpulidop/specrails-desktop). You start a mission with the AI coding CLI you already use (Claude Code, Codex CLI, Gemini CLI or Kimi Code) or a local OpenAI-compatible engine, agree with the agent on what it is (an Intent), save it as a Spec and have it built, live with you or alone on a rail, up to a verified pull request across one or several repositories. [Companion](https://specrails.dev/companion) lets you follow and steer missions from your phone. [Specrails Cloud](https://specrails.dev/cloud), which is optional, keeps the projects you choose in step between your computers and your phone.

Desktop includes its engine, [Specrails Core](https://github.com/fjpulidop/specrails-core) (the `specrails-core` package). Desktop uses Core to prepare each project's workflow and to run implementations, and applies Core updates itself. Core is not a separate product: nobody installs, runs or updates it by hand, and this site never presents it that way — no Core product page, no CLI reference and no `npx specrails-core` instructions. The guide explains it in [Core is built into Desktop](https://specrails.dev/docs/getting-started#core-is-built-into-desktop).

This repository contains specrails.dev: the landing page, the download page, the pages of Companion and Specrails Cloud, the Learn films, and the multilingual product guide.

## Tech Stack

| Category | Tools |
|----------|-------|
| **Framework** | [React 18](https://react.dev) + [TypeScript](https://www.typescriptlang.org) |
| **Build** | [Vite](https://vite.dev) with SWC |
| **Styling** | [Tailwind CSS](https://tailwindcss.com) with light and dark themes |
| **Components** | [shadcn/ui](https://ui.shadcn.com) + [Radix UI](https://www.radix-ui.com) |
| **Icons** | [Lucide](https://lucide.dev) |
| **Testing** | [Vitest](https://vitest.dev) + [Playwright](https://playwright.dev) |

### Prerequisites

- [Node.js](https://nodejs.org) 22.22.3 (the version used in CI)
- npm

### Development

```sh
# Clone the repository
git clone https://github.com/fjpulidop/specrails-web.git
cd specrails-web

# Install dependencies
npm install

# Start the dev server (http://localhost:8080)
npm run dev
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (http://localhost:8080) |
| `npm run build` | Production build (runs `docs:check` first) |
| `npm run build:dev` | Development build (with source maps) |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run check:types` | Type-check the app |
| `npm test` | Run unit tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage thresholds |
| `npm run docs:sync` | Regenerate the guide index, loaders, sitemap and agent files |
| `npm run docs:check` | Verify generated guide and agent files are current |
| `npm run test:docs-sync` | Test the guide and agent-doc generators |

### The demos

The landing, the Companion section and the Learn films run Specrails Desktop and Companion themselves, in demo mode. Each app publishes its demo build with its GitHub release, and every build of the site downloads the latest one to `public/desktop-demo/` and `public/companion-demo/`. There is no version to update here: publishing the site again is enough. A demo built by hand and copied into its folder is left alone; delete the folder to go back to the released one.

The Desktop demo says which scenes it has in `scenes.json`, and the site learns it when it is built (`scripts/demo-scenes.mjs`). A scene the released app does not have yet, and every film played on it, is not offered anywhere: the release that brings it is enough for it to appear.

The films press buttons of those apps, so before anything is published CI plays all of them in every language on the finished site. When a release of an app moves something a film needs, it fails and names the film, the language and what was missing: fix the script in `src/films/episodes/`. [How the films are made](docs/films.md) explains how to change one.

```sh
npm run demos                                     # Download the latest demo builds
npm run test:films                                # Rehearse every film on dist/ (after npm run build)
npm run test:films -- ep5 es                      # Only one, in one language
node scripts/companion-screens.mjs [address]      # Retake the still pictures of Companion, with the site running
```

### End-to-End Tests

```sh
# Requires the dev server running on port 8080
npm run dev &
npx playwright test
```

## Project Structure

```
src/
├── App.tsx                 # Routes: /, /download, /companion, /cloud, /learn, /privacy, /docs; /core redirects to the guide
├── pages/                  # Index (landing), DownloadPage, CompanionPage, CloudPage, VideosPage, PrivacyPage, docs pages, NotFound
├── components/             # Landing (LandingStage, MobileLanding, the framed demos in demos/), Navbar, FooterSection, docs UI
│   └── ui/                 # shadcn/ui primitives
├── content/
│   ├── guide/<language>/   # Product guide articles (see src/content/guide/README.md)
│   └── for-agents/         # Agent runbooks copied from Desktop's docs/agents
├── hooks/                  # useReleaseManifest, useSeo, useTheme and friends
└── lib/                    # Per-language copy (product, download, companion, cloud, docs, i18n) and the docs registry
scripts/                    # Guide and agent-doc generators, the demos and their scenes, the rehearsal of the films
public/                     # Static assets, llms.txt, for-agents/
openspec/                   # OpenSpec specs and change history for this site
```

## Features

- **Landing you can touch** — Specrails Desktop and Companion themselves, in demo mode with sample data; on phones, Companion first
- **Light and dark** — Follows the visitor's system; the navigation's sun / moon button saves a choice
- **Download page** — Installers and checksums read from Desktop's latest GitHub Release, with a link to all releases
- **Product guide** — In eight languages (English, Spanish, French, German, Portuguese, Italian, Chinese and Japanese), with search and a generated sitemap
- **Companion** — Product page. The app itself, at `/companion-app/`, is published by [specrails-companion](https://github.com/fjpulidop/specrails-companion)
- **Specrails Cloud** — What it gives, how it works, what it keeps and what never leaves the computer
- **Agent-readable docs** — `/llms.txt` and `/for-agents/` as static files that need no JavaScript
- **Light and dark themes, eight interface languages**

## Contributing

Contributions are welcome! Whether it's fixing a typo, improving the guide or polishing a page — feel free to open a PR. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and conventions.

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m 'feat: add your feature'`)
4. Push to the branch (`git push origin feat/your-feature`)
5. Open a Pull Request

## Support

If Specrails is useful to you, you can donate on [Ko-fi](https://ko-fi.com/D1D81Y002C) ☕ to support ongoing development.

[![Donate on Ko-fi](https://img.shields.io/badge/Donate-Ko--fi-FF5E5B?logo=kofi&logoColor=white&style=flat-square)](https://ko-fi.com/D1D81Y002C)

## License

[MIT](LICENSE)

## Documentation exclusively for agents

Agents asked to connect Claude or Codex to Specrails MCP should start at [the dedicated runbook](src/content/for-agents/mcp.md). The built site exposes `/llms.txt` (product facts for agents plus the runbook links), `/for-agents/index.html` and `/for-agents/mcp.md` as static files, without JavaScript. The docs index and MCP article link to this section.

The user guide and the agent runbook are written once, in Specrails Desktop (`docs/guide/` and `docs/agents/`); this repository commits a copy in `src/content/guide/` and `src/content/for-agents/`. Change them there, never here. From this Web checkout, run `npm run docs:sync -- --desktop-source` followed by the quoted path to the Desktop checkout to import both and regenerate public outputs. Use `npm run docs:check -- --desktop-source` followed by the same path to verify parity without writing. `npm run docs:sync` alone regenerates from the local copy; `npm run docs:check` (also run before builds) detects stale public content. Run `npm run test:docs-sync` after changing the generator.

The human guide in `src/content/guide/` is maintained independently of Desktop's `docs/guide/`; `docs:sync` generates its index, loaders and sitemap, not a cross-repository article import. Do not copy Desktop's entire docs tree into the Web guide, and do not import documentation from specrails-core: the website does not track Core releases.

Coordinate Desktop and Web documentation PRs. A Desktop merge does not publish Web changes. Web deployment is a separate release/manual-dispatch workflow that uploads `dist/` to Hostinger. After an authorized deployment, check the three static URLs return their actual text/HTML rather than the SPA fallback. Until then, the committed sources and PRs are the reviewable result.

Only behaviour that has shipped in Desktop (or is in the Desktop PR that ships with the Web change) becomes a public guide instruction. Check UI labels against Desktop's `client/src/locales/<language>/` so each language names buttons exactly as the app does.

See [release verification](docs/release-verification.md) for CI gates, artifact reuse, manual inputs and deployment ownership.
