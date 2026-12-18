import { describe, expect, it } from 'vitest';
import {
  BIRD_KINDS,
  DIFFICULTIES,
  accuracyPercent,
  afterShot,
  canFire,
  comboMultiplier,
  formatClock,
  pickBirdKind,
  pointsForBird,
  spawnIntervalSec,
} from './engine';

describe('comboMultiplier', () => {
  it('pays ×1 for the first hits, then steps up', () => {
    expect(comboMultiplier(0)).toBe(1);
    expect(comboMultiplier(2)).toBe(1);
    expect(comboMultiplier(3)).toBe(1.5);
    expect(comboMultiplier(4)).toBe(1.5);
    expect(comboMultiplier(5)).toBe(2);
    expect(comboMultiplier(99)).toBe(2);
  });

  it('is safe for junk input', () => {
    expect(comboMultiplier(Number.NaN)).toBe(1);
    expect(comboMultiplier(Number.POSITIVE_INFINITY)).toBe(1);
    expect(comboMultiplier(-4)).toBe(1);
  });
});

describe('pointsForBird', () => {
  it('scores base points on a cold streak', () => {
    expect(pointsForBird('mallard', 0, 'patrol')).toBe(100);
    expect(pointsForBird('golden', 0, 'patrol')).toBe(500);
  });

  it('applies streak and difficulty multipliers', () => {
    expect(pointsForBird('pheasant', 3, 'patrol')).toBe(225);
    expect(pointsForBird('songbird', 6, 'ace')).toBe(200 * 2 * 2);
    expect(pointsForBird('mallard', 0, 'ace')).toBe(200);
  });

  it('never returns NaN or a negative score', () => {
    const v = pointsForBird('mallard', Number.NaN, 'patrol');
    expect(Number.isFinite(v)).toBe(true);
    expect(v).toBeGreaterThan(0);
  });
});

describe('accuracyPercent', () => {
  it('computes rounded percentages', () => {
    expect(accuracyPercent(7, 10)).toBe(70);
    expect(accuracyPercent(1, 3)).toBe(33);
    expect(accuracyPercent(10, 10)).toBe(100);
  });

  it('handles zero shots and junk without NaN', () => {
    expect(accuracyPercent(0, 0)).toBe(0);
    expect(accuracyPercent(Number.NaN, Number.NaN)).toBe(0);
    expect(accuracyPercent(50, 10)).toBe(100);
  });
});

describe('pickBirdKind', () => {
  it('respects the weighted bands incl. the rare golden bird', () => {
    expect(pickBirdKind(0)).toBe('mallard');
    expect(pickBirdKind(0.449)).toBe('mallard');
    expect(pickBirdKind(0.45)).toBe('pheasant');
    expect(pickBirdKind(0.75)).toBe('songbird');
    expect(pickBirdKind(0.95)).toBe('golden');
    expect(pickBirdKind(0.999)).toBe('golden');
  });

  it('clamps out-of-range input into the bands', () => {
    expect(pickBirdKind(-1)).toBe('mallard');
    expect(pickBirdKind(Number.NaN)).toBe('mallard');
    expect(pickBirdKind(42)).toBe('golden');
  });
});

describe('round configs stay sane', () => {
  it('every difficulty is playable and distinct', () => {
    expect(DIFFICULTIES.rookie.durationSec).toBeGreaterThan(DIFFICULTIES.patrol.durationSec);
    expect(DIFFICULTIES.patrol.durationSec).toBeGreaterThan(DIFFICULTIES.ace.durationSec);
    expect(DIFFICULTIES.ace.scoreMul).toBe(2);
    expect(DIFFICULTIES.rookie.birdScale).toBeGreaterThan(1);
    for (const cfg of Object.values(DIFFICULTIES)) {
      expect(cfg.clipSize).toBeGreaterThan(0);
      expect(cfg.spawnMaxSec).toBeGreaterThan(cfg.spawnMinSec);
      expect(cfg.maxConcurrent).toBeGreaterThan(0);
    }
  });

  it('bird weights sum to 100 and golden is the jackpot', () => {
    const total = Object.values(BIRD_KINDS).reduce((a, b) => a + b.weight, 0);
    expect(total).toBe(100);
    expect(BIRD_KINDS.golden.points).toBe(Math.max(...Object.values(BIRD_KINDS).map((b) => b.points)));
    expect(BIRD_KINDS.songbird.speed).toBeGreaterThan(BIRD_KINDS.mallard.speed);
  });
});

describe('spawnIntervalSec & formatClock & ammo', () => {
  it('spawns get faster as the round progresses', () => {
    const cfg = DIFFICULTIES.patrol;
    const early = spawnIntervalSec(cfg, 0, 0.5);
    const late = spawnIntervalSec(cfg, 1, 0.5);
    expect(late).toBeLessThan(early);
    expect(early).toBeGreaterThan(0);
  });

  it('formats the round clock', () => {
    expect(formatClock(47)).toBe('0:47');
    expect(formatClock(90)).toBe('1:30');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(Number.NaN)).toBe('0:00');
    expect(formatClock(-5)).toBe('0:00');
  });

  it('guards firing state', () => {
    expect(canFire(6, false)).toBe(true);
    expect(canFire(0, false)).toBe(false);
    expect(canFire(3, true)).toBe(false);
    expect(afterShot(1)).toBe(0);
    expect(afterShot(0)).toBe(0);
    expect(afterShot(Number.NaN)).toBe(0);
  });
});
