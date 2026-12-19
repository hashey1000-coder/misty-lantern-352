import { faqHtml } from './insights.mjs';
// Extra EZ2 / Swertres pages: per-draw-time, yesterday, results by date, summary, lucky numbers, prize list, today guide, 3D.
import { SITE } from '../html.mjs';
import { GAMES } from '../games.mjs';
import { SLOTS, longDate, weekday, addDays, monthKey, monthName, shortDate } from '../dates.mjs';
import { drawCards, resultsTable, latestBlock, combo, winners, dayUrl, peso, fmtNum, balls } from '../render.mjs';
import { frequency } from '../stats.mjs';
import { breadcrumbs, breadcrumbLd } from './common.mjs';
import { timeline } from './today.mjs';
import { NO_DRAW_DATES } from '../stale.mjs';
import * as X from './sections.mjs';

const OTHER = { ez2: 'swertres', swertres: 'ez2' };
const unit = (game) => (game === 'ez2' ? 'number' : 'digit');
const num = (x) => x.toLocaleString('en-US');
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const page = (path, crumbLabel, title, description, body, { jsonld = [], live = false, parent, more = '', faq = [], faqTitle = 'Frequently asked questions' } = {}) => {
  const crumbs = [['/', 'Home'], ...(parent ? [parent] : []), [path, crumbLabel]];
  const tail = more || faq.length ? `\n<section class="prose">\n${more}\n${faq.length ? `<h2>${faqTitle}</h2>\n${faqHtml(faq)}` : ''}\n</section>` : '';
  return { path, title, description, body: `${breadcrumbs(crumbs)}\n${body}${tail}`, jsonld: [breadcrumbLd(SITE.origin, crumbs), ...jsonld, ...(faq.length ? [faqLd(faq)] : [])], live };
};
/** All published draws of one slot, newest first: [{ iso, d }]. */
const slotDraws = (ctx, game, i) => ctx.dates[game].filter((x) => x <= ctx.today).reverse().map((iso) => ({ iso, d: ctx.data[game][iso]?.[i] })).filter((x) => x.d);
const isDouble = (d) => new Set(d.n).size < d.n.length;
const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

