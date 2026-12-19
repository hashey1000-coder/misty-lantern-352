import { SLOTS, addDays } from './dates.mjs';

// Days PCSO announced no draws (Holy Week 2026). Add future suspensions here when announced.
export const NO_DRAW_DATES = new Set(['2026-04-02', '2026-04-03', '2026-04-04']);
export const GRACE_MIN = 120;

/** Slots still unpublished GRACE_MIN after their draw time: today's by the clock, and any of yesterday's. */
export function staleSlots(data, today, nowMin) {
  const out = [];
  const yesterday = addDays(today, -1);
  for (const [iso, due] of [[yesterday, () => true], [today, (s) => nowMin >= s.hour * 60 + GRACE_MIN]]) {
    if (NO_DRAW_DATES.has(iso)) continue;
    SLOTS.forEach((s, i) => { if (due(s) && !data[iso]?.[i]) out.push(`${iso} ${s.label}`); });
  }
  return out;
}
