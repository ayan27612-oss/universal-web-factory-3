# PixelTrim — Bespoke Design System ("Darkroom Proof Sheet")

## 1. Niche & audience analysis
People arrive at an image compressor mid-task and mildly frustrated: an upload was rejected, a page is slow, an inbox said "file too large". Competitors answer with cold blue SaaS dashboards, heavy ad clutter, or developer codec panels. PixelTrim's emotional signal is the opposite: a calm **photo-lab proofing table** — warm paper, crop-mark precision, editorial type — where the user feels their image is being *handled carefully*, and where the numbers (KB before → KB after) are printed like proof annotations. Trust comes from craftsmanship and plain honesty: sizes in mono type, a visible "processed in your browser" note, and checkerboard transparency previews anyone who has edited an image recognises instantly.

Benchmarks respected: TinyPNG's one-drop simplicity, Squoosh's honest side-by-side. Deliberately rejected: generic purple/indigo gradients, stock dashboard cards, fake progress theatre.

## 2. Colour system (exact tokens)
| Token | Value | Role |
|---|---|---|
| paper (canvas) | `#F6F1E7` | warm proof-sheet background |
| sheet (surface) | `#FFFDF8` | tool card / page sections |
| ink | `#211A13` | primary text (contrast > 14:1 on paper) |
| ink-soft | `#5C5347` | secondary text (AA on paper/sheet) |
| accent (burnt orange) | `#9A3412` | primary buttons, active preset (white text AA) |
| accent-deep | `#7C2D12` | hover state |
| savings teal | `#115E59` | "saved" figures, success (AA) |
| border | `#E3D9C4` | hairlines, card edges |
| checker | `#EDE6D6` / `#FFFDF8` | transparency checkerboard in previews |

No gradients. Flat colour, hairline borders, one soft shadow under the tool sheet only.

## 3. Typography (local @fontsource, CSP-clean)
- **Display:** `Fraunces` (600/700) — editorial photo-magazine serif for the H1/H2s; signals print/proof craft, not SaaS.
- **Body/UI:** `Inter` (400/500/600/700) — neutral legibility for dense controls and guide copy.
- **Numbers:** `JetBrains Mono` (500/700) with `tabular-nums` for every file size, dimension and percentage — proof-annotation feel and zero jitter while sliding quality.
Packages: `@fontsource/fraunces`, `@fontsource/inter`, `@fontsource/jetbrains-mono`.

## 4. Surface, depth & motion
- Radius: 10px controls, 16px tool sheet, 999px pills for presets.
- Depth: 1px `#E3D9C4` borders everywhere; single soft shadow `0 18px 40px rgba(33,26,19,.08)` on the workspace.
- Crop-mark corner ticks on the preview panels (CSS pseudo-elements) — a bespoke photo-lab motif.
- Motion: 150ms ease transitions on hover/active; slider changes recompute instantly (debounced 120ms) — speed *is* the brand. Respects `prefers-reduced-motion` by disabling transitions.
- Spacing rhythm: 4px base, sections `py-14`, tool sheet `p-5 sm:p-8`.

## 5. Layout architecture (tool-website)
- Sticky header 64px: PixelTrim wordmark (Fraunces) + tag chip "local-first", nav (Tool, Guide, About, Contact), height never > 72px mobile.
- Hero = the tool: compact H1 + one-line promise, then the workspace sheet directly (zero-click start). Drop zone with dashed border; "Try a sample photo" secondary action.
- Workspace: left = controls (presets row, output format segmented control, quality flex input-group with `%` suffix box — never absolutely positioned symbols, max-width select), right/below = before/after preview pair with mono size labels and a savings bar. Stacks single-column at 375px.
- Below: format comparison table, "how PixelTrim works", quality guidance, FAQs — crawlable static HTML prose.
- Footer: brand, union links (tool, about, contact, privacy, terms), "Built by Ayan" + email.

## 6. Universal quality laws applied
375/768/1440 verified by Playwright gate; all interactive targets ≥ 44px; text AA; `min-w-0` on flex children; email in `whitespace-nowrap`; zero broken images (previews are blob URLs from the user's own file, sample is generated in-canvas); zero `break-all`.
