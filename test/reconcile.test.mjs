import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reconcile, validDraw } from '../lib/reconcile.mjs';

const D = (n, w = null) => ({ n, w });
const day = (...s) => [s[0] ?? null, s[1] ?? null, s[2] ?? null];

test('both agree → published with winners from b', () => {
  const r = reconcile('ez2', undefined, day(D([25, 3])), day(D([25, 3], 91)));
  assert.deepEqual(r.day, day(D([25, 3], 91)));
  assert.equal(r.changed, true); assert.deepEqual(r.conflicts, []);
});
test('only one source has the slot → stays unpublished, no conflict', () => {
  const r = reconcile('ez2', undefined, day(D([25, 3])), day());
  assert.deepEqual(r.day, day()); assert.equal(r.changed, false); assert.deepEqual(r.conflicts, []);
});
test('one source entirely missing → nothing changes', () => {
  const r = reconcile('ez2', undefined, null, day(D([25, 3], 91)));
  assert.deepEqual(r.day, day()); assert.equal(r.changed, false);
});
test('sources disagree → unchanged + conflict', () => {
  const r = reconcile('ez2', undefined, day(D([25, 3])), day(D([25, 4], 9)));
  assert.deepEqual(r.day, day()); assert.equal(r.conflicts.length, 1);
});
test('published draw never changed even if both sources now differ', () => {
  const r = reconcile('ez2', day(D([25, 3], 91)), day(D([25, 4])), day(D([25, 4], 5)));
  assert.deepEqual(r.day, day(D([25, 3], 91))); assert.equal(r.conflicts.length, 1); assert.equal(r.changed, false);
});
test('winners filled in later', () => {
  const r = reconcile('ez2', day(D([25, 3])), day(D([25, 3])), day(D([25, 3], 91)));
  assert.deepEqual(r.day, day(D([25, 3], 91))); assert.equal(r.changed, true);
});
test('existing published draw kept when sources do not mention it yet', () => {
  const r = reconcile('ez2', day(D([25, 3], 91)), day(), day());
  assert.deepEqual(r.day, day(D([25, 3], 91))); assert.equal(r.changed, false);
});
test('invalid draw from a source is treated as missing', () => {
  const r = reconcile('ez2', undefined, day(D([32, 1])), day(D([32, 1])));
  assert.deepEqual(r.day, day()); assert.deepEqual(r.conflicts, []);
});
test('validDraw ranges', () => {
  assert.equal(validDraw('ez2', D([1, 31])), true);
  assert.equal(validDraw('ez2', D([0, 5])), false);
  assert.equal(validDraw('swertres', D([0, 0, 9])), true);
  assert.equal(validDraw('swertres', D([1, 2])), false);
  assert.equal(validDraw('swertres', D([1, 2, 10])), false);
});
