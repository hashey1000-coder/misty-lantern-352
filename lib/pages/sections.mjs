// Reusable long-form sections for hub pages and guides. Every figure is either a PCSO-published
// fact (lib/games.mjs, lib/lotto-facts.mjs) or computed from our own archive — nothing estimated.
import { GAMES } from '../games.mjs';
import { SLOTS, longDate, shortDate, weekday } from '../dates.mjs';
import { combo, dayUrl } from '../render.mjs';
import { LOTTO, LOTTO_KEYS } from '../lotto.mjs';
import { NEW_MINIMUMS_FROM, FACTS } from '../lotto-facts.mjs';

export const num = (x) => x.toLocaleString('en-US');
export const P = (x) => `₱${num(x)}`;
const pct = (x, d = 1) => `${(x * 100).toFixed(d)}%`;
const unit = (game) => (game === 'ez2' ? 'number' : 'digit');

/** Latest published draw of a game (optionally of one slot): { iso, i, d } | null. */
export function latestDraw(ctx, game, slot = null) {
  for (let k = ctx.dates[game].length - 1; k >= 0; k--) {
    const iso = ctx.dates[game][k]; if (iso > ctx.today) continue;
    const day = ctx.data[game][iso] || [];
    for (let i = 2; i >= 0; i--) if ((slot == null || slot === i) && day[i]) return { iso, i, d: day[i] };
  }
  return null;
}
const allDraws = (ctx, game) => ctx.dates[game].filter((d) => d <= ctx.today).flatMap((iso) => (ctx.data[game][iso] || []).map((d, i) => (d ? { iso, i, d } : null)).filter(Boolean));

/* ---------------- EZ2 / Swertres ---------------- */

export function drawTimesSection(game, { slot = null } = {}) {
  const g = GAMES[game];
  return `<h2 class="sx">When the ${g.name} draws happen</h2>
<p>${g.name} (${g.alt}) is drawn three times a day, every day of the week: at <b>2:00 PM</b>, <b>5:00 PM</b> and <b>9:00 PM</b> Philippine time. ${slot != null ? `The ${SLOTS[slot].short} draw is the ${['first', 'second', 'last'][slot]} of the day${slot === 2 ? ', held together with the evening lotto draws' : ''}.` : 'The 9:00 PM draw is held together with the evening lotto games.'} Each draw is a separate game: a ticket bought for the 2:00 PM draw has nothing to do with the 5:00 PM or 9:00 PM results, unless you marked consecutive draws on the play slip.</p>
<p>Draws are broadcast live on IBC13 and D8TV and streamed on pcso.gov.ph and PCSO's official Facebook and YouTube channels. Draws can be suspended by PCSO — in 2026 there were none from April 2 to 4, during Holy Week — so a missing result on such a day is not an error.</p>`;
}

export function checkStepsSection(game, { slot = null } = {}) {
  const g = GAMES[game];
  const here = slot != null ? `/${game}-result-${SLOTS[slot].short.toLowerCase()}/` : `/${game}-result-today/`;
  return `<h2 class="sx">How to check the ${g.name} result${slot != null ? ` ${SLOTS[slot].short}` : ''} today</h2>
<ol><li><b>Look at your ticket first.</b> Note the draw date, the draw time${slot != null ? ` (it should read ${SLOTS[slot].label})` : ''}, your ${unit(game)}s and whether the bet is straight or rambolito.</li>
<li><b>Open the right result.</b> <a href="${here}">This page</a> updates by itself a few minutes after the draw; for other days use <a href="/${game}-result-yesterday/">yesterday</a> or <a href="/${game}-results-by-date/">results by date</a>.</li>
<li><b>Compare in order.</b> A straight bet needs the exact order; rambolito accepts any order.</li>
<li><b>Work out the prize.</b> Multiply the prize per ₱10 by your bet ÷ 10, or let the <a href="/${game}-ticket-checker/">ticket checker</a> do it.</li>
<li><b>Confirm at the outlet.</b> The terminal validates the ticket; if it won, the teller pays prizes up to ₱10,000 on the spot.</li></ol>
<p>A result is shown here only when two independent sources have published the same ${unit(game)}s. Until then the card says it is waiting, so you will never see a guessed or provisional number.</p>`;
}

/** Worked example using a real draw. */
export function readResultSection(game, ld) {
  const g = GAMES[game];
  if (!ld) return '';
  const c = combo(game, ld.d), n = ld.d.n, when = `${SLOTS[ld.i].label} on ${longDate(ld.iso)}`;
  if (game === 'ez2') {
    const dbl = n[0] === n[1];
    const rev = `${String(n[1]).padStart(2, '0')}-${String(n[0]).padStart(2, '0')}`;
    return `<h2 class="sx">How to read an EZ2 result: a real example</h2>
<p>Take the <a href="${dayUrl(game, ld.iso)}">${when}</a> result, <b>${c}</b>. The first number drawn was ${n[0]}, the second ${n[1]}.</p>
<ul><li>A <b>straight</b> ticket of ${c} won ${P(g.straight)} for every ₱10 played.</li>
${dbl ? `<li>Because both numbers were the same, this result has only one order, so no rambolito ticket could match it — doubles are straight-only.</li>` : `<li>A <b>rambolito</b> ticket of ${c} or ${rev} won ${P(g.rambolito)} per ₱10. A straight ticket of ${rev} won nothing: right numbers, wrong order.</li>`}
<li>A ticket with only one of the two numbers wins nothing — EZ2 has no partial-match prize.</li></ul>`;
  }
  const kinds = new Set(n).size;
  const ex = kinds === 3 ? `${n[2]}-${n[0]}-${n[1]}` : kinds === 2 ? [...n].reverse().join('-') : null;
  return `<h2 class="sx">How to read a Swertres result: a real example</h2>
<p>Take the <a href="${dayUrl(game, ld.iso)}">${when}</a> result, <b>${c}</b>.</p>
<ul><li>A <b>straight</b> ticket of ${c} won ${P(g.straight)} per ₱10.</li>
${kinds === 3 ? `<li>All three digits differ, so a <b>rambolito</b> ticket with these digits in any of their 6 orders (for example ${ex}) won the 6-way prize: ${P(g.rambolito6)} per ₱10.</li>` : kinds === 2 ? `<li>One digit repeats, so there are 3 orders. A <b>rambolito</b> ticket in any of them (for example ${ex}) won the 3-way prize: ${P(g.rambolito3)} per ₱10.</li>` : '<li>All three digits are the same: a triple has one order only, so only straight tickets could win.</li>'}
<li>Two matching digits out of three win nothing — every Swertres prize needs all three.</li></ul>`;
}