/* ---------- per draw time: /ez2-result-2pm/ … ---------- */
export function slotPage(game, i, ctx) {
  const g = GAMES[game], s = SLOTS[i];
  const path = `/${game}-result-${s.short.toLowerCase()}/`;
  const list = slotDraws(ctx, game, i);
  const latest = list[0];
  const todayDraw = ctx.data[game][ctx.today]?.[i] ?? null;
  const noDraw = NO_DRAW_DATES.has(ctx.today);
  const due = !todayDraw && !noDraw && ctx.nowMin < s.hour * 60;
  const pending = !todayDraw && !noDraw && ctx.nowMin >= s.hour * 60;
  const last30 = list.slice(0, 30);
  const last90 = list.slice(0, 90);
  const until = list[0]?.iso ?? ctx.today;
  const freq = (() => { const c = new Map(); for (let v = g.min; v <= g.max; v++) c.set(v, 0); for (const x of last90) for (const v of x.d.n) c.set(v, c.get(v) + 1); return [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]); })();
  const doubles = list.filter((x) => isDouble(x.d)).length;
  const w = list.map((x) => x.d.w).filter((x) => x != null);
  const maxW = list.filter((x) => x.d.w != null).sort((a, b) => b.d.w - a.d.w)[0];
  const repeats = (() => { const c = new Map(); for (const x of list) { const k = combo(game, x.d); c.set(k, (c.get(k) || 0) + 1); } return [...c].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5); })();
  const table = `<div class="table-wrap"><table class="results"><thead><tr><th>Date</th><th>${s.label} result</th><th>Winners</th></tr></thead><tbody>${last30.map((x) => `<tr><th scope="row"><a href="${dayUrl(game, x.iso)}">${weekday(x.iso).slice(0, 3)}, ${longDate(x.iso)}</a></th><td><span class="combo">${combo(game, x.d)}</span></td><td>${winners(x.d)}</td></tr>`).join('')}</tbody></table></div>`;
  const year = until.slice(0, 4);
  const qa = [
    [`What time is the ${g.name} ${s.short} draw?`, `The ${g.name} ${s.short} draw is held at ${s.label} Philippine time every day, including weekends and holidays unless PCSO announces a suspension.`],
    [`When is the ${g.name} ${s.short} result posted?`, `Usually within minutes of the draw. It appears here once two independent result sources agree on the numbers.`],
    [`Is the ${s.short} draw different from the other ${g.name} draws?`, `No. The ${s.short}, ${SLOTS.filter((_, j) => j !== i).map((x) => x.short).join(' and ')} draws use the same rules and prizes; each is a separate random draw and a ticket is valid only for the draw printed on it.`],
  ];
  qa.push(...X.gameFaq(game, ['won', 'prize', 'tax', 'predict', 'history', 'tba'], { slot: i }));
  const MORE = [X.drawTimesSection(game, { slot: i }), X.checkStepsSection(game, { slot: i }), X.readResultSection(game, X.latestDraw(ctx, game, i)), X.prizeSection(game), X.claimSection(game), X.lateSection(game), X.pastResultsSection(game, ctx, { slot: i }), X.slotCompareSection(game, ctx), ...(i === 2 ? [X.eveningSection(game)] : [X.mistakesSection(game)])].join('\n');
  const body = `<h1>${g.name} Result ${s.short} Today</h1>
<p class="lede">${weekday(ctx.today)}, ${longDate(ctx.today)} · PCSO ${g.alt} ${s.label} draw</p>
<div data-live><div class="cards two" data-game="${game}" data-date="${ctx.today}">
${due || pending || todayDraw ? `<article class="card ${todayDraw ? 'done' : 'upcoming'}" data-slot="${i}"><header><span class="slot">Today ${s.label}</span><span class="tag">${shortDate(ctx.today)}</span></header>${balls(game, todayDraw)}<p class="meta">${todayDraw ? `Winners: <b>${winners(todayDraw)}</b>` : (pending ? 'Waiting for the official result…' : `Draw at ${s.label}`)}</p></article>` : ''}
${latest && latest.iso !== ctx.today ? `<article class="card done"><header><span class="slot">${latest.iso === addDays(ctx.today, -1) ? 'Yesterday' : 'Latest'} ${s.label}</span><span class="tag">${shortDate(latest.iso)}</span></header>${balls(game, latest.d)}<p class="meta">Winners: <b>${winners(latest.d)}</b></p></article>` : ''}
</div></div>
<section class="prose">
<h2>Latest ${g.name} ${s.short} result</h2>
${latest ? `<p>The most recent ${s.label} ${g.name} draw, on <b>${weekday(latest.iso)}, ${longDate(latest.iso)}</b>, came out <b>${combo(game, latest.d)}</b>${latest.d.w != null ? ` with <b>${winners(latest.d)}</b> winners` : ''}. ${due ? `Today's ${s.label} draw has not happened yet.` : ''}</p>` : '<p>No result yet.</p>'}
<p>Other draw times: ${SLOTS.map((x, j) => (j === i ? `<b>${x.short}</b>` : `<a href="/${game}-result-${x.short.toLowerCase()}/">${g.name} ${x.short}</a>`)).join(' · ')} · <a href="/${game}-result-today/">all of today's ${g.name} draws</a></p>
</section>
<h2>${g.name} ${s.short} results — last ${last30.length} days</h2>
${table}
<section class="prose">
<h2>${g.name} ${s.short} draw in numbers (${year})</h2>
<ul class="facts">
<li><b>${num(list.length)}</b> ${s.label} draws in our ${year} archive</li>
<li>Most drawn ${unit(game)}s in the last ${last90.length} ${s.short} draws: ${freq.slice(0, 5).map(([v, c]) => `<span class="mini ${game}">${fmtNum(game, v)}</span> ${c}×`).join(' ')}</li>
<li>Least drawn: ${freq.slice(-5).reverse().map(([v, c]) => `<span class="mini cold">${fmtNum(game, v)}</span> ${c}×`).join(' ')}</li>
<li>${game === 'ez2' ? 'Doubles (both numbers the same)' : 'Results with a repeated digit'}: <b>${doubles}</b> of ${list.length} (${list.length ? ((doubles / list.length) * 100).toFixed(1) : 0}%)</li>
${w.length ? `<li>Average winners per ${s.short} draw: <b>${num(avg(w))}</b>${maxW ? ` · most: <b>${num(maxW.d.w)}</b> on <a href="${dayUrl(game, maxW.iso)}">${longDate(maxW.iso)}</a> (${combo(game, maxW.d)})` : ''}</li>` : ''}
${repeats.length ? `<li>Combinations that came out more than once at ${s.short}: ${repeats.map(([k, n]) => `<b>${k}</b> (${n}×)`).join(', ')}</li>` : ''}
</ul>
<p class="note">Past-draw statistics only. Each draw is random and independent, so none of these figures changes the chance of any combination in the next draw.</p>
${MORE}
<h2>${g.name} ${s.short} FAQ</h2>
${faqHtml(qa)}
</section>`;
  return page(path, `${g.name} ${s.short}`, `${g.name} Result ${s.short} Today, ${longDate(ctx.today)} — ${g.alt.replace(' Lotto', '')} ${s.label}`,
    `${g.name} ${s.short} result today, ${longDate(ctx.today)}${latest ? ` — latest ${combo(game, latest.d)} (${shortDate(latest.iso)})` : ''}. Every ${s.label} ${g.alt} draw of the last 30 days, with winners.`,
    body, { jsonld: [faqLd(qa)], live: true, parent: [`/${game}-result-today/`, `${g.name} Result Today`] });
}

