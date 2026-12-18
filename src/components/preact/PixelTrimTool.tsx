import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import {
  PRESETS,
  clampQuality,
  effectiveDimensions,
  formatBytes,
  formatLabel,
  optimizedFilename,
  outputMime,
  relativeBarPercent,
  savingsPercent,
  validateImageInput,
} from '../../lib/engine';
import type { OutputFormat, PresetId } from '../../lib/engine';
import { loadSettings, saveSettings } from '../../lib/storage';

interface SourceImage {
  name: string;
  size: number;
  type: string;
  url: string;
  width: number;
  height: number;
}

interface ResultImage {
  blob: Blob;
  url: string;
  size: number;
  width: number;
  height: number;
  format: OutputFormat;
}

const FORMAT_OPTIONS: { id: OutputFormat; label: string; hint: string }[] = [
  { id: 'webp', label: 'WebP', hint: 'smallest for photos' },
  { id: 'jpeg', label: 'JPG', hint: 'universal compatibility' },
  { id: 'png', label: 'PNG', hint: 'lossless, keeps transparency' },
];

const WIDTH_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Original size' },
  { value: 1920, label: 'Max 1920px wide' },
  { value: 1600, label: 'Max 1600px wide' },
  { value: 1280, label: 'Max 1280px wide' },
  { value: 800, label: 'Max 800px wide' },
];

async function decodeImage(source: File | Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(source);
    } catch {
      // fall through to the <img> decoder
    }
  }
  const url = URL.createObjectURL(source);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    // The decoded bitmap keeps its own pixels; the object URL is no longer needed.
    URL.revokeObjectURL(url);
  }
}

function intrinsicSize(img: ImageBitmap | HTMLImageElement): { width: number; height: number } {
  return { width: img.width, height: img.height };
}

function canvasToBlobAsync(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality / 100);
  });
}

