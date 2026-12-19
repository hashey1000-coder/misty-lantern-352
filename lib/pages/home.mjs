import { GAMES } from '../games.mjs';
import { longDate, weekday } from '../dates.mjs';
import { drawCards, resultsTable, latestBlock } from '../render.mjs';
import { timeline } from './today.mjs';
import { homeMore, HOME_QA } from './home-more.mjs';
import { faqLd } from './insights.mjs';

const I = {
  check: '<path d="M4 12l5 5L20 6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  back: '<path d="M9 14l-5-5 5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 01-8 0V4zM5 4h3v3a3 3 0 01-3-3zM19 4h-3v3a3 3 0 003-3zM12 13v4M8 21h8M9 17h6"/>',
  book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/><path d="M8 7h7M8 11h7"/>',
};
const icon = (k) => `<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg></span>`;

function tools(ctx) {
  const lastOf = (game) => { const ds = ctx.dates[game].filter((d) => d <= ctx.today); for (let j = ds.length - 1; j >= 0; j--) { const day = ctx.data[game][ds[j]] || []; for (let i = 2; i >= 0; i--) if (day[i]) return day[i]; } return null; };
  const ez = lastOf('ez2'), sw = lastOf('swertres');
  const jp = Object.entries(ctx.lotto || {}).filter(([k]) => !['6d', '4d'].includes(k)).map(([k, d]) => { const ds = Object.keys(d).filter((x) => x <= ctx.today).sort(); const last = d[ds.at(-1)]; return last?.jp != null ? { k, jp: last.jp } : null; }).filter(Boolean).sort((a, b) => b.jp - a.jp)[0];
  const T = (href, ic, title, text, live) => `<a class="tool" href="${href}">${icon(ic)}<div><b>${title}</b><span>${text}</span>${live ? `<span class="live">${live}</span>` : ''}</div></a>`;
  return `<section class="tools" aria-label="Tools">
${T('/ez2-ticket-checker/', 'check', 'Did I win?', 'Check an EZ2 or Swertres ticket against any draw.', '')}
${T('/ez2-result-yesterday/', 'back', 'Yesterday\'s results', 'All three draws from yesterday, both games.', ez && sw ? `Latest: ${ez.n.map((x) => String(x).padStart(2, '0')).join('-')} · ${sw.n.join('-')}` : '')}
${T('/ez2-results-by-date/', 'cal', 'Results by date', `Every draw since ${longDate(ctx.dates.ez2[0])}.`, '')}
${T('/ez2-hot-numbers/', 'fire', 'Hot &amp; cold numbers', 'What came out most — and what it can\'t tell you.', '')}
${T('/lotto-result-today/', 'trophy', 'Lotto results', '6/58, 6/55, 6/49, 6/45, 6/42, 6D and 4D.', jp ? `Top jackpot ₱${Math.round(jp.jp).toLocaleString('en-US')}` : '')}
${T('/blog/', 'book', 'Guides', 'How to play, check, claim and read the odds.', '')}
</section>`;
}

export function homePage(ctx) {
  const iso = ctx.today;
  const title = `EZ2 Result Today ${longDate(iso)} — Swertres & PCSO 2D/3D`;
  const description = `EZ2 and Swertres results today, ${longDate(iso)}: PCSO 2D and 3D Lotto winning numbers for the 2PM, 5PM and 9PM draws, updated minutes after each draw. History, hot numbers and a free ticket checker.`;
  const block = (game) => {
    const g = GAMES[game];
    const recent = ctx.dates[game].filter((d) => d < iso).slice(-7).reverse();
    return `<section class="game-block" id="${game}">
<h2><a href="/${game}-result-today/">${g.name} Result Today</a> <small>${g.alt}</small></h2>
${latestBlock(game, ctx)}${drawCards(game, iso, ctx.data[game][iso], ctx.nowMin)}
<details class="recent"><summary>${g.name} results — last 7 days</summary>${resultsTable(game, ctx.data[game], recent)}</details>
</section>`;
  };
  const body = `
<section class="hero">
<h1>EZ2 Result Today <span>&amp; Swertres</span></h1>
<p class="lede">${weekday(iso)}, ${longDate(iso)} · PCSO 2D &amp; 3D Lotto · 2PM · 5PM · 9PM</p>
${timeline(ctx.nowMin)}
</section>
<div data-live>
${block('ez2')}
${block('swertres')}
</div>
${tools(ctx)}
<section class="prose">
<h2>About today's EZ2 and Swertres results</h2>
<p>PCSO draws EZ2 (2D Lotto) and Swertres (3D Lotto) every day at 2:00 PM, 5:00 PM and 9:00 PM Philippine time. This page shows each winning combination soon after the official draw and keeps checking automatically while a draw is due. Winner counts are added once PCSO releases them.</p>
<p>New to the games? Read <a href="/how-to-play-ez2/">how to play EZ2</a>, <a href="/how-to-play-swertres/">how to play Swertres</a> and <a href="/prizes-and-claiming/">how to claim a prize</a>.</p>
${homeMore(ctx)}
</section>
`;
  return { path: '/', title, description, body, live: true, jsonld: [faqLd(HOME_QA)] };
}
