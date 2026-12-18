# Organize & Delete PDF Pages — spec

## Keywords (researched)
Primary: "organize pdf pages", "rearrange pdf pages", "delete pdf pages". Localized: "organizar páginas pdf", "pdf-seiten umordnen", "organiser les pages pdf", "organizar páginas do pdf". Secondary: reorder pdf pages online free, remove pages from pdf, pdf page organizer no upload.

## Requirements
- Single PDF in; live page thumbnails rendered locally via pdfjs-dist canvas (local worker, no CDN).
- Drag-and-drop reordering of thumbnail cards (HTML5 drag) plus left/right arrow buttons for touch/keyboard; duplicate a page; delete a page; original page numbers shown in mono.
- Save builds a brand-new PDF with pdf-lib copying pages in the arranged order (duplicates included); at least one page must remain; instant local download with `URL.revokeObjectURL` handling.
- Localized slug per language from the tools registry; homepage directory card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
