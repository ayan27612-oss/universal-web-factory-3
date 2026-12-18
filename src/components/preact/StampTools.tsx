import { useEffect, useRef, useState } from 'preact/hooks';
import type { Plus3Dict, Plus3ToolId } from '../../data/i18n-plus3';
import type { UIDict } from '../../data/i18n';
import {
  formatBytes, fileStem, clampOpacity, clampRange, clampStartNumber,
  formatPageNumber, pageNumberPoint, rotatedStart, tileCenters, centeredRect,
  toWinAnsi, type PageNumFormat, type PageNumPosition,
} from '../../lib/pdfEngine';
import { loadSettings, saveSettings } from '../../lib/storage';

interface Props { toolId: Plus3ToolId; ui: UIDict; plus: Plus3Dict }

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

async function renderPage(pdf: PdfDoc, pageNum: number, targetW: number): Promise<string> {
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
  return canvas.toDataURL('image/jpeg', 0.8);
}

async function openPdf(bytes: Uint8Array): Promise<PdfDoc> {
  const pdfjs = await loadPdfJs();
  return pdfjs.getDocument({ data: bytes.slice().buffer as ArrayBuffer }).promise;
}

function pillCls(active: boolean) {
  return `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${active ? 'bg-(--color-accent) text-white' : 'border border-(--color-line) bg-sheet text-(--color-ink)'}`;
}
const primaryCls = 'mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent) px-6 text-base font-bold text-white hover:bg-(--color-accent-deep) disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto';
const sliderCls = 'mt-1 block min-h-11 w-full accent-(--color-accent)';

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

function trimCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = src.getContext('2d');
  if (!ctx) return src;
  const { width, height } = src;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return src;
  const pad = 6;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad); maxY = Math.min(height - 1, maxY + pad);
  const out = document.createElement('canvas');
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  const octx = out.getContext('2d');
  if (!octx) return src;
  octx.drawImage(src, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

async function imageBytes(url: string): Promise<Uint8Array> {
  if (url.startsWith('data:')) {
    const b64 = url.split(',')[1] ?? '';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  const res = await fetch(url);
  return new Uint8Array(await res.arrayBuffer());
}

interface SigImage { url: string; w: number; h: number }

/* ---------------- Sign PDF ---------------- */

function SignPdf({ ui, plus }: { ui: UIDict; plus: Plus3Dict }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [preview, setPreview] = useState('');
  const [tab, setTab] = useState<'draw' | 'type' | 'upload'>('draw');
  const [drawSig, setDrawSig] = useState<SigImage | null>(null);
  const [typeSig, setTypeSig] = useState<SigImage | null>(null);
  const [uploadSig, setUploadSig] = useState<SigImage | null>(null);
  const [typedName, setTypedName] = useState('');
  const [pos, setPos] = useState({ x: 0.5, y: 0.75 });
  const [sizePct, setSizePct] = useState(34);
  const [scope, setScope] = useState<'page' | 'all'>('page');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const bytesRef = useRef<Uint8Array | null>(null);
  const drawRef = useRef<HTMLCanvasElement>(null);
  const typeRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const draggingRef = useRef(false);
  const uploadUrlRef = useRef<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const activeSig = tab === 'draw' ? drawSig : tab === 'type' ? typeSig : uploadSig;

  useEffect(() => {
    const canvas = typeRef.current;
    if (!canvas || tab !== 'type') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const name = typedName.trim();
    if (!name) { setTypeSig(null); return; }
    ctx.fillStyle = '#1c2430';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 68px "Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
    ctx.fillText(name, canvas.width / 2, canvas.height / 2);
    const trimmed = trimCanvas(canvas);
    setTypeSig({ url: trimmed.toDataURL('image/png'), w: trimmed.width, h: trimmed.height });
  }, [typedName, tab]);

  function canvasPoint(e: PointerEvent) {
    const canvas = drawRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  function drawStart(e: PointerEvent) {
    const canvas = drawRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawingRef.current = true;
    canvas.setPointerCapture?.(e.pointerId);
    const p = canvasPoint(e);
    ctx.strokeStyle = '#1c2430';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
  }
  function drawMove(e: PointerEvent) {
    if (!drawingRef.current) return;
    const ctx = drawRef.current?.getContext('2d');
    if (!ctx) return;
    const p = canvasPoint(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  function drawEnd() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = drawRef.current;
    if (!canvas) return;
    const trimmed = trimCanvas(canvas);
    setDrawSig({ url: trimmed.toDataURL('image/png'), w: trimmed.width, h: trimmed.height });
  }
  function clearDraw() {
    const canvas = drawRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawSig(null);
  }

  async function onUploadSig(f: File) {
    setError('');
    if (f.type !== 'image/png' && !/\.png$/i.test(f.name)) { setError(plus.needSignature); return; }
    if (uploadUrlRef.current) URL.revokeObjectURL(uploadUrlRef.current);
    const url = URL.createObjectURL(f);
    uploadUrlRef.current = url;
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
      setUploadSig({ url, w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
    } catch { setError(plus.needSignature); }
  }

  async function showPage(bytes: Uint8Array, n: number) {
    const pdf = await openPdf(bytes);
    setPreview(await renderPage(pdf, n, 560));
  }

  async function onFile(f: File) {
    setError(''); setStatus(''); setPreview(''); setTotal(0); setPageNum(1);
    setFileName(f.name); setFileSize(f.size);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      bytesRef.current = bytes;
      const pdf = await openPdf(bytes);
      setTotal(pdf.numPages);
      setPreview(await renderPage(pdf, 1, 560));
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function gotoPage(n: number) {
    const target = Math.max(1, Math.min(total, n));
    setPageNum(target);
    if (bytesRef.current) {
      setBusy(true);
      try { await showPage(bytesRef.current, target); } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
    }
  }

  function placeFromEvent(e: PointerEvent) {
    const el = previewRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({
      x: clampRange(((e.clientX - r.left) / r.width) * 100, 3, 97, 50) / 100,
      y: clampRange(((e.clientY - r.top) / r.height) * 100, 3, 97, 50) / 100,
    });
  }

  async function save() {
    setError(''); setStatus('');
    if (!bytesRef.current) { setError(ui.noFile); return; }
    if (!activeSig) { setError(plus.needSignature); return; }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytesRef.current.slice());
      const embedded = await doc.embedPng(await imageBytes(activeSig.url));
      doc.getPages().forEach((p, i) => {
        if (scope === 'all' || i === pageNum - 1) {
          const pw = p.getWidth();
          const ph = p.getHeight();
          const bw = (pw * sizePct) / 100;
          const bh = bw * (activeSig.h / Math.max(1, activeSig.w));
          const r = centeredRect(pos.x, pos.y, pw, ph, bw, bh);
          p.drawImage(embedded, { x: r.x, y: r.y, width: r.width, height: r.height });
        }
      });
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-signed.pdf`);
      setStatus(ui.done);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  const tabs: ['draw' | 'type' | 'upload', string][] = [['draw', plus.drawTab], ['type', plus.typeTab], ['upload', plus.uploadTab]];

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)} onClear={() => { setFileName(null); setPreview(''); setTotal(0); bytesRef.current = null; }} />

      <div class="mt-5">
        <div class="flex flex-wrap gap-2" role="radiogroup" aria-label={plus.signBtn}>
          {tabs.map(([v, label]) => (
            <button key={v} type="button" role="radio" aria-checked={tab === v} onClick={() => setTab(v)} class={pillCls(tab === v)}>{label}</button>
          ))}
        </div>

        {tab === 'draw' && (
          <div class="mt-3">
            <canvas ref={drawRef} width={560} height={170} aria-label={plus.drawTab}
              className="block h-44 w-full touch-none rounded-2xl border border-(--color-line) bg-sheet"
              onPointerDown={drawStart} onPointerMove={drawMove} onPointerUp={drawEnd} onPointerCancel={drawEnd} />
            <div class="mt-2 flex flex-wrap items-center gap-2">
              <p class="text-xs text-(--color-ink-soft)">{plus.drawHint}</p>
              <button type="button" onClick={clearDraw} class="ml-auto inline-flex min-h-11 items-center rounded-full border border-(--color-line) bg-sheet px-4 text-sm font-semibold">{plus.clearSig}</button>
            </div>
          </div>
        )}

        {tab === 'type' && (
          <div class="mt-3">
            <label class="block max-w-md">
              <span class="text-sm font-semibold">{plus.typeNameLabel}</span>
              <input type="text" value={typedName} maxLength={48} autoComplete="off"
                onInput={(e) => setTypedName(e.currentTarget.value)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-4 text-base" />
            </label>
            <canvas ref={typeRef} width={640} height={170} aria-hidden="true" className="mt-3 block h-24 w-full max-w-md rounded-2xl border border-(--color-line) bg-sheet" />
          </div>
        )}

        {tab === 'upload' && (
          <div class="mt-3">
            <label class="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-(--color-inkbg) px-5 text-sm font-semibold text-(--color-onink) hover:bg-(--color-accent-deep)">
              {plus.uploadSig}
              <input type="file" accept="image/png,.png" className="sr-only"
                onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void onUploadSig(f); e.currentTarget.value = ''; }} />
            </label>
            {uploadSig && <img src={uploadSig.url} alt="" className="mt-3 h-24 rounded-xl border border-(--color-line) bg-sheet object-contain p-2" />}
          </div>
        )}
      </div>

      {total > 0 && preview && (
        <>
          <div class="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" aria-label={plus.prevPage} disabled={pageNum <= 1 || busy} onClick={() => void gotoPage(pageNum - 1)} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) bg-sheet text-lg disabled:opacity-35">‹</button>
            <p class="font-mono text-sm tabular-nums text-(--color-ink-soft)">{ui.pageWord} {pageNum} / {total}</p>
            <button type="button" aria-label={plus.nextPage} disabled={pageNum >= total || busy} onClick={() => void gotoPage(pageNum + 1)} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) bg-sheet text-lg disabled:opacity-35">›</button>
            <div class="ml-auto flex flex-wrap gap-2" role="radiogroup" aria-label={plus.signBtn}>
              <button type="button" role="radio" aria-checked={scope === 'page'} onClick={() => setScope('page')} class={pillCls(scope === 'page')}>{plus.applyPage}</button>
              <button type="button" role="radio" aria-checked={scope === 'all'} onClick={() => setScope('all')} class={pillCls(scope === 'all')}>{plus.applyAll}</button>
            </div>
          </div>

          <div class="mt-4 flex justify-center">
            <div
              ref={previewRef}
              role="presentation"
              class="relative w-full max-w-xl touch-none overflow-hidden rounded-xl border border-(--color-line) bg-sheet select-none"
              onPointerDown={(e) => { draggingRef.current = true; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); placeFromEvent(e); }}
              onPointerMove={(e) => { if (draggingRef.current) placeFromEvent(e); }}
              onPointerUp={() => { draggingRef.current = false; }}
              onPointerCancel={() => { draggingRef.current = false; }}
            >
              <img src={preview} alt={`${ui.pageWord} ${pageNum}`} class="block w-full" draggable={false} />
              {activeSig && (
                <img
                  src={activeSig.url}
                  alt=""
                  draggable={false}
                  class="absolute cursor-grab"
                  style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%`, width: `${sizePct}%`, transform: 'translate(-50%,-50%)' }}
                />
              )}
            </div>
          </div>
          <p class="mt-2 text-center text-xs text-(--color-ink-soft)">{plus.positionHint}</p>

          <label class="mx-auto mt-3 block max-w-xl">
            <span class="flex justify-between text-sm font-semibold">
              <span>{plus.sigSizeLabel}</span>
              <span class="font-mono tabular-nums">{sizePct}%</span>
            </span>
            <input type="range" min={12} max={70} step={1} value={sizePct} aria-label={plus.sigSizeLabel}
              onInput={(e) => setSizePct(clampRange(Number(e.currentTarget.value), 12, 70, 34))} className={sliderCls} />
          </label>
        </>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void save()} class={primaryCls}>
        {busy ? plus.rendering : plus.signBtn}
      </button>
    </>,
  );
}

