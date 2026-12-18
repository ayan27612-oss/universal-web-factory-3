/** Safe local-first persistence for Sky Hunter 3D. Everything stays on this device. */

const BEST_KEY = 'skyhunter.best-score.v1';
const SETTINGS_KEY = 'skyhunter.settings.v1';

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

export interface GameSettings {
  difficulty: 'rookie' | 'patrol' | 'ace';
  muted: boolean;
  zoomed: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = { difficulty: 'patrol', muted: false, zoomed: false };

export function loadBestScore(): number {
  if (!hasStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (!raw) return 0;
    return safeNumber(JSON.parse(raw), 0, 0, 10_000_000);
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): number {
  const clean = safeNumber(score, 0, 0, 10_000_000);
  const best = Math.max(clean, loadBestScore());
  if (hasStorage()) {
    try {
      window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
    } catch {
      /* storage unavailable (private mode) — game still works, best simply is not kept */
    }
  }
  return best;
}

export function loadSettings(): GameSettings {
  if (!hasStorage()) return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const difficulty =
      parsed.difficulty === 'rookie' || parsed.difficulty === 'ace' || parsed.difficulty === 'patrol'
        ? parsed.difficulty
        : DEFAULT_SETTINGS.difficulty;
    return {
      difficulty,
      muted: parsed.muted === true,
      zoomed: parsed.zoomed === true,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore — settings are a convenience, never a requirement */
  }
}
