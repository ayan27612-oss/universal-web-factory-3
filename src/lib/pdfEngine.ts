// Pure logic for We Love PDF tools. No DOM, no pdf-lib here — unit-tested with node:test.

export function formatBytes(bytes: number): string {
  const n = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  if (n < 1024) return `${Math.round(n)} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = n / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[unit]}`;
}

export function savingsPercent(before: number, after: number): number {
  if (!Number.isFinite(before) || before <= 0 || !Number.isFinite(after)) return 0;
  const pct = ((before - after) / before) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
}

/**
 * Parse a page-range expression like "1-3, 5, 7-9" into 1-indexed page arrays.
 * Throws on empty input, non-numeric tokens, reversed ranges, or pages outside 1..total.
 */
export function parsePageRanges(input: string, totalPages: number): number[][] {
  const total = Math.floor(totalPages);
  if (!Number.isFinite(total) || total < 1) throw new Error('PDF has no pages.');
  const text = (input ?? '').trim();
  if (!text) throw new Error('Enter at least one page or range, e.g. 1-3, 5.');
  const ranges: number[][] = [];
  for (const rawPart of text.split(',')) {
    const part = rawPart.trim();
    if (!part) continue;
    const m = part.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!m) throw new Error(`“${part}” is not a valid page or range.`);
    const start = Number(m[1]);
    const end = m[2] !== undefined ? Number(m[2]) : start;
    if (!Number.isFinite(start) || !Number.isFinite(end)) throw new Error(`“${part}” is not a valid page or range.`);
    if (start < 1 || end < start || end > total) {
      throw new Error(`Range “${part}” is outside 1–${total}.`);
    }
    const pages: number[] = [];
    for (let p = start; p <= end; p++) pages.push(p);
    ranges.push(pages);
  }
  if (ranges.length === 0) throw new Error('Enter at least one page or range, e.g. 1-3, 5.');
  return ranges;
}

export function flattenRanges(ranges: number[][]): number[] {
  return ranges.flat();
}

/** Pages kept after removing the given 1-indexed pages (deduped, order preserved). */
export function remainingPages(totalPages: number, toRemove: number[]): number[] {
  const total = Math.floor(totalPages);
  const remove = new Set(toRemove.filter((p) => Number.isFinite(p) && p >= 1 && p <= total));
  const kept: number[] = [];
  for (let p = 1; p <= total; p++) if (!remove.has(p)) kept.push(p);
  return kept;
}

export interface CompressPreset {
  id: 'strong' | 'balanced' | 'light';
  renderScale: number;
  jpegQuality: number;
}

export const COMPRESS_PRESETS: CompressPreset[] = [
  { id: 'strong', renderScale: 0.75, jpegQuality: 0.55 },
  { id: 'balanced', renderScale: 1.1, jpegQuality: 0.75 },
  { id: 'light', renderScale: 1.5, jpegQuality: 0.88 },
];

export function presetById(id: string): CompressPreset {
  return COMPRESS_PRESETS.find((p) => p.id === id) ?? COMPRESS_PRESETS[1];
}

export const ALLOWED_DPI = [72, 150, 200, 300] as const;

export function clampDpi(dpi: number): number {
  if (!Number.isFinite(dpi)) return 150;
  const allowed = ALLOWED_DPI as readonly number[];
  if (allowed.includes(dpi)) return dpi;
  return allowed.reduce((best, cur) => (Math.abs(cur - dpi) < Math.abs(best - dpi) ? cur : best), 150);
}

export function clampQuality(q: number): number {
  if (!Number.isFinite(q)) return 85;
  return Math.max(10, Math.min(100, Math.round(q)));
}

/** Safe download filename stem: strips path, extension, and odd characters. */
export function fileStem(name: string): string {
  const base = (name ?? 'document').split(/[\\/]/).pop() ?? 'document';
  const stem = base.replace(/\.pdf$/i, '').replace(/[^\w\- ]+/g, '').trim();
  return stem || 'document';
}

// ---------- Images -> PDF helpers ----------

export type PageSizeMode = 'a4' | 'letter' | 'fit';

export const PAGE_SIZES: Record<'a4' | 'letter', { w: number; h: number }> = {
  a4: { w: 595.28, h: 841.89 },
  letter: { w: 612, h: 792 },
};

export const MARGIN_OPTIONS = [0, 24, 48] as const;

export function clampMargin(m: number): number {
  if (!Number.isFinite(m)) return 0;
  const allowed = MARGIN_OPTIONS as readonly number[];
  return allowed.includes(m) ? m : 0;
}

