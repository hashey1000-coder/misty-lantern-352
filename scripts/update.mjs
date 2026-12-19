// Fetches both sources for today + yesterday (PHT) and publishes draws both agree on.
// Exit 1 on conflicts, or when no source could be read for a game after the first draw.
import { pathToFileURL } from 'node:url';
import { parseInlineData, parseADay, parseAHistory, parseALotto, parseCDay } from '../lib/sources.mjs';
import { loadSourceConfig, makeSources, secretStrings } from '../lib/source-config.mjs';
import { LOTTO_KEYS, drawsOn, reconcileLotto, staleLotto } from '../lib/lotto.mjs';
import { NO_DRAW_DATES } from '../lib/stale.mjs';
import { reconcile } from '../lib/reconcile.mjs';
import { loadGame, saveGame } from '../lib/store.mjs';
import { phtToday, addDays, PHT_OFFSET_MS } from '../lib/dates.mjs';
import { fetchText as realFetch } from '../lib/fetch.mjs';
import { GAME_KEYS } from '../lib/games.mjs';
import { staleSlots } from '../lib/stale.mjs';


/** The seven 9 PM games: A = source A daily page, B = source C daily page. */
async function updateLotto({ fetchText, sources, today, dataDir, nowMin }, out) {
  const data = Object.fromEntries(LOTTO_KEYS.map((k) => [k, loadGame(`lotto-${k}`, dataDir)]));
  const dirty = new Set();
  for (const iso of [addDays(today, -1), today]) {
    const due = drawsOn(iso); // published draws are re-checked too: a source contradicting one is a conflict
    if (!due.length || NO_DRAW_DATES.has(iso)) continue;
    if (iso === today && nowMin < 21 * 60) continue; // nothing to read before the 9 PM draw
    const [aHtml, bHtml] = [await fetchText(sources.aLotto(iso)), await fetchText(sources.cDay(iso))];
    if (aHtml == null) out.warnings.push(`lotto ${iso}: source A fetch failed`);
    if (bHtml == null) out.warnings.push(`lotto ${iso}: source B fetch failed`);
    const a = aHtml ? parseALotto(aHtml, iso) : {};
    const b = bHtml ? parseCDay(bHtml, iso).lotto : {};
    for (const k of due) {
      const r = reconcileLotto(k, data[k][iso] ?? null, a[k] ?? null, b[k] ?? null);
      out.conflicts.push(...r.conflicts.map((c) => `${iso} ${c}`));
      out.warnings.push(...r.warnings.map((w) => `${iso} ${w}`));
      if (r.changed && r.draw) { data[k][iso] = r.draw; dirty.add(k); }
    }
  }
  for (const k of dirty) saveGame(`lotto-${k}`, data[k], dataDir);
  out.stale.push(...staleLotto(data, today, nowMin, NO_DRAW_DATES).map((s) => `lotto ${s}`));
  return dirty.size > 0;
}

const key = (d) => d?.n.join('-');
/** Source A = day page, with gaps filled from its history table. Disagreement inside A → slot dropped. */
function mergeA(game, iso, day, hist, warnings) {
  if (!day && !hist) return null;
  return [0, 1, 2].map((i) => {
    const x = day?.[i] ?? null, y = hist?.[i] ?? null;
    if (x && y && key(x) !== key(y)) { warnings.push(`${game} ${iso} slot ${i}: source A day page and history disagree`); return null; }
    return x ?? y;
  });
}

const phtMinutes = (now = new Date()) => { const d = new Date(now.getTime() + PHT_OFFSET_MS); return d.getUTCHours() * 60 + d.getUTCMinutes(); };

export async function runUpdate({ fetchText = realFetch, sources = makeSources(loadSourceConfig()), today = phtToday(), dataDir, nowMin = phtMinutes() } = {}) {
  const warnings = [], conflicts = [], unreadable = [], stale = [];
  let changed = false;
  const dates = [addDays(today, -1), today];
  for (const game of GAME_KEYS) {
    const varName = sources.bVar(game);
    const bPage = await fetchText(sources.b(game));
    let bData = null;
    if (bPage == null) warnings.push(`${game}: source B fetch failed`);
    else {
      bData = parseInlineData(bPage, varName, game);
      if (!Object.keys(bData).length) { warnings.push(`${game}: source B could not parse its inline data`); bData = null; }
    }
    const histHtml = await fetchText(sources.aHistory(game));
    const hist = histHtml ? parseAHistory(histHtml, game) : {};
    if (!Object.keys(hist).length) warnings.push(`${game}: source A history ${histHtml == null ? 'fetch failed' : 'could not parse'}`);
    const data = loadGame(game, dataDir);
    let gameChanged = false, todayRead = !!bData;
    for (const iso of dates) {
      const html = await fetchText(sources.aDay(game, iso));
      let dayA = null;
      if (html == null) warnings.push(`${game} ${iso}: source A fetch failed`);
      else if (!(dayA = parseADay(html, game, iso))) warnings.push(`${game} ${iso}: source A could not parse`);
      const a = mergeA(game, iso, dayA, hist[iso], warnings);
      if (iso === today && a) todayRead = true;
      const r = reconcile(game, data[iso], a, bData?.[iso] ?? null);
      conflicts.push(...r.conflicts.map((c) => `${iso} ${c}`));
      if (r.changed) { data[iso] = r.day; gameChanged = true; }
    }
    if (!todayRead) unreadable.push(game);
    if (gameChanged) { saveGame(game, data, dataDir); changed = true; }
    // Judged on the data, not on parse success: catches one source down, frozen, or disagreeing.
    stale.push(...staleSlots(data, today, nowMin).map((s) => `${game} ${s}`));
  }
  if (await updateLotto({ fetchText, sources, today, dataDir, nowMin }, { warnings, conflicts, stale })) changed = true;
  return { changed, conflicts, warnings, unreadable, stale };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cfg = loadSourceConfig();
  // Public repo: Actions logs are public, so hide every source address before anything is printed.
  if (process.env.GITHUB_ACTIONS) for (const v of secretStrings(cfg)) console.log(`::add-mask::${v}`);
  const r = await runUpdate({ sources: makeSources(cfg) });
  for (const w of r.warnings) console.warn(`warn: ${w}`);
  for (const c of r.conflicts) console.error(`CONFLICT: ${c}`);
  for (const st of r.stale) console.error(`ERROR: still unpublished 2h+ after the draw: ${st}`);
  console.log(`update ${phtToday()}: ${r.changed ? 'data changed' : 'no change'}, ${r.conflicts.length} conflicts, ${r.warnings.length} warnings`);
  process.exit(r.conflicts.length || r.stale.length ? 1 : 0);
}
