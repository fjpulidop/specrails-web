## Why

The landing shows Specrails Desktop through three short silent screen recordings. They cannot be translated, they are heavy compared with what they show, and visitors can only watch. We want visitors to *play* with faithful replicas of the app, in any of the eight site languages, and we want a home for the new Specrails video series (episode 0 is an 80-second teaser).

## What Changes

- Replace `ProductRecordings` on the landing (`#product`) with `ProductDemos`: six interactive, code-split replicas of Specrails Desktop (Intent, Board & Rails, Loops, Multi-provider, Observability, MCP). Each demo autoplays a short script when it scrolls into view and hands control to the visitor on the first interaction; "Restart demo" replays it. Reduced motion disables autoplay.
- Replicas use new `app-*` color tokens that mirror the desktop client's `specrails` theme, a shared `AppWindow` chrome (`src/components/demos/AppFrame.tsx`) and the `useScriptedDemo` hook. App UI stays in English like the real app; titles, descriptions and "Try it" hints are localized in `src/lib/demo-copy.ts`.
- Add a `/videos` page (lazy route) and a "Videos" navbar entry. Episodes are self-contained HTML players in `public/videos/` that accept `?lang=` for the eight languages; upcoming episodes are listed as "Coming soon".
- `ProductRecordings` and the recording assets stay in the repository (unused on the landing) so the product-assets prebuild check keeps passing until they are retired in a follow-up.

## Impact

- Landing: `src/pages/Index.tsx`, `src/components/ProductDemos.tsx`, `src/components/demos/*`, `src/hooks/useScriptedDemo.ts`, `src/lib/demo-copy.ts`, `src/index.css`, `tailwind.config.ts`.
- Videos: `src/pages/VideosPage.tsx`, `src/lib/videos-copy.ts`, `src/App.tsx`, `src/components/Navbar.tsx`, `public/videos/specrails-ep0.html`.
- Tests: `src/test/ProductDemos.test.tsx`, `src/test/VideosPage.test.tsx`, `src/test/demos/*.test.tsx`.
- Product narrative unchanged: Specrails Desktop (plus Companion) remains the only product; Core is not presented separately.
