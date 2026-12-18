# Crop PDF Pages — spec

## Keywords (researched)
Primary: "crop pdf pages", "trim pdf margins", "crop pdf online free". Localized: "recortar páginas pdf", "pdf-seiten zuschneiden", "recadrer les pages pdf", "cortar páginas do pdf". Secondary: remove pdf borders, crop scanned pdf, pdf margin trimmer no upload.

## Requirements
- Single PDF in; large live preview of the selected page rendered via pdfjs-dist with a visual crop box overlay (draggable edges) plus per-side margin sliders (0–40% each side, clamped so a valid area always remains).
- Prev/next page navigation; apply crop to the selected page only or to all pages.
- Export with pdf-lib: set CropBox + MediaBox to the computed rectangle per page (pure geometry in pdfEngine, unit-tested); instant local download.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
