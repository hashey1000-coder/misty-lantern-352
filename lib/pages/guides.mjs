import { breadcrumbs } from './common.mjs';
import { faqHtml } from './insights.mjs';
import { SITE } from '../html.mjs';

// Facts below were checked on pcso.gov.ph/Games/Lotto/2D.aspx and 3D.aspx on 2026-12-18.
const page = (path, title, h1, description, html) => ({
  path, title, description,
  body: `${breadcrumbs([['/', 'Home'], [path, h1]])}\n<h1>${h1}</h1>\n<div class="prose">${html}</div>`,
});
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });

const CLAIM = `<div class="table-wrap"><table class="results"><thead><tr><th>Prize</th><th>Where to validate and claim</th></tr></thead><tbody>
<tr><td>₱20 up to ₱10,000</td><td>Any authorised PCSO lotto outlet</td></tr>
<tr><td>Above ₱10,000</td><td>PCSO branch office in your area (PCSO's own pages give different upper limits, so call the branch first for a large prize)</td></tr>
<tr><td>Any amount, including jackpots</td><td>PCSO Main Office, 2nd floor</td></tr></tbody></table></div>
<p>Prizes above ₱10,000 are subject to <b>20% tax</b> under the TRAIN Law. You must be at least 18 years old to buy tickets or claim winnings.</p>`;

const FAQ = [
  ['What time is the EZ2 and Swertres draw?', 'Both games are drawn three times a day, every day, at 2:00 PM, 5:00 PM and 9:00 PM Philippine time.'],
  ['How soon are results posted here?', 'Usually within minutes of each draw. A result is only published once it has been confirmed by two independent result sources, so a draw may show as “waiting” briefly.'],
  ['What does TBA mean in the winners column?', 'The number of winners has not been released yet. It is added as soon as it is available; we never estimate it.'],
  ['How much do I win in EZ2?', 'A straight (exact order) win pays ₱4,000 for every ₱10 played. Rambolito pays ₱2,000 for every ₱10 played.'],
  ['How much do I win in Swertres?', 'A straight win pays ₱4,500 for every ₱10 played. Rambolito pays ₱1,500 per ₱10 when the combination has a repeated digit (3-way) or ₱750 per ₱10 when all three digits differ (6-way).'],
  ['Are prizes taxed?', 'Prizes above ₱10,000 are subject to 20% tax under the TRAIN Law. A single ₱10 straight win (₱4,000 or ₱4,500) is below that threshold.'],
  ['Can hot numbers predict the next result?', 'No. Every draw is random and independent. Hot and cold numbers only describe what happened in past draws.'],
  ['Is this the official PCSO website?', `No. ${SITE.short} is an independent results site. Always confirm with PCSO or your outlet before claiming.`],
];

