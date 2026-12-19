// Compares every stored draw with source A's history tables. Prints mismatches.
import { loadGame } from '../lib/store.mjs';
import { parseAHistory } from '../lib/sources.mjs';
import { fetchText } from '../lib/fetch.mjs';
import { loadSourceConfig, makeSources } from '../lib/source-config.mjs';
const sources = makeSources(loadSourceConfig());

let checked = 0, mismatches = 0, missing = 0;
for (const game of ['ez2', 'swertres']) {
  const data = loadGame(game);
  const hist = parseAHistory((await fetchText(sources.aHistory(game))) || '', game);
  for (const [iso, day] of Object.entries(data)) {
    for (let i = 0; i < 3; i++) {
      const x = day[i]?.n.join('-'), y = hist[iso]?.[i]?.n.join('-');
      if (x && !y) { missing++; continue; }
      checked++;
      if (x !== y) { mismatches++; console.log(`${game} ${iso} slot ${i}: stored ${x} vs source A ${y}`); }
    }
  }
  const extra = Object.keys(hist).filter((d) => !data[d] && hist[d].some(Boolean));
  if (extra.length) console.log(`${game}: source A has dates we lack: ${extra.join(', ')}`);
}
console.log(`crosscheck: ${checked} draws compared, ${mismatches} mismatches, ${missing} not in source A`);
process.exit(mismatches ? 1 : 0);
