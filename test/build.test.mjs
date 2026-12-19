import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../build.mjs';
import { saveGame } from '../lib/store.mjs';
import { loadSourceConfig, secretStrings } from '../lib/source-config.mjs';

const D = (n, w = null) => ({ n, w });
let out, res;
const read = (p) => fs.readFileSync(path.join(out, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(out, p));

before(() => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2b-'));
  const dataDir = path.join(root, 'data'); out = path.join(root, 'dist');
  saveGame('ez2', {
    '2026-12-16': [D([29, 19], 206), D([26, 20], 214), D([20, 23], 248)],
    '2026-12-17': [D([1, 10], 496), D([18, 14], 71), D([13, 18], 561)],
    '2026-12-18': [D([25, 3], 91), D([5, 27], 286), D([2, 29])],
    '2026-12-19': [null, null, null],
  }, dataDir);
  saveGame('swertres', {
    '2026-12-17': [D([8, 1, 0], 478), D([0, 3, 8], 180), D([3, 9, 4], 171)],
    '2026-12-18': [D([6, 1, 7], 443), D([2, 3, 8], 206), D([6, 2, 1], 595)],
  }, dataDir);
  saveGame('lotto-658', { '2026-12-15': { n: [34, 39, 55, 14, 40, 12], jp: 730941675.39, w: 0 }, '2026-12-18': { n: [44, 56, 14, 28, 16, 19], jp: 750630078.9, w: 0 } }, dataDir);
  saveGame('lotto-4d', { '2026-12-18': { n: [5, 9, 0, 6], jp: 109619, w: 9 } }, dataDir);
  res = build({ outDir: out, dataDir, now: new Date('2026-12-18T14:00:00Z') });
});

