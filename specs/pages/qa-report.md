# QA Report — Ayan — Freelance Developer (Portfolio Landing Page)

Date: 2026-12-18 (v1 design restored 2026-12-18 after v2 dark rewrite `bfeb5d6` — founder preferred the original warm ivory design; this report again describes the live v1 build)
Project type: landing-page
Domain: https://universal-web-factory-3.pages.dev

## Build
- `npm run build` — PASS, 5 pages built (`/`, `/about`, `/contact`, `/privacy`, `/terms`), sitemap generated.
- No unit tests applicable (landing-page: interactive estimator is preset-driven UI with fixed price tables, no pure logic module; verified in browser by gatekeeper).

## Gatekeeper (immutable `scripts/verify-gate.mjs`, unmodified)
- `node scripts/verify-gate.mjs` — **41/41 PASSED, exit 0**
  - Homepage static words: 1681 (min 250 for landing-page)
  - 375px / 768px / 1440px: zero horizontal overflow, header ≤88px with brand, H1 + footer trust links, zero broken images, zero input overlap, zero dummy ads / "coming soon", zero console/page errors, local-first zero outbound requests.
  - `/about` mobile: founder photo loads, email clean (no break-all), zero overflow.
  - `/contact` mobile: email visible, zero overflow.
- `node scripts/verify-gate.mjs /about` — **41/41 PASSED, exit 0**

## Content checks
- Honest positioning: no fabricated testimonials, client logos, or years of experience.
- Interactive estimator (Preact, ErrorBoundary-wrapped) runs locally; enquiry is built as a `mailto:` the visitor sends from their own app — nothing stored or transmitted by the site.
- All pages carry unique title/description/canonical/OG/Twitter + JSON-LD Organization & Person; homepage adds WebSite, ProfessionalService, FAQPage matching visible FAQ.
- Founder photo: `/images/founder-ayan.webp` (existing asset, not re-asked).
- Security headers (`public/_headers`) and `robots.txt` present in `dist/`.
