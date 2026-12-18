# Grayscale / Black & White PDF Converter — spec

## Keywords (researched)
Primary: "grayscale pdf", "convert pdf to black and white", "pdf to grayscale online". Localized: "pdf en escala de grises", "pdf in graustufen umwandeln", "convertir pdf en niveaux de gris", "converter pdf para cinza". Secondary: save ink printing pdf, bw pdf converter free, contrast adjust pdf print.

## Requirements
- Single PDF in; pages rendered locally with pdfjs-dist, pixels transformed to grayscale (luma) or true black & white (threshold), with contrast slider −60…+60 (pure transform in pdfEngine, unit-tested).
- Live before/after preview of the first page (original vs processed canvas) updating with mode/contrast.
- Export rebuilds the PDF from processed pages ( JPEG embed via pdf-lib) at print-friendly resolution; before/after byte sizes with % saved shown.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
