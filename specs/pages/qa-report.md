# QA Report — Sky Hunter 3D (Bird Hunting Game, Three.js)

Date: 19 December 2026 · Project type: `tool-website` · Gatekeeper: `scripts/verify-gate.mjs` (unmodified)

## Unit tests
- `npx vitest run src/lib/game/engine.test.ts` — **14/14 passed**
  (combo multipliers, points incl. streak/difficulty, accuracy edge cases incl. NaN/Infinity/zero shots, weighted species picker bands incl. rare golden, spawn-interval ramp, clock formatting, ammo guards, config sanity).

## Gatekeeper results (final build)
| Route | Result | Static words |
|---|---|---|
| `/` (primary tool) | **45/45 PASSED** | 1,755 |
| `/about` | **42/42 PASSED** | 725 |
| `/contact` | **42/42 PASSED** | 543 |
| `/privacy` | **42/42 PASSED** | 950 |
| `/terms` | **42/42 PASSED** | 973 |

Checks cover: manifest, design-system artifact, `public/_headers` (CSP/X-Frame-Options/nosniff), founder photo, zero forbidden patterns (`eval`, `new Function`, `dangerouslySetInnerHTML`, `break-all`), ErrorBoundary, built HTML, SEO meta + JSON-LD (Organization + Person + WebApplication/WebSite/VideoGame/FAQPage on home), sitemap + robots, all four trust/legal pages, and headless-browser audits at 375/768/1440px (zero overflow, header ≤88px with brand, H1 + footer trust links, zero broken images, zero input overlap, zero console/page errors, zero outbound requests under local-first, interactive controls visible, `/about` + `/contact` mobile checks).

Self-healing fixes applied during the loop:
1. Founder image on home changed `loading="lazy"` → `eager` (lazy off-screen image read as not-loaded by the 375/768 audits).
2. `/privacy` mobile overflow traced to a stray `}` leaking literal text into the contact email link; fixed and re-gated 42/42.

## Gameplay smoke test (headless Chromium + Playwright)
- Page loads, canvas created (1096×613 drawing buffer at desktop), ambient scene starts behind the start panel.
- Pressing Play starts the round: HUD timer counts down from the round length, shots register (21 shots in the sweep test), shells/clip and accuracy update, auto-reload works, zero console/page errors throughout.
- The pure scoring/spawn rules behind hits are covered by the 14 unit tests; raycast shooting uses pointer NDC against per-bird hit spheres.

## Environment caveat (verified, not a game defect)
This container's Chromium/SwiftShader GPU stack loses WebGL contexts within ~1–2 seconds for **every** renderer tested — a minimal rotating cube, Three.js r187 and r160, headless-shell and full Chrome, Vulkan and OpenGL ANGLE backends. The game scene itself compiles and renders frames healthily whenever a context is alive (240 draw calls/frame, ~13k triangles, 0 shader errors); the context loss is an environment GPU-process failure, reproduced with a bare test page independent of game code.

Mitigations shipped for weak devices:
- `webglcontextlost`/`webglcontextrestored` handling: the round pauses and a calm notice panel replaces the stage instead of a silent white canvas; three.js restores rendering automatically when the context returns.
- WebGL creation failure falls back to the same style of notice (never a console error).
- Three.js pinned to r160 for maximum device compatibility; pixel ratio capped at 2; shadow-free low-poly scene for software renderers.

On any normal GPU-backed browser (desktop, Chromebook, phone) the marsh renders as designed: sunrise shader dome, pond/reeds/trees, four flapping species.

## Notes
- `specs/00-project-manifest.json` is ACTIVE with all 5 routes; sitemap and robots regenerated for `https://sky-hunter-3d.pages.dev`.
- No outbound requests during gameplay: fonts, Three.js and all assets are served locally; best score/settings live in `localStorage` only.
