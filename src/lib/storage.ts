/** Safe local-first persistence for Bulk Format Converter. Everything stays on this device. */

const BFC_THEME_KEY = 'bfc.theme.v1';
const BFC_RECENT_FORMATS_KEY = 'bfc.recent-formats.v1';
const BFC_LAST_PRESET_KEY = 'bfc.last-preset.v1';

const hasStorage = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
};

const safeString = (value: unknown, fallback: string): string => {
  if (typeof value === 'string') return value;
  try {
    return String(value);
  } catch {
    return fallback;
  }
};

const safeArray = (value: unknown, fallback: string[]): string[] => {
  if (Array.isArray(value)) return value.filter((v) => typeof v === 'string');
  try {
    const parsed = JSON.parse(String(value));
    if (Array.isArray(parsed)) return parsed.filter((v) => typeof v === 'string');
    return fallback;
  } catch {
    return fallback;
  }
};

export type Theme = 'dark' | 'light' | 'system';

export const DEFAULT_THEME: Theme = 'system';

export interface ConverterSettings {
  theme: Theme;
  recentFormats: string[];
  lastPreset: string | null;
}

export const DEFAULT_SETTINGS: ConverterSettings = {
  theme: DEFAULT_THEME,
  recentFormats: [],
  lastPreset: null,
};

/** Theme */
export function loadTheme(): Theme {
  if (!hasStorage()) return DEFAULT_THEME;
  try {
    const raw = window.localStorage.getItem(BFC_THEME_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = safeString(raw, DEFAULT_THEME);
    return ['dark', 'light', 'system'].includes(parsed) ? (parsed as Theme) : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveTheme(theme: Theme): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(BFC_THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}

/** Recent Formats (last 5) */
export function loadRecentFormats(): string[] {
  if (!hasStorage()) return [];
  try {
    const raw = window.localStorage.getItem(BFC_RECENT_FORMATS_KEY);
    if (!raw) return [];
    return safeArray(raw, []);
  } catch {
    return [];
  }
}

export function saveRecentFormats(formats: string[]): void {
  if (!hasStorage()) return;
  try {
    const unique = [...new Set(formats)].slice(0, 5);
    window.localStorage.setItem(BFC_RECENT_FORMATS_KEY, JSON.stringify(unique));
  } catch {
    /* ignore */
  }
}

export function addRecentFormat(format: string): void {
  const current = loadRecentFormats();
  const filtered = current.filter((f) => f !== format);
  saveRecentFormats([format, ...filtered]);
}

/** Last Preset */
export function loadLastPreset(): string | null {
  if (!hasStorage()) return null;
  try {
    const raw = window.localStorage.getItem(BFC_LAST_PRESET_KEY);
    if (!raw) return null;
    return safeString(raw, null);
  } catch {
    return null;
  }
}

export function saveLastPreset(preset: string): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(BFC_LAST_PRESET_KEY, preset);
  } catch {
    /* ignore */
  }
}

/** All Settings */
export function loadSettings(): ConverterSettings {
  return {
    theme: loadTheme(),
    recentFormats: loadRecentFormats(),
    lastPreset: loadLastPreset(),
  };
}

export function saveSettings(settings: Partial<ConverterSettings>): void {
  if (settings.theme !== undefined) saveTheme(settings.theme);
  if (settings.recentFormats !== undefined) saveRecentFormats(settings.recentFormats);
  if (settings.lastPreset !== undefined) saveLastPreset(settings.lastPreset);
}

/** Clear all BFC data (for testing/privacy) */
export function clearAllData(): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.removeItem(BFC_THEME_KEY);
    window.localStorage.removeItem(BFC_RECENT_FORMATS_KEY);
    window.localStorage.removeItem(BFC_LAST_PRESET_KEY);
  } catch {
    /* ignore */
  }
}