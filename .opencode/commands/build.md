---
description: Universal A-to-Z Autopilot — Research niche & bespoke UI/UX, architect, build ANY Tool Website / Website / Landing Page + mandatory Legal/About/Contact/SEO, self-heal via Gatekeeper, push to GitHub, and launch preview.
---
Read `AGENTS.md`, `specs/00-founder-profile.md`, `specs/00-project-manifest.json`, and `specs/00-design-research-protocol.md`.
Project requested: `$ARGUMENTS`

EXECUTE ALL 7 PHASES AUTONOMOUSLY IN ONE RUN (NO STOPPING EARLY, NO GENERIC CANNED THEMES, NEVER WEAKEN `scripts/verify-gate.mjs`, NEVER ASK TO RE-UPLOAD FOUNDER PHOTO):

### PHASE 0: Classify & Initialize Project Manifest
- Analyze `$ARGUMENTS` and classify `projectType` as one of:
  - `"tool-website"` (calculators, converters, generators, browser utilities, multi-tool hubs)
  - `"website"` (business site, SaaS site, directory, portfolio, editorial/blog, agency)
  - `"landing-page"` (product launch, waitlist, app showcase, single-offer conversion page)
- Determine `projectName`, clean `domain` (or placeholder `https://<repo>.pages.dev` if none provided), `tagline`, `localFirst` (`true` for browser tools unless backend explicitly requested), and planned routes.
- Update `specs/00-project-manifest.json` with `"status": "ACTIVE"` and all metadata.

### PHASE 1: Deep Niche, Competitor & Bespoke UI/UX Research
1. Save niche research, competitor strengths/gaps, target SEO keywords (1 primary + 5-8 secondary), and conversion/utility strategy to `specs/01-niche-research.md`.
2. Follow `specs/00-design-research-protocol.md` completely and write a **bespoke, non-generic design system** to `specs/01-design-system.md` tailored strictly to THIS project's audience, emotion, and category (exact colors, `@fontsource` typography pairing, spacing, layout grid, header/footer style, component patterns).

### PHASE 2: Scaffold Project Foundation (Run if `package.json` does not exist yet)
- Initialize Astro (`output: 'static'`) + `@astrojs/preact` (`preact`) + Tailwind CSS + TypeScript + `@astrojs/sitemap` + the exact `@fontsource/*` packages chosen in `specs/01-design-system.md` + devDependency `playwright` (install Chromium only if no system Chromium exists).
- Create `public/_headers` (strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) and `public/robots.txt`.
- Ensure `public/images/founder-ayan.webp` exists (if missing locally, copy from `~/.web-factory/founder-ayan.webp`).
- Build `src/styles/global.css` implementing the exact bespoke design tokens from `specs/01-design-system.md` (NEVER `break-all`).
- Build `src/layouts/BaseLayout.astro` with full SEO head (`<title>`, meta description, canonical, OG/Twitter tags, dynamic JSON-LD with `Organization` + `Person` for Ayan + page-specific schema), brand-matched Header, and Footer linking `/about`, `/contact`, `/privacy`, `/terms`, live pages/tools, and `"Built by Ayan"`.
- Build all 4 **MANDATORY Trust & Legal Pages** styled seamlessly in this project's bespoke design system:
  - `src/pages/about.astro` (Project mission + Ayan's Founder & Developer card with `/images/founder-ayan.webp`, tailored founder story, and `ayan.careers.123@gmail.com` in `whitespace-nowrap`)
  - `src/pages/contact.astro` (Direct contact with `ayan.careers.123@gmail.com` in `whitespace-nowrap`, `mailto:` CTA, one-click copy email button, and clear expectations)
  - `src/pages/privacy.astro` (Tailored Privacy Policy covering exact data handling + `ayan.careers.123@gmail.com`)
  - `src/pages/terms.astro` (Complete Terms of Use / Terms & Conditions including Limitation of Liability + `ayan.careers.123@gmail.com`)

### PHASE 3: Build Primary Experience (`tool-website` / `website` / `landing-page`)
- **If `tool-website`:**
  - Create `src/components/preact/ErrorBoundary.tsx` and `src/lib/storage.ts` (safe IndexedDB/localStorage persistence).
  - Build pure logic (`math.ts` / `engine.ts`) + unit tests (`*.test.ts` — MUST pass 100%) + interactive Preact UI wrapped in `<ErrorBoundary>` mounted with `client:load`, zero-click presets, Flexbox input groups (zero overlapping symbols), and `>= 350` words of helpful static guide + FAQs + `WebApplication` & `FAQPage` JSON-LD.
- **If `landing-page`:**
  - Build a conversion-engineered, visually distinctive landing page (`src/pages/index.astro`) following `specs/01-design-system.md` with unmistakable above-the-fold value prop, interactive or visual proof, structured feature/benefit blocks, credibility/founder touch, FAQ section, closing CTA, `>= 250` words of sharp copy, and `WebSite`/`SoftwareApplication`/`FAQPage` JSON-LD.
- **If `website`:**
  - Build the complete multi-page architecture (Homepage + all planned core pages from `specs/01-niche-research.md`) with strong internal linking, cohesive bespoke visual craft, `>= 350` words of valuable static content per primary page, and appropriate JSON-LD schema.
- Update `specs/00-project-manifest.json` with all live `pages` / `tools` routes.

### PHASE 4: Build + Immutable Automated Gatekeeper Loop (SELF-HEALING)
1. Run unit tests (if any) and `npm run build`.
2. Run `node scripts/verify-gate.mjs` (and also run `node scripts/verify-gate.mjs <route>` for each primary tool/sub-page).
3. If `verify-gate.mjs` exits non-zero: diagnose the exact failure, fix root cause in `src/` or `public/`, rebuild, and re-run until EXIT CODE 0 (up to 5 retries).
4. Save final QA report to `specs/pages/qa-report.md`.

### PHASE 5: Auto Git Commit & GitHub Push
ONLY after `verify-gate.mjs` exits Code 0:
- Stage and commit cleanly (`Build {projectName}: bespoke UI/UX + SEO + legal suite verified`).
- Push to GitHub (`git push -u origin main` if `origin` exists; if not and `gh` is logged in, create/link repo matching current folder name and push; otherwise print exact push command without losing the commit).

### PHASE 6: Live Localhost Preview & Summary
1. Stop any older preview server on port `4321` (`fuser -k 4321/tcp 2>/dev/null || pkill -f "astro preview.*4321" 2>/dev/null || true`).
2. Start a detached preview server:
   `nohup npx astro preview --host 0.0.0.0 --port 4321 >/tmp/webfactory-preview.log 2>&1 &`
3. Wait 2 seconds and confirm `http://127.0.0.1:4321/` returns HTTP 200.
4. Present a crisp plain-English summary with:
   - Project Type & Researched Design Direction (palette, font pairing, layout rationale)
   - Gatekeeper Scorecard (`X/X PASSED`)
   - GitHub Push status
   - **Clickable Preview Links:**
     - Primary Page: `http://localhost:4321/`
     - About (Founder): `http://localhost:4321/about`
     - Contact: `http://localhost:4321/contact`
     - Privacy & Terms: `http://localhost:4321/privacy` | `http://localhost:4321/terms`
   - End with: `"Preview check kar lo! Naya page/tool add karna ho toh chalao: /add <kya add karna hai> — ya koi tweak chahiye ho toh: /fix <route> <kya badalna hai>"`
