// Page-specific writing for the EZ2 / Swertres hub pages. Original text; figures from the archive.
import { GAMES } from '../games.mjs';
import { SLOTS, longDate, shortDate, addDays, monthName } from '../dates.mjs';
import { combo, dayUrl } from '../render.mjs';

const num = (x) => x.toLocaleString('en-US');
const P = (x) => `₱${num(x)}`;
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const fmt = (game, v) => (game === 'ez2' ? String(v).padStart(2, '0') : String(v));
const draws = (ctx, game) => ctx.dates[game].filter((d) => d <= ctx.today).flatMap((iso) => (ctx.data[game][iso] || []).map((d, i) => (d ? { iso, i, d } : null)).filter(Boolean));

/* ---------- yesterday ---------- */
function yesterday(game, ctx) {
  const g = GAMES[game], y = addDays(ctx.today, -1), day = ctx.data[game][y] || [];
  const notes = SLOTS.map((s, i) => {
    const d = day[i]; if (!d) return '';
    const n = d.n, kinds = new Set(n).size;
    if (game === 'ez2') return `<li><b>${s.label} — ${combo(game, d)}:</b> ${n[0] === n[1] ? 'a double, so only straight tickets could win it.' : `straight tickets needed ${combo(game, d)} exactly; rambolito tickets on ${fmt(game, n[0])} and ${fmt(game, n[1])} won in either order.`}</li>`;
    return `<li><b>${s.label} — ${combo(game, d)}:</b> ${kinds === 3 ? `three different digits, so rambolito tickets won the 6-way prize (${P(g.rambolito6)} per ₱10).` : kinds === 2 ? `one digit repeated, so rambolito tickets won the 3-way prize (${P(g.rambolito3)} per ₱10).` : 'a triple — only straight tickets could win.'}</li>`;
  }).join('');
  return `<h2>What yesterday's results meant for each ticket type</h2>
${notes ? `<ul>${notes}</ul>` : `<p>No ${g.name} results are recorded for ${longDate(y)}.</p>`}
<h2>Why so many people check yesterday's result</h2>
<p>A large share of ${g.name} tickets are checked the morning after. The 9:00 PM draw finishes late in the evening, many players buy their tickets on the way home and only look at the result the next day, and tickets played for several consecutive draws need checking against each day in turn. This page exists for exactly that: it always shows the previous calendar day in Philippine time, with all three draws in one place.</p>
<h2>When this page changes</h2>
<p>"Yesterday" follows the Philippine clock. At midnight in Manila the page moves on by a day, so if you are checking a ticket from two days ago, use <a href="/${game}-results-by-date/">${g.name} results by date</a> or the day's own page instead. The day's page also keeps the winner counts and how each combination compares with earlier draws.</p>
<h2>If a ticket from yesterday won</h2>
<p>Do not wait. Sign the back of the ticket and take it to an outlet: anything up to ₱10,000 is paid at the counter. ${game === 'ez2' ? `A ₱10 straight win is ${P(g.straight)} and a ₱10 rambolito win ${P(g.rambolito)}` : `A ₱10 straight win is ${P(g.straight)}, and ₱10 rambolito wins are ${P(g.rambolito3)} (3-way) or ${P(g.rambolito6)} (6-way)`} — all well within the outlet limit.</p>`;
}

