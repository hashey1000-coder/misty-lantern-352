import { GAMES } from './games.mjs';

export function validDraw(game, draw) {
  const g = GAMES[game];
  return !!draw && Array.isArray(draw.n) && draw.n.length === g.size
    && draw.n.every((x) => Number.isInteger(x) && x >= g.min && x <= g.max)
    && (draw.w == null || (Number.isInteger(draw.w) && draw.w >= 0));
}

const same = (x, y) => x.n.length === y.n.length && x.n.every((v, i) => v === y.n[i]);
const SLOT = ['2PM', '5PM', '9PM'];

/**
 * Merges one day. `a` supplies numbers only (source A), `b` numbers + winners (source B).
 * A slot is published only when both sources have a valid, identical draw.
 * A published slot's numbers never change; its winner count may be filled in once.
 */
export function reconcile(game, existing, a, b) {
  const cur = existing ? existing.map((d) => (d ? { ...d } : null)) : [null, null, null];
  const day = cur.map((d) => (d ? { ...d } : null));
  const conflicts = [];
  for (let i = 0; i < 3; i++) {
    const da = a?.[i] && validDraw(game, a[i]) ? a[i] : null;
    const db = b?.[i] && validDraw(game, b[i]) ? b[i] : null;
    if (day[i]) {
      const off = [['A', da], ['B', db]].filter(([, d]) => d && !same(d, day[i])).map(([src, d]) => `${src} ${d.n.join('-')}`);
      if (off.length) conflicts.push(`${game} ${SLOT[i]}: published ${day[i].n.join('-')} but source now says ${off.join(', ')}`);
      if (day[i].w == null && db && same(db, day[i]) && db.w != null) day[i].w = db.w;
      continue;
    }
    if (!da || !db) continue;
    if (!same(da, db)) { conflicts.push(`${game} ${SLOT[i]}: sources disagree (A ${da.n.join('-')} vs B ${db.n.join('-')})`); continue; }
    day[i] = { n: [...da.n], w: db.w ?? null };
  }
  const changed = JSON.stringify(day) !== JSON.stringify(cur);
  return { day, changed, conflicts };
}
