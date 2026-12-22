// Fetches the sources for the last few days (PHT) and publishes draws two of them agree on.
// Source D is a backup: it stands in for whichever of the usual two does not have a draw yet.
// Exit 1 on conflicts, or when no source could be read for a game after the first draw.
import { pathToFileURL } from 'node:url';
import { parseInlineData, parseADay, parseAHistory, parseALotto, parseCDay, parseDDay } from '../lib/sources.mjs';
import { loadSourceConfig, makeSources, secretStrings } from '../lib/source-config.mjs';
import { LOTTO_KEYS, drawsOn, reconcileLotto, staleLotto } from '../lib/lotto.mjs';
import { NO_DRAW_DATES } from '../lib/stale.mjs';
import { reconcile } from '../lib/reconcile.mjs';
import { loadGame, saveGame } from '../lib/store.mjs';
import { phtToday, addDays, SLOTS, PHT_OFFSET_MS } from '../lib/dates.mjs';
import { fetchText as realFetch } from '../lib/fetch.mjs';
import { GAME_KEYS } from '../lib/games.mjs';
import { staleSlots, recentDays } from '../lib/stale.mjs';


/** Reads the backup page for a day at most once per run; null when there is no backup or no page. */
function backupReader(fetchText, sources) {
  const seen = new Map();
  return (iso) => {
    if (!seen.has(iso)) seen.set(iso, (async () => {
      const html = sources.dDay ? await fetchText(sources.dDay(iso)) : null;
      return html ? parseDDay(html, iso) : { lotto: {}, ez2: null, swertres: null };
    })());
    return seen.get(iso);
  };
}

/** The seven 9 PM games: A = source A daily page, B = source C daily page, backup = source D. */
async function updateLotto({ fetchText, sources, today, dataDir, nowMin, backup }, out) {
  const data = Object.fromEntries(LOTTO_KEYS.map((k) => [k, loadGame(`lotto-${k}`, dataDir)]));
  const dirty = new Set();
  const days = [...new Set(LOTTO_KEYS.flatMap((k) => recentDays(data[k], today)))].sort();
  for (const iso of days) {
    // Yesterday and today are re-checked even when published (a source contradicting one is a conflict);
    // older days are only revisited while a draw is missing.
    const due = drawsOn(iso).filter((k) => iso >= addDays(today, -1) || !data[k][iso]);
    if (!due.length || NO_DRAW_DATES.has(iso)) continue;
    if (iso === today && nowMin < 21 * 60) continue; // nothing to read before the 9 PM draw
    const [aHtml, bHtml] = [await fetchText(sources.aLotto(iso)), await fetchText(sources.cDay(iso))];
    if (aHtml == null) out.warnings.push(`lotto ${iso}: source A fetch failed`);
    if (bHtml == null) out.warnings.push(`lotto ${iso}: source B fetch failed`);
    const a = aHtml ? parseALotto(aHtml, iso) : {};
    const b = bHtml ? parseCDay(bHtml, iso).lotto : {};
    for (const k of due) {
      let x = a[k] ?? null, y = b[k] ?? null;
      const incomplete = !data[k][iso] || data[k][iso].w == null || data[k][iso].jp == null;
      if (incomplete && (!x || !y)) {
        const d = (await backup(iso)).lotto[k] ?? null;
        if (!x) x = d; else y = d;
      }
      const r = reconcileLotto(k, data[k][iso] ?? null, x, y);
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
  const backup = backupReader(fetchText, sources);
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
    for (const iso of recentDays(data, today)) {
      if (NO_DRAW_DATES.has(iso)) continue;
      if (iso < addDays(today, -1) && data[iso]?.every(Boolean)) continue;
      const html = await fetchText(sources.aDay(game, iso));
      let dayA = null;
      if (html == null) warnings.push(`${game} ${iso}: source A fetch failed`);
      else if (!(dayA = parseADay(html, game, iso))) warnings.push(`${game} ${iso}: source A could not parse`);
      const a = mergeA(game, iso, dayA, hist[iso], warnings);
      if (iso === today && a) todayRead = true;
      const x = [0, 1, 2].map((i) => a?.[i] ?? null), y = [0, 1, 2].map((i) => bData?.[iso]?.[i] ?? null);
      for (let i = 0; i < 3; i++) {
        const drawn = iso < today || nowMin >= SLOTS[i].hour * 60;
        const incomplete = !data[iso]?.[i] || data[iso][i].w == null;
        if (!drawn || !incomplete || (x[i] && y[i])) continue;
        const d = (await backup(iso))[game]?.[i] ?? null;
        if (!x[i]) x[i] = d; else y[i] = d;
      }
      const r = reconcile(game, data[iso], x, y);
      conflicts.push(...r.conflicts.map((c) => `${iso} ${c}`));
      if (r.changed) { data[iso] = r.day; gameChanged = true; }
    }
    if (!todayRead) unreadable.push(game);
    if (gameChanged) { saveGame(game, data, dataDir); changed = true; }
    // Judged on the data, not on parse success: catches one source down, frozen, or disagreeing.
    stale.push(...staleSlots(data, today, nowMin).map((s) => `${game} ${s}`));
  }
  if (await updateLotto({ fetchText, sources, today, dataDir, nowMin, backup }, { warnings, conflicts, stale })) changed = true;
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
