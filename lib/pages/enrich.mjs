// Adds long-form sections to hub pages and guides after they are generated.
// Sections go before the page's own FAQ heading when it has one, otherwise at the end.
import * as X from './sections.mjs';
import { faqLd, faqHtml } from './insights.mjs';
import { LOTTO, LOTTO_KEYS } from '../lotto.mjs';
import { ARTICLE_EXTRA } from './article-extra.mjs';
import { hubExtra } from './extra-hubs.mjs';
import { hubMore } from './extra-hubs2.mjs';
import { guideExtra } from './extra-guides.mjs';
import { lottoExtra } from './extra-lotto.mjs';

const join = (...xs) => xs.flat().filter(Boolean).join('\n');

function plan(ctx) {
  const m = {};
  for (const g of ['ez2', 'swertres']) {
    const ld = X.latestDraw(ctx, g);
    m[`/${g}-result-today/`] = { more: join(X.dayStory(g, ctx, ctx.today), X.drawTimesSection(g), X.checkStepsSection(g), X.readResultSection(g, ld), X.prizeSection(g), X.lateSection(g), X.slotCompareSection(g, ctx), X.eveningSection(g), X.rgSection()) };
    m[`/${g}-ticket-checker/`] = { more: join(X.recentListSection(g, ctx), X.checkStepsSection(g), X.drawTimesSection(g), X.lateSection(g), X.readResultSection(g, ld), X.prizeSection(g), X.mistakesSection(g), X.claimSection(g), X.oddsSection(g)), faq: X.gameFaq(g, ['won', 'prize', 'tax', 'double', 'history', 'official']) };
    m[`/${g}-hot-numbers/`] = { more: join(X.gapSection(g, ctx), X.weekdaySection(g, ctx), X.hotHowSection(g), X.pastResultsSection(g, ctx), X.slotCompareSection(g, ctx), X.weekSection(g, ctx), X.oddsSection(g), X.mistakesSection(g), X.rgSection()) };
    m[`/${g}-result-history/`] = { more: join(X.monthStories(g, ctx), X.weekdaySection(g, ctx), X.pastResultsSection(g, ctx), X.slotCompareSection(g, ctx), X.drawTimesSection(g)), faq: X.gameFaq(g, ['history', 'predict', 'tba', 'official']) };
    m[`/how-to-play-${g}/`] = { more: join(X.drawTimesSection(g), X.readResultSection(g, ld), X.oddsSection(g), X.prizeSection(g), X.claimSection(g), X.mistakesSection(g), X.rgSection()), faq: X.gameFaq(g, ['time', 'prize', 'tax', 'double', 'predict', ...(g === 'swertres' ? ['same'] : [])]) };
  }
  m['/prizes-and-claiming/'] = { more: join(X.lottoPrizeOverview(), X.claimSection('ez2'), X.lottoTaxSection(ctx), X.prizeSection('ez2'), X.prizeSection('swertres'), X.oddsSection('ez2'), X.oddsSection('swertres'), X.lottoClaimSection(), X.rgSection()) };
  m['/draw-schedule/'] = { more: join(X.lottoWatchSection('649'), X.lottoWatchSection('6d'), X.drawTimesSection('ez2'), X.checkStepsSection('ez2'), X.weekSection('ez2', ctx), X.mistakesSection('ez2'), X.eveningSection('ez2'), X.lateSection('ez2'), X.slotCompareSection('ez2', ctx)) };
  for (const k of LOTTO_KEYS) {
    m[`/${LOTTO[k].slug}-result-today/`] = { more: join(k === '4d' ? X.fourDPlaySection() : k === '6d' ? X.sixDPlaySection() : X.lottoHowToPlaySection(k), X.lottoWatchSection(k), X.lottoCheckExample(k, ctx), X.lottoOddsTable(k), X.jackpotStory(k, ctx), X.lottoRandomSection(k, ctx), X.lottoClaimSection(), LOTTO[k].digits ? '' : X.lottoTaxSection(ctx), X.rgSection()) };
    m[`/${LOTTO[k].slug}-result-history/`] = { more: join(X.jackpotStory(k, ctx), X.lottoRandomSection(k, ctx), X.lottoOddsTable(k)) };
  }
  const odds = LOTTO_KEYS.filter((k) => !LOTTO[k].digits).map((k) => X.jackpotStory(k, ctx));
  m['/lotto-result-today/'] = { more: join(X.lottoRundown(ctx), X.lottoWhichGameSection(ctx), X.lottoHowToPlaySection(), odds.slice(0, 2), X.lottoCheckExample('658', ctx), X.lottoTaxSection(ctx), X.lottoClaimSection(), X.rgSection()), faq: X.lottoHubFaq() };
  m['/pcso-lotto-result-today/'] = { faq: X.lottoHubFaq(), more: join(X.lottoRundown(ctx), X.eveningSection('ez2'), X.lottoWhichGameSection(ctx), X.lottoHowToPlaySection(), X.lottoCheckExample('655', ctx), X.lottoOddsTable('649'), X.lottoClaimSection(), X.lateSection('ez2'), X.rgSection()) };
  m['/pcso-winning-numbers-today/'] = { faq: X.lottoHubFaq(), more: join(X.lottoRundown(ctx), X.dayStory('ez2', ctx, X.latestDraw(ctx, 'ez2')?.iso), X.lottoPrizeOverview(), X.lottoWhichGameSection(ctx), X.lottoHowToPlaySection(), X.lottoTaxSection(ctx), X.lottoCheckExample('649', ctx), X.readResultSection('ez2', X.latestDraw(ctx, 'ez2')), X.readResultSection('swertres', X.latestDraw(ctx, 'swertres')), X.lottoClaimSection(), X.rgSection()) };
  m['/pcso-lotto-schedule-today/'] = { faq: X.lottoHubFaq(), more: join(X.lottoHowToPlaySection(), X.lottoWhichGameSection(ctx), X.eveningSection('ez2'), X.drawTimesSection('swertres'), X.lottoWatchSection('658'), X.lottoWatchSection('4d'), X.lottoClaimSection()) };
  m['/pcso-lotto-results-by-date/'] = { faq: X.lottoHubFaq(), more: join(X.lottoCheckExample('658', ctx), X.lottoTaxSection(ctx), X.eveningSection('ez2'), odds.slice(2, 4), X.lottoClaimSection()) };
  m['/stl-result-today/'] = { more: join(X.checkStepsSection('swertres'), X.mistakesSection('swertres'), X.drawTimesSection('swertres'), X.oddsSection('swertres'), X.eveningSection('ez2'), X.rgSection()) };
  const A = (slug, more, faq) => { m[`/${slug}/`] = { more: join(ARTICLE_EXTRA[slug] || '', ...more), faq }; };
  for (const g of ['ez2', 'swertres']) {
    const ld = X.latestDraw(ctx, g);
    A(`how-to-check-${g}-result`, [X.drawTimesSection(g), X.readResultSection(g, ld), X.weekSection(g, ctx), X.mistakesSection(g), X.lateSection(g), X.prizeSection(g)], X.gameFaq(g, ['time', 'posted', 'tba', 'history', 'official']));
    A(`how-to-claim-${g}-prize`, [X.prizeSection(g), X.readResultSection(g, ld), X.mistakesSection(g), X.lottoTaxSection(ctx), X.drawTimesSection(g)], X.gameFaq(g, ['tax', 'prize', 'won', 'official']));
    A(`how-to-win-${g}`, [X.oddsSection(g), X.pastResultsSection(g, ctx), X.slotCompareSection(g, ctx), X.mistakesSection(g)], X.gameFaq(g, ['predict', 'prize', 'double', 'official']));
    A(`how-to-play-${g}-rambolito`, [X.readResultSection(g, ld), X.oddsSection(g), X.prizeSection(g), X.checkStepsSection(g), X.mistakesSection(g)], X.gameFaq(g, ['double', 'prize', 'won', 'tax']));
  }
  A('how-to-choose-ez2-numbers', [X.pastResultsSection('ez2', ctx), X.weekSection('ez2', ctx), X.slotCompareSection('ez2', ctx), X.oddsSection('ez2')], X.gameFaq('ez2', ['predict', 'double', 'prize']));
  A('ez2-vs-swertres', [X.oddsSection('ez2'), X.oddsSection('swertres'), X.slotCompareSection('ez2', ctx), X.slotCompareSection('swertres', ctx), X.drawTimesSection('ez2')], [...X.gameFaq('ez2', ['prize', 'time']), ...X.gameFaq('swertres', ['prize', 'same'])]);
  A('how-to-check-4d-result', [X.fourDPlaySection(), X.lottoCheckExample('4d', ctx), X.lottoOddsTable('4d'), X.lottoWatchSection('4d'), X.lottoRandomSection('4d', ctx), X.lottoClaimSection()], X.lottoHubFaq());
  A('how-to-check-6d-result', [X.sixDPlaySection(), X.lottoCheckExample('6d', ctx), X.lottoOddsTable('6d'), X.lottoWatchSection('6d'), X.lottoRandomSection('6d', ctx), X.lottoClaimSection()], X.lottoHubFaq());
  A('how-to-claim-pcso-lotto-prize', [X.lottoPrizeOverview(), X.lottoTaxSection(ctx), X.lottoCheckExample('658', ctx), X.jackpotStory('658', ctx)], X.lottoHubFaq());
  A('pcso-lotto-odds-explained', [X.lottoOddsTable('658'), X.lottoOddsTable('642'), X.lottoWhichGameSection(ctx), X.lottoRandomSection('649', ctx), X.oddsSection('ez2')], X.lottoHubFaq());
  A('pcso-lotto-system-play', [X.lottoHowToPlaySection(), X.lottoOddsTable('649'), X.lottoWhichGameSection(ctx), X.lottoPrizeOverview()], X.lottoHubFaq());
  A('how-to-watch-pcso-draw-live', [X.drawTimesSection('ez2'), X.lottoWatchSection('658'), X.eveningSection('ez2'), X.lateSection('ez2'), X.weekSection('ez2', ctx)], X.lottoHubFaq());
  return m;
}

