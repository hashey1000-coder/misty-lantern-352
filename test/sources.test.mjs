import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseInlineData, parseADay } from '../lib/sources.mjs';

const fx = (f) => fs.readFileSync(new URL(`./fixtures/${f}`, import.meta.url), 'utf8');

test('source B EZ2 data: 2026-12-18 with winners', () => {
  const d = parseInlineData(fx('b-ez2.html'), 'B_EZ2', 'ez2');
  assert.deepEqual(d['2026-12-18'], [{ n: [25, 3], w: 91 }, { n: [5, 27], w: 286 }, { n: [2, 29], w: 281 }]);
});
test('source B EZ2 data merges initial object and Object.assign blocks', () => {
  const d = parseInlineData(fx('b-ez2.html'), 'B_EZ2', 'ez2');
  assert.ok(d['2026-01-01'] && d['2026-06-12'] && d['2026-12-05']);
});
test('source B Swertres data: 2026-12-18 and leading zero on 12-17 5PM', () => {
  const d = parseInlineData(fx('b-swertres.html'), 'B_SWERTRES', 'swertres');
  assert.deepEqual(d['2026-12-18'], [{ n: [6, 1, 7], w: 443 }, { n: [2, 3, 8], w: 206 }, { n: [6, 2, 1], w: 595 }]);
  assert.deepEqual(d['2026-12-17'][1].n, [0, 3, 8]);
});
test('source B null slots stay null', () => {
  const html = '<script>var B_EZ2 = {"2026-12-19":[[4,5,null],null,null]};</script>';
  assert.deepEqual(parseInlineData(html, 'B_EZ2', 'ez2')['2026-12-19'], [{ n: [4, 5], w: null }, null, null]);
});
test('parseInlineData on unrelated html returns {}', () => {
  assert.deepEqual(parseInlineData('<html>nothing</html>', 'B_EZ2', 'ez2'), {});
});
test('source A EZ2 day page, zero-padded numbers', () => {
  assert.deepEqual(parseADay(fx('a-ez2-2026-12-18.html'), 'ez2'),
    [{ n: [25, 3], w: null }, { n: [5, 27], w: null }, { n: [2, 29], w: null }]);
});
test('source A Swertres day page', () => {
  assert.deepEqual(parseADay(fx('a-swertres-2026-12-18.html'), 'swertres'),
    [{ n: [6, 1, 7], w: null }, { n: [2, 3, 8], w: null }, { n: [6, 2, 1], w: null }]);
});
test('source A partial day: unpublished slot is null', () => {
  const html = '<p>December 19, 2026 2D Lotto Results</p><p>2:00 PM 07-14</p><p>5:00 PM -</p><p>9:00 PM</p><p>~Source/Courtesy</p>';
  assert.deepEqual(parseADay(html, 'ez2'), [{ n: [7, 14], w: null }, null, null]);
});
test('source A unparseable page returns null', () => {
  assert.equal(parseADay('<html>404 not found</html>', 'ez2'), null);
});

import { parseAHistory } from '../lib/sources.mjs';
test('source A EZ2 history table: sampled dates, zero-padded', () => {
  const h = parseAHistory(fx('a-ez2-history.html'), 'ez2');
  assert.deepEqual(h['2026-12-18'], [{ n: [25, 3], w: null }, { n: [5, 27], w: null }, { n: [2, 29], w: null }]);
  assert.deepEqual(h['2026-11-01'][2], { n: [15, 9], w: null });
  assert.deepEqual(h['2026-01-01'][0], { n: [7, 10], w: null });
});
test('source A Swertres history table', () => {
  const h = parseAHistory(fx('a-swertres-history.html'), 'swertres');
  assert.deepEqual(h['2026-12-17'], [{ n: [8, 1, 0], w: null }, { n: [0, 3, 8], w: null }, { n: [3, 9, 4], w: null }]);
});
test('history row with an unpublished cell gives null for that slot', () => {
  const html = '<table><tr><td>Draw Date</td><td>2:00 PM</td><td>5:00 PM</td><td>9:00 PM</td></tr><tr><td>Dec 19, 2026</td><td>07-14</td><td>-</td><td></td></tr></table>';
  assert.deepEqual(parseAHistory(html, 'ez2')['2026-12-19'], [{ n: [7, 14], w: null }, null, null]);
});
