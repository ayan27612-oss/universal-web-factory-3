# Ayan — Freelance Developer — Bespoke Design System

Research basis: specs/01-niche-research.md. Category: solo-freelancer portfolio landing page for founders & small businesses. This is deliberately NOT an agency template, NOT a purple-gradient SaaS hero, and NOT the previous project's warm-paper/rust PDF-editor identity.

## 1. Niche & audience analysis
A nervous small-business owner lands here for ~30 seconds deciding "can I trust this person with my first website?" Benchmarks (Framer templates, Upwork gigs, Contra portfolios) either look generic or hide price/next-step. Emotional signal we design for: **a builder's workbench** — ink-black hero panel where the founder's photo sits like a workcard, warm ivory sheet below, one vermilion accent used like a highlighter pen. Honest, tactile, human. No stock-office photography, no fake testimonial stars.

## 2. Bespoke colour system (exact)
- Canvas (page): `#FAF6EE` warm ivory
- Sheet surface: `#FFFFFF`
- Primary ink: `#171512`
- Muted ink: `#5E574D` (≥6:1 on canvas for body copy)
- Accent (highlighter vermilion): `#C2410C`, hover/deep `#9A3412` — white text on `#9A3412` passes AA; accent text on ivory used only bold/large or deep variant
- Availability green: `#12795B`
- Deep hero panel: `#171512` with ivory text `#FAF6EE`, muted-on-dark `#C9BFA9`
- Hairline border: `#E7DCC6`
- No gradients as decoration. No purple/indigo anywhere.

## 3. Typography (`@fontsource`, local, CSP-clean)
- Display: **Space Grotesk 500/700** — engineered, confident, builder-like headlines; tight tracking, left-aligned, never centred hero mush.
- Body/UI: **Manrope 400/500/600/700/800** — warm grotesque, highly legible for non-technical clients.
- Labels/numbers/prices: **JetBrains Mono 500/700** with `tabular-nums` for estimator prices, timelines, starting-at figures.
- Scale: H1 clamp(2.4rem, 6vw, 4.25rem)/1.02; H2 clamp(1.75rem,4vw,2.6rem); body 1.05–1.125rem/1.65.

## 4. Surface, depth, motion
- Radius: cards 18px, panels 24px, buttons full pill. 1px hairlines, almost no shadow except the founder workcard (offset hard shadow `8px 8px 0 #C2410C` — a printed-card/print-shop feel, zero blur-glass).
- Texture: faint ruled-line / dot rhythm in hero panel via CSS gradients (solid colours only).
- Motion: 160ms ease hovers (translate on cards), focus-visible 3px accent outline. `prefers-reduced-motion` honoured. No scroll-jacking, no parallax.

## 5. Layout architecture (landing-page)
High-conversion narrative rhythm, single column flow with max-w-6xl (72rem):
1. Header ≤72px mobile / ≤72px desktop, sticky, ivory/95 blur, hairline bottom: brand mark + "Ayan — Freelance Developer", nav (Services · Work · Pricing · FAQ) + `Start a project` pill (≥44px).
2. Hero (deep ink panel, rounded-3xl inset on ivory): left = availability pill, H1 "Websites that turn visitors into customers.", sub with niche (founders, cafés, coaches, startups), price/timeline anchor in mono, dual CTA (Start a project → /contact, See pricing ↓ #pricing). Right = founder photo workcard with hard vermilion shadow, name/role, "Replies within 24 hours".
3. Proof strip: three mono statscards (live studio builds, 16 working web tools shipped, from-price) — honest, verifiable.
4. Services: 3 cards (Landing pages / Business websites / Web apps & tools) each with deliverables list + starting price + timeline.
5. Selected studio work: 3 build cards presented as "what I can build for you — live examples", each linking to live demo concepts; explicitly no fake clients.
6. Process: 4 numbered steps (Say hello → Design → Build → Launch & care) with day ranges.
7. Pricing + interactive estimator (Preact island, ErrorBoundary): project-type presets, add-on toggles, live range + timeline, builds a prefilled `mailto:` enquiry. Zero outbound, zero stored data.
8. Why hire me starting out: 4 honest advantages vs agency.
9. FAQ: `<details>` x6 handling price, timeline, revisions, hosting/domain, payment, "you're new — why trust you?".
10. Founder band: photo + short story → /about.
11. Closing CTA (deep ink panel): one line + email CTA + copy-email button.
12. Footer: brand, Services links (#), trust links (/about /contact /privacy /terms), "Built by Ayan" + nowrap email, © 2026.

## 6. Responsive & accessible laws
375/768/1440 zero horizontal overflow (`min-w-0` on flex/grid children, `overflow-x: hidden` guard on body); WCAG AA contrast (body ink/muted on ivory, ivory on ink/vermilion-deep); all interactive ≥44px; single H1 per page; logical heading order; alt text on founder photo; FAQ using native `<details>` (keyboard-free, JS-free).

## 7. SEO / schema
Unique title/description/canonical/OG/Twitter per page (BaseLayout). JSON-LD graph on every page: Organization + Person (Ayan, Founder & Developer, `/images/founder-ayan.webp`). Homepage adds WebSite, ProfessionalService (Service), and FAQPage matching the visible FAQ exactly.
