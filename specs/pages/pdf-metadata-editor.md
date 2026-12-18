# Edit & Strip PDF Metadata — spec

## Keywords (researched)
Primary: "edit pdf metadata", "remove pdf metadata", "strip pdf metadata". Localized: "editar metadatos pdf", "pdf-metadaten bearbeiten", "éditer les métadonnées pdf", "editar metadados do pdf". Secondary: change pdf author/title, pdf info editor online free, remove creator info privacy.

## Requirements
- Single PDF in; current Title, Author, Subject, Creator, Keywords (plus Producer and creation/modification dates read-only) loaded locally with pdf-lib and shown in labeled inputs.
- Edit any field and export a new PDF with metadata applied; "Wipe all" clears every field (empty fields exported as blank) for privacy before sharing.
- Dates displayed in mono, localized via Intl; trimmed/length-capped values via pure helpers in pdfEngine (unit-tested); instant local download, original untouched.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
