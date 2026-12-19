import { GAMES } from '../games.mjs';
import { SLOTS, longDate, weekday, addDays, monthSlug, monthName } from '../dates.mjs';
import { drawCards, combo, winners, dayUrl, resultsTable } from '../render.mjs';
import { breadcrumbs } from './common.mjs';
import { glanceTable, periodStats, periodFacts, otherGamesThatDay, winnersVsAverage, faqLd, faqHtml } from './insights.mjs';

/** Most recent earlier date+slot with the same combination (exact order), or null. */
export function lastSeen(dates, data, iso, draw) {
  const key = draw.n.join('-');
  for (let j = dates.indexOf(iso) - 1; j >= 0; j--) {
    const s = (data[dates[j]] || []).findIndex((d) => d && d.n.join('-') === key);
    if (s >= 0) return { iso: dates[j], slot: s };
  }
  return null;
}

function drawFacts(game, draw, ctx, iso, i) {
  const g = GAMES[game];
  const facts = [];
  const sum = draw.n.reduce((a, b) => a + b, 0);
  const odd = draw.n.filter((x) => x % 2).length;
  facts.push(`the numbers add up to ${sum} (${odd} odd, ${g.size - odd} even)`);
  const distinct = new Set(draw.n).size;
  if (distinct < g.size) facts.push(game === 'ez2' ? 'it was a double — both numbers the same, so only a straight bet could win' : 'a digit repeated, so Rambolito players won the 3-way prize');
  const seen = lastSeen(ctx.dates[game], ctx.data[game], iso, draw);
  facts.push(seen ? `the exact combination ${combo(game, draw)} last came out on ${longDate(seen.iso)} (${SLOTS[seen.slot].label} draw)` : `${combo(game, draw)} had not come out earlier in our ${ctx.dates[game][0].slice(0, 4)} archive`);
  return `${facts[0]}${facts.length > 2 ? `; ${facts[1]}` : ''}; ${facts[facts.length - 1]}.`;
}

