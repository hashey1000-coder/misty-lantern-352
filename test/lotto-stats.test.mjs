import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lottoStats, fmtLotto } from '../lib/lotto-stats.mjs';

const data = {
  '2026-01-02': { n: [1, 2, 3, 4, 5, 6], jp: 100, w: 0 },
  '2026-01-04': { n: [1, 2, 3, 4, 5, 7], jp: 200, w: 2 },
  '2026-01-06': { n: [1, 8, 9, 10, 11, 12], jp: 50, w: 0 },
  '2026-01-09': { n: [1, 8, 9, 10, 11, 13], jp: 60, w: null },
};

test('lottoStats summarises jackpot history', () => {
  const s = lottoStats('658', data);
  assert.equal(s.draws, 4);
  assert.deepEqual(s.wins, [{ iso: '2026-01-04', w: 2, jp: 200 }]);
  assert.equal(s.winners, 2);
  assert.deepEqual(s.biggest, { iso: '2026-01-04', jp: 200 });
  assert.equal(s.sinceWin, 2);
  assert.equal(s.last, '2026-01-09');
});

test('lottoStats ranks numbers by frequency, ties by number', () => {
  const s = lottoStats('658', data);
  assert.deepEqual(s.hot.slice(0, 3), [[1, 4], [2, 2], [3, 2]]);
  assert.ok(s.cold.some(([n, c]) => n === 58 && c === 0));
});

test('digit games count digits per position', () => {
  const s = lottoStats('4d', { '2026-01-01': { n: [1, 2, 3, 4], jp: 1, w: 1 }, '2026-01-03': { n: [1, 5, 3, 9], jp: 1, w: 1 } });
  assert.deepEqual(s.byPos[0][1], 2);
  assert.deepEqual(s.byPos[1][2], 1);
});

test('fmtLotto pads pick-game numbers, not digits', () => {
  assert.equal(fmtLotto('658', { n: [4, 15, 33, 2, 9, 58] }), '04-15-33-02-09-58');
  assert.equal(fmtLotto('4d', { n: [0, 4, 9, 7] }), '0-4-9-7');
});
