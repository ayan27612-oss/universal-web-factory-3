// Safe local persistence for PixelTrim settings only.
// Images themselves are NEVER stored — they stay in memory for the session.
const KEY = 'pixeltrim:settings:v1';

export interface StoredSettings {
  format?: string;
  quality?: number;
  maxWidth?: number;
  preset?: string;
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
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage may be unavailable (private mode) — settings simply won't persist.
  }
}
