// Page-specific writing for guides, schedule, claiming and STL pages. Original text; figures from the archive or PCSO rules.
import { SLOTS, longDate, shortDate, addDays, weekday } from '../dates.mjs';
import { combo } from '../render.mjs';
import { LOTTO, LOTTO_KEYS } from '../lotto.mjs';

const num = (x) => x.toLocaleString('en-US');
const P = (x) => `₱${num(x)}`;
const pct = (x, d = 1) => `${(x * 100).toFixed(d)}%`;
const pad = (v) => String(v).padStart(2, '0');
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dow = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
const draws = (ctx, game) => ctx.dates[game].filter((d) => d <= ctx.today).flatMap((iso) => (ctx.data[game][iso] || []).map((d, i) => (d ? { iso, i, d } : null)).filter(Boolean));
const tbl = (head, rows) => `<div class="table-wrap"><table class="results"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); };
const slotAvg = (ctx, game) => SLOTS.map((s, i) => { const w = draws(ctx, game).filter((x) => x.i === i && x.d.w != null).map((x) => x.d.w); return { s, avg: w.length ? Math.round(w.reduce((a, b) => a + b, 0) / w.length) : null }; });

const G = {};

G['/prizes-and-claiming/'] = () => `<h2>From winning ticket to money in hand</h2>
<ol><li><b>Confirm the win.</b> Compare the ticket with the result for its exact draw date and time.</li>
<li><b>Sign the back of the ticket.</b> PCSO asks winners to sign their ticket before claiming.</li>
<li><b>Work out where to go.</b> Up to ₱10,000: any lotto outlet. Above ₱10,000: a PCSO branch or the Main Office. Jackpots: the Main Office.</li>
<li><b>Bring the original ticket.</b> Keep it flat and dry; a damaged barcode can make validation difficult.</li>
<li><b>Expect tax on larger prizes.</b> Anything above ₱10,000 is taxed 20%, deducted when you are paid.</li></ol>
<h2>How tax works on a few amounts</h2>
${tbl(['Prize', 'Taxed?', 'You receive'], [[P(4000), 'No', P(4000)], [P(10000), 'No', P(10000)], [P(13500), 'Yes, 20%', P(10800)], [P(40000), 'Yes, 20%', P(32000)], [P(150000), 'Yes, 20%', P(120000)]])}
<p>The ₱10,000 line applies per prize: a ₱10,000 win is paid in full, while a larger win is taxed on the whole amount. That is why a slightly bigger bet can change both where you claim and how much you keep.</p>
<h2>Fixed prizes and shared prizes</h2>
<p>EZ2, Swertres, the lower 4D and 6D prizes and the 3-number prize in the 6-number games are <b>fixed</b>: every winning ticket gets the listed amount, whatever happens to anyone else. Jackpots, the 5- and 4-number prizes of the 6-number games and the first prizes of 4D and 6D are <b>shared</b>: the amount depends on how many tickets win. When a result page shows a jackpot figure, it is the amount for that draw before any sharing.</p>
<h2>Keep claiming simple</h2>
<ul><li>Check every ticket for every prize, not only the top one — lower prizes are the easiest to overlook.</li>
<li>Claim one ticket at a time and keep the ones you have not checked apart from the ones you have.</li>
<li>Never hand a winning ticket to a stranger who offers to claim it for you.</li></ul>`;

G['/draw-schedule/'] = (ctx) => {
  const rows = [0, 1, 2, 3, 4, 5, 6].map((d) => [DAYS[d], 'EZ2 and Swertres, three draws', LOTTO_KEYS.filter((k) => LOTTO[k].days.includes(d)).map((k) => LOTTO[k].short).join(', ')]);
  const sa = slotAvg(ctx, 'ez2').filter((x) => x.avg != null).sort((a, b) => b.avg - a.avg);
  return `<h2>The whole PCSO week at a glance</h2>
