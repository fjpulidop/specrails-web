# Contributing to specrails-web

Thank you for your interest in contributing to specrails-web — the public website and product guide for Specrails Desktop and its Companion. Specrails Core is the engine built into Desktop; describe it only as part of Desktop, never as something people install.

## Prerequisites

- **Node.js** 22.22.3 (the version used in CI)
- **npm**

## Local Setup

```bash
git clone https://github.com/fjpulidop/specrails-web.git
cd specrails-web
npm install
```

## Development Server

```bash
npm run dev
```

The site runs at `http://localhost:8080` (configured in `vite.config.ts`).

## Project Structure

```
specrails-web/
├── src/           # Application source (React + TypeScript)
│   └── content/   # Product guide (guide/) and agent runbooks (for-agents/)
├── public/        # Static assets
├── scripts/       # Guide and agent-doc generators
└── openspec/      # OpenSpec specs for this project
```

## Editing the guide

The product guide lives in `src/content/guide/<language>/<category>/<n>-<slug>.md` for eight languages. Every article starts with `<!-- guide-revision: mission-first-v1 -->`: articles without it are not published, and English and Spanish articles without it fail the build. Keep the same file names in every language, link other articles as `/docs/<slug>`, and use the exact UI labels Specrails Desktop shows in that language. After adding, renaming or removing an article, run `npm run docs:sync` and commit the regenerated index, loaders and sitemap; `npm run docs:check` verifies them. See `src/content/guide/README.md`.

## Running Tests

```bash
# Unit tests
npm test

# End-to-end tests (requires dev server running)
npx playwright test
```

## Building

```bash
npm run build
```

The output goes to `dist/`. Preview the production build with `npm run preview`.

## Making Changes

1. Fork the repository and create a branch from `main`.
2. Make your changes. Keep PRs focused — one concern per PR.
3. Run `npm test`, `npm run lint` and `npm run check:types` to verify nothing broke (and `npm run docs:check` after guide changes).
4. Build locally to catch any TypeScript or bundling errors.

## Commit Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add pricing page
fix: correct mobile nav overflow
docs: update installation guide
chore: upgrade Tailwind to v4
```

## Submitting a Pull Request

- Target the `main` branch.
- Write a clear PR description: what changed and why.
- For visual changes, include a screenshot or screen recording.
- Tag your PR with the appropriate label (`feat`, `fix`, `docs`, `chore`).

## Reporting Issues

Use [GitHub Issues](https://github.com/fjpulidop/specrails-web/issues). Include:
- Your browser and OS version
- Steps to reproduce the issue
- Screenshots if applicable

## Developer Certificate of Origin (DCO)

This project uses the [Developer Certificate of Origin](https://developercertificate.org/) (DCO). By submitting a pull request, you certify that you have the right to submit the code and that it can be distributed under the project's MIT License.

Sign off your commits with the `-s` flag:

```bash
git commit -s -m "feat: add pricing page"
```

## Code of Conduct

This project is governed by the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold this code.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
