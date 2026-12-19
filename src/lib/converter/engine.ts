/** Conversion engine for Bulk Format Converter — pure logic, no UI dependencies */

import type { Format } from './formats.js';

export interface FileItem {
  id: string;
  file: File;
  inputFormat: string;
  outputFormat: string;
  originalName: string;
  size: number;
  status: 'pending' | 'processing' | 'success' | 'error';
  progress: number;
  error?: string;
  outputBlob?: Blob;
  outputName?: string;
}

export interface ConversionOptions {
  globalOutputFormat: string;
  perFileOverrides?: Record<string, string>; // fileId -> outputFormat
  quality?: number; // 0-100 for lossy formats
  svgScale?: number; // scale factor for SVG rasterization
}

export interface ConversionResult {
  success: boolean;
  files: FileItem[];
  zipBlob?: Blob;
  error?: string;
}

/** Simple event emitter for progress updates */
export class ConversionEmitter extends EventTarget {
  emitProgress(fileId: string, progress: number): void {
    this.dispatchEvent(new CustomEvent('progress', { detail: { fileId, progress } }));
  }
  emitStatus(fileId: string, status: FileItem['status'], error?: string): void {
    this.dispatchEvent(new CustomEvent('status', { detail: { fileId, status, error } }));
  }
  emitComplete(result: ConversionResult): void {
    this.dispatchEvent(new CustomEvent('complete', { detail: result }));
  }
}

/** Load WASM module dynamically */
async function loadWasmModule(moduleName: string): Promise<any> {
  // This is a placeholder - actual implementation would import the specific WASM module
  // For example: const sharp = await import('sharp-wasm');
  // We'll implement specific converters below
  throw new Error(`WASM module ${moduleName} not implemented yet`);
}

/** Image conversion using sharp-wasm (placeholder) */
async function convertImage(
  input: ArrayBuffer,
  inputFormat: string,
  outputFormat: string,
  quality: number = 80,
  svgScale: number = 2
): Promise<Blob> {
  // TODO: Implement with sharp-wasm
  // For now, return a placeholder
  console.warn(`Image conversion ${inputFormat} -> ${outputFormat} not yet implemented`);
  throw new Error(`Image conversion ${inputFormat} -> ${outputFormat} not yet implemented`);
}

/** Document conversion (placeholder) */
async function convertDocument(
  input: ArrayBuffer,
  inputFormat: string,
  outputFormat: string
): Promise<Blob> {
  // TODO: Implement with pdf-lib, docx-wasm, mammoth, etc.
  console.warn(`Document conversion ${inputFormat} -> ${outputFormat} not yet implemented`);
  throw new Error(`Document conversion ${inputFormat} -> ${outputFormat} not yet implemented`);
}

/** Data conversion (native JS) */
async function convertData(
  input: string,
  inputFormat: string,
  outputFormat: string
): Promise<string> {
  // These can be implemented natively without WASM
  switch (inputFormat) {
    case 'csv':
      return convertFromCsv(input, outputFormat);
    case 'json':
      return convertFromJson(input, outputFormat);
    case 'yaml':
      return convertFromYaml(input, outputFormat);
    case 'toml':
      return convertFromToml(input, outputFormat);
    case 'xml':
      return convertFromXml(input, outputFormat);
    case 'tsv':
      return convertFromTsv(input, outputFormat);
    default:
      throw new Error(`Unsupported input format: ${inputFormat}`);
  }
}

function convertFromCsv(input: string, outputFormat: string): string {
  // Simple CSV parsing - in production use papaparse
  const lines = input.trim().split('\n');
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim());
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = values[i] || ''; });
    return obj;
  });

  switch (outputFormat) {
    case 'json':
      return JSON.stringify(rows, null, 2);
    case 'yaml':
      return rows.map((r) => Object.entries(r).map(([k, v]) => `${k}: ${v}`).join('\n')).join('\n---\n');
    case 'toml':
      return rows.map((r, i) => `[row${i}]\n` + Object.entries(r).map(([k, v]) => `${k} = "${v}"`).join('\n')).join('\n\n');
    case 'xml':
      return '<?xml version="1.0"?>\n<data>\n' + rows.map((r) => '  <row>' + Object.entries(r).map(([k, v]) => `<${k}>${escapeXml(v)}</${k}>`).join('') + '</row>').join('\n') + '\n</data>';
    case 'csv':
      return input; // identity
    case 'tsv':
      return lines.map((l) => l.split(',').join('\t')).join('\n');
    default:
      throw new Error(`Unsupported output format: ${outputFormat}`);
  }
}

