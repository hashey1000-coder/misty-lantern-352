// Per-game, archive-driven write-ups for the lotto today and history pages.
import { LOTTO, LOTTO_KEYS } from '../lotto.mjs';
import { longDate, shortDate } from '../dates.mjs';
import { pcsoDayUrl } from './lotto.mjs';

const num = (x) => x.toLocaleString('en-US');
const P = (x) => `₱${num(Math.round(x))}`;
const pct = (x, d = 0) => `${(x * 100).toFixed(d)}%`;
const pad = (v) => String(v).padStart(2, '0');
const tbl = (head, rows) => `<div class="table-wrap"><table class="results"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const url = (k, iso) => pcsoDayUrl(iso);
const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };

function list(ctx, k) {
  const data = ctx.lotto?.[k] || {};
  return Object.keys(data).filter((d) => d <= ctx.today).sort().map((iso) => ({ iso, ...data[iso] })).filter((x) => x.n?.length);
}

/** Jackpot story of the year for a 6-number game. */
function sixYear(k, ctx) {
  const g = LOTTO[k], xs = list(ctx, k);
  if (xs.length < 10) return '';
  const wins = xs.filter((x) => x.w > 0);
  const c = new Map(); for (let v = g.min; v <= g.max; v++) c.set(v, 0); for (const x of xs) for (const v of x.n) c.set(v, c.get(v) + 1);
  const srt = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const consec = xs.filter((x) => { const s = [...x.n].sort((a, b) => a - b); return s.some((v, i) => i && v === s[i - 1] + 1); }).length;
  const pConsec = 1 - C(g.max - 5, 6) / C(g.max, 6);
  const sums = xs.map((x) => x.n.reduce((a, b) => a + b, 0)).sort((a, b) => a - b);
  const mid = (g.max + 1) * 3;
  const odd = xs.map((x) => x.n.filter((v) => v % 2).length); const odd3 = odd.filter((v) => v === 3).length;
  return `<h2>Every ${g.short} jackpot winner this year</h2>
<ul>
<li><b>${wins.length}</b> of ${num(xs.length)} draws produced a jackpot winner${wins.length ? `: ${wins.map((x) => `<a href="${url(k, x.iso)}">${shortDate(x.iso)}</a>${x.jp != null ? ` (${P(x.jp)}${x.w > 1 ? `, ${x.w} winners` : ''})` : ''}`).join(', ')}` : ''}.</li>
</ul>
<h2>Patterns in this year's ${g.short} numbers</h2>
${tbl(['Most drawn', 'Times', 'Least drawn', 'Times'], Array.from({ length: 5 }, (_, i) => [pad(srt[i][0]), srt[i][1], pad(srt[srt.length - 1 - i][0]), srt[srt.length - 1 - i][1]]))}
<ul><li><b>Consecutive numbers:</b> ${pct(consec / xs.length)} of results contained at least one pair of consecutive numbers, such as 14-15 — against about ${pct(pConsec)} expected. Many players avoid them; the draw does not.</li>
<li><b>Odd and even:</b> a 3-odd, 3-even split happened in ${pct(odd3 / xs.length)} of draws, against about ${pct((C(Math.ceil(g.max / 2), 3) * C(Math.floor(g.max / 2), 3)) / C(g.max, 6))} expected — it is the single most likely split, but most draws are uneven.</li>
<li><b>Sum of the six numbers:</b> half of this year's results added up to between ${sums[Math.floor(sums.length / 4)]} and ${sums[Math.floor((sums.length * 3) / 4)]}; the average of all possible combinations is ${mid}.</li></ul>
<p>None of these patterns makes any combination more likely next time — they describe how a fair draw of six numbers from ${g.max} behaves.</p>`;
}

/** Digit games: first-prize history and digits by position. */
function digitYear(k, ctx) {
  const g = LOTTO[k], xs = list(ctx, k);
  if (xs.length < 10) return '';
  const pos = Array.from({ length: g.size }, (_, p) => { const c = Array(10).fill(0); for (const x of xs) c[x.n[p]]++; return c; });
  const zeroWin = xs.filter((x) => x.w === 0).length, won = xs.filter((x) => x.w > 0);
  const top = xs.filter((x) => x.jp != null).sort((a, b) => b.jp - a.jp)[0];
  const rep = xs.filter((x) => new Set(x.n).size < x.n.length).length;
  const pRep = 1 - Array.from({ length: g.size }, (_, i) => (10 - i) / 10).reduce((a, b) => a * b, 1);
  return `<h2>${g.name} in ${xs[0].iso.slice(0, 4)}: the year so far</h2>
