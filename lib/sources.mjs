// Parsers for the public result sources (A, B, C — addresses in lib/source-config.mjs). Each returns draws as { n: number[], w: number|null } or null.
import { GAMES } from './games.mjs';
import { longDate } from './dates.mjs';

// Reads the JSON object literal that starts at html[start] ('{') by brace matching.
function objectAt(html, start) {
  let depth = 0;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return html.slice(start, i + 1);
  }
  return null;
}

const toDraw = (arr, size) => (Array.isArray(arr) && arr.length >= size
  ? { n: arr.slice(0, size).map(Number), w: arr.length > size && arr[size] != null ? Number(arr[size]) : null }
  : null);

/** Merges `VAR = {...}` and every `Object.assign(VAR,{...})` found in the page. */
export function parseInlineData(html, varName, game) {
  const size = GAMES[game].size;
  const out = {};
  const re = new RegExp(`(?:\\b${varName}\\s*=\\s*|Object\\.assign\\(\\s*${varName}\\s*,\\s*)(?=\\{)`, 'g');
  let m;
  while ((m = re.exec(html))) {
    const literal = objectAt(html, m.index + m[0].length);
    if (!literal) continue;
    let obj;
    try { obj = JSON.parse(literal); } catch { continue; }
    for (const [iso, slots] of Object.entries(obj)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || !Array.isArray(slots)) continue;
      out[iso] = [0, 1, 2].map((i) => toDraw(slots[i], size));
    }
  }
  return out;
}