/** Page dimensions (pt) for one image. Fixed sizes auto-swap to landscape for wide images. */
export function pageSizeFor(mode: PageSizeMode, imgW: number, imgH: number): { w: number; h: number } {
  const w = Number.isFinite(imgW) && imgW > 0 ? imgW : 612;
  const h = Number.isFinite(imgH) && imgH > 0 ? imgH : 792;
  if (mode === 'fit') return { w: Math.min(w, 1440), h: Math.min(h, 1440) };
  const base = PAGE_SIZES[mode === 'letter' ? 'letter' : 'a4'];
  return w > h ? { w: base.h, h: base.w } : { w: base.w, h: base.h };
}

export interface FitRect { x: number; y: number; width: number; height: number }

/** Fit an image inside a page minus margins, preserving aspect ratio, centered. */
export function fitRect(pageW: number, pageH: number, imgW: number, imgH: number, margin: number): FitRect {
  const m = Math.max(0, Math.min(margin, Math.min(pageW, pageH) / 2 - 1));
  const availW = Math.max(1, pageW - m * 2);
  const availH = Math.max(1, pageH - m * 2);
  const iw = Number.isFinite(imgW) && imgW > 0 ? imgW : availW;
  const ih = Number.isFinite(imgH) && imgH > 0 ? imgH : availH;
  const scale = Math.min(availW / iw, availH / ih);
  const width = iw * scale;
  const height = ih * scale;
  return { x: (pageW - width) / 2, y: (pageH - height) / 2, width, height };
}

// ---------- Markdown / plain-text parsing (pure) ----------

export interface InlineSeg { text: string; bold: boolean; italic: boolean; code: boolean }

export type MdBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'code'; text: string };

/** Split inline markdown (**bold**, *italic*, `code`) into styled segments. */
export function parseInline(text: string): InlineSeg[] {
  const segs: InlineSeg[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) segs.push({ text: text.slice(last, m.index), bold: false, italic: false, code: false });
    const tok = m[0];
    if (tok.startsWith('**')) segs.push({ text: tok.slice(2, -2), bold: true, italic: false, code: false });
    else if (tok.startsWith('*')) segs.push({ text: tok.slice(1, -1), bold: false, italic: true, code: false });
    else segs.push({ text: tok.slice(1, -1), bold: false, italic: false, code: true });
    last = m.index + tok.length;
  }
  if (last < text.length) segs.push({ text: text.slice(last), bold: false, italic: false, code: false });
  return segs.length ? segs : [{ text: '', bold: false, italic: false, code: false }];
}

