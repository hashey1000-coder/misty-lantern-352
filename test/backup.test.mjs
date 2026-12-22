import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseDDay } from '../lib/sources.mjs';
import { runUpdate } from '../scripts/update.mjs';
import { loadGame, saveGame } from '../lib/store.mjs';
import { SOURCES } from './helpers/sources.mjs';

const D = fs.readFileSync(new URL('./fixtures/d-dec21.html', import.meta.url), 'utf8');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ez2b-'));
const A655 = '<p>6/55 Grand Lotto December 21, 2026 Winning Combination 14-39-31-05-09-01 Jackpot Prize ₱59,962,516.79 Jackpot Winner (6 out of 6) 0</p>';
const stub = (pages) => async (url) => pages[url] ?? null;

test('parseDDay reads the table for its own date only', () => {
  const r = parseDDay(D, '2026-12-21');
  assert.deepEqual(r.lotto['655'], { n: [14, 39, 31, 5, 9, 1], jp: 59962516.79, w: 0 });
  assert.deepEqual(r.lotto['4d'], { n: [8, 1, 5, 9], jp: 25699, w: 36 });
  assert.equal(r.lotto['642'], undefined); // that row belongs to another day
  assert.deepEqual(r.swertres, [{ n: [3, 1, 7], w: 375 }, null, null]);
  assert.deepEqual(r.ez2, [{ n: [23, 29], w: 151 }, null, null]);
  assert.deepEqual(parseDDay(D, '2026-12-20'), { lotto: {}, ez2: null, swertres: null });
});

test('the backup stands in when the second lotto source has no page', async () => {
  const dir = tmp();
  await runUpdate({ sources: SOURCES, dataDir: dir, today: '2026-12-21', nowMin: 23 * 60,
    fetchText: stub({ [SOURCES.aLotto('2026-12-21')]: A655, [SOURCES.dDay('2026-12-21')]: D }) });
  assert.deepEqual(loadGame('lotto-655', dir)['2026-12-21'], { n: [14, 39, 31, 5, 9, 1], jp: 59962516.79, w: 0 });
  assert.equal(loadGame('lotto-645', dir)['2026-12-21'], undefined); // one source alone never publishes
});

test('a draw missed days ago is still filled in', async () => {
  const dir = tmp();
  saveGame('lotto-655', { '2026-12-19': { n: [32, 55, 15, 53, 47, 10], jp: 1, w: 0 } }, dir);
  const run = (pages) => runUpdate({ sources: SOURCES, dataDir: dir, today: '2026-12-25', nowMin: 10 * 60, fetchText: stub(pages) });
  const missed = await run({});
  assert.ok(missed.stale.includes('lotto 2026-12-21 655'), 'stays red while missing');
  await run({ [SOURCES.aLotto('2026-12-21')]: A655, [SOURCES.dDay('2026-12-21')]: D });
  assert.deepEqual(loadGame('lotto-655', dir)['2026-12-21']?.n, [14, 39, 31, 5, 9, 1]);
});

test('EZ2: the backup stands in when the inline-data source is down', async () => {
  const dir = tmp();
  const day = '<p>December 21, 2026 2D Lotto Results</p><p>2:00 PM 23-29</p><p>5:00 PM -</p><p>9:00 PM</p><p>~Source</p>';
  await runUpdate({ sources: SOURCES, dataDir: dir, today: '2026-12-21', nowMin: 16 * 60,
    fetchText: stub({ [SOURCES.aDay('ez2', '2026-12-21')]: day, [SOURCES.dDay('2026-12-21')]: D }) });
  assert.deepEqual(loadGame('ez2', dir)['2026-12-21'][0], { n: [23, 29], w: 151 });
});
