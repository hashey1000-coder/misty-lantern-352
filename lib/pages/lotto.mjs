import { fitList } from '../seo.mjs';
// Pages for the seven 9 PM games (6/58 … 4D), the all-games day pages and the PCSO hub pages.
import { esc, SITE } from '../html.mjs';
import { GAMES } from '../games.mjs';
import { LOTTO, LOTTO_KEYS, drawsOn, nextDrawDate } from '../lotto.mjs';
import { FACTS, SYSTEM_PLAYS } from '../lotto-facts.mjs';
import { lottoStats, fmtLotto } from '../lotto-stats.mjs';
import { longDate, weekday, dateSlug, addDays, monthKey, monthName, shortDate, SLOTS } from '../dates.mjs';
import { drawCards, combo, dayUrl, winners } from '../render.mjs';
import { breadcrumbs, breadcrumbLd } from './common.mjs';

export const lottoUrl = (key) => `/${LOTTO[key].slug}-result-today/`;
export const lottoHistoryUrl = (key) => `/${LOTTO[key].slug}-result-history/`;
export const pcsoDayUrl = (iso) => `/pcso-lotto-result-${dateSlug(iso)}/`;

export const peso2 = (x) => (x == null ? '—' : `₱${x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const pesoWhole = (x) => `₱${x.toLocaleString('en-US')}`;
const num = (x) => x.toLocaleString('en-US');
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayShort = (key) => [1, 2, 3, 4, 5, 6, 0].filter((x) => LOTTO[key].days.includes(x)).map((x) => WEEK[x].slice(0, 3)).join(', ');
const dayList = (key) => { const d = [1, 2, 3, 4, 5, 6, 0].filter((x) => LOTTO[key].days.includes(x)).map((x) => WEEK[x]); return `${d.slice(0, -1).join(', ')} and ${d[d.length - 1]}`; };
const prizeName = (key) => (LOTTO[key].digits ? 'first prize' : 'jackpot');
const faqLd = (qa) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
const faqHtml = (qa) => qa.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><div><p>${a}</p></div></details>`).join('\n');

export function lottoBalls(key, draw) {
  const g = LOTTO[key];
  if (!draw) return `<span class="balls lotto pending" aria-label="Not yet drawn">${'<span class="ball q">?</span>'.repeat(g.size)}</span>`;
  return `<span class="balls lotto${g.digits ? ' digits' : ''}" aria-label="${esc(fmtLotto(key, draw))}">${draw.n.map((x) => `<span class="ball">${g.digits ? x : String(x).padStart(2, '0')}</span>`).join('')}</span>`;
}

/** One result card. `pendingText` is used when there is no draw. */
export function lottoCard(key, iso, draw, { pendingText = 'Draw at 9:00 PM', link = true } = {}) {
  const g = LOTTO[key];
  const head = link ? `<a href="${lottoUrl(key)}">${g.name}</a>` : g.name;
  const meta = draw
    ? `${g.digits ? 'First prize' : 'Jackpot'}: <b>${peso2(draw.jp)}</b> · ${g.digits ? 'Winners' : 'Jackpot winners'}: <b>${draw.w == null ? 'TBA' : num(draw.w)}</b>`
    : esc(pendingText);
  return `<article class="card lotto-card ${draw ? 'done' : 'upcoming'}">
  <header><span class="slot">${head}</span><span class="tag">${shortDate(iso)}</span></header>
  ${lottoBalls(key, draw)}
  <p class="meta">${meta}</p>
</article>`;
}

/** Latest published date ≤ today for a game. */
const latestIso = (ctx, key) => ctx.lottoDates[key].filter((d) => d <= ctx.today).pop() ?? null;

