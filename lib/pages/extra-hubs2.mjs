// Second layer of page-specific sections for EZ2 / Swertres hubs — mostly archive-driven.
import { GAMES } from '../games.mjs';
import { SLOTS, longDate, shortDate, addDays, monthName } from '../dates.mjs';
import { combo, dayUrl } from '../render.mjs';

const num = (x) => x.toLocaleString('en-US');
const P = (x) => `₱${num(x)}`;
const fmt = (game, v) => (game === 'ez2' ? String(v).padStart(2, '0') : String(v));
const U = (game) => (game === 'ez2' ? 'number' : 'digit');
const draws = (ctx, game) => ctx.dates[game].filter((d) => d <= ctx.today).flatMap((iso) => (ctx.data[game][iso] || []).map((d, i) => (d ? { iso, i, d } : null)).filter(Boolean));
const tbl = (head, rows) => `<div class="table-wrap"><table class="results"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const link = (game, x) => `<a href="${dayUrl(game, x.iso)}">${shortDate(x.iso)} ${SLOTS[x.i].short}</a>`;

function yesterday(game, ctx) {
  const y = addDays(ctx.today, -1), b = addDays(ctx.today, -2);
  const A = (ctx.data[game][y] || []).filter(Boolean), B = (ctx.data[game][b] || []).filter(Boolean);
  const shared = [...new Set(A.flatMap((d) => d.n))].filter((v) => B.some((d) => d.n.includes(v))).map((v) => fmt(game, v));
  const wa = A.reduce((s, d) => s + (d.w || 0), 0), wb = B.reduce((s, d) => s + (d.w || 0), 0);
  return `<h2>Yesterday compared with the day before</h2>
${A.length && B.length ? `<p>${shared.length ? `${shared.length === 1 ? 'One' : shared.length} ${U(game)}${shared.length === 1 ? '' : 's'} from ${longDate(b)} came out again yesterday: ${shared.join(', ')}.` : `None of the ${U(game)}s drawn on ${longDate(b)} came out again yesterday.`} Across the three draws, PCSO reported ${num(wa)} winning bets yesterday against ${num(wb)} the day before. A ${U(game)} repeating from one day to the next is ordinary — with ${game === 'ez2' ? 'six numbers drawn from 31 over three draws' : 'nine digits drawn from ten over three draws'}, it happens on most days.</p>` : '<p>A full comparison will appear once both days have results.</p>'}
<h2>Checking a ticket for several draws</h2>
<p>If you bought a ticket that covers more than one draw, it was not only for yesterday. Note the first draw printed on the ticket and the number of draws, then check each draw in order. A ticket that started two days ago at 9:00 PM and covers three draws, for example, includes that 9:00 PM draw and yesterday's 2:00 PM and 5:00 PM draws. Each draw is a separate chance: one ticket can win more than once.</p>
<h2>Yesterday's result in other formats</h2>
<p>Results are written in different ways in different places — ${game === 'ez2' ? '05-27, 5-27 or 5 27' : '0-4-7, 047 or 0 4 7'} all describe the same result. What matters is the order (for straight bets) and that ${game === 'ez2' ? 'both numbers are present' : 'every digit is present the right number of times'} (for rambolito).</p>`;
}

function summary(game, ctx) {
  const all = draws(ctx, game);
  const big = all.filter((x) => x.d.w != null).sort((a, b) => b.d.w - a.d.w).slice(0, 5);
  const small = all.filter((x) => x.d.w != null).sort((a, b) => a.d.w - b.d.w).slice(0, 3);
  const c = new Map(); for (const x of all) { const k = x.d.n.join('-'); c.set(k, [...(c.get(k) || []), x]); }
  const rep = [...c.values()].filter((v) => v.length > 1).sort((a, b) => b.length - a.length).slice(0, 5);
  return `<h2>The year's busiest draws</h2>
