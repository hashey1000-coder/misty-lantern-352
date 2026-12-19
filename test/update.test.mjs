import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runUpdate as run } from '../scripts/update.mjs';
import { SOURCES } from './helpers/sources.mjs';
const runUpdate = (o) => run({ sources: SOURCES, ...o });
import { loadGame, saveGame } from '../lib/store.mjs';

const fx = (f) => fs.readFileSync(new URL(`./fixtures/${f}`, import.meta.url), 'utf8');
const TODAY = '2026-12-18';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ez2u-'));

// Serves fixtures by URL; `override` replaces specific URLs.
const stub = (override = {}) => async (url) => {
  if (url in override) return override[url];
  if (url === SOURCES.b('ez2')) return fx('b-ez2.html');
  if (url === SOURCES.b('swertres')) return fx('b-swertres.html');
  if (url === SOURCES.aDay('ez2', TODAY)) return fx('a-ez2-2026-12-18.html');
  if (url === SOURCES.aDay('swertres', TODAY)) return fx('a-swertres-2026-12-18.html');
  if (url === SOURCES.aHistory('ez2')) return fx('a-ez2-history.html');
  if (url === SOURCES.aHistory('swertres')) return fx('a-swertres-history.html');
  return null;
};

test('agreement writes today for both games with winners', async () => {
  const dir = tmp();
  const r = await runUpdate({ fetchText: stub(), today: TODAY, dataDir: dir });
  assert.equal(r.changed, true); assert.deepEqual(r.conflicts, []);
  assert.deepEqual(loadGame('ez2', dir)[TODAY][0], { n: [25, 3], w: 91 });
  assert.deepEqual(loadGame('swertres', dir)[TODAY][2], { n: [6, 2, 1], w: 595 });
});
test('second run is a no-op', async () => {
  const dir = tmp();
  await runUpdate({ fetchText: stub(), today: TODAY, dataDir: dir });
  const r = await runUpdate({ fetchText: stub(), today: TODAY, dataDir: dir });
  assert.equal(r.changed, false);
});
test('source A fully down (day page + history) → no write, warning, no conflict', async () => {
  const dir = tmp();
  const r = await runUpdate({ fetchText: stub({ [SOURCES.aDay('ez2', TODAY)]: null, [SOURCES.aHistory('ez2')]: null }), today: TODAY, dataDir: dir });
  assert.equal(loadGame('ez2', dir)[TODAY], undefined);
  assert.ok(r.warnings.some((w) => /ez2/.test(w)));
  assert.deepEqual(r.conflicts, []);
});
test('unparseable source html → warning', async () => {
  const dir = tmp();
  const r = await runUpdate({ fetchText: stub({ [SOURCES.b('ez2')]: '<html>changed layout</html>' }), today: TODAY, dataDir: dir });
  assert.ok(r.warnings.some((w) => /parse/i.test(w)));
  assert.equal(loadGame('ez2', dir)[TODAY], undefined);
});
test('conflict with already-published data is reported', async () => {
  const dir = tmp();
  saveGame('ez2', { [TODAY]: [{ n: [25, 4], w: null }, null, null] }, dir);
  const r = await runUpdate({ fetchText: stub(), today: TODAY, dataDir: dir });
  assert.equal(r.conflicts.length, 1);
  assert.deepEqual(loadGame('ez2', dir)[TODAY][0], { n: [25, 4], w: null });
});

test('day page missing a slot ("Stand by") → filled from the history table', async () => {
  const dir = tmp();
  const standBy = fx('a-ez2-2026-12-18.html').replace('02-29', 'Stand by&#8230;');
  const r = await runUpdate({ fetchText: stub({ [SOURCES.aDay('ez2', TODAY)]: standBy }), today: TODAY, dataDir: dir });
  assert.deepEqual(loadGame('ez2', dir)[TODAY][2], { n: [2, 29], w: 281 });
  assert.deepEqual(r.conflicts, []);
});
test('day page and history table disagree → slot not published, warning', async () => {
  const dir = tmp();
  const wrong = fx('a-ez2-2026-12-18.html').replace('02-29', '02-30');
  const r = await runUpdate({ fetchText: stub({ [SOURCES.aDay('ez2', TODAY)]: wrong }), today: TODAY, dataDir: dir });
  assert.equal(loadGame('ez2', dir)[TODAY][2], null);
  assert.ok(r.warnings.some((w) => /disagree/.test(w)));
});

test('source A down past the deadline → stale reported', async () => {
  const dir = tmp();
  const r = await runUpdate({ fetchText: stub({ [SOURCES.aDay('ez2', TODAY)]: null, [SOURCES.aHistory('ez2')]: null }), today: TODAY, dataDir: dir, nowMin: 23 * 60 });
  assert.ok(r.stale.some((s) => s.startsWith('ez2 2026-12-18')), JSON.stringify(r.stale));
  assert.deepEqual(r.stale.filter((s) => s.startsWith('swertres')), []);
});