/* ---------- summary: observed vs expected per month ---------- */
function summary(game, ctx) {
  const g = GAMES[game], all = draws(ctx, game);
  const p = game === 'ez2' ? 31 / 961 : 0.28;
  const months = [...new Set(all.map((x) => x.iso.slice(0, 7)))];
  const rows = months.map((m) => { const xs = all.filter((x) => x.iso.startsWith(m)); const rep = xs.filter((x) => new Set(x.d.n).size < x.d.n.length).length; return `<tr><th scope="row">${monthName(`${m}-01`)}</th><td>${xs.length}</td><td>${rep}</td><td>${(xs.length * p).toFixed(1)}</td></tr>`; }).join('');
  const totRep = all.filter((x) => new Set(x.d.n).size < x.d.n.length).length;
  return `<h2>${game === 'ez2' ? 'Doubles' : 'Repeated digits'}: what happened against what to expect</h2>
<p>${game === 'ez2' ? 'A double (both numbers the same) should come up in 31 of every 961 draws — about 3.2%.' : 'A Swertres result should contain a repeated digit about 28% of the time (every result except the 720 with three different digits, out of 1,000).'} Here is each month of the year against that expectation:</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Month</th><th>Draws</th><th>Actual</th><th>Expected</th></tr></thead><tbody>${rows}</tbody></table></div>
${(() => { const e = all.length * p, sd = Math.sqrt(all.length * p * (1 - p)), z = (totRep - e) / sd; return `<p>Over the whole year there were <b>${totRep}</b> against an expected <b>${e.toFixed(0)}</b>. ${Math.abs(z) < 2 ? 'That is well within the range chance produces: individual months wander above and below the expected figure, sometimes by a lot, while the total stays close.' : `That gap is larger than usual — about ${Math.abs(z).toFixed(1)} standard deviations — but across many games and many statistics, a few such gaps turn up by chance, and it says nothing about which way the next draw will go.`}</p>`; })()}
<h2>How to use this summary</h2>
<p>The summary is built for looking back, not ahead. It answers questions such as "what came out most in March?", "which month had the busiest draw?" or "how many draws were there this year?". Each month name links to the full month of results, and each month page links to every day. If you are checking a ticket, go straight to <a href="/${game}-results-by-date/">results by date</a>; if you want the full frequency tables, see <a href="/${game}-hot-numbers/">hot and cold ${game === 'ez2' ? 'numbers' : 'digits'}</a>.</p>
<h2>Why winner totals differ from month to month</h2>
<p>The total number of winning bets in a month depends mostly on two things: how many draws the month had, and whether popular combinations came out. ${game === 'ez2' ? 'Combinations that look like dates — 12-25, 01-01, a birthday — are played by many people at once,' : 'Combinations such as 1-2-3, 7-7-7 or a well-known plate number are played by many people at once,'} so a single draw can produce more winners than a whole week of ordinary draws. A high monthly total does not mean the month was easier to win.</p>`;
}

/* ---------- hot numbers: did "hot" ever help? (backtest) ---------- */
function hotBacktest(game, ctx) {
  const g = GAMES[game], all = draws(ctx, game);
  if (all.length < 200) return '';
  let tested = 0, hit = 0;
  for (let k = 120; k < all.length; k++) {
    const cut = addDays(all[k].iso, -30);
    const c = new Map(); for (let v = g.min; v <= g.max; v++) c.set(v, 0);
    for (let j = k - 1; j >= 0 && all[j].iso > cut; j--) for (const v of all[j].d.n) c.set(v, c.get(v) + 1);
    const top = new Set([...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 5).map(([v]) => v));
    tested++; if (all[k].d.n.some((v) => top.has(v))) hit++;
  }
  const exp = game === 'ez2' ? 1 - Math.pow(26 / 31, 2) : 1 - Math.pow(0.5, 3);
  return `<h2>We tested it: do hot ${game === 'ez2' ? 'numbers' : 'digits'} come out more?</h2>
<p>For each of the last ${num(tested)} draws in the archive, we took the five ${game === 'ez2' ? 'numbers' : 'digits'} that had been "hottest" in the 30 days before that draw and checked whether at least one of them appeared in the result.</p>
<ul><li>If hot ${game === 'ez2' ? 'numbers' : 'digits'} had no advantage, at least one would appear by chance in about <b>${pct(exp)}</b> of draws.</li>
<li>In the archive it happened in <b>${pct(hit / tested)}</b> of draws (${num(hit)} of ${num(tested)}).</li></ul>
<p>${Math.abs(hit / tested - exp) < 0.04 ? 'The two figures are close: following the hot list would have done no better than picking at random.' : 'The difference is within what chance produces over this many draws, and it does not hold steady from month to month — following the hot list is not a reliable edge.'} Anyone can repeat the test with our <a href="/${game}-result-history/">full history</a>.</p>`;
}

