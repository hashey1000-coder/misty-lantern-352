import { clampDesc } from './seo.mjs';
import { breadcrumbLd } from './pages/common.mjs';
export const SITE = { origin: 'https://ez2todayresult.ph', name: 'EZ2 Today Result', short: 'EZ2TodayResult.ph' };

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NAV = [
  ['/', 'Today'],
  ['/ez2-result-today/', 'EZ2'],
  ['/swertres-result-today/', 'Swertres'],
  ['/lotto-result-today/', 'Lotto'],
  ['/ez2-result-history/', 'History'],
  ['/ez2-hot-numbers/', 'Hot Numbers'],
  ['/ez2-ticket-checker/', 'Ticket Checker'],
  ['/how-to-play-ez2/', 'How to Play'],
];
// Big shortcut tiles at the top of the phone menu.
const MENU_TILES = [
  ['/', 'Today', 'EZ2 + Swertres'],
  ['/ez2-result-today/', 'EZ2', '2D Lotto'],
  ['/swertres-result-today/', 'Swertres', '3D Lotto'],
  ['/lotto-result-today/', 'Lotto', '6/58 to 6/42, 4D, 6D'],
];
const FOOT = [
  ['EZ2 Results', [['/ez2-result-today/', 'EZ2 Result Today'], ['/ez2-result-history/', 'EZ2 History'], ['/ez2-hot-numbers/', 'EZ2 Hot Numbers'], ['/ez2-ticket-checker/', 'EZ2 Ticket Checker']]],
  ['Swertres Results', [['/swertres-result-today/', 'Swertres Result Today'], ['/swertres-result-history/', 'Swertres History'], ['/swertres-hot-numbers/', 'Swertres Hot Numbers'], ['/swertres-ticket-checker/', 'Swertres Ticket Checker']]],
  ['PCSO Lotto', [['/lotto-result-today/', 'Lotto Result Today'], ['/pcso-lotto-result-today/', 'PCSO Result Today'], ['/6-58-ultra-lotto-result-today/', 'Ultra Lotto 6/58'], ['/6-55-grand-lotto-result-today/', 'Grand Lotto 6/55'], ['/6-49-super-lotto-result-today/', 'Super Lotto 6/49'], ['/6-45-mega-lotto-result-today/', 'Mega Lotto 6/45'], ['/6-42-lotto-result-today/', 'Lotto 6/42'], ['/6d-lotto-result-today/', '6D Lotto'], ['/4d-lotto-result-today/', '4D Lotto'], ['/pcso-lotto-schedule-today/', 'Draw Schedule'], ['/stl-result-today/', 'STL']]],
  ['Guides', [['/how-to-play-ez2/', 'How to Play EZ2'], ['/how-to-play-swertres/', 'How to Play Swertres'], ['/prizes-and-claiming/', 'Prizes & Claiming'], ['/draw-schedule/', 'Draw Schedule'], ['/blog/', 'All Guides'], ['/faq/', 'FAQ']]],
  ['Site', [['/about/', 'About'], ['/contact/', 'Contact'], ['/privacy-policy/', 'Privacy Policy'], ['/disclaimer/', 'Disclaimer'], ['/terms-of-use/', 'Terms of Use']]],
];

/** Full HTML document. `assets` = { css, js } versioned URLs set by build(). */
/** Wrap the leading breadcrumbs + h1 + lede of a page in a styled title band (pages with a .hero keep theirs). */
export function pageHead(body) {
  if (body.includes('class="hero"')) return body;
  const m = body.match(/^\s*((?:<nav class="crumbs"[^]*?<\/nav>\s*)?<h1[^>]*>[^]*?<\/h1>\s*(?:<p class="lede">[^]*?<\/p>)?)/);
  return m ? `<div class="pagehead">${m[1]}</div>${body.slice(m[0].length)}` : body;
}

