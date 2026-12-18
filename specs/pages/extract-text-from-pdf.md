# Extract Text from PDF — spec

## Keywords (researched)
Primary: "extract text from pdf", "pdf to text", "copy text from pdf". Localized: "extraer texto de un pdf", "text aus pdf extrahieren", "extraire le texte d'un pdf", "extrair texto do pdf". Secondary: pdf text extractor online free, pdf to txt converter, ocr-free text copy (embedded-text PDFs).

## Requirements
- Single PDF, processed locally with pdfjs-dist text layer (`getTextContent`, line breaks from hasEOL); scanned-image PDFs without a text layer correctly report no text found.
- Per-page results: page number, character count, visible text, Copy button (clipboard), Download `.txt` per page; plus Download all as one combined `.txt` with page separators.
- Clear states: working / no file / invalid PDF / no text detected. `URL.revokeObjectURL` after downloads.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale page.