function lottoTable(key, ctx, dates) {
  const data = ctx.lotto[key];
  const rows = dates.map((iso) => {
    const d = data[iso];
    return `<tr><th scope="row"><a href="${pcsoDayUrl(iso)}">${weekday(iso).slice(0, 3)}, ${longDate(iso)}</a></th><td><span class="combo">${fmtLotto(key, d)}</span></td><td>${peso2(d.jp)}</td><td>${d.w == null ? 'TBA' : num(d.w)}${!LOTTO[key].digits && d.w > 0 ? ' <span class="won">won</span>' : ''}</td></tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="results"><thead><tr><th scope="col">Draw date</th><th scope="col">Winning numbers</th><th scope="col">${LOTTO[key].digits ? 'First prize' : 'Jackpot'}</th><th scope="col">Winners</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function rulesHtml(key) {
  const g = LOTTO[key], f = FACTS[key];
  if (g.digits) {
    const extra = key === '4d'
      ? `<p>Besides a standard play you can play <b>Perm</b> (rambol), which buys every arrangement of your digits as separate straight plays — 24 plays for four different digits (₱240), 12 for one pair (₱120), 6 for two pairs (₱60) and 4 for three of a kind (₱40). <b>Roll 1</b> and <b>Roll 4</b> let the system fill the first or last digit with 0–9, making 10 plays (₱100).</p>`
      : `<p>If several tickets match all six digits, the first-prize pool is divided among them in proportion to their bets, but each winner is guaranteed at least ${pesoWhole(f.first)} per ₱10. With no first-prize winner, the pool carries forward to the next draw — which is why the 6D first prize in the table above changes from draw to draw.</p>`;
    return `<p>${g.name} is drawn every <b>${dayList(key)}</b> at 9:00 PM. Choose one digit from 0 to 9 for each of the ${g.size} positions (${key === '4d' ? '0000 to 9999' : '000000 to 999999'}), or ask for a Lucky Pick. The minimum play is <b>${pesoWhole(f.price)}</b> per combination, and you may play more. Every prize is won by matching digits <b>in exact order</b>.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Match (exact order)</th><th>Prize per ₱10</th></tr></thead><tbody>
<tr><td>All ${g.size} digits</td><td>First prize — at least ${pesoWhole(f.first)}${key === '4d' ? ', shared equally among the winners' : ''}</td></tr>
${f.tiers.map(([m, p]) => `<tr><td>${m}</td><td>${pesoWhole(p)}</td></tr>`).join('')}</tbody></table></div>
${extra}
<p>The odds of matching all ${g.size} digits with one play are 1 in ${num(10 ** g.size)}.</p>`;
  }
  return `<p>${g.name} is drawn every <b>${dayList(key)}</b> at 9:00 PM. Pick six different numbers from <b>1 to ${g.max}</b> (or ask for a Lucky Pick). One standard play costs <b>${pesoWhole(f.price)}</b>. Match all six, in any order, to win the jackpot. If more than one ticket matches all six, the jackpot is divided equally.</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Numbers matched</th><th>Prize</th></tr></thead><tbody>
<tr><td>6 of 6</td><td>Jackpot — at least ${pesoWhole(f.minJp)}, growing every draw nobody wins</td></tr>
<tr><td>5 of 6</td><td>${pesoWhole(f.cat2)} pool, shared equally by the winning plays</td></tr>
<tr><td>4 of 6</td><td>${pesoWhole(f.cat3)} pool, shared equally by the winning plays</td></tr>
<tr><td>3 of 6</td><td>${pesoWhole(f.cat4)} fixed</td></tr></tbody></table></div>
<p>The odds of matching all six numbers with one play are <b>1 in ${num(f.odds)}</b>. A System play marks more than six numbers and buys every six-number combination inside them: ${SYSTEM_PLAYS.map(([n, c]) => `${n} = ${c} plays`).join(', ')}, each at the standard price.</p>`;
}

export function lottoTodayPage(key, ctx) {
  const g = LOTTO[key], f = FACTS[key];
  const data = ctx.lotto[key];
  const iso = latestIso(ctx, key);
  const draw = iso ? data[iso] : null;
  const st = lottoStats(key, data);
  const scheduledToday = drawsOn(ctx.today).includes(key);
  const todayPending = scheduledToday && !data[ctx.today];
  const next = nextDrawDate(key, todayPending ? ctx.today : addDays(ctx.today, 1));
  const title = `${g.name} Result Today — ${longDate(ctx.today)} Winning Numbers`;
  const description = draw
    ? `${g.name} result, ${longDate(iso)}: ${fmtLotto(key, draw)}; ${prizeName(key)} ${draw.jp == null ? 'TBA' : `₱${num(Math.round(draw.jp))}`}, ${draw.w == null ? 'winners TBA' : `${num(draw.w)} winner${draw.w === 1 ? '' : 's'}`}. Drawn ${dayShort(key)}, 9 PM.`
    : `PCSO ${g.name} results, drawn every ${dayList(key)} at 9 PM.`;
  const cards = `<div class="cards two">${todayPending ? lottoCard(key, ctx.today, null, { pendingText: ctx.nowMin < 21 * 60 ? `Tonight's draw: ${weekday(ctx.today)} 9:00 PM` : 'Drawn at 9:00 PM — waiting for the confirmed result', link: false }) : ''}${draw ? lottoCard(key, iso, draw, { link: false }) : ''}</div>`;
  let latestProse = '';
  if (draw) {
    const won = draw.w > 0;
    latestProse = `<p>The latest ${g.name} draw was on <b>${weekday(iso)}, ${longDate(iso)}</b>. The winning ${g.digits ? 'digits' : 'numbers'} were <b>${fmtLotto(key, draw)}</b>${g.digits ? ' (in this exact order)' : ''}, for a ${prizeName(key)} of <b>${peso2(draw.jp)}</b>.</p>`;
    if (!g.digits) {
      latestProse += won
        ? `<p><b>${num(draw.w)}</b> ticket${draw.w === 1 ? '' : 's'} matched all six numbers${draw.w > 1 ? ' and will share the jackpot equally' : ''}. After a jackpot is won, the next draw starts again from the minimum jackpot of ${pesoWhole(f.minJp)}.</p>`
        : draw.w === 0 ? `<p>Nobody matched all six numbers, so the jackpot rolls over and grows for the next draw${next ? ` on <b>${weekday(next)}, ${longDate(next)}</b>` : ''}.</p>` : '';
    } else if (draw.w != null) {
      latestProse += `<p>${num(draw.w)} winning ticket${draw.w === 1 ? '' : 's'} matched all ${g.size} digits in order.</p>`;
    }
  }
  if (todayPending) latestProse = `<p>${g.name} ${ctx.nowMin < 21 * 60 ? 'is' : 'was'} drawn <b>tonight at 9:00 PM</b>. The result appears here once it has been confirmed by two independent result sources, usually within an hour or two of the draw.</p>` + latestProse;
  else if (next && !(draw && !g.digits && draw.w === 0)) latestProse += `<p>Next draw: <b>${weekday(next)}, ${longDate(next)}, 9:00 PM</b>.</p>`;

  const last10 = ctx.lottoDates[key].filter((d) => d <= ctx.today).slice(-10).reverse();
  const year = st.first?.slice(0, 4) ?? '';
  let statsHtml;
  if (!st.draws) {
    statsHtml = `<p>No ${g.name} draws have been recorded yet.</p>`;
  } else if (g.digits) {
    const top = st.byPos.map((counts, i) => { const best = counts.indexOf(Math.max(...counts)); return `position ${i + 1}: <b>${best}</b> (${counts[best]}×)`; });
    statsHtml = `<p>Across the <b>${st.draws}</b> ${g.name} draws of ${year}, the most frequent digit in each position was ${top.join('; ')}.${st.biggest ? ` The largest first prize was <b>${peso2(st.biggest.jp)}</b> on ${longDate(st.biggest.iso)}.` : ''}</p>`;
  } else {
    const hot = st.hot.slice(0, 6), cold = st.cold.slice(0, 6);
    const chips = (arr, cls) => arr.map(([n, c]) => `<span class="mini ${cls}" title="${c} times">${String(n).padStart(2, '0')}</span>`).join(' ');
    statsHtml = `<ul class="facts">
<li><b>${st.draws}</b> draws so far in ${year}</li>
<li>Jackpot won <b>${st.wins.length}</b> time${st.wins.length === 1 ? '' : 's'} by <b>${st.winners}</b> ticket${st.winners === 1 ? '' : 's'}${st.wins.length ? ` — most recently on <a href="${pcsoDayUrl(st.wins[st.wins.length - 1].iso)}">${longDate(st.wins[st.wins.length - 1].iso)}</a> (${peso2(st.wins[st.wins.length - 1].jp)})` : ''}</li>
<li>${st.sinceWin === 0 ? 'The jackpot was won in the latest draw' : `<b>${st.sinceWin}</b> draw${st.sinceWin === 1 ? '' : 's'} since the jackpot was last won`}</li>
${st.biggest ? `<li>Biggest jackpot of ${year}: <b>${peso2(st.biggest.jp)}</b> on ${longDate(st.biggest.iso)}</li>` : ''}
</ul>
<p>Most drawn numbers in ${year}: ${chips(hot, 'hot')}</p>
<p>Least drawn numbers in ${year}: ${chips(cold, 'cold')}</p>
<p class="note">These are counts of past draws only. Every PCSO draw is random, and a number that came out often is no more or less likely to come out next time.</p>`;
  }
  const qa = [
    [`What time is the ${g.name} draw?`, `${g.name} is drawn at 9:00 PM Philippine time every ${dayList(key)}. It is shown live on PCSO's official channels.`],
    [`What was the last ${g.name} result?`, draw ? `The ${longDate(iso)} draw came out ${fmtLotto(key, draw)}${draw.jp != null ? ` with a ${prizeName(key)} of ${peso2(draw.jp)}.` : `; its ${prizeName(key)} has not been confirmed yet.`}` : 'No result has been published yet.'],
    ...(g.digits ? [
      [`How much is a ${g.name} ticket?`, `The minimum play is ${pesoWhole(f.price)} per combination.`],
      [`How much is the ${g.name} first prize?`, `It varies with sales and the number of winners, with a guaranteed minimum of ${pesoWhole(f.first)} per ₱10 play. The latest first prize was ${draw ? peso2(draw.jp) : '—'}.`],
    ] : [
      [`How much is a ${g.name} ticket?`, `One standard play costs ${pesoWhole(f.price)}.`],
      [`What are the odds of winning the ${g.name} jackpot?`, `1 in ${num(f.odds)} for a single standard play.`],
      [`What is the minimum ${g.name} jackpot?`, `${pesoWhole(f.minJp)} (net of the agent's prize commission), since PCSO raised the minimums on February 1, 2026. It grows every draw that nobody wins.`],
    ]),
    ['Are lotto prizes taxed?', 'Prizes above ₱10,000 are subject to 20% tax under the TRAIN Law.'],
  ];
  const others = LOTTO_KEYS.filter((k) => k !== key).map((k) => `<a href="${lottoUrl(k)}">${LOTTO[k].name}</a>`).join(' · ');
  const crumbs = [['/', 'Home'], ['/lotto-result-today/', 'Lotto Results'], [lottoUrl(key), `${g.name} Result Today`]];
  const body = `${breadcrumbs(crumbs)}
<h1>${g.name} Result Today</h1>
<p class="lede">${weekday(ctx.today)}, ${longDate(ctx.today)} · PCSO ${g.short} · draws ${dayList(key)}, 9:00 PM</p>
${cards}
<section class="prose">
<h2>Latest ${g.name} result</h2>
${latestProse}
</section>
<h2>Last ${last10.length} ${g.name} draws</h2>
${lottoTable(key, ctx, last10)}
<p><a class="btn" href="${lottoHistoryUrl(key)}">All ${year} ${g.name} results</a></p>
<section class="prose">
<h2>${g.name} in ${year}: the numbers</h2>
${statsHtml}
<h2>How ${g.name} works</h2>
${rulesHtml(key)}
<h2>How to claim a ${g.name} prize</h2>
<p>Write your name and sign the back of your winning ticket before claiming. Prizes up to ₱10,000 can be claimed at any authorised lotto outlet or PCSO branch office. Larger prizes are claimed at a PCSO branch office or the PCSO Main Office, and the biggest prizes — including jackpots — are validated and paid at the PCSO Main Office (2nd floor). Prizes above ₱10,000 are taxed 20%. Read the full <a href="/how-to-claim-pcso-lotto-prize/">PCSO lotto claiming guide</a>.</p>
<h2>${g.name} FAQ</h2>
${faqHtml(qa)}
<h2>Other PCSO games</h2>
<p>${others} · <a href="/ez2-result-today/">EZ2</a> · <a href="/swertres-result-today/">Swertres</a></p>
</section>`;
  return { path: lottoUrl(key), title, description, body, jsonld: [faqLd(qa), breadcrumbLd(SITE.origin, crumbs)] };
}

export function lottoHistoryPage(key, ctx) {
  const g = LOTTO[key];
  const dates = ctx.lottoDates[key].filter((d) => d <= ctx.today).reverse();
  const year = dates[dates.length - 1]?.slice(0, 4) ?? '';
  const months = [...new Set(dates.map(monthKey))];
  const st = lottoStats(key, ctx.lotto[key]);
  const sections = months.map((m) => `<h2 id="m-${m}">${monthName(`${m}-01`)} ${m.slice(0, 4)}</h2>${lottoTable(key, ctx, dates.filter((d) => monthKey(d) === m))}`).join('\n');
  const crumbs = [['/', 'Home'], [lottoUrl(key), g.name], [lottoHistoryUrl(key), 'History']];
  const body = `${breadcrumbs(crumbs)}
<h1>${g.name} Results History ${year}</h1>
<p class="lede">All ${st.draws} PCSO ${g.name} draws of ${year}, newest first, with the ${prizeName(key)} and number of winners.</p>
<nav class="month-index" aria-label="Months">${months.map((m) => `<a href="#m-${m}">${monthName(`${m}-01`).slice(0, 3)}</a>`).join('')}</nav>
<section class="prose"><p>${g.digits ? `${g.name} winning digits are listed in the exact order drawn.` : `Jackpot winners are marked in the last column; in ${year} the ${g.name} jackpot was won ${st.wins.length} time${st.wins.length === 1 ? '' : 's'}.`} Tap a date to see every PCSO game drawn that day. For the most recent draw see <a href="${lottoUrl(key)}">${g.name} result today</a>.</p></section>
${sections}`;
  return { path: lottoHistoryUrl(key), title: `${g.name} Results History ${year} — All PCSO ${g.short} Draws`, description: `Complete list of PCSO ${g.name} results for ${year}: winning numbers, ${prizeName(key)} and winners for all ${st.draws} draws.`, body, jsonld: [breadcrumbLd(SITE.origin, crumbs)] };
}

/** Every date that has any published PCSO result (EZ2, Swertres or a 9 PM game). */
export function pcsoDates(ctx) {
  const s = new Set([...ctx.dates.ez2, ...ctx.dates.swertres, ...LOTTO_KEYS.flatMap((k) => ctx.lottoDates[k])]);
  return [...s].filter((d) => d <= ctx.today).sort();
}

export function pcsoDayPage(iso, ctx, all = pcsoDates(ctx)) {
  const idx = all.indexOf(iso), prev = all[idx - 1], next = all[idx + 1];
  const games = drawsOn(iso);
  const isToday = iso === ctx.today;
  const lottoCards = games.map((k) => lottoCard(k, iso, ctx.lotto[k][iso] ?? null, { pendingText: isToday ? 'Draw at 9:00 PM' : 'No result recorded' })).join('');
  const published = games.filter((k) => ctx.lotto[k][iso]);
  const summary = published.map((k) => `${LOTTO[k].short} ${fmtLotto(k, ctx.lotto[k][iso])}`);
  const ez = ctx.data.ez2[iso], sw = ctx.data.swertres[iso];
  const title = fitList(`PCSO Lotto Result ${longDate(iso)} — `, [...games.map((k) => LOTTO[k].short), 'EZ2', 'Swertres']);
  const description = `PCSO lotto results for ${weekday(iso)}, ${longDate(iso)}: ${summary.join('; ') || games.map((k) => LOTTO[k].name).join(', ')}, plus EZ2 and Swertres 2PM, 5PM and 9PM.`;
  const prevOf = (k) => ctx.lottoDates[k].filter((x) => x < iso).pop();
  const jackpotLines = published.map((k) => {
    const d = ctx.lotto[k][iso], g = LOTTO[k];
    const p = prevOf(k), pd = p && ctx.lotto[k][p];
    const move = !g.digits && pd && pd.jp != null && d.jp != null ? (pd.w > 0 ? ` (a new jackpot cycle — the previous draw on ${shortDate(p)} was won)` : d.jp > pd.jp ? ` (up ${peso2(d.jp - pd.jp)} from ${shortDate(p)})` : '') : '';
    if (g.digits) return `<li><b>${g.name}</b>: ${fmtLotto(k, d)} — first prize ${peso2(d.jp)}, ${d.w == null ? 'winners TBA' : `${num(d.w)} winner${d.w === 1 ? '' : 's'}`}</li>`;
    return `<li><b>${g.name}</b>: ${fmtLotto(k, d)} — jackpot ${peso2(d.jp)}${move}, ${d.w == null ? 'winners TBA' : d.w > 0 ? `<b>won by ${num(d.w)} ticket${d.w === 1 ? '' : 's'}</b>` : 'no jackpot winner (rolls over)'}</li>`;
  }).join('');
  const dl = (game, day) => SLOTS.map((s, i) => (day?.[i] ? `${s.short} ${combo(game, day[i])}` : null)).filter(Boolean).join(', ');
  const crumbs = [['/', 'Home'], ['/pcso-lotto-result-today/', 'PCSO Lotto Results'], [pcsoDayUrl(iso), longDate(iso)]];
  const body = `${breadcrumbs(crumbs)}
<h1>PCSO Lotto Result ${longDate(iso)}</h1>
<p class="lede">${weekday(iso)} · ${games.length ? `${games.map((k) => LOTTO[k].name).join(', ')} at 9:00 PM · ` : ''}EZ2 and Swertres at 2PM, 5PM and 9PM</p>
${games.length ? `<h2>9:00 PM lotto draws</h2><div class="cards">${lottoCards}</div>` : ''}
<h2>${ctx.data.ez2[iso] ? `<a href="${dayUrl('ez2', iso)}">EZ2 (2D Lotto)</a>` : 'EZ2 (2D Lotto)'}</h2>
${drawCards('ez2', iso, ez, isToday ? ctx.nowMin : null)}
<h2>${ctx.data.swertres[iso] ? `<a href="${dayUrl('swertres', iso)}">Swertres (3D Lotto)</a>` : 'Swertres (3D Lotto)'}</h2>
${drawCards('swertres', iso, sw, isToday ? ctx.nowMin : null)}
<section class="prose">
<h2>Summary of ${weekday(iso)}'s draws</h2>
${jackpotLines ? `<ul>${jackpotLines}</ul>` : ''}
${ez?.some(Boolean) ? `<p>EZ2 came out ${dl('ez2', ez)}${ez.some((d) => d?.w != null) ? `, with ${ez.filter(Boolean).map((d) => winners(d)).join(' / ')} winners` : ''}.</p>` : ''}
${sw?.some(Boolean) ? `<p>Swertres came out ${dl('swertres', sw)}${sw.some((d) => d?.w != null) ? `, with ${sw.filter(Boolean).map((d) => winners(d)).join(' / ')} winners` : ''}.</p>` : ''}
${games.length ? `<h2>Game rules for ${weekday(iso)}'s draws</h2><ul>${games.map((k) => `<li><a href="${lottoUrl(k)}">${LOTTO[k].name}</a>: ${LOTTO[k].digits ? `${LOTTO[k].size} digits, exact order` : `6 numbers from 1–${LOTTO[k].max}, any order; jackpot odds 1 in ${num(FACTS[k].odds)}`}</li>`).join('')}</ul>` : ''}
<p>Results on this page are published only after two independent result sources agree. Always confirm with PCSO or your outlet before claiming. Prizes above ₱10,000 are taxed 20%; see <a href="/how-to-claim-pcso-lotto-prize/">how to claim a PCSO lotto prize</a>.</p>
</section>
<nav class="pager" aria-label="Other dates">
${prev ? `<a rel="prev" href="${pcsoDayUrl(prev)}">← ${longDate(prev)}</a>` : '<span></span>'}
${next ? `<a rel="next" href="${pcsoDayUrl(next)}">${longDate(next)} →</a>` : '<span></span>'}
</nav>`;
  return { path: pcsoDayUrl(iso), title, description, body, jsonld: [breadcrumbLd(SITE.origin, crumbs)] };
}

/** One row per jackpot game: latest jackpot, won or rolling over, draws since last win, next draw. */
function jackpotTable(ctx) {
  const rows = LOTTO_KEYS.filter((k) => !LOTTO[k].digits).map((k) => {
    const iso = latestIso(ctx, k); if (!iso) return '';
    const d = ctx.lotto[k][iso], st = lottoStats(k, ctx.lotto[k]);
    const next = nextDrawDate(k, drawsOn(ctx.today).includes(k) && !ctx.lotto[k][ctx.today] ? ctx.today : addDays(ctx.today, 1));
    const status = d.w > 0 ? `<span class="won">won ${shortDate(iso)}</span> — resets to ${pesoWhole(FACTS[k].minJp)}` : d.w === 0 ? `rolling over · ${st.sinceWin} draw${st.sinceWin === 1 ? '' : 's'} without a winner` : 'winners TBA';
    return `<tr><th scope="row"><a href="${lottoUrl(k)}">${LOTTO[k].name}</a></th><td>${peso2(d.jp)}</td><td>${status}</td><td>${next ? `${weekday(next).slice(0, 3)} ${shortDate(next)}` : ''}</td></tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="results"><thead><tr><th>Game</th><th>Latest jackpot</th><th>Status</th><th>Next draw</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/** Latest result of every game, as cards. */
function allLatestCards(ctx) {
  return `<div class="cards">${LOTTO_KEYS.map((k) => { const iso = latestIso(ctx, k); return lottoCard(k, iso ?? ctx.today, iso ? ctx.lotto[k][iso] : null); }).join('')}</div>`;
}

function weekTable(ctx) {
  const days = []; for (let i = 0; i < 7; i++) days.push(addDays(ctx.today, -i));
  const rows = days.flatMap((iso) => drawsOn(iso).map((k) => { const d = ctx.lotto[k][iso]; return d ? `<tr><th scope="row"><a href="${pcsoDayUrl(iso)}">${weekday(iso).slice(0, 3)} ${shortDate(iso)}</a></th><td><a href="${lottoUrl(k)}">${LOTTO[k].name}</a></td><td><span class="combo">${fmtLotto(k, d)}</span></td><td>${peso2(d.jp)}</td><td>${d.w == null ? 'TBA' : num(d.w)}</td></tr>` : ''; })).join('');
  return rows ? `<div class="table-wrap"><table class="results"><thead><tr><th>Date</th><th>Game</th><th>Winning numbers</th><th>Jackpot / prize</th><th>Winners</th></tr></thead><tbody>${rows}</tbody></table></div>` : '';
}

function scheduleTable(today) {
  const rows = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const games = LOTTO_KEYS.filter((k) => LOTTO[k].days.includes(d)).map((k) => `<a href="${lottoUrl(k)}">${LOTTO[k].name}</a>`).join(', ');
    const isToday = new Date(`${today}T00:00:00Z`).getUTCDay() === d;
    return `<tr${isToday ? ' class="hl"' : ''}><th scope="row">${WEEK[d]}${isToday ? ' (today)' : ''}</th><td>${games}</td><td>EZ2, Swertres</td></tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="results"><thead><tr><th>Day</th><th>9:00 PM lotto draws</th><th>2PM · 5PM · 9PM</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function hubPages(ctx) {
  const t = ctx.today;
  const todayGames = drawsOn(t);
  const crumbs = (path, label) => [['/', 'Home'], [path, label]];
  const mk = (path, label, title, description, body, extra = []) => ({ path, title, description, body: `${breadcrumbs(crumbs(path, label))}\n${body}`, jsonld: [breadcrumbLd(SITE.origin, crumbs(path, label)), ...extra] });
  const before9 = ctx.nowMin < 21 * 60;
  const yesterday = addDays(t, -1);

  const lottoToday = mk('/lotto-result-today/', 'Lotto Result Today', `Lotto Result Today ${longDate(t)} — All PCSO Lotto Results`,
    `PCSO lotto results today, ${longDate(t)}: latest winning numbers, jackpots and winners for 6/58, 6/55, 6/49, 6/45, 6/42, 6D, 4D, EZ2 and Swertres.`,
    `<h1>Lotto Result Today</h1>
<p class="lede">${weekday(t)}, ${longDate(t)} · ${before9 ? 'Tonight' : 'Drawn tonight'} at 9:00 PM: ${todayGames.map((k) => LOTTO[k].name).join(', ') || 'no major lotto draws'}</p>
<h2>Latest result of every PCSO lotto game</h2>
${allLatestCards(ctx)}
<h2><a href="/ez2-result-today/">EZ2 today</a></h2>
${drawCards('ez2', t, ctx.data.ez2[t], ctx.nowMin)}
<h2><a href="/swertres-result-today/">Swertres today</a></h2>
${drawCards('swertres', t, ctx.data.swertres[t], ctx.nowMin)}
<h2>Jackpots right now</h2>
${jackpotTable(ctx)}
<p class="small">The latest jackpot is the prize of the most recent draw. When nobody wins it, the jackpot grows for the next draw (PCSO adds part of the ticket sales to it).</p>
<section class="prose">
<h2>Which lotto games are drawn today?</h2>
<p>PCSO runs nine number games. EZ2 (2D) and Swertres (3D) are drawn three times every day. The five jackpot games and the 6D and 4D digit games are drawn once, at 9:00 PM, on fixed days of the week. ${todayGames.length ? `On ${weekday(t)}s the 9 PM draws are ${todayGames.map((k) => `<a href="${lottoUrl(k)}">${LOTTO[k].name}</a>`).join(', ')}.` : ''}</p>
<p>Each card above shows that game's most recent draw. Tap a game for its last ten draws, jackpot history, odds and prize table, or see the <a href="/pcso-lotto-schedule-today/">full draw schedule</a>.</p>
<h2>Odds at a glance</h2>
<div class="table-wrap"><table class="results"><thead><tr><th>Game</th><th>Pick</th><th>Jackpot odds (one play)</th><th>Minimum jackpot</th></tr></thead><tbody>${LOTTO_KEYS.filter((k) => !LOTTO[k].digits).map((k) => `<tr><th scope="row"><a href="${lottoUrl(k)}">${LOTTO[k].name}</a></th><td>6 of 1–${LOTTO[k].max}</td><td>1 in ${num(FACTS[k].odds)}</td><td>${pesoWhole(FACTS[k].minJp)}</td></tr>`).join('')}</tbody></table></div>
<p>Smaller number ranges mean better odds but smaller starting jackpots: Lotto 6/42 is about eight times easier to win than Ultra Lotto 6/58, which starts at ${pesoWhole(FACTS['658'].minJp)}. Every standard play costs ${pesoWhole(FACTS['642'].price)}. EZ2 and Swertres pay fixed prizes instead — see the <a href="/ez2-prize-list/">EZ2</a> and <a href="/swertres-prize-list/">Swertres</a> prize lists.</p>
</section>`);

  const pcsoToday = mk('/pcso-lotto-result-today/', 'PCSO Lotto Result Today', fitList(`PCSO Lotto Result Today ${longDate(t)} — `, [...todayGames.map((k) => LOTTO[k].short), 'EZ2', 'Swertres']),
    `PCSO lotto result today, ${weekday(t)} ${longDate(t)}: ${todayGames.map((k) => LOTTO[k].name).join(', ')}${todayGames.length ? ' at 9 PM, ' : ''}EZ2 and Swertres at 2PM, 5PM and 9PM.`,
    `<h1>PCSO Lotto Result Today</h1>
<p class="lede">${weekday(t)}, ${longDate(t)}</p>
${todayGames.length ? `<h2>Tonight's 9:00 PM draws</h2><div class="cards">${todayGames.map((k) => lottoCard(k, t, ctx.lotto[k][t] ?? null, { pendingText: before9 ? 'Draw at 9:00 PM' : 'Waiting for the official result…' })).join('')}</div>` : ''}
<h2>EZ2 (2D Lotto)</h2>
${drawCards('ez2', t, ctx.data.ez2[t], ctx.nowMin)}
<h2>Swertres (3D Lotto)</h2>
${drawCards('swertres', t, ctx.data.swertres[t], ctx.nowMin)}
${before9 && drawsOn(yesterday).some((k) => ctx.lotto[k][yesterday]) ? `<h2>Last night's results — <a href="${pcsoDayUrl(yesterday)}">${longDate(yesterday)}</a></h2><div class="cards">${drawsOn(yesterday).map((k) => lottoCard(k, yesterday, ctx.lotto[k][yesterday] ?? null, { pendingText: 'No result recorded' })).join('')}</div>` : ''}
<h2>This week's 9:00 PM results</h2>
${weekTable(ctx)}
<section class="prose">
<h2>About today's PCSO results</h2>
<p>This page follows one calendar day. EZ2 and Swertres cards fill in after the 2:00 PM, 5:00 PM and 9:00 PM draws, and the major lotto games after 9:00 PM. Every result is checked against two independent result sources before it appears. For any earlier day, open that date from the <a href="/pcso-lotto-results-by-date/">results by date</a> list.</p>
</section>`);

  const rows = [...LOTTO_KEYS.map((k) => { const iso = latestIso(ctx, k); const d = iso && ctx.lotto[k][iso]; return d ? `<tr><th scope="row"><a href="${lottoUrl(k)}">${LOTTO[k].name}</a></th><td><a href="${pcsoDayUrl(iso)}">${shortDate(iso)}</a></td><td><span class="combo">${fmtLotto(k, d)}</span></td><td>${peso2(d.jp)}</td><td>${d.w == null ? 'TBA' : num(d.w)}</td></tr>` : ''; }),
    ...['ez2', 'swertres'].map((game) => { const iso = ctx.dates[game].filter((x) => x <= t).pop(); const day = iso && ctx.data[game][iso]; if (!day) return ''; const i = day.map(Boolean).lastIndexOf(true); return `<tr><th scope="row"><a href="/${game}-result-today/">${GAMES[game].name} ${SLOTS[i].short}</a></th><td><a href="${dayUrl(game, iso)}">${shortDate(iso)}</a></td><td><span class="combo">${combo(game, day[i])}</span></td><td>${pesoWhole(GAMES[game].straight)} per ₱10</td><td>${winners(day[i])}</td></tr>`; })].join('');
  const winning = mk('/pcso-winning-numbers-today/', 'PCSO Winning Numbers Today', `PCSO Winning Numbers Today ${longDate(t)} — All Lotto Games`,
    `PCSO winning numbers today, ${longDate(t)}: the latest winning combination of every lotto game in one table, with jackpot and winners.`,
    `<h1>PCSO Winning Numbers Today</h1>
<p class="lede">The most recent winning combination of every PCSO game, in one table</p>
<div class="table-wrap"><table class="results"><thead><tr><th>Game</th><th>Draw</th><th>Winning numbers</th><th>Jackpot / prize</th><th>Winners</th></tr></thead><tbody>${rows}</tbody></table></div>
<section class="prose">
<h2>Reading the winning numbers</h2>
<p>For the six-number jackpot games (6/42 to 6/58), the order of the numbers does not matter: a ticket wins the jackpot if it holds all six, in any order. For 6D and 4D the order <b>does</b> matter — the digits must match from left to right. For EZ2 and Swertres a straight bet must match the exact order, while a rambolito bet wins in any order.</p>
<p>Numbers are shown in the order they were drawn. Want to know if a ticket won? Use the <a href="/ez2-ticket-checker/">EZ2</a> or <a href="/swertres-ticket-checker/">Swertres</a> ticket checker, or compare a lotto ticket with the game's page.</p>
</section>`);

  const schedule = mk('/pcso-lotto-schedule-today/', 'PCSO Lotto Schedule', `PCSO Lotto Schedule Today (${weekday(t)}) — Draw Days & Times`,
    `PCSO lotto draw schedule: which games are drawn today (${weekday(t)}) and every day of the week. EZ2 and Swertres at 2PM, 5PM, 9PM; jackpot games, 6D and 4D at 9PM.`,
    `<h1>PCSO Lotto Schedule Today</h1>
<p class="lede">${weekday(t)}, ${longDate(t)}</p>
<h2>Today's draws</h2>
<ul class="facts"><li><b>2:00 PM</b> — EZ2, Swertres</li><li><b>5:00 PM</b> — EZ2, Swertres</li><li><b>9:00 PM</b> — EZ2, Swertres${todayGames.length ? `, ${todayGames.map((k) => `<a href="${lottoUrl(k)}">${LOTTO[k].name}</a>`).join(', ')}` : ''}</li></ul>
<h2>Weekly draw schedule</h2>
${scheduleTable(t)}
<section class="prose">
<h2>Notes on the schedule</h2>
<p>All times are Philippine time. The 9:00 PM draws are shown live on PCSO's official TV and online channels. Each game keeps the same three draw days every week, so a game drawn on ${weekday(t)} will be drawn again next ${weekday(t)}.</p>
<p>PCSO occasionally suspends draws — in ${ctx.today.slice(0, 4)} there were no draws from April 2 to April 4 (Holy Week). Suspensions are announced by PCSO; when one happens, results pages simply show no result for those days.</p>
<p>Game rules and odds: ${LOTTO_KEYS.map((k) => `<a href="${lottoUrl(k)}">${LOTTO[k].name}</a>`).join(' · ')} · <a href="/how-to-play-ez2/">EZ2</a> · <a href="/how-to-play-swertres/">Swertres</a>.</p>
</section>`);

  const all = pcsoDates(ctx);
  const byMonth = [...new Set(all.map(monthKey))].reverse().map((m) => `<h2>${monthName(`${m}-01`)} ${m.slice(0, 4)}</h2><p class="date-grid">${all.filter((d) => monthKey(d) === m).reverse().map((d) => `<a href="${pcsoDayUrl(d)}">${shortDate(d)}</a>`).join(' ')}</p>`).join('\n');
  const byDate = mk('/pcso-lotto-results-by-date/', 'PCSO Results by Date', 'PCSO Lotto Results by Date — Every Draw Day', `Find PCSO lotto results for any date: every day's 6/58, 6/55, 6/49, 6/45, 6/42, 6D, 4D, EZ2 and Swertres results, ${all[0] ? longDate(all[0]) : ''} to today.`,
    `<h1>PCSO Lotto Results by Date</h1>
<p class="lede">Pick a date to see every PCSO game drawn that day</p>
<form class="finder" action="/pcso-lotto-results-by-date/" data-finder="pcso"><label>Date <input type="date" name="d" min="${all[0] ?? ''}" max="${t}" required></label><button class="btn" type="submit">Show results</button></form>
${byMonth}`);

  const stl = mk('/stl-result-today/', 'STL Result Today', `STL Result Today ${longDate(t)} — Small Town Lottery Guide`,
    'STL (Small Town Lottery) result today: what STL is, the Pares, Swer2, Swer3 and Swer4 games, draw times, and where to get official STL results for your province.',
    `<h1>STL Result Today</h1>
<p class="lede">${weekday(t)}, ${longDate(t)} · Small Town Lottery</p>
<p class="note">We do not publish STL results. STL is drawn separately in each province and city by different licensed operators, so there is no single national list we can check against two independent sources the way we do for every other result on this site. Use the official channels below.</p>
<section class="prose">
<h2>What is STL?</h2>
<p>The Small Town Lottery (STL) is a PCSO game run locally by Authorized Agent Corporations (AACs), each licensed for a particular province or city. Because every area has its own operator, draws and results differ from place to place — an STL result in Cebu is not the STL result in Pangasinan.</p>
<h2>STL games</h2>
<ul><li><b>Pares</b> — pick two numbers; played mainly in Luzon.</li><li><b>Swer2</b> — a two-digit game.</li><li><b>Swer3</b> — a three-digit game, common in the Visayas and Mindanao.</li><li><b>Swer4</b> — a four-digit game offered in some areas.</li></ul>
<p>Prizes, bet amounts and draw times are set for each area. Ask your local STL agent (kubrador) or outlet which games run in your town.</p>
<h2>Where to get official STL results</h2>
<ul><li>The official pages and posted result boards of the AAC licensed for your province or city.</li><li>Your local STL outlet or agent, where results are posted after every draw.</li><li>The nearest PCSO branch office, which supervises STL in its area.</li></ul>
<h2>STL vs EZ2 and Swertres</h2>
<p>EZ2 (2D) and Swertres (3D) are national PCSO games: one draw, the same result everywhere in the country, three times a day. If you play a national game, see <a href="/ez2-result-today/">EZ2 result today</a> and <a href="/swertres-result-today/">Swertres result today</a>.</p>
</section>`);

  return [lottoToday, pcsoToday, winning, schedule, byDate, stl];
}
