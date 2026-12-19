import { LOTTO } from './lotto.mjs';

export const fmtLotto = (key, draw) => draw.n.map((x) => (LOTTO[key].digits ? String(x) : String(x).padStart(2, '0'))).join('-');

/** Year-to-date facts for one game from { iso: { n, jp, w } }. */
export function lottoStats(key, data) {
  const g = LOTTO[key];
  const dates = Object.keys(data).sort();
  const wins = dates.filter((d) => data[d].w > 0).map((d) => ({ iso: d, w: data[d].w, jp: data[d].jp }));
  const lastWinIdx = wins.length ? dates.indexOf(wins[wins.length - 1].iso) : -1;
  let biggest = null;
  for (const d of dates) if (data[d].jp != null && (!biggest || data[d].jp > biggest.jp)) biggest = { iso: d, jp: data[d].jp };
  const out = {
    draws: dates.length, first: dates[0] ?? null, last: dates[dates.length - 1] ?? null,
    wins, winners: wins.reduce((a, x) => a + x.w, 0), biggest,
    sinceWin: lastWinIdx < 0 ? dates.length : dates.length - 1 - lastWinIdx,
  };
  if (g.digits) {
    out.byPos = Array.from({ length: g.size }, () => Array(10).fill(0));
    for (const d of dates) data[d].n.forEach((x, i) => out.byPos[i][x]++);
  } else {
    const c = new Map();
    for (let x = g.min; x <= g.max; x++) c.set(x, 0);
    for (const d of dates) for (const x of data[d].n) c.set(x, c.get(x) + 1);
    const ranked = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    out.hot = ranked;
    out.cold = [...c].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  return out;
}
