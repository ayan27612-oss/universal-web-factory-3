/** Pure FPS game logic — no Three.js, no DOM: fully unit-testable. */

export type WeaponId = 'pistol' | 'rifle' | 'shotgun';
export type EnemyType = 'drone' | 'soldier' | 'heavy';

export interface WeaponConfig {
  id: WeaponId;
  name: string;
  damage: number;
  fireRate: number; // rounds per second
  spread: number; // radians
  range: number;
  ammoPerShot: number;
  maxAmmo: number;
  reloadTime: number; // ms
  recoil: number;
  muzzleFlashDuration: number;
}

export const WEAPONS: Record<WeaponId, WeaponConfig> = {
  pistol: {
    id: 'pistol',
    name: 'Sidearm',
    damage: 25,
    fireRate: 8,
    spread: 0.005,
    range: 50,
    ammoPerShot: 1,
    maxAmmo: 12,
    reloadTime: 1200,
    recoil: 0.02,
    muzzleFlashDuration: 50,
  },
  rifle: {
    id: 'rifle',
    name: 'Assault Rifle',
    damage: 18,
    fireRate: 12,
    spread: 0.015,
    range: 80,
    ammoPerShot: 1,
    maxAmmo: 30,
    reloadTime: 2000,
    recoil: 0.015,
    muzzleFlashDuration: 40,
  },
  shotgun: {
    id: 'shotgun',
    name: 'Shotgun',
    damage: 12, // per pellet
    fireRate: 1.5,
    spread: 0.15,
    range: 25,
    ammoPerShot: 8, // pellets
    maxAmmo: 6,
    reloadTime: 2500,
    recoil: 0.05,
    muzzleFlashDuration: 60,
  },
};

export interface EnemyConfig {
  type: EnemyType;
  name: string;
  health: number;
  speed: number;
  damage: number;
  attackRange: number;
  attackCooldown: number;
  scoreValue: number;
  size: number;
  color: number;
}

export const ENEMIES: Record<EnemyType, EnemyConfig> = {
  drone: {
    type: 'drone',
    name: 'Scout Drone',
    health: 30,
    speed: 8,
    damage: 10,
    attackRange: 30,
    attackCooldown: 1500,
    scoreValue: 50,
    size: 0.5,
    color: 0x4488ff,
  },
  soldier: {
    type: 'soldier',
    name: 'Soldier',
    health: 80,
    speed: 4,
    damage: 15,
    attackRange: 40,
    attackCooldown: 1000,
    scoreValue: 100,
    size: 1.8,
    color: 0x884444,
  },
  heavy: {
    type: 'heavy',
    name: 'Heavy Unit',
    health: 200,
    speed: 2,
    damage: 30,
    attackRange: 35,
    attackCooldown: 2000,
    scoreValue: 250,
    size: 2.2,
    color: 0xaa2222,
  },
};

export interface WaveConfig {
  wave: number;
  enemies: Array<{ type: EnemyType; count: number; delay: number }>;
  spawnRadius: number;
}

export const WAVES: WaveConfig[] = [
  {
    wave: 1,
    enemies: [
      { type: 'drone', count: 5, delay: 1000 },
    ],
    spawnRadius: 20,
  },
  {
    wave: 2,
    enemies: [
      { type: 'drone', count: 8, delay: 800 },
      { type: 'soldier', count: 2, delay: 2000 },
    ],
    spawnRadius: 25,
  },
  {
    wave: 3,
    enemies: [
      { type: 'drone', count: 10, delay: 600 },
      { type: 'soldier', count: 4, delay: 1500 },
    ],
    spawnRadius: 30,
  },
  {
    wave: 4,
    enemies: [
      { type: 'drone', count: 8, delay: 500 },
      { type: 'soldier', count: 6, delay: 1200 },
      { type: 'heavy', count: 1, delay: 3000 },
    ],
    spawnRadius: 35,
  },
  {
    wave: 5,
    enemies: [
      { type: 'drone', count: 12, delay: 400 },
      { type: 'soldier', count: 8, delay: 1000 },
      { type: 'heavy', count: 2, delay: 2500 },
    ],
    spawnRadius: 40,
  },
];

export interface PlayerStats {
  health: number;
  maxHealth: number;
  score: number;
  wave: number;
  kills: number;
  shotsFired: number;
  shotsHit: number;
  accuracy: number;
}

export const INITIAL_PLAYER_STATS: PlayerStats = {
  health: 100,
  maxHealth: 100,
  score: 0,
  wave: 1,
  kills: 0,
  shotsFired: 0,
  shotsHit: 0,
  accuracy: 0,
};

export interface GameState {
  phase: 'menu' | 'playing' | 'paused' | 'gameover' | 'waveTransition';
  playerStats: PlayerStats;
  currentWave: number;
  waveProgress: number; // 0-1
  enemiesRemaining: number;
  weaponId: WeaponId;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProgress: number; // 0-1
  gameTime: number;
}

/** Sanitise any incoming number: non-finite input falls back, result is clamped. */
export function clampFinite(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function calculateAccuracy(hits: number, shots: number): number {
  const h = clampFinite(hits, 0, 0, 10000);
  const s = clampFinite(shots, 0, 0, 10000);
  if (s <= 0) return 0;
  return Math.round(clampFinite((Math.min(h, s) / s) * 100, 0, 0, 100));
}

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(clampFinite(seconds, 0, 0, 359999)));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}