/** Parse markdown (or plain text when markdown=false) into blocks. */
export function parseMarkdown(input: string, markdown = true): MdBlock[] {
  const blocks: MdBlock[] = [];
  const lines = (input ?? '').replace(/\r\n?/g, '\n').split('\n');
  let para: string[] = [];
  let list: string[] = [];
  let inCode = false;
  let codeBuf: string[] = [];

  const flushPara = () => { if (para.length) { blocks.push({ type: 'paragraph', text: para.join(' ') }); para = []; } };
  const flushList = () => { if (list.length) { blocks.push({ type: 'list', items: list }); list = []; } };

  for (const raw of lines) {
    if (markdown && raw.trim().startsWith('```')) {
      if (inCode) { blocks.push({ type: 'code', text: codeBuf.join('\n') }); codeBuf = []; inCode = false; }
      else { flushPara(); flushList(); inCode = true; }
      continue;
    }
    if (inCode) { codeBuf.push(raw); continue; }
    const trimmed = raw.trim();
    if (!trimmed) { flushPara(); flushList(); continue; }
    if (markdown) {
      const h = trimmed.match(/^(#{1,3})\s+(.*)$/);
      if (h) { flushPara(); flushList(); blocks.push({ type: 'heading', level: h[1].length as 1 | 2 | 3, text: h[2] }); continue; }
      const li = trimmed.match(/^[-*•]\s+(.*)$/);
      if (li) { flushPara(); list.push(li[1]); continue; }
      const q = trimmed.match(/^>\s?(.*)$/);
      if (q) { flushPara(); flushList(); blocks.push({ type: 'quote', text: q[1] }); continue; }
    }
    flushList();
    para.push(trimmed);
  }
  if (inCode && codeBuf.length) blocks.push({ type: 'code', text: codeBuf.join('\n') });
  flushPara();
  flushList();
  return blocks;
}

/** Greedy word wrap using a caller-supplied measure function. */
export function wrapWords(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const words = (text ?? '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const trial = cur ? `${cur} ${w}` : w;
    if (cur && measure(trial) > maxWidth) { lines.push(cur); cur = w; }
    else cur = trial;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Make text safe for pdf-lib standard fonts (WinAnsi): map common punctuation, strip the rest. */
export function toWinAnsi(text: string): string {
  return (text ?? '')
    .replace(/[‘’‚]/g, "'").replace(/[“”„]/g, '"')
    .replace(/[–—]/g, '-').replace(/•/g, '-').replace(/…/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF\n\t]/g, '');
}

// ---------- Organize / Rotate / Crop helpers ----------

/** Normalize any angle to 0/90/180/270 (nearest right angle). */
export function snapRotation(deg: number): 0 | 90 | 180 | 270 {
  if (!Number.isFinite(deg)) return 0;
  const n = ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
  return n as 0 | 90 | 180 | 270;
}

export interface CropPercents { left: number; top: number; right: number; bottom: number }

/** Clamp per-side crop percents so every side is 0..40 and opposite sides leave >=20% area. */
export function clampCropPercents(c: CropPercents): CropPercents {
  const one = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(40, v)) : 0);
  let left = one(c.left); let right = one(c.right);
  let top = one(c.top); let bottom = one(c.bottom);
  if (left + right > 80) { const over = left + right - 80; right = Math.max(0, right - over); }
  if (top + bottom > 80) { const over = top + bottom - 80; bottom = Math.max(0, bottom - over); }
  return { left, top, right, bottom };
}

export interface PdfRect { x: number; y: number; width: number; height: number }

/** Convert percent crop (screen terms, top-origin) to a pdf-lib rect (bottom-left origin). */
export function rectFromPercentCrop(pageW: number, pageH: number, c: CropPercents): PdfRect {
  const p = clampCropPercents(c);
  const w = Number.isFinite(pageW) && pageW > 0 ? pageW : 612;
  const h = Number.isFinite(pageH) && pageH > 0 ? pageH : 792;
  const x = (p.left / 100) * w;
  const width = Math.max(1, w - (p.left / 100) * w - (p.right / 100) * w);
  const height = Math.max(1, h - (p.top / 100) * h - (p.bottom / 100) * h);
  const y = (p.bottom / 100) * h;
  return { x, y, width, height };
}

/** Move the item at `from` to index `to` (returns a new array). */
export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  const next = [...arr];
  if (from === to || from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
}

// ---------- Sign / Watermark / Page-number helpers ----------

export function clampOpacity(o: number): number {
  if (!Number.isFinite(o)) return 0.3;
  return Math.max(0.05, Math.min(1, o));
}

export function clampRange(v: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

export function clampStartNumber(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(9999, Math.floor(n)));
}

export type PageNumFormat = 'plain' | 'slash' | 'pageOf';

export function formatPageNumber(kind: PageNumFormat, current: number, total: number, pageWord: string, ofWord: string): string {
  const cur = clampStartNumber(current);
  const tot = Math.max(1, Math.floor(Number.isFinite(total) ? total : 1));
  if (kind === 'slash') return `${cur} / ${tot}`;
  if (kind === 'pageOf') return `${pageWord} ${cur} ${ofWord} ${tot}`;
  return `${cur}`;
}

export type PageNumPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

/** Baseline start point (pdf-lib coords, bottom-left origin) for a page-number string. */
export function pageNumberPoint(pos: PageNumPosition, pageW: number, pageH: number, margin: number, textW: number, fontSize: number): { x: number; y: number } {
  const m = Math.max(0, Math.min(144, Number.isFinite(margin) ? margin : 36));
  const w = Number.isFinite(pageW) && pageW > 0 ? pageW : 612;
  const h = Number.isFinite(pageH) && pageH > 0 ? pageH : 792;
  const tw = Math.max(0, Number.isFinite(textW) ? textW : 0);
  const fs = Math.max(1, Number.isFinite(fontSize) ? fontSize : 11);
  let x = m;
  if (pos.endsWith('center')) x = (w - tw) / 2;
  else if (pos.endsWith('right')) x = w - m - tw;
  const y = pos.startsWith('top') ? h - m - fs : m + fs * 0.35;
  return { x, y };
}

/** Start point so a w×h box rotated by angleDeg (about its center) ends up centered at (cx, cy). */
export function rotatedStart(cx: number, cy: number, w: number, h: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const lx = w / 2;
  const ly = h / 2;
  return { x: cx - (lx * c - ly * s), y: cy - (lx * s + ly * c) };
}

/** Grid of tile centers covering a page (with a small overflow margin). */
export function tileCenters(pageW: number, pageH: number, stepX: number, stepY: number): { x: number; y: number }[] {
  const sx = Math.max(24, Number.isFinite(stepX) ? stepX : 240);
  const sy = Math.max(24, Number.isFinite(stepY) ? stepY : 160);
  const w = Number.isFinite(pageW) && pageW > 0 ? pageW : 612;
  const h = Number.isFinite(pageH) && pageH > 0 ? pageH : 792;
  const centers: { x: number; y: number }[] = [];
  for (let y = sy / 2; y < h + sy; y += sy) {
    for (let x = sx / 2; x < w + sx; x += sx) centers.push({ x, y });
  }
  return centers;
}

// ---------- Metadata / Inspector / Grayscale helpers ----------

export const METADATA_FIELDS = ['title', 'author', 'subject', 'creator', 'keywords', 'producer'] as const;
export type MetadataField = (typeof METADATA_FIELDS)[number];
export type MetadataRecord = Record<MetadataField, string>;

export function sanitizeMetadataValue(v: string, maxLen = 300): string {
  return (v ?? '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function cleanMetadata(rec: MetadataRecord): MetadataRecord {
  const out = {} as MetadataRecord;
  for (const f of METADATA_FIELDS) out[f] = sanitizeMetadataValue(rec[f] ?? '');
  return out;
}

/** Extract "%PDF-x.y" version from raw header text; returns "x.y" or null. */
export function pdfVersionFromHeader(text: string): string | null {
  const m = (text ?? '').slice(0, 2048).match(/%PDF-(\d+\.\d+)/);
  return m ? m[1] : null;
}

const KNOWN_SIZES: { name: string; w: number; h: number }[] = [
  { name: 'A4', w: 595.28, h: 841.89 },
  { name: 'Letter', w: 612, h: 792 },
  { name: 'Legal', w: 612, h: 1008 },
  { name: 'A5', w: 419.53, h: 595.28 },
  { name: 'Tabloid', w: 792, h: 1224 },
];

/** Human label for a page size: known paper names when within ~3pt, else mm dimensions. */
export function pageSizeLabel(wPt: number, hPt: number): string {
  const w = Number.isFinite(wPt) && wPt > 0 ? wPt : 612;
  const h = Number.isFinite(hPt) && hPt > 0 ? hPt : 792;
  for (const s of KNOWN_SIZES) {
    const tol = 3;
    if ((Math.abs(w - s.w) <= tol && Math.abs(h - s.h) <= tol) || (Math.abs(w - s.h) <= tol && Math.abs(h - s.w) <= tol)) {
      return s.name;
    }
  }
  const mm = (pt: number) => Math.round((pt * 25.4) / 72);
  return `${mm(w)}×${mm(h)} mm`;
}

/** Grayscale (luma) with contrast −60…+60, or hard B&W threshold when blackAndWhite=true. */
export function toGrayscaleValue(r: number, g: number, b: number, contrast: number, blackAndWhite: boolean): number {
  const rr = clampRange(Number.isFinite(r) ? r : 0, 0, 255, 0);
  const gg = clampRange(Number.isFinite(g) ? g : 0, 0, 255, 0);
  const bb = clampRange(Number.isFinite(b) ? b : 0, 0, 255, 0);
  const gray = 0.299 * rr + 0.587 * gg + 0.114 * bb;
  if (blackAndWhite) return gray >= 140 ? 255 : 0;
  const c = clampRange(Number.isFinite(contrast) ? contrast : 0, -60, 60, 0);
  const factor = (100 + c) / 100;
  const adjusted = (gray - 128) * factor + 128;
  return Math.round(Math.max(0, Math.min(255, adjusted)));
}

/** Convert preview fractions (0..1 from top-left) to centered placement on a PDF page. */
export function centeredRect(fx: number, fy: number, pageW: number, pageH: number, boxW: number, boxH: number): PdfRect {
  const w = Number.isFinite(pageW) && pageW > 0 ? pageW : 612;
  const h = Number.isFinite(pageH) && pageH > 0 ? pageH : 792;
  const bw = Math.max(1, Math.min(Number.isFinite(boxW) ? boxW : 1, w));
  const bh = Math.max(1, Math.min(Number.isFinite(boxH) ? boxH : 1, h));
  const cx = Math.max(0, Math.min(1, Number.isFinite(fx) ? fx : 0.5)) * w;
  const cyTop = Math.max(0, Math.min(1, Number.isFinite(fy) ? fy : 0.5)) * h;
  const x = Math.max(0, Math.min(w - bw, cx - bw / 2));
  const y = Math.max(0, Math.min(h - bh, h - cyTop - bh / 2));
  return { x, y, width: bw, height: bh };
}
