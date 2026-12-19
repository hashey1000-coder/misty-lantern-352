// Shared data-driven sections for the EZ2 / Swertres pages (all computed from published draws).
import { GAMES } from '../games.mjs';
import { SLOTS, longDate, shortDate } from '../dates.mjs';
import { combo, winners, dayUrl, fmtNum } from '../render.mjs';
import { LOTTO, drawsOn } from '../lotto.mjs';
import { fmtLotto } from '../lotto-stats.mjs';
import { pcsoDayUrl } from './lotto.mjs';

const num = (x) => x.toLocaleString('en-US');
const HIGH = { ez2: 16, swertres: 5 }; // EZ2 16–31 / Swertres 5–9 count as "high"

export function drawFacts(game, d) {
  const sum = d.n.reduce((a, b) => a + b, 0);
  const odd = d.n.filter((x) => x % 2).length;
  const high = d.n.filter((x) => x >= HIGH[game]).length;
  return { sum, odd, even: d.n.length - odd, high, low: d.n.length - high, double: new Set(d.n).size < d.n.length };
}

/** Table: one row per published slot with sum, odd/even, high/low, double, winners. */
export function glanceTable(game, day) {
  const rows = SLOTS.map((s, i) => {
    const d = day?.[i];
    if (!d) return '';
    const f = drawFacts(game, d);
    return `<tr><th scope="row">${s.label}</th><td><span class="combo">${combo(game, d)}</span></td><td>${f.sum}</td><td>${f.odd} / ${f.even}</td><td>${f.high} / ${f.low}</td><td>${f.double ? 'Yes' : 'No'}</td><td>${winners(d)}</td></tr>`;
  }).join('');
  if (!rows) return '';
  return `<div class="table-wrap"><table class="results"><thead><tr><th>Draw</th><th>Result</th><th>Sum</th><th>Odd / even</th><th>High / low</th><th>${game === 'ez2' ? 'Double' : 'Repeat'}</th><th>Winners</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">High = ${game === 'ez2' ? '16–31' : '5–9'}, low = ${game === 'ez2' ? '1–15' : '0–4'}.</p>`;
}

/** All draws in `dates` → summary figures. */
export function periodStats(game, data, dates) {
  const g = GAMES[game];
  const draws = dates.flatMap((iso) => (data[iso] || []).map((d, i) => (d ? { iso, i, d } : null)).filter(Boolean));
  const c = new Map(); for (let v = g.min; v <= g.max; v++) c.set(v, 0);
  for (const x of draws) for (const v of x.d.n) c.set(v, c.get(v) + 1);
  const ranked = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const withW = draws.filter((x) => x.d.w != null);
  const byW = [...withW].sort((a, b) => b.d.w - a.d.w);
  const combos = new Map(); for (const x of draws) { const k = combo(game, x.d); combos.set(k, [...(combos.get(k) || []), x]); }
  return {
    draws: draws.length, list: draws, top: ranked.slice(0, 5), bottom: ranked.slice(-5).reverse(), zero: ranked.filter(([, n]) => n === 0).map(([v]) => v),
    doubles: draws.filter((x) => new Set(x.d.n).size < x.d.n.length).length,
    winners: withW.reduce((a, x) => a + x.d.w, 0), avgW: withW.length ? Math.round(withW.reduce((a, x) => a + x.d.w, 0) / withW.length) : null,
    busiest: byW[0] ?? null, quietest: byW[byW.length - 1] ?? null,
    repeats: [...combos].filter(([, xs]) => xs.length > 1).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])),
    perSlot: SLOTS.map((_, i) => { const m = new Map(); for (const x of draws.filter((y) => y.i === i)) for (const v of x.d.n) m.set(v, (m.get(v) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] ?? null; }),
  };
}

