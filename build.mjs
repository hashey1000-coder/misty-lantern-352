// Static site generator: data/*.json -> dist/. Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadGame, loadLotto } from './lib/store.mjs';
import { LOTTO_KEYS } from './lib/lotto.mjs';
import { lottoTodayPage, lottoHistoryPage, pcsoDayPage, pcsoDates, hubPages } from './lib/pages/lotto.mjs';
import { GAME_KEYS } from './lib/games.mjs';
import { phtToday, PHT_OFFSET_MS } from './lib/dates.mjs';
import { layout } from './lib/html.mjs';
import { homePage } from './lib/pages/home.mjs';
import { todayPage } from './lib/pages/today.mjs';
import { dayPage } from './lib/pages/day.mjs';
import { historyPage, monthPages } from './lib/pages/history.mjs';
import { hotPage } from './lib/pages/hot.mjs';
import { checkerPage } from './lib/pages/checker.mjs';
import { guidePages } from './lib/pages/guides.mjs';
import { extraPages } from './lib/pages/extra.mjs';
import { articlePages } from './lib/pages/articles.mjs';
import { enrich, capShared } from './lib/pages/enrich.mjs';
import { sitemapXml, robotsTxt, notFoundHtml } from './lib/pages/meta.mjs';

const ROOT = import.meta.dirname;

export function makeContext({ dataDir, now = new Date() } = {}) {
  const data = {}, dates = {};
  for (const g of GAME_KEYS) {
    data[g] = loadGame(g, dataDir);
    dates[g] = Object.keys(data[g]).filter((d) => data[g][d]?.some(Boolean)).sort();
  }
  const lotto = loadLotto(dataDir);
  const lottoDates = Object.fromEntries(LOTTO_KEYS.map((k) => [k, Object.keys(lotto[k]).sort()]));
  const pht = new Date(now.getTime() + PHT_OFFSET_MS);
  return { data, dates, lotto, lottoDates, today: phtToday(now), nowMin: pht.getUTCHours() * 60 + pht.getUTCMinutes(), now };
}

export function collectPages(ctx) {
  const pages = [homePage(ctx)];
  for (const g of GAME_KEYS) {
    pages.push(todayPage(g, ctx));
    for (const iso of ctx.dates[g]) pages.push(dayPage(g, iso, ctx));
    if (!ctx.dates[g].length) continue;
    pages.push(historyPage(g, ctx), ...monthPages(g, ctx), hotPage(g, ctx), checkerPage(g, ctx));
  }
  for (const k of LOTTO_KEYS) pages.push(lottoTodayPage(k, ctx), lottoHistoryPage(k, ctx));
  const all = pcsoDates(ctx);
  for (const iso of all) pages.push(pcsoDayPage(iso, ctx, all));
  pages.push(...hubPages(ctx), ...extraPages(ctx));
  pages.push(...guidePages(), ...articlePages());
  return capShared(enrich(pages, ctx));
}

function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

const versioned = (file, url) => (fs.existsSync(file) ? `${url}?v=${crypto.createHash('md5').update(fs.readFileSync(file)).digest('hex').slice(0, 10)}` : null);

/** Fingerprint of every published result (EZ2, Swertres and all lotto games). The update workflow
 *  deploys whenever the live site's fingerprint differs from the build's. Keys are sorted so the
 *  same data always gives the same value. */
export function dataVersion(ctx) {
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
  const all = {
    ...Object.fromEntries(GAME_KEYS.map((g) => [g, sorted(ctx.data[g])])),
    ...Object.fromEntries(LOTTO_KEYS.map((k) => [`lotto-${k}`, sorted(ctx.lotto[k])])),
  };
  return crypto.createHash('sha256').update(JSON.stringify(sorted(all))).digest('hex').slice(0, 12);
}

export function build({ outDir = path.join(ROOT, 'dist'), dataDir, now = new Date() } = {}) {
  const ctx = makeContext({ dataDir, now });
  fs.rmSync(outDir, { recursive: true, force: true });
  copyDir(path.join(ROOT, 'static'), outDir);
  copyDir(path.join(ROOT, 'assets'), path.join(outDir, 'assets'));
  const appJs = path.join(outDir, 'assets/app.js');
  const prize = fs.readFileSync(path.join(ROOT, 'lib/prize.mjs'), 'utf8').replace(/^export /gm, '');
  fs.writeFileSync(appJs, `(function(){\n${prize}\n${fs.readFileSync(appJs, 'utf8')}\n})();\n`);
  const assets = { css: versioned(path.join(outDir, 'assets/site.css'), '/assets/site.css'), js: versioned(appJs, '/assets/app.js') };
  const pages = collectPages(ctx);
  for (const p of pages) {
    const file = path.join(outDir, p.path, 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, p.raw ?? layout({ ...p, assets }));
  }
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml(pages.map((p) => p.path), ctx));
  fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt());
  fs.writeFileSync(path.join(outDir, '404.html'), notFoundHtml(assets));
  fs.mkdirSync(path.join(outDir, 'data'), { recursive: true });
  const today = Object.fromEntries(GAME_KEYS.map((g) => [g, ctx.data[g][ctx.today] ?? null]));
  fs.writeFileSync(path.join(outDir, 'data/today.json'), JSON.stringify({ date: ctx.today, v: dataVersion(ctx), ...today, updated: now.toISOString() }));
  return { pages: pages.map((p) => p.path), ctx };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t = Date.now();
  const r = build();
  console.log(`built ${r.pages.length} pages in ${Date.now() - t} ms (today ${r.ctx.today})`);
}
