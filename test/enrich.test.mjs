import { test } from 'node:test';
import assert from 'node:assert/strict';
import { capShared } from '../lib/pages/enrich.mjs';
import { dayStory, lottoOddsTable } from '../lib/pages/sections.mjs';

test('capShared keeps an identical shared section on at most 3 pages, preferring today pages', () => {
  const sec = '<h2 class="sx">Same</h2><p>shared text</p>';
  const pages = ['/how-to-win-ez2/', '/a/', '/b/', '/ez2-result-today/', '/c/'].map((path) => ({ path, body: `<section>${sec}</section>` }));
  capShared(pages, 3);
  const kept = pages.filter((p) => p.body.includes('shared text')).map((p) => p.path);
  assert.equal(kept.length, 3);
  assert.ok(kept.includes('/ez2-result-today/'));
  assert.ok(kept.includes('/how-to-win-ez2/'));
});

test('capShared never drops sections whose text differs', () => {
  const pages = [1, 2, 3, 4, 5].map((i) => ({ path: `/p${i}/`, body: `<section><h2 class="sx">Data</h2><p>value ${i}</p></section>` }));
  capShared(pages, 3);
  assert.ok(pages.every((p) => p.body.includes('value')));
});

test('dayStory reports gaps, last repeat and winners vs average', () => {
  const D = (n, w) => ({ n, w });
  const ctx = { today: '2026-12-03', dates: { ez2: ['2026-12-01', '2026-12-02', '2026-12-03'] }, data: { ez2: {
    '2026-12-01': [D([5, 9], 100), D([1, 2], 100), D([3, 4], 100)],
    '2026-12-02': [D([7, 8], 100), D([6, 10], 100), D([11, 12], 100)],
    '2026-12-03': [D([5, 9], 300), null, null] } } };
  const h = dayStory('ez2', ctx, '2026-12-03');
  assert.match(h, /05 had last appeared 5 draws earlier/);
  assert.match(h, /last came out on December 1, 2026 at 2:00 PM/);
  assert.match(h, /300 winning bets, against a 30-day 2PM average of 100/);
});

test('lottoOddsTable gives exact 6/42 odds', () => {
  const h = lottoOddsTable('642');
  assert.match(h, /1 in 5,245,786/); // 6 of 6
  assert.match(h, /1 in 24,286/); // 5 of 6: C(42,6)/(C(6,5)*36)
});