<ul><li><b>${num(xs.length)}</b> draws in our archive.</li>
<li><b>${won.length}</b> draws had at least one first-prize winner; <b>${zeroWin}</b> had none${k === '6d' ? ', and the first prize carried forward' : ''}.</li>
${top ? `<li>The largest first prize was <b>${P(top.jp)}</b>, on ${longDate(top.iso)}.</li>` : ''}
<li><b>${pct(rep / xs.length)}</b> of results had at least one repeated digit — about ${pct(pRep)} is expected, because with ${g.size} digits drawn from ten, repeats are normal.</li></ul>
<!--split--><h2>${g.short} digits by position</h2>
${tbl(['Digit', ...Array.from({ length: g.size }, (_, p) => `Position ${p + 1}`)], Array.from({ length: 10 }, (_, d) => [d, ...pos.map((c) => c[d])]))}
<p>Each position should show each digit about ${Math.round(xs.length / 10)} times. ${k === '4d' ? 'For 4D the last two positions matter most, because the lower prizes depend on them.' : 'For 6D both ends matter, because prizes are paid for matching runs from the left or the right.'}</p>`;
}

function hubs(path, ctx) {
  const all = LOTTO_KEYS.filter((k) => !LOTTO[k].digits).flatMap((k) => list(ctx, k).map((x) => ({ k, ...x })));
  if (path === '/pcso-lotto-result-today/') {
    const top = all.filter((x) => x.jp != null).sort((a, b) => b.jp - a.jp);
    const seen = new Set(), rows = [];
    for (const x of top) { if (seen.has(x.k)) continue; seen.add(x.k); rows.push([`<a href="/${LOTTO[x.k].slug}-result-today/">${LOTTO[x.k].name}</a>`, P(x.jp), `<a href="${url(x.k, x.iso)}">${shortDate(x.iso)}</a>`, x.w > 0 ? `Won (${x.w})` : x.w === 0 ? 'Not won' : '—']); }
    return `<h2>The biggest jackpot of the year in each game</h2>${tbl(['Game', 'Largest jackpot', 'Draw', 'Outcome'], rows)}<p>The biggest jackpots come at the end of long runs without a winner, which is why the largest figure of the year is often the draw in which it was finally won.</p>`;
  }
  if (path === '/pcso-winning-numbers-today/') {
    const w = all.filter((x) => x.w > 0).sort((a, b) => (a.iso < b.iso ? 1 : -1));
    return `<h2>Every 6-number jackpot won this year</h2>${w.length ? tbl(['Draw', 'Game', 'Winning numbers', 'Jackpot', 'Winners'], w.map((x) => [`<a href="${url(x.k, x.iso)}">${shortDate(x.iso)}</a>`, LOTTO[x.k].short, x.n.map(pad).join('-'), x.jp != null ? P(x.jp) : '—', x.w])) : '<p>No jackpot has been won yet this year.</p>'}<p>${w.length} jackpots across the five 6-number games in ${num(all.length)} draws — roughly one jackpot every ${Math.round(all.length / Math.max(1, w.length))} draws.</p>`;
  }
  if (path === '/pcso-lotto-results-by-date/') {
    const byM = new Map(); for (const x of all) { const m = x.iso.slice(0, 7); const e = byM.get(m) || { d: 0, w: 0 }; e.d++; if (x.w > 0) e.w++; byM.set(m, e); }
    return `<h2>6-number draws and jackpot wins by month</h2>${tbl(['Month', 'Draws (all five games)', 'Jackpots won'], [...byM].map(([m, e]) => [new Date(`${m}-01T00:00:00Z`).toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }), e.d, e.w]))}`;
  }
  return '';
}

export function lottoExtra(path, ctx) {
  for (const k of LOTTO_KEYS) {
    const s = LOTTO[k].slug;
    if (path === `/${s}-result-history/`) return LOTTO[k].digits ? digitYear(k, ctx).split('<!--split-->')[1] || '' : sixYear(k, ctx);
    if (LOTTO[k].digits && path === `/${s}-result-today/`) return digitYear(k, ctx).split('<!--split-->')[0];
  }
  return hubs(path, ctx);
}
