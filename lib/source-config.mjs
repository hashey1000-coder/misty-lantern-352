// Where results are read from. The addresses are kept out of the repository: in GitHub Actions they
// come from the SOURCES_JSON secret, locally from the git-ignored .sources.json. Shape:
// {
//   "b":        { "ez2": url, "swertres": url },          source B: page with inline result data
//   "bVar":     { "ez2": name, "swertres": name },        source B: name of the inline data variable
//   "aDay":     { "ez2": tpl, "swertres": tpl },          source A: day page ({date} = december-18-2026)
//   "aHistory": { "ez2": url, "swertres": url },          source A: history tables
//   "aLotto":   tpl,                                      source A: daily lotto page
//   "cDay":     tpl,                                      source C: daily lotto page
//   "dDay":     tpl,                                      source D (backup): one table for every game
//   "eDay":     { "ez2": tpl, "swertres": tpl }           source E (tiebreaker): day page ({dmy} = 18-dec-2026)
// }
import fs from 'node:fs';
import { dateSlug } from './dates.mjs';

const FILE = new URL('../.sources.json', import.meta.url);

export function loadSourceConfig(env = process.env) {
  const raw = env.SOURCES_JSON || (fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : null);
  if (!raw) throw new Error('No source config: set the SOURCES_JSON secret, or create .sources.json (see lib/source-config.mjs).');
  return JSON.parse(raw);
}

/** URL builders for a config. */
export function makeSources(cfg) {
  const dmy = (iso) => { const [m, , y] = dateSlug(iso).split('-'); return `${iso.slice(8)}-${m.slice(0, 3)}-${y}`; };
  const fill = (tpl, iso) => tpl.replace('{date}', dateSlug(iso)).replace('{dmy}', dmy(iso));
  return {
    b: (game) => cfg.b[game],
    bVar: (game) => cfg.bVar[game],
    aDay: (game, iso) => fill(cfg.aDay[game], iso),
    aHistory: (game) => cfg.aHistory[game],
    aLotto: (iso) => fill(cfg.aLotto, iso),
    cDay: (iso) => fill(cfg.cDay, iso),
    dDay: cfg.dDay ? (iso) => fill(cfg.dDay, iso) : null,
    eDay: cfg.eDay ? (game, iso) => fill(cfg.eDay[game], iso) : null,
  };
}

/** Every distinct host and fixed URL in a config — used to mask them in public CI logs. */
export function secretStrings(cfg) {
  const urls = JSON.stringify(cfg).match(/https?:\/\/[^"]+/g) || [];
  const hosts = urls.map((u) => new URL(u.split('{')[0]).host);
  const bare = hosts.map((h) => h.replace(/^www\./, ''));
  return [...new Set([...hosts, ...bare, ...urls.map((u) => u.split('{')[0]), ...Object.values(cfg.bVar || {})])];
}