${tbl(['Day', '2PM · 5PM · 9PM', 'Lotto games at 9PM'], rows)}
<p>EZ2 and Swertres run every day. The lotto games rotate: each 6-number game is drawn three times a week, 4D on Mondays, Wednesdays and Fridays, and 6D on Tuesdays, Thursdays and Saturdays. All of them are drawn at 9:00 PM, the same time as the evening EZ2 and Swertres draws.</p>
<h2>Which draw should you play?</h2>
<p>All three draws have the same odds and the same prizes, so players choose by convenience — the 2:00 PM draw suits people who buy in the morning, the 9:00 PM draw people who buy after work.${sa.length === 3 ? ` In our archive the ${sa[0].s.label} EZ2 draw averages the most winning bets (${num(sa[0].avg)}) and the ${sa[2].s.label} draw the fewest (${num(sa[2].avg)}). That reflects how many tickets are sold for each draw, not the chance of any single ticket.` : ''}</p>
<h2>Time zones</h2>
<p>All draw times are Philippine time (UTC+8), with no daylight saving. For family abroad, the 9:00 PM draw is at 5:00 PM in Dubai, 1:00 PM in London (2:00 PM in British Summer Time) and 5:00 AM the same day on the US West Coast (6:00 AM in summer). The 2:00 PM draw is 6:00 AM in London (7:00 AM in summer) and 10:00 PM the previous evening in California (11:00 PM in summer).</p>`;
};

G['/faq/'] = (ctx) => `<h2>More questions about playing</h2>
<h3>Can one ticket win more than once?</h3><p>Yes, if it covers several draws: each draw is checked separately.</p>
<h3>Why does the winner count sometimes show TBA?</h3><p>PCSO releases winner counts after the draw. We show TBA until the count is available from our sources and never estimate it.</p>
<h3>Do you predict numbers?</h3><p>No. Pages called "hot numbers" or "lucky numbers" describe past draws. No method can predict a random draw.</p>
<h3>Is the result on this site final?</h3><p>Our results are confirmed by two independent sources, but PCSO's own result and the outlet terminal are the final word when you claim.</p>
<h3>How do I report a mistake?</h3><p>Use the <a href="/contact/">contact page</a> and give the game, date and draw time. We re-check the result against our sources and correct it if necessary.</p>
<h2>Questions about this site</h2>
<h3>Who runs EZ2TodayResult.ph?</h3><p>An independent team with no link to PCSO or any outlet. We do not sell tickets or take bets.</p>
<h3>How far back do the results go?</h3><p>EZ2 and Swertres results start on ${longDate(ctx.dates.ez2[0])}; the lotto games start with their first draw of 2026. Every day has its own page.</p>
<h3>Does the site cost anything?</h3><p>No. Every page is free, and the ticket checker runs in your browser — the numbers you enter are not sent anywhere.</p>`;

G['/stl-result-today/'] = () => `<h2>Why STL results are different</h2>
<p>National PCSO games are drawn once and the result is the same everywhere in the country. STL is the opposite: local operators each run their own draws for their own province or city. There is no single place that publishes every STL result in a form that can be checked against a second source, so we leave them out rather than show something we cannot confirm.</p>
<h2>Don't mix up Swer3 and Swertres</h2>
<p>STL Swer3 and the national Swertres are both three-digit games, and in casual talk both are sometimes called "3D". They are separate draws with separate results. A Swertres ticket from a PCSO lotto terminal is checked against the national result on <a href="/swertres-result-today/">Swertres result today</a>; an STL ticket from a local agent is checked against your area's STL result.</p>
<h2>Don't mix up STL two-digit games and EZ2</h2>
<p>The same goes for two-digit games. EZ2 is national and drawn at 2:00 PM, 5:00 PM and 9:00 PM; STL two-digit games are local. If your ticket was printed by a PCSO lotto terminal, it is a national game.</p>
<h2>Tips for STL players</h2>
<ul><li>Keep whatever your agent gives you and note which draw it is for.</li>
<li>Get the result from the operator licensed in your area or the posted results board.</li>
<li>Be wary of posts claiming to show "STL results nationwide" — results differ from area to area.</li></ul>`;

G['/pcso-lotto-schedule-today/'] = (ctx) => {
  const next7 = Array.from({ length: 7 }, (_, i) => addDays(ctx.today, i)).map((iso) => [`${weekday(iso)}, ${shortDate(iso)}`, LOTTO_KEYS.filter((k) => LOTTO[k].days.includes(dow(iso))).map((k) => `<a href="/${LOTTO[k].slug}-result-today/">${LOTTO[k].short}</a>`).join(', ')]);
  const counts = [0, 1, 2, 3, 4, 5, 6].map((d) => LOTTO_KEYS.filter((k) => LOTTO[k].days.includes(d)).length);
  const busiest = counts.indexOf(Math.max(...counts));
  return `<h2>The next seven days</h2>