/* ---------- yesterday ---------- */
export function yesterdayPage(game, ctx) {
  const g = GAMES[game];
  const y = addDays(ctx.today, -1);
  const day = ctx.data[game][y];
  const before = ctx.data[game][addDays(y, -1)];
  const lines = SLOTS.map((s, i) => (day?.[i] ? `<li><b>${s.label}</b>: ${combo(game, day[i])} — ${winners(day[i])} winners${before?.[i] ? ` (the day before: ${combo(game, before[i])})` : ''}</li>` : `<li><b>${s.label}</b>: no result recorded</li>`)).join('');
  const body = `<h1>${g.name} Result Yesterday</h1>
<p class="lede">${weekday(y)}, ${longDate(y)} · PCSO ${g.alt}</p>
${drawCards(game, y, day)}
<section class="prose">
<h2>${g.name} results for ${weekday(y)}, ${longDate(y)}</h2>
<ul>${lines}</ul>
<p>${day?.some(Boolean) ? `Full details, including how each combination compares with earlier draws, are on the <a href="${dayUrl(game, y)}">${g.name} result ${longDate(y)}</a> page.` : `No ${g.name} results are recorded for ${longDate(y)}${NO_DRAW_DATES.has(y) ? ' — PCSO held no draws that day' : ''}.`} Today's draws are on <a href="/${game}-result-today/">${g.name} result today</a>.</p>
<p>Holding a ticket from yesterday? Check it with the <a href="/${game}-ticket-checker/">${g.name} ticket checker</a> — pick the date and draw time printed on the ticket.</p>
</section>
<h2>${g.name} results this past week</h2>
${resultsTable(game, ctx.data[game], ctx.dates[game].filter((d) => d <= y).slice(-7).reverse())}`;
  return page(`/${game}-result-yesterday/`, `${g.name} Result Yesterday`, `${g.name} Result Yesterday, ${longDate(y)} — 2PM, 5PM, 9PM`,
    `${g.name} result yesterday, ${weekday(y)} ${longDate(y)}: ${day ? SLOTS.map((s, i) => (day[i] ? `${s.short} ${combo(game, day[i])}` : null)).filter(Boolean).join(', ') : 'PCSO 2PM, 5PM and 9PM draws'} with winner counts.`, body, { more: [X.dayStory(game, ctx, addDays(ctx.today, -1)), X.readResultSection(game, X.latestDraw(ctx, game)), X.checkStepsSection(game), X.claimSection(game), X.prizeSection(game), X.lateSection(game), X.slotCompareSection(game, ctx), X.oddsSection(game), X.pastResultsSection(game, ctx), X.mistakesSection(game)].join('\n'), faq: X.gameFaq(game, ['won', 'prize', 'tax', 'history', 'tba', 'official']) });
}

/* ---------- results by date ---------- */
export function byDatePage(game, ctx) {
  const g = GAMES[game];
  const dates = ctx.dates[game].filter((d) => d <= ctx.today);
  const months = [...new Set(dates.map(monthKey))].reverse();
  const body = `<h1>${g.name} Results by Date</h1>
<p class="lede">Find the ${g.name} result for any day of ${dates[0]?.slice(0, 4) ?? ''}</p>
<form class="finder" action="/${game}-results-by-date/" data-finder="${game}"><label>Draw date <input type="date" name="d" min="${dates[0] ?? ''}" max="${ctx.today}" required></label><button class="btn" type="submit">Show result</button></form>
<section class="prose"><p>Choose a date above, or tap a day below. Each day's page shows the 2:00 PM, 5:00 PM and 9:00 PM ${g.name} results with winner counts. Need a whole month at once? Open the month heading. For every PCSO game on a single day, see <a href="/pcso-lotto-results-by-date/">PCSO results by date</a>.</p></section>
${months.map((m) => `<h2><a href="/${game}-result-${monthName(`${m}-01`).toLowerCase()}-${m.slice(0, 4)}/">${monthName(`${m}-01`)} ${m.slice(0, 4)}</a></h2><p class="date-grid">${dates.filter((d) => monthKey(d) === m).reverse().map((d) => `<a href="${dayUrl(game, d)}">${shortDate(d)}</a>`).join(' ')}</p>`).join('\n')}`;
  return page(`/${game}-results-by-date/`, `${g.name} Results by Date`, `${g.name} Results by Date — Find Any ${g.alt} Draw`,
    `Look up the ${g.name} (${g.alt}) result for any date: pick a day to see its 2PM, 5PM and 9PM winning numbers and winners. Every draw from ${dates[0] ? longDate(dates[0]) : ''} to today.`, body, { more: [X.monthStories(game, ctx), X.drawTimesSection(game), X.checkStepsSection(game), X.weekSection(game, ctx), X.pastResultsSection(game, ctx), X.mistakesSection(game), X.claimSection(game)].join('\n'), faq: X.gameFaq(game, ['history', 'won', 'tba', 'predict', 'official']) });
}

