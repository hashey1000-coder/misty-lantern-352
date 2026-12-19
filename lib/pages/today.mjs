import { GAMES } from '../games.mjs';
import { longDate, weekday } from '../dates.mjs';
import { drawCards, resultsTable, dayUrl, peso, latestBlock, combo, winners } from '../render.mjs';
import { SLOTS, addDays, monthName } from '../dates.mjs';
import { glanceTable, periodStats, periodFacts, faqLd, faqHtml } from './insights.mjs';

export function timeline(nowMin) {
  return `<div class="schedule-bar"><ol class="timeline" data-timeline>${[['2:00 PM', 840], ['5:00 PM', 1020], ['9:00 PM', 1260]].map(([l, m]) => `<li class="${nowMin >= m ? 'past' : ''}">${l}</li>`).join('')}</ol>
<p class="countdown">Next draw in <b id="countdown" data-countdown>--:--:--</b></p></div>`;
}

export function todayPage(game, ctx) {
  const g = GAMES[game];
  const iso = ctx.today;
  const dates = ctx.dates[game];
  const recent = dates.filter((d) => d <= iso).slice(-8).reverse();
  const title = `${g.name} Result Today ${longDate(iso)} — ${g.alt} 2PM, 5PM, 9PM`;
  const todayDay = ctx.data[game][iso];
  const y = addDays(iso, -1), yDay = ctx.data[game][y];
  const monthSt = periodStats(game, ctx.data[game], dates.filter((d) => d.slice(0, 7) === iso.slice(0, 7) && d <= iso));
  const qa = [
    [`What time is the ${g.name} draw today?`, `${g.name} is drawn at 2:00 PM, 5:00 PM and 9:00 PM Philippine time, every day.`],
    [`What is the ${g.name} result today?`, todayDay?.some(Boolean) ? `So far today: ${SLOTS.map((s, i) => (todayDay[i] ? `${s.label} ${combo(game, todayDay[i])}` : null)).filter(Boolean).join(', ')}.` : `${ctx.nowMin < 14 * 60 ? "Today's first draw is at 2:00 PM." : 'Today\'s results appear above as soon as each draw is confirmed.'} ${yDay?.some(Boolean) ? `Yesterday's last result was ${combo(game, yDay.filter(Boolean).pop())}.` : ''}`],
    [`How much is the ${g.name} prize?`, game === 'ez2' ? '₱4,000 for a straight win and ₱2,000 for rambolito, per ₱10 played.' : '₱4,500 for a straight win; rambolito ₱1,500 (3-way) or ₱750 (6-way), per ₱10 played.'],
    [`Why is a ${g.name} draw showing "waiting"?`, 'The draw time has passed and the result is being confirmed. It appears automatically once two independent sources agree.'],
    ['Are the results official?', 'They are the official PCSO winning numbers, collected and cross-checked from two independent sources. This is not a PCSO website, so confirm with PCSO or your outlet before claiming.'],
  ];
  const description = `${g.name} result today, ${weekday(iso)} ${longDate(iso)}: PCSO ${g.alt} winning numbers for the 2PM, 5PM and 9PM draws, with winner counts and the past week.`;
  const body = `
<h1>${g.name} Result Today</h1>
<p class="lede">${weekday(iso)}, ${longDate(iso)} · PCSO ${g.alt} · draws at 2PM, 5PM and 9PM</p>
${latestBlock(game, ctx)}<div data-live>${drawCards(game, iso, ctx.data[game][iso], ctx.nowMin)}</div>
${timeline(ctx.nowMin)}
<section class="prose">
<h2>How the ${g.name} result today is published</h2>
<p>PCSO draws ${g.name} three times a day. Each result appears on this page shortly after the official draw — this page checks for new numbers automatically while a draw is due, so there is no need to refresh. Winner counts are added once PCSO releases them; until then they show as “TBA”.</p>
<p>A ${g.name} straight bet pays <b>${peso(g.straight)}</b> for every ₱10 play. ${game === 'ez2' ? `A rambolito bet pays <b>${peso(g.rambolito)}</b>.` : `Rambolito pays <b>${peso(g.rambolito3)}</b> (3-way) or <b>${peso(g.rambolito6)}</b> (6-way).`} See <a href="/prizes-and-claiming/">prizes and claiming</a>.</p>
</section>
<h2>Latest ${g.name} results</h2>
${resultsTable(game, ctx.data[game], recent)}
<p><a class="btn" href="/${game}-result-history/">Full ${g.name} history →</a> <a class="btn alt" href="/${game}-ticket-checker/">Check my ticket</a></p>
<section class="prose">
${todayDay?.some(Boolean) ? `<h2>Today's ${g.name} results at a glance</h2>${glanceTable(game, todayDay)}` : ''}
${yDay?.some(Boolean) ? `<h2>Yesterday's ${g.name} results</h2><p>${weekday(y)}, ${longDate(y)}: ${SLOTS.map((s, i) => (yDay[i] ? `${s.short} <b>${combo(game, yDay[i])}</b> (${winners(yDay[i])} winners)` : null)).filter(Boolean).join(', ')}. <a href="/${game}-result-yesterday/">More on yesterday's draws</a>.</p>` : ''}
<h2>${g.name} in ${monthName(iso)} so far</h2>
${periodFacts(game, monthSt, `this month`)}
<h2>Draw times</h2>
<p>Each draw has its own page with the last 30 results for that time: <a href="/${game}-result-2pm/">${g.name} 2PM</a>, <a href="/${game}-result-5pm/">${g.name} 5PM</a> and <a href="/${game}-result-9pm/">${g.name} 9PM</a>. Tickets close shortly before each draw at the outlet.</p>
<h2>How ${g.name} works, in brief</h2>
<p>${game === 'ez2' ? 'Pick two numbers from 1 to 31' : 'Pick three digits from 0 to 9'} and bet from ₱10. A <b>straight</b> bet wins when the result matches in exact order; a <b>rambolito</b> bet wins in any order for a smaller prize. Prizes are fixed per ticket — they are not shared, however many people win. Full rules: <a href="/how-to-play-${game}/">how to play ${g.name}</a> · prize amounts for every bet: <a href="/${game}-prize-list/">${g.name} prize list</a>.</p>
<h2>Won? Claiming in short</h2>
<p>Sign the back of your ticket. Prizes up to ₱10,000 are paid at any authorised lotto outlet; larger prizes at a PCSO branch or the Main Office, with 20% tax on amounts above ₱10,000. Step by step: <a href="/how-to-claim-${game}-prize/">how to claim a ${g.name} prize</a>.</p>
<h2>${g.name} result today — FAQ</h2>
${faqHtml(qa)}
</section>
`;
  return { path: `/${game}-result-today/`, title, description, body, live: true, jsonld: [faqLd(qa)] };
}