${tbl(['Date', 'Lotto games drawn at 9:00 PM'], next7)}
<h2>How the week is built</h2>
<p>Each night has between ${Math.min(...counts)} and ${Math.max(...counts)} lotto games, and ${DAYS[busiest]} is the busiest. There is at least one 6-number game every night of the week, and the two biggest jackpot games — 6/58 and 6/55 — are never drawn on the same night.</p>
<h2>Planning your tickets</h2>
<ul><li>Check the draw date printed on every ticket — it tells you which night's result to compare it with.</li>
<li>If you play several games, keep their tickets apart: the same six numbers can win in one game and lose in another on the same night.</li>
<li>Each game's own page shows its next draw date.</li></ul>`;
};

G['/how-to-play-ez2-rambolito/'] = (ctx) => {
  const all = draws(ctx, 'ez2'), dbl = all.filter((x) => x.d.n[0] === x.d.n[1]).length;
  return `<h2>Rambolito in the archive</h2>
<p>Of ${num(all.length)} EZ2 draws this year, ${num(all.length - dbl)} had two different numbers, and every one of those paid rambolito tickets as well as straight tickets. The other ${dbl} were doubles, where only a straight ticket could win.</p>
<h2>The maths in one paragraph</h2>
<p>A rambolito ticket on two different numbers covers two of the 961 possible results, so its chance per draw is 2 in 961, or about 1 in 480. It pays ${P(2000)} per ₱10, exactly half the straight prize, for double the chance. The average return is therefore the same as for a straight bet: about ₱4.16 back for every ₱10 played. Rambolito is not a better deal; it trades a bigger prize for more frequent, smaller wins.</p>
<h2>When rambolito makes sense</h2>
<ul><li>When you care about the two numbers, not their order — a birthday where you never remember which comes first, for example.</li>
<li>When you would rather win ${P(2000)} twice as often than ${P(4000)} half as often.</li>
<li>Never on a double: 07-07 can only be played straight.</li></ul>`;
};

G['/how-to-play-swertres-rambolito/'] = (ctx) => {
  const all = draws(ctx, 'swertres');
  const six = all.filter((x) => new Set(x.d.n).size === 3).length, three = all.filter((x) => new Set(x.d.n).size === 2).length, tri = all.length - six - three;
  return `<h2>Rambolito in the archive</h2>
${tbl(['Result type', 'Draws this year', 'Share', 'Expected'], [['Three different digits (6-way)', num(six), pct(six / all.length), '72.0%'], ['One repeated digit (3-way)', num(three), pct(three / all.length), '27.0%'], ['Triple', num(tri), pct(tri / all.length), '1.0%']])}
<p>Most results pay 6-way rambolito tickets, roughly a quarter pay 3-way tickets, and triples pay straight tickets only.</p>
<h2>The maths</h2>
<p>A 6-way ticket covers 6 of the 1,000 possible results and pays ${P(750)} per ₱10; a 3-way ticket covers 3 and pays ${P(1500)}. Both return ₱4.50 for every ₱10 on average — the same as a straight bet. Rambolito spreads the same average return over more frequent, smaller wins.</p>
<h2>Worked example</h2>
<p>You play ₱10 rambolito on 2-4-9 and the result is 9-2-4. All three digits are there, once each, so you win the 6-way prize of ${P(750)}. Had the result been 9-2-2, you would have won nothing: there is only one 2 on your ticket and no 4 in the result.</p>`;
};

G['/ez2-vs-swertres/'] = (ctx) => {
  const e = draws(ctx, 'ez2'), s = draws(ctx, 'swertres');
  const avg = (xs) => { const w = xs.map((x) => x.d.w).filter((v) => v != null); return w.length ? num(Math.round(w.reduce((a, b) => a + b, 0) / w.length)) : '—'; };
  return `<h2>The two games side by side</h2>
${tbl(['', 'EZ2', 'Swertres'], [['Draws in our archive this year', num(e.length), num(s.length)], ['Average winning bets per draw', avg(e), avg(s)], ['Possible results', '961', '1,000'], ['Straight prize per ₱10', P(4000), P(4500)], ['Average return per ₱10', 'about ₱4.16', '₱4.50']])}
<p>Swertres returns slightly more of what is played on average and pays more for a straight win; EZ2 is very slightly easier to hit. Over a year of play that difference is small next to the gap between either game's average return and the ₱10 it costs.</p>
<h2>A simple way to decide</h2>
<ul><li>If your favourite numbers are dates, play EZ2 — every day of the month from 1 to 31 is a valid EZ2 number.</li>
<li>If your favourite numbers have three digits (a plate, a house number, the end of a phone number), play Swertres.</li>
<li>If you want more frequent small wins, use rambolito in either game.</li></ul>`;
};