function convertFromJson(input: string, outputFormat: string): string {
  let data: unknown;
  try {
    data = JSON.parse(input);
  } catch {
    throw new Error('Invalid JSON input');
  }

  switch (outputFormat) {
    case 'json':
      return JSON.stringify(data, null, 2);
    case 'csv':
      if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
        const headers = Object.keys(data[0] as object);
        const rows = data.map((row: any) => headers.map((h) => String(row[h] ?? '')).join(','));
        return [headers.join(','), ...rows].join('\n');
      }
      throw new Error('JSON must be an array of objects for CSV conversion');
    case 'yaml':
      return jsonToYaml(data);
    case 'toml':
      return jsonToToml(data);
    case 'xml':
      return jsonToXml(data);
    case 'tsv':
      if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
        const headers = Object.keys(data[0] as object);
        const rows = data.map((row: any) => headers.map((h) => String(row[h] ?? '')).join('\t'));
        return [headers.join('\t'), ...rows].join('\n');
      }
      throw new Error('JSON must be an array of objects for TSV conversion');
    default:
      throw new Error(`Unsupported output format: ${outputFormat}`);
  }
}

function convertFromYaml(input: string, outputFormat: string): string {
  // Simple YAML parsing - in production use yaml package
  try {
    // This is a very basic implementation
    const data = parseSimpleYaml(input);
    return convertFromJson(JSON.stringify(data), outputFormat);
  } catch {
    throw new Error('Invalid YAML input');
  }
}

function convertFromToml(input: string, outputFormat: string): string {
  // Simple TOML parsing - in production use toml package
  try {
    const data = parseSimpleToml(input);
    return convertFromJson(JSON.stringify(data), outputFormat);
  } catch {
    throw new Error('Invalid TOML input');
  }
}

function convertFromXml(input: string, outputFormat: string): string {
  // Simple XML parsing - in production use DOMParser
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(input, 'application/xml');
    const data = xmlToJson(doc.documentElement);
    return convertFromJson(JSON.stringify(data), outputFormat);
  } catch {
    throw new Error('Invalid XML input');
  }
}

function convertFromTsv(input: string, outputFormat: string): string {
  const lines = input.trim().split('\n');
  const headers = lines[0].split('\t').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const values = line.split('\t').map((v) => v.trim());
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = values[i] || ''; });
    return obj;
  });

  switch (outputFormat) {
    case 'csv':
      return [headers.join(','), ...rows.map((r) => headers.map((h) => r[h]).join(','))].join('\n');
    case 'json':
      return JSON.stringify(rows, null, 2);
    case 'tsv':
      return input;
    default:
      // Convert via CSV
      const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => r[h]).join(','))].join('\n');
      return convertFromCsv(csv, outputFormat);
  }
}

/** Simple YAML parser (subset) */
function parseSimpleYaml(input: string): unknown {
  // Very basic - handles simple key: value and arrays
  const lines = input.split('\n');
  const result: Record<string, unknown> = {};
  let currentArray: string[] | null = null;
  let currentKey: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (trimmed === '---' || trimmed === '...') continue;
    if (trimmed.startsWith('- ')) {
      if (currentArray !== null) {
        currentArray.push(trimmed.slice(2).trim());
      }
    } else if (trimmed.includes(':')) {
      const [key, ...valParts] = trimmed.split(':');
      const val = valParts.join(':').trim();
      currentKey = key.trim();
      if (val === '' || val === '[]') {
        currentArray = [];
        result[currentKey] = currentArray;
      } else if (val.startsWith('[') && val.endsWith(']')) {
        // Inline array
        const items = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''));
        result[currentKey] = items;
      } else {
        currentArray = null;
        // Try to parse as number/boolean
        if (val === 'true') result[currentKey] = true;
        else if (val === 'false') result[currentKey] = false;
        else if (!isNaN(Number(val))) result[currentKey] = Number(val);
        else result[currentKey] = val.replace(/^["']|["']$/g, '');
      }
    }
  }
  return result;
}

/** Simple TOML parser (subset) */
function parseSimpleToml(input: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = input.split('\n');
  let currentSection: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      currentSection = trimmed.slice(1, -1).trim();
      if (!result[currentSection]) result[currentSection] = {};
      continue;
    }
    if (trimmed.includes('=')) {
      const [key, ...valParts] = trimmed.split('=');
      const val = valParts.join('=').trim().replace(/^["']|["']$/g, '');
      const target = currentSection ? (result[currentSection] as Record<string, unknown>) : result;
      target[key.trim()] = val;
    }
  }
  return result;
}

