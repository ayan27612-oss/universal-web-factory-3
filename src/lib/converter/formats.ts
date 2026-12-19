/** Format definitions and conversion matrix for Bulk Format Converter */

export type FormatCategory = 'images' | 'documents' | 'data' | 'code' | 'audio' | 'video';

export interface Format {
  id: string;
  label: string;
  category: FormatCategory;
  extensions: string[];
  mimeTypes: string[];
  isVector?: boolean;
  description?: string;
}

export const FORMATS: Format[] = [
  // Images
  { id: 'jpg', label: 'JPG', category: 'images', extensions: ['.jpg', '.jpeg'], mimeTypes: ['image/jpeg'] },
  { id: 'png', label: 'PNG', category: 'images', extensions: ['.png'], mimeTypes: ['image/png'] },
  { id: 'webp', label: 'WebP', category: 'images', extensions: ['.webp'], mimeTypes: ['image/webp'] },
  { id: 'avif', label: 'AVIF', category: 'images', extensions: ['.avif'], mimeTypes: ['image/avif'] },
  { id: 'svg', label: 'SVG', category: 'images', extensions: ['.svg'], mimeTypes: ['image/svg+xml'], isVector: true, description: 'Vector format — output only for vector-to-vector' },
  { id: 'heic', label: 'HEIC', category: 'images', extensions: ['.heic', '.heif'], mimeTypes: ['image/heic', 'image/heif'] },
  { id: 'bmp', label: 'BMP', category: 'images', extensions: ['.bmp'], mimeTypes: ['image/bmp'] },
  { id: 'tiff', label: 'TIFF', category: 'images', extensions: ['.tiff', '.tif'], mimeTypes: ['image/tiff'] },
  { id: 'gif', label: 'GIF', category: 'images', extensions: ['.gif'], mimeTypes: ['image/gif'] },

  // Documents
  { id: 'pdf', label: 'PDF', category: 'documents', extensions: ['.pdf'], mimeTypes: ['application/pdf'] },
  { id: 'docx', label: 'DOCX', category: 'documents', extensions: ['.docx'], mimeTypes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'] },
  { id: 'xlsx', label: 'XLSX', category: 'documents', extensions: ['.xlsx'], mimeTypes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'] },
  { id: 'pptx', label: 'PPTX', category: 'documents', extensions: ['.pptx'], mimeTypes: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'] },
  { id: 'odt', label: 'ODT', category: 'documents', extensions: ['.odt'], mimeTypes: ['application/vnd.oasis.opendocument.text'] },
  { id: 'ods', label: 'ODS', category: 'documents', extensions: ['.ods'], mimeTypes: ['application/vnd.oasis.opendocument.spreadsheet'] },
  { id: 'odp', label: 'ODP', category: 'documents', extensions: ['.odp'], mimeTypes: ['application/vnd.oasis.opendocument.presentation'] },
  { id: 'md', label: 'Markdown', category: 'documents', extensions: ['.md', '.markdown'], mimeTypes: ['text/markdown', 'text/x-markdown'] },
  { id: 'html', label: 'HTML', category: 'documents', extensions: ['.html', '.htm'], mimeTypes: ['text/html'] },
  { id: 'txt', label: 'Plain Text', category: 'documents', extensions: ['.txt'], mimeTypes: ['text/plain'] },
  { id: 'rtf', label: 'RTF', category: 'documents', extensions: ['.rtf'], mimeTypes: ['application/rtf', 'text/rtf'] },

  // Data
  { id: 'csv', label: 'CSV', category: 'data', extensions: ['.csv'], mimeTypes: ['text/csv'] },
  { id: 'json', label: 'JSON', category: 'data', extensions: ['.json'], mimeTypes: ['application/json'] },
  { id: 'xml', label: 'XML', category: 'data', extensions: ['.xml'], mimeTypes: ['application/xml', 'text/xml'] },
  { id: 'yaml', label: 'YAML', category: 'data', extensions: ['.yaml', '.yml'], mimeTypes: ['application/yaml', 'text/yaml'] },
  { id: 'toml', label: 'TOML', category: 'data', extensions: ['.toml'], mimeTypes: ['application/toml'] },
  { id: 'tsv', label: 'TSV', category: 'data', extensions: ['.tsv'], mimeTypes: ['text/tab-separated-values'] },

  // Code/Config
  { id: 'ini', label: 'INI', category: 'code', extensions: ['.ini'], mimeTypes: ['text/plain'] },
  { id: 'env', label: 'ENV', category: 'code', extensions: ['.env'], mimeTypes: ['text/plain'] },
  { id: 'plist', label: 'PLIST', category: 'code', extensions: ['.plist'], mimeTypes: ['application/x-plist'] },

  // Audio
  { id: 'mp3', label: 'MP3', category: 'audio', extensions: ['.mp3'], mimeTypes: ['audio/mpeg'] },
  { id: 'wav', label: 'WAV', category: 'audio', extensions: ['.wav'], mimeTypes: ['audio/wav', 'audio/x-wav'] },
  { id: 'ogg', label: 'OGG', category: 'audio', extensions: ['.ogg'], mimeTypes: ['audio/ogg'] },
  { id: 'flac', label: 'FLAC', category: 'audio', extensions: ['.flac'], mimeTypes: ['audio/flac'] },
  { id: 'm4a', label: 'M4A', category: 'audio', extensions: ['.m4a'], mimeTypes: ['audio/mp4'] },
  { id: 'aac', label: 'AAC', category: 'audio', extensions: ['.aac'], mimeTypes: ['audio/aac'] },

  // Video
  { id: 'mp4', label: 'MP4', category: 'video', extensions: ['.mp4'], mimeTypes: ['video/mp4'] },
  { id: 'webm', label: 'WebM', category: 'video', extensions: ['.webm'], mimeTypes: ['video/webm'] },
  { id: 'mov', label: 'MOV', category: 'video', extensions: ['.mov'], mimeTypes: ['video/quicktime'] },
  { id: 'avi', label: 'AVI', category: 'video', extensions: ['.avi'], mimeTypes: ['video/x-msvideo'] },
  { id: 'mkv', label: 'MKV', category: 'video', extensions: ['.mkv'], mimeTypes: ['video/x-matroska'] },
];

export const FORMATS_BY_CATEGORY: Record<FormatCategory, Format[]> = {
  images: FORMATS.filter((f) => f.category === 'images'),
  documents: FORMATS.filter((f) => f.category === 'documents'),
  data: FORMATS.filter((f) => f.category === 'data'),
  code: FORMATS.filter((f) => f.category === 'code'),
  audio: FORMATS.filter((f) => f.category === 'audio'),
  video: FORMATS.filter((f) => f.category === 'video'),
};

export const CATEGORY_LABELS: Record<FormatCategory, string> = {
  images: 'Images',
  documents: 'Documents',
  data: 'Data',
  code: 'Code/Config',
  audio: 'Audio',
  video: 'Video',
};

export const CATEGORY_ICONS: Record<FormatCategory, string> = {
  images: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  documents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8"/><path d="M12 4v16"/><path d="M4 20h16"/><path d="M4 8h16"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5V3a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M21 11a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3"/><line x1="12" y1="16" x2="12" y2="22"/><line x1="8" y1="20" x2="16" y2="20"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>',
};

/** Conversion rules: which input formats can convert to which output formats */
export const CONVERSION_MATRIX: Record<string, string[]> = {
  // Images
  jpg: ['jpg', 'png', 'webp', 'avif'],
  png: ['jpg', 'png', 'webp', 'avif'],
  webp: ['jpg', 'png', 'webp', 'avif'],
  avif: ['jpg', 'png', 'webp', 'avif'],
  svg: ['jpg', 'png', 'webp', 'avif', 'svg'], // SVG input can go to SVG (identity) or raster
  heic: ['jpg', 'png', 'webp', 'avif'],
  bmp: ['jpg', 'png', 'webp', 'avif'],
  tiff: ['jpg', 'png', 'webp', 'avif'],
  gif: ['jpg', 'png', 'webp', 'avif'],

  // Documents
  pdf: ['pdf', 'docx', 'md', 'html', 'txt'],
  docx: ['pdf', 'docx', 'md', 'html', 'txt'],
  xlsx: ['pdf', 'csv', 'json', 'html', 'txt'],
  pptx: ['pdf', 'html', 'txt'],
  odt: ['pdf', 'docx', 'md', 'html', 'txt'],
  ods: ['pdf', 'csv', 'json', 'html', 'txt'],
  odp: ['pdf', 'html', 'txt'],
  md: ['pdf', 'docx', 'md', 'html', 'txt'],
  html: ['pdf', 'docx', 'md', 'html', 'txt'],
  txt: ['pdf', 'docx', 'md', 'html', 'txt'],
  rtf: ['pdf', 'docx', 'md', 'html', 'txt'],

  // Data
  csv: ['csv', 'json', 'xml', 'yaml', 'toml'],
  json: ['csv', 'json', 'xml', 'yaml', 'toml'],
  xml: ['csv', 'json', 'xml', 'yaml', 'toml'],
  yaml: ['csv', 'json', 'xml', 'yaml', 'toml'],
  toml: ['csv', 'json', 'xml', 'yaml', 'toml'],
  tsv: ['csv', 'json', 'xml', 'yaml', 'toml'],

  // Code/Config (treat as data)
  ini: ['json', 'yaml', 'toml', 'xml'],
  env: ['json', 'yaml', 'toml', 'xml'],
  plist: ['json', 'yaml', 'toml', 'xml'],

  // Audio
  mp3: ['mp3', 'wav', 'ogg'],
  wav: ['mp3', 'wav', 'ogg'],
  ogg: ['mp3', 'wav', 'ogg'],
  flac: ['mp3', 'wav', 'ogg'],
  m4a: ['mp3', 'wav', 'ogg'],
  aac: ['mp3', 'wav', 'ogg'],

  // Video
  mp4: ['mp4', 'webm'],
  webm: ['mp4', 'webm'],
  mov: ['mp4', 'webm'],
  avi: ['mp4', 'webm'],
  mkv: ['mp4', 'webm'],
};

/** Get valid output formats for a given input format */
export function getValidOutputs(inputFormat: string): string[] {
  return CONVERSION_MATRIX[inputFormat] || [];
}

/** Check if a conversion is valid */
export function isValidConversion(inputFormat: string, outputFormat: string): boolean {
  const valid = CONVERSION_MATRIX[inputFormat];
  return valid ? valid.includes(outputFormat) : false;
}

/** Get format by ID */
export function getFormat(id: string): Format | undefined {
  return FORMATS.find((f) => f.id === id);
}

/** Detect format from file extension or MIME type */
export function detectFormat(fileName: string, mimeType?: string): string | null {
  const ext = fileName.toLowerCase().split('.').pop() || '';
  const format = FORMATS.find((f) => f.extensions.includes(`.${ext}`));
  if (format) return format.id;

  if (mimeType) {
    const byMime = FORMATS.find((f) => f.mimeTypes.includes(mimeType));
    if (byMime) return byMime.id;
  }

  return null;
}

/** Preset definitions */
export interface Preset {
  id: string;
  label: string;
  description: string;
  inputCategories: FormatCategory[];
  outputFormat: string;
  icon: string;
}

export const PRESETS: Preset[] = [
  {
    id: 'images-webp',
    label: 'Images → WebP',
    description: 'Convert all images to WebP with max compression',
    inputCategories: ['images'],
    outputFormat: 'webp',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  },
  {
    id: 'office-pdf',
    label: 'Office → PDF',
    description: 'Convert documents to print-ready PDF',
    inputCategories: ['documents'],
    outputFormat: 'pdf',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  },
  {
    id: 'data-json',
    label: 'Data → JSON',
    description: 'Convert data files to clean, indented JSON',
    inputCategories: ['data'],
    outputFormat: 'json',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8"/><path d="M12 4v16"/><path d="M4 20h16"/><path d="M4 8h16"/></svg>',
  },
  {
    id: 'svg-png',
    label: 'SVG → PNG (2×)',
    description: 'Rasterize SVGs to PNG at 2x resolution with transparency',
    inputCategories: ['images'],
    outputFormat: 'png',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  },
  {
    id: 'heic-jpg',
    label: 'HEIC → JPG',
    description: 'Convert iPhone HEIC photos to compatible JPG',
    inputCategories: ['images'],
    outputFormat: 'jpg',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="12" cy="12" r="3"/></svg>',
  },
];

/** Human-readable file size */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}