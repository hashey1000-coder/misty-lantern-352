import { GAMES } from './games.mjs';
import { addDays } from './dates.mjs';

const draws = (data, until, days) => {
  const from = days ? addDays(until, -(days - 1)) : '0000-00-00';
  return Object.keys(data).filter((d) => d >= from && d <= until).flatMap((d) => (data[d] || []).filter(Boolean));
};

/** Count of each possible value (EZ2 1–31, Swertres digit 0–9), most frequent first. */
export function frequency(game, data, { until, days } = {}) {
  const g = GAMES[game];
  const counts = new Map();
  for (let v = g.min; v <= g.max; v++) counts.set(v, 0);
  for (const d of draws(data, until, days)) for (const v of d.n) counts.set(v, counts.get(v) + 1);
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value - b.value);
}

/** Exact combinations (in drawn order) that came out more than once, most frequent first. */
export function topCombos(game, data, { until, days, limit = 10 } = {}) {
  const counts = new Map();
  for (const d of draws(data, until, days)) { const k = d.n.join('-'); counts.set(k, (counts.get(k) || 0) + 1); }
  return [...counts].map(([k, count]) => ({ combo: k.split('-').map(Number), count }))
    .sort((a, b) => b.count - a.count || a.combo.join('-').localeCompare(b.combo.join('-'), 'en', { numeric: true }))
    .slice(0, limit);
}

export const drawCount = (data, until, days) => draws(data, until, days).length;
