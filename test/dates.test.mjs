import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phtToday, addDays, dateSlug, monthSlug, longDate, weekday, SLOTS } from '../lib/dates.mjs';

test('phtToday rolls over at 16:00 UTC (midnight PHT)', () => {
  assert.equal(phtToday(new Date('2026-12-18T17:00:00Z')), '2026-12-19');
  assert.equal(phtToday(new Date('2026-12-18T15:59:00Z')), '2026-12-18');
});
test('addDays crosses year end', () => assert.equal(addDays('2026-12-31', 1), '2027-01-01'));
test('addDays negative', () => assert.equal(addDays('2026-03-01', -1), '2026-02-28'));
test('slugs and labels', () => {
  assert.equal(dateSlug('2026-01-05'), 'january-5-2026');
  assert.equal(monthSlug('2026-12-18'), 'december');
  assert.equal(longDate('2026-12-18'), 'December 18, 2026');
  assert.equal(weekday('2026-12-18'), 'Friday');
});
test('three slots at 14/17/21', () => assert.deepEqual(SLOTS.map((s) => s.hour), [14, 17, 21]));
