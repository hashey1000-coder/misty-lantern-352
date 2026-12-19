// One-off: seeds data/<game>.json with the 2026 archive embedded in source B's pages.
// Single-source by necessity; scripts/crosscheck.mjs verifies a sample against the second source.
import { parseInlineData } from '../lib/sources.mjs';
import { validDraw } from '../lib/reconcile.mjs';
import { loadGame, saveGame } from '../lib/store.mjs';
import { phtToday } from '../lib/dates.mjs';
import { fetchText } from '../lib/fetch.mjs';
import { loadSourceConfig, makeSources } from '../lib/source-config.mjs';
const sources = makeSources(loadSourceConfig());

const today = phtToday();
for (const game of ['ez2', 'swertres']) {
  const varName = sources.bVar(game);
  const html = await fetchText(sources.b(game));
  if (!html) throw new Error(`${game}: fetch failed`);
  const src = parseInlineData(html, varName, game);
  const data = loadGame(game);
  let days = 0, draws = 0, invalid = 0;
  for (const [iso, slots] of Object.entries(src)) {
    if (iso < '2026-01-01' || iso > today) continue;
    const clean = slots.map((d) => { if (d && !validDraw(game, d)) { invalid++; return null; } return d; });
    if (clean.every((d) => d === null)) continue;
    if (data[iso]) continue; // never overwrite data we already hold
    data[iso] = clean; days++; draws += clean.filter(Boolean).length;
  }
  saveGame(game, data);
  console.log(`${game}: +${days} days, +${draws} draws, ${invalid} invalid dropped, total ${Object.keys(data).length} days`);
}
