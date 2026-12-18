# PixelTrim — QA Report

## Build
- `npm test` — 6/6 unit tests pass (`src/lib/engine.test.ts`: quality clamping incl. NaN/Infinity, byte formatting, savings %, bar %, aspect-preserving resize, MIME/filename/validation).
- `npm run build` — Astro static build passes, 5 pages (`/`, `/about`, `/contact`, `/privacy`, `/terms`) + sitemap.

## Gatekeeper (immutable `scripts/verify-gate.mjs`)
- First run: 16/17 — browser audit failed to launch because the system `chromium-browser` is an uninstalled snap stub and Playwright's Chromium was absent. Fixed by installing Playwright Chromium (`npx playwright install chromium`); no gate code was touched.
- Final run (`/`): **45/45 PASSED, exit code 0** — manifest, design-system artifact, security headers, founder photo, zero forbidden patterns, ErrorBoundary, built HTML (1076 static words), SEO meta, JSON-LD (Organization + Person + WebApplication + FAQPage), sitemap/robots, all 4 trust pages, and Playwright audits at 375/768/1440 (zero overflow, header 65px, zero broken images, zero input overlap, zero console errors, local-first zero outbound, 11 interactive controls) plus /about and /contact mobile checks.

## Functional verification (headless Chromium, preview server)
- "Try a sample photo" → compressed WebP shown with before/after sizes and **−76.1%** at Balanced Web preset; Download button enabled.
- Moving the quality slider to 50 live-recomputed to **−88.9%**, confirming the live before/after comparison and debounced recompression work end-to-end.

## Notes
- npm install hit a cache-rename ENOENT in this environment; dependencies were installed with Yarn (`yarn.lock` committed). Playwright Chromium (arm64) installed locally for the audit; system chromium-browser is a snap stub.
