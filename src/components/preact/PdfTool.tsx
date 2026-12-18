import { useEffect, useRef, useState } from 'preact/hooks';
import type { UIDict } from '../../data/i18n';
import type { ToolId } from '../../data/tools-registry';
import {
  formatBytes, savingsPercent, parsePageRanges, flattenRanges, remainingPages,
  presetById, COMPRESS_PRESETS, clampDpi, clampQuality, fileStem,
} from '../../lib/pdfEngine';
import { loadSettings, saveSettings } from '../../lib/storage';

interface UiFile { id: string; name: string; size: number; file: File; pageCount: number | null }
interface OutImage { name: string; blob: Blob; url: string; page: number }

interface Props { toolId: ToolId; ui: UIDict }

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = '/workers/pdf.worker.min.mjs';
  return pdfjs;
}

async function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('render failed'))), type, quality);
  });
}

export default function PdfTool({ toolId, ui }: Props) {
  const [files, setFiles] = useState<UiFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [rangeInput, setRangeInput] = useState('1-3, 5');
  const [removeInput, setRemoveInput] = useState('2');
  const [splitMode, setSplitMode] = useState('ranges');
  const [preset, setPreset] = useState('balanced');
  const [result, setResult] = useState<{ before: number; after: number } | null>(null);
  const [dpi, setDpi] = useState(150);
  const [imgFormat, setImgFormat] = useState('png');
  const [quality, setQuality] = useState(85);
  const [images, setImages] = useState<OutImage[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = loadSettings();
    if (s.preset) setPreset(s.preset);
    if (s.dpi) setDpi(clampDpi(s.dpi));
    if (s.format) setImgFormat(s.format);
    if (s.quality) setQuality(clampQuality(s.quality));
    if (s.splitMode) setSplitMode(s.splitMode);
  }, []);

  const single = toolId !== 'merge';

  async function addFiles(list: FileList | File[]) {
    setError('');
    const incoming = Array.from(list).filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    if (incoming.length === 0) { setError(ui.invalidPdf); return; }
    const { PDFDocument } = await import('pdf-lib');
    const loaded: UiFile[] = [];
    for (const file of incoming) {
      try {
        const doc = await PDFDocument.load(await file.arrayBuffer());
        loaded.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: file.name, size: file.size, file, pageCount: doc.getPageCount() });
      } catch {
        setError(ui.invalidPdf);
      }
    }
    if (loaded.length) {
      setFiles((prev) => (single ? loaded.slice(-1) : [...prev, ...loaded]));
      setResult(null);
      setImages((prev) => { prev.forEach((i) => URL.revokeObjectURL(i.url)); return []; });
    }
  }

  function move(idx: number, dir: -1 | 1) {
    setFiles((prev) => {
      const next = [...prev];
      const j = idx + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });
  }

  async function runMerge() {
    setError(''); setStatus('');
    if (files.length < 2) { setError(ui.needTwo); return; }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const out = await PDFDocument.create();
      for (const f of files) {
        const src = await PDFDocument.load(await f.file.arrayBuffer());
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), 'welovepdf-merged.pdf');
      const total = files.reduce((a, f) => a + (f.pageCount ?? 0), 0);
      setStatus(`${ui.mergedOk} (${total} ${ui.pages})`);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function runSplit() {
    setError(''); setStatus('');
    const f = files[0];
    if (!f) { setError(ui.noFile); return; }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(await f.file.arrayBuffer());
      const total = src.getPageCount();
      const stem = fileStem(f.name);
      async function docFor(pages1: number[]) {
        const d = await PDFDocument.create();
        const copied = await d.copyPages(src, pages1.map((p) => p - 1));
        copied.forEach((p) => d.addPage(p));
        return new Blob([(await d.save()).slice().buffer as ArrayBuffer], { type: 'application/pdf' });
      }
      if (splitMode === 'extract') {
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();
        for (let p = 1; p <= total; p++) zip.file(`${stem}-page-${p}.pdf`, await docFor([p]));
        downloadBlob(await zip.generateAsync({ type: 'blob' }), `${stem}-pages.zip`);
      } else if (splitMode === 'remove') {
        const remove = flattenRanges(parsePageRanges(removeInput, total));
        const kept = remainingPages(total, remove);
        if (kept.length === 0) throw new Error('No pages left after removal.');
        downloadBlob(await docFor(kept), `${stem}-reduced.pdf`);
      } else {
        const ranges = parsePageRanges(rangeInput, total);
        if (ranges.length === 1) {
          downloadBlob(await docFor(ranges[0]), `${stem}-pages-${ranges[0][0]}-${ranges[0][ranges[0].length - 1]}.pdf`);
        } else {
          const JSZip = (await import('jszip')).default;
          const zip = new JSZip();
          ranges.forEach((r) => {
            // filled below sequentially to keep memory sane
          });
          for (const r of ranges) zip.file(`${stem}-pages-${r[0]}-${r[r.length - 1]}.pdf`, await docFor(r));
          downloadBlob(await zip.generateAsync({ type: 'blob' }), `${stem}-split.zip`);
        }
      }
      setStatus(ui.done);
    } catch (e) { setError(e instanceof Error ? e.message : ui.invalidPdf); } finally { setBusy(false); }
  }

  async function runCompress() {
    setError(''); setStatus(''); setResult(null);
    const f = files[0];
    if (!f) { setError(ui.noFile); return; }
    setBusy(true);
    saveSettings({ preset });
    try {
      const p = presetById(preset);
      const pdfjs = await loadPdfJs();
      const { PDFDocument } = await import('pdf-lib');
      const data = await f.file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data }).promise;
      const out = await PDFDocument.create();
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: p.renderScale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas unavailable');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const jpg = await canvasToBlob(canvas, 'image/jpeg', p.jpegQuality);
        const embedded = await out.embedJpg(await jpg.arrayBuffer());
        const newPage = out.addPage([base.width, base.height]);
        newPage.drawImage(embedded, { x: 0, y: 0, width: base.width, height: base.height });
      }
      const bytes = await out.save({ useObjectStreams: true });
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(f.name)}-compressed.pdf`);
      setResult({ before: f.size, after: bytes.byteLength });
      setStatus(ui.done);
    } catch (e) { setError(e instanceof Error ? e.message : ui.invalidPdf); } finally { setBusy(false); }
  }

  async function runImages() {
    setError(''); setStatus('');
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setImages([]);
    const f = files[0];
    if (!f) { setError(ui.noFile); return; }
    setBusy(true);
    saveSettings({ dpi, format: imgFormat, quality });
    try {
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: await f.file.arrayBuffer() }).promise;
      const scale = clampDpi(dpi) / 72;
      const mime = imgFormat === 'jpg' ? 'image/jpeg' : 'image/png';
      const ext = imgFormat === 'jpg' ? 'jpg' : 'png';
      const stem = fileStem(f.name);
      const made: OutImage[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas unavailable');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await canvasToBlob(canvas, mime, clampQuality(quality) / 100);
        made.push({ name: `${stem}-page-${i}.${ext}`, blob, url: URL.createObjectURL(blob), page: i });
      }
      setImages(made);
      if (made.length === 1) downloadBlob(made[0].blob, made[0].name);
      setStatus(`${ui.done} (${made.length})`);
    } catch (e) { setError(e instanceof Error ? e.message : ui.invalidPdf); } finally { setBusy(false); }
  }

  async function downloadAllZip() {
    if (!images.length) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    images.forEach((i) => zip.file(i.name, i.blob));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'welovepdf-images.zip');
  }

  const totalPages = files.reduce((a, f) => a + (f.pageCount ?? 0), 0);
  const primary = toolId === 'merge' ? runMerge : toolId === 'split' ? runSplit : toolId === 'compress' ? runCompress : runImages;
  const primaryLabel = toolId === 'merge' ? ui.mergeBtn : toolId === 'split' ? ui.splitBtn : toolId === 'compress' ? ui.compressBtn : ui.convertBtn;

  return (
    <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-4 shadow-[0_18px_40px_-24px_rgba(33,26,19,0.35)] sm:p-6">
      <div
        role="presentation"
        aria-hidden="true"
        class={`rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${dragOver ? 'border-(--color-accent) bg-(--color-paper)' : 'border-(--color-line) bg-(--color-cream)'}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer) void addFiles(e.dataTransfer.files); }}
      >
        <p class="font-display text-xl font-semibold text-(--color-ink)">{single ? ui.dropSingle : ui.dropTitle}</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-(--color-ink-soft)">{ui.dropHint}</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple={!single}
          className="sr-only"
          aria-label={ui.browse}
          onChange={(e) => {
            const t = e.currentTarget;
            if (t.files) void addFiles(t.files);
            t.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          class="mt-4 inline-flex min-h-11 items-center rounded-full bg-(--color-inkbg) px-6 text-sm font-semibold text-(--color-onink) transition hover:bg-(--color-accent-deep)"
        >
          {single ? ui.browse : ui.addFiles}
        </button>
        <p class="mt-3 text-xs font-semibold tracking-wide text-(--color-savings-text) uppercase">{ui.localBadge}</p>
      </div>

      {files.length > 0 && (
        <div class="mt-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm font-semibold text-(--color-ink)">
              {ui.yourFiles}: <span class="font-mono tabular-nums">{files.length}</span>
              {toolId === 'merge' && <> · <span class="font-mono tabular-nums">{totalPages}</span> {ui.totalPages}</>}
              {single && files[0].pageCount != null && (
                <> · <span class="font-mono tabular-nums">{files[0].pageCount}</span> {ui.pageInfo}</>
              )}
            </p>
            <button type="button" onClick={() => { setFiles([]); setResult(null); setImages([]); }} class="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-(--color-accent-text) hover:bg-(--color-paper)">
              {ui.clear}
            </button>
          </div>
          <ul class="mt-2 divide-y divide-(--color-line)">
            {files.map((f, idx) => (
              <li key={f.id} class="flex min-w-0 items-center gap-2 py-2.5">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 font-display text-sm font-bold text-(--color-accent-text)" aria-hidden="true">PDF</span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-medium text-(--color-ink)" title={f.name}>{f.name}</span>
                  <span class="block font-mono text-xs text-(--color-ink-soft) tabular-nums">
                    {formatBytes(f.size)}{f.pageCount != null ? ` · ${f.pageCount} ${ui.pages}` : ''}
                  </span>
                </span>
                {toolId === 'merge' && (
                  <>
                    <button type="button" aria-label={`${ui.moveUp}: ${f.name}`} disabled={idx === 0} onClick={() => move(idx, -1)} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg disabled:opacity-35">↑</button>
                    <button type="button" aria-label={`${ui.moveDown}: ${f.name}`} disabled={idx === files.length - 1} onClick={() => move(idx, 1)} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg disabled:opacity-35">↓</button>
                  </>
                )}
                <button type="button" aria-label={`${ui.remove}: ${f.name}`} onClick={() => setFiles((p) => p.filter((x) => x.id !== f.id))} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg">×</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {toolId === 'split' && files.length > 0 && (
        <div class="mt-5 space-y-4">
          <div class="flex flex-wrap gap-2" role="radiogroup" aria-label={ui.splitBtn}>
            {([['ranges', ui.modeRanges], ['extract', ui.modeExtract], ['remove', ui.modeRemove]] as const).map(([v, label]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={splitMode === v}
                onClick={() => { setSplitMode(v); saveSettings({ splitMode: v }); }}
                class={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${splitMode === v ? 'bg-(--color-accent) text-white' : 'border border-(--color-line) bg-sheet text-(--color-ink)'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {splitMode === 'ranges' && (
            <label class="block">
              <span class="text-sm font-semibold text-(--color-ink)">{ui.rangeLabel}</span>
              <input
                type="text"
                value={rangeInput}
                inputMode="text"
                onInput={(e) => setRangeInput(e.currentTarget.value)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-4 font-mono text-base tabular-nums"
              />
              <span class="mt-1 block text-xs text-(--color-ink-soft)">{ui.rangeHint}</span>
            </label>
          )}
          {splitMode === 'remove' && (
            <label class="block">
              <span class="text-sm font-semibold text-(--color-ink)">{ui.removeLabel}</span>
              <input
                type="text"
                value={removeInput}
                onInput={(e) => setRemoveInput(e.currentTarget.value)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-4 font-mono text-base tabular-nums"
              />
              <span class="mt-1 block text-xs text-(--color-ink-soft)">{ui.rangeHint}</span>
            </label>
          )}
        </div>
      )}

      {toolId === 'compress' && files.length > 0 && (
        <div class="mt-5">
          <p class="text-sm font-semibold text-(--color-ink)">{ui.presetLabel}</p>
          <div class="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={ui.presetLabel}>
            {COMPRESS_PRESETS.map((p) => {
              const label = p.id === 'strong' ? ui.presetStrong : p.id === 'light' ? ui.presetLight : ui.presetBalanced;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={preset === p.id}
                  onClick={() => { setPreset(p.id); saveSettings({ preset: p.id }); }}
                  class={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${preset === p.id ? 'bg-(--color-accent) text-white' : 'border border-(--color-line) bg-sheet text-(--color-ink)'}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p class="mt-2 text-xs text-(--color-ink-soft)">{ui.presetHint}</p>
          {result && (
            <p class="mt-3 rounded-xl bg-savings/10 px-4 py-3 font-mono text-sm tabular-nums text-(--color-savings-text)" aria-live="polite">
              {ui.before}: {formatBytes(result.before)} → {ui.after}: {formatBytes(result.after)} · {ui.saved}: {savingsPercent(result.before, result.after)}%
            </p>
          )}
        </div>
      )}

      {toolId === 'images' && files.length > 0 && (
        <div class="mt-5 grid gap-4 sm:grid-cols-3">
          <label class="block">
            <span class="text-sm font-semibold text-(--color-ink)">{ui.dpiLabel}</span>
            <select
              value={String(dpi)}
              onChange={(e) => { const v = clampDpi(Number(e.currentTarget.value)); setDpi(v); saveSettings({ dpi: v }); }}
              className="mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-3 text-base"
            >
              {[72, 150, 200, 300].map((d) => <option key={d} value={d}>{d} DPI</option>)}
            </select>
          </label>
          <label class="block">
            <span class="text-sm font-semibold text-(--color-ink)">{ui.formatLabel}</span>
            <select
              value={imgFormat}
              onChange={(e) => { setImgFormat(e.currentTarget.value); saveSettings({ format: e.currentTarget.value }); }}
              className="mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-3 text-base"
            >
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
            </select>
          </label>
          <label class="block">
            <span class="flex justify-between text-sm font-semibold text-(--color-ink)">
              <span>{ui.qualityLabel}</span>
              <span class="font-mono tabular-nums">{quality}%</span>
            </span>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              disabled={imgFormat === 'png'}
              onInput={(e) => setQuality(clampQuality(Number(e.currentTarget.value)))}
              className="mt-3 block min-h-11 w-full accent-(--color-accent)"
            />
          </label>
        </div>
      )}

      {images.length > 0 && (
        <div class="mt-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm font-semibold text-(--color-ink)">{images.length} {imgFormat.toUpperCase()}</p>
            {images.length > 1 && (
              <button type="button" onClick={() => void downloadAllZip()} class="inline-flex min-h-11 items-center rounded-full bg-(--color-savings) px-5 text-sm font-semibold text-white hover:bg-(--color-savings-deep)">
                {ui.downloadAll}
              </button>
            )}
          </div>
          <ul class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((img) => (
              <li key={img.name} class="min-w-0 rounded-xl border border-(--color-line) bg-sheet p-2">
                <img src={img.url} alt={`${ui.pageWord} ${img.page}`} class="h-36 w-full rounded-lg object-contain" />
                <button
                  type="button"
                  onClick={() => downloadBlob(img.blob, img.name)}
                  class="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-(--color-inkbg) px-3 text-xs font-semibold text-(--color-onink)"
                >
                  {ui.download} · {img.page}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" class="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-medium text-(--color-accent-text)">{error}</p>
      )}
      {status && !error && (
        <p aria-live="polite" class="mt-4 rounded-xl bg-savings/10 px-4 py-3 text-sm font-medium text-(--color-savings-text)">{status}</p>
      )}

      <button
        type="button"
        disabled={busy || files.length === 0}
        onClick={() => void primary()}
        class="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent) px-6 text-base font-bold text-white transition hover:bg-(--color-accent-deep) disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
      >
        {busy ? ui.working : primaryLabel}
      </button>
    </div>
  );
}
