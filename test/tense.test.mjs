import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeContext } from '../build.mjs';
import { hubPages, lottoTodayPage } from '../lib/pages/lotto.mjs';
import { homeMore } from '../lib/pages/home-more.mjs';
import { guideExtra } from '../lib/pages/extra-guides.mjs';

// Saturday 19 Dec 2026: 6/55, 6/42 and 6D are drawn at 9 PM. 6D's result is left out to test "pending" wording.
const at = (pht) => {
  const ctx = makeContext({ now: new Date(`2026-12-19T${pht}:00+08:00`) });
  ctx.lotto['6d'] = { ...ctx.lotto['6d'] }; delete ctx.lotto['6d']['2026-12-19'];
  ctx.lottoDates['6d'] = ctx.lottoDates['6d'].filter((d) => d !== '2026-12-19');
  return ctx;
};
const lede = (ctx) => hubPages(ctx).find((p) => p.path === '/lotto-result-today/').body.match(/<p class="lede">([^<]*)<\/p>/)[1];
const glance = (ctx) => homeMore(ctx).match(/<b>Lotto games[^<]*<\/b>/)[0];

test('before 9 PM the lotto draws are announced for tonight', () => {
  const ctx = at('20:00');
  assert.match(lede(ctx), /· Tonight at 9:00 PM: Grand Lotto 6\/55/);
  assert.equal(glance(ctx), '<b>Lotto games tonight at 9:00 PM:</b>');
  assert.match(lottoTodayPage('6d', ctx).body, /is drawn <b>tonight at 9:00 PM<\/b>/);
});

test('after 9 PM the same lines say the draws have happened', () => {
  const ctx = at('23:00');
  assert.match(lede(ctx), /· Drawn tonight at 9:00 PM: Grand Lotto 6\/55/);
  assert.equal(glance(ctx), '<b>Lotto games drawn tonight at 9:00 PM:</b>');
  const body = lottoTodayPage('6d', ctx).body;
  assert.doesNotMatch(body, /is drawn <b>tonight/);
  assert.match(body, /was drawn <b>tonight at 9:00 PM<\/b>/);
});

test('the watch-live guide switches tense after 9 PM', () => {
  const html = (t) => JSON.stringify(guideExtra('/how-to-watch-pcso-draw-live/', at(t)));
  assert.match(html('20:00'), /the 9:00 PM draws are EZ2/);
  assert.match(html('23:00'), /the 9:00 PM draws were EZ2/);
});

test('the FAQ does not print an empty prize while it is unconfirmed', () => {
  const ctx = makeContext({ now: new Date('2026-12-19T23:00:00+08:00') });
  ctx.lotto['6d'] = { ...ctx.lotto['6d'], '2026-12-19': { n: [7, 3, 8, 7, 2, 1], jp: null, w: null } };
  if (!ctx.lottoDates['6d'].includes('2026-12-19')) ctx.lottoDates['6d'] = [...ctx.lottoDates['6d'], '2026-12-19'];
  const page = JSON.stringify(lottoTodayPage('6d', ctx));
  assert.doesNotMatch(page, /prize of —/);
  assert.match(page, /came out 7-3-8-7-2-1; its first prize has not been confirmed yet/);
});
