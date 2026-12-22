import { recentDays } from './stale.mjs';
// The seven PCSO 9 PM draw games besides EZ2/Swertres. One draw per scheduled day:
// { n: number[] (drawn order), jp: jackpot/first prize in pesos | null, w: jackpot winners | null }.
import { addDays } from './dates.mjs';

// days: 0 = Sunday … 6 = Saturday (PCSO "Schedule of Lotto Draws").
export const LOTTO = {
  658: { key: '658', name: 'Ultra Lotto 6/58', short: '6/58', slug: '6-58-ultra-lotto', size: 6, min: 1, max: 58, days: [0, 2, 5], digits: false, labelC: 'Ultra Lotto 6/58', labelA: '6/58 Ultra Lotto' },
  655: { key: '655', name: 'Grand Lotto 6/55', short: '6/55', slug: '6-55-grand-lotto', size: 6, min: 1, max: 55, days: [1, 3, 6], digits: false, labelC: 'Grand Lotto 6/55', labelA: '6/55 Grand Lotto' },
  649: { key: '649', name: 'Super Lotto 6/49', short: '6/49', slug: '6-49-super-lotto', size: 6, min: 1, max: 49, days: [0, 2, 4], digits: false, labelC: 'Super Lotto 6/49', labelA: '6/49 Super Lotto' },
  645: { key: '645', name: 'Mega Lotto 6/45', short: '6/45', slug: '6-45-mega-lotto', size: 6, min: 1, max: 45, days: [1, 3, 5], digits: false, labelC: 'Mega Lotto 6/45', labelA: '6/45 Mega Lotto' },
  642: { key: '642', name: 'Lotto 6/42', short: '6/42', slug: '6-42-lotto', size: 6, min: 1, max: 42, days: [2, 4, 6], digits: false, labelC: 'Lotto 6/42', labelA: '6/42 Lotto' },
  '6d': { key: '6d', name: '6D Lotto', short: '6D', slug: '6d-lotto', size: 6, min: 0, max: 9, days: [2, 4, 6], digits: true, labelC: '6D Lotto', labelA: '6D Lotto' },
  '4d': { key: '4d', name: '4D Lotto', short: '4D', slug: '4d-lotto', size: 4, min: 0, max: 9, days: [1, 3, 5], digits: true, labelC: '4D Lotto', labelA: '4D Lotto' },
};
export const LOTTO_KEYS = ['658', '655', '649', '645', '642', '6d', '4d'];
export const DRAW_HOUR = 21;

const dow = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
export const drawsOn = (iso) => LOTTO_KEYS.filter((k) => LOTTO[k].days.includes(dow(iso)));
export function nextDrawDate(key, iso) {
  for (let i = 0; i < 7; i++) { const d = addDays(iso, i); if (LOTTO[key].days.includes(dow(d))) return d; }
  return null;
}

export function validLotto(key, d) {
  const g = LOTTO[key];
  return !!d && Array.isArray(d.n) && d.n.length === g.size
    && d.n.every((x) => Number.isInteger(x) && x >= g.min && x <= g.max)
    && (g.digits || new Set(d.n).size === g.size)
    && (d.jp == null || (typeof d.jp === 'number' && d.jp >= 0))
    && (d.w == null || (Number.isInteger(d.w) && d.w >= 0));
}

const same = (x, y) => x.n.length === y.n.length && x.n.every((v, i) => v === y.n[i]);

/**
 * One draw. A = source A (numbers, jackpot, winners), B = source C (numbers, jackpot).
 * Published only when both have valid, identical numbers. Jackpot only when both agree on it.
 * Published numbers never change; a missing jackpot/winner count may be filled in once.
 */
export function reconcileLotto(key, existing, a, b) {
  const conflicts = [], warnings = [];
  const da = a && validLotto(key, a) ? a : null;
  const db = b && validLotto(key, b) ? b : null;
  const name = LOTTO[key].name;
  if (existing) {
    const draw = { ...existing };
    const off = [['A', da], ['B', db]].filter(([, d]) => d && !same(d, existing)).map(([s, d]) => `${s} ${d.n.join('-')}`);
    if (off.length) conflicts.push(`${name}: published ${existing.n.join('-')} but source now says ${off.join(', ')}`);
    if (draw.jp == null && da && db && same(da, existing) && same(db, existing) && da.jp != null && da.jp === db.jp) draw.jp = da.jp;
    if (draw.w == null && da && same(da, existing) && da.w != null) draw.w = da.w;
    return { draw, changed: JSON.stringify(draw) !== JSON.stringify(existing), conflicts, warnings };
  }
  if (!da || !db) return { draw: null, changed: false, conflicts, warnings };
  if (!same(da, db)) {
    conflicts.push(`${name}: sources disagree (A ${da.n.join('-')} vs B ${db.n.join('-')})`);
    return { draw: null, changed: false, conflicts, warnings };
  }
  let jp = null;
  if (da.jp != null && da.jp === db.jp) jp = da.jp;
  else warnings.push(`${name}: jackpot not confirmed (A ${da.jp} vs B ${db.jp})`);
  return { draw: { n: [...da.n], jp, w: da.w ?? null }, changed: true, conflicts, warnings };
}

export const GRACE_MIN = 120;
/** Scheduled draws still unpublished: all of yesterday's, and today's once 2h past 9 PM. */
export function staleLotto(data, today, nowMin, noDraw = new Set()) {
  const out = [];
  for (const k of LOTTO_KEYS) {
    for (const iso of recentDays(data[k] ?? {}, today)) {
      if (noDraw.has(iso) || !drawsOn(iso).includes(k)) continue;
      if (iso === today && nowMin < DRAW_HOUR * 60 + GRACE_MIN) continue;
      if (!data[k]?.[iso]) out.push(`${iso} ${k}`);
    }
  }
  out.sort((a, b) => a.slice(0, 10).localeCompare(b.slice(0, 10)));
  return out;
}
