import { useEffect, useRef, useState } from 'preact/hooks';
import type { Plus2Dict, Plus2ToolId } from '../../data/i18n-plus2';
import type { UIDict } from '../../data/i18n';
import {
  formatBytes, fileStem, snapRotation, clampCropPercents, rectFromPercentCrop,
  moveItem, type CropPercents,
} from '../../lib/pdfEngine';

interface Props { toolId: Plus2ToolId; ui: UIDict; plus: Plus2Dict }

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

async function renderPage(pdf: Awaited<ReturnType<Awaited<ReturnType<typeof loadPdfJs>>['getDocument']>['promise']>, pageNum: number, rotation: number, targetW: number): Promise<string> {
  const page = await pdf.getPage(pageNum);
  const base = page.getViewport({ scale: 1, rotation });
  const scale = targetW / Math.max(1, base.width);
  const viewport = page.getViewport({ scale, rotation });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas.toDataURL('image/jpeg', 0.75);
}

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

function shell(children: preact.ComponentChildren, footer: preact.ComponentChildren) {
  return (
    <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-4 shadow-[0_18px_40px_-24px_rgba(33,26,19,0.35)] sm:p-6">
      {children}
      {footer}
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

const primaryCls = 'mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent) px-6 text-base font-bold text-white hover:bg-(--color-accent-deep) disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto';
const smallBtn = 'inline-flex min-h-11 items-center justify-center rounded-full border border-(--color-line) bg-sheet px-3 text-sm font-semibold disabled:opacity-40';

/* ---------------- Organize pages ---------------- */

interface OrgEntry { uid: string; src: number; thumb: string }

function OrganizePages({ ui, plus }: { ui: UIDict; plus: Plus2Dict }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [entries, setEntries] = useState<OrgEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const bytesRef = useRef<Uint8Array | null>(null);
  const uidRef = useRef(0);

  function nextUid() { uidRef.current += 1; return `p${uidRef.current}`; }

  async function onFile(f: File) {
    setError(''); setStatus(''); setEntries([]);
    setFileName(f.name); setFileSize(f.size);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      bytesRef.current = bytes;
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: bytes.slice().buffer as ArrayBuffer }).promise;
      const made: OrgEntry[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        made.push({ uid: nextUid(), src: i, thumb: await renderPage(pdf, i, 0, 220) });
      }
      setEntries(made);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  function clearAll() { setFileName(null); setEntries([]); bytesRef.current = null; setError(''); setStatus(''); }

  async function save() {
    setError(''); setStatus('');
    if (!bytesRef.current) { setError(ui.noFile); return; }
    if (entries.length === 0) { setError(plus.needOnePage); return; }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(bytesRef.current.slice());
      const out = await PDFDocument.create();
      for (const e of entries) {
        const [copied] = await out.copyPages(src, [e.src - 1]);
        out.addPage(copied);
      }
      const bytes = await out.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-organized.pdf`);
      setStatus(`${ui.done} (${entries.length} ${ui.pages})`);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)} onClear={clearAll} />
      {busy && entries.length === 0 && <p class="mt-4 text-sm text-(--color-ink-soft)" aria-live="polite">{plus.rendering}</p>}
      {entries.length > 0 && (
        <>
          <p class="mt-5 font-mono text-sm tabular-nums text-(--color-ink-soft)">{entries.length} {ui.pages}</p>
          <ul class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {entries.map((e, idx) => (
              <li
                key={e.uid}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(ev) => ev.preventDefault()}
                onDrop={(ev) => { ev.preventDefault(); if (dragIdx !== null) setEntries((prev) => moveItem(prev, dragIdx, idx)); setDragIdx(null); }}
                onDragEnd={() => setDragIdx(null)}
                class={`min-w-0 cursor-grab rounded-2xl border border-(--color-line) bg-sheet p-2 ${dragIdx === idx ? 'opacity-50' : ''}`}
              >
                <span class="relative block overflow-hidden rounded-lg bg-(--color-cream)">
                  <img src={e.thumb} alt={`${ui.pageWord} ${e.src}`} class="h-44 w-full object-contain" draggable={false} />
                  <span class="absolute top-1.5 left-1.5 rounded-md bg-(--color-inkbg) px-1.5 py-0.5 font-mono text-[11px] text-(--color-onink) tabular-nums">#{e.src}</span>
                  <span class="absolute top-1.5 right-1.5 rounded-md bg-sheet/90 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-(--color-ink)">{idx + 1}</span>
                </span>
                <span class="mt-2 flex flex-wrap justify-center gap-1.5">
                  <button type="button" aria-label={`${plus.moveLeft} · ${ui.pageWord} ${e.src}`} disabled={idx === 0} onClick={() => setEntries((p) => moveItem(p, idx, idx - 1))} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) disabled:opacity-35">‹</button>
                  <button type="button" aria-label={`${plus.moveRight} · ${ui.pageWord} ${e.src}`} disabled={idx === entries.length - 1} onClick={() => setEntries((p) => moveItem(p, idx, idx + 1))} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) disabled:opacity-35">›</button>
                  <button type="button" aria-label={`${plus.duplicate} · ${ui.pageWord} ${e.src}`} onClick={() => setEntries((p) => [...p.slice(0, idx + 1), { uid: nextUid(), src: e.src, thumb: e.thumb }, ...p.slice(idx + 1)])} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) text-base">⧉</button>
                  <button type="button" aria-label={`${plus.deletePage} · ${ui.pageWord} ${e.src}`} onClick={() => setEntries((p) => p.filter((x) => x.uid !== e.uid))} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) text-lg text-(--color-accent-text)">×</button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void save()} class={primaryCls}>
        {busy ? plus.rendering : plus.organizeBtn}
      </button>
    </>,
  );
}

/* ---------------- Rotate pages ---------------- */

function RotatePages({ ui, plus }: { ui: UIDict; plus: Plus2Dict }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [total, setTotal] = useState(0);
  const [rotations, setRotations] = useState<number[]>([]);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const bytesRef = useRef<Uint8Array | null>(null);

  async function renderAll(pdf: Awaited<ReturnType<Awaited<ReturnType<typeof loadPdfJs>>['getDocument']>['promise']>, rots: number[]) {
    const out: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) out.push(await renderPage(pdf, i, rots[i - 1] ?? 0, 220));
    setThumbs(out);
  }

  async function openPdf(bytes: Uint8Array) {
    const pdfjs = await loadPdfJs();
    return pdfjs.getDocument({ data: bytes.slice().buffer as ArrayBuffer }).promise;
  }

  async function onFile(f: File) {
    setError(''); setStatus(''); setThumbs([]); setRotations([]); setTotal(0);
    setFileName(f.name); setFileSize(f.size);
    setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      bytesRef.current = bytes;
      const pdf = await openPdf(bytes);
      const rots = Array<number>(pdf.numPages).fill(0);
      setTotal(pdf.numPages);
      setRotations(rots);
      await renderAll(pdf, rots);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function setRotation(idx: number, value: number) {
    const next = rotations.map((r, i) => (i === idx ? snapRotation(value) : r));
    setRotations(next);
    if (!bytesRef.current) return;
    try {
      const pdf = await openPdf(bytesRef.current);
      const thumb = await renderPage(pdf, idx + 1, next[idx], 220);
      setThumbs((prev) => prev.map((t, i) => (i === idx ? thumb : t)));
    } catch { setError(ui.invalidPdf); }
  }

  async function rotateAllTo(angle: number) {
    setError('');
    const next = rotations.map(() => snapRotation(angle));
    setRotations(next);
    if (!bytesRef.current) return;
    setBusy(true);
    try {
      const pdf = await openPdf(bytesRef.current);
      await renderAll(pdf, next);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function save() {
    setError(''); setStatus('');
    if (!bytesRef.current) { setError(ui.noFile); return; }
    setBusy(true);
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytesRef.current.slice());
      const pages = doc.getPages();
      pages.forEach((p, i) => {
        const orig = p.getRotation().angle;
        p.setRotation(degrees(snapRotation(orig + (rotations[i] ?? 0))));
      });
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-rotated.pdf`);
      setStatus(ui.done);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)} onClear={() => { setFileName(null); setThumbs([]); setRotations([]); setTotal(0); bytesRef.current = null; }} />
      {total > 0 && (
        <>
          <div class="mt-5 flex flex-wrap items-center gap-2">
            <p class="text-sm font-semibold">{plus.rotateAll}</p>
            {[90, 180, 270].map((a) => (
              <button key={a} type="button" disabled={busy} onClick={() => void rotateAllTo(a)} class={`${smallBtn} font-mono tabular-nums`}>{a}°</button>
            ))}
            <span class="font-mono text-sm text-(--color-ink-soft) tabular-nums">{total} {ui.pages}</span>
          </div>
          <ul class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {thumbs.map((thumb, idx) => (
              <li key={idx} class="min-w-0 rounded-2xl border border-(--color-line) bg-sheet p-2">
                <span class="relative block overflow-hidden rounded-lg bg-(--color-cream)">
                  <img src={thumb} alt={`${ui.pageWord} ${idx + 1}`} class="h-44 w-full object-contain" draggable={false} />
                  <span class="absolute top-1.5 left-1.5 rounded-md bg-(--color-inkbg) px-1.5 py-0.5 font-mono text-[11px] text-(--color-onink) tabular-nums">#{idx + 1}</span>
                  <span class="absolute top-1.5 right-1.5 rounded-md bg-sheet/90 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-(--color-ink)">{rotations[idx] ?? 0}°</span>
                </span>
                <span class="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  <button type="button" aria-label={`${plus.rotateCCW} · ${ui.pageWord} ${idx + 1}`} onClick={() => void setRotation(idx, (rotations[idx] ?? 0) - 90)} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) text-lg">↺</button>
                  <button type="button" aria-label={`${plus.rotateCW} · ${ui.pageWord} ${idx + 1}`} onClick={() => void setRotation(idx, (rotations[idx] ?? 0) + 90)} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) text-lg">↻</button>
                  <label class="sr-only" htmlFor={`rot-${idx}`}>{plus.rotation} · {ui.pageWord} {idx + 1}</label>
                  <select id={`rot-${idx}`} value={String(rotations[idx] ?? 0)} onChange={(e) => void setRotation(idx, Number(e.currentTarget.value))} className="min-h-11 rounded-full border border-(--color-line) bg-sheet px-2 font-mono text-sm tabular-nums">
                    {[0, 90, 180, 270].map((a) => <option key={a} value={a}>{a}°</option>)}
                  </select>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void save()} class={primaryCls}>
        {busy ? plus.rendering : plus.rotateBtn}
      </button>
    </>,
  );
}

/* ---------------- Crop pages ---------------- */

function CropPages({ ui, plus }: { ui: UIDict; plus: Plus2Dict }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState(0);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [preview, setPreview] = useState('');
  const [pageDims, setPageDims] = useState<{ w: number; h: number }>({ w: 612, h: 792 });
  const [crop, setCrop] = useState<CropPercents>({ left: 8, top: 8, right: 8, bottom: 8 });
  const [scope, setScope] = useState<'page' | 'all'>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const bytesRef = useRef<Uint8Array | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragEdgeRef = useRef<null | 'left' | 'right' | 'top' | 'bottom'>(null);

  async function openPdf(bytes: Uint8Array) {
    const pdfjs = await loadPdfJs();
    return pdfjs.getDocument({ data: bytes.slice().buffer as ArrayBuffer }).promise;
  }

  async function showPage(bytes: Uint8Array, n: number) {
    const pdf = await openPdf(bytes);
    const page = await pdf.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    setPageDims({ w: vp.width, h: vp.height });
    setPreview(await renderPage(pdf, n, 0, 560));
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
      const page = await pdf.getPage(1);
      const vp = page.getViewport({ scale: 1 });
      setPageDims({ w: vp.width, h: vp.height });
      setPreview(await renderPage(pdf, 1, 0, 560));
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

  function updateCrop(patch: Partial<CropPercents>) {
    setCrop((prev) => clampCropPercents({ ...prev, ...patch }));
  }

  function frac(e: PointerEvent) {
    const el = boxRef.current;
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
  }

  function onBoxDown(e: PointerEvent) {
    const { x, y } = frac(e);
    const dists: [string, number][] = [
      ['left', Math.abs(x - crop.left / 100)],
      ['right', Math.abs(x - (100 - crop.right) / 100)],
      ['top', Math.abs(y - crop.top / 100)],
      ['bottom', Math.abs(y - (100 - crop.bottom) / 100)],
    ];
    dists.sort((a, b) => a[1] - b[1]);
    if (dists[0][1] > 0.12) return;
    dragEdgeRef.current = dists[0][0] as 'left' | 'right' | 'top' | 'bottom';
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  function onBoxMove(e: PointerEvent) {
    const edge = dragEdgeRef.current;
    if (!edge) return;
    const { x, y } = frac(e);
    if (edge === 'left') updateCrop({ left: Math.round(x * 100) });
    else if (edge === 'right') updateCrop({ right: Math.round((1 - x) * 100) });
    else if (edge === 'top') updateCrop({ top: Math.round(y * 100) });
    else updateCrop({ bottom: Math.round((1 - y) * 100) });
  }

  function onBoxUp() { dragEdgeRef.current = null; }

  async function save() {
    setError(''); setStatus('');
    if (!bytesRef.current) { setError(ui.noFile); return; }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytesRef.current.slice());
      doc.getPages().forEach((p, i) => {
        if (scope === 'all' || i === pageNum - 1) {
          const mb = p.getMediaBox();
          const r = rectFromPercentCrop(mb.width, mb.height, crop);
          const x = mb.x + r.x;
          const y = mb.y + r.y;
          p.setCropBox(x, y, r.width, r.height);
          p.setMediaBox(x, y, r.width, r.height);
        }
      });
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), `${fileStem(fileName ?? 'document')}-cropped.pdf`);
      setStatus(ui.done);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  const rect = rectFromPercentCrop(pageDims.w, pageDims.h, crop);
  const sliders: [keyof CropPercents, string][] = [
    ['top', plus.marginTop], ['right', plus.marginRight], ['bottom', plus.marginBottom], ['left', plus.marginLeft],
  ];

  return shell(
    <>
      <FilePicker ui={ui} fileName={fileName} fileSize={fileSize} onFile={(f) => void onFile(f)} onClear={() => { setFileName(null); setPreview(''); setTotal(0); bytesRef.current = null; }} />
      {total > 0 && preview && (
        <>
          <div class="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" aria-label={plus.prevPage} disabled={pageNum <= 1 || busy} onClick={() => void gotoPage(pageNum - 1)} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) bg-sheet text-lg disabled:opacity-35">‹</button>
            <p class="font-mono text-sm tabular-nums text-(--color-ink-soft)">{ui.pageWord} {pageNum} / {total}</p>
            <button type="button" aria-label={plus.nextPage} disabled={pageNum >= total || busy} onClick={() => void gotoPage(pageNum + 1)} class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-(--color-line) bg-sheet text-lg disabled:opacity-35">›</button>
            <span class="ml-auto font-mono text-xs text-(--color-ink-soft) tabular-nums">{Math.round(rect.width)}×{Math.round(rect.height)} pt</span>
          </div>

          <div class="mt-4 flex justify-center">
            <div
              ref={boxRef}
              role="presentation"
              class="relative w-full max-w-xl touch-none overflow-hidden rounded-xl border border-(--color-line) bg-sheet select-none"
              onPointerDown={onBoxDown}
              onPointerMove={onBoxMove}
              onPointerUp={onBoxUp}
              onPointerCancel={onBoxUp}
            >
              <img src={preview} alt={`${ui.pageWord} ${pageNum}`} class="block w-full" draggable={false} />
              <div
                aria-hidden="true"
                class="pointer-events-none absolute border-2 border-(--color-accent)"
                style={{
                  left: `${crop.left}%`, top: `${crop.top}%`,
                  width: `${100 - crop.left - crop.right}%`, height: `${100 - crop.top - crop.bottom}%`,
                  boxShadow: '0 0 0 9999px rgba(33,26,19,0.45)',
                }}
              >
                <span class="absolute top-1/2 -left-[22px] h-11 w-11 -translate-y-1/2 rounded-full border-2 border-(--color-accent) bg-(--color-sheet)"></span>
                <span class="absolute top-1/2 -right-[22px] h-11 w-11 -translate-y-1/2 rounded-full border-2 border-(--color-accent) bg-(--color-sheet)"></span>
                <span class="absolute -top-[22px] left-1/2 h-11 w-11 -translate-x-1/2 rounded-full border-2 border-(--color-accent) bg-(--color-sheet)"></span>
                <span class="absolute -bottom-[22px] left-1/2 h-11 w-11 -translate-x-1/2 rounded-full border-2 border-(--color-accent) bg-(--color-sheet)"></span>
              </div>
            </div>
          </div>
          <p class="mt-2 text-center text-xs text-(--color-ink-soft)">{plus.dragHint}</p>

          <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {sliders.map(([key, label]) => (
              <label key={key} class="block">
                <span class="flex justify-between text-sm font-semibold">
                  <span>{label}</span>
                  <span class="font-mono tabular-nums">{crop[key]}%</span>
                </span>
                <input type="range" min={0} max={40} step={1} value={crop[key]} aria-label={label}
                  onInput={(e) => updateCrop({ [key]: Number(e.currentTarget.value) } as Partial<CropPercents>)}
                  className="mt-1 block min-h-11 w-full accent-(--color-accent)" />
              </label>
            ))}
          </div>

          <div class="mt-3 flex flex-wrap items-center gap-2">
            <div class="flex flex-wrap gap-2" role="radiogroup" aria-label={plus.cropBtn}>
              <button type="button" role="radio" aria-checked={scope === 'all'} onClick={() => setScope('all')} class={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${scope === 'all' ? 'bg-(--color-accent) text-white' : 'border border-(--color-line) bg-sheet'}`}>{plus.cropAllPages}</button>
              <button type="button" role="radio" aria-checked={scope === 'page'} onClick={() => setScope('page')} class={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${scope === 'page' ? 'bg-(--color-accent) text-white' : 'border border-(--color-line) bg-sheet'}`}>{plus.cropThisPage}</button>
            </div>
            <button type="button" onClick={() => setCrop({ left: 0, top: 0, right: 0, bottom: 0 })} class={`${smallBtn} ml-auto`}>{plus.resetCrop}</button>
          </div>
        </>
      )}
    </>,
    <>
      <StatusBlock error={error} status={status} />
      <button type="button" disabled={busy || !fileName} onClick={() => void save()} class={primaryCls}>
        {busy ? plus.rendering : plus.cropBtn}
      </button>
    </>,
  );
}

export default function PageTools({ toolId, ui, plus }: Props) {
  useEffect(() => { /* thumbnails render on file selection */ }, []);
  if (toolId === 'organizepages') return <OrganizePages ui={ui} plus={plus} />;
  if (toolId === 'rotatepages') return <RotatePages ui={ui} plus={plus} />;
  return <CropPages ui={ui} plus={plus} />;
}