/* ---------- summary ---------- */
export function summaryPage(game, ctx) {
  const g = GAMES[game];
  const dates = ctx.dates[game].filter((d) => d <= ctx.today);
  const months = [...new Set(dates.map(monthKey))].reverse();
  const row = (label, ds) => {
    const draws = ds.flatMap((d) => (ctx.data[game][d] || []).filter(Boolean));
    if (!draws.length) return '';
    const c = new Map(); for (const d of draws) for (const v of d.n) c.set(v, (c.get(v) || 0) + 1);
    const top = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
    const w = draws.map((d) => d.w).filter((x) => x != null);
    return `<tr><th scope="row">${label}</th><td>${draws.length}</td><td><span class="mini ${game}">${fmtNum(game, top[0])}</span> ${top[1]}×</td><td>${draws.filter(isDouble).length}</td><td>${w.length ? num(w.reduce((a, b) => a + b, 0)) : '—'}</td><td>${w.length ? num(avg(w)) : '—'}</td></tr>`;
  };
  const head = `<thead><tr><th>Period</th><th>Draws</th><th>Top ${unit(game)}</th><th>${game === 'ez2' ? 'Doubles' : 'Repeats'}</th><th>Total winners</th><th>Avg winners</th></tr></thead>`;
  const week = dates.slice(-7);
  const year = dates[0]?.slice(0, 4) ?? '';
  const body = `<h1>${g.name} Result Summary ${year}</h1>
<p class="lede">${g.name} at a glance: this week, every month, and the whole year</p>
<h2>This week</h2>
${resultsTable(game, ctx.data[game], [...week].reverse())}
<h2>Month by month</h2>
<div class="table-wrap"><table class="results">${head}<tbody>${months.map((m) => row(`<a href="/${game}-result-${monthName(`${m}-01`).toLowerCase()}-${m.slice(0, 4)}/">${monthName(`${m}-01`)}</a>`, dates.filter((d) => monthKey(d) === m))).join('')}${row(`<b>All of ${year}</b>`, dates)}</tbody></table></div>
<section class="prose">
<h2>How to read this summary</h2>
<p><b>Draws</b> counts the published ${g.name} results (three a day). <b>Top ${unit(game)}</b> is the ${unit(game)} that appeared most often in that period. <b>${game === 'ez2' ? 'Doubles' : 'Repeats'}</b> counts results ${game === 'ez2' ? 'where both numbers were the same (like 07-07)' : 'with a repeated digit (like 4-4-1)'}. <b>Total winners</b> adds up the number of winning tickets PCSO reported for every draw in the period, and the average is per draw.</p>
<p>Winner counts are what PCSO reports for all winning bets of a draw. A busy draw with many winners usually means a popular combination came out — birthdays, anniversaries and patterns like ${game === 'ez2' ? '12-25' : '1-2-3'} are played by many people.</p>
<p>See also: <a href="/${game}-result-history/">full ${g.name} history</a> · <a href="/${game}-hot-numbers/">hot &amp; cold ${unit(game)}s</a> · <a href="/${game}-results-by-date/">results by date</a>.</p>
</section>`;
  return page(`/${game}-result-summary/`, `${g.name} Result Summary`, `${g.name} Result Summary ${year} — Weekly & Monthly ${g.alt} Results`,
    `${g.name} result summary for ${year}: this week's 2PM, 5PM and 9PM results, plus a month-by-month table of draws, most drawn ${unit(game)}s, ${game === 'ez2' ? 'doubles' : 'repeats'} and winners.`, body, { more: [X.monthStories(game, ctx), X.weekdaySection(game, ctx), X.weekSection(game, ctx), X.slotCompareSection(game, ctx), X.pastResultsSection(game, ctx), X.oddsSection(game), X.prizeSection(game), X.drawTimesSection(game), X.eveningSection(game), X.lateSection(game), X.claimSection(game), X.rgSection()].join('\n'), faq: X.gameFaq(game, ['predict', 'history', 'tba', 'prize', 'time']) });
}

