// Search-snippet limits: Google shows roughly 60–65 characters of a title and ~155–160 of a description.
export const TITLE_MAX = 65;
export const DESC_MAX = 160;

/** `${prefix}${items joined by ", "}`, adding items only while the result fits. */
export function fitList(prefix, items, max = TITLE_MAX) {
  let out = prefix.replace(/[\s—:-]+$/, '');
  let first = true;
  for (const it of items) {
    const next = `${out}${first ? prefix.slice(out.length) : ', '}${it}`;
    if (next.length > max) break;
    out = next; first = false;
  }
  return out;
}

/** Shorten a description to `max` at the last clause boundary, ending with a full stop. */
export function clampDesc(s, max = DESC_MAX) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const at = Math.max(cut.lastIndexOf('; '), cut.lastIndexOf('. '), cut.lastIndexOf(', '), cut.lastIndexOf(' — '), cut.lastIndexOf(': '));
  const base = (at > max * 0.55 ? cut.slice(0, at) : cut.slice(0, cut.lastIndexOf(' '))).replace(/[\s,;:—-]+$/, '');
  return `${base}.`;
}
