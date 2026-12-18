# Images to PDF — spec

## Keywords (researched)
Primary: "images to pdf", "jpg to pdf", "png to pdf". Localized: "imágenes a pdf", "bilder in pdf umwandeln", "images en pdf", "imagens para pdf". Secondary: convert webp to pdf, photo to pdf online free, multiple images one pdf, no upload / without sign up.

## Requirements
- Accept JPG, PNG, WebP (multiple, drag-drop + browse), local-first via pdf-lib (WebP transcoded on a local canvas first, since pdf-lib cannot embed WebP directly).
- Page size per document: A4 / Letter / Fit-to-image, auto landscape when the image is wider than tall; margins None/Small/Medium, image fitted & centered preserving aspect ratio.
- Drag-to-reorder rows (HTML5 drag) plus up/down buttons for touch/keyboard; thumbnails, remove/clear, page count.
- Instant local download (`URL.revokeObjectURL` after), preferences (size/margin) persisted in localStorage.
- Localized slug per language from the tools registry; homepage directory card; WebApplication + FAQPage JSON-LD; ≥350 words of translated guide/FAQ on every locale URL.