<p>These draws produced the most winning bets — usually because the result matched combinations that many people play:</p>
${tbl(['Draw', 'Result', 'Winning bets'], big.map((x) => [link(game, x), combo(game, x.d), num(x.d.w)]))}
${small.length ? `<p>At the other end, the quietest draws had ${small.map((x) => `${num(x.d.w)} (${combo(game, x.d)}, ${shortDate(x.iso)})`).join(', ')} winning bets.</p>` : ''}
<h2>Combinations that came out more than once</h2>
${rep.length ? `<p>With ${game === 'ez2' ? '961' : '1,000'} possible results and ${num(all.length)} draws, many exact combinations are bound to repeat. The most repeated this year:</p><ul>${rep.map((v) => `<li><b>${combo(game, v[0].d)}</b> — ${v.length} times: ${v.map((x) => link(game, x)).join(', ')}</li>`).join('')}</ul>` : '<p>No exact combination has repeated yet this year.</p>'}`;
}

function hot(game, ctx) {
  const g = GAMES[game], all = draws(ctx, game), cut = addDays(ctx.today, -90);
  const rows = SLOTS.map((s, i) => {
    const xs = all.filter((x) => x.i === i && x.iso > cut);
    const c = new Map(); for (const x of xs) for (const v of x.d.n) c.set(v, (c.get(v) || 0) + 1);
    const srt = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    return [s.label, xs.length, srt.slice(0, 3).map(([v, n]) => `${fmt(game, v)} (${n})`).join(', ')];
  });
  const pc = new Map();
  for (const x of all) { const u = [...new Set(x.d.n)].sort((a, b) => a - b); for (let a = 0; a < u.length; a++) for (let b = a + 1; b < u.length; b++) { const k = `${fmt(game, u[a])} & ${fmt(game, u[b])}`; pc.set(k, (pc.get(k) || 0) + 1); } }
  const pairs = [...pc].sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<h2>Hot ${U(game)}s by draw time (last 90 days)</h2>
${tbl(['Draw', 'Draws', 'Most drawn'], rows)}
<p>Each draw time has its own short list, and the lists rarely agree. All three draws use the same game and the same odds; the differences are what you would expect from three separate random samples of about 90 draws each.</p>
<h2>${game === 'ez2' ? 'Numbers' : 'Digits'} drawn together most often</h2>
<ul>${pairs.map(([k, n]) => `<li><b>${k}</b> — together in ${n} draws</li>`).join('')}</ul>
<p>${game === 'ez2' ? 'With 465 possible pairs of different numbers and fewer than a thousand draws, a handful of pairs will always show three or four appearances while most show one or none.' : 'There are only 45 possible pairs of different digits, so every pair appears many times; the gap between the top and the bottom of the list is the useful part, and it stays modest.'}</p>`;
}

function lucky(game, ctx) {
  const all = draws(ctx, game);
  if (game === 'ez2') {
    const c = Array(32).fill(0); for (const x of all) for (const v of x.d.n) c[v]++;
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const lo = months.reduce((s, v) => s + c[v], 0), hi = Array.from({ length: 19 }, (_, i) => i + 13).reduce((s, v) => s + c[v], 0);
    return `<h2>Birthday numbers, checked</h2>
<p>Because every EZ2 number from 1 to 31 is also a day of the month, birthdays fit EZ2 perfectly. Numbers 1–12 can also be a month. This year, numbers 1–12 made up <b>${((lo / (lo + hi)) * 100).toFixed(1)}%</b> of all numbers drawn — against an expected 12 out of 31, or 38.7%. The draw does not favour or avoid calendar numbers.</p>
${tbl(['Month number', 'Times drawn this year'], months.map((m) => [`${fmt('ez2', m)} (${monthName(`2026-${String(m).padStart(2, '0')}-01`).split(' ')[0]})`, c[m]]))}
<h2>Sharing does not matter in EZ2</h2>
<p>In the big lotto games, popular numbers mean a shared jackpot. EZ2 prizes are fixed per ticket, so playing a popular birthday combination costs you nothing: if it comes out, every winner gets the full ${P(GAMES.ez2.straight)} per ₱10.</p>`;
  }
  const pos = [0, 1, 2].map((p) => { const c = Array(10).fill(0); for (const x of all) c[x.d.n[p]]++; return c; });
  return `<h2>Lucky digits by position</h2>
<p>Swertres players often care about where a digit lands. Here is how often each digit came out in each position this year — expected about ${Math.round(all.length / 10)} each:</p>
${tbl(['Digit', 'First', 'Second', 'Third'], Array.from({ length: 10 }, (_, d) => [d, pos[0][d], pos[1][d], pos[2][d]]))}
<h2>Sharing does not matter in Swertres</h2>
<p>Swertres prizes are fixed per ticket, so a popular lucky number costs you nothing if it wins: everyone holding it receives the full prize for their bet.</p>`;
}

