import { GAMES } from '../games.mjs';
import { longDate } from '../dates.mjs';
import { fmtNum } from '../render.mjs';
import { breadcrumbs } from './common.mjs';
import { frequency, topCombos, drawCount } from '../stats.mjs';
import { drawFacts, faqLd, faqHtml } from './insights.mjs';

const NOTE = 'Statistics of past draws only — every PCSO draw is random.';

function freqTable(game, rows, total) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return `<div class="table-wrap"><table class="results freq"><thead><tr><th>${game === 'ez2' ? 'Number' : 'Digit'}</th><th>Times drawn</th><th>Share</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row"><span class="mini ${game}">${fmtNum(game, r.value)}</span></th><td><span class="bar" style="--w:${Math.round((r.count / max) * 100)}%">${r.count}</span></td><td>${total ? ((r.count / (total * GAMES[game].size)) * 100).toFixed(1) : '0.0'}%</td></tr>`).join('')}</tbody></table></div>`;
}

export function hotPage(game, ctx) {
  const g = GAMES[game];
  const data = ctx.data[game];
  const until = ctx.dates[game][ctx.dates[game].length - 1];
  const windows = [[30, 'Last 30 days'], [90, 'Last 90 days'], [null, `All of ${until.slice(0, 4)}`]];
  const f30 = frequency(game, data, { until, days: 30 });
  const hot = f30.slice(0, 5), cold = [...f30].reverse().slice(0, 5);
  const combos = topCombos(game, data, { until, limit: 10 });
  const other = game === 'ez2' ? 'swertres' : 'ez2';
  const all = Object.keys(data).filter((d) => d <= until).flatMap((d) => (data[d] || []).filter(Boolean));
  const pc = new Map(), sc = new Map(), prc = new Map();
  for (const d of all) {
    const f = drawFacts(game, d);
    const k = `${f.odd} odd / ${f.even} even`; pc.set(k, (pc.get(k) || 0) + 1);
    const h = `${f.high} high / ${f.low} low`; pc.set(h, (pc.get(h) || 0) + 1);
    sc.set(f.sum, (sc.get(f.sum) || 0) + 1);
    if (game === 'ez2' && d.n[0] !== d.n[1]) { const pk = [...d.n].sort((a, b) => a - b).map((x) => fmtNum(game, x)).join(' & '); prc.set(pk, (prc.get(pk) || 0) + 1); }
  }
  const patternRows = [...pc].sort((a, b) => a[0].includes('high') - b[0].includes('high') || b[1] - a[1]).map(([k, n]) => `<tr><td>${k}</td><td>${n}</td><td>${((n / all.length) * 100).toFixed(1)}%</td></tr>`).join('');
  const sums = [...sc].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const pairs = [...prc].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const posTop = game === 'swertres' ? [0, 1, 2].map((i) => { const c = Array(10).fill(0); for (const d of all) c[d.n[i]]++; const m = Math.max(...c); return [c.indexOf(m), m]; }) : [];
  const qa = [
    [`What are ${g.name} hot numbers?`, `The ${game === 'ez2' ? 'numbers' : 'digits'} that came out most often in a period — here the last 30 days, 90 days and the whole year.`],
    ['Do hot numbers win more often?', 'No. Each draw is random and independent. Hot numbers describe the past and have no effect on the next draw.'],
    [`How often is this page updated?`, 'After every draw — three times a day.'],
  ];
  const body = `${breadcrumbs([['/', 'Home'], [`/${game}-hot-numbers/`, `${g.name} Hot Numbers`]])}
<h1>${g.name} Hot &amp; Cold Numbers</h1>
<p class="lede">Based on ${drawCount(data, until)} ${g.name} draws up to ${longDate(until)} · <a href="/${other}-hot-numbers/">${GAMES[other].name} hot numbers</a></p>
<p class="note">${NOTE} A number that came out often is no more likely to come out next time.</p>
<div class="hotcold"><div><h2>Hot — last 30 days</h2><p>${hot.map((r) => `<span class="mini ${game}">${fmtNum(game, r.value)}</span> ${r.count}×`).join(' · ')}</p></div>
<div><h2>Cold — last 30 days</h2><p>${cold.map((r) => `<span class="mini cold">${fmtNum(game, r.value)}</span> ${r.count}×`).join(' · ')}</p></div></div>
${windows.map(([days, label]) => `<h2>${label}</h2>${freqTable(game, frequency(game, data, { until, days }), drawCount(data, until, days))}`).join('\n')}
<h2>Most repeated ${g.name} combinations (${until.slice(0, 4)})</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Combination</th><th>Times drawn</th></tr></thead><tbody>${combos.map((c) => `<tr><td class="combo">${c.combo.map((x) => fmtNum(game, x)).join('-')}</td><td>${c.count}</td></tr>`).join('')}</tbody></table></div>
<section class="prose">
<h2>Odd, even, high and low (${until.slice(0, 4)})</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Pattern</th><th>Draws</th><th>Share</th></tr></thead><tbody>${patternRows}</tbody></table></div>
<p>${game === 'ez2' ? 'With two numbers there are three odd/even patterns: both odd, both even, or one of each.' : 'With three digits there are four odd/even patterns.'} Mixed patterns are the most common simply because there are more ways to make them, not because the draw prefers them.</p>
<h2>Sum of the ${game === 'ez2' ? 'two numbers' : 'three digits'}</h2>
<p>The most common sums in ${until.slice(0, 4)}: ${sums.slice(0, 6).map(([k, n]) => `<b>${k}</b> (${n}×)`).join(', ')}. Sums near the middle of the range (${game === 'ez2' ? 'around 32' : 'around 13 or 14'}) come up most because many more combinations add up to them.</p>
${game === 'swertres' ? `<h2>Most drawn digit by position</h2><p>${posTop.map((t, i) => `${['First', 'Second', 'Third'][i]} digit: <b>${t[0]}</b> (${t[1]}×)`).join(' · ')}</p>` : `<h2>Most common number pairs (any order)</h2><p>${pairs.slice(0, 6).map(([k, n]) => `<b>${k}</b> (${n}×)`).join(', ')}. A rambolito bet on one of these pairs would have won ${pairs[0][1]} times this year — and so would many other pairs; each has the same chance in the next draw.</p>`}
<h2>Hot numbers FAQ</h2>
${faqHtml(qa)}
</section>`;
  return {
    path: `/${game}-hot-numbers/`,
    title: `${g.name} Hot Numbers & Cold Numbers — Most Drawn ${game === 'ez2' ? 'Numbers' : 'Digits'} ${until.slice(0, 4)}`,
    description: `${g.name} hot and cold ${game === 'ez2' ? 'numbers' : 'digits'}: how often each came out in the last 30 days, 90 days and all of ${until.slice(0, 4)}, plus the most repeated combinations. ${NOTE}`,
    body, jsonld: [faqLd(qa)],
  };
}
