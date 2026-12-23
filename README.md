# ez2todayresult.ph

Static PCSO EZ2 (2D) and Swertres (3D) results site. Node 24, no dependencies.

```
npm test          # unit + build tests
npm run build     # data/*.json -> dist/ (~1,150 pages, a few seconds)
npm run dev       # serve dist/ on http://localhost:5490
npm run update    # fetch today's results from both sources, publish draws they agree on
npm run backfill  # one-off: seed the 2026 archive (already done)
node scripts/crosscheck.mjs   # compare the whole archive against source A's history tables
```

## How results get published

- `data/ez2.json`, `data/swertres.json`: `{ "YYYY-MM-DD": [2PM, 5PM, 9PM] }`, each draw `{ "n": [...], "w": winners|null }` or `null`.
- `scripts/update.mjs` reads two independent public result pages (source A: a day page + history table; source B: a page with inline result data). A draw is written only when A and B show the same numbers. Winner counts come from B (null → "TBA").
- Two backups vote when the usual two differ, or one has no draw yet: D (all games) and E (EZ2 and Swertres only). The numbers that two or more sources share win (`lib/vote.mjs`); the source that differed is named in a `warn:` line. With no majority nothing is published. Missed draws are retried, and turn the run red once they are 2 hours late, for 7 days.
- **Source addresses are private.** They live in the `SOURCES_JSON` repository secret (in CI) or a git-ignored `.sources.json` (locally); the shape is documented in `lib/source-config.mjs`. CI masks every address in its logs (`scripts/mask-sources.mjs`). Never commit them, and keep source names out of commit messages, issues and logs.
- Test samples in `test/fixtures/` (`a-*`, `b-*`, `c-*`) are minimal, unbranded excerpts with the same structure the parsers read.
- It never changes a published draw. If two sources contradict a published draw, or none confirms it any more, the run exits 1 (red in Actions) for a check by hand. One wrong source alone is only a warning.
- pcso.gov.ph blocks scripts (Akamai); we do not try to get around that. Use it by hand in a browser to settle disputes: <https://www.pcso.gov.ph/SearchLottoResult.aspx>.

### When the update run goes red

Two causes: `CONFLICT:` (the sources contradict a published draw) or `ERROR: still unpublished 2h+ after the draw` (no two sources agree yet, or they are down or frozen — check the `warn:` lines to see which). Holy Week and other announced no-draw days go in `NO_DRAW_DATES` in `lib/stale.mjs`.

1. Read the `CONFLICT:` / `ERROR:` lines in the run log.
2. Check the draw on PCSO's search page in a browser.
3. Edit the slot in `data/<game>.json` by hand to the PCSO value (with winners), commit, push — that deploys.

Known: source A has occasional wrong numbers (3 of ~1,000 EZ2 2PM draws in 2026, PCSO-verified) and gaps; this is why it's paired with B.

### The other PCSO games (6/58, 6/55, 6/49, 6/45, 6/42, 6D, 4D)

`updateLotto()` in `scripts/update.mjs` handles the seven 9 PM games (schedule in `lib/lotto.mjs`). Source A = its daily lotto page (numbers, jackpot, winners); source C = a second daily results page (numbers, jackpot). Numbers must match exactly in drawn order; the jackpot is stored only when A and C agree (otherwise null plus a `warn:` line); winner counts come from A. Published numbers never change, and every scheduled draw is re-checked on each run, so a source that later contradicts a published draw raises a `CONFLICT:`. Data lives in `data/lotto-<key>.json`. The 2026 archive was checked by hand against PCSO's own search page (all 7 games, 1,047 draws); source A's history tables had 6 wrong draws and source C had 1, which is why neither is trusted alone.

Game rules and prize tables (`lib/lotto-facts.mjs`) were read from the pcso.gov.ph game pages on 2026-12-18/19. If PCSO changes a price or prize, update that file; every page and article reads from it.

### Content

Besides the result pages, `lib/pages/extra.mjs` builds per-draw-time, yesterday, by-date, summary, lucky-numbers, prize-list, today-guide and 3D pages; `lib/pages/articles.mjs` holds 16 original guides, the `/blog/` index, its category pages and the terms of use. A test fails the build if any internal link points at a page that was not generated.

## Deploy

- `.github/workflows/deploy.yml` — on push to main: test, build, lftp SFTP mirror to the `ez2todayresult.ph` docroot on the cPanel account (shell access is disabled there, so SFTP only).
- `.github/workflows/update.yml` — cron after each draw (06/09/13 UTC, plus a late pass and a 16:05 UTC day rollover); commits `data/` and calls deploy when the origin's `data/today.json` `{date,v}` differs from the build (`v` = fingerprint of every game's results).
- This repository is public (unlimited Actions minutes). Secrets: `CPANEL_SSH_KEY` (deploy key), `SFTP_HOST` (server IP — the hostname fails SSH auth), `SFTP_USER` (cPanel account), `SOURCES_JSON` (source addresses). After each upload the deploy reads `data/today.json` back over SFTP and fails if it does not match the build (not over HTTP: the server's Imunify360 bot check sometimes challenges GitHub's runners).
- Cloudflare sits in front (proxied apex + www). The workflows check the origin directly with `curl --resolve`, so Cloudflare's cache and bot checks never affect deploy decisions. HTML/JSON are sent `no-cache`, so Cloudflare does not hold stale results.

### Owner to-dos

1. Switch the domain's nameservers at the .ph registrar to the two Cloudflare nameservers shown on the zone.
2. Watch the first few scheduled runs (Actions tab), especially the 9 PM one.
3. Create the mailbox `contact@ez2todayresult.ph` (used on the contact and privacy pages).