export function guidePages() {
  return [
    page('/how-to-play-ez2/', 'How to Play EZ2 (2D Lotto) — Rules, Bets & Prizes', 'How to Play EZ2 (2D Lotto)',
      'How to play PCSO EZ2 (2D Lotto): pick two numbers from 1 to 31, choose straight or rambolito, play ₱10 to ₱500, and win ₱4,000 per ₱10 in exact order.',
      `<p>EZ2, officially <b>2D Lotto</b>, is drawn three times a day at 2:00 PM, 5:00 PM and 9:00 PM. You choose two numbers, each from <b>1 to 31</b>.</p>
<h2>Step by step</h2>
<ol><li>Get a 2D Lotto playslip at any authorised PCSO outlet.</li><li>Mark two numbers from 1 to 31 — or mark <b>LP</b> (Lucky Pick) to let the terminal choose.</li><li>Mark how much to play per combination: from ₱10 to ₱500 (inclusive of 20% documentary stamp tax).</li><li>Mark <b>Rambolito</b> if you want your two numbers to win in any order.</li><li>Pick the draw — and, if you like, up to six consecutive draws with Advance Draws (₱10 per play per draw).</li><li>Check your ticket's numbers, bet type, amount and draw date before leaving the outlet.</li></ol>
<h2>Prizes</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Bet</th><th>How you win</th><th>Prize per ₱10</th></tr></thead><tbody><tr><td>Straight</td><td>Both numbers in exact order</td><td>₱4,000</td></tr><tr><td>Rambolito</td><td>Both numbers in any order</td><td>₱2,000</td></tr></tbody></table></div>
<p>A double such as 05-05 has only one order, so it can only be played straight.</p>
<p>Check a ticket with the <a href="/ez2-ticket-checker/">EZ2 ticket checker</a> or see <a href="/ez2-result-today/">today's EZ2 result</a>.</p>`),
    page('/how-to-play-swertres/', 'How to Play Swertres (3D Lotto) — Rules, Rambolito & Prizes', 'How to Play Swertres (3D Lotto)',
      'How to play PCSO Swertres (3D Lotto): pick three digits from 0 to 9, play straight or rambolito, and win ₱4,500 per ₱10 in exact order. Rambolito prizes explained.',
      `<p>Swertres, officially <b>3D Lotto</b>, is drawn at 2:00 PM, 5:00 PM and 9:00 PM every day. You pick one digit from <b>0 to 9</b> in each of three columns.</p>
<h2>Step by step</h2>
<ol><li>Get a 3D Lotto playslip at an authorised outlet.</li><li>Mark one digit per column (for example 0-3-8), or mark <b>LP</b> for a Lucky Pick.</li><li>Choose the amount to play — prizes are quoted per ₱10.</li><li>Mark <b>Rambolito</b> to cover every order of your three digits.</li><li>Check the printed ticket before you leave.</li></ol>
<h2>Prizes</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Bet</th><th>Example</th><th>Combinations covered</th><th>Prize per ₱10</th></tr></thead><tbody>
<tr><td>Straight</td><td>1-2-3 drawn as 1-2-3</td><td>1</td><td>₱4,500</td></tr>
<tr><td>Rambolito, 3 different digits</td><td>1-2-3</td><td>6</td><td>₱750</td></tr>
<tr><td>Rambolito, one repeated digit</td><td>1-2-2</td><td>3</td><td>₱1,500</td></tr></tbody></table></div>
<p>Check a ticket with the <a href="/swertres-ticket-checker/">Swertres ticket checker</a> or see <a href="/swertres-result-today/">today's Swertres result</a>.</p>`),
    page('/prizes-and-claiming/', 'EZ2 & Swertres Prizes and How to Claim Your Winnings', 'Prizes & Claiming',
      'EZ2 and Swertres prize amounts per ₱10 play, where to claim (outlet, PCSO branch or main office), the 20% tax on prizes above ₱10,000 and what to bring.',
      `<h2>Prize amounts (per ₱10 play)</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Game</th><th>Straight</th><th>Rambolito</th></tr></thead><tbody><tr><td>EZ2 (2D)</td><td>₱4,000</td><td>₱2,000</td></tr><tr><td>Swertres (3D)</td><td>₱4,500</td><td>₱1,500 (3-way) / ₱750 (6-way)</td></tr></tbody></table></div>
<p>Prizes scale with the amount played: a ₱20 straight EZ2 ticket that wins pays ₱8,000.</p>
<h2>Where to claim</h2>${CLAIM}
<h2>Before you claim</h2>
<ul><li>Confirm the winning numbers with PCSO or the outlet — this site is independent.</li><li>Keep the original ticket undamaged; it is your proof of play.</li><li>Ask PCSO which identification to bring before you travel.</li><li>Claim promptly, and ask PCSO or the outlet about any deadline that applies.</li></ul>`),
    page('/draw-schedule/', 'EZ2 & Swertres Draw Schedule — 2PM, 5PM, 9PM Daily', 'EZ2 & Swertres Draw Schedule',
      'EZ2 (2D) and Swertres (3D) draw schedule: three draws every day at 2PM, 5PM and 9PM Philippine time, with Holy Week suspensions and where to watch the live draw.',
      `<div class="table-wrap"><table class="results"><thead><tr><th>Draw</th><th>Time (PHT)</th><th>Days</th></tr></thead><tbody><tr><td>Afternoon</td><td>2:00 PM</td><td>Every day</td></tr><tr><td>Evening</td><td>5:00 PM</td><td>Every day</td></tr><tr><td>Night</td><td>9:00 PM</td><td>Every day</td></tr></tbody></table></div>
<p>Draws are broadcast live on IBC 13 and D8TV and streamed on PCSO's website, Facebook pages and YouTube channel.</p>
<h2>When there are no draws</h2>
<p>PCSO suspends draws during Holy Week — in 2026 there were no draws from Maundy Thursday to Black Saturday (2–4 April). Other suspensions are announced by PCSO in advance.</p>
<p>Results appear on <a href="/">our homepage</a> shortly after each draw.</p>`),
    { ...page('/faq/', 'EZ2 & Swertres FAQ — Draw Times, Prizes, Results', 'Frequently Asked Questions',
      'Answers to common questions about EZ2 and Swertres: draw times, how fast results are posted, prize amounts, tax on winnings and whether hot numbers can predict a draw.',
      `<p>Tap a question to see the answer. For anything not covered here, see the <a href="/prizes-and-claiming/">prizes and claiming guide</a> or the <a href="/draw-schedule/">draw schedule</a>.</p>\n${faqHtml(FAQ)}`), jsonld: [faqLd(FAQ)] },
    page('/about/', `About ${SITE.name}`, `About ${SITE.name}`,
      `${SITE.name} publishes PCSO EZ2 and Swertres results quickly and accurately, with history, statistics and a free ticket checker. Independent and not affiliated with PCSO.`,
      `<p>${SITE.short} is an independent website that publishes the PCSO EZ2 (2D Lotto) and Swertres (3D Lotto) results for every 2PM, 5PM and 9PM draw, together with full result history, number statistics and a free ticket checker.</p>
<h2>How we publish results</h2><p>Each result is cross-checked between two independent sources before it appears, and published results are never silently changed. Winner counts appear only once released — never estimated.</p>
<h2>Not affiliated with PCSO</h2><p>We are not part of, or endorsed by, the Philippine Charity Sweepstakes Office. Always confirm results with PCSO or an authorised outlet before claiming a prize.</p>`),
    page('/contact/', `Contact ${SITE.name}`, 'Contact Us',
      `Contact ${SITE.name} about a result that looks wrong, a correction, or a question about the website and its PCSO results.`,
      `<p>Spotted a result that doesn't match the official PCSO draw, or have a question about the site? Email <a href="mailto:contact@ez2todayresult.ph">contact@ez2todayresult.ph</a>.</p><p>We cannot help with ticket claims — please contact PCSO or your lotto outlet for those.</p>`),
    page('/privacy-policy/', `Privacy Policy — ${SITE.name}`, 'Privacy Policy',
      `How ${SITE.name} handles your data: no accounts, no personal data collected by the site, and the ticket checker runs entirely in your browser.`,
      `<p>Last updated: 18 December 2026.</p>
<h2>What we collect</h2><p>The site has no accounts or sign-up. The ticket checker runs entirely in your browser — the numbers you enter are never sent to us.</p>
<h2>Server logs</h2><p>Like any website, our hosting provider records standard request logs (IP address, browser, pages requested) for security and to keep the site running.</p>
<h2>Advertising and analytics</h2><p>If we add advertising or analytics, third-party providers may use cookies to measure visits and show ads. This policy will be updated before that happens, and you will be able to manage consent.</p>
<h2>Contact</h2><p>Questions: <a href="mailto:contact@ez2todayresult.ph">contact@ez2todayresult.ph</a>.</p>`),
    page('/disclaimer/', `Disclaimer — ${SITE.name}`, 'Disclaimer',
      `${SITE.name} is an independent results site, not affiliated with PCSO. Results are published with care but must be confirmed with PCSO before claiming.`,
      `<p>${SITE.short} is not affiliated with, endorsed by or connected to the Philippine Charity Sweepstakes Office (PCSO). PCSO, EZ2, 2D Lotto, Swertres and 3D Lotto are names used by PCSO.</p>
<p>Results are cross-checked before publication, but errors are possible. The official PCSO result always prevails — confirm with PCSO or an authorised outlet before claiming or discarding a ticket.</p>
<p>Statistics such as hot and cold numbers describe past draws only. Every draw is random; no number is more likely to be drawn. Play responsibly. Lotto is for adults 18 and over.</p>`),
  ];
}
