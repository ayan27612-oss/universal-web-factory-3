// Pure logic for PixelTrim — no DOM, fully unit-testable.

export type OutputFormat = 'png' | 'jpeg' | 'webp';

export const ACCEPTED_TYPES: readonly string[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
];

export const MAX_INPUT_BYTES = 25 * 1024 * 1024; // 25 MB safety cap

const MIME: Record<OutputFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

const EXT: Record<OutputFormat, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
};

const LABEL: Record<OutputFormat, string> = {
  png: 'PNG',
  jpeg: 'JPG',
  webp: 'WebP',
};

export function outputMime(format: OutputFormat): string {
  return MIME[format] ?? MIME.jpeg;
}

export function outputExtension(format: OutputFormat): string {
  return EXT[format] ?? EXT.jpeg;
}

export function formatLabel(format: OutputFormat): string {
  return LABEL[format] ?? 'JPG';
}

/** Clamp any user input to a safe integer quality in [min, 100]. NaN/Infinity -> fallback. */
export function clampQuality(value: number, fallback = 80, min = 10): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(min, Math.round(value)));
}

/** Human-readable byte size, e.g. 0 B, 512 B, 1.4 KB, 2.3 MB. Negative/NaN safe. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/** Percent saved moving from original -> optimized. Negative if output grew. Clamped to [-100, 100]. */
export function savingsPercent(original: number, optimized: number): number {
  if (!Number.isFinite(original) || original <= 0) return 0;
  if (!Number.isFinite(optimized) || optimized < 0) return 0;
  const pct = ((original - optimized) / original) * 100;
  return Math.max(-100, Math.min(100, Math.round(pct * 10) / 10));
}

/** Width of the optimized bar relative to the original bar, in percent (1..100). */
export function relativeBarPercent(original: number, optimized: number): number {
  if (!Number.isFinite(original) || original <= 0) return 100;
  if (!Number.isFinite(optimized) || optimized <= 0) return 100;
  return Math.max(1, Math.min(100, (optimized / original) * 100));
}

export interface Dimensions {
  width: number;
  height: number;
}

/** Scale down to maxWidth (0 = original) preserving aspect ratio. Never upscales. */
export function effectiveDimensions(
  width: number,
  height: number,
  maxWidth: number,
): Dimensions {
  const w = Number.isFinite(width) && width > 0 ? Math.round(width) : 0;
  const h = Number.isFinite(height) && height > 0 ? Math.round(height) : 0;
  if (!w || !h) return { width: w, height: h };
  if (!Number.isFinite(maxWidth) || maxWidth <= 0 || maxWidth >= w) {
    return { width: w, height: h };
  }
  return {
    width: Math.round(maxWidth),
    height: Math.max(1, Math.round((h * maxWidth) / w)),
  };
}

export type PresetId = 'balanced' | 'small' | 'thumbnail' | 'lossless';

export interface Preset {
  id: PresetId;
  label: string;
  blurb: string;
  format: OutputFormat;
  quality: number;
  maxWidth: number;
}

export const PRESETS: readonly Preset[] = [
  {
    id: 'balanced',
    label: 'Balanced Web',
    blurb: 'WebP at 80 · max 1600px — the website default.',
    format: 'webp',
    quality: 80,
    maxWidth: 1600,
  },
  {
    id: 'small',
    label: 'Small Email',
    blurb: 'JPG at 68 · max 1280px — fits attachment limits.',
    format: 'jpeg',
    quality: 68,
    maxWidth: 1280,
  },
  {
    id: 'thumbnail',
    label: 'Thumbnail',
    blurb: 'JPG at 60 · max 800px — listings & previews.',
    format: 'jpeg',
    quality: 60,
    maxWidth: 800,
  },
  {
    id: 'lossless',
    label: 'Lossless Original',
    blurb: 'Original size & format — no quality loss.',
    format: 'png',
    quality: 100,
    maxWidth: 0,
  },
];

/** Validate an incoming file descriptor. Returns an error message or null. */
export function validateImageInput(meta: {
  type: string;
  size: number;
}): string | null {
  if (!meta || typeof meta.type !== 'string' || !meta.type.startsWith('image/')) {
    return 'That file is not an image. Please choose a PNG, JPG or WebP image.';
  }
  if (!ACCEPTED_TYPES.includes(meta.type)) {
    return 'PixelTrim works with PNG, JPG and WebP images. Please pick one of those formats.';
  }
  if (!Number.isFinite(meta.size) || meta.size <= 0) {
    return 'That file looks empty. Please choose a different image.';
  }
  if (meta.size > MAX_INPUT_BYTES) {
    return 'That image is over 25 MB. Please choose a smaller file so your browser can process it comfortably.';
  }
  return null;
}

/** Build a download filename from the original name + chosen format. */
export function optimizedFilename(originalName: string, format: OutputFormat): string {
  const base = (originalName || 'image')
    .replace(/\.[^.]+$/, '')
    .replace(/[^\w-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'image';
  return `${base}-pixeltrim.${outputExtension(format)}`;
}
