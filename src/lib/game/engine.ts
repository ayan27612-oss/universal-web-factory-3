/** Pure Sky Hunter 3D rules — scoring, rounds, spawn weights. No DOM, no Three.js: fully unit-testable. */

export type DifficultyId = 'rookie' | 'patrol' | 'ace';
export type BirdKindId = 'mallard' | 'pheasant' | 'songbird' | 'golden';

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  blurb: string;
  durationSec: number;
  /** Multiplies base bird speed. */
  speedScale: number;
  /** Bird visual + hitbox scale. Smaller = harder to hit. */
  birdScale: number;
  /** Score multiplier for the whole round. */
  scoreMul: number;
  spawnMinSec: number;
  spawnMaxSec: number;
  maxConcurrent: number;
  clipSize: number;
  reloadMs: number;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  rookie: {
    id: 'rookie',
    label: 'Dawn Rookie',
    blurb: '90 seconds · big, slow birds · learn to lead your shots',
    durationSec: 90,
    speedScale: 0.72,
    birdScale: 1.28,
    scoreMul: 1,
    spawnMinSec: 1.7,
    spawnMaxSec: 2.7,
    maxConcurrent: 4,
    clipSize: 6,
    reloadMs: 900,
  },
  patrol: {
    id: 'patrol',
    label: 'Dawn Patrol',
    blurb: '60 seconds · the classic hunt · steady pace',
    durationSec: 60,
    speedScale: 1,
    birdScale: 1,
    scoreMul: 1,
    spawnMinSec: 1.15,
    spawnMaxSec: 2.0,
    maxConcurrent: 6,
    clipSize: 6,
    reloadMs: 900,
  },
  ace: {
    id: 'ace',
    label: 'Sky Ace',
    blurb: '45 seconds · fast small birds · double points',
    durationSec: 45,
    speedScale: 1.45,
    birdScale: 0.82,
    scoreMul: 2,
    spawnMinSec: 0.7,
    spawnMaxSec: 1.3,
    maxConcurrent: 8,
    clipSize: 6,
    reloadMs: 800,
  },
};

export interface BirdKindConfig {
  id: BirdKindId;
  label: string;
  points: number;
  /** Relative flight speed against the mallard = 1 baseline. */
  speed: number;
  size: number;
  /** Spawn weight out of 100. */
  weight: number;
}

export const BIRD_KINDS: Record<BirdKindId, BirdKindConfig> = {
  mallard: { id: 'mallard', label: 'Mallard Duck', points: 100, speed: 1, size: 1.05, weight: 45 },
  pheasant: { id: 'pheasant', label: 'Ringneck Pheasant', points: 150, speed: 1.22, size: 0.98, weight: 30 },
  songbird: { id: 'songbird', label: 'Songbird', points: 200, speed: 1.55, size: 0.74, weight: 20 },
  golden: { id: 'golden', label: 'Golden Rail', points: 500, speed: 1.08, size: 0.9, weight: 5 },
};

export const BIRD_IDS: BirdKindId[] = ['mallard', 'pheasant', 'songbird', 'golden'];

/** Sanitise any incoming number: non-finite input falls back, result is clamped. */
export function clampFinite(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/** Streak multiplier: careful shots pay. 0–2 hits ×1, 3–4 ×1.5, 5+ ×2. */
export function comboMultiplier(streak: number): number {
  const s = Math.floor(clampFinite(streak, 0, 0, 999));
  if (s >= 5) return 2;
  if (s >= 3) return 1.5;
  return 1;
}

/** Points for downing a bird, given the streak *before* this hit. */
export function pointsForBird(kind: BirdKindId, streakBefore: number, difficulty: DifficultyId): number {
  const base = BIRD_KINDS[kind]?.points ?? 100;
  const cfg = DIFFICULTIES[difficulty] ?? DIFFICULTIES.patrol;
  const raw = base * comboMultiplier(streakBefore) * cfg.scoreMul;
  return Math.round(clampFinite(raw, base, 0, 1_000_000));
}

/** Accuracy as a whole percent 0–100. Zero shots = 0, never NaN. */
export function accuracyPercent(hits: number, shots: number): number {
  const h = clampFinite(hits, 0, 0, 1_000_000);
  const s = clampFinite(shots, 0, 0, 1_000_000);
  if (s <= 0) return 0;
  return Math.round(clampFinite((Math.min(h, s) / s) * 100, 0, 0, 100));
}

/** Weighted species pick. `rand` is injected so tests (and spawns) stay deterministic. */
export function pickBirdKind(rand: number): BirdKindId {
  const r = clampFinite(rand, 0, 0, 0.999999) * 100;
  let acc = 0;
  for (const id of BIRD_IDS) {
    acc += BIRD_KINDS[id].weight;
    if (r < acc) return id;
  }
  return 'mallard';
}

/** Spawn interval breathes in as the round progresses: busy finish, calm start. */
export function spawnIntervalSec(cfg: DifficultyConfig, progress01: number, rand: number): number {
  const p = clampFinite(progress01, 0, 0, 1);
  const r = clampFinite(rand, 0, 0, 0.999999);
  const start = cfg.spawnMinSec + (cfg.spawnMaxSec - cfg.spawnMinSec) * r;
  const end = start * 0.6;
  return clampFinite(start + (end - start) * p, start, 0.25, 10);
}

/** Timer label, e.g. 47 -> "0:47". Always a safe string. */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(clampFinite(seconds, 0, 0, 5999)));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function canFire(ammo: number, reloading: boolean): boolean {
  return !reloading && clampFinite(ammo, 0, 0, 999) >= 1;
}

export function afterShot(ammo: number): number {
  return Math.max(0, Math.floor(clampFinite(ammo, 0, 0, 999)) - 1);
}
