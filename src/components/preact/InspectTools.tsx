import { useEffect, useRef, useState } from 'preact/hooks';
import type { Plus4Dict, Plus4ToolId } from '../../data/i18n-plus4';
import type { UIDict } from '../../data/i18n';
import type { Locale } from '../../data/tools-registry';
import {
  formatBytes, fileStem, savingsPercent, cleanMetadata, pdfVersionFromHeader,
  pageSizeLabel, toGrayscaleValue, clampRange, type MetadataRecord,
} from '../../lib/pdfEngine';

interface Props { toolId: Plus4ToolId; ui: UIDict; plus: Plus4Dict; locale: Locale }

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

type PdfDoc = Awaited<ReturnType<Awaited<ReturnType<typeof loadPdfJs>>['getDocument']>['promise']>;

async function openPdf(bytes: Uint8Array): Promise<PdfDoc> {
  const pdfjs = await loadPdfJs();
  return pdfjs.getDocument({ data: bytes.slice().buffer as ArrayBuffer }).promise;
}

async function renderPageCanvas(pdf: PdfDoc, pageNum: number, targetW: number): Promise<HTMLCanvasElement> {
  const page = await pdf.getPage(pageNum);
  const base = page.getViewport({ scale: 1 });
  const scale = targetW / Math.max(1, base.width);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas;
}

function cloneCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = src.width;
  out.height = src.height;
  const ctx = out.getContext('2d');
  if (ctx) ctx.drawImage(src, 0, 0);
  return out;
}

function applyGrayscale(canvas: HTMLCanvasElement, contrast: number, bw: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = toGrayscaleValue(d[i], d[i + 1], d[i + 2], contrast, bw);
    d[i] = v; d[i + 1] = v; d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}

function pillCls(active: boolean) {
  return `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${active ? 'bg-(--color-accent) text-white' : 'border border-(--color-line) bg-sheet text-(--color-ink)'}`;
}
const primaryCls = 'mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent) px-6 text-base font-bold text-white hover:bg-(--color-accent-deep) disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto';
const inputCls = 'mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-4 text-base';

function FilePicker({ ui, fileName, fileSize, onFile, onClear }: {
  ui: UIDict; fileName: string | null; fileSize: number;
  onFile: (f: File) => void; onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div role="presentation" aria-hidden="true" class="rounded-2xl border-2 border-dashed border-(--color-line) bg-(--color-cream) px-4 py-8 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer?.files?.[0]; if (f) onFile(f); }}>
        <p class="font-display text-xl font-semibold">{ui.dropSingle}</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-(--color-ink-soft)">{ui.dropHint}</p>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only" aria-label={ui.browse}
          onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) onFile(f); e.currentTarget.value = ''; }} />
        <button type="button" onClick={() => inputRef.current?.click()} class="mt-4 inline-flex min-h-11 items-center rounded-full bg-(--color-inkbg) px-6 text-sm font-semibold text-(--color-onink) hover:bg-(--color-accent-deep)">
          {ui.browse}
        </button>
        <p class="mt-3 text-xs font-semibold tracking-wide text-(--color-savings-text) uppercase">{ui.localBadge}</p>
      </div>
      {fileName && (
        <div class="mt-4 flex min-w-0 items-center gap-2 rounded-xl border border-(--color-line) bg-sheet px-3 py-2">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 font-display text-sm font-bold text-(--color-accent-text)" aria-hidden="true">PDF</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium" title={fileName}>{fileName}</span>
            <span class="block font-mono text-xs text-(--color-ink-soft) tabular-nums">{formatBytes(fileSize)}</span>
          </span>
          <button type="button" aria-label={`${ui.remove}: ${fileName}`} onClick={onClear} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg">×</button>
        </div>
      )}
    </div>
  );
}

function StatusBlock({ error, status }: { error: string; status: string }) {
  return (
    <>
      {error && <p role="alert" class="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-medium text-(--color-accent-text)">{error}</p>}
      {status && !error && <p aria-live="polite" class="mt-4 rounded-xl bg-savings/10 px-4 py-3 text-sm font-medium text-(--color-savings-text)">{status}</p>}
    </>
  );
}

function shell(children: preact.ComponentChildren, footer: preact.ComponentChildren) {
  return (
    <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-4 shadow-[0_18px_40px_-24px_rgba(33,26,19,0.35)] sm:p-6">
      {children}
      {footer}
    </div>
  );
}

