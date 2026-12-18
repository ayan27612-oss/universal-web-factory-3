// Safe local persistence for We Love PDF tool preferences only.
// PDFs themselves are NEVER stored — they stay in memory for the session.
const KEY = 'welovepdf:settings:v1';

export interface StoredSettings {
  preset?: string;
  dpi?: number;
  format?: string;
  quality?: number;
  splitMode?: string;
  pageSize?: string;
  margin?: number;
  mdMode?: string;
  wmAngle?: number;
  wmOpacity?: number;
  pnPosition?: string;
  pnFormat?: string;
  pnFont?: number;
  pnMargin?: number;
  pnSkipFirst?: boolean;
}

export function loadSettings(): StoredSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredSettings;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSettings(settings: StoredSettings): void {
  try {
    const merged = { ...loadSettings(), ...settings };
    localStorage.setItem(KEY, JSON.stringify(merged));
  } catch {
    // Storage may be unavailable (private mode) — settings simply won't persist.
  }
}