export function enrich(pages, ctx) {
  const m = plan(ctx);
  for (const p of pages) {
    const own = [hubExtra(p.path, ctx), hubMore(p.path, ctx), guideExtra(p.path, ctx), lottoExtra(p.path, ctx)].join('\n');
    const e = m[p.path] ? { ...m[p.path], more: `${own}\n${m[p.path].more}` } : own.trim() ? { more: own } : null;
    if (!e) continue;
    const hasFaq = (p.jsonld || []).some((j) => j && j['@type'] === 'FAQPage');
    const faq = !hasFaq && e.faq?.length ? e.faq : [];
    const block = `<section class="prose">\n${e.more}\n${faq.length ? `<h2>Frequently asked questions</h2>\n${faqHtml(faq)}` : ''}\n</section>`;
    const at = p.body.search(/<h2>[^<]*(FAQ|[Qq]uestions)[^<]*<\/h2>|<section class="prose"><h2>More in /);
    p.body = at >= 0 ? `${p.body.slice(0, at)}${block}\n${p.body.slice(at)}` : `${p.body}\n${block}`;
    if (faq.length) p.jsonld = [...(p.jsonld || []), faqLd(faq)];
  }
  return pages;
}

/** Page priority for keeping shared sections: lower keeps first. */
const rank = (p) => (/^\/(ez2|swertres)-result-today\/$/.test(p) ? 0 : /^\/how-to-play-(ez2|swertres)\/$/.test(p) ? 1 : /-result-(2|5|9)pm\/$/.test(p) ? 2 : /lotto-result-today\/$/.test(p) && !p.startsWith('/pcso') ? 3 : /(prize-list|ticket-checker)\/$/.test(p) ? 4 : /^\/(pcso-|lotto-|3d-|stl-|draw-schedule|prizes-and)/.test(p) ? 5 : /^\/(how-to|ez2-vs|pcso-lotto-(odds|system))/.test(p) ? 6 : 7);

/** A shared section (identical text) is kept on at most `cap` pages; data-driven sections differ per page and are never dropped. */
export function capShared(pages, cap = 3) {
  const seen = new Map();
  const order = pages.map((p, i) => [rank(p.path), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, i]) => pages[i]);
  const re = /<h2 class="sx">[^]*?(?=<h2|<\/section>|<\/article>)/g;
  for (const p of order) {
    p.body = p.body.replace(re, (chunk) => {
      const key = chunk.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const n = seen.get(key) || 0;
      if (n >= cap) return '';
      seen.set(key, n + 1);
      return chunk;
    });
  }
  return pages;
}