/* ---------- lucky numbers (statistics, honestly labelled) ---------- */
export function luckyPage(game, ctx) {
  const g = GAMES[game];
  const dates = ctx.dates[game].filter((d) => d <= ctx.today);
  const until = dates[dates.length - 1];
  const hot = frequency(game, ctx.data[game], { until, days: 30 }).slice(0, 5);
  // longest absence: draws since each value last appeared
  const flat = dates.flatMap((d) => (ctx.data[game][d] || []).map((x) => (x ? { iso: d, d: x } : null)).filter(Boolean));
  const gap = []; for (let v = g.min; v <= g.max; v++) { let j = flat.length - 1; while (j >= 0 && !flat[j].d.n.includes(v)) j--; gap.push([v, flat.length - 1 - j, j >= 0 ? flat[j].iso : null]); }
  gap.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const wd = weekday(ctx.today);
  const sameDay = frequency(game, Object.fromEntries(dates.filter((d) => weekday(d) === wd).map((d) => [d, ctx.data[game][d]])), { until }).slice(0, 5);
  const t = ctx.today.split('-').map(Number);
  const qa = [
    [`Are there really lucky ${g.name} numbers?`, `No. PCSO draws are random: every ${unit(game)} has exactly the same chance in every draw, no matter how often it came out before. The lists on this page describe the past; they cannot predict the next result.`],
    [`What are the odds of winning ${g.name}?`, game === 'ez2' ? 'There are 31 × 31 = 961 possible EZ2 results, so a straight bet has a 1 in 961 chance per draw. A rambolito bet on two different numbers covers 2 orders: 1 in 480.5.' : 'There are 10 × 10 × 10 = 1,000 possible Swertres results, so a straight bet has a 1 in 1,000 chance. A rambolito bet covers 3 orders (one repeated digit) or 6 orders (all different): 1 in 333 or 1 in 167.'],
    ['Why do so many people play dates?', game === 'ez2' ? 'Because EZ2 numbers run from 1 to 31, every day of the month is a valid number, so birthdays and anniversaries are popular. That does not change your odds, but it does mean many people share a prize-winning date combination — EZ2 prizes are fixed per ticket, so sharing does not reduce what you get.' : 'Dates, plate numbers and house numbers are popular picks. They do not change the odds; Swertres prizes are fixed per ticket, so many winners do not reduce your prize.'],
  ];
  qa.push(...X.gameFaq(game, ['prize', 'double', 'won', 'official']));
  const MORE = [X.gapSection(game, ctx), X.weekdaySection(game, ctx), X.oddsSection(game), X.pastResultsSection(game, ctx), X.weekSection(game, ctx), X.slotCompareSection(game, ctx), X.drawTimesSection(game), X.mistakesSection(game), X.rgSection()].join('\n');
  const body = `<h1>${g.name} Lucky Numbers Today</h1>
<p class="lede">${wd}, ${longDate(ctx.today)} · statistics from ${num(flat.length)} past ${g.name} draws</p>
<p class="note">There is no such thing as a ${g.name} number that is more likely to win. Every draw is random. The lists below are facts about <b>past</b> draws — useful for curiosity, not for prediction. Play only what you can afford to lose.</p>
<div class="hotcold">
<div><h2>Most drawn, last 30 days</h2><p>${hot.map((r) => `<span class="mini ${game}">${fmtNum(game, r.value)}</span> ${r.count}×`).join(' · ')}</p></div>
<div><h2>Longest absent</h2><p>${gap.slice(0, 5).map(([v, n]) => `<span class="mini cold">${fmtNum(game, v)}</span> ${n} draws`).join(' · ')}</p></div>
<div><h2>Most drawn on ${wd}s</h2><p>${sameDay.map((r) => `<span class="mini ${game}">${fmtNum(game, r.value)}</span> ${r.count}×`).join(' · ')}</p></div>
<div><h2>Today's date as numbers</h2><p>${game === 'ez2' ? `<span class="mini ez2">${fmtNum('ez2', t[1])}</span>-<span class="mini ez2">${fmtNum('ez2', t[2])}</span> (month-day)` : `<span class="mini swertres">${t[1] % 10}</span><span class="mini swertres">${Math.floor(t[2] / 10)}</span><span class="mini swertres">${t[2] % 10}</span> (month-day digits)`} — a popular pick, and exactly as likely as any other.</p></div>
</div>
<section class="prose">
<h2>Why "due" numbers are a myth</h2>
<p>A ${unit(game)} that has not come out for ${gap[0][1]} draws feels "due", but the draw machine has no memory. The chance of ${fmtNum(game, gap[0][0])} appearing in the next draw is exactly the same as it was in each of those ${gap[0][1]} draws. The same goes for hot ${unit(game)}s: a run of appearances is what randomness normally looks like over ${num(flat.length)} draws.</p>
<h2>Picking numbers sensibly</h2>
<ul><li>Choose ${unit(game)}s you enjoy — a date, a memory, or a Lucky Pick from the terminal. None is better than another.</li>
<li>${game === 'ez2' ? 'Rambolito covers both orders of two different numbers for half the straight prize.' : 'Rambolito covers every order of your digits for a smaller prize; with three different digits it covers six orders.'} It changes how you can win, not how likely the draw is to favour you.</li>
<li>Set a budget per day and stick to it. Never chase losses.</li></ul>
${MORE}
<h2>Lucky numbers FAQ</h2>
${faqHtml(qa)}
<p>More: <a href="/${game}-hot-numbers/">full hot &amp; cold table</a> · <a href="/how-to-win-${game}/">can you improve your chances?</a> · <a href="/${game}-result-today/">${g.name} result today</a></p>
</section>`;
  return page(`/${game}-lucky-numbers-today/`, `${g.name} Lucky Numbers`, `${g.name} Lucky Numbers Today, ${longDate(ctx.today)} — Hot & Absent`,
    `${g.name} "lucky numbers" for ${longDate(ctx.today)}, honestly: the most drawn ${unit(game)}s of the last 30 days, the longest absent, and ${wd} statistics from past draws — plus why no number is luckier than another.`,
    body, { jsonld: [faqLd(qa)] });
}

