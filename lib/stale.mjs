import { SLOTS, addDays } from './dates.mjs';

// Days PCSO announced no draws (Holy Week 2026). Add future suspensions here when announced.
export const NO_DRAW_DATES = new Set(['2026-04-02', '2026-04-03', '2026-04-04']);
export const GRACE_MIN = 120;

// Missed draws are retried, and reported, for this many days including today.
export const LOOKBACK_DAYS = 7;

/**
 * The days a run looks at, oldest first. Days before yesterday count only when the archive already
 * holds something earlier, i.e. a missing draw there is a gap rather than a day before the archive began.
 */
export function recentDays(data, today) {
  const first = Object.keys(data).sort()[0];
  return Array.from({ length: LOOKBACK_DAYS }, (_, i) => addDays(today, i - LOOKBACK_DAYS + 1))
    .filter((iso) => iso >= addDays(today, -1) || (first && first < iso));
}

/** Slots still unpublished GRACE_MIN after their draw time: today's by the clock, and any recent earlier day's. */
export function staleSlots(data, today, nowMin) {
  const out = [];
  for (const iso of recentDays(data, today)) {
    const due = iso === today ? (s) => nowMin >= s.hour * 60 + GRACE_MIN : () => true;
    if (NO_DRAW_DATES.has(iso)) continue;
    SLOTS.forEach((s, i) => { if (due(s) && !data[iso]?.[i]) out.push(`${iso} ${s.label}`); });
  }
  return out;
}