function fmtDate(d: Date | undefined, locale: Locale, notSet: string): string {
  if (!d || Number.isNaN(d.getTime())) return notSet;
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(d);
  } catch {
    return d.toISOString();
  }
}

/* ---------------- Metadata editor ---------------- */

const EMPTY_META: MetadataRecord = { title: '', author: '', subject: '', creator: '', keywords: '', producer: '' };

function MetadataEditor({ ui, plus, locale }: { ui: UIDict; plus: Plus4Dict; locale: Locale }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [fields, setFields] = useState<MetadataRecord>({ ...EMPTY_META });
  const [dates, setDates] = useState<{ created: string; modified: string }>({ created: '', modified: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const bytesRef = useRef<Uint8Array | null>(null);

  async function onFile(f: File) {
    setError(''); setStatus(''); setFields({ ...EMPTY_META });
    setFileName(f.name); setFileSize(f.size);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      bytesRef.current = bytes;
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytes.slice());
      setFields({
        title: doc.getTitle() ?? '',
        author: doc.getAuthor() ?? '',
        subject: doc.getSubject() ?? '',
        creator: doc.getCreator() ?? '',
        keywords: doc.getKeywords() ?? '',
        producer: doc.getProducer() ?? '',
      });
      setDates({
        created: fmtDate(doc.getCreationDate(), locale, plus.notSet),
        modified: fmtDate(doc.getModificationDate(), locale, plus.notSet),
      });
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function save() {
    setError(''); setStatus('');
    if (!bytesRef.current) { setError(ui.noFile); return; }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytesRef.current.slice());
      const clean = cleanMetadata(fields);
      doc.setTitle(clean.title);
      doc.setAuthor(clean.author);
      doc.setSubject(clean.subject);
      doc.setCreator(clean.creator);
      doc.setKeywords(clean.keywords ? clean.keywords.split(',').map((s) => s.trim()).filter(Boolean) : []);
      doc.setProducer(clean.producer);
      doc.setModificationDate(new Date());
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-metadata.pdf`);
      setStatus(ui.done);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  const fieldDefs: [keyof MetadataRecord, string][] = [
    ['title', plus.fieldTitle], ['author', plus.fieldAuthor], ['subject', plus.fieldSubject],
    ['creator', plus.fieldCreator], ['keywords', plus.fieldKeywords], ['producer', plus.fieldProducer],
  ];

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)}
        onClear={() => { setFileName(null); setFields({ ...EMPTY_META }); bytesRef.current = null; }} />
      {fileName && (
        <>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            {fieldDefs.map(([key, label]) => (
              <label key={key} class="block min-w-0">
                <span class="text-sm font-semibold">{label}</span>
                <input type="text" value={fields[key]} maxLength={300} autoComplete="off"
                  onInput={(e) => setFields((prev) => ({ ...prev, [key]: e.currentTarget.value }))}
                  className={inputCls} />
              </label>
            ))}
          </div>
          <p class="mt-3 font-mono text-xs text-(--color-ink-soft) tabular-nums">
            {plus.createdLabel}: {dates.created || plus.notSet} · {plus.modifiedLabel}: {dates.modified || plus.notSet}
          </p>
          <button type="button" onClick={() => setFields({ ...EMPTY_META })}
            class="mt-4 inline-flex min-h-11 items-center rounded-full border border-accent/40 bg-sheet px-4 text-sm font-semibold text-(--color-accent-text)">
            {plus.wipeAll}
          </button>
        </>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void save()} class={primaryCls}>
        {busy ? plus.rendering : plus.saveMetaBtn}
      </button>
    </>,
  );
}

/* ---------------- Grayscale converter ---------------- */

function GrayscaleConverter({ ui, plus }: { ui: UIDict; plus: Plus4Dict }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [mode, setMode] = useState<'gray' | 'bw'>('gray');
  const [contrast, setContrast] = useState(0);
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [result, setResult] = useState<{ before: number; after: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const bytesRef = useRef<Uint8Array | null>(null);
  const firstCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const src = firstCanvasRef.current;
    if (!src) { setAfter(''); return; }
    const processed = cloneCanvas(src);
    applyGrayscale(processed, contrast, mode === 'bw');
    setAfter(processed.toDataURL('image/jpeg', 0.85));
  }, [mode, contrast, before]);

  async function onFile(f: File) {
    setError(''); setStatus(''); setResult(null); setBefore(''); setAfter('');
    firstCanvasRef.current = null;
    setFileName(f.name); setFileSize(f.size);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      bytesRef.current = bytes;
      const pdf = await openPdf(bytes);
      const canvas = await renderPageCanvas(pdf, 1, 520);
      firstCanvasRef.current = canvas;
      setBefore(canvas.toDataURL('image/jpeg', 0.85));
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function convert() {
    setError(''); setStatus(''); setResult(null);
    if (!bytesRef.current) { setError(ui.noFile); return; }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const pdf = await openPdf(bytesRef.current);
      const out = await PDFDocument.create();
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min(2, 2000 / Math.max(1, base.width));
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas unavailable');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        applyGrayscale(canvas, contrast, mode === 'bw');
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('render'))), 'image/jpeg', 0.85));
        const embedded = await out.embedJpg(await blob.arrayBuffer());
        const newPage = out.addPage([base.width, base.height]);
        newPage.drawImage(embedded, { x: 0, y: 0, width: base.width, height: base.height });
      }
      const bytes = await out.save({ useObjectStreams: true });
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-grayscale.pdf`);
      setResult({ before: fileSize, after: bytes.byteLength });
      setStatus(ui.done);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)}
        onClear={() => { setFileName(null); setBefore(''); setAfter(''); setResult(null); firstCanvasRef.current = null; bytesRef.current = null; }} />
      {fileName && (
        <>
          <div class="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label={plus.grayBtn}>
            <button type="button" role="radio" aria-checked={mode === 'gray'} onClick={() => setMode('gray')} class={pillCls(mode === 'gray')}>{plus.grayMode}</button>
            <button type="button" role="radio" aria-checked={mode === 'bw'} onClick={() => setMode('bw')} class={pillCls(mode === 'bw')}>{plus.bwMode}</button>
          </div>
          <label class="mt-4 block max-w-md">
            <span class="flex justify-between text-sm font-semibold">
              <span>{plus.contrastLabel}</span>
              <span class="font-mono tabular-nums">{contrast > 0 ? `+${contrast}` : contrast}</span>
            </span>
            <input type="range" min={-60} max={60} step={1} value={contrast} aria-label={plus.contrastLabel}
              onInput={(e) => setContrast(clampRange(Number(e.currentTarget.value), -60, 60, 0))}
              className="mt-1 block min-h-11 w-full accent-(--color-accent)" />
          </label>
          {result && (
            <p class="mt-3 rounded-xl bg-savings/10 px-4 py-3 font-mono text-sm tabular-nums text-(--color-savings-text)" aria-live="polite">
              {ui.before}: {formatBytes(result.before)} → {ui.after}: {formatBytes(result.after)} · {ui.saved}: {savingsPercent(result.before, result.after)}%
            </p>
          )}
          {before && (
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <figure class="min-w-0">
                <figcaption class="mb-1.5 text-sm font-semibold">{ui.before}</figcaption>
                <img src={before} alt={ui.before} className="w-full rounded-xl border border-(--color-line) bg-sheet" draggable={false} />
              </figure>
              <figure class="min-w-0">
                <figcaption class="mb-1.5 text-sm font-semibold">{ui.after}</figcaption>
                {after ? (
                  <img src={after} alt={ui.after} className="w-full rounded-xl border border-(--color-line) bg-sheet" draggable={false} />
                ) : (
                  <div class="flex min-h-40 items-center justify-center rounded-xl border border-(--color-line) bg-sheet text-sm text-(--color-ink-soft)">{plus.rendering}</div>
                )}
              </figure>
            </div>
          )}
        </>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void convert()} class={primaryCls}>
        {busy ? plus.rendering : plus.grayBtn}
      </button>
    </>,
  );
}

