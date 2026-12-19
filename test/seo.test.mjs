import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import os from 'node:os';
import { build } from '../build.mjs';

// Builds the real site (real data/) into a temp folder, so it also works on a fresh CI checkout.
const DIST = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2seo-')) + '/';
build({ outDir: DIST });
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function pages() {
  const out = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name === 'index.html') out.push([p.slice(DIST.length - 1).replace(/index\.html$/, ''), fs.readFileSync(p, 'utf8')]); } };
  walk(DIST); return out;
}
const all = pages();
test('the build produced pages', () => assert.ok(all.length > 1000, `${all.length} pages`));

test('every title is 65 characters or fewer', () => {
  const bad = all.map(([p, h]) => [p, unesc(h.match(/<title>(.*?)<\/title>/)[1])]).filter(([, t]) => t.length > 65).map(([p, t]) => `${t.length} ${p}`);
  assert.deepEqual(bad.slice(0, 10), []);
});

test('every meta description is 70–160 characters', () => {
  const bad = all.map(([p, h]) => [p, unesc(h.match(/<meta name="description" content="([^"]*)"/)[1])]).filter(([, d]) => d.length > 160 || d.length < 70).map(([p, d]) => `${d.length} ${p}`);
  assert.deepEqual(bad.slice(0, 10), []);
});

test('every page has og:image and twitter:card', () => {
  assert.deepEqual(all.filter(([, h]) => !h.includes('property="og:image"') || !h.includes('name="twitter:card"')).map(([p]) => p).slice(0, 5), []);
});

test('headings never skip a level inside main', () => {
  const bad = [];
  for (const [p, h] of all) {
    const lv = [...h.match(/<main[^]*<\/main>/)[0].matchAll(/<h([1-6])/g)].map((m) => +m[1]);
    if (lv.some((v, i) => i && v > lv[i - 1] + 1)) bad.push(p);
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

test('descriptions never call our results "official"', () => {
  assert.deepEqual(all.filter(([, h]) => /<meta name="description" content="[^"]*official PCSO/i.test(h)).map(([p]) => p).slice(0, 5), []);
});

test('every page with visible breadcrumbs has one matching BreadcrumbList', () => {
  const bad = [];
  for (const [p, h] of all) {
    const nav = h.match(/<nav class="crumbs"[^]*?<\/nav>/);
    if (!nav) continue;
    const shown = [...nav[0].matchAll(/<li[^>]*>(?:<a[^>]*>)?([^<]*)/g)].map((m) => m[1]);
    const lds = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).flat().filter((x) => x['@type'] === 'BreadcrumbList');
    if (lds.length !== 1 || lds[0].itemListElement.length !== shown.length) bad.push(`${p} ld=${lds.length}`);
  }
  assert.deepEqual(bad.slice(0, 8), []);
});

test('homepage names the site as an Organization with a logo', () => {
  const h = all.find(([p]) => p === '/')[1];
  assert.match(h, /"@type":"Organization"[^]*"logo"/);
  assert.match(h, /<link rel="apple-touch-icon"/);
});

test('every page has a mobile menu button wired to a hidden menu panel', () => {
  const bad = [];
  for (const [p, h] of all) {
    const btn = h.match(/<button[^>]*class="menu-btn"[^>]*>/);
    const ok = btn && /aria-controls="mnav"/.test(btn[0]) && /aria-expanded="false"/.test(btn[0])
      && /<div class="mnav" id="mnav" hidden>/.test(h) && /<html[^>]*>[^]*?<script>document\.documentElement\.classList\.add\('js'\)<\/script>/.test(h);
    if (!ok) bad.push(p);
  }
  assert.deepEqual(bad.slice(0, 5), []);
});

test('the menu panel marks the current page', () => {
  const h = all.find(([p]) => p === '/swertres-result-today/')[1];
  const panel = h.match(/<div class="mnav"[^]*?<\/div>\s*<\/header>/)[0];
  assert.match(panel, /href="\/swertres-result-today\/" aria-current="page"/);
  assert.match(panel, /href="\/6-58-ultra-lotto-result-today\/"/);
});

test('homepage carries the Google Search Console verification tag', () => {
  const h = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  assert.match(h, /<meta name="google-site-verification" content="JbOXB5lHZImGJy6DfQsRwuU9OXNStRZpF0wggVqj9CI" \/>/);
});
