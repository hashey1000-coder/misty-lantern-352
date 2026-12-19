import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LOTTO, LOTTO_KEYS, validLotto, reconcileLotto, drawsOn, staleLotto, nextDrawDate } from '../lib/lotto.mjs';
import { parseALotto, parseCDay } from '../lib/sources.mjs';

const fx = (f) => fs.readFileSync(path.join(import.meta.dirname, 'fixtures', f), 'utf8');

test('LOTTO has the seven PCSO draw games', () => {
  assert.deepEqual(LOTTO_KEYS, ['658', '655', '649', '645', '642', '6d', '4d']);
  assert.equal(LOTTO['658'].name, 'Ultra Lotto 6/58');
  assert.equal(LOTTO['4d'].digits, true);
});

test('parseALotto reads jackpot games and 6D with jackpot and winners', () => {
  const r = parseALotto(fx('a-lotto-dec15.html'), '2026-12-15');
  assert.deepEqual(r['658'], { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: 0 });
  assert.deepEqual(r['649'], { n: [29, 36, 46, 41, 25, 18], jp: 25079617.67, w: 0 });
  assert.deepEqual(r['642'], { n: [11, 28, 42, 15, 18, 31], jp: 43872808.25, w: 0 });
  assert.deepEqual(r['6d'], { n: [8, 3, 9, 6, 4, 4], jp: 248289, w: 4 });
  assert.equal(r['655'], undefined);
});

test('parseALotto reads 6/55, 6/45 and 4D', () => {
  const r = parseALotto(fx('a-lotto-dec16.html'), '2026-12-16');
  assert.deepEqual(r['655'], { n: [11, 42, 53, 30, 46, 2], jp: 50485537.55, w: 0 });
  assert.deepEqual(r['645'], { n: [40, 43, 19, 39, 12, 24], jp: 34271482.26, w: 0 });
  assert.deepEqual(r['4d'], { n: [5, 8, 7, 6], jp: 71856, w: 14 });
});

test('parseALotto ignores a page for another date', () => {
  assert.deepEqual(parseALotto(fx('a-lotto-dec15.html'), '2026-12-16'), {});
});

test('parseCDay reads every game block for the date', () => {
  const r = parseCDay(fx('c-dec15.html'), '2026-12-15');
  assert.deepEqual(r.lotto['658'], { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: null });
  assert.deepEqual(r.lotto['6d'], { n: [8, 3, 9, 6, 4, 4], jp: 248289, w: null });
  assert.deepEqual(r.ez2, [{ n: [8, 25], w: null }, { n: [26, 3], w: null }, { n: [3, 21], w: null }]);
  assert.deepEqual(r.swertres, [{ n: [1, 3, 7], w: null }, { n: [1, 1, 3], w: null }, { n: [6, 8, 5], w: null }]);
});

test('parseCDay returns nothing for a page of another date', () => {
  const r = parseCDay(fx('c-dec15.html'), '2026-12-16');
  assert.deepEqual(r.lotto, {});
  assert.equal(r.ez2, null);
});

test('validLotto checks range, length and (for pick games) uniqueness', () => {
  assert.ok(validLotto('658', { n: [1, 2, 3, 4, 5, 58], jp: 1, w: 0 }));
  assert.ok(!validLotto('658', { n: [1, 2, 3, 4, 5, 59], jp: 1, w: 0 }));
  assert.ok(!validLotto('642', { n: [1, 1, 3, 4, 5, 6], jp: 1, w: 0 }));
  assert.ok(validLotto('4d', { n: [0, 0, 0, 0], jp: 10000, w: 114 }));
  assert.ok(!validLotto('4d', { n: [0, 0, 10, 0], jp: 1, w: 1 }));
  assert.ok(!validLotto('6d', { n: [1, 2, 3, 4], jp: 1, w: 1 }));
});

const A = { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: 0 };
const B = { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: null };

test('reconcileLotto publishes when both sources agree, winners from A', () => {
  const r = reconcileLotto('658', null, A, B);
  assert.deepEqual(r.draw, { n: A.n, jp: 730941675.39, w: 0 });
  assert.equal(r.changed, true);
  assert.deepEqual(r.conflicts, []);
});

test('reconcileLotto publishes nothing when one source is missing', () => {
  assert.equal(reconcileLotto('658', null, A, null).draw, null);
  assert.equal(reconcileLotto('658', null, null, B).draw, null);
});