G['/how-to-claim-ez2-prize/'] = () => `<h2>EZ2 prizes and where they are paid</h2>
${tbl(['Bet', 'Straight win', 'Rambolito win'], [['₱10', `${P(4000)} — outlet`, `${P(2000)} — outlet`], ['₱20', `${P(8000)} — outlet`, `${P(4000)} — outlet`], ['₱30', `${P(12000)}, ${P(9600)} after tax — PCSO office`, `${P(6000)} — outlet`], ['₱50', `${P(20000)}, ${P(16000)} after tax — PCSO office`, `${P(10000)} — outlet`], ['₱100', `${P(40000)}, ${P(32000)} after tax — PCSO office`, `${P(20000)}, ${P(16000)} after tax — PCSO office`]])}
<h2>Common reasons a claim is held up</h2>
<ul><li><b>Wrong draw:</b> the ticket was for 5:00 PM and the numbers came out at 2:00 PM.</li>
<li><b>Damaged ticket:</b> the barcode cannot be read. Keep tickets flat and dry.</li>
<li><b>Prize above the outlet limit:</b> the outlet cannot pay it and will direct you to PCSO.</li>
<li><b>Unsigned ticket:</b> sign it before you hand it over.</li></ul>`;

G['/how-to-claim-swertres-prize/'] = () => `<h2>Swertres prizes and where they are paid</h2>
${tbl(['Bet', 'Straight', 'Rambolito 3-way', 'Rambolito 6-way'], [['₱10', P(4500), P(1500), P(750)], ['₱20', P(9000), P(3000), P(1500)], ['₱30', `${P(13500)} → ${P(10800)} after tax`, P(4500), P(2250)], ['₱50', `${P(22500)} → ${P(18000)} after tax`, P(7500), P(3750)], ['₱100', `${P(45000)} → ${P(36000)} after tax`, `${P(15000)} → ${P(12000)} after tax`, P(7500)]])}
<p>Amounts up to ₱10,000 are paid at the outlet without tax; larger amounts are taxed 20% and claimed at a PCSO branch or the Main Office.</p>
<h2>Before you hand over the ticket</h2>
<ul><li>Check you are comparing the right draw: date and time.</li>
<li>Count repeated digits carefully if you played rambolito.</li>
<li>Sign the back of the ticket.</li>
<li>Keep a photo of both sides for your own records.</li></ul>`;

G['/how-to-watch-pcso-draw-live/'] = (ctx) => {
  const tonight = LOTTO_KEYS.filter((k) => LOTTO[k].days.includes(dow(ctx.today))).map((k) => `<a href="/${LOTTO[k].slug}-result-today/">${LOTTO[k].name}</a>`);
  return `<h2>Tonight's 9:00 PM draws</h2>
<p>Tonight (${weekday(ctx.today)}) the 9:00 PM draws ${ctx.nowMin < 21 * 60 ? 'are' : 'were'} EZ2, Swertres${tonight.length ? ` and ${tonight.join(', ')}` : ''}. Each game's result appears on its page here once two independent sources agree.</p>
<h2>Watching on a phone</h2>
<ul><li>Follow PCSO's official Facebook page and turn on notifications for live videos.</li>
<li>Subscribe to PCSO's official YouTube channel.</li>
<li>Be careful with unofficial "live result" pages and groups: a post can show an old draw or the wrong game.</li></ul>
<h2>Watching on TV</h2>
<p>IBC13 and D8TV carry the draws. Channel numbers depend on your provider and area, so check your provider's channel list if you cannot find them.</p>
<h2>After the draw</h2>
<p>If you were watching for a particular ticket, write the winning numbers down in the order shown, then compare them with the ticket in good light. Check the result once more on the game's page here — a second look catches most mistakes.</p>`;
};