/* ---------------- PDF Inspector ---------------- */

interface Report {
  size: number;
  pages: number;
  version: string | null;
  sizes: { label: string; dims: string; count: number }[];
  firstLabel: string;
  meta: MetadataRecord;
  created: string;
  modified: string;
}

function PdfInspector({ ui, plus, locale }: { ui: UIDict; plus: Plus4Dict; locale: Locale }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onFile(f: File) {
    setError(''); setReport(null);
    setFileName(f.name);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const version = pdfVersionFromHeader(new TextDecoder('iso-8859-1').decode(bytes.slice(0, 2048)));
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytes.slice());
      const pages = doc.getPages();
      const groups = new Map<string, { label: string; dims: string; count: number }>();
      for (const p of pages) {
        const w = Math.round(p.getWidth());
        const h = Math.round(p.getHeight());
        const key = `${w}x${h}`;
        const existing = groups.get(key);
        if (existing) existing.count += 1;
        else groups.set(key, { label: pageSizeLabel(p.getWidth(), p.getHeight()), dims: `${w}×${h} pt`, count: 1 });
      }
      const first = pages[0];
      setReport({
        size: f.size,
        pages: pages.length,
        version,
        sizes: [...groups.values()].sort((a, b) => b.count - a.count),
        firstLabel: first ? pageSizeLabel(first.getWidth(), first.getHeight()) : plus.notSet,
        meta: {
          title: doc.getTitle() ?? '',
          author: doc.getAuthor() ?? '',
          subject: doc.getSubject() ?? '',
          creator: doc.getCreator() ?? '',
          keywords: doc.getKeywords() ?? '',
          producer: doc.getProducer() ?? '',
        },
        created: fmtDate(doc.getCreationDate(), locale, plus.notSet),
        modified: fmtDate(doc.getModificationDate(), locale, plus.notSet),
      });
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  const metaRows: [string, string][] = report ? [
    [plus.fieldTitle, report.meta.title],
    [plus.fieldAuthor, report.meta.author],
    [plus.fieldSubject, report.meta.subject],
    [plus.fieldCreator, report.meta.creator],
    [plus.fieldKeywords, report.meta.keywords],
    [plus.fieldProducer, report.meta.producer],
    [plus.createdLabel, report.created],
    [plus.modifiedLabel, report.modified],
  ] : [];

  const rowCls = 'flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-(--color-line) py-2.5 last:border-0';

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={report?.size ?? 0} onFile={(f) => void onFile(f)}
        onClear={() => { setFileName(null); setReport(null); setError(''); }} />
      {busy && <p class="mt-4 text-sm text-(--color-ink-soft)" aria-live="polite">{plus.rendering}</p>}
      {error && <p role="alert" class="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-medium text-(--color-accent-text)">{error}</p>}
      {report && (
        <div class="mt-5 grid gap-6 lg:grid-cols-2">
          <div class="min-w-0 rounded-2xl border border-(--color-line) bg-sheet p-5">
            <div class={rowCls}>
              <dt class="text-sm font-semibold">{plus.fileSizeLabel}</dt>
              <dd class="font-mono text-sm tabular-nums">{formatBytes(report.size)}</dd>
            </div>
            <div class={rowCls}>
              <dt class="text-sm font-semibold">{plus.pageCountLabel}</dt>
              <dd class="font-mono text-sm tabular-nums">{report.pages}</dd>
            </div>
            <div class={rowCls}>
              <dt class="text-sm font-semibold">{plus.pdfVersionLabel}</dt>
              <dd class="font-mono text-sm tabular-nums">{report.version ?? plus.notSet}</dd>
            </div>
            <div class={rowCls}>
              <dt class="text-sm font-semibold">{plus.firstPageLabel}</dt>
              <dd class="font-mono text-sm tabular-nums">{report.firstLabel}</dd>
            </div>
            <div class="pt-3">
              <dt class="text-sm font-semibold">{plus.pageSizesLabel}</dt>
              <dd class="mt-2 flex flex-wrap gap-2">
                {report.sizes.map((s) => (
                  <span key={s.label + s.dims} class="inline-flex min-h-8 items-center rounded-full border border-(--color-line) bg-(--color-cream) px-3 font-mono text-xs tabular-nums">
                    {s.label} · {s.count} {ui.pages} · {s.dims}
                  </span>
                ))}
              </dd>
            </div>
          </div>
          <div class="min-w-0 rounded-2xl border border-(--color-line) bg-sheet p-5">
            <h3 class="font-display text-lg font-bold">{plus.metadataLabel}</h3>
            <dl class="mt-2">
              {metaRows.map(([label, value]) => (
                <div key={label} class={rowCls}>
                  <dt class="text-sm font-semibold">{label}</dt>
                  <dd class={`min-w-0 max-w-[60%] truncate text-right font-mono text-sm tabular-nums ${value ? 'text-(--color-ink)' : 'text-(--color-ink-soft)'}`} title={value || plus.notSet}>
                    {value || plus.notSet}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </>,
    <></>,
  );
}

export default function InspectTools({ toolId, ui, plus, locale }: Props) {
  if (toolId === 'pdfmetadata') return <MetadataEditor ui={ui} plus={plus} locale={locale} />;
  if (toolId === 'grayscalepdf') return <GrayscaleConverter ui={ui} plus={plus} />;
  return <PdfInspector ui={ui} plus={plus} locale={locale} />;
}
