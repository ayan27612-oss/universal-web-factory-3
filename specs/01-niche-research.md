# Bulk Format Converter — Niche Research & Strategy

## 1. Project Classification
- **Project Type:** `tool-website` — browser-based multi-file format converter
- **Core Utility:** Convert multiple files between formats locally in-browser (zero server upload)
- **Primary Value Prop:** "Drag 50 files, pick output format, get a ZIP — all client-side, privacy-first, instant."

---

## 2. Target Audience & Jobs-to-Be-Done

| Segment | Primary JTBD | Pain Points with Existing Tools |
|---------|--------------|---------------------------------|
| **Developers / DevOps** | Batch convert config/assets (JSON↔YAML, SVG→PNG, Markdown→HTML) | CLI tools need install; online converters upload sensitive code |
| **Designers / Creatives** | Batch export assets (SVG→PNG/WebP, HEIC→JPG, RAW→JPG) | Cloud converters slow, file limits, privacy concerns with client work |
| **Office Workers / Students** | Document batch convert (DOCX→PDF, XLSX→CSV, PPTX→PDF) | Adobe/Online tools require accounts, size limits, ads |
| **Data Analysts** | Data format shuffle (CSV↔JSON↔XML↔Parquet) | Python/pandas scripts overkill for quick tasks; SaaS uploads PII |

**Emotional Trust Signal:** **"Your files never leave your browser."** — Crisp, utilitarian, developer-grade clarity. No marketing fluff. Dark-mode-first precision aesthetic (like Vercel, Linear, GitHub dark).

---

## 3. Competitor Landscape & Gaps

| Competitor | Strengths | Critical Gaps We Exploit |
|------------|-----------|--------------------------|
| **CloudConvert / Zamzar / Convertio** | Huge format matrix, API | **Upload required**, rate limits, paid tiers, privacy risk, slow for batches |
| **FFmpeg.wasm / HandBrake (web)** | Powerful video/audio | Single-file, complex UI, heavy WASM load, no batch ZIP |
| **Online-Convert.com** | Many formats | Ads, upload, file limits, tracking, no local-first |
| **Developer CLI tools (pandoc, imagemagick, ffmpeg)** | Unlimited, scriptable | Install friction, not shareable with non-technical teammates |
| **Local-first tools (Squoosh, Photopea, csvjson.com)** | Privacy, fast | **Single-file only**, narrow format scope |

**Our Wedge:** **Multi-file + Multi-format + Local-first + ZIP download** in one clean interface. No install, no upload, no account, no limits.

---

## 4. SEO Keyword Strategy

| Type | Keywords (Target 1 Primary + 7 Secondary) |
|------|--------------------------------------------|
| **Primary** | `bulk file converter online free` |
| **Secondary** | `batch format converter browser`, `convert multiple files at once no upload`, `local file converter privacy`, `drag drop batch convert zip download`, `free bulk image converter webp png jpg`, `csv json xml batch converter offline`, `document batch convert docx pdf xlsx` |

**Content Strategy:** The tool page itself targets the primary keyword. Below-the-fold guide (~400 words) + FAQ (8 Qs) targets all secondaries + long-tail. Each format pair gets semantic mentions.

---

## 5. Conversion / Utility Strategy (Tool Website)

**Above-the-Fold (Zero-Click Start):**
1. Compact H1 + 1-line subtitle
2. **Drop zone** (drag & drop or click) — accepts multiple files
3. **Output format selector** (grouped by category: Images, Documents, Data, Code, Audio/Video)
4. **Convert button** → shows progress → **Download ZIP** (auto-named `converted-<timestamp>.zip`)

**Presets (One-Click Common Workflows):**
- 📷 **Images → WebP** (max compression)
- 📄 **Office → PDF** (print-ready)
- 💾 **Data → JSON** (clean, indented)
- 🎨 **SVG → PNG** (2×, transparent)
- 📱 **HEIC → JPG** (iPhone photos)

**Below-the-Fold (Crawlable Value):**
- **How it works** (3-step visual)
- **Supported Formats Matrix** (table, sortable)
- **Privacy & Security** (local-first architecture diagram text)
- **Developer Guide** (CLI alternatives, WASM tech notes)
- **FAQ** (8 questions, `FAQPage` JSON-LD)

---

## 6. Supported Format Matrix (MVP Scope)

| Category | Input Formats | Output Formats |
|----------|---------------|----------------|
| **Images** | JPG, PNG, WebP, AVIF, SVG, HEIC, BMP, TIFF, GIF | JPG, PNG, WebP, AVIF, SVG (vector→raster only) |
| **Documents** | PDF, DOCX, XLSX, PPTX, ODT, ODS, ODP, MD, HTML, TXT, RTF | PDF, DOCX, MD, HTML, TXT |
| **Data** | CSV, JSON, XML, YAML, TOML, XLSX, TSV | CSV, JSON, XML, YAML, TOML |
| **Code/Config** | JSON, YAML, TOML, XML, INI, ENV, PLIST | JSON, YAML, TOML, XML |
| **Audio** | MP3, WAV, OGG, FLAC, M4A, AAC | MP3, WAV, OGG |
| **Video** | MP4, WebM, MOV, AVI, MKV | MP4, WebM |

**Technical Note:** Image/video/audio use WebAssembly (FFmpeg.wasm, sharp-wasm, libheif-wasm). Documents use `docx-wasm`, `pdf-lib`, `mammoth`, `xlsx`. Data uses native JS + `papaparse`, `yaml`, `toml`. All WASM loaded on-demand (code-split).

---

## 7. Technical Architecture Decisions

- **Framework:** Astro `output: 'static'` + Preact islands (`client:load` for converter, `client:visible` for lazy format pickers)
- **State:** `src/lib/storage.ts` (IndexedDB → localStorage fallback) for: recent formats, file queue, settings
- **Workers:** Web Worker for any conversion >1000 ops or >50MB total (FFmpeg, batch PDF)
- **ZIP:** `fflate` (streaming, no memory spike)
- **CSP:** Strict — only `self` + `wasm:` + `blob:` for workers; no external CDN for fonts (use `@fontsource`)
- **ErrorBoundary:** Wraps entire converter island
- **URL.revokeObjectURL()** after every Blob download

---

## 8. Success Metrics (Post-Launch)

- **Utility:** ≥ 60% sessions complete ≥ 1 conversion
- **Performance:** LCP < 2.5s, TBT < 100ms, CLS < 0.1 on 3G
- **SEO:** Index all format-pair pages within 2 weeks; rank top 20 for primary keyword in 90 days
- **Trust:** Zero privacy complaints; "local-first" mentioned in ≥ 10% feedback