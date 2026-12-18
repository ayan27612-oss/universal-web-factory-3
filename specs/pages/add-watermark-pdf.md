# Add Watermark to PDF — spec

## Keywords (researched)
Primary: "add watermark to pdf", "watermark pdf online", "pdf watermark maker". Localized: "marca de agua pdf", "wasserzeichen pdf hinzufügen", "filigrane pdf", "marca d'água pdf". Secondary: text watermark pdf, image watermark logo pdf, draft confidential stamp pdf.

## Requirements
- Single PDF in; first page rendered locally via pdfjs-dist with a live CSS approximation of the watermark (angle, opacity, size, placement).
- Text mode (custom text, font size 12–120pt, angle −90°…90°, opacity 5–100%) and Image mode (PNG/JPG logo, width as % of page width), each with Center or Tile placement.
- Export with pdf-lib: text in Helvetica-Bold with rotation about each tile/center point (pure tile-grid + rotation helpers in pdfEngine, unit-tested); image watermark drawn with opacity and rotation; all pages stamped; instant local download.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