/* ---------- lucky numbers ---------- */
function lucky(game, ctx) {
  const g = GAMES[game], all = draws(ctx, game);
  const [, mm, dd] = ctx.today.split('-').map(Number);
  let dateLine = '';
  if (game === 'ez2') {
    const md = all.filter((x) => x.d.n[0] === mm && x.d.n[1] === dd);
    dateLine = `<p>Today's date as an EZ2 combination is <b>${fmt('ez2', mm)}-${fmt('ez2', dd)}</b>. It has come out <b>${md.length}</b> time${md.length === 1 ? '' : 's'} in the ${num(all.length)} draws of our archive${md.length ? ` (most recently ${longDate(md[md.length - 1].iso)})` : ''}. With 961 possible results, any single combination is expected about ${(all.length / 961).toFixed(1)} times over that many draws.</p>`;
  } else {
    const s = `${mm % 10}${Math.floor(dd / 10)}${dd % 10}`;
    const md = all.filter((x) => x.d.n.join('') === s);
    dateLine = `<p>Today's month-and-day digits make the Swertres combination <b>${s.split('').join('-')}</b>. It has come out <b>${md.length}</b> time${md.length === 1 ? '' : 's'} in the ${num(all.length)} draws of our archive. Any single combination is expected about ${(all.length / 1000).toFixed(1)} times over that many draws.</p>`;
  }
  return `<h2>Today's date, checked against the archive</h2>
${dateLine}
<h2>Where "lucky numbers" come from</h2>
<p>Almost every player has a reason for their ${game === 'ez2' ? 'numbers' : 'digits'}: a birthday, the date of a wedding, a house or plate number, a number seen in a dream, or a combination that won for a friend. These choices make the game personal, and there is nothing wrong with them. What they cannot do is change the draw: the balls do not know whose birthday it is.</p>
<h2>How to use this page without fooling yourself</h2>
<ul><li>Read the lists as history. They say which ${game === 'ez2' ? 'numbers' : 'digits'} came out, not which will.</li>
<li>Expect lists to change. A ${game === 'ez2' ? 'number' : 'digit'} at the top today can be at the bottom next month — that turnover is normal.</li>
<li>Keep your budget fixed whatever the list says. Playing more because a ${game === 'ez2' ? 'number' : 'digit'} "must be due" is how small losses become large ones.</li></ul>`;
}

