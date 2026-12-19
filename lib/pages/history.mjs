import { GAMES } from '../games.mjs';
import { monthSlug, monthName, monthKey, longDate } from '../dates.mjs';
import { resultsTable, combo, fmtNum } from '../render.mjs';
import { breadcrumbs } from './common.mjs';
import { frequency } from '../stats.mjs';
import { periodStats, periodFacts, faqLd, faqHtml } from './insights.mjs';
import { SLOTS, weekday } from '../dates.mjs';

export const monthUrl = (game, ym) => `/${game}-result-${monthSlug(ym + '-01')}-${ym.slice(0, 4)}/`;
const monthLabel = (ym) => `${monthName(ym + '-01')} ${ym.slice(0, 4)}`;
const monthsOf = (dates) => [...new Set(dates.map(monthKey))].sort();

export function historyPage(game, ctx) {
  const g = GAMES[game];
  const dates = ctx.dates[game];
  const months = monthsOf(dates).reverse();
  const first = dates[0], last = dates[dates.length - 1];
  const sections = months.map((ym) => `<h2 id="m-${ym}"><a href="${monthUrl(game, ym)}">${g.name} results ${monthLabel(ym)}</a></h2>
${resultsTable(game, ctx.data[game], dates.filter((d) => monthKey(d) === ym).reverse())}`).join('\n');
  const other = game === 'ez2' ? 'swertres' : 'ez2';
  return {
    path: `/${game}-result-history/`,
    title: `${g.name} Result History ${last.slice(0, 4)} — All PCSO ${g.alt} Results`,
    description: `Complete ${g.name} (${g.alt}) result history from ${longDate(first)} to ${longDate(last)}: every 2PM, 5PM and 9PM winning combination with winner counts, by month.`,
    body: `${breadcrumbs([['/', 'Home'], [`/${game}-result-history/`, `${g.name} History`]])}
<h1>${g.name} Result History</h1>
<p class="lede">${dates.length} draw days · ${longDate(first)} to ${longDate(last)} · <a href="/${other}-result-history/">${GAMES[other].name} history</a></p>
<nav class="month-index" aria-label="Months">${months.map((ym) => `<a href="${monthUrl(game, ym)}">${monthLabel(ym)}</a>`).join('')}</nav>
${sections}`,
  };
}

export function monthPages(game, ctx) {
  const g = GAMES[game];
  const months = monthsOf(ctx.dates[game]);
  return months.map((ym, i) => {
    const days = ctx.dates[game].filter((d) => monthKey(d) === ym);
    const monthData = Object.fromEntries(days.map((d) => [d, ctx.data[game][d]]));
    const top = frequency(game, monthData, { until: days[days.length - 1] }).slice(0, 5);
    const n = days.reduce((a, d) => a + ctx.data[game][d].filter(Boolean).length, 0);
    const prev = months[i - 1], next = months[i + 1];
    const st = periodStats(game, ctx.data[game], days);
    const pst = prev ? periodStats(game, ctx.data[game], ctx.dates[game].filter((d) => monthKey(d) === prev)) : null;
    const WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const wdRows = WD.map((w) => { const ds = days.filter((d) => weekday(d) === w); const ws = ds.flatMap((d) => ctx.data[game][d].filter((x) => x?.w != null).map((x) => x.w)); return ds.length ? `<tr><th scope="row">${w}</th><td>${ds.length}</td><td>${ws.length ? Math.round(ws.reduce((a, b) => a + b, 0) / ws.length).toLocaleString('en-US') : '—'}</td></tr>` : ''; }).join('');
    const qa = [
      [`How many ${g.name} draws were there in ${monthLabel(ym)}?`, `${n} draws over ${days.length} days (2PM, 5PM and 9PM).`],
      [`What was the most drawn ${game === 'ez2' ? 'number' : 'digit'} in ${monthLabel(ym)}?`, `${fmtNum(game, st.top[0][0])}, drawn ${st.top[0][1]} times.`],
      ...(st.busiest ? [[`Which ${g.name} draw had the most winners in ${monthLabel(ym)}?`, `${longDate(st.busiest.iso)} at ${SLOTS[st.busiest.i].label}: ${combo(game, st.busiest.d)} with ${st.busiest.d.w.toLocaleString('en-US')} winning bets.`]] : []),
    ];
    return {
      jsonld: [faqLd(qa)],
      path: monthUrl(game, ym),
      title: `${g.name} Result ${monthLabel(ym)} — PCSO ${g.alt} Results Summary`,
      description: `All ${g.name} (${g.alt}) results for ${monthLabel(ym)}: ${n} draws across ${days.length} days, with the 2PM, 5PM and 9PM winning numbers and winner counts for each day.`,
      body: `${breadcrumbs([['/', 'Home'], [`/${game}-result-history/`, `${g.name} History`], [monthUrl(game, ym), monthLabel(ym)]])}
<h1>${g.name} Result ${monthLabel(ym)}</h1>
<p class="lede">${n} draws over ${days.length} days</p>
${resultsTable(game, ctx.data[game], [...days].reverse())}
<section class="prose"><h2>${monthLabel(ym)} at a glance</h2>
<p>The ${game === 'ez2' ? 'numbers' : 'digits'} drawn most often in ${monthLabel(ym)} were ${top.map((t) => `<b>${fmtNum(game, t.value)}</b> (${t.count}×)`).join(', ')}. ${days.length > 1 ? `The month opened with ${combo(game, ctx.data[game][days[0]].find(Boolean))} on ${longDate(days[0])}${days.length > 2 ? ` and its latest result is ${combo(game, ctx.data[game][days[days.length - 1]].filter(Boolean).pop())} on ${longDate(days[days.length - 1])}` : ''}.` : ''}</p>
${periodFacts(game, st, `in ${monthLabel(ym)}`)}
${pst ? `<h2>Compared with ${monthLabel(prev)}</h2>
<p>${monthLabel(prev)} had ${pst.draws} draws${pst.avgW != null && st.avgW != null ? `, averaging ${pst.avgW.toLocaleString('en-US')} winners per draw against ${st.avgW.toLocaleString('en-US')} in ${monthLabel(ym)}` : ''}. Its most drawn ${game === 'ez2' ? 'number' : 'digit'} was <b>${fmtNum(game, pst.top[0][0])}</b> (${pst.top[0][1]}×)${pst.top[0][0] === st.top[0][0] ? ' — the same as this month' : `, while this month it is <b>${fmtNum(game, st.top[0][0])}</b>`}. ${game === 'ez2' ? 'Doubles' : 'Repeated-digit results'}: ${pst.doubles} then, ${st.doubles} now.</p>` : ''}
<h2>By day of the week</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Day</th><th>Draw days</th><th>Average winners per draw</th></tr></thead><tbody>${wdRows}</tbody></table></div>
<h2>${monthLabel(ym)} FAQ</h2>
${faqHtml(qa)}
<p class="note">Statistics describe past draws only; every PCSO draw is random.</p>
</section>
<nav class="pager" aria-label="Other months">${prev ? `<a rel="prev" href="${monthUrl(game, prev)}">← ${monthLabel(prev)}</a>` : '<span></span>'}${next ? `<a rel="next" href="${monthUrl(game, next)}">${monthLabel(next)} →</a>` : '<span></span>'}</nav>`,
    };
  });
}
