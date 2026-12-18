/** Safe local-first persistence for all games. Everything stays on this device. */

const SKYHUNTER_BEST_KEY = 'skyhunter.best-score.v1';
const SKYHUNTER_SETTINGS_KEY = 'skyhunter.settings.v1';
const FPS_BEST_KEY = 'fps.best-score.v1';
const FPS_BEST_WAVE_KEY = 'fps.best-wave.v1';
const FPS_SETTINGS_KEY = 'fps.settings.v1';

const hasStorage = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
};

const safeNumber = (value: unknown, fallback: number, min: number, max: number): number => {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
};

export interface SkyHunterSettings {
  difficulty: 'rookie' | 'patrol' | 'ace';
  muted: boolean;
  zoomed: boolean;
}

export const SKYHUNTER_DEFAULT_SETTINGS: SkyHunterSettings = { difficulty: 'patrol', muted: false, zoomed: false };

export interface FPSSettings {
  fpsWeapon: 'pistol' | 'rifle' | 'shotgun';
  muted: boolean;
  fpsSensitivity: number;
}

export const FPS_DEFAULT_SETTINGS: FPSSettings = { fpsWeapon: 'rifle', muted: false, fpsSensitivity: 0.002 };

/** Sky Hunter 3D */
export function loadSkyHunterBestScore(): number {
  if (!hasStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(SKYHUNTER_BEST_KEY);
    if (!raw) return 0;
    return safeNumber(JSON.parse(raw), 0, 0, 10_000_000);
  } catch {
    return 0;
  }
}

export function saveSkyHunterBestScore(score: number): number {
  const clean = safeNumber(score, 0, 0, 10_000_000);
  const best = Math.max(clean, loadSkyHunterBestScore());
  if (hasStorage()) {
    try {
      window.localStorage.setItem(SKYHUNTER_BEST_KEY, JSON.stringify(best));
    } catch {
      /* ignore */
    }
  }
  return best;
}

export function loadSkyHunterSettings(): SkyHunterSettings {
  if (!hasStorage()) return { ...SKYHUNTER_DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SKYHUNTER_SETTINGS_KEY);
    if (!raw) return { ...SKYHUNTER_DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<SkyHunterSettings>;
    const difficulty =
      parsed.difficulty === 'rookie' || parsed.difficulty === 'ace' || parsed.difficulty === 'patrol'
        ? parsed.difficulty
        : SKYHUNTER_DEFAULT_SETTINGS.difficulty;
    return {
      difficulty,
      muted: parsed.muted === true,
      zoomed: parsed.zoomed === true,
    };
  } catch {
    return { ...SKYHUNTER_DEFAULT_SETTINGS };
  }
}

export function saveSkyHunterSettings(settings: SkyHunterSettings): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(SKYHUNTER_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

/** FPS Game */
export function loadFPSBestScore(): number {
  if (!hasStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(FPS_BEST_KEY);
    if (!raw) return 0;
    return safeNumber(JSON.parse(raw), 0, 0, 10_000_000);
  } catch {
    return 0;
  }
}

export function saveFPSBestScore(score: number): number {
  const clean = safeNumber(score, 0, 0, 10_000_000);
  const best = Math.max(clean, loadFPSBestScore());
  if (hasStorage()) {
    try {
      window.localStorage.setItem(FPS_BEST_KEY, JSON.stringify(best));
    } catch {
      /* ignore */
    }
  }
  return best;
}

export function loadFPSBestWave(): number {
  if (!hasStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(FPS_BEST_WAVE_KEY);
    if (!raw) return 0;
    return safeNumber(JSON.parse(raw), 0, 0, 1000);
  } catch {
    return 0;
  }
}

export function saveFPSBestWave(wave: number): number {
  const clean = safeNumber(wave, 0, 0, 1000);
  const best = Math.max(clean, loadFPSBestWave());
  if (hasStorage()) {
    try {
      window.localStorage.setItem(FPS_BEST_WAVE_KEY, JSON.stringify(best));
    } catch {
      /* ignore */
    }
  }
  return best;
}

export function loadFPSSettings(): FPSSettings {
  if (!hasStorage()) return { ...FPS_DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(FPS_SETTINGS_KEY);
    if (!raw) return { ...FPS_DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<FPSSettings>;
    return {
      fpsWeapon: parsed.fpsWeapon === 'pistol' || parsed.fpsWeapon === 'rifle' || parsed.fpsWeapon === 'shotgun'
        ? parsed.fpsWeapon
        : FPS_DEFAULT_SETTINGS.fpsWeapon,
      muted: parsed.muted === true,
      fpsSensitivity: typeof parsed.fpsSensitivity === 'number' ? parsed.fpsSensitivity : FPS_DEFAULT_SETTINGS.fpsSensitivity,
    };
  } catch {
    return { ...FPS_DEFAULT_SETTINGS };
  }
}

export function saveFPSSettings(settings: FPSSettings): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(FPS_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

/** Generic helpers for other games */
export function loadBestScore(game: 'fps'): number;
export function loadBestScore(game: 'skyhunter'): number;
export function loadBestScore(game: string): number {
  if (game === 'fps') return loadFPSBestScore();
  if (game === 'skyhunter') return loadSkyHunterBestScore();
  return 0;
}

export function saveBestScore(game: 'fps', score: number): number;
export function saveBestScore(game: 'skyhunter', score: number): number;
export function saveBestScore(game: string, score: number): number {
  if (game === 'fps') return saveFPSBestScore(score);
  if (game === 'skyhunter') return saveSkyHunterBestScore(score);
  return 0;
}

export function loadSettings(): SkyHunterSettings | FPSSettings {
  // Default to skyhunter settings for backward compatibility
  return loadSkyHunterSettings();
}

export function saveSettings(settings: SkyHunterSettings | FPSSettings): void {
  if ('difficulty' in settings) {
    saveSkyHunterSettings(settings as SkyHunterSettings);
  } else {
    saveFPSSettings(settings as FPSSettings);
  }
}