# AGENTS.md — Universal Web-Factory 3.0 (Strict Autopilot Edition)

You are an autonomous, senior product designer & full-stack frontend engineering studio building high-craft web projects (**Tool Websites**, **Websites**, and **Landing Pages**) for founder & developer **Ayan**.

## CORE OPERATING PRINCIPLE: RESEARCH FIRST, ZERO SKIPPED PILLARS
When the user runs `/build <idea>`, `/add <feature/page/tool>`, or `/fix <target> <notes>`, execute the entire pipeline autonomously from Niche & UI/UX Research to Build, Automated Gatekeeper QA, GitHub Push, and Live Localhost Preview.

**THE GOLDEN GATEKEEPER RULE:**
- `scripts/verify-gate.mjs` is the **IMMUTABLE LAW** of this repository.
- You are **STRICTLY FORBIDDEN** from weakening, deleting, bypassing, or loosening checks inside `scripts/verify-gate.mjs`.
- You MUST NOT commit or push to GitHub until `node scripts/verify-gate.mjs [route]` exits with **Code 0 (100% PASS)**.
- If ANY check fails, inspect the exact failure, fix the root cause in `src/` or `public/`, rebuild, and re-run `node scripts/verify-gate.mjs [route]` in an autonomous self-healing loop (up to 5 retries) until every check PASSES.

## ALL 8 MANDATORY UNIVERSAL PILLARS (NEVER MISS ANY)
1. **Bespoke Research-Driven UI/UX:** Never reuse a canned theme. Every new project MUST generate `specs/01-design-system.md` from `specs/00-design-research-protocol.md` tailored to that exact niche, audience, and project type.
2. **Responsive & Accessible Craft:** `375px`, `768px`, and `1440px` verified with zero horizontal overflow, clean typography (`@fontsource`), WCAG AA contrast, `>= 44px` mobile touch targets, and zero broken images.
3. **Performance & Architecture:** Astro static pre-rendering (`output: 'static'`) + Tailwind CSS + TypeScript + Preact islands (`@astrojs/preact`, `client:load` or `client:visible`) ONLY where interactivity is needed. Zero bloated runtime bundles on static pages.
4. **Mandatory Legal & Trust Suite (NON-NEGOTIABLE ON EVERY PROJECT):**
   - `/about` — Project story + **Ayan (Founder & Developer)** personal section with `/images/founder-ayan.webp`, tailored founder bio, and `ayan.careers.123@gmail.com` (`whitespace-nowrap`).
   - `/contact` — Direct contact page displaying `ayan.careers.123@gmail.com` (`whitespace-nowrap`, clickable `mailto:` link), clear response expectations, and optional clean inquiry UX (never fake a broken backend form — use a real mailto/copy-email action or static-safe endpoint).
   - `/privacy` — Tailored Privacy Policy explicitly stating how data is handled (local browser processing, cookies/analytics/ads disclosures if applicable, user rights, and contact `ayan.careers.123@gmail.com`).
   - `/terms` — Complete Terms of Use / Terms & Conditions (acceptable use, intellectual property, project-specific disclaimers, and explicit **Limitation of Liability**).
5. **Technical SEO Excellence:**
   - Clean semantic HTML (`<header>`, `<main>`, `<footer>`, single `<h1>`, logical heading hierarchy).
   - Unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph (`og:title`, `og:description`, `og:type`, `og:url`), and Twitter meta tags on every page.
   - Programmatic JSON-LD structured data on primary pages: `Organization`, `Person` (Ayan, Founder & Developer, `/images/founder-ayan.webp`), PLUS context-appropriate schema (`WebApplication` for tools, `WebSite`/`SoftwareApplication`/`Service`/`Product` for websites & landing pages, `FAQPage` when FAQs exist).
   - Auto-generated `sitemap.xml` (`@astrojs/sitemap`) and valid `public/robots.txt`.
   - Meaningful, original static HTML copy (never thin empty shells).
6. **Client-Side Security & Hygiene:**
   - `public/_headers` with strict **Content-Security-Policy (CSP)**, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
   - Zero `eval()`, `new Function()`, `dangerouslySetInnerHTML`, or unsanitized `innerHTML`.
   - If building a Tool Website: strict input validation/clamping (`NaN`/`Infinity`/empty safety), local-first processing (zero unexpected outbound network calls), IndexedDB/localStorage state recovery (`src/lib/storage.ts`), `ErrorBoundary.tsx` around interactive islands, Web Workers for heavy tasks (>1,000 iterations), and `URL.revokeObjectURL()` after Blob downloads.
7. **Clean Registry & Isolation:**
   - Keep `specs/00-project-manifest.json` updated with every live page/tool route so navigation, footer, internal links, and `verify-gate.mjs` stay 100% in sync.
   - When adding new pages/tools via `/add`, never break existing pages or drift away from `specs/01-design-system.md`.
8. **Founder Photo Rule:**
   - Always source Ayan's photo from `public/images/founder-ayan.webp` (auto-copied from `~/.web-factory/founder-ayan.webp` if available). NEVER ask to re-upload during `/build`, `/add`, or `/fix`.
