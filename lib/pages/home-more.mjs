// Homepage long-form content: written for the homepage only; figures come from the archive.
import { GAMES } from '../games.mjs';
import { SLOTS, longDate, weekday, addDays } from '../dates.mjs';
import { combo, dayUrl } from '../render.mjs';
import { LOTTO, LOTTO_KEYS, drawsOn } from '../lotto.mjs';
import { faqHtml } from './insights.mjs';

const num = (x) => x.toLocaleString('en-US');
const P = (x) => `₱${num(Math.round(x))}`;
const tbl = (head, rows) => `<div class="table-wrap"><table class="results"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

function glance(ctx) {
  const y = addDays(ctx.today, -1);
  const line = (game) => {
    const day = ctx.data[game][y] || [];
    const parts = SLOTS.map((s, i) => (day[i] ? `${s.short} <b>${combo(game, day[i])}</b>` : null)).filter(Boolean);
    return parts.length ? `<li><a href="${dayUrl(game, y)}">${GAMES[game].name} yesterday</a>: ${parts.join(' · ')}.</li>` : '';
  };
  const tonight = drawsOn(ctx.today);
  const big = LOTTO_KEYS.filter((k) => !LOTTO[k].digits).map((k) => { const d = ctx.lotto?.[k] || {}; const ds = Object.keys(d).filter((x) => x <= ctx.today).sort(); const last = d[ds.at(-1)]; return last && last.jp != null ? { k, jp: last.jp, w: last.w } : null; }).filter(Boolean).sort((a, b) => b.jp - a.jp)[0];
  return `<h2>Today at a glance — ${weekday(ctx.today)}, ${longDate(ctx.today)}</h2>
<ul>
<li><b>EZ2 and Swertres:</b> ${ctx.nowMin < 21 * 60 ? 'three draws today, at 2:00 PM, 5:00 PM and 9:00 PM. The cards above fill in as each result is confirmed.' : "today's three draws were at 2:00 PM, 5:00 PM and 9:00 PM. A result still waiting for confirmation shows as waiting in the cards above."}</li>
<li><b>Lotto games ${ctx.nowMin < 21 * 60 ? 'tonight' : 'drawn tonight'} at 9:00 PM:</b> ${tonight.length ? tonight.map((k) => `<a href="/${LOTTO[k].slug}-result-today/">${LOTTO[k].name}</a>`).join(', ') : 'none scheduled'}.</li>
${big ? `<li><b>Biggest jackpot on the board:</b> <a href="/${LOTTO[big.k].slug}-result-today/">${LOTTO[big.k].name}</a> at ${P(big.jp)} as of its latest draw${big.w === 0 ? ', rolling over' : ''}.</li>` : ''}
${line('ez2')}${line('swertres')}
</ul>`;
}

const QA = [
  ['What time is the EZ2 result today?', 'EZ2 is drawn three times every day — at 2:00 PM, 5:00 PM and 9:00 PM Philippine time. Each result appears on this page shortly after its draw, once it has been confirmed.'],
  ['Is the Swertres result on the same page?', 'Yes. Swertres (3D Lotto) is drawn at the same three times as EZ2, and both games are shown together above. Each game also has its own page with more detail.'],
  ['How much does a ₱10 EZ2 ticket win?', '₱4,000 if your two numbers come out in the exact order (straight), or ₱2,000 if you played rambolito and they come out in either order.'],
  ['How much does a ₱10 Swertres ticket win?', '₱4,500 for a straight win. Rambolito pays ₱1,500 when your three digits include a repeat and ₱750 when all three are different.'],
  ['What does "Waiting for the official result" mean?', 'The draw time has passed but the result has not yet been confirmed by two independent sources. The card updates by itself — you do not need to refresh.'],
  ['Why is the winner count TBA?', 'PCSO releases the number of winning bets after the draw. We leave it as TBA until it is available rather than estimate it.'],
  ['Can this page tell me the next winning numbers?', 'No. EZ2 and Swertres draws are random, and every combination has the same chance in every draw. Our statistics pages describe past results only.'],
  ['Is this the official PCSO site?', 'No. EZ2TodayResult.ph is an independent results site. Before you claim, confirm your win at a lotto outlet, where the terminal validates the ticket.'],
];

function week(ctx) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(ctx.today, -7 + i));
  const sum = (game) => {
    const xs = days.flatMap((d) => (ctx.data[game][d] || []).map((x, i) => (x ? { d, i, x } : null)).filter(Boolean));
    if (!xs.length) return '';
    const c = new Map(); for (const { x } of xs) for (const v of x.n) c.set(v, (c.get(v) || 0) + 1);
    const top = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 3).map(([v, n]) => `${game === 'ez2' ? String(v).padStart(2, '0') : v} (${n}×)`);
    const rep = xs.filter(({ x }) => new Set(x.n).size < x.n.length).length;
    const busy = xs.filter(({ x }) => x.w != null).sort((a, b) => b.x.w - a.x.w)[0];
    const g = GAMES[game];
    return `<p><b>${g.name}:</b> ${xs.length} draws in the past seven days. The ${game === 'ez2' ? 'numbers' : 'digits'} seen most were ${top.join(', ')}. ${rep ? `${rep} ${game === 'ez2' ? `draw${rep === 1 ? ' was a double' : 's were doubles'}` : `result${rep === 1 ? ' had' : 's had'} a repeated digit`}.` : `There ${game === 'ez2' ? 'were no doubles' : 'were no repeated digits'}.`}${busy ? ` The draw with the most winning bets was <a href="${dayUrl(game, busy.d)}">${combo(game, busy.x)}</a> on ${weekday(busy.d)} at ${SLOTS[busy.i].label}, with ${num(busy.x.w)} winning bets.` : ''}</p>`;
  };
  return `<h2>The past week in EZ2 and Swertres</h2>\n${sum('ez2')}\n${sum('swertres')}\n<p>Weekly figures like these change every day and describe what already happened; they do not make any number more or less likely in the next draw.</p>`;
}

export function homeMore(ctx) {
  const ez = GAMES.ez2, sw = GAMES.swertres;
  return `${glance(ctx)}
