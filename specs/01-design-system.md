# Ayan — Freelance Developer — Bespoke Design System (v2, complete rewrite)

Revision note: v1 (warm ivory + ink hero panel + vermilion + Space Grotesk/Manrope + photo workcard) was rejected by Ayan as not liked. This v2 scraps that direction entirely — different canvas, accent, type pairing, hero concept, section grammar and copy voice. Routes, estimator logic, legal suite content and SEO structure are retained; everything visual is new.

Research basis: specs/01-niche-research.md (updated strategy: developer-native proof over agency polish).

## 1. Niche & audience analysis (v2)
Ayan is a developer starting freelancing. His buyers split in two: small-business owners who need a trustworthy site, and founders/creators who hire people who visibly *think like builders*. v1 spoke only to the first with print-shop warmth. v2 speaks to both by showing the craft itself: a code-window hero, mono labels, a specification table for services, terminal-style process steps. Emotional signal: **competence you can inspect** — dark, precise, a little bit nerdy, zero salesy fluff. Benchmarks it deliberately differs from: light Framer templates (v1's neighbourhood), agency hero-with-stock-photo pages, and marketplace gig cards.

## 2. Colour system (exact, v2)
- Canvas (page, full-bleed dark): `#0B0F14`
- Surface: `#131A21` · deeper panel: `#05080B`
- Primary text: `#EEF2F0` · muted text: `#A9B4B8` (≥7:1 on canvas)
- Accent (lime): `#C8F04A`, hover `#D9FF70`; lime is used with near-black text (`#0B0F14`) on pills/buttons, and as bold/mono accent text on dark (lime on `#0B0F14` ≈ 11:1)
- Availability green dot: `#4ADE80`
- Hairline border: `#26303B`
- Syntax colours in the code window only: string `#F0A35E`, keyword `#7DD3FC`, muted `#7C8A94` (decorative, large/mono)
- No gradients as decoration (except the hero's faint engineering grid lines in solid rgba white), no purple/indigo, no ivory/vermilion anywhere — v1 palette fully removed.

## 3. Typography (`@fontsource`, local, CSP-clean)
- Display: **Sora 600/700/800** — geometric, technical, confident headlines; tight tracking.
- Body/UI: **Inter 400/500/600/700** — neutral legibility for forms, FAQ and legal copy on dark.
- Code/labels/prices: **JetBrains Mono 500/700**, `tabular-nums` for estimator figures, table prices, step numbers.
- Scale: H1 clamp(2.6rem, 7vw, 4.8rem)/1.0; H2 clamp(1.9rem, 4.5vw, 3rem); section eyebrows are mono `// label` lines.

## 4. Surface, depth, motion (v2)
- Radius: windows/panels 16–20px, pills full. Depth = 1px borders + one lime hard offset shadow on the founder card only (kept from v1 as a signature, recoloured lime).
- Hero texture: faint 44px engineering grid (CSS linear-gradients, solid rgba) — graph-paper/build-table feel.
- Motion: 160ms ease hovers (row background lift, button colour swap); `prefers-reduced-motion` honoured. No parallax, no marquees, no scroll effects.

## 5. Layout architecture (v2 landing-page)
Full-bleed dark canvas, content max-w-6xl, hairline section rules instead of inset panels:
1. Header ≤72px sticky dark: `>_` mark + "Ayan — Freelance Developer", mono-ish nav (Services / Work / Pricing / FAQ), lime `Start a project` pill with black text.
2. Hero (full-bleed, grid texture, bottom hairline): mono eyebrow `// freelance web developer — available`, giant Sora H1 ("I build websites that work as hard as you do." with lime accent word), short direct sub, lime + outline CTAs, mono microline (from ₹9,999 · 5–7 days · <24h reply). Right: **code-window proof card** (`ayan.build(...)` in JetBrains Mono with syntax colours, window chrome dots, founder avatar + name/role in its footer bar) — the craft is the visual.
3. Stat strip: border-top mono row (16 tools shipped · ₹9,999+ starting · <24h replies · 1 person, direct).
4. Services as a **specification table**: full-width rows (index · title + deliverables · mono price/time · arrow), hairline separated, hover lift — no cards.
5. Studio work as numbered rows 01–03 with mono tags; honest live examples, no fake clients.
6. Process as four `step-01 … step-04` terminal columns with day ranges.
7. Pricing: estimator restyled for dark (lime result figures on near-black panel, black-on-lime email CTA; logic unchanged, still mailto-only, ErrorBoundary-wrapped).
8. Why-starting-out: two-column hairline row list instead of cards.
9. FAQ: full-width border-top rows, native `<details>`, large Sora questions.
10. Closing CTA: no panel — giant Sora line, lime email button, copy-email outline button, underlined direct email.
11. Footer: dark surface, Explore + Trust & legal columns, "Built by Ayan" + nowrap email.

Legal/trust pages keep their content, restyled to the v2 dark tokens (light text on `#0B0F14`, lime accents, founder card with lime hard shadow).

## 6. Responsive & accessible laws
375/768/1440 zero horizontal overflow (`min-w-0` on grid/flex children); WCAG AA on dark (primary `#EEF2F0`, muted `#A9B4B8`, lime-on-black for accents, black-on-lime for buttons); all interactive ≥44px; single H1; native `<details>` FAQ; alt text on founder photo; focus-visible outlines in lime.

## 7. SEO / schema (unchanged structure)
Unique title/description/canonical/OG/Twitter per page; JSON-LD Organization + Person (Ayan, `/images/founder-ayan.webp`) everywhere; homepage adds WebSite, ProfessionalService, FAQPage matching the visible FAQ.
