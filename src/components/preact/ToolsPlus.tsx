import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { PlusDict, PlusToolId } from '../../data/i18n-plus';
import type { UIDict } from '../../data/i18n';
import {
  formatBytes, fileStem, pageSizeFor, fitRect, clampMargin, MARGIN_OPTIONS,
  parseMarkdown, parseInline, wrapWords, toWinAnsi, type InlineSeg, type PageSizeMode,
} from '../../lib/pdfEngine';
import { loadSettings, saveSettings } from '../../lib/storage';

interface Props { toolId: PlusToolId; ui: UIDict; plus: PlusDict }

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

function pillCls(active: boolean) {
  return `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${active ? 'bg-(--color-accent) text-white' : 'border border-(--color-line) bg-sheet text-(--color-ink)'}`;
}

/* ---------------- Images to PDF ---------------- */

interface ImgItem { id: string; file: File; url: string; width: number; height: number }

function ImagesToPdf({ ui, plus }: { ui: UIDict; plus: PlusDict }) {
  const [items, setItems] = useState<ImgItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [sizeMode, setSizeMode] = useState<PageSizeMode>('a4');
  const [margin, setMargin] = useState(24);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = loadSettings();
    if (s.pageSize === 'a4' || s.pageSize === 'letter' || s.pageSize === 'fit') setSizeMode(s.pageSize);
    if (s.margin !== undefined) setMargin(clampMargin(s.margin));
  }, []);

  async function addFiles(list: FileList | File[]) {
    setError('');
    const incoming = Array.from(list).filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name));
    if (!incoming.length) { setError(plus.invalidImage); return; }
    const loaded: ImgItem[] = [];
    for (const file of incoming) {
      const url = URL.createObjectURL(file);
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        loaded.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, file, url, width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
      } catch {
        URL.revokeObjectURL(url);
        setError(plus.invalidImage);
      }
    }
    if (loaded.length) setItems((prev) => [...prev, ...loaded]);
  }

  function removeAt(idx: number) {
    setItems((prev) => {
      const next = [...prev];
      const [gone] = next.splice(idx, 1);
      if (gone) URL.revokeObjectURL(gone.url);
      return next;
    });
  }

  function move(from: number, to: number) {
    setItems((prev) => {
      if (from === to || from < 0 || to < 0 || from >= prev.length || to >= prev.length) return prev;
      const next = [...prev];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  }

  function clearAll() {
    items.forEach((i) => URL.revokeObjectURL(i.url));
    setItems([]);
    setError(''); setStatus('');
  }

  async function create() {
    setError(''); setStatus('');
    if (!items.length) { setError(plus.addImageFirst); return; }
    setBusy(true);
    saveSettings({ pageSize: sizeMode, margin });
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      for (const item of items) {
        let embedded;
        const type = item.file.type;
        if (type === 'image/jpeg' || /\.jpe?g$/i.test(item.file.name)) {
          embedded = await doc.embedJpg(await item.file.arrayBuffer());
        } else if (type === 'image/png' || /\.png$/i.test(item.file.name)) {
          embedded = await doc.embedPng(await item.file.arrayBuffer());
        } else {
          // WebP: transcode locally via canvas (pdf-lib cannot embed WebP directly)
          const img = new Image();
          img.src = item.url;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('canvas unavailable');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('webp'))), 'image/png'));
          embedded = await doc.embedPng(await blob.arrayBuffer());
        }
        const pg = pageSizeFor(sizeMode, embedded.width, embedded.height);
        const page = doc.addPage([pg.w, pg.h]);
        const r = fitRect(pg.w, pg.h, embedded.width, embedded.height, margin);
        page.drawImage(embedded, { x: r.x, y: r.y, width: r.width, height: r.height });
      }
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), 'welovepdf-images.pdf');
      setStatus(`${ui.done} (${items.length} ${plus.imagesWord})`);
    } catch { setError(plus.invalidImage); } finally { setBusy(false); }
  }

  const sizeOptions: [PageSizeMode, string][] = [['a4', plus.sizeA4], ['letter', plus.sizeLetter], ['fit', plus.sizeFit]];
  const marginOptions: [number, string][] = [[0, plus.marginNone], [24, plus.marginSmall], [48, plus.marginMedium]];

  return (
    <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-4 shadow-[0_18px_40px_-24px_rgba(33,26,19,0.35)] sm:p-6">
      <div
        role="presentation"
        aria-hidden="true"
        class="rounded-2xl border-2 border-dashed border-(--color-line) bg-(--color-cream) px-4 py-8 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); if (e.dataTransfer) void addFiles(e.dataTransfer.files); }}
      >
        <p class="font-display text-xl font-semibold">{plus.imgDropTitle}</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-(--color-ink-soft)">{plus.imgDropHint}</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple className="sr-only" aria-label={plus.imgAdd}
          onChange={(e) => { const t = e.currentTarget; if (t.files) void addFiles(t.files); t.value = ''; }} />
        <button type="button" onClick={() => inputRef.current?.click()} class="mt-4 inline-flex min-h-11 items-center rounded-full bg-(--color-inkbg) px-6 text-sm font-semibold text-(--color-onink) hover:bg-(--color-accent-deep)">
          {plus.imgAdd}
        </button>
        <p class="mt-3 text-xs font-semibold tracking-wide text-(--color-savings-text) uppercase">{ui.localBadge}</p>
      </div>

      {items.length > 0 && (
        <div class="mt-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm font-semibold">{items.length} {plus.imagesWord}</p>
            <button type="button" onClick={clearAll} class="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-(--color-accent-text) hover:bg-(--color-paper)">{ui.clear}</button>
          </div>
          <ul class="mt-2 divide-y divide-(--color-line)">
            {items.map((item, idx) => (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); if (dragIdx !== null) move(dragIdx, idx); setDragIdx(null); }}
                onDragEnd={() => setDragIdx(null)}
                class={`flex min-w-0 cursor-grab items-center gap-2 py-2.5 ${dragIdx === idx ? 'opacity-50' : ''}`}
              >
                <span aria-hidden="true" class="shrink-0 text-(--color-ink-soft)">⠿</span>
                <img src={item.url} alt="" class="h-12 w-12 shrink-0 rounded-lg border border-(--color-line) object-cover" />
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-medium" title={item.file.name}>{item.file.name}</span>
                  <span class="block font-mono text-xs text-(--color-ink-soft) tabular-nums">{formatBytes(item.file.size)} · {item.width}×{item.height}</span>
                </span>
                <button type="button" aria-label={`${ui.moveUp}: ${item.file.name}`} disabled={idx === 0} onClick={() => move(idx, idx - 1)} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg disabled:opacity-35">↑</button>
                <button type="button" aria-label={`${ui.moveDown}: ${item.file.name}`} disabled={idx === items.length - 1} onClick={() => move(idx, idx + 1)} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg disabled:opacity-35">↓</button>
                <button type="button" aria-label={`${ui.remove}: ${item.file.name}`} onClick={() => removeAt(idx)} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg">×</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {items.length > 0 && (
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p class="text-sm font-semibold">{plus.pageSizeLabel}</p>
            <div class="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={plus.pageSizeLabel}>
              {sizeOptions.map(([v, label]) => (
                <button key={v} type="button" role="radio" aria-checked={sizeMode === v} onClick={() => { setSizeMode(v); saveSettings({ pageSize: v }); }} class={pillCls(sizeMode === v)}>{label}</button>
              ))}
            </div>
          </div>
          <div>
            <p class="text-sm font-semibold">{plus.marginLabel}</p>
            <div class="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={plus.marginLabel}>
              {marginOptions.map(([v, label]) => (
                <button key={v} type="button" role="radio" aria-checked={margin === v} onClick={() => { setMargin(v); saveSettings({ margin: v }); }} class={pillCls(margin === v)}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {error && <p role="alert" class="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-medium text-(--color-accent-text)">{error}</p>}
      {status && !error && <p aria-live="polite" class="mt-4 rounded-xl bg-savings/10 px-4 py-3 text-sm font-medium text-(--color-savings-text)">{status}</p>}

      <button type="button" disabled={busy || items.length === 0} onClick={() => void create()}
        class="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent) px-6 text-base font-bold text-white hover:bg-(--color-accent-deep) disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
        {busy ? ui.working : plus.createPdfBtn}
      </button>
    </div>
  );
}

/* ---------------- Extract text ---------------- */

interface TextPage { page: number; text: string }

function ExtractText({ ui, plus }: { ui: UIDict; plus: PlusDict }) {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<TextPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copiedPage, setCopiedPage] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function extract() {
    setError(''); setPages([]);
    if (!file) { setError(ui.noFile); return; }
    setBusy(true);
    try {
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const out: TextPage[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        let text = '';
        for (const item of content.items) {
          if ('str' in item) {
            text += item.str;
            text += item.hasEOL ? '\n' : ' ';
          }
        }
        out.push({ page: i, text: text.replace(/[ \t]+\n/g, '\n').trim() });
      }
      setPages(out);
      if (out.every((p) => !p.text)) setError(plus.noTextFound);
    } catch { setError(ui.invalidPdf); } finally { setBusy(false); }
  }

  async function copyPage(p: TextPage) {
    try {
      await navigator.clipboard.writeText(p.text);
      setCopiedPage(p.page);
      window.setTimeout(() => setCopiedPage((cur) => (cur === p.page ? null : cur)), 2000);
    } catch { setError(ui.invalidPdf); }
  }

  function downloadText(name: string, text: string) {
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), name);
  }

  const stem = file ? fileStem(file.name) : 'welovepdf';
  const allText = pages.map((p) => `--- ${ui.pageWord} ${p.page} ---\n${p.text}`).join('\n\n');

  return (
    <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-4 shadow-[0_18px_40px_-24px_rgba(33,26,19,0.35)] sm:p-6">
      <div role="presentation" aria-hidden="true" class="rounded-2xl border-2 border-dashed border-(--color-line) bg-(--color-cream) px-4 py-8 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer?.files?.[0]; if (f) setFile(f); }}>
        <p class="font-display text-xl font-semibold">{ui.dropSingle}</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-(--color-ink-soft)">{ui.dropHint}</p>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only" aria-label={ui.browse}
          onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) setFile(f); e.currentTarget.value = ''; }} />
        <button type="button" onClick={() => inputRef.current?.click()} class="mt-4 inline-flex min-h-11 items-center rounded-full bg-(--color-inkbg) px-6 text-sm font-semibold text-(--color-onink) hover:bg-(--color-accent-deep)">
          {ui.browse}
        </button>
        <p class="mt-3 text-xs font-semibold tracking-wide text-(--color-savings-text) uppercase">{ui.localBadge}</p>
      </div>

      {file && (
        <div class="mt-4 flex min-w-0 items-center gap-2 rounded-xl border border-(--color-line) bg-sheet px-3 py-2">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 font-display text-sm font-bold text-(--color-accent-text)" aria-hidden="true">PDF</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium" title={file.name}>{file.name}</span>
            <span class="block font-mono text-xs text-(--color-ink-soft) tabular-nums">{formatBytes(file.size)}</span>
          </span>
          <button type="button" aria-label={`${ui.remove}: ${file.name}`} onClick={() => { setFile(null); setPages([]); }} class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-(--color-line) text-lg">×</button>
        </div>
      )}

      {error && <p role="alert" class="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-medium text-(--color-accent-text)">{error}</p>}

      <button type="button" disabled={busy || !file} onClick={() => void extract()}
        class="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent) px-6 text-base font-bold text-white hover:bg-(--color-accent-deep) disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
        {busy ? plus.extracting : plus.extractBtn}
      </button>

      {pages.length > 0 && (
        <div class="mt-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="font-mono text-sm tabular-nums text-(--color-ink-soft)">{pages.length} {ui.pages} · {pages.reduce((a, p) => a + p.text.length, 0)} {plus.charsWord}</p>
            <button type="button" onClick={() => downloadText(`${stem}-text.txt`, allText)} class="inline-flex min-h-11 items-center rounded-full bg-(--color-savings) px-5 text-sm font-semibold text-white hover:bg-(--color-savings-deep)">
              {plus.downloadAllTxt}
            </button>
          </div>
          <div class="mt-4 space-y-4">
            {pages.map((p) => (
              <article key={p.page} class="rounded-2xl border border-(--color-line) bg-sheet p-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="font-display text-lg font-bold">{ui.pageWord} {p.page} <span class="ml-1 font-mono text-xs font-medium text-(--color-ink-soft) tabular-nums">{p.text.length} {plus.charsWord}</span></h3>
                  <span class="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void copyPage(p)} disabled={!p.text} class="inline-flex min-h-11 items-center rounded-full bg-(--color-inkbg) px-4 text-sm font-semibold text-(--color-onink) disabled:opacity-40">
                      {copiedPage === p.page ? plus.copied : plus.copyPage}
                    </button>
                    <button type="button" onClick={() => downloadText(`${stem}-page-${p.page}.txt`, p.text)} disabled={!p.text} class="inline-flex min-h-11 items-center rounded-full border border-(--color-line) px-4 text-sm font-semibold disabled:opacity-40">
                      {plus.downloadTxt}
                    </button>
                  </span>
                </div>
                {p.text ? (
                  <p class="mt-3 max-h-64 overflow-auto whitespace-pre-wrap text-sm leading-relaxed text-(--color-body)">{p.text}</p>
                ) : (
                  <p class="mt-3 text-sm text-(--color-ink-soft)">{plus.noTextFound}</p>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Markdown / Text to PDF ---------------- */

function renderSegs(segs: InlineSeg[]) {
  return segs.map((s, i) => {
    if (s.code) return <code key={i} class="rounded bg-inkbg/10 px-1 font-mono text-[0.9em]">{s.text}</code>;
    if (s.bold) return <strong key={i}>{s.text}</strong>;
    if (s.italic) return <em key={i}>{s.text}</em>;
    return <span key={i}>{s.text}</span>;
  });
}

function TextToPdf({ ui, plus }: { ui: UIDict; plus: PlusDict }) {
  const [text, setText] = useState(plus.mdPlaceholder);
  const [mode, setMode] = useState<'markdown' | 'plain'>('markdown');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = loadSettings();
    if (s.mdMode === 'plain' || s.mdMode === 'markdown') setMode(s.mdMode);
  }, []);

  const blocks = useMemo(() => parseMarkdown(text, mode === 'markdown'), [text, mode]);

  async function importFile(f: File) {
    try { setText(await f.text()); setError(''); }
    catch { setError(plus.invalidImage); }
  }

  async function generate() {
    setError(''); setStatus('');
    if (!text.trim()) { setError(plus.emptyText); return; }
    setBusy(true);
    saveSettings({ mdMode: mode });
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const fonts = {
        regular: await doc.embedFont(StandardFonts.Helvetica),
        bold: await doc.embedFont(StandardFonts.HelveticaBold),
        italic: await doc.embedFont(StandardFonts.HelveticaOblique),
        code: await doc.embedFont(StandardFonts.Courier),
      };
      const fontFor = (seg: InlineSeg) => (seg.code ? fonts.code : seg.bold ? fonts.bold : seg.italic ? fonts.italic : fonts.regular);
      const PAGE_W = 595.28, PAGE_H = 841.89, M = 48;
      let page = doc.addPage([PAGE_W, PAGE_H]);
      let y = PAGE_H - M;
      const ink = rgb(0.13, 0.1, 0.07);
      const soft = rgb(0.36, 0.32, 0.28);

      function ensureSpace(h: number) {
        if (y - h < M) { page = doc.addPage([PAGE_W, PAGE_H]); y = PAGE_H - M; }
      }
      function drawWrapped(segs: InlineSeg[], size: number, leading: number, indent: number, color = ink, forceBold = false) {
        const avail = PAGE_W - M * 2 - indent;
        type Tok = { word: string; seg: InlineSeg };
        const toks: Tok[] = [];
        for (const seg of segs) {
          for (const w of toWinAnsi(seg.text).split(/\s+/).filter(Boolean)) toks.push({ word: w, seg });
        }
        if (!toks.length) { y -= leading; return; }
        const spaceW = fonts.regular.widthOfTextAtSize(' ', size);
        const lines: Tok[][] = [];
        let line: Tok[] = [];
        let lineW = 0;
        for (const tok of toks) {
          const font = forceBold ? fonts.bold : fontFor(tok.seg);
          const ww = font.widthOfTextAtSize(tok.word, size);
          const add = line.length ? ww + spaceW : ww;
          if (line.length && lineW + add > avail) { lines.push(line); line = [tok]; lineW = ww; }
          else { line.push(tok); lineW += add; }
        }
        if (line.length) lines.push(line);
        for (const ln of lines) {
          ensureSpace(leading);
          let x = M + indent;
          for (const tok of ln) {
            const font = forceBold ? fonts.bold : fontFor(tok.seg);
            page.drawText(tok.word, { x, y: y - size, size, font, color });
            x += font.widthOfTextAtSize(tok.word, size) + spaceW;
          }
          y -= leading;
        }
      }
      function drawRawLines(raw: string, size: number, leading: number) {
        const avail = PAGE_W - M * 2;
        for (const rawLine of raw.split('\n')) {
          const wrapped = wrapWords(toWinAnsi(rawLine), avail, (s) => fonts.code.widthOfTextAtSize(s, size));
          const show = wrapped.length ? wrapped : [''];
          for (const ln of show) {
            ensureSpace(leading);
            page.drawText(ln, { x: M, y: y - size, size, font: fonts.code, color: soft });
            y -= leading;
          }
        }
      }

      for (const block of blocks) {
        if (block.type === 'heading') {
          const size = block.level === 1 ? 24 : block.level === 2 ? 19 : 15;
          y -= block.level === 1 ? 12 : 8;
          drawWrapped(parseInline(toWinAnsi(block.text)), size, size * 1.3, 0, ink, true);
          y -= 6;
        } else if (block.type === 'paragraph') {
          drawWrapped(parseInline(toWinAnsi(block.text)), 11.5, 16, 0);
          y -= 8;
        } else if (block.type === 'list') {
          for (const item of block.items) {
            const segs: InlineSeg[] = [{ text: '-', bold: false, italic: false, code: false }, ...parseInline(toWinAnsi(item))];
            drawWrapped(segs, 11.5, 16, 18);
          }
          y -= 8;
        } else if (block.type === 'quote') {
          drawWrapped(parseInline(toWinAnsi(block.text)), 11.5, 16, 18, soft);
          y -= 8;
        } else {
          drawRawLines(block.text, 10, 13.5);
          y -= 8;
        }
      }
      const bytes = await doc.save();
      downloadBlob(new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }), 'welovepdf-document.pdf');
      setStatus(ui.done);
    } catch { setError(plus.emptyText); } finally { setBusy(false); }
  }

  return (
    <div class="rounded-3xl border border-(--color-line) bg-(--color-sheet) p-4 shadow-[0_18px_40px_-24px_rgba(33,26,19,0.35)] sm:p-6">
      <div class="flex flex-wrap items-center gap-2">
        <div class="flex flex-wrap gap-2" role="radiogroup" aria-label={plus.mdLabel}>
          {([['markdown', plus.modeMarkdown], ['plain', plus.modePlain]] as const).map(([v, label]) => (
            <button key={v} type="button" role="radio" aria-checked={mode === v}
              onClick={() => { setMode(v); saveSettings({ mdMode: v }); }} class={pillCls(mode === v)}>{label}</button>
          ))}
        </div>
        <input ref={fileRef} type="file" accept=".md,.txt,text/plain,text/markdown" className="sr-only" aria-label={plus.importFile}
          onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) void importFile(f); e.currentTarget.value = ''; }} />
        <button type="button" onClick={() => fileRef.current?.click()} class="ml-auto inline-flex min-h-11 items-center rounded-full border border-(--color-line) bg-sheet px-4 text-sm font-semibold">
          {plus.importFile}
        </button>
      </div>

      <div class="mt-4 grid gap-4 lg:grid-cols-2">
        <label class="block min-w-0">
          <span class="text-sm font-semibold">{plus.mdLabel}</span>
          <textarea
            value={text}
            rows={16}
            spellcheck={false}
            onInput={(e) => setText(e.currentTarget.value)}
            className="mt-1 block min-h-64 w-full rounded-2xl border border-(--color-line) bg-sheet p-4 font-mono text-sm leading-relaxed"
          />
        </label>
        <div class="min-w-0">
          <p class="text-sm font-semibold">{plus.previewLabel}</p>
          <div class="mt-1 min-h-64 rounded-2xl border border-(--color-line) bg-sheet p-5 text-[15px] leading-relaxed text-(--color-ink)">
            {blocks.length === 0 ? (
              <p class="text-(--color-ink-soft)">{plus.emptyText}</p>
            ) : blocks.map((b, i) => {
              if (b.type === 'heading') {
                const cls = b.level === 1 ? 'font-display text-3xl font-bold' : b.level === 2 ? 'font-display text-2xl font-bold' : 'font-display text-xl font-bold';
                return <p key={i} class={`${cls} mt-4 first:mt-0`}>{mode === 'markdown' ? renderSegs(parseInline(b.text)) : b.text}</p>;
              }
              if (b.type === 'list') {
                return (
                  <ul key={i} class="mt-3 list-disc space-y-1 pl-6">
                    {b.items.map((item, j) => <li key={j}>{mode === 'markdown' ? renderSegs(parseInline(item)) : item}</li>)}
                  </ul>
                );
              }
              if (b.type === 'quote') return <p key={i} class="mt-3 border-l-4 border-(--color-accent) pl-4 text-(--color-ink-soft) italic">{mode === 'markdown' ? renderSegs(parseInline(b.text)) : b.text}</p>;
              if (b.type === 'code') return <pre key={i} class="mt-3 overflow-auto rounded-xl bg-(--color-inkbg) p-4 font-mono text-xs leading-relaxed text-(--color-paper)">{b.text}</pre>;
              return <p key={i} class="mt-3 first:mt-0">{mode === 'markdown' ? renderSegs(parseInline(b.text)) : b.text}</p>;
            })}
          </div>
        </div>
      </div>
      <p class="mt-2 text-xs text-(--color-ink-soft)">{plus.mdHint}</p>

      {error && <p role="alert" class="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-medium text-(--color-accent-text)">{error}</p>}
      {status && !error && <p aria-live="polite" class="mt-4 rounded-xl bg-savings/10 px-4 py-3 text-sm font-medium text-(--color-savings-text)">{status}</p>}

      <button type="button" disabled={busy} onClick={() => void generate()}
        class="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-(--color-accent) px-6 text-base font-bold text-white hover:bg-(--color-accent-deep) disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
        {busy ? ui.working : plus.generatePdf}
      </button>
    </div>
  );
}

export default function ToolsPlus({ toolId, ui, plus }: Props) {
  if (toolId === 'imagestopdf') return <ImagesToPdf ui={ui} plus={plus} />;
  if (toolId === 'extracttext') return <ExtractText ui={ui} plus={plus} />;
  return <TextToPdf ui={ui} plus={plus} />;
}
