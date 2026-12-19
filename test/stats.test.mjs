import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frequency, topCombos } from '../lib/stats.mjs';

const D = (n) => ({ n, w: null });
const ez2 = {
  '2026-12-16': [D([1, 2]), D([1, 3]), null],
  '2026-12-17': [D([2, 1]), D([5, 5]), D([31, 1])],
  '2026-12-18': [D([1, 2]), null, null],
};
const sw = { '2026-12-18': [D([0, 0, 7]), D([7, 1, 0]), D([0, 7, 0])] };

test('EZ2 frequency counts both numbers, sorted by count desc then value asc', () => {
  const f = frequency('ez2', ez2, { until: '2026-12-18' });
  assert.deepEqual(f.slice(0, 4), [{ value: 1, count: 5 }, { value: 2, count: 3 }, { value: 5, count: 2 }, { value: 3, count: 1 }]);
  assert.equal(f.length, 31); // every number listed, zeros included
  assert.equal(f.find((x) => x.value === 4).count, 0);
});
test('frequency window of 1 day only counts that day', () => {
  const f = frequency('ez2', ez2, { until: '2026-12-18', days: 1 });
  assert.deepEqual(f.slice(0, 2), [{ value: 1, count: 1 }, { value: 2, count: 1 }]);
});
test('Swertres frequency counts digits 0-9', () => {
  const f = frequency('swertres', sw, { until: '2026-12-18' });
  assert.deepEqual(f[0], { value: 0, count: 5 });
  assert.deepEqual(f[1], { value: 7, count: 3 });
  assert.equal(f.length, 10);
});
test('topCombos counts exact combinations', () => {
  assert.deepEqual(topCombos('ez2', ez2, { until: '2026-12-18' })[0], { combo: [1, 2], count: 2 });
});