export function prizeSection(game) {
  const g = GAMES[game];
  const bets = [10, 20, 50, 100];
  const cols = game === 'ez2' ? [['Straight', g.straight], ['Rambolito', g.rambolito]] : [['Straight', g.straight], ['Rambolito 3-way', g.rambolito3], ['Rambolito 6-way', g.rambolito6]];
  return `<h2 class="sx">${g.name} prizes</h2>
<p>${g.name} prizes are fixed amounts per ₱10 played. They are not shared: if a thousand tickets win the same draw, each one is paid in full.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Bet</th>${cols.map(([c]) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${bets.map((b) => `<tr><th scope="row">₱${b}</th>${cols.map(([, p]) => { const x = (p * b) / 10; return `<td>${P(x)}${x > 10000 ? ` <small>(${P(x * 0.8)} after 20% tax)</small>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
<p>The ₱10 play amount already includes the 20% documentary stamp tax, so there is nothing extra to pay at the counter.${game === 'ez2' ? ' You can also play the same combination for up to six consecutive draws on one ticket (Advance Draws); each draw costs the same and each is checked separately.' : ''}</p>
<p>Prizes above ₱10,000 are taxed 20% under the TRAIN Law. Every bet size is on the <a href="/${game}-prize-list/">${g.name} prize list</a>.</p>`;
}

export function claimSection(game) {
  const g = GAMES[game];
  return `<h2 class="sx">How to claim a ${g.name} prize</h2>
<ol><li>Sign the back of the winning ticket, as PCSO advises, and keep it flat and dry.</li>
<li>Prizes up to <b>₱10,000</b> — which covers a ₱10 or ₱20 straight win — are paid at any authorised lotto outlet.</li>
<li>Larger prizes are paid at a PCSO branch office or the PCSO Main Office; jackpots and the largest prizes at the Main Office, 2nd floor. PCSO's own pages state different upper limits for branches, so call the branch first for a big prize.</li>
<li>You must be at least 18 to claim.</li></ol>
<p>Step by step, with tax examples: <a href="/how-to-claim-${game}-prize/">how to claim a ${g.name} prize</a>.</p>`;
}

export function lateSection(game) {
  const g = GAMES[game];
  return `<h2 class="sx">Why a ${g.name} result can appear late</h2>
<p>We publish a result only after two independent result sources show exactly the same ${unit(game)}s. Most days that happens within minutes of the draw. It can take longer when one source is slow to update, when the sources disagree (we then hold the result rather than guess), or when the draw itself starts late. The page refreshes on its own while a draw is pending, so there is no need to reload.</p>
<p>The number of winners is released separately and can arrive later than the ${unit(game)}s; until then it shows as <b>TBA</b>. It never affects your prize.</p>`;
}

/** What past results can and cannot tell you — observed vs expected, from the archive. */
export function pastResultsSection(game, ctx, { slot = null } = {}) {
  const g = GAMES[game];
  const draws = allDraws(ctx, game).filter((x) => slot == null || x.i === slot);
  if (draws.length < 30) return '';
  const vals = g.max - g.min + 1;
  const c = new Map(); for (let v = g.min; v <= g.max; v++) c.set(v, 0);
  for (const x of draws) for (const v of x.d.n) c.set(v, c.get(v) + 1);
  const counts = [...c.values()];
  const expected = (draws.length * g.size) / vals;
  const lo = Math.min(...counts), hi = Math.max(...counts);
  const rep = draws.filter((x) => new Set(x.d.n).size < x.d.n.length).length;
  const pRep = game === 'ez2' ? 31 / 961 : 1 - 720 / 1000;
  return `<h2 class="sx">What past ${g.name} results can and cannot tell you</h2>
<p>Across <b>${num(draws.length)}</b> ${slot != null ? `${SLOTS[slot].short} ` : ''}draws in our ${draws[0].iso.slice(0, 4)} archive, each ${unit(game)} would be expected to appear about <b>${expected.toFixed(0)}</b> times if every ${unit(game)} came up equally often. The real counts range from <b>${lo}</b> to <b>${hi}</b>. A spread like that is exactly what a fair random draw produces: some ${unit(game)}s run ahead for a while, others fall behind, and over time they keep crossing over.</p>
<p>The same holds for patterns. The chance of a ${game === 'ez2' ? 'double (both numbers the same)' : 'result with a repeated digit'} is ${pct(pRep)} per draw; in the archive it happened ${rep} times, or ${pct(rep / draws.length)}. Matching the theory this closely is a sign the draws behave randomly — and random means the next result cannot be read from the last ones.</p>
<p>So past results are good for one thing: checking tickets. They are no help in picking ${unit(game)}s. The <a href="/${game}-hot-numbers/">hot and cold ${unit(game)}s</a> page shows the full counts with the same warning.</p>`;
}

export function oddsSection(game) {
  const g = GAMES[game];
  const rows = game === 'ez2'
    ? [['Straight', 961, g.straight], ['Rambolito (two different numbers)', 480.5, g.rambolito]]
    : [['Straight', 1000, g.straight], ['Rambolito 3-way (one repeated digit)', 1000 / 3, g.rambolito3], ['Rambolito 6-way (all different)', 1000 / 6, g.rambolito6]];
  return `<h2 class="sx">${g.name} odds and average return</h2>
<p>${game === 'ez2' ? 'Two numbers from 1 to 31 give 31 × 31 = <b>961</b> possible results.' : 'Three digits from 0 to 9 give 10 × 10 × 10 = <b>1,000</b> possible results.'} Every result is equally likely in every draw, so the odds depend only on how many results your bet covers.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Bet</th><th>Chance per draw</th><th>Prize per ₱10</th><th>Average return per ₱10</th></tr></thead><tbody>${rows.map(([b, o, p]) => `<tr><td>${b}</td><td>1 in ${o % 1 ? o.toFixed(1) : num(o)}</td><td>${P(p)}</td><td>₱${(p / o).toFixed(2)}</td></tr>`).join('')}</tbody></table></div>
<p>"Average return" is what a ₱10 bet gives back on average over a very large number of draws. It is the same for every bet type, at about ₱${(g.straight / (game === 'ez2' ? 961 : 1000)).toFixed(2)}: the game keeps the rest, part of which funds PCSO's charity programs. Choosing rambolito changes how often you win and how much, not the long-run cost of playing.</p>`;
}

export const rgSection = () => `<h2 class="sx">Play responsibly</h2>
<p>PCSO games are for adults aged 18 and over. Decide how much you will spend before you play, never borrow to play, and do not chase losses with bigger bets — the odds of the next draw are the same whatever happened in the last. PCSO publishes a Responsible Gaming page for players who want help.</p>`;

/** FAQ library for EZ2/Swertres; pages pick keys. */
export function gameFaq(game, keys, { slot = null } = {}) {
  const g = GAMES[game];
  const s = slot != null ? SLOTS[slot] : null;
  const L = {
    time: [`What time ${s ? `is the ${g.name} ${s.short} draw` : `are the ${g.name} draws`}?`, s ? `${s.label} Philippine time, every day.` : '2:00 PM, 5:00 PM and 9:00 PM Philippine time, every day.'],
    posted: [`How soon is the ${g.name} result posted here?`, 'Usually within minutes of the draw, as soon as two independent sources show the same result.'],
    won: ['How do I know if my ticket won?', `Compare your ${unit(game)}s with the result for the exact draw date and time on your ticket — in order for straight, any order for rambolito — or use the ticket checker.`],
    prize: [`How much is the ${g.name} prize?`, game === 'ez2' ? `${P(g.straight)} straight and ${P(g.rambolito)} rambolito for every ₱10 played.` : `${P(g.straight)} straight, ${P(g.rambolito3)} rambolito 3-way and ${P(g.rambolito6)} rambolito 6-way for every ₱10 played.`],
    tax: ['Is the prize taxed?', 'Only prizes above ₱10,000, at 20%. A ₱10 straight win is not taxed.'],
    predict: ['Can past results predict the next draw?', 'No. Each draw is random and independent; no number is ever "due".'],
    history: [`How far back can I check ${g.name} results?`, `Every draw in our archive, from the start of the year — see the ${g.name} history and results by date.`],
    tba: ['What does TBA mean?', 'The winner count has not been released yet. It is filled in later and has no effect on prizes.'],
    official: ['Is this the official PCSO website?', 'No. This is an independent results site. Confirm a win at a lotto outlet or with PCSO before acting on it.'],
    same: ['Is 3D the same as Swertres?', 'Yes. 3D Lotto is the official name; Swertres is the popular one. STL Swer3 is a different, local game.'],
    double: [game === 'ez2' ? 'Can I play a double with rambolito?' : 'Can I play a triple with rambolito?', 'No. It has only one order, so it can only be played straight.'],
  };
  return keys.map((k) => L[k]).filter(Boolean);
}

/* ---------------- PCSO lotto (6/xx, 4D, 6D) ---------------- */

const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };

/** Odds of matching exactly k of 6 for a 6/N game (one play). */
export function lottoOddsTable(key) {
  const g = LOTTO[key], f = FACTS[key];
  if (g.digits) {
    const rows = key === '4d'
      ? [['All 4 digits', 10000], ['Last 3 digits (any first digit)', 1000], ['Last 2 digits (any first two)', 100]]
      : [['All 6 digits', 1000000], ['First 5 or last 5', 50000], ['First 4 or last 4', 5000], ['First 3 or last 3', 500], ['First 2 or last 2', 50]];
    return `<h2 class="sx">${g.name} odds</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Match (exact order)</th><th>About 1 in</th></tr></thead><tbody>${rows.map(([m, o]) => `<tr><td>${m}</td><td>${num(o)}</td></tr>`).join('')}</tbody></table></div>
<p>${key === '4d' ? 'Each figure counts every ticket whose last digits match, including those that match more.' : 'Matching the first or the last run are two separate chances, which is why each tier is twice as likely as matching one run alone.'} The chances are the same for every combination, including 0000-style repeats and Lucky Picks.</p>`;
  }
  const N = g.max, total = C(N, 6);
  const rows = [6, 5, 4, 3].map((k) => [k, total / (C(6, k) * C(N - 6, 6 - k))]);
  const prize = { 6: 'Jackpot', 5: `Share of ${P(f.cat2)} pool`, 4: `Share of ${P(f.cat3)} pool`, 3: P(f.cat4) };
  return `<h2 class="sx">${g.name} odds for every prize</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Numbers matched</th><th>Prize</th><th>Odds (one play)</th></tr></thead><tbody>${rows.map(([k, o]) => `<tr><td>${k} of 6</td><td>${prize[k]}</td><td>1 in ${num(Math.round(o))}</td></tr>`).join('')}</tbody></table></div>
<p>These are exact: there are ${num(total)} ways to choose 6 numbers from 1–${N}, and the odds count how many of them match the draw in each way. Matching 3 numbers happens roughly once in every ${num(Math.round(rows[3][1]))} plays, so most winning ${g.short} tickets are ${P(f.cat4)} winners.</p>`;
}

/** Jackpot story from the archive: wins, rollovers, growth. */
export function jackpotStory(key, ctx) {
  const g = LOTTO[key], data = ctx.lotto[key] || {};
  const ds = Object.keys(data).filter((d) => d <= ctx.today).sort();
  if (g.digits || ds.length < 5) return '';
  const wins = ds.filter((d) => data[d].w > 0);
  let run = 0, maxRun = 0, runEnd = null; for (const d of ds) { if (data[d].w === 0) { run++; if (run > maxRun) { maxRun = run; runEnd = d; } } else if (data[d].w > 0) run = 0; }
  const jps = ds.map((d) => data[d].jp).filter((x) => x != null);
  const minJ = Math.min(...jps), maxJ = Math.max(...jps);
  const maxD = ds.find((d) => data[d].jp === maxJ);
  const steps = []; for (let k = 1; k < ds.length; k++) { const a = data[ds[k - 1]], b = data[ds[k]]; if (a.w === 0 && a.jp != null && b.jp != null && b.jp > a.jp) steps.push(b.jp - a.jp); }
  const avgStep = steps.length ? Math.round(steps.reduce((x, y) => x + y, 0) / steps.length) : null;
  return `<h2 class="sx">${g.name} jackpots in ${ds[0].slice(0, 4)}</h2>
<ul class="facts"><li><b>${ds.length}</b> draws in our archive; the jackpot was won in <b>${wins.length}</b> of them${wins.length ? ` (most recently ${longDate(wins[wins.length - 1])})` : ''}.</li>
<li>Jackpots ranged from <b>₱${num(Math.round(minJ))}</b> to <b>₱${num(Math.round(maxJ))}</b>, the highest on ${longDate(maxD)}.</li>
<li>The longest run without a jackpot winner was <b>${maxRun}</b> draws, ending ${longDate(runEnd)}.</li>
${avgStep ? `<li>After a draw with no jackpot winner, the next jackpot was on average <b>₱${num(avgStep)}</b> higher.</li>` : ''}</ul>
<p>The jackpot starts at the guaranteed minimum of ${P(f(key).minJp)} and grows after every draw nobody wins, because part of the ticket sales is added to it. When someone wins, it resets to the minimum. That is why the biggest jackpots come after long runs without a winner.</p>${(() => { const old = ds.filter((d) => d < NEW_MINIMUMS_FROM).map((d) => data[d].jp).filter((x) => x != null); return old.length && Math.min(...old) < f(key).minJp ? `\n<p><b>Why some January figures are lower:</b> PCSO raised the minimum jackpots of all five 6-number games on ${longDate(NEW_MINIMUMS_FROM)}, when the ticket price also went from ₱20 to ₱25. Before that date the ${g.short} jackpot started at ₱${num(Math.round(Math.min(...old)))}, which is why draws in January show jackpots below today's minimum.</p>` : ''; })()}`;
}
const f = (key) => FACTS[key];

/** Check a ticket against a real latest draw. */
export function lottoCheckExample(key, ctx) {
  const g = LOTTO[key], data = ctx.lotto[key] || {};
  const iso = Object.keys(data).filter((d) => d <= ctx.today).sort().pop();
  if (!iso) return '';
  const n = data[iso].n;
  if (g.digits) {
    const s = n.join('');
    return `<h2 class="sx">Checking a ${g.name} ticket: a real example</h2>
<p>The ${weekday(iso)}, ${longDate(iso)} result was <b>${n.join('-')}</b>. Read it left to right, as one ${g.size}-digit number: ${s}.</p>
<ul><li>A ticket of ${s} matched every digit in order and won the first prize.</li>
${key === '4d' ? `<li>A ticket ending in ${s.slice(1)} matched the last three digits: ${P(FACTS['4d'].tiers[0][1])} per ₱10.</li><li>A ticket ending in ${s.slice(2)} (but not ${s.slice(1)}) matched the last two: ${P(FACTS['4d'].tiers[1][1])} per ₱10.</li>` : `<li>A ticket starting ${s.slice(0, 4)} or ending ${s.slice(2)} matched four digits in a row from one end: ${P(FACTS['6d'].tiers[1][1])} per ₱10.</li><li>A ticket starting ${s.slice(0, 2)} or ending ${s.slice(4)} matched two: ${P(FACTS['6d'].tiers[3][1])} per ₱10.</li>`}
<li>The same digits in another order win nothing on a standard play.</li></ul>`;
  }
  const sorted = [...n].sort((a, b) => a - b).map((x) => String(x).padStart(2, '0'));
  return `<h2 class="sx">Checking a ${g.name} ticket: a real example</h2>
<p>The ${weekday(iso)}, ${longDate(iso)} draw came out <b>${n.map((x) => String(x).padStart(2, '0')).join('-')}</b> — that is the order the balls were drawn. Order does not matter in ${g.short}: sorted, the winning numbers are ${sorted.join(', ')}.</p>
<ul><li>Count how many of your six numbers are among them. Six wins the jackpot; five, four or three win the lower prizes.</li>
<li>Check every line (panel) on your ticket separately — each is its own play.</li>
<li>On a system ticket, the terminal checks every combination for you; take it to an outlet.</li></ul>`;
}

export function lottoWatchSection(key) {
  const g = LOTTO[key];
  return `<h2 class="sx">When and where ${g.name} is drawn</h2>
<p>${g.name} is drawn at <b>9:00 PM</b> every ${g.days.map((d) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]).join(', ').replace(/, ([^,]*)$/, ' and $1')}. The draw is broadcast live on IBC13 and D8TV and streamed on pcso.gov.ph and PCSO's official Facebook and YouTube channels. Our result appears later that evening, once two independent sources show the same numbers; the jackpot amount is shown only when both sources agree on it.</p>`;
}

export function lottoClaimSection() {
  return `<h2 class="sx">Claiming a lotto prize</h2>
<p>Sign the back of the ticket first. Prizes up to ₱10,000 are paid at any authorised lotto outlet; larger prizes at a PCSO branch or the Main Office, and jackpots at the Main Office, 2nd floor. Prizes above ₱10,000 are taxed 20%. PCSO's pages give different upper limits for branch payouts, so call ahead for a large prize. Full guide: <a href="/how-to-claim-pcso-lotto-prize/">how to claim a PCSO lotto prize</a>.</p>`;
}

/** Observed vs expected number frequency for a lotto game. */
export function lottoRandomSection(key, ctx) {
  const g = LOTTO[key], data = ctx.lotto[key] || {};
  const ds = Object.keys(data).filter((d) => d <= ctx.today);
  if (ds.length < 20) return '';
  const vals = g.digits ? 10 : g.max;
  const per = g.digits ? ds.length : (ds.length * 6) / g.max;
  const c = new Map(); for (const d of ds) data[d].n.forEach((v, i) => { const k = g.digits ? `${i}:${v}` : v; c.set(k, (c.get(k) || 0) + 1); });
  const counts = g.digits ? [...Array(10).keys()].map((v) => c.get(`0:${v}`) || 0) : [...Array(vals).keys()].map((v) => c.get(v + 1) || 0);
  const exp = g.digits ? ds.length / 10 : per;
  return `<h2 class="sx">Are some ${g.name} numbers luckier?</h2>
<p>In ${num(ds.length)} draws, each ${g.digits ? 'digit would be expected in the first position' : 'number would be expected'} about <b>${exp.toFixed(0)}</b> times if all came up equally. The actual counts run from <b>${Math.min(...counts)}</b> to <b>${Math.max(...counts)}</b> — the normal unevenness of a random draw over a few hundred draws. It does not make any number more likely next time.</p>`;
}

export const lottoGameKeys = LOTTO_KEYS;
export { shortDate };

/** Compare 2PM / 5PM / 9PM from the archive. */
export function slotCompareSection(game, ctx) {
  const g = GAMES[game];
  const draws = allDraws(ctx, game);
  if (draws.length < 30) return '';
  const rows = SLOTS.map((s, i) => {
    const xs = draws.filter((x) => x.i === i);
    const ws = xs.map((x) => x.d.w).filter((w) => w != null);
    const c = new Map(); for (const x of xs) for (const v of x.d.n) c.set(v, (c.get(v) || 0) + 1);
    const top = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
    const rep = xs.filter((x) => new Set(x.d.n).size < x.d.n.length).length;
    return { s, n: xs.length, avg: ws.length ? Math.round(ws.reduce((a, b) => a + b, 0) / ws.length) : null, top, rep };
  });
  const busiest = rows.filter((r) => r.avg != null).sort((a, b) => b.avg - a.avg)[0];
  return `<h2 class="sx">2PM vs 5PM vs 9PM</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Draw</th><th>Draws</th><th>Avg winners</th><th>Most drawn</th><th>${game === 'ez2' ? 'Doubles' : 'Repeats'}</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row"><a href="/${game}-result-${r.s.short.toLowerCase()}/">${r.s.label}</a></th><td>${num(r.n)}</td><td>${r.avg == null ? '—' : num(r.avg)}</td><td>${r.top ? `${game === 'ez2' ? String(r.top[0]).padStart(2, '0') : r.top[0]} (${r.top[1]}×)` : '—'}</td><td>${r.rep}</td></tr>`).join('')}</tbody></table></div>
<p>The three draws use the same machine rules and the same odds, so none is "luckier". What does differ is how many people play: ${busiest ? `the ${busiest.s.label} draw averages the most winning bets (${num(busiest.avg)} per draw), which mostly reflects more tickets sold for it` : 'winner counts vary with how many tickets are sold for each draw'}. The most-drawn ${unit(game)} also differs from draw to draw — another sign of randomness rather than a pattern.</p>`;
}

/** Last 7 days, one row per day. */
export function weekSection(game, ctx) {
  const g = GAMES[game];
  const ds = ctx.dates[game].filter((d) => d <= ctx.today).slice(-7).reverse();
  if (!ds.length) return '';
  const all = ds.flatMap((iso) => (ctx.data[game][iso] || []).map((d, i) => (d ? { iso, i, d } : null)).filter(Boolean));
  const top = all.filter((x) => x.d.w != null).sort((a, b) => b.d.w - a.d.w)[0];
  return `<h2 class="sx">${g.name} results this past week</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Date</th>${SLOTS.map((s) => `<th>${s.short}</th>`).join('')}</tr></thead><tbody>${ds.map((iso) => `<tr><th scope="row"><a href="${dayUrl(game, iso)}">${weekday(iso).slice(0, 3)} ${shortDate(iso)}</a></th>${SLOTS.map((_, i) => { const d = ctx.data[game][iso]?.[i]; return `<td>${d ? `<span class="combo">${combo(game, d)}</span>` : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
${top ? `<p>The busiest draw of the week was <b>${combo(game, top.d)}</b> at ${SLOTS[top.i].label} on ${longDate(top.iso)}, with ${num(top.d.w)} winning bets — popular combinations such as dates and repeated ${unit(game)}s bring many winners at once.</p>` : ''}`;
}

/** Which lotto games share the 9 PM slot on each weekday. */
export function eveningSection(game) {
  const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return `<h2 class="sx">What else is drawn at 9 PM</h2>
<p>The ${GAMES[game].name} 9:00 PM draw shares the evening with PCSO's lotto games, which follow a weekly schedule:</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Day</th><th>Lotto games at 9:00 PM</th></tr></thead><tbody>${DN.map((d, k) => `<tr><th scope="row">${d}</th><td>${LOTTO_KEYS.filter((key) => LOTTO[key].days.includes(k)).map((key) => `<a href="/${LOTTO[key].slug}-result-today/">${LOTTO[key].name}</a>`).join(', ')}</td></tr>`).join('')}</tbody></table></div>
<p>All of tonight's results, EZ2 and Swertres included, are on <a href="/pcso-lotto-result-today/">PCSO lotto result today</a>.</p>`;
}

export function mistakesSection(game) {
  const g = GAMES[game];
  return `<h2 class="sx">Common mistakes when checking ${g.name} tickets</h2>
<ul><li><b>Checking the wrong draw.</b> The 2PM, 5PM and 9PM results are different games. Always match the draw time printed on the ticket.</li>
<li><b>Mixing up straight and rambolito.</b> ${game === 'ez2' ? `A straight ticket of 12-25 does not win on 25-12.` : `A straight ticket of 1-2-3 does not win on 3-2-1.`} Only a rambolito ticket wins in any order — and it pays less.</li>
<li><b>Forgetting consecutive draws.</b> A ticket played for several draws in a row must be checked against each one, not just the first.</li>
<li><b>Throwing away a ticket too soon.</b> Results passed around quickly are sometimes wrong and later corrected; keep the ticket until you have checked it against a confirmed result.</li>
<li><b>Trusting screenshots from group chats.</b> Re-posted results are sometimes wrong. Use a result confirmed by more than one source, then let the outlet terminal decide.</li></ul>`;
}

const PICK = ['642', '645', '649', '655', '658'];
const latestLotto = (ctx, k) => { const d = ctx.lotto?.[k] || {}; const iso = Object.keys(d).filter((x) => x <= ctx.today).sort().pop(); return iso ? { iso, d: d[iso] } : null; };

export function lottoHowToPlaySection(key = null) {
  const keys = key ? [key] : PICK;
  const g = key ? LOTTO[key] : null;
  return `<h2 class="sx">How to play ${g ? g.name : 'the 6-number lotto games'}</h2>
<ol><li>Get a play slip at any authorised PCSO lotto outlet${g ? '' : ' — each game has its own slip'}.</li>
<li>Mark six different numbers from 1 to ${g ? g.max : 'the game\'s highest number (42, 45, 49, 55 or 58)'}, or mark Lucky Pick to let the terminal choose.</li>
<li>Each panel of six numbers is one play and costs ${P(FACTS[keys[0]].price)}.</li>
<li>To cover more numbers, mark a <a href="/pcso-lotto-system-play/">system play</a>: 7 numbers buys 7 combinations, 8 buys 28, up to 12 numbers for 924 combinations.</li>
<li>Check the draw date on the ticket before you leave the counter — you are responsible for what is printed.</li></ol>
<p>Order does not matter in the 6-number games: the numbers are drawn one by one, but you win by how many of yours are among the six drawn.</p>`;
}

/** Which game: current jackpot against its odds. */
export function lottoWhichGameSection(ctx) {
  const rows = PICK.map((k) => { const l = latestLotto(ctx, k); const jp = l?.d.jp; return { k, jp, odds: FACTS[k].odds, per: jp ? jp / FACTS[k].odds : null }; });
  const best = rows.filter((r) => r.per).sort((a, b) => b.per - a.per)[0];
  return `<h2 class="sx">Which lotto game should you play?</h2>
<p>There is no game you are likely to win, but the games are not equal. Smaller games are easier to win and start with smaller jackpots; bigger games are harder and their jackpots grow larger. One way to compare them is to divide the latest jackpot by the number of possible combinations — the jackpot value carried by each ${P(FACTS['642'].price)} combination.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Game</th><th>Latest jackpot</th><th>Odds</th><th>Jackpot ÷ combinations</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row"><a href="/${LOTTO[r.k].slug}-result-today/">${LOTTO[r.k].name}</a></th><td>${r.jp ? `₱${num(Math.round(r.jp))}` : '—'}</td><td>1 in ${num(r.odds)}</td><td>${r.per ? `₱${r.per.toFixed(2)}` : '—'}</td></tr>`).join('')}</tbody></table></div>
<p>${best ? `Right now ${LOTTO[best.k].name} carries the most jackpot per combination (₱${best.per.toFixed(2)}).` : ''} Even the best figure is below the ${P(FACTS['642'].price)} ticket price for most of the year, and it ignores two things that lower it further: the 20% tax on prizes above ₱10,000, and the chance of sharing the jackpot with another winner. The comparison is useful for choosing between games, not for deciding whether playing pays.</p>`;
}

export function lottoTaxSection(ctx) {
  const l = latestLotto(ctx, '658');
  const jp = l?.d.jp;
  return `<h2 class="sx">Tax on lotto winnings</h2>
<p>Under the TRAIN Law, PCSO prizes above ₱10,000 are subject to a 20% final tax, deducted when the prize is paid. That includes jackpots.${jp ? ` On the latest Ultra Lotto 6/58 jackpot of ₱${num(Math.round(jp))}, a sole winner would receive about ₱${num(Math.round(jp * 0.8))}.` : ''} Fixed low-tier prizes such as the ${P(FACTS['642'].cat4)} to ${P(FACTS['658'].cat4)} for matching three numbers are below the threshold and are paid in full.</p>`;
}

export const lottoHubFaq = () => [
  ['What time are the PCSO lotto draws?', 'All lotto games are drawn at 9:00 PM. EZ2 and Swertres also have 2:00 PM and 5:00 PM draws.'],
  ['Which lotto games are drawn today?', 'It depends on the day: see the schedule above. Ultra Lotto 6/58 is drawn Tuesday, Friday and Sunday; Grand Lotto 6/55 Monday, Wednesday and Saturday.'],
  ['How much is a lotto ticket?', `${P(FACTS['642'].price)} per play for the 6-number games; ₱10 for 4D, 6D, EZ2 and Swertres.`],
  ['Does order matter in the 6-number games?', 'No. You win by how many of your six numbers are among the six drawn. Order matters in 4D, 6D, EZ2 and Swertres.'],
  ['Are jackpots taxed?', 'Yes. Every PCSO prize above ₱10,000 is subject to 20% tax.'],
  ['How soon are results posted?', 'Later on the evening of the draw, once two independent sources agree. Jackpot amounts appear only when both agree on them.'],
  ['Is this an official PCSO site?', 'No. It is an independent results site. Confirm wins with PCSO or at an outlet.'],
];

/* ---------------- page-specific explainers ---------------- */

export const fourDPlaySection = () => `<h2 class="sx">How to play 4D Lotto</h2>
<p>Choose one digit from 0 to 9 in each of the four columns of the 4-Digit play slip — any number from 0000 to 9999 — or mark Lucky Pick. The minimum play is ₱10 per combination, and the ₱10 already includes the 20% documentary stamp tax. You can play the same selection for up to six consecutive draws.</p>
<h3>Perm (rambol)</h3>
<p>A Perm play buys every arrangement of your digits as separate straight plays:</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Your digits</th><th>Arrangements</th><th>Cost at ₱10 each</th></tr></thead><tbody>
<tr><td>4 different (e.g. 1234)</td><td>24</td><td>₱240</td></tr><tr><td>One pair (e.g. 1233)</td><td>12</td><td>₱120</td></tr><tr><td>Two pairs (e.g. 1122)</td><td>6</td><td>₱60</td></tr><tr><td>Three the same (e.g. 1112)</td><td>4</td><td>₱40</td></tr></tbody></table></div>
<p>Perm does not change the odds of any single arrangement; it simply buys all of them, so it costs as many times more as it covers.</p>
<h3>Roll 1 and Roll 4</h3>
<p>With <b>Roll 1</b> you choose the last three digits and the system fills the first digit with every value from 0 to 9 — ten plays for ₱100. <b>Roll 4</b> does the same for the last digit. A Roll 1 ticket on _876 covers 0876 to 9876: if the result ends in 876, one set matches all four digits and the other nine each match the last three.</p>`;

export const sixDPlaySection = () => `<h2 class="sx">How to play 6D Lotto</h2>
<p>6D Lotto is PCSO's active form of the traditional sweepstakes. On the play slip, choose one digit from 0 to 9 in each of the six columns, tell the teller your numbers, or ask for a Lucky Pick. The minimum play is ₱10 per combination; you may play more, and you can play the same numbers for 2 up to 6 consecutive draws. If you make a mistake on the slip, mark the VOID box to cancel that board.</p>
<p>What makes 6D different from the other digit games is that the lower prizes reward runs of digits from either end of the result. Matching the first four digits pays exactly the same as matching the last four. When you check a ticket, count the matching run from the left end and from the right end separately.</p>
<p>The first prize is pari-mutuel: the pool is shared among all first-prize winners in proportion to their bets, carried forward when nobody wins, and never less than ₱150,000 per ₱10 for each winner. The amount shown with each result is that draw's first prize.</p>`;

export function hotHowSection(game) {
  const u = game === 'ez2' ? 'number' : 'digit';
  return `<h2 class="sx">How this page counts</h2>
<p>Every published draw is counted — 2PM, 5PM and 9PM alike. ${game === 'ez2' ? 'Each EZ2 result contributes two numbers, so a double such as 08-08 counts 08 twice.' : 'Each Swertres result contributes three digits, in any position, so 4-4-1 counts the 4 twice.'} The three windows — the last 30 days, the last 90 days and the whole year — are counted separately, which is why a ${u} can be "hot" in one and middling in another. Ties are listed in ${u} order.</p>
<p>Use the page the way you would use a weather record: it tells you what happened, not what will happen. A ${u} at the top of the 30-day list is there because of the last few weeks' draws, and its chance in tomorrow's 2PM draw is exactly the same as every other ${u}'s.</p>`;
}

export function lottoPrizeOverview() {
  return `<h2 class="sx">PCSO lotto prizes at a glance</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Game</th><th>Ticket</th><th>Top prize</th><th>5 of 6</th><th>4 of 6</th><th>3 of 6</th></tr></thead><tbody>${PICK.slice().reverse().map((k) => { const f2 = FACTS[k]; return `<tr><th scope="row"><a href="/${LOTTO[k].slug}-result-today/">${LOTTO[k].name}</a></th><td>${P(f2.price)}</td><td>Jackpot, from ${P(f2.minJp)}</td><td>Share of ${P(f2.cat2)}</td><td>Share of ${P(f2.cat3)}</td><td>${P(f2.cat4)}</td></tr>`; }).join('')}</tbody></table></div>
<p>"Share of" means a prize pool divided equally among everyone who matched that many numbers in the draw. 4D pays at least ₱10,000 for all four digits, ₱800 for the last three and ₱100 for the last two; 6D at least ₱150,000 for all six, down to ₱40 for the first or last two — all per ₱10.</p>`;
}

/* ---------------- data-driven, unique per page/day ---------------- */
import { lastSeen } from './day.mjs';
import { addDays, monthName } from '../dates.mjs';

const ord = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
const fmt = (game, v) => (game === 'ez2' ? String(v).padStart(2, '0') : String(v));
/** Draws since each value last appeared, counting back from the end of `draws`. */
function gaps(game, draws) {
  const g = GAMES[game], out = [];
  for (let v = g.min; v <= g.max; v++) { let j = draws.length - 1; while (j >= 0 && !draws[j].d.n.includes(v)) j--; out.push({ v, gap: draws.length - 1 - j, last: j >= 0 ? draws[j] : null }); }
  return out;
}

/** Narrative of one day's draws: repeats, gaps, winners vs average. */
export function dayStory(game, ctx, iso) {
  const g = GAMES[game], day = ctx.data[game][iso];
  if (!day?.some(Boolean)) return '';
  const all = allDraws(ctx, game);
  const prev = ctx.dates[game].filter((d) => d < iso).slice(-30);
  const paras = SLOTS.map((s, i) => {
    const d = day[i]; if (!d) return '';
    const before = all.filter((x) => x.iso < iso || (x.iso === iso && x.i < i));
    const seen = lastSeen(ctx.dates[game], ctx.data[game], iso, d);
    const gapTxt = [...new Set(d.n)].map((v) => { let j = before.length - 1; while (j >= 0 && !before[j].d.n.includes(v)) j--; return j < 0 ? `${fmt(game, v)} had not appeared before` : `${fmt(game, v)} had last appeared ${before.length - 1 - j === 0 ? 'in the previous draw' : `${before.length - 1 - j} draws earlier`}`; }).join(', ');
    const ws = prev.map((p) => ctx.data[game][p]?.[i]?.w).filter((x) => x != null);
    const avg = ws.length ? Math.round(ws.reduce((a, b) => a + b, 0) / ws.length) : null;
    return `<p><b>${s.label}: ${combo(game, d)}.</b> ${gapTxt}. ${seen ? `The exact combination last came out on ${longDate(seen.iso)} at ${SLOTS[seen.slot].label}.` : `The exact combination had not come out earlier in ${iso.slice(0, 4)}.`} ${d.w != null ? `PCSO reported ${num(d.w)} winning bets${avg ? `, against a 30-day ${s.short} average of ${num(avg)}` : ''}.` : 'The winner count is still to be released.'}</p>`;
  }).join('\n');
  return `<h2 class="sx">${g.name} ${longDate(iso)}, draw by draw</h2>\n${paras}`;
}

/** One sentence per month: draws, top value, busiest draw, repeats. */
export function monthStories(game, ctx) {
  const g = GAMES[game];
  const all = allDraws(ctx, game);
  const months = [...new Set(all.map((x) => x.iso.slice(0, 7)))].reverse();
  const lines = months.map((m) => {
    const xs = all.filter((x) => x.iso.startsWith(m));
    const c = new Map(); for (const x of xs) for (const v of x.d.n) c.set(v, (c.get(v) || 0) + 1);
    const top = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
    const busy = xs.filter((x) => x.d.w != null).sort((a, b) => b.d.w - a.d.w)[0];
    const rep = xs.filter((x) => new Set(x.d.n).size < x.d.n.length).length;
    return `<li><b>${monthName(`${m}-01`)}</b>: ${xs.length} draws; ${fmt(game, top[0])} came out most (${top[1]}×); ${rep} ${game === 'ez2' ? 'doubles' : 'results with a repeated digit'}${busy ? `; the busiest draw was ${combo(game, busy.d)} on ${shortDate(busy.iso)} at ${SLOTS[busy.i].short} with ${num(busy.d.w)} winning bets` : ''}.</li>`;
  });
  return `<h2 class="sx">${g.name} ${months.length ? months[months.length - 1].slice(0, 4) : ''}, month by month</h2>\n<ul>${lines.join('')}</ul>`;
}

/** Every value with draws since it last appeared. */
export function gapSection(game, ctx) {
  const g = GAMES[game];
  const all = allDraws(ctx, game);
  if (!all.length) return '';
  const gs = gaps(game, all).sort((a, b) => b.gap - a.gap || a.v - b.v);
  const longest = gs[0], fresh = gs.filter((x) => x.gap === 0).map((x) => fmt(game, x.v));
  return `<h2 class="sx">How long since each ${unit(game)} appeared</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>${game === 'ez2' ? 'Number' : 'Digit'}</th><th>Draws since last seen</th><th>Last seen</th></tr></thead><tbody>${gs.map((x) => `<tr><td><span class="mini ${game}">${fmt(game, x.v)}</span></td><td>${x.gap}</td><td>${x.last ? `<a href="${dayUrl(game, x.last.iso)}">${shortDate(x.last.iso)} ${SLOTS[x.last.i].short}</a>` : '—'}</td></tr>`).join('')}</tbody></table></div>
<p>As of the latest draw, ${fmt(game, longest.v)} has gone the longest without appearing: ${longest.gap} draws. ${fresh.length ? `${fresh.join(' and ')} came out in the latest draw.` : ''} ${game === 'ez2' ? `With 2 numbers drawn from 31, any given number is missed by a draw ${pct(Math.pow(30 / 31, 2))} of the time, so gaps of 30, 50 or more draws happen to some number almost every month.` : `With 3 digits drawn from 10, any given digit is missed by a draw ${pct(Math.pow(0.9, 3))} of the time, so a gap of 10 or more draws is common.`} A long gap is a description, not a forecast.</p>`;
}

/** Average winners and top value per weekday. */
export function weekdaySection(game, ctx) {
  const g = GAMES[game];
  const all = allDraws(ctx, game);
  if (all.length < 50) return '';
  const DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const rows = DN.map((w) => {
    const xs = all.filter((x) => weekday(x.iso) === w);
    const ws = xs.map((x) => x.d.w).filter((v) => v != null);
    const c = new Map(); for (const x of xs) for (const v of x.d.n) c.set(v, (c.get(v) || 0) + 1);
    const top = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
    return { w, n: xs.length, avg: ws.length ? Math.round(ws.reduce((a, b) => a + b, 0) / ws.length) : null, top };
  });
  const hi = rows.filter((r) => r.avg).sort((a, b) => b.avg - a.avg)[0], lo = rows.filter((r) => r.avg).sort((a, b) => a.avg - b.avg)[0];
  return `<h2 class="sx">${g.name} by day of the week</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Day</th><th>Draws</th><th>Avg winners per draw</th><th>Most drawn</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r.w}</th><td>${r.n}</td><td>${r.avg == null ? '—' : num(r.avg)}</td><td>${r.top ? `${fmt(game, r.top[0])} (${r.top[1]}×)` : '—'}</td></tr>`).join('')}</tbody></table></div>
${hi && lo ? `<p>${hi.w} draws have averaged the most winning bets (${num(hi.avg)}) and ${lo.w} draws the fewest (${num(lo.avg)}). The difference reflects how many bets are placed on each day, not any change in the odds, which are identical every day.</p>` : ''}`;
}

/** Recent results as a quick list for the ticket checker. */
export function recentListSection(game, ctx) {
  const all = allDraws(ctx, game).slice(-12).reverse();
  if (!all.length) return '';
  return `<h2 class="sx">The last 12 ${GAMES[game].name} results</h2>
<p>If you are checking a recent ticket, it may be quicker to scan this list first: ${all.map((x) => `<b>${combo(game, x.d)}</b> (${shortDate(x.iso)} ${SLOTS[x.i].short})`).join(', ')}. If none of these is your combination in the right draw, the ticket did not win a straight prize; rambolito tickets need the same ${unit(game)}s in any order.</p>`;
}

/** Lotto: one paragraph per game describing where it stands now. */
export function lottoRundown(ctx) {
  const paras = LOTTO_KEYS.map((k) => {
    const g = LOTTO[k], data = ctx.lotto?.[k] || {};
    const ds = Object.keys(data).filter((d) => d <= ctx.today).sort();
    if (!ds.length) return '';
    const iso = ds[ds.length - 1], d = data[iso];
    let run = 0; for (let j = ds.length - 1; j >= 0 && data[ds[j]].w === 0; j--) run++;
    const nums = g.digits ? d.n.join('') : d.n.map((x) => String(x).padStart(2, '0')).join('-');
    return `<p><b><a href="/${g.slug}-result-today/">${g.name}</a></b> — latest draw ${weekday(iso)}, ${longDate(iso)}: <b>${nums}</b>. ${g.digits ? `First prize ${d.jp != null ? `₱${num(Math.round(d.jp))}` : 'not yet confirmed'}${d.w != null ? `, ${d.w} first-prize winner${d.w === 1 ? '' : 's'}` : ''}.` : `${d.w > 0 ? `The jackpot of ₱${num(Math.round(d.jp ?? 0))} was won by ${d.w} ticket${d.w === 1 ? '' : 's'}; it now resets to ${P(FACTS[k].minJp)}.` : d.w === 0 ? `No jackpot winner; the jackpot${d.jp != null ? ` of ₱${num(Math.round(d.jp))}` : ''} rolls over${run > 1 ? ` for the ${ord(run)} draw running` : ''}.` : 'Winner count still to be released.'}`}</p>`;
  }).join('\n');
  return `<h2 class="sx">Every PCSO lotto game right now</h2>\n${paras}`;
}