/** XML to JSON (simplified) */
function xmlToJson(element: Element): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const child of Array.from(element.children)) {
    const key = child.tagName;
    const value = child.children.length > 0 ? xmlToJson(child) : child.textContent || '';
    if (result[key]) {
      if (!Array.isArray(result[key])) result[key] = [result[key]];
      (result[key] as unknown[]).push(value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

function jsonToYaml(data: unknown, indent: number = 0): string {
  const spaces = '  '.repeat(indent);
  if (Array.isArray(data)) {
    return data.map((item) => `${spaces}- ${jsonToYaml(item, 0).trim()}`).join('\n');
  }
  if (typeof data === 'object' && data !== null) {
    return Object.entries(data).map(([k, v]) => `${spaces}${k}: ${jsonToYaml(v, indent + 1).trim()}`).join('\n');
  }
  if (typeof data === 'string') return `"${data}"`;
  return String(data);
}

function jsonToToml(data: unknown, prefix: string = ''): string {
  if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
    return Object.entries(data)
      .map(([k, v]) => {
        const newPrefix = prefix ? `${prefix}.${k}` : k;
        if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
          return `[${newPrefix}]\n${jsonToToml(v, newPrefix)}`;
        }
        return `${k} = ${jsonToToml(v)}`;
      })
      .join('\n');
  }
  if (Array.isArray(data)) {
    return `[${data.map((v) => jsonToToml(v)).join(', ')}]`;
  }
  if (typeof data === 'string') return `"${data}"`;
  return String(data);
}

function jsonToXml(data: unknown): string {
  if (Array.isArray(data)) {
    return data.map((item) => `<item>${jsonToXml(item)}</item>`).join('');
  }
  if (typeof data === 'object' && data !== null) {
    return Object.entries(data).map(([k, v]) => `<${k}>${jsonToXml(v)}</${k}>`).join('');
  }
  if (typeof data === 'string') return escapeXml(data);
  return String(data);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Audio/Video conversion using FFmpeg.wasm (placeholder) */
async function convertMedia(
  input: ArrayBuffer,
  inputFormat: string,
  outputFormat: string
): Promise<Blob> {
  // TODO: Implement with FFmpeg.wasm
  console.warn(`Media conversion ${inputFormat} -> ${outputFormat} not yet implemented`);
  throw new Error(`Media conversion ${inputFormat} -> ${outputFormat} not yet implemented`);
}

/** Main conversion dispatcher */
export async function convertFile(
  fileItem: FileItem,
  options: ConversionOptions,
  emitter: ConversionEmitter
): Promise<FileItem> {
  const outputFormat = options.perFileOverrides?.[fileItem.id] || options.globalOutputFormat;
  const quality = options.quality ?? 80;
  const svgScale = options.svgScale ?? 2;

  emitter.emitStatus(fileItem.id, 'processing');
  emitter.emitProgress(fileItem.id, 0);

  try {
    // Read file as ArrayBuffer or text based on type
    const isText = ['csv', 'json', 'xml', 'yaml', 'toml', 'tsv', 'md', 'html', 'txt', 'rtf', 'ini', 'env', 'plist'].includes(fileItem.inputFormat);
    const inputData = isText
      ? await fileItem.file.text()
      : await fileItem.file.arrayBuffer();

    let outputBlob: Blob;
    let outputName = fileItem.originalName.replace(/\.[^.]+$/, `.${outputFormat}`);

    emitter.emitProgress(fileItem.id, 25);

    // Dispatch to appropriate converter
    if (['jpg', 'png', 'webp', 'avif', 'svg', 'heic', 'bmp', 'tiff', 'gif'].includes(fileItem.inputFormat)) {
      outputBlob = await convertImage(inputData as ArrayBuffer, fileItem.inputFormat, outputFormat, quality, svgScale);
    } else if (['pdf', 'docx', 'xlsx', 'pptx', 'odt', 'ods', 'odp', 'md', 'html', 'txt', 'rtf'].includes(fileItem.inputFormat)) {
      outputBlob = await convertDocument(inputData as ArrayBuffer, fileItem.inputFormat, outputFormat);
    } else if (['csv', 'json', 'xml', 'yaml', 'toml', 'tsv', 'ini', 'env', 'plist'].includes(fileItem.inputFormat)) {
      const outputText = await convertData(inputData as string, fileItem.inputFormat, outputFormat);
      outputBlob = new Blob([outputText], { type: getMimeType(outputFormat) });
    } else if (['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'mp4', 'webm', 'mov', 'avi', 'mkv'].includes(fileItem.inputFormat)) {
      outputBlob = await convertMedia(inputData as ArrayBuffer, fileItem.inputFormat, outputFormat);
    } else {
      throw new Error(`Unsupported input format: ${fileItem.inputFormat}`);
    }

    emitter.emitProgress(fileItem.id, 90);

    return {
      ...fileItem,
      outputFormat,
      outputBlob,
      outputName,
      status: 'success',
      progress: 100,
    };
  } catch (error) {
    return {
      ...fileItem,
      outputFormat,
      status: 'error',
      progress: 100,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

function getMimeType(format: string): string {
  const mimeMap: Record<string, string> = {
    json: 'application/json',
    csv: 'text/csv',
    tsv: 'text/tab-separated-values',
    xml: 'application/xml',
    yaml: 'application/yaml',
    toml: 'application/toml',
    md: 'text/markdown',
    html: 'text/html',
    txt: 'text/plain',
    rtf: 'application/rtf',
    ini: 'text/plain',
    env: 'text/plain',
    plist: 'application/x-plist',
  };
  return mimeMap[format] || 'application/octet-stream';
}

/** Batch convert multiple files */
export async function convertBatch(
  files: FileItem[],
  options: ConversionOptions,
  emitter: ConversionEmitter,
  concurrency: number = 3
): Promise<ConversionResult> {
  const results: FileItem[] = [];
  const queue = [...files];

  async function worker(): Promise<void> {
    while (queue.length > 0) {
      const item = queue.shift()!;
      const result = await convertFile(item, options, emitter);
      results.push(result);
      emitter.emitProgress(result.id, result.progress);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, files.length) }, () => worker());
  await Promise.all(workers);

  const success = results.every((r) => r.status === 'success');
  let zipBlob: Blob | undefined;

  if (success && results.length > 0) {
    // Create ZIP
    const { zip } = await import('fflate');
    const zipData: Record<string, Uint8Array> = {};
    for (const file of results) {
      if (file.outputBlob) {
        const arrayBuffer = await file.outputBlob.arrayBuffer();
        zipData[file.outputName || file.originalName] = new Uint8Array(arrayBuffer);
      }
    }
    const zipUint8 = await new Promise<Uint8Array>((resolve, reject) => {
      zip(zipData, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    zipBlob = new Blob([zipUint8], { type: 'application/zip' });
  }

  const result: ConversionResult = {
    success,
    files: results,
    zipBlob,
    error: success ? undefined : 'Some files failed to convert',
  };

  emitter.emitComplete(result);
  return result;
}

/** Create file items from FileList */
export function createFileItems(files: FileList | File[]): FileItem[] {
  return Array.from(files).map((file, index) => {
    const format = detectFormatFromFile(file);
    return {
      id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 9)}`,
      file,
      inputFormat: format || 'unknown',
      outputFormat: '',
      originalName: file.name,
      size: file.size,
      status: 'pending' as const,
      progress: 0,
    };
  });
}

function detectFormatFromFile(file: File): string {
  const ext = file.name.toLowerCase().split('.').pop() || '';
  const formatMap: Record<string, string> = {
    jpg: 'jpg', jpeg: 'jpg',
    png: 'png',
    webp: 'webp',
    avif: 'avif',
    svg: 'svg',
    heic: 'heic', heif: 'heic',
    bmp: 'bmp',
    tiff: 'tiff', tif: 'tiff',
    gif: 'gif',
    pdf: 'pdf',
    docx: 'docx',
    xlsx: 'xlsx',
    pptx: 'pptx',
    odt: 'odt',
    ods: 'ods',
    odp: 'odp',
    md: 'md', markdown: 'md',
    html: 'html', htm: 'html',
    txt: 'txt',
    rtf: 'rtf',
    csv: 'csv',
    json: 'json',
    xml: 'xml',
    yaml: 'yaml', yml: 'yaml',
    toml: 'toml',
    tsv: 'tsv',
    ini: 'ini',
    env: 'env',
    plist: 'plist',
    mp3: 'mp3',
    wav: 'wav',
    ogg: 'ogg',
    flac: 'flac',
    m4a: 'm4a',
    aac: 'aac',
    mp4: 'mp4',
    webm: 'webm',
    mov: 'mov',
    avi: 'avi',
    mkv: 'mkv',
  };
  return formatMap[ext] || 'unknown';
}