import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBytes,
  savingsPercent,
  parsePageRanges,
  flattenRanges,
  remainingPages,
  presetById,
  clampDpi,
  clampQuality,
  fileStem,
} from './pdfEngine';

test('formatBytes handles zero, NaN and units', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(Number.NaN), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.match(formatBytes(2048), /KB/);
  assert.match(formatBytes(5 * 1024 * 1024), /MB/);
});

test('savingsPercent clamps into 0..100', () => {
  assert.equal(savingsPercent(1000, 250), 75);
  assert.equal(savingsPercent(1000, 1500), 0);
  assert.equal(savingsPercent(0, 10), 0);
  assert.equal(savingsPercent(Number.NaN, 10), 0);
});

test('parsePageRanges parses ranges and single pages', () => {
  assert.deepEqual(parsePageRanges('1-3, 5', 10), [[1, 2, 3], [5]]);
  assert.deepEqual(parsePageRanges(' 2 - 4 ,7 ', 9), [[2, 3, 4], [7]]);
  assert.deepEqual(flattenRanges(parsePageRanges('1-2,4', 5)), [1, 2, 4]);
});

test('parsePageRanges rejects invalid input', () => {
  assert.throws(() => parsePageRanges('', 5));
  assert.throws(() => parsePageRanges('a-b', 5));
  assert.throws(() => parsePageRanges('5-2', 9));
  assert.throws(() => parsePageRanges('1-99', 5));
  assert.throws(() => parsePageRanges('0', 5));
  assert.throws(() => parsePageRanges('1', 0));
  assert.throws(() => parsePageRanges('1,,', 0));
});

test('remainingPages removes selected pages safely', () => {
  assert.deepEqual(remainingPages(5, [2, 4]), [1, 3, 5]);
  assert.deepEqual(remainingPages(3, [99, -1, Number.NaN]), [1, 2, 3]);
  assert.deepEqual(remainingPages(2, [1, 2]), []);
});

test('presets and clamps are safe', () => {
  assert.equal(presetById('strong').jpegQuality, 0.55);
  assert.equal(presetById('bogus').id, 'balanced');
  assert.equal(clampDpi(72), 72);
  assert.equal(clampDpi(999), 300);
  assert.equal(clampDpi(Number.NaN), 150);
  assert.equal(clampQuality(0), 10);
  assert.equal(clampQuality(500), 100);
  assert.equal(clampQuality(Number.NaN), 85);
});

test('fileStem sanitizes names', () => {
  assert.equal(fileStem('My Report (final).PDF'), 'My Report final');
  assert.equal(fileStem(''), 'document');
  assert.equal(fileStem('a/b/c.pdf'), 'c');
});