test('reconcileLotto reports a conflict when the numbers differ', () => {
  const r = reconcileLotto('658', null, A, { ...B, n: [34, 39, 55, 14, 40, 13] });
  assert.equal(r.draw, null);
  assert.equal(r.conflicts.length, 1);
});

test('reconcileLotto keeps the jackpot empty (with a warning) when the sources disagree on it', () => {
  const r = reconcileLotto('658', null, A, { ...B, jp: 1 });
  assert.deepEqual(r.draw, { n: A.n, jp: null, w: 0 });
  assert.equal(r.warnings.length, 1);
});

test('reconcileLotto never changes published numbers, but fills a missing jackpot/winners once', () => {
  const cur = { n: A.n, jp: null, w: null };
  const r = reconcileLotto('658', cur, A, B);
  assert.deepEqual(r.draw, { n: A.n, jp: 730941675.39, w: 0 });
  const bad = reconcileLotto('658', { n: A.n, jp: 1, w: 0 }, { ...A, n: [1, 2, 3, 4, 5, 6] }, B);
  assert.deepEqual(bad.draw.n, A.n);
  assert.equal(bad.conflicts.length, 1);
  assert.equal(bad.changed, false);
});

test('drawsOn follows the PCSO weekly schedule', () => {
  assert.deepEqual(drawsOn('2026-12-15'), ['658', '649', '642', '6d']); // Tuesday
  assert.deepEqual(drawsOn('2026-12-16'), ['655', '645', '4d']); // Wednesday
  assert.deepEqual(drawsOn('2026-12-20'), ['658', '649']); // Sunday
});

test('nextDrawDate finds the next scheduled day on or after a date', () => {
  assert.equal(nextDrawDate('658', '2026-12-16'), '2026-12-18');
  assert.equal(nextDrawDate('658', '2026-12-18'), '2026-12-18');
});

test('staleLotto flags a scheduled draw missing 2h after 9 PM, and yesterday', () => {
  const data = { 658: { '2026-12-15': A } };
  // Wednesday 2026-12-16 23:30: yesterday (Tue) 6/49, 6/42, 6D missing; today's 6/55, 6/45, 4D missing (past 23:00)
  const s = staleLotto(data, '2026-12-16', 23 * 60 + 30);
  assert.deepEqual(s.sort(), ['2026-12-15 642', '2026-12-15 649', '2026-12-15 6d', '2026-12-16 4d', '2026-12-16 645', '2026-12-16 655']);
  assert.deepEqual(staleLotto(data, '2026-12-16', 22 * 60).length, 3);
});

test('parseCDay accepts zero-padded days ("December 04, 2026")', () => {
  const html = '<a class="lotto-type-link" data-date="December 04, 2026" data-type="4D Lotto" href="x"><h3>4D Lotto:</h3></a> <p>5 9 3 8</p> <p class="--jackpot">P117,681.00</p>';
  assert.deepEqual(parseCDay(html, '2026-12-04').lotto['4d'], { n: [5, 9, 3, 8], jp: 117681, w: null });
});

test('parseALotto keeps the numbers when the prize and winners are still placeholders', () => {
  const html = '<p>6D Lotto December 19, 2026 9:00 PM 7-3-8-7-2-1 First Prize ₱* Number of Winner(s) * You may also want</p>'
    + '<p>6/42 Lotto December 19, 2026 Winning Combination 28-20-15-41-02-08 Jackpot Prize ₱ * Jackpot Winner (6 out of 6) TBA</p>';
  const r = parseALotto(html, '2026-12-19');
  assert.deepEqual(r['6d'], { n: [7, 3, 8, 7, 2, 1], jp: null, w: null });
  assert.deepEqual(r['642'], { n: [28, 20, 15, 41, 2, 8], jp: null, w: null });
});

test('a draw found with a placeholder prize publishes, then gets its prize and winners on a later run', () => {
  const a1 = { n: [7, 3, 8, 7, 2, 1], jp: null, w: null }, b = { n: [7, 3, 8, 7, 2, 1], jp: 564890.92, w: null };
  const first = reconcileLotto('6d', undefined, a1, b);
  assert.deepEqual(first.draw, { n: [7, 3, 8, 7, 2, 1], jp: null, w: null });
  const later = reconcileLotto('6d', first.draw, { ...a1, jp: 564890.92, w: 0 }, b);
  assert.deepEqual(later.draw, { n: [7, 3, 8, 7, 2, 1], jp: 564890.92, w: 0 });
});
