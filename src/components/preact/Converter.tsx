/** Bulk Format Converter — Main Interactive Preact Island */
import { useState, useEffect, useCallback, useRef } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import {
  createFileItems,
  convertBatch,
  ConversionEmitter,
  type FileItem,
  type ConversionOptions,
  type ConversionResult,
} from '../../lib/converter/engine.js';
import {
  FORMATS,
  FORMATS_BY_CATEGORY,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
  PRESETS,
  type Format,
  type Preset,
  formatFileSize,
} from '../../lib/converter/formats.js';
import { loadSettings, saveSettings, addRecentFormat, loadLastPreset, saveLastPreset } from '../../lib/storage.js';

/** Preset Icon Component - renders SVG based on preset ID */
function PresetIcon({ presetId, className = '' }: { presetId: string; className?: string }) {
  const icons: Record<string, ComponentChildren> = {
    'images-webp': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={className}>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
    ),
    'office-pdf': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={className}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    'data-json': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={className}>
        <path d="M8 4h8"/>
        <path d="M12 4v16"/>
        <path d="M4 20h16"/>
        <path d="M4 8h16"/>
      </svg>
    ),
    'svg-png': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={className}>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
    ),
    'heic-jpg': (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={className}>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    ),
  };
  return icons[presetId] || icons['images-webp'];
}

interface ConverterProps {
  // No props needed - self-contained
}

