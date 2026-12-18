// Pure logic for PDFNest tools. No DOM, no pdf-lib here — unit-tested with node:test.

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
