# Sky Hunter 3D — Bespoke Design System (Dawn Marsh)

Research basis: specs/01-niche-research.md. Category: free browser 3D bird-hunting game (Three.js) for casual/nostalgia players on phones and Chromebooks. Deliberately NOT a dark neon FPS, NOT a camouflage/milsim look, and NOT the previous project's warm-paper freelancer identity — this is a **sunrise over a marsh**, seen from a hunter's hide: cream dawn sky paper around a deep-pine framed 3D stage, one blaze-orange accent like a clay target / shotgun bead.

## 1. Niche & audience analysis
Players arrive wanting play in under five seconds, not a landing page. Benchmarks (Duck Hunt clones, itch.io web games, Three.js demos) are either ad-cluttered shells or pretty scenes with no game loop. Emotional signal: **dawn stillness + instant action** — the page around the game is calm cream/pine editorial; the stage itself is a living sunrise (gradient sky dome, drifting clouds, glowing sun, reeds, pond, bobbing birds) with a start panel floating over ambient birds. No gore, no camo patterns, no fake download buttons. Feeling: a friendly shooting-gallery at first light.

## 2. Bespoke colour system (exact)
- Page canvas (dawn paper): `#FFF4DE`
- Sheet surface: `#FFFBF0`
- Deep pine (stage frame, footer bands, primary ink): `#12201B`
- Primary ink on cream: `#12201B`; body ink: `#2E3B33`
- Muted ink: `#55665E` (≥5.5:1 on canvas for body copy)
- Blaze accent (Play button bg / clay orange): bg `#B93E08` with white text (AA), decorative blaze `#E0520D`, hover deep `#8F2F05`
- Marsh teal (success, hits, links-alt): `#0F766E`, deep text variant `#0B5B55`
- Golden hour amber (rare bird, score popups): `#B45309` text on cream
- Hairline border: `#EAD9B8`
- On-deep cream text: `#FFF4DE`; muted-on-deep: `#BFD3C5`
- In-scene sky (Three.js shader dome, not CSS): zenith `#8FD0E8` → horizon `#FFD9A3` → low glow `#F7B267`; marsh grass `#6F9E52`, pond `#4EA3B8`, sun `#FFB84D`.
- No purple/indigo gradients anywhere. No gradients in CSS UI at all (the only gradient lives inside the WebGL sky dome).

## 3. Typography (`@fontsource`, local, CSP-clean)
- Display: **Sora 600/700/800** — rounded-geometric, gamey but grown-up; H1/H2 tight tracking, left-aligned.
- Body/UI: **Outfit 400/500/600/700** — friendly geometric sans, large x-height for HUD labels on small phones.
- Numbers/HUD: **JetBrains Mono 500/700** with `tabular-nums` for score, timer, shells, accuracy (no digit jitter while counting).
- Scale: H1 clamp(2.3rem, 6vw, 3.9rem)/1.04; H2 clamp(1.7rem,4vw,2.4rem); HUD score clamp(1.1rem,3vw,1.5rem) mono; body 1.02–1.125rem/1.65.

## 4. Surface, depth, motion
- Radius: stage frame 24px (the "hide window"), cards 18–24px, buttons full pill.
- Depth: 1px hairlines + deep-pine stage frame with an offset hard shadow `10px 10px 0 #12201B` on the game frame only — printed-field-guide feel, zero glassmorphism blur over gameplay (HUD chips use solid deep-pine at 82% opacity instead).
- Motion: feather bursts and tumbling falls in-scene; DOM score popups rise/fade 900ms; button hovers 150ms; `prefers-reduced-motion` disables popup animation. Camera is fixed (aiming is pointer-driven, so no camera sickness and raycasts stay exact). Zoom toggle animates FOV 70→38.

## 5. Layout architecture (tool-website, zero-click start)
1. Header ≤72px, sticky, dawn-paper/95, hairline bottom: blaze target mark + "Sky Hunter 3D", nav (Play · How to play · Birds & scores · FAQ) + "Play free" pill (≥44px).
2. Compact title block (max-w-6xl): eyebrow "Free browser game · Three.js 3D", H1 "Bird hunting at first light.", one-line subtitle + three mono trust chips (No download · No sign-up · Works on touch).
3. **Game stage immediately in view:** deep-pine frame, aspect 4/3 mobile → 16/10 → 16/9 desktop. Live Three.js marsh behind a start panel (3 difficulty presets, best score, Play). HUD overlays: score/streak left, timer centre, accuracy right; shells bottom-left, escaped bottom-right. Custom crosshair follows pointer (desktop), tap-to-shoot (touch).
4. Control bar directly under stage (always visible): difficulty segmented group, Reload, Zoom, Sound, Pause, Restart — all ≥44px, flex groups, zero overlapping symbols.
5. End-of-round panel swaps the start panel in-place (score, accuracy, best streak, escaped, saved best, Hunt again).
6. Guide sections below (≥600 words static): How to play (3 steps), Birds & scores table (4 species cards), Controls table, Field tips (lead, streaks, reload early, golden bird), FAQ `<details>` ×6, closing founder band, footer.

## 6. Header & footer
Header as above (brand text is exactly manifest `projectName` "Sky Hunter 3D"). Footer: deep-pine band, brand + one-line pitch + nowrap email + "Built by Ayan", columns Play/Guide/Birds/FAQ and Trust & legal (/about /contact /privacy /terms).

## 7. Responsive & accessible laws
375/768/1440 zero horizontal overflow (`min-w-0` on flex/grid children, `overflow-x: hidden` guard); stage is fluid-width with aspect-ratio, canvas resizes via ResizeObserver; WCAG AA (cream on pine, white on blaze-deep `#B93E08`, pine on dawn paper); all controls ≥44px with visible focus outlines; keyboard play (R reload, P pause) plus real buttons for everything; reduced-motion honoured; WebGL failure falls back to a calm notice panel (never a console error) with the static guide still readable.

## 8. SEO / schema
Unique title/description/canonical/OG/Twitter per page (BaseLayout). JSON-LD graph everywhere: Organization + Person (Ayan, Founder & Developer, `/images/founder-ayan.webp`). Homepage adds `WebApplication` (GameApplication category, offers 0, WebGL requirement), `WebSite`, and `FAQPage` matching the visible FAQs exactly.
