import { esc } from './html.mjs';
import { GAMES } from './games.mjs';
import { SLOTS, longDate, weekday, dateSlug } from './dates.mjs';

export const fmtNum = (game, x) => (game === 'ez2' ? String(x).padStart(2, '0') : String(x));
export const combo = (game, draw) => draw.n.map((x) => fmtNum(game, x)).join('-');
export const winners = (draw) => (draw?.w == null ? 'TBA' : draw.w.toLocaleString('en-US'));
export const dayUrl = (game, iso) => `/${game}-result-${dateSlug(iso)}/`;
export const peso = (x) => `₱${x.toLocaleString('en-US')}`;

export function balls(game, draw) {
  if (!draw) return '<span class="balls pending" aria-label="Not yet drawn">' + '<span class="ball q">?</span>'.repeat(GAMES[game].size) + '</span>';
  return `<span class="balls ${game}" data-draw="${draw.n.join('-')}" aria-label="${esc(combo(game, draw))}">${draw.n.map((x) => `<span class="ball">${fmtNum(game, x)}</span>`).join('')}</span>`;
}

/** Status of a slot relative to "now" (minutes since PHT midnight); null `nowMin` = past day. */
export function slotStatus(draw, slotIdx, nowMin) {
  if (draw) return 'done';
  if (nowMin == null) return 'none';
  return nowMin < SLOTS[slotIdx].hour * 60 ? 'upcoming' : 'waiting';
}

const STATUS_TEXT = { upcoming: (s) => `Draw at ${s.label}`, waiting: () => 'Waiting for the official result…', none: () => 'No draw recorded' };

/** Three draw cards for one game/day. */
export function drawCards(game, iso, day, nowMin = null) {
  const g = GAMES[game];
  return `<div class="cards" data-game="${game}" data-date="${iso}">${SLOTS.map((s, i) => {
    const d = day?.[i] ?? null;
    const st = slotStatus(d, i, nowMin);
    return `<article class="card ${st}" data-slot="${i}">
  <header><span class="slot">${s.label}</span><span class="tag">${g.name}</span></header>
  ${balls(game, d)}
  <p class="meta">${d ? `Winners: <b>${winners(d)}</b> · Straight ${peso(g.straight)}` : STATUS_TEXT[st](s)}</p>
</article>`;
  }).join('')}</div>`;
}

/** Results table rows (newest first) for a list of dates. */
export function resultsTable(game, data, dates, { link = true, caption = '' } = {}) {
  const rows = dates.map((iso) => {
    const day = data[iso] || [];
    const cells = SLOTS.map((_, i) => `<td>${day[i] ? `<span class="combo">${combo(game, day[i])}</span><small>${winners(day[i])} winners</small>` : '<span class="muted">—</span>'}</td>`).join('');
    const label = `${weekday(iso).slice(0, 3)}, ${longDate(iso)}`;
    return `<tr><th scope="row">${link ? `<a href="${dayUrl(game, iso)}">${label}</a>` : label}</th>${cells}</tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="results">${caption ? `<caption>${esc(caption)}</caption>` : ''}<thead><tr><th scope="col">Date</th>${SLOTS.map((s) => `<th scope="col">${s.label}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

/** Before today's first result, the most recent results day as full cards (what morning visitors want). */
export function latestBlock(game, ctx) {
  if (ctx.data[game][ctx.today]?.some(Boolean)) return '';
  const prev = ctx.dates[game].filter((d) => d < ctx.today).pop();
  if (!prev) return '';
  return `<div class="latest"><h2 class="sub"><a href="${dayUrl(game, prev)}">Latest results — ${weekday(prev)}, ${longDate(prev)}</a></h2>${drawCards(game, prev, ctx.data[game][prev])}</div>
<h2 class="sub today-h">Today's draws — ${weekday(ctx.today)}, ${longDate(ctx.today)}</h2>`;
}
