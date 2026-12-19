import { SITE, layout } from '../html.mjs';
import { dayUrl } from '../render.mjs';
import { pcsoDayUrl } from './lotto.mjs';

export function sitemapXml(pages, ctx) {
  const lastmod = new Map();
  for (const g of Object.keys(ctx.dates)) for (const d of ctx.dates[g]) { lastmod.set(dayUrl(g, d), d); lastmod.set(pcsoDayUrl(d), d); }
  const urls = pages.map((p) => `<url><loc>${SITE.origin}${p}</loc>${lastmod.has(p) ? `<lastmod>${lastmod.get(p)}</lastmod>` : ''}</url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const robotsTxt = () => `User-agent: *\nAllow: /\nDisallow: /data/\n\nSitemap: ${SITE.origin}/sitemap.xml\n`;

export const notFoundHtml = (assets) => layout({
  title: `Page not found — ${SITE.name}`, description: 'This page does not exist.', path: '/404/', robots: 'noindex,follow', assets,
  body: `<h1>Page not found</h1><p class="lede">The page you were looking for doesn't exist. Results for a date appear once that day's first draw is published.</p><p><a class="btn" href="/">Today's results</a> <a class="btn alt" href="/ez2-result-history/">EZ2 history</a></p>`,
});
