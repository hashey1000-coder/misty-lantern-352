import { GAMES } from '../games.mjs';
import { longDate, SLOTS } from '../dates.mjs';
import { peso } from '../render.mjs';
import { breadcrumbs } from './common.mjs';

export function checkerPage(game, ctx) {
  const g = GAMES[game];
  const dates = ctx.dates[game].slice(-60);
  const embedded = Object.fromEntries(dates.map((d) => [d, ctx.data[game][d]]));
  if (ctx.data[game][ctx.today] && !embedded[ctx.today]) embedded[ctx.today] = ctx.data[game][ctx.today];
  const options = [...new Set([ctx.today, ...[...dates].reverse()])].map((d) => `<option value="${d}">${longDate(d)}</option>`).join('');
  const inputs = Array.from({ length: g.size }, (_, i) => `<input class="pick" inputmode="numeric" pattern="[0-9]*" maxlength="${game === 'ez2' ? 2 : 1}" aria-label="${game === 'ez2' ? 'Number' : 'Digit'} ${i + 1}" required>`).join('');
  const other = game === 'ez2' ? 'swertres' : 'ez2';
  return {
    path: `/${game}-ticket-checker/`,
    title: `${g.name} Ticket Checker — Did I Win the ${g.alt}?`,
    description: `Free ${g.name} ticket checker: enter your ${g.size} ${game === 'ez2' ? 'numbers (1–31)' : 'digits (0–9)'}, pick the date and draw time, and see instantly whether you won the straight or rambolito prize.`,
    body: `${breadcrumbs([['/', 'Home'], [`/${game}-ticket-checker/`, `${g.name} Ticket Checker`]])}
<h1>${g.name} Ticket Checker</h1>
<p class="lede">Check a ${g.name} ticket against the last 60 days of draws · <a href="/${other}-ticket-checker/">${GAMES[other].name} checker</a></p>
<form class="checker" data-checker="${game}" data-size="${g.size}" data-min="${g.min}" data-max="${g.max}" novalidate>
  <label>Draw date<select name="date">${options}</select></label>
  <label>Draw time<select name="slot">${SLOTS.map((s, i) => `<option value="${i}">${s.label}</option>`).join('')}</select></label>
  <fieldset><legend>Your ${game === 'ez2' ? 'numbers (1–31)' : 'digits (0–9)'}, in the order on your ticket</legend><div class="picks">${inputs}</div></fieldset>
  <button class="btn" type="submit">Check my ticket</button>
  <output class="verdict" aria-live="polite"></output>
</form>
<script type="application/json" id="draws-${game}">${JSON.stringify(embedded)}</script>
<section class="prose">
<h2>How ${g.name} prizes work</h2>
<p><b>Straight</b>: your ${game === 'ez2' ? 'numbers' : 'digits'} match the draw in exact order — ${peso(g.straight)} for every ₱10 play.</p>
<p><b>Rambolito</b>: the same ${game === 'ez2' ? 'numbers' : 'digits'} in any order — ${game === 'ez2' ? `${peso(g.rambolito)}. A double such as 05-05 can only win straight.` : `${peso(g.rambolito3)} when the winning combination has a repeated digit (3-way) or ${peso(g.rambolito6)} when all three digits differ (6-way).`} Rambolito only pays if you placed a rambolito bet.</p>
<p class="note">This checker is a convenience. Confirm the official result with PCSO or the outlet before claiming. See <a href="/prizes-and-claiming/">how to claim</a>.</p>
</section>`,
  };
}