/* ---------------- Watermark ---------------- */

function WatermarkPdf({ ui, plus }: { ui: UIDict; plus: Plus3Dict }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [preview, setPreview] = useState('');
  const [pageDims, setPageDims] = useState({ w: 612, h: 792 });
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [text, setText] = useState(plus.wmTextDefault);
  const [fontSize, setFontSize] = useState(48);
  const [opacityPct, setOpacityPct] = useState(25);
  const [angle, setAngle] = useState(-30);
  const [placement, setPlacement] = useState<'center' | 'tile'>('center');
  const [imgPct, setImgPct] = useState(45);
  const [wmImage, setWmImage] = useState<{ url: string; w: number; h: number; file: File } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const bytesRef = useRef<Uint8Array | null>(null);
  const wmUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const s = loadSettings();
    if (s.wmAngle !== undefined) setAngle(clampRange(s.wmAngle, -90, 90, -30));
    if (s.wmOpacity !== undefined) setOpacityPct(clampRange(s.wmOpacity, 5, 100, 25));
  }, []);

  async function onFile(f: File) {
    setError(''); setStatus(''); setPreview('');
    setFileName(f.name); setFileSize(f.size);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      bytesRef.current = bytes;
      const pdf = await openPdf(bytes);
      const page = await pdf.getPage(1);
      const vp = page.getViewport({ scale: 1 });
      setPageDims({ w: vp.width, h: vp.height });
      setPreview(await renderPage(pdf, 1, 560));
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function onWmImage(f: File) {
    setError('');
    if (!/^image\/(png|jpeg)$/.test(f.type) && !/\.(png|jpe?g)$/i.test(f.name)) { setError(plus.needWmImage); return; }
    if (wmUrlRef.current) URL.revokeObjectURL(wmUrlRef.current);
    const url = URL.createObjectURL(f);
    wmUrlRef.current = url;
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
      setWmImage({ url, w: img.naturalWidth || 1, h: img.naturalHeight || 1, file: f });
    } catch { setError(plus.needWmImage); }
  }

  async function save() {
    setError(''); setStatus('');
    if (!bytesRef.current) { setError(ui.noFile); return; }
    if (mode === 'text' && !text.trim()) { setError(plus.needWmText); return; }
    if (mode === 'image' && !wmImage) { setError(plus.needWmImage); return; }
    setBusy(true);
    saveSettings({ wmAngle: angle, wmOpacity: opacityPct });
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytesRef.current.slice());
      const opacity = clampOpacity(opacityPct / 100);
      const gray = rgb(0.55, 0.55, 0.55);
      if (mode === 'text') {
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        const safe = toWinAnsi(text.trim());
        const tw = font.widthOfTextAtSize(safe, fontSize);
        const th = fontSize * 0.72;
        for (const page of doc.getPages()) {
          const pw = page.getWidth();
          const ph = page.getHeight();
          const centers = placement === 'center'
            ? [{ x: pw / 2, y: ph / 2 }]
            : tileCenters(pw, ph, tw * 1.6 + 90, fontSize * 4.2);
          for (const c of centers) {
            const start = rotatedStart(c.x, c.y, tw, th, angle);
            page.drawText(safe, { x: start.x, y: start.y, size: fontSize, font, color: gray, opacity, rotate: degrees(angle) });
          }
        }
      } else if (wmImage) {
        const embedded = wmImage.file.type === 'image/jpeg' || /\.jpe?g$/i.test(wmImage.file.name)
          ? await doc.embedJpg(await wmImage.file.arrayBuffer())
          : await doc.embedPng(await wmImage.file.arrayBuffer());
        for (const page of doc.getPages()) {
          const pw = page.getWidth();
          const ph = page.getHeight();
          const iw = (pw * imgPct) / 100;
          const ih = iw * (embedded.height / Math.max(1, embedded.width));
          const centers = placement === 'center'
            ? [{ x: pw / 2, y: ph / 2 }]
            : tileCenters(pw, ph, iw * 1.7, ih * 2.1);
          for (const c of centers) {
            const start = rotatedStart(c.x, c.y, iw, ih, angle);
            page.drawImage(embedded, { x: start.x, y: start.y, width: iw, height: ih, opacity, rotate: degrees(angle) });
          }
        }
      }
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-watermarked.pdf`);
      setStatus(ui.done);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  const previewScale = 560 / Math.max(1, pageDims.w);
  const wmOpacityCss = clampOpacity(opacityPct / 100);
  const wmTextStyle = {
    fontSize: `${Math.max(8, fontSize * previewScale)}px`,
    opacity: wmOpacityCss,
    transform: `rotate(${angle}deg)`,
  };

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)} onClear={() => { setFileName(null); setPreview(''); bytesRef.current = null; }} />

      <div class="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label={plus.watermarkBtn}>
        <button type="button" role="radio" aria-checked={mode === 'text'} onClick={() => setMode('text')} class={pillCls(mode === 'text')}>{plus.modeText}</button>
        <button type="button" role="radio" aria-checked={mode === 'image'} onClick={() => setMode('image')} class={pillCls(mode === 'image')}>{plus.modeImage}</button>
      </div>

      {mode === 'text' ? (
        <label class="mt-3 block max-w-md">
          <span class="text-sm font-semibold">{plus.wmTextLabel}</span>
          <input type="text" value={text} maxLength={60} onInput={(e) => setText(e.currentTarget.value)}
            className="mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-4 text-base" />
        </label>
      ) : (
        <div class="mt-3">
          <label class="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-(--color-inkbg) px-5 text-sm font-semibold text-(--color-onink) hover:bg-(--color-accent-deep)">
            {plus.uploadWm}
            <input type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" className="sr-only"
              onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void onWmImage(f); e.currentTarget.value = ''; }} />
          </label>
          {wmImage && <img src={wmImage.url} alt="" className="mt-3 h-20 rounded-xl border border-(--color-line) bg-sheet object-contain p-2" />}
        </div>
      )}

      <div class="mt-4 grid gap-4 sm:grid-cols-3">
        {mode === 'text' ? (
          <label class="block">
            <span class="flex justify-between text-sm font-semibold"><span>{plus.fontSizeLabel}</span><span class="font-mono tabular-nums">{fontSize}pt</span></span>
            <input type="range" min={12} max={120} step={1} value={fontSize} aria-label={plus.fontSizeLabel} onInput={(e) => setFontSize(clampRange(Number(e.currentTarget.value), 12, 120, 48))} className={sliderCls} />
          </label>
        ) : (
          <label class="block">
            <span class="flex justify-between text-sm font-semibold"><span>{plus.imgSizeLabel}</span><span class="font-mono tabular-nums">{imgPct}%</span></span>
            <input type="range" min={10} max={120} step={1} value={imgPct} aria-label={plus.imgSizeLabel} onInput={(e) => setImgPct(clampRange(Number(e.currentTarget.value), 10, 120, 45))} className={sliderCls} />
          </label>
        )}
        <label class="block">
          <span class="flex justify-between text-sm font-semibold"><span>{plus.opacityLabel}</span><span class="font-mono tabular-nums">{opacityPct}%</span></span>
          <input type="range" min={5} max={100} step={1} value={opacityPct} aria-label={plus.opacityLabel} onInput={(e) => setOpacityPct(clampRange(Number(e.currentTarget.value), 5, 100, 25))} className={sliderCls} />
        </label>
        <label class="block">
          <span class="flex justify-between text-sm font-semibold"><span>{plus.angleLabel}</span><span class="font-mono tabular-nums">{angle}°</span></span>
          <input type="range" min={-90} max={90} step={1} value={angle} aria-label={plus.angleLabel} onInput={(e) => setAngle(clampRange(Number(e.currentTarget.value), -90, 90, -30))} className={sliderCls} />
        </label>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-2">
        <p class="text-sm font-semibold">{plus.placementLabel}</p>
        <div class="flex flex-wrap gap-2" role="radiogroup" aria-label={plus.placementLabel}>
          <button type="button" role="radio" aria-checked={placement === 'center'} onClick={() => setPlacement('center')} class={pillCls(placement === 'center')}>{plus.placeCenter}</button>
          <button type="button" role="radio" aria-checked={placement === 'tile'} onClick={() => setPlacement('tile')} class={pillCls(placement === 'tile')}>{plus.placeTile}</button>
        </div>
      </div>

      {preview && (
        <div class="mt-4 flex justify-center">
          <div class="relative w-full max-w-xl overflow-hidden rounded-xl border border-(--color-line) bg-sheet">
            <img src={preview} alt={`${ui.pageWord} 1`} class="block w-full" draggable={false} />
            {placement === 'center' ? (
              mode === 'text' ? (
                <span aria-hidden="true" class="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-bold whitespace-nowrap text-[#8c8c8c]" style={wmTextStyle}>{text || ' '}</span>
              ) : wmImage ? (
                <img src={wmImage.url} alt="" aria-hidden="true" draggable={false}
                  class="pointer-events-none absolute top-1/2 left-1/2"
                  style={{ width: `${imgPct}%`, opacity: wmOpacityCss, transform: `translate(-50%,-50%) rotate(${angle}deg)` }} />
              ) : null
            ) : (
              <div aria-hidden="true" class="pointer-events-none absolute inset-0 flex flex-wrap content-center items-center justify-center gap-x-10 gap-y-12 p-6">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  mode === 'text' ? (
                    <span key={i} class="font-bold whitespace-nowrap text-[#8c8c8c]" style={wmTextStyle}>{text || ' '}</span>
                  ) : wmImage ? (
                    <img key={i} src={wmImage.url} alt="" draggable={false} style={{ width: '26%', opacity: wmOpacityCss, transform: `rotate(${angle}deg)` }} />
                  ) : null
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void save()} class={primaryCls}>
        {busy ? plus.rendering : plus.watermarkBtn}
      </button>
    </>,
  );
}

/* ---------------- Page numbers ---------------- */

function PageNumbers({ ui, plus }: { ui: UIDict; plus: Plus3Dict }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [total, setTotal] = useState(0);
  const [preview, setPreview] = useState('');
  const [pageDims, setPageDims] = useState({ w: 612, h: 792 });
  const [position, setPosition] = useState<PageNumPosition>('bottom-center');
  const [format, setFormat] = useState<PageNumFormat>('pageOf');
  const [startStr, setStartStr] = useState('1');
  const [fontSize, setFontSize] = useState(11);
  const [margin, setMargin] = useState(36);
  const [skipFirst, setSkipFirst] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const bytesRef = useRef<Uint8Array | null>(null);

  useEffect(() => {
    const s = loadSettings();
    const positions: PageNumPosition[] = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];
    if (s.pnPosition && (positions as string[]).includes(s.pnPosition)) setPosition(s.pnPosition as PageNumPosition);
    if (s.pnFormat === 'plain' || s.pnFormat === 'slash' || s.pnFormat === 'pageOf') setFormat(s.pnFormat);
    if (s.pnFont) setFontSize(clampRange(s.pnFont, 8, 24, 11));
    if (s.pnMargin) setMargin(clampRange(s.pnMargin, 12, 72, 36));
    if (s.pnSkipFirst) setSkipFirst(true);
  }, []);

  async function renderPreview(bytes: Uint8Array, skip: boolean, tot: number) {
    const pdf = await openPdf(bytes);
    const n = skip && tot > 1 ? 2 : 1;
    const page = await pdf.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    setPageDims({ w: vp.width, h: vp.height });
    setPreview(await renderPage(pdf, n, 560));
  }

  async function onFile(f: File) {
    setError(''); setStatus(''); setPreview(''); setTotal(0);
    setFileName(f.name); setFileSize(f.size);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      bytesRef.current = bytes;
      const pdf = await openPdf(bytes);
      setTotal(pdf.numPages);
      await renderPreview(bytes, skipFirst, pdf.numPages);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function toggleSkip(v: boolean) {
    setSkipFirst(v);
    saveSettings({ pnSkipFirst: v });
    if (bytesRef.current && total > 0) {
      try { await renderPreview(bytesRef.current, v, total); } catch { setError(ui.invalidPdf); }
    }
  }

  async function save() {
    setError(''); setStatus('');
    if (!bytesRef.current) { setError(ui.noFile); return; }
    setBusy(true);
    saveSettings({ pnPosition: position, pnFormat: format, pnFont: fontSize, pnMargin: margin, pnSkipFirst: skipFirst });
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytesRef.current.slice());
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const start = clampStartNumber(Number(startStr));
      const pages = doc.getPages();
      pages.forEach((p, i) => {
        if (skipFirst && i === 0) return;
        const label = formatPageNumber(format, start + i, pages.length, toWinAnsi(ui.pageWord), toWinAnsi(plus.ofWord));
        const tw = font.widthOfTextAtSize(label, fontSize);
        const pt = pageNumberPoint(position, p.getWidth(), p.getHeight(), margin, tw, fontSize);
        p.drawText(label, { x: pt.x, y: pt.y, size: fontSize, font, color: rgb(0.36, 0.32, 0.28) });
      });
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-numbered.pdf`);
      setStatus(ui.done);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  const start = clampStartNumber(Number(startStr));
  const previewNum = skipFirst ? start + 1 : start;
  const previewLabel = total > 0 || fileName ? formatPageNumber(format, previewNum, Math.max(total, 1), ui.pageWord, plus.ofWord) : '';
  const previewScale = 560 / Math.max(1, pageDims.w);
  const leftPct = (margin / pageDims.w) * 100;
  const topPct = (margin / pageDims.h) * 100;
  const posStyle: Record<string, string | number | undefined> = {
    top: position.startsWith('top') ? `${topPct}%` : undefined,
    bottom: position.startsWith('bottom') ? `${topPct}%` : undefined,
    left: position.endsWith('left') ? `${leftPct}%` : position.endsWith('right') ? `${100 - leftPct}%` : '50%',
    transform: `translate(${position.endsWith('center') ? '-50%' : position.endsWith('right') ? '-100%' : '0'},-50%)`,
    fontSize: `${Math.max(8, fontSize * previewScale)}px`,
  };

  const positions: [PageNumPosition, string][] = [
    ['top-left', plus.posTopLeft], ['top-center', plus.posTopCenter], ['top-right', plus.posTopRight],
    ['bottom-left', plus.posBottomLeft], ['bottom-center', plus.posBottomCenter], ['bottom-right', plus.posBottomRight],
  ];
  const formats: [PageNumFormat, string][] = [
    ['plain', plus.fmtPlain], ['slash', plus.fmtSlash], ['pageOf', plus.fmtPageOf],
  ];

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)} onClear={() => { setFileName(null); setPreview(''); setTotal(0); bytesRef.current = null; }} />

      {fileName && (
        <>
          <div class="mt-5">
            <p class="text-sm font-semibold">{plus.positionLabel}</p>
            <div class="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={plus.positionLabel}>
              {positions.map(([v, label]) => (
                <button key={v} type="button" role="radio" aria-checked={position === v} onClick={() => { setPosition(v); saveSettings({ pnPosition: v }); }} class={pillCls(position === v)}>{label}</button>
              ))}
            </div>
          </div>

          <div class="mt-4">
            <p class="text-sm font-semibold">{plus.formatLabel}</p>
            <div class="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={plus.formatLabel}>
              {formats.map(([v, label]) => (
                <button key={v} type="button" role="radio" aria-checked={format === v} onClick={() => { setFormat(v); saveSettings({ pnFormat: v }); }} class={pillCls(format === v)}>{label}</button>
              ))}
            </div>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-3">
            <label class="block">
              <span class="text-sm font-semibold">{plus.startLabel}</span>
              <input type="number" min={1} max={9999} inputMode="numeric" value={startStr}
                onInput={(e) => setStartStr(e.currentTarget.value.replace(/[^\d]/g, '').slice(0, 4))}
                onBlur={() => setStartStr(String(clampStartNumber(Number(startStr))))}
                className="mt-1 block min-h-11 w-full rounded-xl border border-(--color-line) bg-sheet px-4 font-mono text-base tabular-nums" />
            </label>
            <label class="block">
              <span class="flex justify-between text-sm font-semibold"><span>{plus.fontSizeLabel}</span><span class="font-mono tabular-nums">{fontSize}pt</span></span>
              <input type="range" min={8} max={24} step={1} value={fontSize} aria-label={plus.fontSizeLabel} onInput={(e) => setFontSize(clampRange(Number(e.currentTarget.value), 8, 24, 11))} className={sliderCls} />
            </label>
            <label class="block">
              <span class="flex justify-between text-sm font-semibold"><span>{plus.marginLabel}</span><span class="font-mono tabular-nums">{margin}pt</span></span>
              <input type="range" min={12} max={72} step={1} value={margin} aria-label={plus.marginLabel} onInput={(e) => setMargin(clampRange(Number(e.currentTarget.value), 12, 72, 36))} className={sliderCls} />
            </label>
          </div>

          <label class="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={skipFirst} onChange={(e) => void toggleSkip(e.currentTarget.checked)} className="h-5 w-5 accent-(--color-accent)" />
            {plus.skipFirst}
          </label>

          {preview && (
            <div class="mt-4 flex justify-center">
              <div class="relative w-full max-w-xl overflow-hidden rounded-xl border border-(--color-line) bg-sheet">
                <img src={preview} alt={`${ui.pageWord} ${skipFirst ? 2 : 1}`} class="block w-full" draggable={false} />
                <span aria-hidden="true" class="pointer-events-none absolute font-mono text-(--color-ink-soft) tabular-nums" style={posStyle}>{previewLabel}</span>
              </div>
            </div>
          )}
        </>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void save()} class={primaryCls}>
        {busy ? plus.rendering : plus.pageNumBtn}
      </button>
    </>,
  );
}

export default function StampTools({ toolId, ui, plus }: Props) {
  if (toolId === 'signpdf') return <SignPdf ui={ui} plus={plus} />;
  if (toolId === 'watermarkpdf') return <WatermarkPdf ui={ui} plus={plus} />;
  return <PageNumbers ui={ui} plus={plus} />;
}
