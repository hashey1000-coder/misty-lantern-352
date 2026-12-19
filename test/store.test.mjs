import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadGame, saveGame } from '../lib/store.mjs';
import { GAMES } from '../lib/games.mjs';

test('saveGame/loadGame round-trip with sorted keys', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2-'));
  const data = { '2026-12-18': [{ n: [25, 3], w: 91 }, null, null], '2026-01-01': [null, { n: [1, 2], w: null }, null] };
  saveGame('ez2', data, dir);
  const raw = fs.readFileSync(path.join(dir, 'ez2.json'), 'utf8');
  assert.ok(raw.indexOf('2026-01-01') < raw.indexOf('2026-12-18'));
  assert.deepEqual(loadGame('ez2', dir), data);
});
test('loadGame on missing file returns {}', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2-'));
  assert.deepEqual(loadGame('swertres', dir), {});
});
test('GAMES config', () => {
  assert.equal(GAMES.ez2.size, 2); assert.equal(GAMES.ez2.max, 31);
  assert.equal(GAMES.swertres.size, 3); assert.equal(GAMES.swertres.min, 0);
});
