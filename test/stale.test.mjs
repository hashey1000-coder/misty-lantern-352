import { test } from 'node:test';
import assert from 'node:assert/strict';
import { staleSlots } from '../lib/stale.mjs';

const D = (n) => ({ n, w: null });
const T = '2026-12-19';

test('slot still unpublished 2h after its draw is stale', () => {
  const data = { '2026-12-18': [D([1, 2]), D([3, 4]), D([5, 6])], [T]: [null, null, null] };
  assert.deepEqual(staleSlots(data, T, 16 * 60 + 1), ['2026-12-19 2:00 PM']); // 16:01 PHT
});
test('inside the grace period nothing is stale', () => {
  const data = { '2026-12-18': [D([1, 2]), D([3, 4]), D([5, 6])] };
  assert.deepEqual(staleSlots(data, T, 15 * 60 + 59), []);
});
test("yesterday's missing 9PM is stale the next morning", () => {
  const data = { '2026-12-18': [D([1, 2]), D([3, 4]), null] };
  assert.deepEqual(staleSlots(data, T, 9 * 60), ['2026-12-18 9:00 PM']);
});
test('known no-draw dates (Holy Week) are never stale', () => {
  assert.deepEqual(staleSlots({}, '2026-04-03', 23 * 60), []);
});