/** Generate a colourful sample "photo" entirely in-canvas — no network, no file hunting. */
async function makeSampleFile(): Promise<File> {
  const w = 1600;
  const h = 1067;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#F4A261');
  sky.addColorStop(0.55, '#E76F51');
  sky.addColorStop(1, '#264653');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#FFF3D6';
  ctx.beginPath();
  ctx.arc(1180, 300, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2A9D8F';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 720);
  ctx.lineTo(420, 520);
  ctx.lineTo(760, 760);
  ctx.lineTo(1080, 560);
  ctx.lineTo(w, 740);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1D3557';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 880);
  ctx.lineTo(520, 760);
  ctx.lineTo(980, 920);
  ctx.lineTo(w, 820);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  // Fine grain so the sample compresses like a real photograph, not flat colour.
  for (let i = 0; i < 9000; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
    ctx.fillRect(x, y, 2, 2);
  }
  const blob = await canvasToBlobAsync(canvas, 'image/jpeg', 92);
  if (!blob) throw new Error('Could not create the sample photo in this browser.');
  return new File([blob], 'pixeltrim-sample-photo.jpg', { type: 'image/jpeg' });
}

export default function PixelTrimTool() {
  const [source, setSource] = useState<SourceImage | null>(null);
  const [result, setResult] = useState<ResultImage | null>(null);
  const [format, setFormat] = useState<OutputFormat>('webp');
  const [quality, setQuality] = useState<number>(80);
  const [maxWidth, setMaxWidth] = useState<number>(1600);
  const [presetId, setPresetId] = useState<PresetId | null>('balanced');
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const runTokenRef = useRef(0);

  // Restore last-used settings (settings only — never the image itself).
  useEffect(() => {
    const saved = loadSettings();
    if (saved.format === 'png' || saved.format === 'jpeg' || saved.format === 'webp') {
      setFormat(saved.format);
    }
    if (typeof saved.quality === 'number') setQuality(clampQuality(saved.quality));
    if (typeof saved.maxWidth === 'number') setMaxWidth(saved.maxWidth);
    if (saved.preset === 'balanced' || saved.preset === 'small' || saved.preset === 'thumbnail' || saved.preset === 'lossless') {
      setPresetId(saved.preset);
    }
  }, []);

  useEffect(() => {
    if (source) {
      saveSettings({ format, quality, maxWidth, preset: presetId ?? undefined });
    }
  }, [format, quality, maxWidth, presetId, source]);

  const compress = useCallback(async (file: File, fmt: OutputFormat, q: number, mw: number) => {
    const token = ++runTokenRef.current;
    setBusy(true);
    setError('');
    try {
      const decoded = await decodeImage(file);
      const natural = intrinsicSize(decoded);
      const target = effectiveDimensions(natural.width, natural.height, mw);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, target.width);
      canvas.height = Math.max(1, target.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');
      if (fmt === 'jpeg') {
        // JPG has no transparency — flatten onto white so nothing turns black.
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(decoded as CanvasImageSource, 0, 0, canvas.width, canvas.height);
      if (typeof decoded.close === 'function') decoded.close();
      const blob = await canvasToBlobAsync(canvas, outputMime(fmt), clampQuality(q, 80, fmt === 'png' ? 100 : 10));
      if (!blob || blob.size === 0) {
        throw new Error(
          fmt === 'webp'
            ? 'This browser could not encode WebP. Try JPG instead — the result is still much smaller.'
            : 'This browser could not create the compressed image. Please try a different format.',
        );
      }
      if (token !== runTokenRef.current) return; // superseded by a newer change
      setResult((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return {
          blob,
          url: URL.createObjectURL(blob),
          size: blob.size,
          width: canvas.width,
          height: canvas.height,
          format: fmt,
        };
      });
    } catch (err) {
      if (token !== runTokenRef.current) return;
      setError(err instanceof Error ? err.message : 'Something went wrong while compressing that image.');
      setResult(null);
    } finally {
      if (token === runTokenRef.current) setBusy(false);
    }
  }, []);

  const acceptFile = useCallback(
    async (file: File | null | undefined) => {
      if (!file) return;
      const problem = validateImageInput({ type: file.type, size: file.size });
      if (problem) {
        setError(problem);
        return;
      }
      setError('');
      setBusy(true);
      try {
        const decoded = await decodeImage(file);
        const natural = intrinsicSize(decoded);
        if (typeof decoded.close === 'function') decoded.close();
        setSource((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return {
            name: file.name || 'image',
            size: file.size,
            type: file.type,
            url: URL.createObjectURL(file),
            width: natural.width,
            height: natural.height,
          };
        });
        setResult(null);
        await compress(file, format, quality, maxWidth);
      } catch {
        setError('That image could not be read by this browser. Please try a PNG, JPG or WebP file.');
        setBusy(false);
      }
    },
    [compress, format, quality, maxWidth],
  );

  // Live recompression whenever a control changes (debounced).
  const firstRenderRef = useRef(true);
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (!source) return;
    const t = window.setTimeout(() => {
      void compressFromSource(format, quality, maxWidth);
    }, 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format, quality, maxWidth]);

  async function compressFromSource(fmt: OutputFormat, q: number, mw: number) {
    if (!source) return;
    try {
      const res = await fetch(source.url);
      const blob = await res.blob();
      const file = new File([blob], source.name, { type: blob.type || source.type });
      await compress(file, fmt, q, mw);
    } catch {
      setError('Could not re-read that image. Please drop it in again.');
    }
  }

  function applyPreset(preset: (typeof PRESETS)[number]) {
    setPresetId(preset.id);
    setFormat(preset.format);
    setQuality(preset.quality);
    setMaxWidth(preset.maxWidth);
  }

  function markCustom() {
    setPresetId(null);
  }

  async function onSampleClick() {
    setBusy(true);
    try {
      const file = await makeSampleFile();
      await acceptFile(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate the sample photo.');
      setBusy(false);
    }
  }

  function onDownload() {
    if (!result || !source) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = optimizedFilename(source.name, result.format);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  const savedPct = source && result ? savingsPercent(source.size, result.size) : 0;
  const barPct = source && result ? relativeBarPercent(source.size, result.size) : 100;
  const isPngLossless = result?.format === 'png';

  return (
    <div class="rounded-2xl border border-[#E3D9C4] bg-[#FFFDF8] p-5 shadow-[0_18px_40px_rgba(33,26,19,0.08)] sm:p-8">
      {/* Drop zone / empty state */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Drop an image here or press Enter to choose a file"
        class={`flex min-h-40 flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
          dragOver ? 'border-[#9A3412] bg-[#FBEEE3]' : 'border-[#D8C9A8] bg-[#FBF7EE]'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void acceptFile(e.dataTransfer?.files?.[0]);
        }}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true" class="text-[#9A3412]">
          <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.8" />
          <circle cx="9" cy="10" r="1.8" fill="currentColor" />
          <path d="M4 18l5-5 3.5 3.5L16 13l4 4" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
        </svg>
        <p class="mt-3 font-display text-xl text-[#211A13]">
          {source ? source.name : 'Drag & drop your image here'}
        </p>
        <p class="mt-1 max-w-md text-sm text-[#5C5347]">
          PNG, JPG or WebP · up to 25 MB · processed locally in this tab — nothing is uploaded.
        </p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-3">
          <span class="inline-flex min-h-11 items-center rounded-full bg-[#9A3412] px-6 text-sm font-semibold text-white">
            Choose image
          </span>
          <button
            type="button"
            class="inline-flex min-h-11 items-center rounded-full border border-[#211A13] px-5 text-sm font-semibold text-[#211A13] transition hover:bg-[#211A13] hover:text-white"
            onClick={(e) => {
              e.stopPropagation();
              void onSampleClick();
            }}
          >
            Try a sample photo
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          class="sr-only"
          aria-label="Choose an image file"
          onChange={(e) => {
            const input = e.currentTarget as HTMLInputElement;
            void acceptFile(input.files?.[0]);
            input.value = '';
          }}
        />
      </div>

      {error ? (
        <p role="alert" class="mt-4 rounded-lg border border-[#9A3412] bg-[#FBEDE6] px-4 py-3 text-sm text-[#7C2D12]">
          {error}
        </p>
      ) : null}

      {/* Presets */}
      <div class="mt-6">
        <p class="text-xs font-semibold tracking-widest text-[#5C5347] uppercase">One-click presets</p>
        <div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="Compression presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              title={preset.blurb}
              aria-pressed={presetId === preset.id}
              onClick={() => applyPreset(preset)}
              class={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition ${
                presetId === preset.id
                  ? 'bg-[#211A13] text-white'
                  : 'border border-[#E3D9C4] bg-white text-[#211A13] hover:border-[#211A13]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p class="mt-2 text-sm text-[#5C5347]" aria-live="polite">
          {presetId
            ? PRESETS.find((p) => p.id === presetId)?.blurb
            : 'Custom settings — exactly the way you like them.'}
        </p>
      </div>

      {/* Controls */}
      <div class="mt-6 grid gap-6 md:grid-cols-3">
        <fieldset class="min-w-0">
          <legend class="text-sm font-semibold text-[#211A13]">Output format</legend>
          <div class="mt-2 grid grid-cols-3 gap-1 rounded-full border border-[#E3D9C4] bg-[#FBF7EE] p-1" role="radiogroup" aria-label="Output format">
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={format === opt.id}
                title={opt.hint}
                onClick={() => {
                  markCustom();
                  setFormat(opt.id);
                }}
                class={`min-h-11 rounded-full px-2 text-sm font-semibold transition ${
                  format === opt.id ? 'bg-[#9A3412] text-white' : 'text-[#211A13] hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p class="mt-2 text-xs text-[#5C5347]">{FORMAT_OPTIONS.find((o) => o.id === format)?.hint}</p>
        </fieldset>

        <div class="min-w-0">
          <label for="pt-quality" class="text-sm font-semibold text-[#211A13]">
            Quality {format === 'png' ? '(PNG is lossless)' : ''}
          </label>
          <div class="mt-2 flex items-stretch gap-2" data-input-group>
            <input
              id="pt-quality"
              type="range"
              min={10}
              max={100}
              step={1}
              value={quality}
              disabled={format === 'png'}
              aria-label="Quality slider"
              class="h-11 min-w-0 flex-1 accent-[#9A3412] disabled:opacity-40"
              onInput={(e) => {
                markCustom();
                setQuality(clampQuality(Number((e.currentTarget as HTMLInputElement).value)));
              }}
            />
            <div class="flex shrink-0 items-stretch overflow-hidden rounded-lg border border-[#E3D9C4]">
              <input
                type="number"
                min={10}
                max={100}
                value={quality}
                disabled={format === 'png'}
                aria-label="Quality percentage"
                class="h-11 w-16 px-2 text-center font-mono text-sm tabular-nums disabled:opacity-40"
                onInput={(e) => {
                  markCustom();
                  setQuality(clampQuality(Number((e.currentTarget as HTMLInputElement).value)));
                }}
              />
              <span class="flex items-center bg-[#FBF7EE] px-2 text-sm font-semibold text-[#5C5347]">%</span>
            </div>
          </div>
          <p class="mt-2 text-xs text-[#5C5347]">Lower = smaller file, softer image. 75–85 is the sweet spot for photos.</p>
        </div>

        <div class="min-w-0">
          <label for="pt-width" class="text-sm font-semibold text-[#211A13]">Max width</label>
          <select
            id="pt-width"
            value={maxWidth}
            class="mt-2 h-11 w-full rounded-lg border border-[#E3D9C4] bg-white px-3 text-sm text-[#211A13]"
            onChange={(e) => {
              markCustom();
              setMaxWidth(Number((e.currentTarget as HTMLSelectElement).value));
            }}
          >
            {WIDTH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p class="mt-2 text-xs text-[#5C5347]">Resizing is often the biggest saving of all.</p>
        </div>
      </div>

      {/* Before / after */}
      {source ? (
        <div class="mt-8">
          <div class="grid gap-4 sm:grid-cols-2">
            <figure class="min-w-0">
              <figcaption class="mb-2 flex items-baseline justify-between gap-2">
                <span class="text-sm font-semibold text-[#211A13]">Before · original</span>
                <span class="font-mono text-sm tabular-nums text-[#5C5347]">
                  {formatBytes(source.size)} · {source.width}×{source.height}
                </span>
              </figcaption>
              <div class="checkerboard flex h-56 items-center justify-center overflow-hidden rounded-xl border border-[#E3D9C4] p-2 sm:h-64">
                <img src={source.url} alt={`Original ${source.name}`} class="max-h-full max-w-full rounded object-contain" />
              </div>
              <p class="mt-2 truncate text-xs text-[#5C5347]">{source.name}</p>
            </figure>

            <figure class="min-w-0">
              <figcaption class="mb-2 flex items-baseline justify-between gap-2">
                <span class="text-sm font-semibold text-[#211A13]">
                  After · {result ? formatLabel(result.format) : formatLabel(format)}
                </span>
                <span class="font-mono text-sm tabular-nums text-[#115E59]" aria-live="polite">
                  {result ? `${formatBytes(result.size)} · ${result.width}×${result.height}` : busy ? 'Working…' : '—'}
                </span>
              </figcaption>
              <div class="checkerboard flex h-56 items-center justify-center overflow-hidden rounded-xl border border-[#115E59] p-2 sm:h-64">
                {result ? (
                  <img src={result.url} alt="Compressed preview" class="max-h-full max-w-full rounded object-contain" />
                ) : (
                  <span class="px-4 text-center text-sm text-[#5C5347]">
                    {busy ? 'Compressing in your browser…' : 'Your compressed image will appear here.'}
                  </span>
                )}
              </div>
              <p class="mt-2 text-xs text-[#5C5347]">
                {result ? `Ready: ${optimizedFilename(source.name, result.format)}` : 'Adjust the controls and watch it update live.'}
              </p>
            </figure>
          </div>

          {/* Savings proof */}
          <div class="mt-5 rounded-xl border border-[#E3D9C4] bg-[#FBF7EE] p-4 sm:p-5" aria-live="polite">
            <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <p class="font-mono text-2xl tabular-nums text-[#115E59] sm:text-3xl">
                {result ? (savedPct >= 0 ? `−${savedPct}%` : `+${Math.abs(savedPct)}%`) : '—'}
                <span class="ml-2 text-sm font-medium text-[#5C5347]">
                  {result ? (savedPct >= 0 ? 'smaller' : 'larger — try WebP or lower quality') : 'waiting for first compression'}
                </span>
              </p>
              <p class="font-mono text-sm tabular-nums text-[#211A13]">
                {formatBytes(source.size)} → {result ? formatBytes(result.size) : '…'}
              </p>
            </div>
            <div class="mt-3 h-3 overflow-hidden rounded-full bg-[#E3D9C4]" role="img" aria-label={`Optimized file is ${barPct.toFixed(0)} percent of the original size`}>
              <div class="h-full rounded-full bg-[#115E59] transition-all duration-200" style={{ width: `${barPct}%` }} />
            </div>
            <p class="mt-2 text-xs text-[#5C5347]">
              {isPngLossless
                ? 'PNG never loses quality — if a photo is larger as PNG, switch to WebP or JPG for a smaller file.'
                : 'Live estimate from your actual browser compression — what you see is the file you download.'}
            </p>
          </div>

          <div class="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!result || busy}
              onClick={onDownload}
              class="inline-flex min-h-11 items-center rounded-full bg-[#9A3412] px-7 text-sm font-semibold text-white transition hover:bg-[#7C2D12] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download compressed image
            </button>
            <button
              type="button"
              class="inline-flex min-h-11 items-center rounded-full border border-[#211A13] px-6 text-sm font-semibold text-[#211A13] transition hover:bg-[#211A13] hover:text-white"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose a different image
            </button>
          </div>
        </div>
      ) : (
        <p class="mt-6 text-center text-sm text-[#5C5347]">
          Tip: no image handy? Hit <strong class="text-[#211A13]">Try a sample photo</strong> and move the
          quality slider to feel the difference instantly.
        </p>
      )}
    </div>
  );
}