export function dayPage(game, iso, ctx) {
  const g = GAMES[game];
  const dates = ctx.dates[game];
  const idx = dates.indexOf(iso);
  const prev = dates[idx - 1], next = dates[idx + 1];
  const day = ctx.data[game][iso];
  const isToday = iso === ctx.today;
  const published = day.filter(Boolean).length;
  const title = `${g.name} Result ${longDate(iso)} (${g.alt} 2PM, 5PM, 9PM)`;
  const summary = SLOTS.map((s, i) => (day[i] ? `${s.short} ${combo(game, day[i])}` : null)).filter(Boolean).join(', ');
  const description = `${g.name} (${g.alt}) result for ${weekday(iso)}, ${longDate(iso)}: ${summary || 'draws pending'}. Winning numbers and winners for each draw.`;
  const prose = SLOTS.map((s, i) => {
    const d = day[i];
    if (!d) return `<p>The <b>${s.label}</b> draw ${isToday ? 'has not been published yet — this page updates as soon as the official result is in' : 'has no recorded result'}.</p>`;
    return `<p>The <b>${s.label}</b> ${g.name} draw came out <b>${combo(game, d)}</b>${d.w != null ? ` with <b>${winners(d)}</b> winners` : ' (winner count not yet released)'} — ${drawFacts(game, d, ctx, iso, i)}</p>`;
  }).join('\n');
  const other = game === 'ez2' ? 'swertres' : 'ez2';
  const otherHas = ctx.data[other][iso]?.some(Boolean);
  const week = dates.slice(Math.max(0, idx - 6), idx + 1).reverse();
  const lw = addDays(iso, -7), lastWeek = ctx.data[game][lw];
  const monthSt = periodStats(game, ctx.data[game], dates.filter((d) => d.slice(0, 7) === iso.slice(0, 7) && d <= iso));
  const vsAvg = winnersVsAverage(game, ctx, iso);
  const others = otherGamesThatDay(iso, ctx);
  const nextDraw = isToday ? SLOTS.find((s, i) => !day[i]) : null;
  const qa = [];
  if (published) qa.push([`What is the ${g.name} result on ${longDate(iso)}?`, `${SLOTS.map((s, i) => (day[i] ? `${s.label}: ${combo(game, day[i])}` : null)).filter(Boolean).join('; ')}.`]);
  const w9 = day[2];
  if (w9?.w != null) qa.push([`How many won the ${g.name} 9PM draw on ${longDate(iso)}?`, `PCSO reported ${winners(w9)} winning bets for ${combo(game, w9)}.`]);
  qa.push([`How much does a ${g.name} straight win pay?`, `₱${g.straight.toLocaleString('en-US')} for every ₱10 played, the same for every draw. Prizes above ₱10,000 are taxed 20%.`]);
  if (nextDraw) qa.push([`When is the next ${g.name} draw?`, `Today at ${nextDraw.label}. This page updates when the result is confirmed.`]);
  const body = `
${breadcrumbs([['/', 'Home'], [`/${game}-result-history/`, `${g.name} History`], [`/${game}-result-${monthSlug(iso)}-${iso.slice(0, 4)}/`, `${monthName(iso)} ${iso.slice(0, 4)}`], [dayUrl(game, iso), longDate(iso)]])}
<h1>${g.name} Result ${longDate(iso)}</h1>
<p class="lede">${weekday(iso)} · PCSO ${g.alt} · ${published} of 3 draws published</p>
${drawCards(game, iso, day, isToday ? ctx.nowMin : null)}
<section class="prose">
<h2>${g.name} winning numbers, ${longDate(iso)}</h2>
${prose}
<p>A straight win pays ${'₱' + g.straight.toLocaleString('en-US')} per ₱10 play. Check your own ticket with the <a href="/${game}-ticket-checker/">${g.name} ticket checker</a>.</p>
</section>
<nav class="pager" aria-label="Other dates">
${prev ? `<a rel="prev" href="${dayUrl(game, prev)}">← ${longDate(prev)}</a>` : '<span></span>'}
${next ? `<a rel="next" href="${dayUrl(game, next)}">${longDate(next)} →</a>` : '<span></span>'}
</nav>
${otherHas ? `<p class="also">Also on this day: <a href="${dayUrl(other, iso)}">${GAMES[other].name} result ${longDate(iso)}</a></p>` : ''}
${published ? `<h2>${g.name} ${longDate(iso)} at a glance</h2>
${glanceTable(game, day)}` : ''}
<section class="prose">
${vsAvg ? `<h2>How many people won?</h2>${vsAvg}` : ''}
${lastWeek?.some(Boolean) ? `<h2>Same day last week</h2><p>On ${weekday(lw)}, ${longDate(lw)} the ${g.name} results were ${SLOTS.map((s, i) => (lastWeek[i] ? `${s.short} <b>${combo(game, lastWeek[i])}</b>` : null)).filter(Boolean).join(', ')}${published ? `. ${SLOTS.some((s, i) => day[i] && lastWeek[i] && combo(game, day[i]) === combo(game, lastWeek[i])) ? 'One draw repeated last week\'s combination exactly.' : 'None of this day\'s combinations repeated last week\'s.'}` : ''} <a href="${dayUrl(game, lw)}">See ${longDate(lw)}</a>.</p>` : ''}
<h2>${monthName(iso)} ${iso.slice(0, 4)} so far</h2>
${periodFacts(game, monthSt, `from ${monthName(iso)} 1 to ${longDate(iso)}`)}
<p>Full month: <a href="/${game}-result-${monthSlug(iso)}-${iso.slice(0, 4)}/">${g.name} results ${monthName(iso)} ${iso.slice(0, 4)}</a>.</p>
${others ? `<h2>Other PCSO results on ${longDate(iso)}</h2>${others}` : ''}
<h2>Questions about this day's ${g.name} result</h2>
${faqHtml(qa)}
<p class="note">Results here are published only after two independent result sources agree. Always confirm winning numbers with PCSO or your outlet before claiming. Past results say nothing about future draws — every draw is random.</p>
</section>
<h2>Previous ${g.name} results</h2>
${resultsTable(game, ctx.data[game], week)}
`;
  return { path: dayUrl(game, iso), title, description, body, jsonld: qa.length ? [faqLd(qa)] : [] };
}
