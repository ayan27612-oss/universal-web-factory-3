# Add Page Numbers to PDF — spec

## Keywords (researched)
Primary: "add page numbers to pdf", "number pdf pages", "page numbers in pdf". Localized: "números de página pdf", "seitenzahlen pdf hinzufügen", "numéros de page pdf", "números de página no pdf". Secondary: pdf pagination online free, "page 1 of n" footer, start page number pdf.

## Requirements
- Single PDF in; first page rendered locally with a live preview of the number at the chosen position.
- Position: top/bottom × left/center/right (6 options); format: plain number, `1 / N`, or localized "Page 1 of N"; start number (clamped ≥1); font size 8–24pt; margin from edge 12–72pt; optional skip-first-page.
- Export with pdf-lib Helvetica text computed by pure helpers in pdfEngine (format + position geometry, unit-tested); instant local download.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
