# We Love PDF — Bespoke Design System

Research basis: specs/01-niche-research.md (Smallpdf, iLovePDF, BentoPDF, Stirling-PDF, Sejda).

## 1. Niche & audience
Paperwork, done calmly. Users arrive with a deadline file (assignment, contract, invoice) and one job. Emotional signal: a tidy editor's desk — warm paper, black ink, a rubber-stamp accent — deliberately unlike the red/blue tech-PDF cliché (Smallpdf/iLovePDF red, Stirling dark terminal). Distinctive, clutter-free, zero AI slop: hairlines, tabular numbers, one accent used sparingly like a stamp.

## 2. Colour system (exact)
- Canvas paper: `#F6F1E7`
- Sheet surface: `#FFFDF8`
- Primary ink: `#211A13` · soft ink: `#5C5347`
- Stamp accent: `#9A3412`, hover `#7C2D12`
- Savings teal (compress results only): `#115E59`
- Hairline border: `#E3D9C4`
- Contrast: ink on paper 13.9:1; accent on sheet passes AA for large/bold UI text; body copy always ink/soft-ink on paper/sheet.

## 3. Typography (`@fontsource`, local, CSP-clean)
- Display: **Fraunces 600/700** — editorial serif that reads "paper & print", not "SaaS".
- Body/UI: **Inter 400/500/600/700** — neutral legibility for forms and six languages (browser fallback chain covers Devanagari).
- Numbers: **JetBrains Mono 500/700** with tabular-nums for page counts, byte sizes, DPI.

## 4. Surface, depth, motion
- Radius: cards 16–20px, buttons full-pill or 12px; hairline 1px borders, almost no shadow (one soft lift on the workspace card).
- Subtle dot-grid paper texture via radial-gradient in CSS only (no images to break).
- Motion: 150ms ease hover lifts; `prefers-reduced-motion` honored. No gradients-as-decoration, no glassmorphism.

## 5. Layout architecture (tool-website)
- Header ≤64px: folded-page brand mark + We Love PDF wordmark, tool nav (desktop), Language Switcher (same-page switch, ≥44px).
- Above the fold: compact H1 + one-line promise → immediate drag-and-drop workspace (the tool IS the hero on tool pages; merge workspace on home).
- File rows: name (truncated, min-w-0), mono size/page-count, reorder/remove ≥44px buttons. Presets row of pills, never symbol-over-input groups (flex groups only).
- Below: "How it works" 3 steps, translated guide (≥2 paragraphs), FAQ `<details>`, related-tool cards, privacy strip.
- Footer: tools column, trust column (/about /contact /privacy /terms localized), "Built by Ayan" + nowrap email.

## 6. Responsive & accessible
375/768/1440 zero overflow; all controls ≥44px; focus-visible outlines in accent; dropzone is a real `<label>`+input (keyboard path); status region aria-live; error text never colour-alone.

## 7. i18n architecture
Single registry (`src/data/tools-registry.ts`) owns per-language slugs; `src/data/i18n.ts` owns all strings. New tools added once ship to en/hi/es/de/fr/pt URLs automatically via dynamic `[lang]/[slug]` routes. Hreflang + x-default emitted by BaseLayout from the same registry.