export default function Converter({}: ConverterProps) {
  // State
  const [files, setFiles] = useState<FileItem[]>([]);
  const [globalOutputFormat, setGlobalOutputFormat] = useState<string>('webp');
  const [perFileOverrides, setPerFileOverrides] = useState<Record<string, string>>({});
  const [isConverting, setIsConverting] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [showFormatSelector, setShowFormatSelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>>([]);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const formatSelectorRef = useRef<HTMLDivElement>(null);
  const emitterRef = useRef<ConversionEmitter>(new ConversionEmitter());

  // Load settings on mount
  useEffect(() => {
    const settings = loadSettings();
    const lastPreset = loadLastPreset();
    if (lastPreset) {
      applyPreset(lastPreset);
      setActivePreset(lastPreset);
    } else if (settings.recentFormats.length > 0) {
      setGlobalOutputFormat(settings.recentFormats[0]);
    }
  }, []);

  // Listen for preset events from parent (Astro)
  useEffect(() => {
    const handlePreset = (e: CustomEvent<string>) => {
      applyPreset(e.detail);
      setActivePreset(e.detail);
    };
    window.addEventListener('bfc:preset', handlePreset as EventListener);
    return () => window.removeEventListener('bfc:preset', handlePreset as EventListener);
  }, []);

  // Event listeners for conversion progress
  useEffect(() => {
    const emitter = emitterRef.current;
    const handleProgress = (e: CustomEvent<{ fileId: string; progress: number }>) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === e.detail.fileId ? { ...f, progress: e.detail.progress } : f))
      );
    };
    const handleStatus = (e: CustomEvent<{ fileId: string; status: FileItem['status']; error?: string }>) => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === e.detail.fileId ? { ...f, status: e.detail.status, error: e.detail.error } : f
        )
      );
    };
    const handleComplete = (e: CustomEvent<ConversionResult>) => {
      setIsConverting(false);
      setOverallProgress(100);
      setResult(e.detail);
      if (e.detail.success) {
        addToast('Conversion complete! Downloading ZIP...', 'success');
        // Trigger download
        if (e.detail.zipBlob) {
          downloadZip(e.detail.zipBlob);
        }
      } else {
        addToast('Some files failed to convert', 'error');
      }
    };

    emitter.addEventListener('progress', handleProgress as EventListener);
    emitter.addEventListener('status', handleStatus as EventListener);
    emitter.addEventListener('complete', handleComplete as EventListener);

    return () => {
      emitter.removeEventListener('progress', handleProgress as EventListener);
      emitter.removeEventListener('status', handleStatus as EventListener);
      emitter.removeEventListener('complete', handleComplete as EventListener);
    };
  }, []);

  // Compute overall progress
  useEffect(() => {
    if (files.length === 0) {
      setOverallProgress(0);
      return;
    }
    const total = files.reduce((sum, f) => sum + f.progress, 0);
    setOverallProgress(Math.round(total / files.length));
  }, [files]);

  // Helpers
  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const applyPreset = useCallback((presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setGlobalOutputFormat(preset.outputFormat);
    // Filter files to match input categories
    setFiles((prev) =>
      prev.map((f) => {
        const format = FORMATS.find((fmt) => fmt.id === f.inputFormat);
        if (format && preset.inputCategories.includes(format.category)) {
          return { ...f, outputFormat: preset.outputFormat };
        }
        return f;
      })
    );
    saveLastPreset(presetId);
  }, []);

  const handleFilesAdd = useCallback((newFiles: FileList | File[]) => {
    const items = createFileItems(newFiles);
    // Set default output format for new files
    const itemsWithOutput = items.map((item) => ({
      ...item,
      outputFormat: globalOutputFormat,
    }));
    setFiles((prev) => {
      // Avoid duplicates by name + size
      const existingKeys = new Set(prev.map((f) => `${f.originalName}-${f.size}`));
      const unique = itemsWithOutput.filter((f) => !existingKeys.has(`${f.originalName}-${f.size}`));
      return [...prev, ...unique];
    });
    addToast(`${unique.length} file(s) added`, 'info');
  }, [globalOutputFormat]);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.classList.remove('drag-active');
      if (e.dataTransfer.files.length > 0) {
        handleFilesAdd(e.dataTransfer.files);
      }
    },
    [handleFilesAdd]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-active');
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove('drag-active');
  }, []);

  const handleFileInputClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFilesAdd(e.target.files);
        e.target.value = ''; // Allow re-selecting same file
      }
    },
    [handleFilesAdd]
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setPerFileOverrides((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const clearAllFiles = useCallback(() => {
    setFiles([]);
    setPerFileOverrides({});
    setResult(null);
  }, []);

  const handleGlobalFormatChange = useCallback((formatId: string) => {
    setGlobalOutputFormat(formatId);
    // Update all files that don't have a per-file override
    setFiles((prev) =>
      prev.map((f) =>
        perFileOverrides[f.id] ? f : { ...f, outputFormat: formatId }
      )
    );
    addRecentFormat(formatId);
    setShowFormatSelector(false);
  }, [perFileOverrides]);

  const handlePerFileFormatChange = useCallback((fileId: string, formatId: string) => {
    setPerFileOverrides((prev) => ({ ...prev, [fileId]: formatId }));
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, outputFormat: formatId } : f))
    );
  }, []);

  const handleConvert = useCallback(async () => {
    if (files.length === 0) {
      addToast('No files to convert', 'error');
      return;
    }
    if (isConverting) return;

    // Validate all files have valid output formats
    const invalid = files.filter((f) => !f.outputFormat);
    if (invalid.length > 0) {
      addToast('Some files are missing output formats', 'error');
      return;
    }

    setIsConverting(true);
    setOverallProgress(0);
    setResult(null);

    const options: ConversionOptions = {
      globalOutputFormat,
      perFileOverrides,
      quality: 80,
      svgScale: 2,
    };

    try {
      await convertBatch(files, options, emitterRef.current);
    } catch (error) {
      setIsConverting(false);
      addToast(error instanceof Error ? error.message : 'Conversion failed', 'error');
    }
  }, [files, globalOutputFormat, perFileOverrides, isConverting]);

  const downloadZip = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `converted-${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const getValidOutputs = useCallback((inputFormat: string): Format[] => {
    const validIds = new Set([
      globalOutputFormat,
      ...Object.values(perFileOverrides),
    ]);
    // For now, return all formats in same category as input
    const inputFmt = FORMATS.find((f) => f.id === inputFormat);
    if (!inputFmt) return FORMATS_BY_CATEGORY.images;
    return FORMATS_BY_CATEGORY[inputFmt.category] || FORMATS;
  }, [globalOutputFormat, perFileOverrides]);

  const filteredFormats = useCallback(() => {
    if (!searchQuery) return FORMATS;
    const q = searchQuery.toLowerCase();
    return FORMATS.filter(
      (f) => f.id.toLowerCase().includes(q) || f.label.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Render
  const hasFiles = files.length > 0;

  return (
    <div class="converter-root" data-converter-root>
      {/* Toasts */}
      <div class="toast" role="region" aria-live="polite" aria-label="Notifications">
        {toasts.map((t) => (
          <div
            key={t.id}
            class={`toast-item ${t.type === 'success' ? 'border-(--color-success)' : t.type === 'error' ? 'border-(--color-error)' : ''}`}
            role="alert"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class={
              t.type === 'success' ? 'text-(--color-success)' :
              t.type === 'error' ? 'text-(--color-error)' :
              'text-(--color-accent)'
            } aria-hidden="true">
              {t.type === 'success' && <polyline points="20 6 9 17 4 12"/>}
              {t.type === 'error' && <><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></>}
              {t.type === 'info' && <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>}
            </svg>
            <span class="text-sm text-(--color-ink)">{t.message}</span>
          </div>
        ))}
      </div>

      {/* Drop Zone / File Queue */}
      <section aria-labelledby="drop-zone-heading" class="card">
        <div
          ref={dropZoneRef}
          class={`drop-zone ${hasFiles ? 'has-files' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleFileInputClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleFileInputClick(); }}}
          aria-label="Drop zone for files. Click or drag files here to add them."
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileInputChange}
            class="sr-only"
            id="file-input"
            aria-label="Select files to convert"
          />
          {!hasFiles ? (
            <>
              <svg class="drop-zone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              <p class="drop-zone-text">Drag & drop files here, or click to browse</p>
              <p class="drop-zone-hint">Supports multiple files · Images, Documents, Data, Audio, Video</p>
            </>
          ) : (
            <>
              <div class="w-full">
                <div class="flex items-center justify-between mb-4">
                  <h2 id="drop-zone-heading" class="font-display text-lg font-semibold">
                    {files.length} file{files.length !== 1 ? 's' : ''} ready
                  </h2>
                  {files.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllFiles}
                      class="btn btn-ghost text-sm"
                      aria-label="Clear all files"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  )}
                </div>

                {/* Global Format Selector */}
                <div class="relative mb-4" role="group" aria-label="Global output format">
                  <button
                    type="button"
                    class="format-selector-trigger w-full"
                    onClick={() => setShowFormatSelector(!showFormatSelector)}
                    aria-expanded={showFormatSelector}
                    aria-haspopup="listbox"
                    aria-label={`Current output format: ${globalOutputFormat}`}
                  >
                    <span class="format-selector-value">
                      <span class="font-mono text-sm font-medium text-(--color-accent)">{globalOutputFormat.toUpperCase()}</span>
                      <span class="text-(--color-ink-muted) text-sm">for all files</span>
                    </span>
                    <svg class="format-selector-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {showFormatSelector && (
                    <div class="format-selector-panel" role="listbox" aria-label="Select output format">
                      <input
                        type="search"
                        class="format-selector-search"
                        placeholder="Search formats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                        aria-label="Search formats"
                      />
                      {Object.entries(FORMATS_BY_CATEGORY).map(([category, fmtList]) => {
                        const validInCategory = fmtList.filter((f) => getValidOutputs(f.id).some((v) => v.id === f.id));
                        if (validInCategory.length === 0) return null;
                        return (
                          <div key={category} class="format-selector-group">
                            <div class="format-selector-group-label">
                              {CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]}
                              {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]}
                            </div>
                            {validInCategory.map((fmt) => (
                              <button
                                key={fmt.id}
                                type="button"
                                class={`format-selector-option ${globalOutputFormat === fmt.id ? 'selected' : ''}`}
                                role="option"
                                aria-selected={globalOutputFormat === fmt.id}
                                onClick={() => handleGlobalFormatChange(fmt.id)}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleGlobalFormatChange(fmt.id); }}}
                              >
                                <span class="format-selector-option-label">
                                  <span class="font-mono text-xs font-medium text-(--color-accent)">{fmt.id.toUpperCase()}</span>
                                  <span class="text-(--color-ink-muted)">{fmt.label}</span>
                                </span>
                                {globalOutputFormat === fmt.id && (
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">
                                    <polyline points="20 6 9 17 4 12"/>
                                  </svg>
                                )}
                              </button>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* File Queue Table */}
                <div class="overflow-x-auto" role="region" aria-label="File conversion queue" tabIndex={0}>
                  <table class="file-queue" role="table">
                    <thead>
                      <tr>
                        <th scope="col">File</th>
                        <th scope="col">Input</th>
                        <th scope="col">Output</th>
                        <th scope="col">Size</th>
                        <th scope="col">Status</th>
                        <th scope="col"><span class="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {files.map((file) => {
                        const validOutputs = getValidOutputs(file.inputFormat);
                        const currentOutput = file.outputFormat || globalOutputFormat;
                        const isValidOutput = validOutputs.some((f) => f.id === currentOutput);
                        return (
                          <tr key={file.id} data-file-id={file.id}>
                            <td data-label="File" class="file-name" title={file.originalName}>
                              {file.originalName}
                            </td>
                            <td data-label="Input" class="file-format">
                              <span class="badge badge-neutral font-mono">{file.inputFormat.toUpperCase()}</span>
                            </td>
                            <td data-label="Output">
                              <div class="relative">
                                <button
                                  type="button"
                                  class="format-selector-trigger w-full py-2 px-3 text-sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // For per-file, we could show a popover - simplified here
                                    handlePerFileFormatChange(file.id, validOutputs[0]?.id || currentOutput);
                                  }}
                                  aria-label={`Output format for ${file.originalName}: ${currentOutput}`}
                                >
                                  <span class="font-mono text-sm font-medium {isValidOutput ? 'text-(--color-accent)' : 'text-(--color-error)'}">
                                    {currentOutput.toUpperCase()}
                                  </span>
                                  {perFileOverrides[file.id] && (
                                    <span class="badge badge-primary ml-2">Custom</span>
                                  )}
                                </button>
                              </div>
                            </td>
                            <td data-label="Size" class="file-size tnum">{formatFileSize(file.size)}</td>
                            <td data-label="Status" class="file-status">
                              {file.status === 'pending' && (
                                <span class="badge badge-neutral">Waiting</span>
                              )}
                              {file.status === 'processing' && (
                                <>
                                  <div class="progress" style={{ width: '120px' }} role="progressbar" aria-valuenow={file.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${file.originalName} progress`}>
                                    <div class="progress-bar" style={{ width: `${file.progress}%` }}></div>
                                  </div>
                                  <span class="tnum text-xs text-(--color-ink-muted)">{file.progress}%</span>
                                </>
                              )}
                              {file.status === 'success' && (
                                <span class="badge badge-success">Done</span>
                              )}
                              {file.status === 'error' && (
                                <span class="badge badge-error" title={file.error}>Failed</span>
                              )}
                            </td>
                            <td data-label="Actions" class="file-actions">
                              <button
                                type="button"
                                onClick={() => removeFile(file.id)}
                                aria-label={`Remove ${file.originalName}`}
                                disabled={file.status === 'processing'}
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                  <polyline points="3 6 5 6 21 6"/>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                </svg>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Convert Button */}
                <div class="converter-actions mt-4">
                  <button
                    type="button"
                    class="btn btn-primary flex-1"
                    onClick={handleConvert}
                    disabled={isConverting || files.length === 0}
                    aria-busy={isConverting}
                  >
                    {isConverting ? (
                      <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="animate-spin" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
                          <path d="M12 2a10 10 0 0 1 10 10" stroke-opacity="1"/>
                        </svg>
                        Converting... {overallProgress}%
                      </>
                    ) : (
                      <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                          <polyline points="7 10 12 15 17 10"/>
                        </svg>
                        Convert & Download ZIP
                      </>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Preset Chips */}
      <section aria-labelledby="presets-heading" class="mt-6">
        <h3 id="presets-heading" class="font-display text-sm font-semibold text-(--color-ink-muted) mb-3">Quick Presets</h3>
        <div class="preset-chips" role="listbox" aria-label="Conversion presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              class={`preset-chip ${activePreset === preset.id ? 'active' : ''}`}
              role="option"
              aria-selected={activePreset === preset.id}
              onClick={() => {
                applyPreset(preset.id);
                setActivePreset(preset.id);
              }}
            >
              <PresetIcon presetId={preset.id} className="preset-chip-icon" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}