function prizeList(game) {
  const g = GAMES[game];
  const ex = game === 'ez2'
    ? [['₱10 straight on 12-25', 'Result 12-25', P(4000)], ['₱10 straight on 12-25', 'Result 25-12', '₱0'], ['₱10 rambolito on 12-25', 'Result 25-12', P(2000)], ['₱20 straight on 07-07', 'Result 07-07', P(8000)], ['₱30 rambolito on 03-18', 'Result 18-03', P(6000)]]
    : [['₱10 straight on 4-5-6', 'Result 4-5-6', P(4500)], ['₱10 rambolito on 4-5-6', 'Result 6-5-4', P(750)], ['₱10 rambolito on 1-1-8', 'Result 8-1-1', P(1500)], ['₱20 straight on 0-0-7', 'Result 0-0-7', P(9000)], ['₱20 rambolito on 1-1-8', 'Result 1-8-8', '₱0']];
  return `<h2>Prize examples</h2>
${tbl(['Ticket', 'Draw result', 'Prize'], ex)}
<h2>Comparing with the lotto games</h2>
<p>The smallest fixed prize in Lotto 6/42 — matching three numbers — is ₱20 for a ₱25 play. ${g.name} pays far more for a win, ${P(g.straight)} straight per ₱10, because winning it is far more common than matching six numbers and its prizes are fixed rather than built up as a jackpot. The two kinds of game simply answer different questions: a small chance of a life-changing amount, or a better chance of a modest one.</p>`;
}

function todayGuide(game, ctx) {
  const dd = ctx.today.slice(8);
  const xs = draws(ctx, game).filter((x) => x.iso.slice(8) === dd && x.iso < ctx.today);
  const ms = [...new Set(xs.map((x) => x.iso))].slice(-6);
  return `<h2>Results on the ${Number(dd)}${['th', 'st', 'nd', 'rd'][Number(dd) % 10 > 3 || [11, 12, 13].includes(Number(dd)) ? 0 : Number(dd) % 10]} of each month</h2>
${ms.length ? tbl(['Date', '2PM', '5PM', '9PM'], ms.map((iso) => [`<a href="${dayUrl(game, iso)}">${shortDate(iso)}</a>`, ...SLOTS.map((_, i) => (ctx.data[game][iso]?.[i] ? combo(game, ctx.data[game][iso][i]) : '—'))])) + '<p>The same date in earlier months is a nice piece of trivia, nothing more — every draw is independent.</p>' : '<p>No earlier results fall on this day of the month yet.</p>'}
<h2>Before you buy for today</h2>
<ul><li>Decide on your ${U(game)}s and bet type before you reach the counter.</li>
<li>Choose which draw — or how many draws — the ticket is for.</li>
<li>Check the printed ticket before you leave: draw date, time, ${U(game)}s, bet type and amount.</li>
<li>Keep the ticket somewhere safe until the result is out.</li></ul>`;
}