/** Read the visible breadcrumb trail back out of the page body: [[href, label], …]; last item is the page itself. */
function crumbsFromHtml(body) {
  const nav = body.match(/<nav class="crumbs"[^]*?<\/nav>/);
  if (!nav) return null;
  const items = [...nav[0].matchAll(/<li([^>]*)>(?:<a href="([^"]+)">)?([^<]*)/g)].map((m) => [m[2] || null, unesc(m[3])]);
  return items.length ? items : null;
}
const unesc = (t) => t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export function layout({ title, description: rawDesc, path, body, jsonld = [], assets = {}, robots = 'index,follow' }) {
  const url = SITE.origin + path;
  const description = clampDesc(rawDesc);
  if (process.env.SEO_DEBUG && description !== rawDesc) console.log(`clamped ${path}: ${description}`);
  const cur = (href) => (href === path ? ' aria-current="page"' : '');
  const menu = `<div class="mnav" id="mnav" hidden>
    <nav class="wrap mnav-in" aria-label="Site menu">
      <div class="mnav-tiles">${MENU_TILES.map(([href, label, sub]) => `<a href="${href}"${cur(href)}><b>${label}</b><span>${sub}</span></a>`).join('')}</div>
      <div class="mnav-groups">${FOOT.filter(([h]) => h !== 'Site').map(([h, links]) => `<div><p class="mnav-h">${h}</p><ul>${links.map(([href, l]) => `<li><a href="${href}"${cur(href)}>${l}</a></li>`).join('')}</ul></div>`).join('')}</div>
      <p class="mnav-site">${FOOT.find(([h]) => h === 'Site')[1].map(([href, l]) => `<a href="${href}"${cur(href)}>${l}</a>`).join('')}</p>
    </nav>
  </div>`;
  const nav = NAV.map(([href, label]) => `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const foot = FOOT.map(([h, links]) => `<div><h3>${h}</h3><ul>${links.map(([href, l]) => `<li><a href="${href}">${l}</a></li>`).join('')}</ul></div>`).join('');
  const org = { '@type': 'Organization', '@id': SITE.origin + '/#org', name: SITE.name, url: SITE.origin + '/', logo: { '@type': 'ImageObject', url: SITE.origin + '/icon-512.png', width: 512, height: 512 } };
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.origin + '/', inLanguage: 'en-PH', ...(path === '/' ? { publisher: org } : {}) };
  const hasCrumbLd = jsonld.some((j) => j && j['@type'] === 'BreadcrumbList');
  const crumbs = hasCrumbLd ? null : crumbsFromHtml(body)?.map(([h, n]) => [h || path, n]);
  const ld = [site, ...jsonld, ...(crumbs ? [breadcrumbLd(SITE.origin, crumbs)] : [])]
    .map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en-PH">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add('js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="JbOXB5lHZImGJy6DfQsRwuU9OXNStRZpF0wggVqj9CI" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="en_PH">
<meta property="og:image" content="${SITE.origin}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${SITE.name} — EZ2, Swertres and PCSO lotto results">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE.origin}/og.png">
<meta name="theme-color" content="#0a1f44">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="${assets.css || '/assets/site.css'}">
${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap top-in">
    <a class="logo" href="/"><span class="logo-mark">2D</span><span>EZ2<b>Today</b>Result</span></a>
    <span class="clock" id="phtClock" aria-label="Philippine time">PHT</span>
    <button type="button" class="menu-btn" aria-controls="mnav" aria-expanded="false"><span class="menu-ico" aria-hidden="true"><i></i><i></i><i></i></span><span class="menu-lbl">Menu</span></button>
  </div>
  <nav class="wrap nav" aria-label="Main">${nav}</nav>
  ${menu}
</header>
<main id="main" class="wrap">
${pageHead(body)}
</main>
<footer class="foot">
  <div class="wrap foot-grid">${foot}</div>
  <p class="wrap fine">${SITE.short} is an independent results site and is not affiliated with the Philippine Charity Sweepstakes Office (PCSO). Always confirm winning numbers with PCSO or an authorised outlet before claiming. Play responsibly — 18+ only.</p>
</footer>
${assets.js ? `<script src="${assets.js}" defer></script>` : ''}
</body>
</html>
`;
}
