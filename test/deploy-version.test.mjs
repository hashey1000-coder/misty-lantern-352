import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../build.mjs';
import { saveGame } from '../lib/store.mjs';

// The update workflow deploys when the live data/today.json "v" differs from the build's.
// "v" must cover every game's results, not just today's EZ2/Swertres.
function buildWith(lotto658) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2v-'));
  const dataDir = path.join(root, 'data'), outDir = path.join(root, 'dist');
  saveGame('ez2', { '2026-12-18': [{ n: [25, 3], w: 91 }, { n: [5, 27], w: 286 }, { n: [2, 29], w: 281 }] }, dataDir);
  saveGame('swertres', { '2026-12-18': [{ n: [6, 1, 7], w: 443 }, { n: [2, 3, 8], w: 206 }, { n: [6, 2, 1], w: 595 }] }, dataDir);
  saveGame('lotto-658', lotto658, dataDir);
  build({ outDir, dataDir, now: new Date('2026-12-18T14:00:00Z') });
  return JSON.parse(fs.readFileSync(path.join(outDir, 'data/today.json'), 'utf8'));
}

test('a lotto-only result change changes the data fingerprint', () => {
  const before = buildWith({ '2026-12-15': { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: 0 } });
  const after = buildWith({ '2026-12-15': { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: 0 }, '2026-12-18': { n: [44, 56, 14, 28, 16, 19], jp: 750630078.9, w: 0 } });
  assert.match(before.v, /^[0-9a-f]{12}$/);
  assert.notEqual(before.v, after.v);
  assert.deepEqual([before.ez2, before.swertres], [after.ez2, after.swertres]); // the old check could not see this change
});

test('the same data gives the same fingerprint', () => {
  const d = { '2026-12-15': { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: 0 } };
  assert.equal(buildWith(d).v, buildWith(d).v);
});
