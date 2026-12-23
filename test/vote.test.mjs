import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { settle } from '../lib/vote.mjs';
import { parseEDay } from '../lib/sources.mjs';
import { secretStrings } from '../lib/source-config.mjs';
import { runUpdate } from '../scripts/update.mjs';
import { loadGame, saveGame } from '../lib/store.mjs';
import { SOURCES, TEST_CONFIG } from './helpers/sources.mjs';

const T = '2026-12-23';
const d = (n, w = null) => ({ n, w });
const E = '<p>3D Lotto 14:00 Winning numbers: 5 0 9</p><p>3D (December 23, 2026, 14:00) results are: 5, 0, 9.</p> Draw Summary: Draw Number: 1 Total Prize Pool: ₱ 1808250 Prize Payouts: Match Winners Prize <b>Straight</b> 1,329 ₱ 4,500.00 Rambolito 6 437 ₱ 750.00';
const A = '<p>December 23, 2026 3D Lotto Results</p><p>2:00 PM 5-0-9</p><p>5:00 PM -</p><p>9:00 PM</p><p>~Source</p>';
const B = `<script>var B_SWERTRES = {"${T}":[[0,9,7,null],null,null]};</script>`;
const pages = { [SOURCES.aDay('swertres', T)]: A, [SOURCES.b('swertres')]: B, [SOURCES.eDay('swertres', T)]: E };
const run = (p, o = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2v-'));
  if (o.stored) saveGame('swertres', { [T]: [o.stored, null, null] }, dir);
  return runUpdate({ sources: SOURCES, dataDir: dir, today: T, nowMin: o.nowMin ?? 14 * 60 + 40, fetchText: async (u) => p[u] ?? null }).then((r) => ({ ...r, day: loadGame('swertres', dir)[T] }));
};

test('parseEDay reads a slot with its straight winners, for its own date only', () => {
  assert.deepEqual(parseEDay(E, 'swertres', T), [d([5, 0, 9], 1329), null, null]);
  assert.equal(parseEDay(E, 'swertres', '2026-12-22'), null);
});
test('two sources outvote a wrong one: published, no failure', async () => {
  const r = await run(pages);
  assert.deepEqual(r.day[0], d([5, 0, 9], 1329));
  assert.deepEqual(r.conflicts, []);
  assert.ok(r.warnings.some((w) => /B says 0-9-7/.test(w)));
});
test('the wrong source staying wrong does not fail later runs', async () => {
  const r = await run(pages, { stored: d([5, 0, 9], 1329) });
  assert.deepEqual(r.conflicts, []);
  assert.deepEqual(r.day[0].n, [5, 0, 9]);
});
test('no majority: nothing published, a warning at first, red once 2 hours late', async () => {
  const two = { ...pages, [SOURCES.eDay('swertres', T)]: null };
  const early = await run(two);
  assert.equal(early.day?.[0] ?? null, null);
  assert.deepEqual([early.conflicts, early.stale.filter((x) => x.includes(T))], [[], []]);
  assert.ok(early.warnings.some((w) => /no two sources agree/.test(w)));
  assert.ok((await run(two, { nowMin: 16 * 60 + 5 })).stale.some((s) => s.startsWith(`swertres ${T}`)));
});
test('settle: published draw contradicted by two sources is still handed on as a conflict', () => {
  const r = settle(d([1, 2, 3]), [['A', d([1, 2, 4])], ['B', d([1, 2, 4])], ['D', d([1, 2, 3])]]);
  assert.deepEqual([r.a.n, r.b.n], [[1, 2, 4], [1, 2, 4]]);
});
test('settle: two against two publishes nothing', () => {
  const r = settle(null, [['A', d([1, 2])], ['B', d([3, 4])], ['D', d([1, 2])], ['E', d([3, 4])]]);
  assert.deepEqual([r.a, r.b], [null, null]);
});
test('the {dmy} address is masked in CI logs too', () => {
  const m = secretStrings(TEST_CONFIG);
  assert.ok(m.includes('e.example.test') && m.includes('https://e.example.test/ez2/'), m.join());
});
