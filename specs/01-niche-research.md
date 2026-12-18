# PixelTrim — Niche Research

## Project classification
- **Type:** tool-website (single-purpose browser utility, local-first)
- **Primary task:** compress and convert PNG / JPG / WebP with an honest, live before/after file-size comparison before downloading.
- **Audience:** bloggers, e-commerce sellers, developers, students, designers and support/marketing staff who need a smaller image *now* — for a website upload limit, an email attachment, a marketplace listing or a form that rejects "file too large".

## Target SEO keywords
- **Primary:** `compress image online` (qualified everywhere on-page as local / no-upload, which is the differentiator)
- **Secondary:** `image compressor`, `convert png to webp`, `convert jpg to webp`, `compress png`, `compress jpg`, `reduce image file size`, `image size reducer online`, `webp compressor`

## Competitor benchmarks — strengths & gaps
| Benchmark | Does well | Gap PixelTrim exploits |
|---|---|---|
| TinyPNG | One obvious drop zone, trusted panda brand, strong squeeze results | Uploads files to a server; batch/paywall pressure; opaque about where images go — poor fit for private/client screenshots |
| Squoosh (Google) | Excellent technical side-by-side, codecs, local WASM | Developer-grade controls overwhelm non-technical users; no plain-English file-size story |
| iLoveIMG / iLovePDF suite | Huge traffic, many tools, familiar | Ad-heavy, upload-based, exit-intent clutter, slow task-to-download path |
| CloudConvert | Broad format conversion, API | Server conversion, account/credits friction for a one-off shrink |
| Generic "compressor" clones | Keyword pages | Thin pages, fake progress bars, size shown only *after* signup/download |

**Gap / wedge:** A Squoosh-grade honest comparison with a TinyPNG-simple first screen — but **100% local-first** (files never leave the device), no account, no upload wait, and the before/after size + % saved shown live as you move the quality slider. Privacy is the headline, not a footnote.

## Conversion / utility strategy
1. **Zero-click start:** the tool is the hero. H1 + one-line promise, then the drop zone / sample button immediately — no marketing hero to scroll past.
2. **Proof before effort:** a generated sample photo lets a first-time visitor see compression with zero file-hunting.
3. **Honest numbers:** original size, new size, dimensions and % saved update live; the bar visualises the shrinkage so the value is felt, not claimed.
4. **Presets remove decisions:** Balanced Web / Small Email / Thumbnail / Lossless Original map to real jobs ("put it on my site", "size limit on this form").
5. **Trust suite + crawlable guide:** PNG vs JPG vs WebP table, quality guidance and FAQs below the tool capture secondary keywords and answer the "will it look worse?" objection.
6. **Return visits:** saved settings (localStorage) mean repeat users land on their last format/quality — utility that feels like an app, still static.

## Risks & mitigations
- Browser format support: WebP encode via canvas is broadly supported in modern browsers; if a browser cannot encode the chosen format, show a clear in-tool error and fall back guidance to JPG/PNG.
- Transparency: JPG has no alpha — flatten onto white and say so in-tool when converting a transparent PNG to JPG.
- Large images: clamp quality 10–100, cap output dimensions by preset, validate type/size in the engine, revoke object URLs.