test('home page exists and shows today', () => {
  const h = read('index.html');
  assert.match(h, /December 18, 2026/);
  assert.match(h, /<title>[^<]*EZ2/);
});
test('EZ2 date page: zero-padded numbers, winners, TBA', () => {
  const h = read('ez2-result-december-18-2026/index.html');
  assert.match(h, />25</); assert.match(h, />03</); assert.match(h, /\b91\b/); assert.match(h, /TBA/);
});
test('Swertres date page keeps the leading zero digit', () => {
  const h = read('swertres-result-december-17-2026/index.html');
  assert.match(h, /data-draw="0-3-8"/);
});
test('no page for a date with no published draws', () => {
  assert.equal(exists('ez2-result-december-19-2026/index.html'), false);
});
test('date page links to previous and next existing dates', () => {
  const h = read('ez2-result-december-17-2026/index.html');
  assert.match(h, /href="\/ez2-result-december-16-2026\/"/);
  assert.match(h, /href="\/ez2-result-december-18-2026\/"/);
});
test('per-game today pages exist', () => {
  assert.ok(exists('ez2-result-today/index.html'));
  assert.ok(exists('swertres-result-today/index.html'));
});
test('canonical URLs and meta description present', () => {
  const h = read('ez2-result-december-18-2026/index.html');
  assert.match(h, /<link rel="canonical" href="https:\/\/ez2todayresult\.ph\/ez2-result-december-18-2026\/">/);
  assert.match(h, /<meta name="description" content="[^"]{50,}">/);
});
test('no source site names anywhere in the output', (t) => {
  let names;
  try { names = secretStrings(loadSourceConfig()).filter((s) => s.includes('.')).map((s) => s.replace(/^https?:\/\//, '').split('/')[0]); } catch { return t.skip('no source config here'); }
  const hosts = [...new Set(names)].map((h) => h.replace(/^www\./, '').split('.')[0].toLowerCase());
  for (const p of res.pages) {
    const h = read(path.join(p, 'index.html')).toLowerCase();
    for (const host of hosts) assert.ok(!h.includes(host), `${p} mentions ${host}`);
  }
});
test('today.json matches data', () => {
  const j = JSON.parse(read('data/today.json'));
  assert.equal(j.date, '2026-12-18');
  assert.deepEqual(j.ez2[0], { n: [25, 3], w: 91 });
  assert.deepEqual(j.swertres[2], { n: [6, 2, 1], w: 595 });
});

test('history, month and hot-number pages exist', () => {
  assert.ok(exists('ez2-result-history/index.html'));
  assert.ok(exists('swertres-result-history/index.html'));
  assert.ok(exists('swertres-result-december-2026/index.html'));
  assert.ok(exists('ez2-hot-numbers/index.html'));
  assert.ok(exists('swertres-hot-numbers/index.html'));
});
test('month page lists only that month and links each date', () => {
  const h = read('ez2-result-december-2026/index.html');
  assert.match(h, /href="\/ez2-result-december-17-2026\/"/);
  assert.doesNotMatch(h, /ez2-result-november-\d/);
});
test('hot numbers page carries the randomness note', () => {
  assert.match(read('ez2-hot-numbers/index.html'), /Statistics of past draws only — every PCSO draw is random\./);
});

test('ticket checker pages embed recent draws as JSON', () => {
  const h = read('ez2-ticket-checker/index.html');
  const m = h.match(/<script type="application\/json" id="draws-ez2">([^<]+)<\/script>/);
  assert.ok(m, 'embedded draws');
  assert.deepEqual(JSON.parse(m[1])['2026-12-18'][0], { n: [25, 3], w: 91 });
  assert.ok(exists('swertres-ticket-checker/index.html'));
});
test('app.js bundles the shared prize logic', () => {
  const js = fs.readdirSync(path.join(out, 'assets')).includes('app.js') && read('assets/app.js');
  assert.match(js, /function checkTicket/);
  assert.doesNotMatch(js, /^export /m);
});

test('guide and legal pages exist', () => {
  for (const p of ['how-to-play-ez2', 'how-to-play-swertres', 'prizes-and-claiming', 'draw-schedule', 'faq', 'about', 'privacy-policy', 'contact', 'disclaimer']) {
    assert.ok(exists(`${p}/index.html`), p);
  }
  assert.match(read('prizes-and-claiming/index.html'), /20% tax/);
});
test('sitemap lists every built page exactly once with absolute URLs', () => {
  const xml = read('sitemap.xml');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(locs).size, locs.length);
  assert.deepEqual([...locs].sort(), res.pages.map((p) => 'https://ez2todayresult.ph' + p).sort());
});
test('robots.txt points at the sitemap', () => {
  assert.match(read('robots.txt'), /Sitemap: https:\/\/ez2todayresult\.ph\/sitemap\.xml/);
});
test('404.html exists and is noindex', () => {
  assert.match(read('404.html'), /noindex/);
});
test('.htaccess: 404, https, no-www, trailing slash, caching', () => {
  const h = read('.htaccess');
  assert.match(h, /ErrorDocument 404 \/404\.html/);
  assert.match(h, /HTTPS/); assert.match(h, /www\\\./);
  assert.match(h, /no-cache/); assert.match(h, /max-age=31536000/);
});

test('other PCSO games: today and history pages with the latest draw', () => {
  const h = read('6-58-ultra-lotto-result-today/index.html');
  assert.match(h, /44-56-14-28-16-19/);
  assert.match(h, /₱750,630,078\.90/);
  assert.match(h, /1 in 40,475,358/);
  assert.ok(exists('6-58-ultra-lotto-result-history/index.html'));
  assert.match(read('4d-lotto-result-today/index.html'), /5-9-0-6/);
  assert.ok(exists('6-55-grand-lotto-result-today/index.html'), 'a game with no data still gets its page');
});

test('PCSO day page lists every game drawn that date', () => {
  const h = read('pcso-lotto-result-december-18-2026/index.html');
  assert.match(h, /Ultra Lotto 6\/58/);
  assert.match(h, /4D Lotto/);
  assert.match(h, /25-03|25<\/span>/);
  assert.ok(exists('pcso-lotto-result-december-15-2026/index.html'));
  assert.ok(!exists('pcso-lotto-result-december-19-2026/index.html'), 'no page for a day with nothing published');
});

test('PCSO hub pages and STL guide exist and are in the sitemap', () => {
  for (const p of ['lotto-result-today', 'pcso-lotto-result-today', 'pcso-winning-numbers-today', 'pcso-lotto-schedule-today', 'pcso-lotto-results-by-date', 'stl-result-today']) {
    assert.ok(exists(`${p}/index.html`), p);
    assert.match(read('sitemap.xml'), new RegExp(`/${p}/<`));
  }
  assert.match(read('stl-result-today/index.html'), /We do not publish STL results/);
});

test('extra EZ2/Swertres pages: per draw time, yesterday, by date, summary, lucky, prizes, guide, 3D', () => {
  for (const g of ['ez2', 'swertres']) {
    for (const p of ['result-2pm', 'result-5pm', 'result-9pm', 'result-yesterday', 'results-by-date', 'result-summary', 'lucky-numbers-today', 'prize-list', 'result-today-guide']) assert.ok(exists(`${g}-${p}/index.html`), `${g}-${p}`);
  }
  assert.match(read('ez2-result-2pm/index.html'), /25-03/);
  assert.match(read('ez2-result-yesterday/index.html'), /01-10/);
  assert.match(read('ez2-prize-list/index.html'), /₱20,000/);
  assert.match(read('ez2-lucky-numbers-today/index.html'), /no such thing/);
  assert.match(read('3d-result-today/index.html'), /3D Lotto and Swertres are the same game/);
});

test('articles, blog index, categories and terms exist; articles carry Article JSON-LD', () => {
  const arts = ['how-to-check-ez2-result', 'how-to-check-swertres-result', 'how-to-check-4d-result', 'how-to-check-6d-result', 'how-to-claim-ez2-prize', 'how-to-claim-swertres-prize', 'how-to-claim-pcso-lotto-prize', 'how-to-win-ez2', 'how-to-win-swertres', 'how-to-choose-ez2-numbers', 'how-to-play-ez2-rambolito', 'how-to-play-swertres-rambolito', 'ez2-vs-swertres', 'pcso-lotto-odds-explained', 'pcso-lotto-system-play', 'how-to-watch-pcso-draw-live'];
  for (const a of arts) { assert.ok(exists(`${a}/index.html`), a); assert.match(read(`${a}/index.html`), /"@type":"Article"/, a); }
  assert.ok(exists('blog/index.html'));
  for (const a of arts) assert.match(read('blog/index.html'), new RegExp(`href="/${a}/"`), `blog lists ${a}`);
  for (const c of ['checking-results', 'claiming-prizes', 'how-to-play', 'odds-and-strategy']) assert.ok(exists(`blog/category/${c}/index.html`), c);
  assert.ok(exists('terms-of-use/index.html'));
});

test('no internal link points at a page that was not built', () => {
  const root = out;
  const broken = new Set();
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === 'index.html') for (const m of fs.readFileSync(p, 'utf8').matchAll(/href="(\/[^"#?]*)"/g)) { const h = m[1]; if (h === '/' || /\.\w+$/.test(h)) continue; if (!fs.existsSync(path.join(root, h, 'index.html'))) broken.add(h); } } };
  walk(root);
  assert.deepEqual([...broken], []);
});
