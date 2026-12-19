// Original articles, the blog index, category pages and the terms of use.
// Facts: pcso.gov.ph game pages (2D, 3D, 4D, 6D, 6/42–6/58) and PCSO FAQs, read 2026-12-18/19.
import { SITE } from '../html.mjs';
import { GAMES } from '../games.mjs';
import { LOTTO, LOTTO_KEYS } from '../lotto.mjs';
import { FACTS, SYSTEM_PLAYS } from '../lotto-facts.mjs';
import { breadcrumbs, breadcrumbLd } from './common.mjs';

const PUBLISHED = '2026-12-19';
const num = (x) => x.toLocaleString('en-US');
const P = (x) => `₱${num(x)}`;
const E = GAMES.ez2, S = GAMES.swertres;

export const CATEGORIES = {
  'checking-results': ['Checking Results', 'How to find, read and double-check PCSO results and tickets.'],
  'claiming-prizes': ['Claiming Prizes', 'Where and how to claim EZ2, Swertres and lotto prizes, and what tax applies.'],
  'how-to-play': ['How to Play', 'Rules, bet types and play slips for PCSO games, explained simply.'],
  'odds-and-strategy': ['Odds & Strategy', 'The real odds of PCSO games and what you can — and cannot — control.'],
};

const CLAIM_TABLE = `<div class="table-wrap"><table class="results"><thead><tr><th>Prize</th><th>Where to claim</th></tr></thead><tbody>
<tr><td>Up to ₱10,000</td><td>Any authorised PCSO lotto outlet</td></tr>
<tr><td>Above ₱10,000</td><td>A PCSO branch office, or the PCSO Main Office</td></tr>
<tr><td>Jackpots and the largest prizes</td><td>PCSO Main Office, 2nd floor</td></tr></tbody></table></div>`;
const BRANCH_NOTE = 'PCSO\'s own pages give different upper limits for what a branch office pays out (₱500,000 on the 2D, 3D and 4D game pages; ₱300,000 in the lotto FAQ), so for a large prize call your branch before travelling.';
const TAX = 'Prizes above ₱10,000 are subject to a 20% final tax under the TRAIN Law, deducted when you claim.';
const RG = '<p class="note">Play for fun, with money you can afford to lose. You must be at least 18 to buy a ticket or claim a prize. If gambling stops being fun, stop — and see PCSO\'s Responsible Gaming page.</p>';

