# Universal UI/UX Research Protocol (NO Fixed Themes, NO Generic AI Slop)

This factory has **ZERO locked color palettes, ZERO fixed fonts, and ZERO hardcoded layouts**. Every Tool Website, Website, or Landing Page MUST get a bespoke, research-backed visual identity tailored to its exact audience, niche, and purpose.

## Step 1: Mandatory Pre-Build Design Research (`specs/01-design-system.md`)
Before writing ANY UI code for a new project, research the target niche and write `specs/01-design-system.md` covering:
1. **Niche & Audience Analysis:** Who uses this site, what emotional signal builds instant trust (e.g., editorial warmth, dark developer precision, crisp utilitarian clarity, high-energy product launch, minimalist luxury), and what 3-5 top real-world benchmarks in this category do well (and what clutter they suffer from).
2. **Bespoke Visual Identity:**
   - **Color System:** Choose a deliberate canvas, surface, primary ink, muted ink, primary accent, hover state, and border color suited to the niche (light, dark, or theme-switched — NEVER default blindly to generic purple/indigo AI gradients).
   - **Typography Pairing:** Choose purposeful display + body (+ mono if technical/numeric) fonts suited to the brand vibe. Install them locally via `@fontsource/*` (fast, zero external font flicker, CSP-clean). Use `tabular-nums` on numeric counters, prices, metrics, or calculator outputs.
   - **Surface & Depth Language:** Define exact border radius, hairline borders vs. soft elevation, spacing rhythm, and motion/micro-interaction feel.
3. **Project-Type Layout Architecture:**
   - **If `tool-website`:** Zero-Click Start above the fold (compact H1 + 1-line subtitle -> immediate interactive workspace), clear input-to-output hierarchy, realistic presets, zero overlapping prefix/suffix inputs (use Flexbox input groups, NEVER `position: absolute` symbols over inputs), plus crawlable guide & FAQs below.
   - **If `landing-page`:** High-conversion narrative rhythm — crisp hero with unmistakable value proposition + primary CTA above the fold, visual/interactive proof, structured benefits/features, social proof or technical credibility, objection-handling FAQ, and focused closing CTA.
   - **If `website`:** Clear information architecture, intuitive navigation, scannable multi-section homepage, dedicated sub-pages with consistent visual grammar, and strong internal linking.
4. **Header & Footer Adaptation:**
   - Design a header appropriate to the brand (sticky or non-sticky is allowed, but max height `<= 80px` desktop / `<= 72px` mobile so it never blocks content).
   - Footer MUST cleanly link to `/about`, `/contact`, `/privacy`, `/terms`, key live pages/tools, and `"Built by Ayan"`.

## Step 2: Universal Non-Negotiable Quality Laws (Apply to EVERY Style)
Creative freedom applies to **aesthetics and layout** — NEVER to broken engineering:
- **Responsive Zero-Overflow:** Pixel-clean from `375px` mobile through `768px` tablet to `1440px+` desktop. Every flex/grid child uses `min-w-0` where needed.
- **Accessible Contrast & Tap Targets:** WCAG AA text contrast (`>= 4.5:1` normal text, `>= 3:1` large text/UI). Interactive buttons/links/inputs `>= 44px` touch target on mobile.
- **Clean Text Wrapping:** STRICTLY FORBIDDEN: `break-all` anywhere in CSS/HTML. Wrap `ayan.careers.123@gmail.com` in `whitespace-nowrap`.
- **Zero Dead Clutter:** Zero `"Coming soon"` placeholder links, zero grey `"Ad space reserved"` boxes, zero broken images.
