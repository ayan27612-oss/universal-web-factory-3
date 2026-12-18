# QA Report — Ayan — Freelance Developer (Portfolio Landing Page, v2 rewrite)

Date: 2026-12-18 (v2 complete rewrite after founder rejected v1 direction)
Project type: landing-page
Domain: https://universal-web-factory-3.pages.dev

## v2 direction (replaces v1 entirely)
Full-dark developer-native design: `#0B0F14` canvas, lime `#C8F04A` accent, Sora/Inter/JetBrains Mono, code-window hero proof, spec-table services, numbered work rows, terminal process steps, border-row FAQ, type-only closing CTA. See specs/01-design-system.md (v2) and revision note in specs/01-niche-research.md.

## Build
- `npm run build` — PASS, 5 pages built (`/`, `/about`, `/contact`, `/privacy`, `/terms`), sitemap generated.

## Gatekeeper (immutable `scripts/verify-gate.mjs`, unmodified)
- First v2 attempt: 14/16 — browser audit could not boot because a stuck orphan preview process from an earlier run held port 4399 (not a site defect). Killed orphan preview PIDs, re-ran.
- `node scripts/verify-gate.mjs` — **41/41 PASSED, exit 0**
  - Homepage static words: 1476 (min 250 for landing-page)
  - 375px / 768px / 1440px: zero horizontal overflow, header ≤88px with brand, H1 + footer trust links, zero broken images, zero input overlap, zero dummy ads / "coming soon", zero console/page errors, local-first zero outbound requests.
  - `/about` mobile: founder photo loads, email clean (no break-all), zero overflow.
  - `/contact` mobile: email visible, zero overflow.

## Content checks
- Honest positioning retained: no fabricated testimonials, client logos, or years of experience.
- Interactive estimator (Preact, ErrorBoundary-wrapped) restyled for dark theme; logic unchanged — runs locally, enquiry is a `mailto:` the visitor sends from their own app; nothing stored/transmitted by the site.
- Unique title/description/canonical/OG/Twitter per page; JSON-LD Organization & Person everywhere; homepage adds WebSite, ProfessionalService, FAQPage matching visible FAQ.
- Founder photo: `/images/founder-ayan.webp`.
- Security headers (`public/_headers`) and `robots.txt` present in `dist/`.