G['/how-to-check-swertres-result/'] = (ctx) => {
  const x = draws(ctx, 'swertres').at(-1);
  if (!x) return '';
  const n = x.d.n, kinds = new Set(n).size, rev = [...n].reverse();
  return `<h2>Worked example with the latest result</h2>
<p>The latest Swertres result is <b>${combo('swertres', x.d)}</b> (${longDate(x.iso)}, ${SLOTS[x.i].label}). Here is how four tickets would fare:</p>
${tbl(['Ticket', 'Outcome'], [[`₱10 straight on ${n.join('-')}`, `Wins ${P(4500)}`], [`₱10 straight on ${rev.join('-')}`, n.join() === rev.join() ? `Wins ${P(4500)} — the result reads the same both ways` : 'Loses — straight needs the exact order'], [`₱10 rambolito on ${[...n].sort().join('-')}`, kinds === 3 ? `Wins ${P(750)} (6-way)` : kinds === 2 ? `Wins ${P(1500)} (3-way)` : 'Not available — a triple can only be played straight'], [`₱10 straight on ${n.slice(0, 2).join('-')}-${(n[2] + 1) % 10}`, 'Loses — Swertres has no partial prize']])}`;
};

G['/pcso-lotto-system-play/'] = () => `<h2>System play costs at ₱25 per combination</h2>
${tbl(['System', 'Combinations', 'Cost'], [[7, 7], [8, 28], [9, 84], [10, 210], [11, 462], [12, 924]].map(([s, c]) => [`System ${s}`, num(c), P(c * 25)]))}
<h2>How much a system improves your odds</h2>
<p>A System 12 ticket covers 924 combinations, so in Lotto 6/42 its jackpot chance is 924 in ${num(C(42, 6))} — about 1 in ${num(Math.round(C(42, 6) / 924))}. That is 924 times better than a single play, and it costs 924 times as much: ${P(924 * 25)}. In Ultra Lotto 6/58 the same ticket gives about 1 in ${num(Math.round(C(58, 6) / 924))}. System play buys more combinations; it does not buy them at a discount.</p>
<h2>Who uses system play</h2>
<p>Mostly groups — office pools and families — who want one ticket covering more numbers. If you play in a group, agree in writing before the draw who holds the ticket, how much each person paid and how any prize will be split.</p>`;

G['/how-to-win-swertres/'] = (ctx) => {
  const all = draws(ctx, 'swertres');
  const c = new Map(); for (const x of all) { const k = x.d.n.join(''); c.set(k, (c.get(k) || 0) + 1); }
  return `<h2>What the archive says about "winning combinations"</h2>
<p>In ${num(all.length)} Swertres draws this year, ${num(c.size)} different combinations came out and ${num(1000 - c.size)} never came out at all; the most any one combination appeared was ${Math.max(...c.values())} times. With about as many draws as possible combinations, chance alone leaves roughly a third of them unseen — the archive matches that closely. A combination that has not come out is not "due", and one that has come out twice is not "hot".</p>
<h2>Better habits than better numbers</h2>
<ul><li><b>Pick a bet type on purpose:</b> straight for the bigger prize, rambolito for more frequent smaller ones.</li>
<li><b>Set a weekly amount</b> and stop when it is spent.</li>
<li><b>Check every ticket.</b> An unclaimed win is the one loss you can always avoid.</li>
<li><b>Take breaks.</b> Skipping draws does not change your chances in later ones.</li></ul>`;
};

G['/how-to-win-ez2/'] = (ctx) => {
  const all = draws(ctx, 'ez2');
  const c = new Set(all.map((x) => x.d.n.join('-')));
  return `<h2>What the archive says</h2>
<p>In ${num(all.length)} EZ2 draws this year, ${num(c.size)} of the 961 possible combinations came out at least once and ${num(961 - c.size)} not at all. With about as many draws as combinations, chance alone would leave roughly one combination in three unseen, and the archive matches that closely.</p>`;
};

G['/pcso-lotto-odds-explained/'] = () => `<h2>Odds of each prize per ₱25 play</h2>
${tbl(['Game', 'Jackpot (6)', '5 of 6', '4 of 6', '3 of 6'], [['6/58', 58], ['6/55', 55], ['6/49', 49], ['6/45', 45], ['6/42', 42]].map(([g, n]) => { const T = C(n, 6); return [g, `1 in ${num(T)}`, `1 in ${num(Math.round(T / (6 * (n - 6))))}`, `1 in ${num(Math.round(T / (15 * C(n - 6, 2))))}`, `1 in ${num(Math.round(T / (20 * C(n - 6, 3))))}`]; }))}
<p>The 3-of-6 prize is the one most players will actually see: in Lotto 6/42 it comes up about once every ${Math.round(C(42, 6) / (20 * C(36, 3)))} plays.</p>`;

