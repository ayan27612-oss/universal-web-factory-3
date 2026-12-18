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
  pageSizeFor,
  fitRect,
  clampMargin,
  parseInline,
  parseMarkdown,
  wrapWords,
  toWinAnsi,
  snapRotation,
  clampCropPercents,
  rectFromPercentCrop,
  moveItem,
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

test('pageSizeFor handles A4/Letter/Fit and landscape swap', () => {
  assert.deepEqual(pageSizeFor('a4', 100, 200), { w: 595.28, h: 841.89 });
  assert.deepEqual(pageSizeFor('a4', 400, 100), { w: 841.89, h: 595.28 });
  assert.deepEqual(pageSizeFor('letter', 100, 100), { w: 612, h: 792 });
  assert.deepEqual(pageSizeFor('fit', 800, 600), { w: 800, h: 600 });
  assert.deepEqual(pageSizeFor('fit', Number.NaN, 0), { w: 612, h: 792 });
});

test('fitRect centers and respects margins', () => {
  const r = fitRect(612, 792, 200, 100, 48);
  assert.equal(r.width, 516);
  assert.ok(r.x >= 48 && r.y >= 48);
  assert.equal(clampMargin(24), 24);
  assert.equal(clampMargin(999), 0);
  assert.equal(clampMargin(Number.NaN), 0);
});

test('parseInline splits bold, italic and code', () => {
  const segs = parseInline('hi **bold** and *it* `x` end');
  assert.deepEqual(segs.map((s) => s.text), ['hi ', 'bold', ' and ', 'it', ' ', 'x', ' end']);
  assert.equal(segs[1].bold, true);
  assert.equal(segs[3].italic, true);
  assert.equal(segs[5].code, true);
});

test('parseMarkdown builds blocks and plain mode stays literal', () => {
  const blocks = parseMarkdown('# Title\n\nHello **world**\n\n- one\n- two\n\n> quote\n\n```\ncode();\n```');
  assert.deepEqual(blocks.map((b) => b.type), ['heading', 'paragraph', 'list', 'quote', 'code']);
  const plain = parseMarkdown('# not a heading\n\ntext', false);
  assert.deepEqual(plain.map((b) => b.type), ['paragraph', 'paragraph']);
});

test('wrapWords and toWinAnsi are safe', () => {
  assert.deepEqual(wrapWords('one two three four', 11, (s) => s.length), ['one two', 'three four']);
  assert.equal(toWinAnsi('“hi” — ok…'), '"hi" - ok...');
  assert.equal(toWinAnsi('हिन्दी'), '');
});

test('snapRotation normalizes to right angles', () => {
  assert.equal(snapRotation(0), 0);
  assert.equal(snapRotation(90), 90);
  assert.equal(snapRotation(450), 90);
  assert.equal(snapRotation(-90), 270);
  assert.equal(snapRotation(Number.NaN), 0);
});

test('crop percents clamp and convert to pdf rect', () => {
  assert.deepEqual(rectFromPercentCrop(600, 800, { left: 10, right: 10, top: 25, bottom: 0 }), { x: 60, y: 0, width: 480, height: 600 });
  const c = clampCropPercents({ left: 40, right: 40, top: 40, bottom: 40 });
  assert.ok(c.left + c.right <= 80 && c.top + c.bottom <= 80);
  assert.deepEqual(clampCropPercents({ left: -5, right: 99, top: Number.NaN, bottom: 10 }), { left: 0, top: 0, right: 40, bottom: 10 });
});

test('moveItem reorders without mutating', () => {
  const a = [1, 2, 3];
  assert.deepEqual(moveItem(a, 0, 2), [2, 3, 1]);
  assert.deepEqual(moveItem(a, 5, 0), [1, 2, 3]);
  assert.deepEqual(a, [1, 2, 3]);
});

test('fileStem sanitizes names', () => {
  assert.equal(fileStem('My Report (final).PDF'), 'My Report final');
  assert.equal(fileStem(''), 'document');
  assert.equal(fileStem('a/b/c.pdf'), 'c');
});
