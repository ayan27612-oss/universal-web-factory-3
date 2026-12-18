# PDF Inspector & Page Counter — spec

## Keywords (researched)
Primary: "pdf inspector", "pdf page counter", "how many pages in pdf". Localized: "inspector de pdf", "pdf-inspektor", "inspecteur pdf", "inspetor de pdf". Secondary: pdf file analyzer online, check pdf version, pdf page size checker, pdf metadata viewer.

## Requirements
- Single PDF in; instant local analysis on selection (pdf-lib + header parse, local pdfjs worker not needed for counts): file size, page count, PDF version from header, metadata fields, unique page sizes grouped with counts (A4/Letter detection + mm dimensions, pure helper in pdfEngine, unit-tested).
- Results in a definition-list card with mono tabular numbers; invalid/encrypted files surface a clear error; nothing uploaded.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