const textOf = (html) => html
  .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;/g, ' ')
  .replace(/&#8211;|&ndash;/g, '-')
  .replace(/\s+/g, ' ');

/**
 * Reads a source A day page ("<Date> 2D Lotto Results 2:00 PM 25-03 5:00 PM ... ~Source").
 * Returns null when the results block is not found, or (if `iso` is given) is for another date.
 */
export function parseADay(html, game, iso) {
  const label = game === 'ez2' ? '2D Lotto Results' : '3D Lotto Results';
  const text = textOf(html);
  // The results block is "<Month D, YYYY> <label>"; the label alone also appears in menus and links.
  const want = iso ? longDate(iso) : '[A-Z][a-z]+ \\d{1,2}, \\d{4}';
  const hit = new RegExp(`${want} ${label}`).exec(text);
  if (!hit) return null;
  const at = hit.index + hit[0].length - label.length;
  const end = text.indexOf('~Source', at);
  const block = text.slice(at + label.length, end > at ? end : at + 300);
  const num = game === 'ez2' ? '(\\d{1,2})\\s*-\\s*(\\d{1,2})' : '(\\d)\\s*-\\s*(\\d)\\s*-\\s*(\\d)';
  return ['2:00 PM', '5:00 PM', '9:00 PM'].map((slot, i, all) => {
    const from = block.indexOf(slot);
    if (from < 0) return null;
    const next = i < 2 ? block.indexOf(all[i + 1], from) : -1;
    const seg = block.slice(from + slot.length, next > from ? next : undefined);
    const m = seg.match(new RegExp(`^\\s*${num}`));
    return m ? { n: m.slice(1).map(Number), w: null } : null;
  });
}

const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
const cellText = (c) => c.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();

/** Reads source A's "Draw Date | 2:00 PM | 5:00 PM | 9:00 PM" history table into { iso: Day }. */
export function parseAHistory(html, game) {
  const size = GAMES[game].size;
  const out = {};
  for (const table of html.match(/<table[\s\S]*?<\/table>/gi) || []) {
    if (!/Draw Date/i.test(table)) continue;
    for (const row of table.match(/<tr[\s\S]*?<\/tr>/gi) || []) {
      const cells = (row.match(/<t[dh][\s\S]*?<\/t[dh]>/gi) || []).map(cellText);
      const m = cells[0]?.match(/^([A-Z][a-z]{2})[a-z]* (\d{1,2}), (\d{4})$/);
      if (!m || !MON[m[1]] || cells.length < 4) continue;
      const iso = `${m[3]}-${String(MON[m[1]]).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
      out[iso] = cells.slice(1, 4).map((c) => {
        const parts = c.split('-').map((s) => s.trim());
        return parts.length === size && parts.every((p) => /^\d{1,2}$/.test(p)) ? { n: parts.map(Number), w: null } : null;
      });
    }
  }
  return out;
}

// ---- Other PCSO games (lib/lotto.mjs) ----
import { LOTTO, LOTTO_KEYS } from './lotto.mjs';

const money = (s) => (s == null || !/\d/.test(s) ? null : Number(s.replace(/,/g, '')));
const count = (s) => (s == null ? null : Number(s.replace(/,/g, '')));
const nums = (s) => s.split(/[-\s]+/).filter(Boolean).map(Number);

/**
 * Reads source A's daily "PCSO Lotto Result <Month D, YYYY>" page. Returns { key: { n, jp, w } }
 * for the games found under that date ("<label> <date> Winning Combination … Jackpot Winner (6 out of 6) N",
 * or for 4D/6D "<label> <date> 9:00 PM <digits> First Prize ₱X Number of Winner(s) N").
 */
// Source A posts the numbers first and fills the prize and winner fields in later ("₱*", "*", "TBA").
const PENDING = '\\*|TBA|-';
const isPending = (v) => new RegExp(`^(?:${PENDING})$`).test(v.trim());

export function parseALotto(html, iso) {
  const text = textOf(html).replace(/&#8369;/g, '₱');
  const date = longDate(iso);
  const out = {};
  for (const k of LOTTO_KEYS) {
    const g = LOTTO[k];
    const label = g.labelA.replace('/', '\\/');
    const re = g.digits
      ? new RegExp(`${label} ${date} 9:00 PM ((?:\\d\\s*-\\s*){${g.size - 1}}\\d) First Prize ₱?\\s*([\\d,]+(?:\\.\\d+)?|${PENDING})(?: each)? Number of Winner\\(s\\) ([\\d,]+|${PENDING})`)
      : new RegExp(`${label} ${date} Winning Combination ((?:\\d{1,2}\\s*-\\s*){${g.size - 1}}\\d{1,2}) Jackpot Prize ₱?\\s*([\\d,]+(?:\\.\\d+)?|${PENDING}) Jackpot Winner \\(6 out of 6\\) ([\\d,]+|${PENDING})`);
    const m = re.exec(text);
    if (m) out[k] = { n: nums(m[1]), jp: isPending(m[2]) ? null : money(m[2]), w: isPending(m[3]) ? null : count(m[3]) };
  }
  return out;
}

const C_SLOT = { '2PM': 0, '5PM': 1, '9PM': 2 };
/** Reads a source C daily results page: { lotto: { key: { n, jp, w:null } }, ez2: Day|null, swertres: Day|null }. */
export function parseCDay(html, iso) {
  const date = longDate(iso);
  const out = { lotto: {}, ez2: null, swertres: null };
  const byLabel = Object.fromEntries(LOTTO_KEYS.map((k) => [LOTTO[k].labelC, k]));
  const re = /data-date="([^"]+)"\s+data-type="([^"]+)"[^>]*>[\s\S]*?<\/a>\s*<p>([^<]*)<\/p>\s*<p class="--jackpot">([^<]*)<\/p>/g;
  let m;
  while ((m = re.exec(html))) {
    const [, d, type, n, jp] = m;
    if (d.trim().replace(/ 0(\d),/, " $1,") !== date) continue;
    const draw = { n: nums(n.trim()), w: null };
    if (byLabel[type]) { out.lotto[byLabel[type]] = { n: draw.n, jp: money(jp.replace(/[^\d.,]/g, '')), w: null }; continue; }
    const s = type.match(/^(2D|Swertres) (2PM|5PM|9PM)$/);
    if (!s) continue;
    const game = s[1] === '2D' ? 'ez2' : 'swertres';
    out[game] ??= [null, null, null];
    out[game][C_SLOT[s[2]]] = draw;
  }
  return out;
}

const D_LOTTO = { 658: 'Ultra Lotto 6/58', 655: 'Grand Lotto 6/55', 649: 'Superlotto 6/49', 645: 'Megalotto 6/45', 642: 'Lotto 6/42', '6d': '6D Lotto', '4d': '4D Lotto' };
/**
 * Source D (backup): one day's table "<game> <numbers> P <prize> <winners>". Only the rows of the requested
 * date are read; the page's "Recent Lotto Results" list (other days) is cut off first.
 */
export function parseDDay(html, iso) {
  const out = { lotto: {}, ez2: null, swertres: null };
  const text = textOf(html);
  const date = longDate(iso).replace(/ (\d),/, ' 0?$1,');
  if (!new RegExp(`Lotto Results Today - ${date}`).test(text)) return out;
  const table = text.split('LOTTO GAME COMBINATIONS JACKPOT WINNERS')[1]?.split('Recent Lotto Results')[0];
  if (!table) return out;
  const row = (label, size) => {
    const m = new RegExp(`${label.replace('/', '\\/')} ((?:\\d{1,2}-){${size - 1}}\\d{1,2}) P ([\\d,]+(?:\\.\\d+)?) ([\\d,]+)`).exec(table);
    return m ? { n: nums(m[1]), jp: money(m[2]), w: count(m[3]) } : null;
  };
  for (const k of LOTTO_KEYS) { const r = row(D_LOTTO[k], LOTTO[k].size); if (r) out.lotto[k] = r; }
  for (const [game, name, size] of [['ez2', '2D Lotto', 2], ['swertres', '3D Lotto', 3]]) {
    const day = ['2PM', '5PM', '9PM'].map((s) => { const r = row(`${name} ${s}`, size); return r ? { n: r.n, w: r.w } : null; });
    if (day.some(Boolean)) out[game] = day;
  }
  return out;
}

/** Source E (tiebreaker): one game's day page, "(December 18, 2026, 14:00) results are: 6, 1, 7. … Straight 443 ₱ …". */
export function parseEDay(html, game, iso) {
  const text = textOf(html);
  const size = GAMES[game].size;
  const day = ['14', '17', '21'].map((hh) => {
    const m = new RegExp(`\\(${longDate(iso)}, ${hh}:00\\) results are: ((?:\\d{1,2}, ?){${size - 1}}\\d{1,2})\\.(.*?)(?=results are:|$)`).exec(text);
    if (!m) return null;
    const w = /Winners Prize Straight ([\d,]+) ₱/.exec(m[2]);
    return { n: m[1].split(',').map(Number), w: w ? count(w[1]) : null };
  });
  return day.some(Boolean) ? day : null;
}
