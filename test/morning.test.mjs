import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../build.mjs';
import { saveGame } from '../lib/store.mjs';

// 09:00 PHT on Dec 19: no draw yet today, so the latest results (Dec 18) must be shown as cards.
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2m-'));
const dataDir = path.join(root, 'data'), out = path.join(root, 'dist');
const D = (n, w = null) => ({ n, w });
saveGame('ez2', { '2026-12-18': [D([25, 3], 91), D([5, 27], 286), D([2, 29], 281)] }, dataDir);
saveGame('swertres', { '2026-12-18': [D([6, 1, 7], 443), D([2, 3, 8], 206), D([6, 2, 1], 595)] }, dataDir);
build({ outDir: out, dataDir, now: new Date('2026-12-19T01:00:00Z') });
const read = (p) => fs.readFileSync(path.join(out, p), 'utf8');

test('home before the first draw shows the latest results as cards', () => {
  const h = read('index.html');
  assert.match(h, /Latest results — Friday, December 18, 2026/);
  assert.match(h, /data-draw="25-3"/);
  assert.match(h, /data-draw="6-1-7"/);
});
test('per-game today page before the first draw shows the latest results', () => {
  const h = read('ez2-result-today/index.html');
  assert.match(h, /Latest results — Friday, December 18, 2026/);
  assert.match(h, /data-draw="2-29"/);
});
