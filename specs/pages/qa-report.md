# We Love PDF — QA Report (Final)

Date: 2026-12-18 · Project type: tool-website · Languages: en, hi, es, de, fr, pt · Pages built: 54

## Automated gatekeeper (scripts/verify-gate.mjs, unmodified)
- `/` — 45/45 PASSED
- `/merge-pdf` — 45/45 PASSED
- `/split-pdf` — 45/45 PASSED
- `/compress-pdf` — 45/45 PASSED
- `/pdf-to-images` — 45/45 PASSED
- `/es/unir-pdf` — 42/42 PASSED
- `/hi/merge-pdf` — 42/42 PASSED
- `/de/pdf-zusammenfuegen` — 42/42 PASSED
- Word count check across all 54 routes: minimum 355 words (all ≥350). Tool pages 549–636 words.
- Viewports verified by gate: 375 / 768 / 1440 — zero overflow, header 65px, zero console errors, zero outbound requests (local-first), founder photo + email clean on /about mobile.

## Unit tests
`npm test` — 7/7 passed (page-range parsing, byte formatting, savings %, remaining pages, preset/DPI/quality clamping, filename sanitizing). `npx tsc --noEmit` clean.

## Real browser functional tests (Playwright, sample PDFs generated with pdf-lib)
- MERGE: uploaded 2-page + 3-page PDFs → merged download = 5 pages. PASS, zero console errors.
- SPLIT: ranges `1-2, 3` on 3-page PDF → ZIP with `b-pages-1-2.pdf`, `b-pages-3-3.pdf`. PASS.
- COMPRESS: balanced preset → new PDF downloaded, before/after readout shown. PASS.
- PDF TO IMAGES (Spanish page `/es/pdf-a-imagenes`): 3 PNG previews rendered locally, ZIP download with 3 PNGs. PASS.
- LANGUAGE SWITCHER: on `/merge-pdf`, selecting Deutsch navigates to `/de/pdf-zusammenfuegen` (same tool). PASS.

## Architecture checks
- pdf.js worker copied locally to `public/workers/pdf.worker.min.mjs`; `workerSrc` points at `/workers/…` (no CDN).
- CSP in `public/_headers` allows `worker-src 'self' blob:` and `img-src 'self' data: blob:`.
- All downloads call `URL.revokeObjectURL()`; every tool wrapped in `ErrorBoundary`; preferences persisted via `src/lib/storage.ts` (no file content stored).
- hreflang (6 locales) + x-default present on sampled localized pages; JSON-LD Organization + Person (Ayan) on every page, WebApplication + FAQPage on tool pages.

## Addendum — 3 tools added (72 pages total)
- New: Images to PDF, Extract Text from PDF, Markdown & Text to PDF across en/hi/es/de/fr/pt.
- Gatekeeper: /images-to-pdf 45/45, /extract-text-from-pdf 45/45, /markdown-to-pdf 45/45, /es/imagenes-a-pdf 42/42, /de/text-aus-pdf 42/42, /fr/markdown-en-pdf 42/42, /hi/markdown-to-pdf 42/42, /pt/imagens-para-pdf 42/42, / and /merge-pdf still 45/45.
- Note: initial de/fr desktop overflow (7 localized names in header nav) fixed by replacing header nav with a single Tools link to the homepage directory; footer still lists all 7 tools.
- Browser functional tests: JPG+PNG+WebP → 3-page PDF (A4) with reorder; text extraction returned "Alpha page 1" and .txt download; markdown preview + generated PDF verified. Unit tests 12/12.

## Addendum 2 — Organize / Rotate / Crop (90 pages total)
- New: Organize & Delete PDF Pages, Rotate PDF Pages, Crop PDF Pages across en/hi/es/de/fr/pt.
- Gatekeeper: /organize-pdf-pages 45/45, /rotate-pdf-pages 45/45, /crop-pdf-pages 45/45, localized samples (/es/organizar-paginas-pdf, /de/pdf-seiten-drehen, /fr/recadrer-pages-pdf, /hi/crop-pdf-pages, /pt/girar-paginas-pdf) 42/42 each; / still passes.
- Browser functional tests: organize reorder+duplicate+delete produced correct page sequence; rotate-all 90° + per-page 180° exported rotations [180,90,90]; crop top 20% exported mediabox 336x216 from 400x300 original. Unit tests 15/15.

## Addendum 3 — Sign / Watermark / Page Numbers (108 pages total)
- New: Sign PDF (draw/type/upload PNG, click-drag placement, this-page/all-pages), Add Watermark to PDF (text/image, opacity/angle/font size, center/tile), Add Page Numbers to PDF (6 positions, plain/`1 / N`/`Page 1 of N`, start number, font size, margin, skip-first).
- Gatekeeper: /sign-pdf, /add-watermark-pdf, /add-page-numbers-pdf 45/45 each; localized samples 42/42; / and /organize-pdf-pages still 45/45.
- Browser functional tests: typed cursive signature placed and exported (3-page PDF); drawn signature exported (2-page PDF); watermark tile export text-extracted as DRAFTXYZ tiles on every page; page numbers with start=5 extracted as "Page 5 of 3 / 6 of 3 / 7 of 3". Unit tests 21/21.

## Addendum 4 — Metadata / Grayscale / Inspector (126 pages total)
- New: Edit & Strip PDF Metadata (Title/Author/Subject/Creator/Keywords/Producer + dates, wipe-all), Grayscale / Black & White Converter (pdfjs render, luma/threshold + contrast, live before/after, size readout), PDF Inspector & Page Counter (size, pages, version, metadata, grouped page sizes).
- Gatekeeper: /pdf-metadata-editor, /grayscale-pdf, /pdf-inspector 45/45 each; localized samples 42/42; / and /sign-pdf still 45/45.
- Browser functional tests with a metadata-bearing mixed-size sample (A4 + Letter): inspector reported title/author/A4/Letter/version; metadata wipe+edit exported Title="Public Doc" with author/creator/keywords blank; B&W conversion exported 2 pages at original dimensions with before/after readout. Unit tests 25/25.
