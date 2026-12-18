# Sign PDF — spec

## Keywords (researched)
Primary: "sign pdf", "sign a pdf online", "add signature to pdf". Localized: "firmar pdf", "pdf signieren", "signer un pdf", "assinar pdf". Secondary: draw signature online, typed cursive signature, signature stamp pdf free no upload.

## Requirements
- Single PDF in; selected page rendered locally via pdfjs-dist as the placement surface, with prev/next navigation.
- Three signature sources: (1) draw with pointer on canvas, (2) type name rendered in a cursive system font on canvas, (3) upload transparent PNG. Clear/redraw supported.
- Click on the preview or drag the signature overlay to position it (percent-based, clamped); size slider; apply to this page only or all pages.
- Export with pdf-lib embedding the signature PNG at the computed position/size per target page; instant local download. Note in guide: a drawn/typed signature image is a visual signature, not a cryptographic digital signature.
- Localized slug per language; homepage card; WebApplication + FAQPage JSON-LD; translated guide + FAQ ≥350 words per locale.
