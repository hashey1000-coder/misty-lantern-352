// Shared with the browser: build.mjs inlines this file into app.js (keep it dependency-free, ES5-friendly logic).
export const PRIZES = { ez2: { straight: 4000, rambolito: 2000 }, swertres: { straight: 4500, rambolito3: 1500, rambolito6: 750 } };

/** 'straight' | 'rambolito' | 'none' | 'pending' (no draw yet). */
export function checkTicket(game, draw, picks) {
  if (!draw) return 'pending';
  var n = draw.n;
  if (n.join('-') === picks.join('-')) return 'straight';
  var a = n.slice().sort(function (x, y) { return x - y; }).join('-');
  var b = picks.slice().sort(function (x, y) { return x - y; }).join('-');
  return a === b ? 'rambolito' : 'none';
}

/** Prize for every ₱10 play of the matching bet type. Swertres rambolito pays by how many distinct digits the draw has. */
export function prizeFor(game, draw, result) {
  if (result === 'straight') return PRIZES[game].straight;
  if (result !== 'rambolito') return 0;
  if (game === 'ez2') return PRIZES.ez2.rambolito;
  var distinct = {}; draw.n.forEach(function (x) { distinct[x] = 1; });
  return Object.keys(distinct).length === 3 ? PRIZES.swertres.rambolito6 : PRIZES.swertres.rambolito3;
}
