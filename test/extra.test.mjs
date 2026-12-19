import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slotPage, yesterdayPage } from '../lib/pages/extra.mjs';
import { parseCDay } from '../lib/sources.mjs';

const D = (n, w = null) => ({ n, w });
const ctx = (today, nowMin) => ({
  today, nowMin,
  dates: { ez2: ['2026-12-17', '2026-12-18'] },
  data: { ez2: { '2026-12-17': [D([1, 10], 5), D([2, 3], 6), D([4, 5], 7)], '2026-12-18': [D([25, 3], 91), D([5, 27], 286), D([2, 29], 9)] } },
});

test('slot page keeps a live today card after the draw time while the result is pending', () => {
  const p = slotPage('ez2', 0, ctx('2026-12-19', 14 * 60 + 30));
  assert.match(p.body, /data-date="2026-12-19"[^]*data-slot="0"/);
});

test('slot page shows no today card on a no-draw day', () => {
  const p = slotPage('ez2', 0, ctx('2026-04-03', 15 * 60));
  assert.doesNotMatch(p.body, /data-slot="0"/);
});

test('yesterday page does not link to a day page that has no results', () => {
  const p = yesterdayPage('ez2', ctx('2027-01-01', 600));
  assert.doesNotMatch(p.body, /december-31-2026/);
});

test('parseCDay maps an empty jackpot paragraph to null', () => {
  const html = '<a class="lotto-type-link" data-date="December 16, 2026" data-type="4D Lotto" href="x"><h3>4D Lotto:</h3></a> <p>5 8 7 6</p> <p class="--jackpot"></p>';
  assert.equal(parseCDay(html, '2026-12-16').lotto['4d'].jp, null);
});
