import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampQuality,
  effectiveDimensions,
  formatBytes,
  optimizedFilename,
  outputMime,
  relativeBarPercent,
  savingsPercent,
  validateImageInput,
} from './engine.js';

test('clampQuality clamps and guards NaN/Infinity', () => {
  assert.equal(clampQuality(80), 80);
  assert.equal(clampQuality(5), 10);
  assert.equal(clampQuality(250), 100);
  assert.equal(clampQuality(Number.NaN), 80);
  assert.equal(clampQuality(Number.POSITIVE_INFINITY), 80);
  assert.equal(clampQuality(66.6), 67);
});

test('formatBytes renders B / KB / MB and guards bad input', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1024), '1.0 KB');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(2.5 * 1024 * 1024), '2.50 MB');
  assert.equal(formatBytes(Number.NaN), '0 B');
  assert.equal(formatBytes(-5), '0 B');
});

test('savingsPercent computes saved share and clamps', () => {
  assert.equal(savingsPercent(1000, 400), 60);
  assert.equal(savingsPercent(1000, 1000), 0);
  assert.equal(savingsPercent(1000, 1200), -20);
  assert.equal(savingsPercent(0, 100), 0);
  assert.equal(savingsPercent(Number.NaN, 100), 0);
});

test('relativeBarPercent stays within 1..100', () => {
  assert.equal(relativeBarPercent(1000, 250), 25);
  assert.equal(relativeBarPercent(1000, 5000), 100);
  assert.equal(relativeBarPercent(0, 500), 100);
});

test('effectiveDimensions scales down preserving aspect, never upscales', () => {
  assert.deepEqual(effectiveDimensions(3200, 2400, 1600), { width: 1600, height: 1200 });
  assert.deepEqual(effectiveDimensions(800, 600, 1600), { width: 800, height: 600 });
  assert.deepEqual(effectiveDimensions(800, 600, 0), { width: 800, height: 600 });
  assert.deepEqual(effectiveDimensions(1000, 333, 500), { width: 500, height: 167 });
});

test('mime, filename and validation helpers', () => {
  assert.equal(outputMime('webp'), 'image/webp');
  assert.equal(outputMime('png'), 'image/png');
  assert.equal(optimizedFilename('My Photo.PNG', 'jpeg'), 'My-Photo-pixeltrim.jpg');
  assert.equal(validateImageInput({ type: 'image/png', size: 1024 }), null);
  assert.match(validateImageInput({ type: 'image/gif', size: 1024 }) ?? '', /PNG, JPG and WebP/);
  assert.match(validateImageInput({ type: 'text/plain', size: 1024 }) ?? '', /not an image/);
  assert.match(validateImageInput({ type: 'image/png', size: 0 }) ?? '', /empty/);
});
