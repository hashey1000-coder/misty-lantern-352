import fs from 'node:fs';
import path from 'node:path';
import { LOTTO_KEYS } from './lotto.mjs';
const DEFAULT_DIR = path.resolve(import.meta.dirname, '..', 'data');

export function loadGame(game, dir = DEFAULT_DIR) {
  const file = path.join(dir, `${game}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

export function saveGame(game, data, dir = DEFAULT_DIR) {
  const sorted = Object.fromEntries(Object.keys(data).sort().map((k) => [k, data[k]]));
  // One date per line keeps git diffs readable.
  const body = Object.entries(sorted).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${game}.json`), `{\n${body}\n}\n`);
}

/** All seven 9 PM games: { key: { iso: { n, jp, w } } } from data/lotto-<key>.json. */
export function loadLotto(dir = DEFAULT_DIR) {
  return Object.fromEntries(LOTTO_KEYS.map((k) => [k, loadGame(`lotto-${k}`, dir)]));
}
