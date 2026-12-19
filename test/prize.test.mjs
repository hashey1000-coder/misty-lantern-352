import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkTicket, prizeFor } from '../lib/prize.mjs';

const D = (n) => ({ n, w: null });
test('EZ2 straight, rambolito, none', () => {
  assert.equal(checkTicket('ez2', D([25, 3]), [25, 3]), 'straight');
  assert.equal(checkTicket('ez2', D([25, 3]), [3, 25]), 'rambolito');
  assert.equal(checkTicket('ez2', D([25, 3]), [25, 25]), 'none');
});
test('EZ2 double can only win straight', () => {
  assert.equal(checkTicket('ez2', D([5, 5]), [5, 5]), 'straight');
});
test('Swertres straight, rambolito, none', () => {
  assert.equal(checkTicket('swertres', D([6, 1, 7]), [6, 1, 7]), 'straight');
  assert.equal(checkTicket('swertres', D([6, 1, 7]), [7, 1, 6]), 'rambolito');
  assert.equal(checkTicket('swertres', D([6, 1, 7]), [6, 1, 8]), 'none');
});
test('Swertres repeated digit rambolito needs the same multiset', () => {
  assert.equal(checkTicket('swertres', D([0, 0, 7]), [7, 0, 0]), 'rambolito');
  assert.equal(checkTicket('swertres', D([0, 0, 7]), [7, 7, 0]), 'none');
});
test('no draw yet → pending', () => assert.equal(checkTicket('ez2', null, [1, 2]), 'pending'));
test('prize amounts', () => {
  assert.equal(prizeFor('ez2', D([25, 3]), 'straight'), 4000);
  assert.equal(prizeFor('ez2', D([25, 3]), 'rambolito'), 2000);
  assert.equal(prizeFor('swertres', D([6, 1, 7]), 'straight'), 4500);
  assert.equal(prizeFor('swertres', D([6, 1, 7]), 'rambolito'), 750);
  assert.equal(prizeFor('swertres', D([0, 0, 7]), 'rambolito'), 1500);
  assert.equal(prizeFor('ez2', D([25, 3]), 'none'), 0);
});