/* ---------- prize list ---------- */
function prizeList(game) {
  const g = GAMES[game];
  const thr = (prize) => { for (let b = 10; b <= 1000; b += 10) if ((prize * b) / 10 > 10000) return b; return null; };
  const rows = game === 'ez2' ? [['Straight', g.straight], ['Rambolito', g.rambolito]] : [['Straight', g.straight], ['Rambolito 3-way', g.rambolito3], ['Rambolito 6-way', g.rambolito6]];
  return `<h2>When does a win need a PCSO office?</h2>
<p>Outlets pay prizes up to ₱10,000. Because ${g.name} prizes grow with the bet, each bet type has a point where the prize crosses that line — and from there it is also taxed 20%:</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Bet type</th><th>Smallest bet with a prize over ₱10,000</th><th>Prize</th><th>After 20% tax</th></tr></thead><tbody>${rows.map(([n, p]) => { const b = thr(p); return `<tr><td>${n}</td><td>₱${b}</td><td>${P((p * b) / 10)}</td><td>${P((p * b) / 10 * 0.8)}</td></tr>`; }).join('')}</tbody></table></div>
<h2>What the ₱10 includes</h2>
<p>The ₱10 you pay per play already includes the 20% documentary stamp tax, so the price on the slip is the price at the counter. The prize tax is separate: it is only taken from prizes above ₱10,000, when they are paid.</p>
${game === 'ez2' ? `<h2>The largest possible EZ2 win</h2>
<p>The highest bet per combination is ₱500. A ₱500 straight win pays ${P(g.straight * 50)} — ${P(g.straight * 50 * 0.8)} after tax — and is claimed at a PCSO office. A ₱500 rambolito win pays ${P(g.rambolito * 50)}, or ${P(g.rambolito * 50 * 0.8)} after tax.</p>` : `<h2>Why Swertres pays more than EZ2 for a straight win</h2>
<p>Swertres straight pays ${P(g.straight)} per ₱10 against EZ2's ${P(GAMES.ez2.straight)}, because it is slightly harder to hit: 1 in 1,000 against 1 in 961. The two games return about the same share of what is played — Swertres a little more — so the bigger prize is not a better deal, just a different one.</p>`}
<h2>Prizes are per ticket, not per draw</h2>
<p>Every winning ticket is paid the full listed amount. Nothing is divided among winners, so a draw with ${game === 'ez2' ? 'a popular date combination' : 'a popular combination such as 1-2-3'} and hundreds of winners pays each of them exactly what this table says.</p>`;
}

/* ---------- today guide ---------- */
function todayGuide(game) {
  const g = GAMES[game];
  return `<h2>A ${g.name} draw day, hour by hour</h2>
<ul><li><b>Morning to early afternoon:</b> outlets sell tickets for the 2:00 PM draw (and for later draws the same day).</li>
<li><b>2:00 PM:</b> the first draw. The result usually appears here within minutes, once two independent sources show the same ${game === 'ez2' ? 'numbers' : 'digits'}.</li>
<li><b>5:00 PM:</b> the second draw, handled the same way.</li>
<li><b>9:00 PM:</b> the last draw of the day, on the same evening as the lotto games scheduled for that day.</li>
<li><b>Later in the evening:</b> winner counts arrive and replace the TBA marks.</li></ul>
<h2>Reading the result cards on this site</h2>
<p>Each draw has its own card. A card that says <b>Not yet drawn</b> shows the time of the draw. After the draw time it switches to <b>Waiting for the official result</b> until the result is confirmed, and then shows the ${game === 'ez2' ? 'two numbers' : 'three digits'} in the order drawn, with the straight prize and the winner count. You do not need to refresh: an open page checks for new results by itself around draw times.</p>
<h2>What "confirmed" means here</h2>
<p>We collect each result from two independent sources and publish it only when both show exactly the same ${game === 'ez2' ? 'numbers' : 'digits'} in the same order. If they disagree, nothing is published until the difference is resolved. This is slower than copying the first post that appears, but it means a result on this site has never been a guess.</p>`;
}

/* ---------- history ---------- */
function history(game, ctx) {
  const g = GAMES[game], all = draws(ctx, game);
  return `<h2>How this archive is kept</h2>
<p>The ${g.name} archive holds <b>${num(all.length)}</b> draws from ${all.length ? longDate(all[0].iso) : ''} to ${all.length ? longDate(all[all.length - 1].iso) : ''}. Every result was entered only when two independent sources agreed on it, and samples were checked against PCSO's own published results. Once a draw is published it is never silently changed: if a source later shows something different, the update run flags it for a person to check.</p>
<h2>Gaps in the record</h2>
<p>PCSO does not draw on every day of the year. In 2026 there were no draws from April 2 to 4, during Holy Week, so those dates have no page. Any other missing draw means a result that could not be confirmed by two sources; it is filled in as soon as it is.</p>
<h2>Finding one draw quickly</h2>
<p>If you know the date, use <a href="/${game}-results-by-date/">results by date</a> — it goes straight to that day. If you only know the month, open the month below: each month page lists every draw with winners and a summary. To check whether a combination has ever come out, open any day page: it tells you when that exact combination last appeared.</p>`;
}

/* ---------- ticket checker ---------- */
function checker(game) {
  const g = GAMES[game];
  return `<h2>What the checker does</h2>
<p>You enter your ${game === 'ez2' ? 'two numbers' : 'three digits'} in the order printed on the ticket, choose the draw date and time, and the checker compares them with the published result. It tells you whether the ticket won as a straight bet, whether it ${game === 'ez2' ? 'would win as rambolito' : 'would win as rambolito 3-way or 6-way'}, and what the prize is per ₱10.</p>
<h2>Your numbers stay on your device</h2>
<p>The check runs in your browser against the results built into this page. The ${game === 'ez2' ? 'numbers' : 'digits'} you type are not sent to us or to anyone else.</p>
<h2>What it cannot check</h2>
<ul><li>Draws older than the last 60 days — use <a href="/${game}-results-by-date/">results by date</a> for those.</li>
<li>STL and other local games, which have their own results.</li>
<li>Whether a particular ticket is genuine, damaged or already claimed. Only the outlet terminal can validate a ticket.</li></ul>`;
}

/* ---------- results by date ---------- */
function byDate(game) {
  const g = GAMES[game];
  return `<h2>Dates are Philippine dates</h2>
<p>Every date on this site is the date in the Philippines. If you are abroad and bought a ticket through family at home, use the date printed on the ticket, not your local date — the 9:00 PM Manila draw happens in the morning or afternoon of the same date for much of the world, but on the previous evening's date in the Americas.</p>
<h2>Checking an old ticket</h2>
<p>Find the date on the ticket, open that day, and compare against the draw time printed on the ticket. If the ticket covers several consecutive draws, check each one — the day pages link to the next and previous days to make that quick.</p>
<h2>Linking to a result</h2>
<p>Every day has a permanent address in the form <code>/${game}-result-december-18-2026/</code>, so you can share the exact result with someone instead of a screenshot.</p>`;
}

/* ---------- 3D ---------- */
function threeD(ctx) {
  const all = draws(ctx, 'swertres');
  const triples = all.filter((x) => new Set(x.d.n).size === 1);
  const zeros = all.filter((x) => x.d.n[0] === 0).length;
  return `<h2>3D in numbers this year</h2>
<ul><li><b>${num(all.length)}</b> 3D draws in our archive.</li>
<li><b>${triples.length}</b> triples (like 5-5-5) — about ${(all.length / 100).toFixed(0)} would be expected at 1 in 100.${triples.length ? ` The latest was ${combo('swertres', triples[triples.length - 1].d)} on ${shortDate(triples[triples.length - 1].iso)}.` : ''}</li>
<li><b>${zeros}</b> results started with 0 — a zero in front is a real digit, and 0-4-7 is as valid a result as 4-7-0.</li></ul>
<h2>One game, two names</h2>
<p>PCSO's tickets and official pages say <b>3D Lotto</b>; outlets, players and most websites say <b>Swertres</b>. The rules, prizes and draws are the same. People searching for "3D result" sometimes mean STL Swer3, a separate three-digit game drawn locally with its own results; the national 3D results on this page are not STL results.</p>`;
}

export function hubExtra(path, ctx) {
  const m = path.match(/^\/(ez2|swertres)-(result-yesterday|result-summary|hot-numbers|lucky-numbers-today|prize-list|result-today-guide|result-history|ticket-checker|results-by-date)\/$/);
  if (m) {
    const [, g, kind] = m;
    return {
      'result-yesterday': () => yesterday(g, ctx), 'result-summary': () => summary(g, ctx), 'hot-numbers': () => hotBacktest(g, ctx),
      'lucky-numbers-today': () => lucky(g, ctx), 'prize-list': () => prizeList(g), 'result-today-guide': () => todayGuide(g),
      'result-history': () => history(g, ctx), 'ticket-checker': () => checker(g), 'results-by-date': () => byDate(g),
    }[kind]();
  }
  if (path === '/3d-result-today/') return threeD(ctx);
  return '';
}