const chip = (game, v, n) => `<span class="mini ${game}">${fmtNum(game, v)}</span> ${n}×`;
const where = (game, x) => `<a href="${dayUrl(game, x.iso)}">${shortDate(x.iso)} ${SLOTS[x.i].short}</a> (${combo(game, x.d)})`;

/** Prose list of period figures. */
export function periodFacts(game, st, label) {
  if (!st.draws) return '';
  const g = GAMES[game];
  return `<ul class="facts">
<li><b>${num(st.draws)}</b> ${g.name} draws ${label}</li>
<li>Most drawn ${game === 'ez2' ? 'numbers' : 'digits'}: ${st.top.map(([v, n]) => chip(game, v, n)).join(' ')}</li>
${st.zero.length && st.zero.length <= 10 ? `<li>Not drawn at all: ${st.zero.map((v) => `<span class="mini cold">${fmtNum(game, v)}</span>`).join(' ')}</li>` : `<li>Least drawn: ${st.bottom.map(([v, n]) => `<span class="mini cold">${fmtNum(game, v)}</span> ${n}×`).join(' ')}</li>`}
<li>${game === 'ez2' ? 'Doubles' : 'Results with a repeated digit'}: <b>${st.doubles}</b></li>
${st.avgW != null ? `<li>Winning bets reported: <b>${num(st.winners)}</b> in total, <b>${num(st.avgW)}</b> per draw on average</li>` : ''}
${st.busiest ? `<li>Most winners: <b>${num(st.busiest.d.w)}</b> — ${where(game, st.busiest)}; fewest: <b>${num(st.quietest.d.w)}</b> — ${where(game, st.quietest)}</li>` : ''}
${st.repeats.length ? `<li>Came out more than once: ${st.repeats.slice(0, 4).map(([k, xs]) => `<b>${k}</b> (${xs.length}×)`).join(', ')}</li>` : ''}
<li>Most drawn by draw time: ${SLOTS.map((s, i) => (st.perSlot[i] ? `${s.short} ${chip(game, ...st.perSlot[i])}` : '')).filter(Boolean).join(' · ')}</li>
</ul>`;
}

/** The 9 PM PCSO lotto results of the same day, as a short list (if any). */
export function otherGamesThatDay(iso, ctx) {
  const items = drawsOn(iso).map((k) => { const d = ctx.lotto?.[k]?.[iso]; return d ? `<li><b>${LOTTO[k].name}</b>: ${fmtLotto(k, d)}</li>` : ''; }).join('');
  return items ? `<ul>${items}</ul><p><a href="${pcsoDayUrl(iso)}">All PCSO results for ${longDate(iso)} →</a></p>` : '';
}

/** Winners vs the slot's average over the previous 30 days. */
export function winnersVsAverage(game, ctx, iso) {
  const day = ctx.data[game][iso];
  const prev = ctx.dates[game].filter((d) => d < iso).slice(-30);
  const lines = SLOTS.map((s, i) => {
    const d = day?.[i];
    if (!d || d.w == null) return '';
    const ws = prev.map((p) => ctx.data[game][p]?.[i]?.w).filter((x) => x != null);
    if (ws.length < 5) return '';
    const a = Math.round(ws.reduce((x, y) => x + y, 0) / ws.length);
    const ratio = d.w / a;
    const word = ratio >= 1.5 ? 'well above' : ratio >= 1.1 ? 'above' : ratio > 0.9 ? 'close to' : ratio > 0.6 ? 'below' : 'well below';
    return `<li><b>${s.label}</b>: ${num(d.w)} winners — ${word} the 30-day ${s.short} average of ${num(a)}</li>`;
  }).join('');
  return lines ? `<ul>${lines}</ul><p>More winners than usual normally means a popular combination came out — dates, repeated numbers and simple patterns are played by many people.</p>` : '';
}

export const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
export const faqHtml = (qa) => qa.map(([q, a]) => `<details class="qa"><summary>${q}</summary><div><p>${a}</p></div></details>`).join('\n');