/** [slug, category, title, h1, description, html, faq?] */
const ARTICLES = [
  ['how-to-check-ez2-result', 'checking-results', 'How to Check Your EZ2 Result (2D Lotto) — Step by Step', 'How to Check Your EZ2 Result',
    'A step-by-step guide to checking an EZ2 (2D Lotto) ticket: where to find the 2PM, 5PM and 9PM results, how to read straight and rambolito, and what to do next.',
    `<p>Checking an EZ2 ticket takes less than a minute once you know what to look at. This guide walks through it with a real ticket in mind.</p>
<h2>1. Find the draw printed on your ticket</h2>
<p>Every 2D Lotto ticket shows the <b>draw date</b> and the <b>draw time</b> — 2:00 PM, 5:00 PM or 9:00 PM. A ticket only counts for that one draw (or, with Advance Draws, the run of consecutive draws printed on it). Checking it against the wrong draw is the most common mistake people make.</p>
<h2>2. Get the result for that draw</h2>
<ul><li>Today: <a href="/ez2-result-today/">EZ2 result today</a>, or straight to <a href="/ez2-result-2pm/">2PM</a>, <a href="/ez2-result-5pm/">5PM</a> or <a href="/ez2-result-9pm/">9PM</a>.</li>
<li>Yesterday: <a href="/ez2-result-yesterday/">EZ2 result yesterday</a>.</li>
<li>Any earlier date: <a href="/ez2-results-by-date/">EZ2 results by date</a>.</li></ul>
<h2>3. Compare the numbers</h2>
<p>EZ2 results are two numbers from 1 to 31, written with two digits — <b>07-21</b> means 7 then 21.</p>
<ul><li>If your ticket is a <b>straight</b> bet, both numbers must match <b>in the same order</b>. 07-21 wins; 21-07 does not.</li>
<li>If your ticket is marked <b>rambolito</b>, both numbers must match <b>in either order</b>. 07-21 and 21-07 both win.</li></ul>
<h2>4. Work out the prize</h2>
<p>For each ₱10 on the ticket, a straight win pays <b>${P(E.straight)}</b> and a rambolito win pays <b>${P(E.rambolito)}</b>. A ₱20 straight win is ${P(E.straight * 2)}, and so on — the full table is on the <a href="/ez2-prize-list/">EZ2 prize list</a>. Prizes are fixed: they do not shrink when many people win.</p>
<h2>5. Let the checker do it</h2>
<p>The <a href="/ez2-ticket-checker/">EZ2 ticket checker</a> does steps 2 to 4 for you: pick the date and draw time, enter your two numbers and bet type, and it tells you whether you won and how much.</p>
<h2>6. Confirm before you claim</h2>
<p>Our results are cross-checked against two independent sources before they appear, but the outlet terminal is what validates a ticket. If you won, sign the back of the ticket and read <a href="/how-to-claim-ez2-prize/">how to claim an EZ2 prize</a>.</p>`,
    [['Can I check an old EZ2 ticket?', 'Yes — use EZ2 results by date. If an old ticket won, claim it promptly.'],
      ['My numbers match but in the wrong order. Did I win?', 'Only if the ticket is marked rambolito. A straight bet needs the exact order.']]],

  ['how-to-check-swertres-result', 'checking-results', 'How to Check Your Swertres Result (3D Lotto) — Step by Step', 'How to Check Your Swertres Result',
    'How to check a Swertres (3D Lotto) ticket: find the 2PM, 5PM or 9PM draw, read the three digits, tell straight from rambolito 3-way and 6-way, and work out the prize.',
    `<p>A Swertres ticket can win in more ways than an EZ2 ticket, so it pays to know exactly what your ticket says before you compare.</p>
<h2>1. Read your ticket</h2>
<p>Note three things: the <b>draw date and time</b>, your <b>three digits</b>, and whether the bet is <b>straight</b> or <b>rambolito</b>. A rambolito ticket covers every order of your digits — 3 orders if one digit repeats (like 1-2-2), 6 orders if all three differ (like 1-2-3).</p>
<h2>2. Find the result</h2>
<ul><li>Today: <a href="/swertres-result-today/">Swertres result today</a> (or <a href="/3d-result-today/">3D result today</a> — the same game).</li>
<li>Per draw: <a href="/swertres-result-2pm/">2PM</a>, <a href="/swertres-result-5pm/">5PM</a>, <a href="/swertres-result-9pm/">9PM</a>.</li>
<li>Older: <a href="/swertres-result-yesterday/">yesterday</a> or <a href="/swertres-results-by-date/">by date</a>.</li></ul>
<h2>3. Compare</h2>
<p>Suppose the 5PM result is <b>4-1-4</b>.</p>
<ul><li>A straight ticket wins only with 4-1-4 exactly: <b>${P(S.straight)}</b> per ₱10.</li>
<li>A rambolito ticket with 4-4-1 (any order of 4, 4 and 1) wins the 3-way prize: <b>${P(S.rambolito3)}</b> per ₱10.</li>
<li>If the result were 4-1-7, a rambolito ticket with 1-4-7 would win the 6-way prize: <b>${P(S.rambolito6)}</b> per ₱10.</li></ul>
<h2>4. Use the checker</h2>
<p>The <a href="/swertres-ticket-checker/">Swertres ticket checker</a> works out straight, 3-way and 6-way wins automatically.</p>
<h2>5. Next steps</h2>
<p>Full prize amounts for every bet size are on the <a href="/swertres-prize-list/">Swertres prize list</a>. If you won, see <a href="/how-to-claim-swertres-prize/">how to claim a Swertres prize</a>.</p>`,
    [['Is 3D the same as Swertres?', 'Yes. 3D Lotto is PCSO\'s name; Swertres is what most players call it. STL Swer3 is a different, local game.']]],

  ['how-to-check-4d-result', 'checking-results', 'How to Check Your 4D Lotto Result — Prizes & Perm Explained', 'How to Check Your 4D Lotto Result',
    'How to check a PCSO 4D Lotto ticket: when the draw is, how exact-order matching works, the last-3 and last-2 digit prizes, and how Perm and Roll tickets are checked.',
    `<p>4D Lotto is drawn at 9:00 PM every Monday, Wednesday and Friday. The result is four digits, each 0 to 9 — from 0000 to 9999.</p>
<h2>Where to find the result</h2>
<p>See <a href="/4d-lotto-result-today/">4D result today</a> for the latest draw and the last ten, or <a href="/pcso-lotto-results-by-date/">PCSO results by date</a> for any earlier day.</p>
<h2>How 4D prizes are matched</h2>
<p>Every 4D prize is won by matching digits <b>in exact order</b>, counted from the right:</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Your match</th><th>Prize per ₱10</th></tr></thead><tbody>
<tr><td>All 4 digits</td><td>First prize — at least ${P(FACTS['4d'].first)}, shared equally among winners</td></tr>
${FACTS['4d'].tiers.map(([m, p]) => `<tr><td>${m}</td><td>${P(p)}</td></tr>`).join('')}</tbody></table></div>
<p>Example: the result is <b>5-8-7-6</b>. A ticket of 5876 wins the first prize. 1876 matches the last three (876): ${P(FACTS['4d'].tiers[0][1])}. 2276 matches the last two (76): ${P(FACTS['4d'].tiers[1][1])}. 5870 matches the first three but not the end, so it wins nothing.</p>
<h2>Perm and Roll tickets</h2>
<p>A <b>Perm</b> (rambol) ticket is simply several straight plays — one for each arrangement of your digits — so check each arrangement against the result. A <b>Roll 1</b> ticket covers your last three digits with every first digit 0–9; <b>Roll 4</b> covers your first three digits with every last digit 0–9. Each is 10 straight plays.</p>
<h2>The first prize changes</h2>
<p>The 4D first prize is pari-mutuel: the prize pool is divided equally among everyone who matched all four digits, with a guaranteed minimum of ${P(FACTS['4d'].first)} per ₱10. That is why the amount shown with each result differs from draw to draw.</p>`],

  ['how-to-check-6d-result', 'checking-results', 'How to Check Your 6D Lotto Result — Prizes Explained', 'How to Check Your 6D Lotto Result',
    'How to check a PCSO 6D Lotto ticket: draw days, matching the first or last digits in exact order, the five prize tiers and how the first prize carries over.',
    `<p>6D Lotto is drawn at 9:00 PM every Tuesday, Thursday and Saturday. The result is six digits, each from 0 to 9.</p>
<h2>Where to find the result</h2>
<p>The latest draw and the last ten are on <a href="/6d-lotto-result-today/">6D result today</a>; any earlier date is on <a href="/pcso-lotto-results-by-date/">PCSO results by date</a>.</p>
<h2>How 6D prizes work</h2>
<p>6D is unusual: lower prizes are won by matching the <b>first</b> or the <b>last</b> digits of the result, in exact order.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Your match (exact order)</th><th>Prize per ₱10</th></tr></thead><tbody>
<tr><td>All 6 digits</td><td>First prize — at least ${P(FACTS['6d'].first)}</td></tr>
${FACTS['6d'].tiers.map(([m, p]) => `<tr><td>${m}</td><td>${P(p)}</td></tr>`).join('')}</tbody></table></div>
<p>Example: the result is <b>8-3-9-6-4-4</b>. A ticket 839600 matches the first four (8396): ${P(FACTS['6d'].tiers[1][1])}. A ticket 000644 matches the last three (644): ${P(FACTS['6d'].tiers[2][1])}. A ticket 139644 matches the last five (39644): ${P(FACTS['6d'].tiers[0][1])}.</p>
<h2>Why the first prize grows</h2>
<p>When nobody matches all six digits, the first-prize pool is carried forward to the next draw. When several people do, it is split in proportion to their bets — but each is guaranteed at least ${P(FACTS['6d'].first)} per ₱10.</p>`],

  ['how-to-claim-ez2-prize', 'claiming-prizes', 'How to Claim an EZ2 Prize — Where to Go and What to Bring', 'How to Claim an EZ2 Prize',
    'How to claim an EZ2 (2D Lotto) prize: sign your ticket, where prizes up to ₱10,000 and above are paid, the 20% tax, and how to keep a winning ticket safe.',
    `<p>Most EZ2 wins are claimed in minutes at the outlet where you bought the ticket. Here is what to do for every size of prize.</p>
<h2>Before you go</h2>
<ol><li><b>Confirm the win.</b> Check the draw date and time on the ticket against the <a href="/ez2-results-by-date/">result for that draw</a>, or use the <a href="/ez2-ticket-checker/">ticket checker</a>.</li>
<li><b>Sign the back of the ticket.</b> PCSO advises signing a winning ticket before you claim it.</li>
<li><b>Keep it flat, dry and readable.</b> A torn or unreadable ticket may not be validated.</li></ol>
<h2>Where to claim</h2>
${CLAIM_TABLE}
<p>A ₱10 straight win (${P(E.straight)}) or rambolito win (${P(E.rambolito)}) is well under ₱10,000, so it can be paid at any authorised outlet. Bigger bets push the prize higher: ₱30 straight pays ${P(E.straight * 3)}, which must be claimed at a PCSO office. ${BRANCH_NOTE}</p>
<h2>Tax</h2>
<p>${TAX} On a ₱30 straight win of ${P(E.straight * 3)} you would receive ${P(E.straight * 3 * 0.8)}.</p>
<h2>Before going to a PCSO office</h2>
<p>Bring the original signed ticket, and call the branch first to ask which identification they need — requirements can differ for larger claims.</p>
${RG}`,
    [['Can someone else claim my EZ2 prize?', 'Small prizes at an outlet are paid on the ticket. For office claims, ask the branch first what an authorised representative must bring.'],
      ['How much tax is taken from an EZ2 prize?', 'None if the prize is ₱10,000 or less. Above that, 20%.']]],

  ['how-to-claim-swertres-prize', 'claiming-prizes', 'How to Claim a Swertres Prize — Outlets, Branches & Tax', 'How to Claim a Swertres Prize',
    'How to claim a Swertres (3D Lotto) prize: signing the ticket, outlet vs PCSO office, the 20% tax above ₱10,000, and what to bring.',
    `<p>Swertres prizes are fixed amounts, so you know exactly what you are owed before you go. Claiming is the same process as for every PCSO game.</p>
<h2>1. Confirm and sign</h2>
<p>Match your ticket against the <a href="/swertres-results-by-date/">result for its draw</a> (the <a href="/swertres-ticket-checker/">checker</a> handles rambolito 3-way and 6-way for you). Then sign the back of the ticket.</p>
<h2>2. Go to the right place</h2>
${CLAIM_TABLE}
<p>For each ₱10 played, Swertres pays ${P(S.straight)} straight, ${P(S.rambolito3)} rambolito 3-way or ${P(S.rambolito6)} rambolito 6-way. A ₱20 straight win (${P(S.straight * 2)}) is still payable at an outlet; a ₱30 straight win (${P(S.straight * 3)}) goes over ₱10,000 and must be claimed at a PCSO office. ${BRANCH_NOTE}</p>
<h2>3. Tax</h2>
<p>${TAX} A ${P(S.straight * 3)} prize becomes ${P(S.straight * 3 * 0.8)} after tax.</p>
<h2>4. Bring</h2>
<p>The original signed ticket. For office claims, ask the branch which identification to bring.</p>
${RG}`],

  ['how-to-claim-pcso-lotto-prize', 'claiming-prizes', 'How to Claim a PCSO Lotto Prize (6/42 to 6/58, 4D, 6D)', 'How to Claim a PCSO Lotto Prize',
    'How to claim PCSO lotto winnings for 6/58, 6/55, 6/49, 6/45, 6/42, 4D and 6D: where to go, how the 20% tax works, and how jackpots are claimed.',
    `<p>The steps are the same for every PCSO draw game. What changes is where you go, and that depends on the size of the prize.</p>
<h2>First: sign the back of your ticket</h2>
<p>PCSO's own advice for a winning lotto ticket is to sign the back of it first. Keep it flat and dry; a damaged ticket may not validate.</p>
<h2>Where to claim</h2>
${CLAIM_TABLE}
<p>Smaller prizes — such as the ${P(FACTS['642'].cat4)} for matching 3 numbers in Lotto 6/42, or the 4D and 6D lower tiers — are paid at any outlet. ${BRANCH_NOTE}</p>
<h2>Jackpot winners</h2>
<p>Jackpots are claimed at the PCSO Main Office, 2nd floor. Bring the original signed ticket, and contact PCSO beforehand for the identification and documents they will ask for.</p>
<h2>Tax</h2>
<p>${TAX}</p>
<h2>Prize amounts</h2>
<ul>${LOTTO_KEYS.map((k) => `<li><a href="/${LOTTO[k].slug}-result-today/">${LOTTO[k].name}</a> — prize table on its results page</li>`).join('')}</ul>
${RG}`],

  ['how-to-win-ez2', 'odds-and-strategy', 'How to Win EZ2 — What Actually Affects Your Chances', 'How to Win EZ2: The Honest Answer',
    'Can you improve your chances in EZ2? The real odds (1 in 961 straight), what rambolito changes, why patterns and hot numbers don\'t help, and how to play sensibly.',
    `<p>Every "EZ2 winning formula" you will find online has one thing in common: it cannot change the draw. Here is what is actually true.</p>
<h2>The odds</h2>
<p>Each EZ2 number runs from 1 to 31, so there are <b>31 × 31 = 961</b> possible results. A straight bet covers one of them: a <b>1 in 961</b> chance per draw. A rambolito bet on two different numbers covers two results (both orders): <b>1 in 480.5</b>.</p>
<h2>What you get back, on average</h2>
<p>A ₱10 straight bet wins ${P(E.straight)} with probability 1/961, so on average it returns about <b>₱${(E.straight / 961).toFixed(2)}</b> for every ₱10 played. Rambolito pays half as much but covers twice as many results — the same ₱${((E.rambolito * 2) / 961).toFixed(2)}. Whatever you choose, the game keeps roughly 58% of what is played over time. Part of that funds PCSO's charity programs.</p>
<h2>Things that do not help</h2>
<ul><li><b>Hot and cold numbers.</b> The draw has no memory; past results say nothing about the next one. See the <a href="/ez2-hot-numbers/">hot numbers</a> page for the data and why.</li>
<li><b>"Due" numbers.</b> A number absent for 50 draws is exactly as likely as any other in draw 51.</li>
<li><b>Paid prediction groups.</b> Nobody can predict a random draw. Anyone charging for "sure numbers" is selling nothing.</li></ul>
<h2>Things you can control</h2>
<ul><li><b>Straight or rambolito.</b> Same average return; rambolito wins twice as often for half the prize. Pick the experience you prefer.</li>
<li><b>Budget.</b> Decide a fixed amount per day or week before you play.</li>
<li><b>Checking properly.</b> Unclaimed winning tickets are real money lost — check every ticket against the right draw.</li></ul>
${RG}`],

  ['how-to-win-swertres', 'odds-and-strategy', 'How to Win Swertres — The Real Odds and What Helps', 'How to Win Swertres: The Honest Answer',
    'The real odds of winning Swertres (1 in 1,000 straight), how rambolito 3-way and 6-way change them, what the average return is, and which "systems" don\'t work.',
    `<h2>The odds</h2>
<p>Three digits from 0 to 9 give <b>1,000</b> possible results (000 to 999). A straight ticket has a <b>1 in 1,000</b> chance. A rambolito ticket covers more results:</p>
<ul><li>Three different digits (e.g. 1-2-3): 6 orders — <b>1 in ${(1000 / 6).toFixed(1)}</b>, paying ${P(S.rambolito6)} per ₱10.</li>
<li>One repeated digit (e.g. 1-2-2): 3 orders — <b>1 in ${(1000 / 3).toFixed(1)}</b>, paying ${P(S.rambolito3)} per ₱10.</li>
<li>A triple (e.g. 7-7-7) has only one order, so it can only be played straight.</li></ul>
<h2>Average return</h2>
<p>Straight: ${P(S.straight)} × 1/1,000 = <b>₱${(S.straight / 1000).toFixed(2)}</b> back per ₱10 on average. Rambolito 6-way: ${P(S.rambolito6)} × 6/1,000 = ₱${((S.rambolito6 * 6) / 1000).toFixed(2)}. Rambolito 3-way: ${P(S.rambolito3)} × 3/1,000 = ₱${((S.rambolito3 * 3) / 1000).toFixed(2)}. Every bet type returns the same on average, so the choice is about how often you want to win versus how much.</p>
<h2>Swertres pays slightly better than EZ2</h2>
<p>EZ2 returns about ₱${(E.straight / 961).toFixed(2)} per ₱10; Swertres ₱${(S.straight / 1000).toFixed(2)}. The difference is small, but it is real. More in <a href="/ez2-vs-swertres/">EZ2 vs Swertres</a>.</p>
<h2>What does not work</h2>
<p>Digit-sum systems, "mirror" numbers, dream books and hot-digit charts all describe the past or nothing at all. Every Swertres draw is independent. The <a href="/swertres-hot-numbers/">hot numbers</a> page shows the data with that warning attached.</p>
${RG}`],

  ['how-to-choose-ez2-numbers', 'odds-and-strategy', 'How to Choose EZ2 Numbers — Dates, Lucky Pick & Shared Combos', 'How to Choose EZ2 Numbers',
    'Choosing EZ2 numbers: why birthdays work for 1–31, how Lucky Pick works, doubles, and why picking "unpopular" numbers doesn\'t matter in a fixed-prize game.',
    `<p>No way of choosing EZ2 numbers makes them more likely to come out. But some ways are more fun, and a few common beliefs are worth clearing up.</p>
<h2>Dates fit EZ2 perfectly</h2>
<p>Because EZ2 numbers run from 1 to 31, every day of the month is a valid pick. That is why birthdays and anniversaries are so popular — month and day (12-25), or two family members' birth days. Note that months only reach 12, so month-day combinations never use numbers 13–31 in the first position.</p>
<h2>Does it matter if many people pick the same numbers?</h2>
<p>Not in EZ2. In jackpot games like Ultra Lotto, a shared jackpot is split among winners, so avoiding popular numbers can matter. EZ2 prizes are <b>fixed per ticket</b>: ${P(E.straight)} per ₱10 straight, whether one person wins or a thousand. You can see that popular combinations draw far more winners on our <a href="/ez2-result-today/">results pages</a> — the winner count jumps — but each winner still receives the full prize.</p>
<h2>Lucky Pick</h2>
<p>Mark <b>LP</b> on the play slip, or ask the teller, and the terminal chooses your numbers at random. A Lucky Pick is exactly as likely to win as any number you choose yourself.</p>
<h2>Doubles</h2>
<p>A double like 08-08 is one of 31 doubles among 961 possible results, and it can only be played straight. It is no more or less likely than any other single combination.</p>
<h2>Straight or rambolito?</h2>
<p>See <a href="/how-to-play-ez2-rambolito/">how EZ2 rambolito works</a>. In short: same average value, rambolito wins twice as often for half the prize.</p>
${RG}`],

  ['how-to-play-ez2-rambolito', 'how-to-play', 'How to Play EZ2 Rambolito — Cost, Prize & Examples', 'How to Play EZ2 Rambolito',
    'EZ2 rambolito explained: how it covers both orders of your two numbers, the ₱2,000 per ₱10 prize, examples, and when it can\'t be used (doubles).',
    `<p><b>Rambolito</b> is the EZ2 bet that wins whichever way round your two numbers come out.</p>
<h2>How it works</h2>
<p>Mark your two numbers and tick the <b>Rambolito</b> box on the 2D play slip (or tell the teller "rambolito"). If you pick 05-17, you win if the result is <b>05-17 or 17-05</b>.</p>
<h2>The prize</h2>
<p>Rambolito pays <b>${P(E.rambolito)}</b> for every ₱10 played — half the straight prize of ${P(E.straight)}, because it covers two results instead of one.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Bet</th><th>Wins with</th><th>Prize</th></tr></thead><tbody>
<tr><td>₱10 straight 05-17</td><td>05-17 only</td><td>${P(E.straight)}</td></tr>
<tr><td>₱10 rambolito 05-17</td><td>05-17 or 17-05</td><td>${P(E.rambolito)}</td></tr>
<tr><td>₱20 rambolito 05-17</td><td>05-17 or 17-05</td><td>${P(E.rambolito * 2)}</td></tr></tbody></table></div>
<h2>When you can't use rambolito</h2>
<p>A double — both numbers the same, like 09-09 — has only one order, so there is nothing for rambolito to cover. Doubles are played straight.</p>
<h2>Is rambolito better?</h2>
<p>Neither is better on average: straight wins ${P(E.straight)} with a 1 in 961 chance; rambolito wins ${P(E.rambolito)} with a 1 in 480.5 chance. Both return the same over time. Choose rambolito if you prefer winning more often.</p>
<p>See also: <a href="/how-to-play-ez2/">full EZ2 rules</a> · <a href="/ez2-prize-list/">EZ2 prize list</a></p>`],

  ['how-to-play-swertres-rambolito', 'how-to-play', 'How to Play Swertres Rambolito — 3-Way vs 6-Way Explained', 'How to Play Swertres Rambolito',
    'Swertres rambolito explained: 3-way (one repeated digit, ₱1,500) vs 6-way (all different, ₱750) per ₱10, with examples and the triple exception.',
    `<p>A Swertres <b>rambolito</b> bet wins if your three digits come out in any order. How much it pays depends on how many orders your digits have.</p>
<h2>6-way: three different digits</h2>
<p>Pick 1-2-3 and rambolito covers <b>six</b> results: 123, 132, 213, 231, 312, 321. Prize: <b>${P(S.rambolito6)}</b> per ₱10.</p>
<h2>3-way: one digit repeated</h2>
<p>Pick 1-2-2 and rambolito covers <b>three</b> results: 122, 212, 221. Prize: <b>${P(S.rambolito3)}</b> per ₱10.</p>
<h2>Triples</h2>
<p>7-7-7 has only one order, so it can only be played straight (${P(S.straight)} per ₱10).</p>
<h2>Lucky Pick with rambolito</h2>
<p>You can ask for a Lucky Pick on a rambolito bet. PCSO notes that the repeating-digit option does not apply to rambolito Lucky Picks.</p>
<h2>Which is better?</h2>
<p>All three bet types return the same on average (₱4.50 per ₱10). Rambolito 6-way wins six times as often as straight for one-sixth of the prize. See <a href="/how-to-win-swertres/">the odds in detail</a>.</p>
<p>See also: <a href="/how-to-play-swertres/">full Swertres rules</a> · <a href="/swertres-prize-list/">Swertres prize list</a></p>`],

  ['ez2-vs-swertres', 'odds-and-strategy', 'EZ2 vs Swertres — Which PCSO Game Pays Better?', 'EZ2 vs Swertres: Which Pays Better?',
    'EZ2 vs Swertres compared: odds, prizes, average return per ₱10, rambolito options and draw times — with the numbers worked out.',
    `<p>EZ2 (2D) and Swertres (3D) are PCSO's two daily small-prize games, drawn together at 2:00 PM, 5:00 PM and 9:00 PM. They look similar, but the numbers behind them differ.</p>
<div class="table-wrap"><table class="results"><thead><tr><th></th><th>EZ2 (2D)</th><th>Swertres (3D)</th></tr></thead><tbody>
<tr><th scope="row">You pick</th><td>2 numbers, 1–31</td><td>3 digits, 0–9</td></tr>
<tr><th scope="row">Possible results</th><td>961</td><td>1,000</td></tr>
<tr><th scope="row">Straight prize per ₱10</th><td>${P(E.straight)}</td><td>${P(S.straight)}</td></tr>
<tr><th scope="row">Straight odds</th><td>1 in 961</td><td>1 in 1,000</td></tr>
<tr><th scope="row">Rambolito</th><td>${P(E.rambolito)} (2 orders)</td><td>${P(S.rambolito3)} (3 orders) / ${P(S.rambolito6)} (6 orders)</td></tr>
<tr><th scope="row">Average return per ₱10</th><td>₱${(E.straight / 961).toFixed(2)}</td><td>₱${(S.straight / 1000).toFixed(2)}</td></tr></tbody></table></div>
<h2>The verdict</h2>
<p>Swertres gives back a little more on average — about ₱${(S.straight / 1000 - E.straight / 961).toFixed(2)} more per ₱10 — and its 6-way rambolito wins most often of any bet in either game (1 in ${(1000 / 6).toFixed(0)}). EZ2's straight bet is very slightly easier to hit than Swertres straight (1 in 961 vs 1 in 1,000). Neither difference is large: both games keep more than half of what is played.</p>
<h2>Which to play?</h2>
<p>If you like playing dates, EZ2's 1–31 range suits them. If you like frequent small wins, Swertres rambolito 6-way delivers them more often. Either way, set a budget first.</p>
<p>Results: <a href="/ez2-result-today/">EZ2 today</a> · <a href="/swertres-result-today/">Swertres today</a></p>
${RG}`],

  ['pcso-lotto-odds-explained', 'odds-and-strategy', 'PCSO Lotto Odds Explained — 6/42 to 6/58, 4D and 6D', 'PCSO Lotto Odds Explained',
    'The odds of winning every PCSO lotto game: 6/42, 6/45, 6/49, 6/55 and 6/58 jackpots, 4D and 6D first prizes, and EZ2 and Swertres — calculated and compared.',
    `<p>Every PCSO game's odds can be worked out exactly. Here they are, from easiest to hardest.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Game</th><th>Top prize odds (one play)</th></tr></thead><tbody>
<tr><td><a href="/swertres-result-today/">Swertres</a> straight</td><td>1 in 1,000</td></tr>
<tr><td><a href="/ez2-result-today/">EZ2</a> straight</td><td>1 in 961</td></tr>
<tr><td><a href="/4d-lotto-result-today/">4D Lotto</a></td><td>1 in 10,000</td></tr>
<tr><td><a href="/6d-lotto-result-today/">6D Lotto</a></td><td>1 in 1,000,000</td></tr>
${['642', '645', '649', '655', '658'].map((k) => `<tr><td><a href="/${LOTTO[k].slug}-result-today/">${LOTTO[k].name}</a> jackpot</td><td>1 in ${num(FACTS[k].odds)}</td></tr>`).join('')}</tbody></table></div>
<h2>Where the 6/xx odds come from</h2>
<p>In a 6/N game you choose 6 numbers from 1 to N, in any order. The number of possible tickets is "N choose 6". For Lotto 6/42 that is 5,245,786; each extra number in the range adds hundreds of thousands — and near the top, millions — more. Ultra Lotto 6/58 has ${num(FACTS['658'].odds)} combinations — almost eight times as many as 6/42.</p>
<h2>Why bigger games have bigger jackpots</h2>
<p>Because they are harder to win, jackpots roll over more often and grow larger. Ultra Lotto 6/58 starts at ${P(FACTS['658'].minJp)}; Lotto 6/42 at ${P(FACTS['642'].minJp)}.</p>
<h2>Smaller prizes</h2>
<p>Matching 3 of 6 numbers pays a fixed amount — ${['642', '645', '649', '655', '658'].map((k) => `${P(FACTS[k].cat4)} in ${LOTTO[k].short}`).join(', ')}. Matching 4 or 5 pays a share of a prize pool.</p>
<p>Want to cover more combinations in one ticket? See <a href="/pcso-lotto-system-play/">system play</a>.</p>
${RG}`],

  ['pcso-lotto-system-play', 'how-to-play', 'PCSO Lotto System Play — How Many Combinations and the Cost', 'PCSO Lotto System Play Explained',
    'How PCSO lotto system play works: choosing 7 to 12 numbers, how many 6-number combinations each covers, what it costs, and how it changes your odds.',
    `<p>A <b>system play</b> lets you choose more than six numbers on a 6/xx lotto ticket. The terminal then plays every 6-number combination of your numbers as separate plays.</p>
<h2>Combinations and cost</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Numbers chosen</th><th>Combinations played</th><th>Cost at ${P(FACTS['642'].price)} each</th></tr></thead><tbody>
${SYSTEM_PLAYS.map(([n, c]) => `<tr><td>${n}</td><td>${num(c)}</td><td>${P(c * FACTS['642'].price)}</td></tr>`).join('')}</tbody></table></div>
<h2>Does it improve your odds?</h2>
<p>Yes — exactly in proportion to what you pay. A System 7 ticket covers 7 combinations, so its jackpot odds are 7 times better than one play, for 7 times the price. It does not beat the odds; it buys more of them.</p>
<h2>The bonus of overlap</h2>
<p>Because the combinations share numbers, a system ticket that hits the jackpot also wins several lower prizes at the same time, since its other combinations contain 5 or 4 of the winning numbers.</p>
<h2>Which games allow it?</h2>
<p>System play applies to the 6-number jackpot games: ${['658', '655', '649', '645', '642'].map((k) => `<a href="/${LOTTO[k].slug}-result-today/">${LOTTO[k].name}</a>`).join(', ')}.</p>
${RG}`],

  ['how-to-watch-pcso-draw-live', 'checking-results', 'How to Watch the PCSO Draw Live — TV, Facebook & YouTube', 'How to Watch the PCSO Draw Live',
    'Where to watch PCSO lotto draws live: IBC13 and D8TV on TV, and PCSO\'s own livestreams on pcso.gov.ph, Facebook and YouTube, with draw times for every game.',
    `<p>Every PCSO draw is broadcast and streamed live. Here is where and when.</p>
<h2>Where</h2>
<ul><li><b>TV:</b> IBC13 and D8TV.</li>
<li><b>Online:</b> the livestream on pcso.gov.ph, the PCSO Official Facebook page, the PCSO Games Hub Facebook page and the PCSO Official YouTube channel.</li></ul>
<h2>When</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Draw time</th><th>Games</th></tr></thead><tbody>
<tr><td>2:00 PM daily</td><td>EZ2, Swertres</td></tr>
<tr><td>5:00 PM daily</td><td>EZ2, Swertres</td></tr>
<tr><td>9:00 PM daily</td><td>EZ2, Swertres, plus that day's lotto games — see the <a href="/pcso-lotto-schedule-today/">schedule</a></td></tr></tbody></table></div>
<h2>Watch only official channels</h2>
<p>Share pages and groups that re-post draws can get numbers wrong, and some use fake "live" streams to sell predictions. Use the official channels above — or wait a few minutes and check our results, which are published only after two independent sources agree.</p>
<p>Results: <a href="/pcso-lotto-result-today/">all PCSO results today</a></p>`],
];

