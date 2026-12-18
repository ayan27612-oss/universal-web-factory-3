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
  clampOpacity,
  clampRange,
  clampStartNumber,
  formatPageNumber,
  pageNumberPoint,
  rotatedStart,
  tileCenters,
  centeredRect,
  sanitizeMetadataValue,
  cleanMetadata,
  pdfVersionFromHeader,
  pageSizeLabel,
  toGrayscaleValue,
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

test('clamps are safe', () => {
  assert.equal(clampOpacity(0), 0.05);
  assert.equal(clampOpacity(5), 1);
  assert.equal(clampOpacity(Number.NaN), 0.3);
  assert.equal(clampRange(999, 0, 40, 8), 40);
  assert.equal(clampStartNumber(0), 1);
  assert.equal(clampStartNumber(3.9), 3);
});

test('formatPageNumber renders all kinds', () => {
  assert.equal(formatPageNumber('plain', 2, 9, 'Page', 'of'), '2');
  assert.equal(formatPageNumber('slash', 2, 9, 'Page', 'of'), '2 / 9');
  assert.equal(formatPageNumber('pageOf', 2, 9, 'Page', 'of'), 'Page 2 of 9');
});

test('pageNumberPoint places corners and center', () => {
  const bl = pageNumberPoint('bottom-left', 600, 800, 36, 50, 11);
  assert.equal(bl.x, 36);
  assert.ok(bl.y > 36 && bl.y < 50);
  const tc = pageNumberPoint('top-center', 600, 800, 36, 50, 11);
  assert.equal(tc.x, 275);
  assert.equal(tc.y, 800 - 36 - 11);
  const br = pageNumberPoint('bottom-right', 600, 800, 36, 50, 11);
  assert.equal(br.x, 600 - 36 - 50);
});

test('rotatedStart compensates rotation', () => {
  assert.deepEqual(rotatedStart(100, 200, 40, 20, 0), { x: 80, y: 190 });
  const r = rotatedStart(0, 0, 40, 20, 90);
  assert.ok(Math.abs(r.x - 10) < 1e-9 && Math.abs(r.y + 20) < 1e-9);
});

test('tileCenters covers the page', () => {
  const cs = tileCenters(600, 800, 200, 200);
  assert.ok(cs.length >= 12);
  assert.ok(cs.every((c) => c.x > 0 && c.y > 0));
});

test('centeredRect clamps inside the page', () => {
  assert.deepEqual(centeredRect(0.5, 0.5, 600, 800, 200, 100), { x: 200, y: 350, width: 200, height: 100 });
  const edge = centeredRect(0, 0, 600, 800, 200, 100);
  assert.equal(edge.x, 0);
  assert.equal(edge.y, 700);
});

test('metadata sanitizing trims and caps', () => {
  assert.equal(sanitizeMetadataValue('  My   Title  '), 'My Title');
  assert.equal(sanitizeMetadataValue('x'.repeat(400)).length, 300);
  const cleaned = cleanMetadata({ title: ' T ', author: '', subject: 'S', creator: 'C', keywords: 'k', producer: 'P' });
  assert.deepEqual(cleaned, { title: 'T', author: '', subject: 'S', creator: 'C', keywords: 'k', producer: 'P' });
});

test('pdfVersionFromHeader finds version or null', () => {
  assert.equal(pdfVersionFromHeader('%PDF-1.7\n...'), '1.7');
  assert.equal(pdfVersionFromHeader('junk %PDF-2.0'), '2.0');
  assert.equal(pdfVersionFromHeader('no header'), null);
});

test('pageSizeLabel names known sizes and falls back to mm', () => {
  assert.equal(pageSizeLabel(595.28, 841.89), 'A4');
  assert.equal(pageSizeLabel(841.89, 595.28), 'A4');
  assert.equal(pageSizeLabel(612, 792), 'Letter');
  assert.match(pageSizeLabel(400, 300), /mm/);
});

test('toGrayscaleValue handles luma, contrast and B&W', () => {
  assert.equal(toGrayscaleValue(255, 0, 0, 0, false), Math.round(0.299 * 255));
  assert.equal(toGrayscaleValue(255, 255, 255, 0, false), 255);
  assert.equal(toGrayscaleValue(0, 0, 0, 0, false), 0);
  assert.equal(toGrayscaleValue(200, 200, 200, 0, true), 255);
  assert.equal(toGrayscaleValue(50, 50, 50, 0, true), 0);
  assert.ok(toGrayscaleValue(200, 200, 200, 60, false) >= 200);
  assert.ok(toGrayscaleValue(200, 200, 200, -60, false) < 200);
});

test('fileStem sanitizes names', () => {
  assert.equal(fileStem('My Report (final).PDF'), 'My Report final');
  assert.equal(fileStem(''), 'document');
  assert.equal(fileStem('a/b/c.pdf'), 'c');
});