<h2>What are EZ2 and Swertres?</h2>
<p><b>EZ2</b>, officially <b>2D Lotto</b>, is the PCSO's two-number game: you pick two numbers from 1 to 31, and the draw picks two. <b>Swertres</b>, officially <b>3D Lotto</b>, is its three-digit cousin: you pick three digits from 0 to 9. Both are national games run by the Philippine Charity Sweepstakes Office, drawn in one place and the same everywhere in the country — a ticket bought in Davao is checked against the same result as one bought in Quezon City.</p>
<p>Their appeal is simplicity and frequency. There are three draws a day, every day, a ticket costs ₱10, and prizes are fixed: you know before you play exactly what a win is worth. That is why so many players check these results every afternoon and evening, and why a fast, accurate result page matters.</p>
${week(ctx)}
<h2>Straight or rambolito?</h2>
<p>Every EZ2 and Swertres ticket is one of two bet types, and choosing between them is the main decision a player makes. A <b>straight</b> bet is the classic: your numbers must come out in exactly the order you wrote them, and the prize is the full ₱4,000 (EZ2) or ₱4,500 (Swertres) per ₱10. A <b>rambolito</b> bet ignores the order, so it covers more of the possible results, and pays a smaller prize in return. Over many draws both bet types return about the same share of what is played; rambolito just spreads it across more frequent, smaller wins. Doubles in EZ2 (like 07-07) and triples in Swertres (like 5-5-5) can only be played straight.</p>
<h2>Reading the result cards</h2>
<p>Each draw has a card showing the draw time, the winning combination in the order drawn, the straight prize and the number of winning bets. Before a draw the card shows its time; after the draw it says it is waiting for the confirmed result; then the numbers appear. Tap the date above the cards to open the full page for that day, with every draw, the winner counts and how each combination compares with earlier results.</p>
<h2>How to play in four steps</h2>
<ol><li><b>Pick your numbers.</b> Two numbers from 1–31 for EZ2, or three digits from 0–9 for Swertres — or ask for a Lucky Pick.</li>
<li><b>Choose straight or rambolito.</b> Straight wins only in the exact order; rambolito wins in any order for a smaller prize.</li>
<li><b>Choose the draw and amount.</b> 2PM, 5PM or 9PM; the minimum is ₱10 per combination.</li>
<li><b>Check the printed ticket</b> before leaving the outlet, and keep it safe until the result is out.</li></ol>
<h3>Prizes per ₱10 played</h3>
${tbl(['Game', 'Straight (exact order)', 'Rambolito (any order)', 'Odds of a straight win'], [['EZ2 (2D)', P(ez.straight), P(ez.rambolito), '1 in 961'], ['Swertres (3D)', P(sw.straight), `${P(sw.rambolito3)} (3-way) · ${P(sw.rambolito6)} (6-way)`, '1 in 1,000']])}
<p>Prizes grow with your bet — a ₱20 straight EZ2 win pays ${P(ez.straight * 2)} — and every winning ticket receives the full amount, however many other people won.</p>
<h2>Where to claim a prize</h2>
${tbl(['Prize', 'Where'], [['Up to ₱10,000', 'Any PCSO lotto outlet — paid on the spot'], ['Above ₱10,000', 'A PCSO branch office or the PCSO Main Office; taxed 20%'], ['Lotto jackpots', 'PCSO Main Office']])}
<p>Sign the back of your ticket before you claim. A ₱10 straight win on either game is below the ₱10,000 line, so it is paid at the outlet in full. More in our <a href="/prizes-and-claiming/">prizes and claiming guide</a>.</p>
<h2>How we publish each result</h2>
<p>Speed matters on result day, but accuracy matters more. Every result on this page has been seen in at least two independent sources showing the same numbers in the same order; if they disagree, nothing is published until they match. Winner counts follow later in the evening, and the jackpot figure for a lotto game is shown only when both sources agree on it. Past results are never silently changed. The page refreshes its own result cards around draw times, so you can leave it open and watch the 2PM, 5PM and 9PM results arrive.</p>
<h2>Everything else on the site</h2>
<ul>
<li><a href="/ez2-result-yesterday/">EZ2 result yesterday</a> and <a href="/swertres-result-yesterday/">Swertres result yesterday</a> — the previous day's three draws.</li>
<li><a href="/ez2-results-by-date/">Results by date</a> — every day of the year on its own page.</li>
<li><a href="/ez2-ticket-checker/">Ticket checker</a> — enter your numbers and draw, and see if you won.</li>
<li><a href="/ez2-hot-numbers/">Hot and cold numbers</a> and <a href="/ez2-result-summary/">yearly summary</a> — the statistics, with honest notes on what they cannot tell you.</li>
<li><a href="/lotto-result-today/">PCSO lotto results</a> — 6/58, 6/55, 6/49, 6/45, 6/42, 6D and 4D.</li>
<li><a href="/draw-schedule/">Draw schedule</a> and <a href="/how-to-watch-pcso-draw-live/">how to watch the draw live</a>.</li>
<li><a href="/blog/">Guides</a> — how to check, play, claim and understand the odds.</li>
</ul>
<h2>Reminders before you play</h2>
<ul><li>You must be at least 18 years old to buy a ticket or claim a prize.</li>
<li>Decide how much you will spend before you play, and stop when it is gone. The average EZ2 or Swertres bet returns less than half of what it costs.</li>
<li>Always compare your ticket with the result for its exact date and draw time.</li>
<li>Results here are for information. The outlet terminal and PCSO are the final word on whether a ticket won.</li></ul>
<h2>EZ2 result today: common questions</h2>
${faqHtml(QA)}`;
}

export const HOME_QA = QA;