G['/how-to-play-swertres/'] = (ctx) => {
  const all = draws(ctx, 'swertres'), z = all.filter((x) => x.d.n.includes(0)).length;
  return `<h2>Zero is a digit like any other</h2>
<p>New players sometimes avoid 0, but it is drawn as often as any other digit. This year ${num(z)} of ${num(all.length)} Swertres results contained at least one 0 — about ${pct(z / all.length, 0)}, close to the 27% expected.</p>
<h2>A first Swertres ticket, step by step</h2>
<ol><li>Choose three digits, for example 0-4-7.</li><li>Decide: straight (exact order, ${P(4500)} per ₱10) or rambolito (any order, ${P(750)} per ₱10 for three different digits).</li><li>Choose the amount and the draw time.</li><li>Hand in the slip or tell the teller, pay, and check the printed ticket.</li></ol>`;
};

G['/how-to-play-ez2/'] = (ctx) => {
  const all = draws(ctx, 'ez2'), hi = all.filter((x) => x.d.n.some((v) => v > 12)).length;
  return `<h2>Numbers above 12 matter too</h2>
<p>Many people play months and days, so numbers 1–12 are popular. The draw does not care: this year ${pct(hi / all.length, 0)} of EZ2 results contained at least one number above 12, close to the ${pct(1 - Math.pow(12 / 31, 2), 0)} expected.</p>
<h2>A first EZ2 ticket, step by step</h2>
<ol><li>Choose two numbers from 1 to 31, for example 12 and 25.</li><li>Decide: straight (exact order, ${P(4000)} per ₱10) or rambolito (either order, ${P(2000)} per ₱10).</li><li>Choose the amount (₱10 to ₱500) and the draw time.</li><li>Pay and check the printed ticket before you leave.</li></ol>`;
};

G['/how-to-check-ez2-result/'] = (ctx) => {
  const x = draws(ctx, 'ez2').at(-1); if (!x) return '';
  const [a, b] = x.d.n;
  return `<h2>Worked example with the latest result</h2>
<p>The latest EZ2 result is <b>${combo('ez2', x.d)}</b> (${longDate(x.iso)}, ${SLOTS[x.i].label}).</p>
${tbl(['Ticket', 'Outcome'], [[`₱10 straight ${pad(a)}-${pad(b)}`, `Wins ${P(4000)}`], [`₱10 straight ${pad(b)}-${pad(a)}`, a === b ? `Wins ${P(4000)}` : 'Loses — wrong order'], [`₱10 rambolito ${pad(b)}-${pad(a)}`, a === b ? 'Not available on a double' : `Wins ${P(2000)}`], [`₱20 straight ${pad(a)}-${pad(b)}`, `Wins ${P(8000)}`]])}`;
};

G['/how-to-claim-pcso-lotto-prize/'] = () => `<h2>The 3-number prize by game</h2>
${tbl(['Game', '3 of 6 prize', 'Where to claim'], [['Ultra Lotto 6/58', '₱100', 'Outlet'], ['Grand Lotto 6/55', '₱60', 'Outlet'], ['Super Lotto 6/49', '₱50', 'Outlet'], ['Mega Lotto 6/45', '₱30', 'Outlet'], ['Lotto 6/42', '₱20', 'Outlet']])}
<p>These prizes are small, but they are easy to forget. A System 7 ticket that matches three numbers wins the 3-number prize on four of its seven combinations.</p>`;

G['/how-to-choose-ez2-numbers/'] = (ctx) => {
  const all = draws(ctx, 'ez2'), mid = all.filter((x) => x.d.n[0] + x.d.n[1] >= 22 && x.d.n[0] + x.d.n[1] <= 42).length;
  return `<h2>A pattern that is real — and why it does not help</h2>
<p>The two numbers' total lands in the middle (22–42) more often than at the extremes: this year ${pct(mid / all.length, 0)} of results did. That is not a hidden pattern; far more combinations add up to middle totals than to 2 or 62. Each combination is still 1 in 961, so choosing by total changes which combinations you play, not your chance with any of them.</p>`;
};

export function guideExtra(path, ctx) {
  return G[path] ? G[path](ctx) : '';
}