const artLd = (slug, title, description) => ({ '@context': 'https://schema.org', '@type': 'Article', headline: title, description, datePublished: PUBLISHED, dateModified: PUBLISHED, mainEntityOfPage: `${SITE.origin}/${slug}/`, author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name } });
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const catUrl = (c) => `/blog/category/${c}/`;
const card = ([slug, cat, , h1, description]) => `<li><a href="/${slug}/"><b>${h1}</b></a><br><span class="small">${CATEGORIES[cat][0]} · ${description}</span></li>`;

export function articlePages() {
  const out = ARTICLES.map(([slug, cat, title, h1, description, html, qa]) => {
    const crumbs = [['/', 'Home'], ['/blog/', 'Guides'], [catUrl(cat), CATEGORIES[cat][0]], [`/${slug}/`, h1]];
    const related = ARTICLES.filter((a) => a[1] === cat && a[0] !== slug).slice(0, 4);
    return {
      path: `/${slug}/`, title, description,
      body: `${breadcrumbs(crumbs)}
<article class="prose"><h1>${h1}</h1>
<p class="small muted">Updated ${new Date(`${PUBLISHED}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} · ${CATEGORIES[cat][0]}</p>
${html}
${qa ? `<h2>Questions</h2>${qa.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}` : ''}
</article>
${related.length ? `<section class="prose"><h2>More in ${CATEGORIES[cat][0]}</h2><ul>${related.map(card).join('')}</ul></section>` : ''}`,
      jsonld: [breadcrumbLd(SITE.origin, crumbs), artLd(slug, title, description), ...(qa ? [faqLd(qa)] : [])],
    };
  });
  out.push({
    path: '/blog/', title: `PCSO Lotto Guides — How to Check, Claim & Play`,
    description: 'Plain-English guides to PCSO games: checking EZ2, Swertres, 4D and 6D results, claiming prizes, rambolito, system play and the real odds.',
    body: `${breadcrumbs([['/', 'Home'], ['/blog/', 'Guides']])}
<h1>Guides</h1><p class="lede">Plain-English help with PCSO results, prizes and rules</p>
${Object.entries(CATEGORIES).map(([c, [name, blurb]]) => `<h2><a href="${catUrl(c)}">${name}</a></h2><p>${blurb}</p><ul class="prose">${ARTICLES.filter((a) => a[1] === c).map(card).join('')}</ul>`).join('\n')}
<h2>Basics</h2><ul class="prose"><li><a href="/how-to-play-ez2/">How to play EZ2</a></li><li><a href="/how-to-play-swertres/">How to play Swertres</a></li><li><a href="/prizes-and-claiming/">Prizes and claiming</a></li><li><a href="/draw-schedule/">Draw schedule</a></li><li><a href="/faq/">FAQ</a></li></ul>`,
    jsonld: [breadcrumbLd(SITE.origin, [['/', 'Home'], ['/blog/', 'Guides']])],
  });
  for (const [c, [name, blurb]] of Object.entries(CATEGORIES)) {
    const crumbs = [['/', 'Home'], ['/blog/', 'Guides'], [catUrl(c), name]];
    out.push({ path: catUrl(c), title: `${name} — PCSO Lotto Guides | ${SITE.short}`, description: blurb.length < 70 ? `${blurb} Free, plain-English guides to PCSO games.` : blurb,
      body: `${breadcrumbs(crumbs)}<h1>${name}</h1><p class="lede">${blurb}</p><ul class="prose">${ARTICLES.filter((a) => a[1] === c).map(card).join('')}</ul>`,
      jsonld: [breadcrumbLd(SITE.origin, crumbs)] });
  }
  out.push({ path: '/terms-of-use/', title: `Terms of Use | ${SITE.short}`, description: `The terms for using ${SITE.short}, an independent PCSO results website.`,
    body: `${breadcrumbs([['/', 'Home'], ['/terms-of-use/', 'Terms of Use']])}<h1>Terms of Use</h1><div class="prose">
<p>By using ${SITE.short} you agree to these terms. If you do not agree, please do not use the site.</p>
<h2>An independent website</h2><p>${SITE.short} is not owned by, operated by or affiliated with the Philippine Charity Sweepstakes Office (PCSO). PCSO game names are used only to describe the results we publish.</p>
<h2>Accuracy of results</h2><p>We publish a result only after two independent sources agree on it, and we correct any error we find. Even so, we cannot guarantee that every result, prize amount or winner count is free of error or delay. <b>The official PCSO result and the validation of your ticket at an authorised outlet or PCSO office are final.</b> Always confirm a win there before acting on it.</p>
<h2>No liability</h2><p>To the extent the law allows, we are not liable for any loss arising from your use of the site, including relying on a result, a statistic or a ticket-checker answer.</p>
<h2>Statistics and guides</h2><p>Hot numbers, frequencies and other statistics describe past draws only. They do not predict future results. Our guides are general information, not financial or legal advice.</p>
<h2>Age and responsible play</h2><p>PCSO games are for adults aged 18 and over. Play responsibly.</p>
<h2>Using our content</h2><p>You may link to any page. Please do not copy the site's text or bulk-download its data for republication.</p>
<h2>Changes</h2><p>We may update these terms; the version on this page applies. Questions: see <a href="/contact/">Contact</a>. See also our <a href="/privacy-policy/">Privacy Policy</a> and <a href="/disclaimer/">Disclaimer</a>.</p></div>`,
    jsonld: [] });
  return out;
}