/* ---------- prize list ---------- */
const BETS = { ez2: [10, 20, 30, 50, 100, 200, 300, 500], swertres: [10, 20, 30, 50, 100] };
const net = (x) => (x > 10000 ? x * 0.8 : x);
function prizeExamples(game) {
  const g = GAMES[game];
  const ex = game === 'ez2'
    ? [['₱10 straight on 12-25, result 12-25', g.straight], ['₱10 rambolito on 12-25, result 25-12', g.rambolito], ['₱20 straight on 07-07, result 07-07', g.straight * 2], ['₱50 rambolito on 03-18, result 18-03', g.rambolito * 5]]
    : [['₱10 straight on 4-1-7, result 4-1-7', g.straight], ['₱10 rambolito on 4-1-7, result 7-4-1 (6-way)', g.rambolito6], ['₱10 rambolito on 2-2-9, result 9-2-2 (3-way)', g.rambolito3], ['₱20 straight on 0-5-5, result 0-5-5', g.straight * 2]];
  return `<h2>Worked examples</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Ticket and result</th><th>Prize</th><th>You receive</th></tr></thead><tbody>${ex.map(([t, p]) => `<tr><td>${t}</td><td>${peso(p)}</td><td>${peso(p > 10000 ? p * 0.8 : p)}${p > 10000 ? ' (after 20% tax)' : ''}</td></tr>`).join('')}</tbody></table></div>
<p>The rule behind every row is the same: take the prize per ₱10 for your bet type and multiply it by your bet divided by ten. The prize does not depend on how many other people won the draw, on the draw time, or on the day of the week.</p>
<h2>Straight or rambolito: which should you play?</h2>
<p>${game === 'ez2' ? `Straight pays twice as much as rambolito (${peso(g.straight)} against ${peso(g.rambolito)}) but needs the exact order, so it wins half as often.` : `Straight pays the most (${peso(g.straight)}) but needs the exact order. Rambolito 6-way pays a sixth of that but wins six times as often; 3-way pays a third and wins three times as often.`} Over many draws they cost exactly the same. Players who want the bigger single win tend to play straight; players who prefer winning more often choose rambolito. Some split the bet — for example ₱10 straight plus ₱10 rambolito on the same combination — which wins ${game === 'ez2' ? peso(g.straight + g.rambolito) : peso(g.straight + g.rambolito6)} if the exact order comes out${game === 'swertres' ? ' (with three different digits)' : ''} and ${game === 'ez2' ? peso(g.rambolito) : peso(g.rambolito6)} for any other order.</p>`;
}

