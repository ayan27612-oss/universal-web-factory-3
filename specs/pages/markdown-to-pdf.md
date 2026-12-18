# Markdown & Text to PDF — spec

## Keywords (researched)
Primary: "markdown to pdf", "text to pdf converter", "md to pdf online". Localized: "markdown a pdf", "markdown in pdf umwandeln", "markdown en pdf", "markdown para pdf". Secondary: txt to pdf, notes to pdf, write markdown online free.

## Requirements
- Editor textarea with **live preview** (safe node-based rendering; no innerHTML): #, ##, ### headings, **bold**, *italic*, `code`, fenced code blocks, lists, quotes, paragraphs. Plain-text mode toggle renders lines as paragraphs.
- Import .md/.txt from device; PDF generated locally with pdf-lib standard fonts and word-wrap layout, multi-page with automatic page breaks; inline bold/italic/code styles carried into the PDF.
- Unicode outside WinAnsi is sanitized to safe equivalents so generation never fails mid-document.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale page.
