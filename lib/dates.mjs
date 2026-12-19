// All dates are ISO 'YYYY-MM-DD' strings in Philippine time (UTC+8, no DST).
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const PHT_OFFSET_MS = 8 * 3600 * 1000;

export const SLOTS = [
  { label: '2:00 PM', short: '2PM', hour: 14 },
  { label: '5:00 PM', short: '5PM', hour: 17 },
  { label: '9:00 PM', short: '9PM', hour: 21 },
];

export const phtToday = (now = new Date()) => new Date(now.getTime() + PHT_OFFSET_MS).toISOString().slice(0, 10);
const parts = (iso) => iso.split('-').map(Number);
const utc = (iso) => { const [y, m, d] = parts(iso); return new Date(Date.UTC(y, m - 1, d)); };
export const addDays = (iso, n) => { const t = utc(iso); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
export const monthSlug = (iso) => MONTHS[parts(iso)[1] - 1];
export const monthName = (iso) => cap(monthSlug(iso));
export const dateSlug = (iso) => { const [y, , d] = parts(iso); return `${monthSlug(iso)}-${d}-${y}`; };
export const longDate = (iso) => { const [y, , d] = parts(iso); return `${monthName(iso)} ${d}, ${y}`; };
export const shortDate = (iso) => { const [, , d] = parts(iso); return `${monthName(iso).slice(0, 3)} ${d}`; };
export const weekday = (iso) => DAYS[utc(iso).getUTCDay()];
export const monthKey = (iso) => iso.slice(0, 7);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