export function prizeListPage(game, ctx) {
  const g = GAMES[game];
  const cols = game === 'ez2' ? [['Straight', g.straight], ['Rambolito', g.rambolito]] : [['Straight', g.straight], ['Rambolito 3-way', g.rambolito3], ['Rambolito 6-way', g.rambolito6]];
  const rows = BETS[game].map((b) => `<tr><th scope="row">₱${b}</th>${cols.map(([, p]) => { const x = (p * b) / 10; return `<td>${peso(x)}${x > 10000 ? `<small>${peso(net(x))} after tax</small>` : ''}</td>`; }).join('')}</tr>`).join('');
  const body = `<h1>${g.name} Prize List</h1>
<p class="lede">PCSO ${g.alt} prizes for every bet amount, before and after tax</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Bet</th>${cols.map(([n]) => `<th>${n}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
<section class="prose">
<h2>How ${g.name} prizes work</h2>
<p>${g.name} prizes are fixed: they are a multiple of what you bet, and they do not shrink when many people win the same draw. For every <b>₱10</b> played, a straight win (exact order) pays <b>${peso(g.straight)}</b>. ${game === 'ez2'
    ? `Rambolito — both numbers in any order — pays <b>${peso(g.rambolito)}</b> per ₱10. A double such as 08-08 has only one order, so it can only be played straight.`
    : `Rambolito pays <b>${peso(g.rambolito3)}</b> per ₱10 when your combination has a repeated digit (3 possible orders, "3-way") and <b>${peso(g.rambolito6)}</b> per ₱10 when all three digits differ (6 orders, "6-way"). A triple such as 7-7-7 has only one order, so it can only be played straight.`}</p>
<p>${game === 'ez2' ? 'You can bet from ₱10 up to ₱500 per combination.' : 'The minimum bet is ₱10 per combination, and you may play more.'} The table multiplies the per-₱10 prize by your bet: a ₱20 bet wins twice the ₱10 prize, and so on.</p>
<h2>Tax on ${g.name} winnings</h2>
<p>Under the TRAIN Law, PCSO prizes above ₱10,000 are subject to a 20% final tax. A ₱10 straight win (${peso(g.straight)}) is not taxed. Larger bets push the prize over ₱10,000 — the "after tax" figures above show what you would receive in that case.</p>
<h2>Where to claim</h2>
<p>Prizes up to ₱10,000 are paid at any authorised lotto outlet. Bigger prizes are claimed at a PCSO branch or the Main Office. See <a href="/how-to-claim-${game}-prize/">how to claim a ${g.name} prize</a> for the steps and what to bring.</p>
<p>Other prize lists: <a href="/${OTHER[game]}-prize-list/">${GAMES[OTHER[game]].name} prize list</a> · <a href="/prizes-and-claiming/">prizes and claiming overview</a></p>
</section>`;
  return page(`/${game}-prize-list/`, `${g.name} Prize List`, `${g.name} Prize List — How Much You Win per Bet (${g.alt})`,
    `${g.name} prize list: straight ${peso(g.straight)} and ${game === 'ez2' ? `rambolito ${peso(g.rambolito)}` : `rambolito ${peso(g.rambolito3)}/${peso(g.rambolito6)}`} per ₱10, worked out for bets from ₱10 to ₱${BETS[game][BETS[game].length - 1]}, with the 20% tax above ₱10,000.`, body, { more: [prizeExamples(game), X.oddsSection(game), X.readResultSection(game, X.latestDraw(ctx, game)), X.drawTimesSection(game), X.claimSection(game), X.mistakesSection(game), X.rgSection()].join('\n'), faq: X.gameFaq(game, ['prize', 'tax', 'double', 'won', 'official']) });
}

/* ---------- today guide ---------- */
export function todayGuidePage(game, ctx) {
  const g = GAMES[game];
  const example = game === 'ez2' ? '07-21' : '3-9-4';
  const qa = [
    [`What time does the ${g.name} result come out?`, 'The draws are at 2:00 PM, 5:00 PM and 9:00 PM. Results are normally available within minutes of each draw.'],
    [`Why does a draw say "waiting"?`, 'The draw time has passed but the result has not yet been confirmed by two independent sources. It updates on its own — no need to refresh.'],
    [`Is the ${g.name} result the same everywhere in the Philippines?`, `Yes. ${g.name} is a national PCSO game: one draw, one result for the whole country. Local STL games are different.`],
  ];
  qa.push(...X.gameFaq(game, ['tax', 'predict', 'history', 'double', 'official']));
  const MORE = [X.drawTimesSection(game), X.readResultSection(game, X.latestDraw(ctx, game)), X.prizeSection(game), X.lateSection(game), X.pastResultsSection(game, ctx), X.mistakesSection(game), X.eveningSection(game), X.rgSection()].join('\n');
  const body = `<h1>${g.name} Result Today: How to Check and Read It</h1>
<div class="prose">
<p>This guide explains when today's ${g.name} results come out, where to see them, and how to tell — quickly and correctly — whether your ticket won.</p>
<h2>1. Know the draw times</h2>
<p>${g.name} (${g.alt}) is drawn three times every day: <b>2:00 PM, 5:00 PM and 9:00 PM</b> Philippine time. Your ticket is valid only for the draw date and time printed on it.</p>
<h2>2. Where to see the result</h2>
<ul><li>On <a href="/${game}-result-today/">${g.name} result today</a> — the page updates by itself after each draw.</li><li>Per draw time: <a href="/${game}-result-2pm/">2PM</a>, <a href="/${game}-result-5pm/">5PM</a>, <a href="/${game}-result-9pm/">9PM</a>.</li><li>On PCSO's official channels and at any lotto outlet, where results are posted.</li></ul>
<h2>3. Read the combination</h2>
<p>A result such as <b>${example}</b> lists the ${unit(game)}s in the order they were drawn. ${game === 'ez2' ? 'EZ2 numbers are written with two digits (07 is seven).' : 'Each Swertres digit is 0 to 9.'} The order matters for a straight bet and does not matter for rambolito.</p>
<h2>4. Compare with your ticket</h2>
<ul><li><b>Straight</b> — you win if your ${unit(game)}s match in exactly the same order: ${peso(g.straight)} per ₱10.</li>
<li><b>Rambolito</b> — you win if your ${unit(game)}s match in any order: ${game === 'ez2' ? `${peso(g.rambolito)} per ₱10` : `${peso(g.rambolito3)} (3-way) or ${peso(g.rambolito6)} (6-way) per ₱10`}.</li></ul>
<p>The quickest way is the <a href="/${game}-ticket-checker/">${g.name} ticket checker</a>: enter your ${unit(game)}s, pick the date and draw, and it tells you the result and the prize.</p>
<h2>5. "Winners" and "TBA"</h2>
<p>The winners figure is the number of winning bets PCSO reported for that draw. Until PCSO releases it, it shows as <b>TBA</b>. It has no effect on your prize — ${g.name} prizes are fixed per ticket.</p>
<h2>6. If you won</h2>
<p>Sign the back of your ticket, keep it flat and dry, and claim it: up to ₱10,000 at any outlet, more at a PCSO branch or the Main Office. Read <a href="/how-to-claim-${game}-prize/">how to claim a ${g.name} prize</a>.</p>
${MORE}
<h2>Common questions</h2>
${faqHtml(qa)}
</div>`;
  return page(`/${game}-result-today-guide/`, `${g.name} Result Today Guide`, `${g.name} Result Today Guide — When, Where & How to Check`,
    `How to check the ${g.name} result today: draw times (2PM, 5PM, 9PM), where results are posted, how to read straight and rambolito, what "TBA" means, and what to do if you win.`,
    body, { jsonld: [faqLd(qa)] });
}

/* ---------- 3D result today ---------- */
export function threeDPage(ctx) {
  const g = GAMES.swertres, iso = ctx.today;
  const recent = ctx.dates.swertres.filter((d) => d <= iso).slice(-7).reverse();
  const body = `<h1>3D Result Today</h1>
<p class="lede">${weekday(iso)}, ${longDate(iso)} · PCSO 3D Lotto (Swertres) · 2PM, 5PM, 9PM</p>
${latestBlock('swertres', ctx)}<div data-live>${drawCards('swertres', iso, ctx.data.swertres[iso], ctx.nowMin)}</div>
${timeline(ctx.nowMin)}
<section class="prose">
<h2>3D Lotto and Swertres are the same game</h2>
<p>PCSO's official name is <b>3D Lotto</b>; most players call it <b>Swertres</b>. It is a three-digit game drawn at 2:00 PM, 5:00 PM and 9:00 PM every day. Each result is three digits from 0 to 9, and the results above are the national PCSO 3D draws.</p>
<p>Not to be confused with <b>STL Swer3</b>, a separate three-digit game run locally under the Small Town Lottery, with its own draws and results in each province. See <a href="/stl-result-today/">STL result today</a> for how STL works.</p>
<h2>3D prizes</h2>
<p>For every ₱10 played: straight (exact order) ${peso(g.straight)}; rambolito ${peso(g.rambolito3)} when your digits include a repeat, ${peso(g.rambolito6)} when all three differ. Full table: <a href="/swertres-prize-list/">Swertres prize list</a>.</p>
</section>
<h2>3D results — last 7 days</h2>
${resultsTable('swertres', ctx.data.swertres, recent)}
<p><a class="btn" href="/swertres-result-today/">Swertres result today</a> <a class="btn alt" href="/swertres-ticket-checker/">Check a 3D ticket</a></p>`;
  return page('/3d-result-today/', '3D Result Today', `3D Result Today ${longDate(iso)} — PCSO 3D Lotto 2PM, 5PM, 9PM`,
    `PCSO 3D Lotto result today, ${longDate(iso)}: the 2PM, 5PM and 9PM three-digit winning numbers (Swertres), updated minutes after each draw, with winners and the last 7 days.`,
    body, { live: true, more: [X.drawTimesSection('swertres'), X.checkStepsSection('swertres'), X.readResultSection('swertres', X.latestDraw(ctx, 'swertres')), X.prizeSection('swertres'), X.claimSection('swertres'), X.lateSection('swertres'), X.oddsSection('swertres'), X.pastResultsSection('swertres', ctx), X.slotCompareSection('swertres', ctx), X.rgSection()].join('\n'), faq: X.gameFaq('swertres', ['same', 'time', 'posted', 'won', 'prize', 'tax', 'predict', 'double']) });
}

export function extraPages(ctx) {
  const out = [];
  for (const game of ['ez2', 'swertres']) {
    if (!ctx.dates[game].length) continue;
    SLOTS.forEach((_, i) => out.push(slotPage(game, i, ctx)));
    out.push(yesterdayPage(game, ctx), byDatePage(game, ctx), summaryPage(game, ctx), luckyPage(game, ctx), prizeListPage(game, ctx), todayGuidePage(game, ctx));
  }
  if (ctx.dates.swertres.length) out.push(threeDPage(ctx));
  return out;
}