function history(game, ctx) {
  const g = GAMES[game], all = draws(ctx, game);
  let best = { v: null, gap: 0, from: null, to: null };
  for (let v = g.min; v <= g.max; v++) { let last = -1; all.forEach((x, k) => { if (x.d.n.includes(v)) { if (last >= 0 && k - last - 1 > best.gap) best = { v, gap: k - last - 1, from: all[last], to: x }; last = k; } }); }
  const dbl = all.filter((x) => new Set(x.d.n).size < x.d.n.length);
  let run = 0, bestRun = 0; for (const x of all) { run = new Set(x.d.n).size < x.d.n.length ? 0 : run + 1; bestRun = Math.max(bestRun, run); }
  return `<h2>Records in this year's archive</h2>
<ul>${best.v != null ? `<li><b>Longest absence:</b> ${fmt(game, best.v)} went ${best.gap} draws without appearing, between ${link(game, best.from)} and ${link(game, best.to)}.</li>` : ''}
<li><b>${game === 'ez2' ? 'Doubles' : 'Results with a repeated digit'}:</b> ${dbl.length} of ${num(all.length)} draws.</li>
<li><b>Longest run without ${game === 'ez2' ? 'a double' : 'a repeated digit'}:</b> ${bestRun} draws in a row.</li></ul>
<p>Records like these are what make an archive interesting to browse, and they are also a good reminder of how long random streaks can be. Every one of them happened in a fair draw.</p>`;
}

function checker(game) {
  const g = GAMES[game];
  const ex = game === 'ez2'
    ? [['14-22', '14-22', 'Straight win: ₱4,000 per ₱10'], ['14-22', '22-14', 'Rambolito win only: ₱2,000 per ₱10'], ['14-22', '14-23', 'No win — both numbers are needed'], ['09-09', '09-09', 'Straight win (doubles have no rambolito)']]
    : [['3-5-8', '3-5-8', 'Straight win: ₱4,500 per ₱10'], ['3-5-8', '8-3-5', 'Rambolito 6-way: ₱750 per ₱10'], ['3-3-8', '8-3-3', 'Rambolito 3-way: ₱1,500 per ₱10'], ['3-5-8', '3-5-9', 'No win — Swertres has no partial prize']];
  return `<h2>What the checker would tell you</h2>
${tbl(['Your ticket', 'Draw result', 'Outcome'], ex)}
<p>The checker reports both the straight and the rambolito result because it cannot see which bet type you played — read the line that matches the bet type printed on your ticket.</p>`;
}

function byDate(game, ctx) {
  const all = draws(ctx, game);
  const tot = new Map(); for (const x of all) if (x.d.w != null) tot.set(x.iso, (tot.get(x.iso) || 0) + x.d.w);
  const top = [...tot].sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<h2>The dates with the most winners</h2>
${tbl(['Date', 'Winning bets (all three draws)'], top.map(([iso, w]) => [`<a href="${dayUrl(game, iso)}">${longDate(iso)}</a>`, num(w)]))}
<p>Totals depend on how many bets were placed that day and on whether a popular combination came out. A date at the top of this list was not "easier" — it simply had more people holding the right ${U(game)}s.</p>`;
}

function threeD(ctx) {
  const all = draws(ctx, 'swertres');
  const sums = new Map(); for (const x of all) { const s = x.d.n.reduce((a, b) => a + b, 0); sums.set(s, (sums.get(s) || 0) + 1); }
  const common = [...sums].sort((a, b) => b[1] - a[1]).slice(0, 3);
  return `<h2>3D digit sums</h2>
<p>Adding the three digits gives a total from 0 to 27. Middle totals are far more common because more combinations produce them: 75 of the 1,000 possible results add up to 13, and 75 to 14, while only one adds up to 0 (0-0-0) and one to 27 (9-9-9). This year the most frequent totals were ${common.map(([s, n]) => `${s} (${n} draws)`).join(', ')}.</p>
<p>Some players choose a total first and then digits that add up to it. That changes which combinations you play, not your chance with any one of them: each still has 1 chance in 1,000 per draw.</p>`;
}

export function hubMore(path, ctx) {
  const m = path.match(/^\/(ez2|swertres)-(result-yesterday|result-summary|hot-numbers|lucky-numbers-today|prize-list|result-today-guide|result-history|ticket-checker|results-by-date)\/$/);
  if (m) {
    const [, g, k] = m;
    return { 'result-yesterday': yesterday, 'result-summary': summary, 'hot-numbers': hot, 'lucky-numbers-today': lucky, 'prize-list': prizeList, 'result-today-guide': todayGuide, 'result-history': history, 'ticket-checker': checker, 'results-by-date': byDate }[k](g, ctx);
  }
  if (path === '/3d-result-today/') return threeD(ctx);
  return '';
}
