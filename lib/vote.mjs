// Two sources must agree before a draw is published. When the usual two differ or one is missing,
// the extra sources vote too, and the numbers that two or more sources share win.
const id = (d) => d.n.join('-');

/**
 * cands = [[name, draw|null], ...] in order of preference; draws must already be valid.
 * Returns { a, b, warnings }: the pair to reconcile, `a` and `b` always from different sources.
 */
export function settle(existing, cands) {
  const have = cands.filter(([, d]) => d);
  const votes = new Map();
  for (const [, d] of have) votes.set(id(d), (votes.get(id(d)) ?? 0) + 1);
  const ranked = [...votes].sort((x, y) => y[1] - x[1]);
  const said = (keep) => have.filter(([, d]) => id(d) !== keep).map(([s, d]) => `${s} says ${id(d)}`).join(', ');

  let pick;
  if (existing) {
    const against = Math.max(0, ...ranked.filter(([k]) => k !== id(existing)).map(([, n]) => n));
    // One source against a published draw that another still confirms is that source's mistake.
    pick = votes.has(id(existing)) && against < 2 ? id(existing) : ranked.find(([k]) => k !== id(existing))?.[0];
  } else if (ranked.length === 1 || (ranked[0]?.[1] ?? 0) > (ranked[1]?.[1] ?? 0)) pick = ranked[0]?.[0];
  if (pick === undefined) return { a: null, b: null, warnings: ranked.length > 1 ? [`no two sources agree (${said()})`] : [] };

  const agree = have.filter(([, d]) => id(d) === pick).map(([, d]) => d);
  // Winner counts and prizes sit on some sources only, so prefer agreeing sources that have them.
  const b = agree.find((d) => d.w != null) ?? agree[1] ?? null;
  const a = agree.find((d) => d !== b) ?? null;
  const out = said(pick);
  return { a, b, warnings: out ? [`using ${pick}; ${out}`] : [] };
}
