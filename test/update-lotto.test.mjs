import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runUpdate as run } from '../scripts/update.mjs';
import { SOURCES, TEST_CONFIG } from './helpers/sources.mjs';
const runUpdate = (o) => run({ sources: SOURCES, ...o });
import { loadGame, saveGame } from '../lib/store.mjs';

const fx = (f) => fs.readFileSync(new URL(`./fixtures/${f}`, import.meta.url), 'utf8');
const TODAY = '2026-12-16', Y = '2026-12-15';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ez2l-'));
const stub = (override = {}) => async (url) => {
  if (url in override) return override[url];
  if (url === SOURCES.aLotto(TODAY)) return fx('a-lotto-dec16.html');
  if (url === SOURCES.aLotto(Y)) return fx('a-lotto-dec15.html');
  if (url === SOURCES.cDay(TODAY)) return fx('c-dec16.html');
  if (url === SOURCES.cDay(Y)) return fx('c-dec15.html');
  return null;
};

test('sources use the date slug', () => {
  assert.equal(SOURCES.aLotto(TODAY), 'https://a.example.test/lotto-december-16-2026/');
  assert.equal(SOURCES.cDay(TODAY), 'https://c.example.test/results-december-16-2026/');
  assert.equal(TEST_CONFIG.cDay.includes('{date}'), true);
});

test('agreement publishes today and yesterday for the scheduled games', async () => {
  const dir = tmp();
  const r = await runUpdate({ fetchText: stub(), today: TODAY, dataDir: dir, nowMin: 22 * 60 });
  assert.equal(r.changed, true);
  assert.deepEqual(r.conflicts, []);
  assert.deepEqual(loadGame('lotto-655', dir)[TODAY], { n: [11, 42, 53, 30, 46, 2], jp: 50485537.55, w: 0 });
  assert.deepEqual(loadGame('lotto-4d', dir)[TODAY], { n: [5, 8, 7, 6], jp: 71856, w: 14 });
  assert.deepEqual(loadGame('lotto-6d', dir)[Y], { n: [8, 3, 9, 6, 4, 4], jp: 248289, w: 4 });
  assert.equal(loadGame('lotto-658', dir)[TODAY], undefined);
  assert.deepEqual(r.stale.filter((s) => s.startsWith('lotto')), []);
});

test('source C down → nothing published, stale once past 11 PM', async () => {
  const dir = tmp();
  const r = await runUpdate({ fetchText: stub({ [SOURCES.cDay(TODAY)]: null }), today: TODAY, dataDir: dir, nowMin: 23 * 60 + 5 });
  assert.equal(loadGame('lotto-655', dir)[TODAY], undefined);
  assert.deepEqual(r.conflicts, []);
  assert.ok(r.stale.includes(`lotto ${TODAY} 655`), JSON.stringify(r.stale));
});

test('published draw contradicted by both sources → conflict, data kept', async () => {
  const dir = tmp();
  saveGame('lotto-655', { [TODAY]: { n: [1, 2, 3, 4, 5, 6], jp: 1, w: 0 } }, dir);
  const r = await runUpdate({ fetchText: stub(), today: TODAY, dataDir: dir, nowMin: 22 * 60 });
  assert.ok(r.conflicts.some((c) => /Grand Lotto 6\/55/.test(c)));
  assert.deepEqual(loadGame('lotto-655', dir)[TODAY].n, [1, 2, 3, 4, 5, 6]);
});
