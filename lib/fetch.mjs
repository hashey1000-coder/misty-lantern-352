const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/** Plain GET with timeout and 2 retries. Returns body text, or null on any failure / non-200. */
export async function fetchText(url, { tries = 3, timeoutMs = 20000 } = {}) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html' }, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return await res.text();
      if (res.status === 404) return null;
    } catch { /* retry */ }
    if (i < tries - 1) await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
  }
  return null;
}
