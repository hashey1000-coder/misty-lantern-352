// A made-up source config for tests (the real addresses are private: see lib/source-config.mjs).
import { makeSources } from '../../lib/source-config.mjs';

export const TEST_CONFIG = {
  b: { ez2: 'https://b.example.test/ez2/', swertres: 'https://b.example.test/swertres/' },
  bVar: { ez2: 'B_EZ2', swertres: 'B_SWERTRES' },
  aDay: { ez2: 'https://a.example.test/ez2-{date}/', swertres: 'https://a.example.test/swertres-{date}/' },
  aHistory: { ez2: 'https://a.example.test/ez2-history/', swertres: 'https://a.example.test/swertres-history/' },
  aLotto: 'https://a.example.test/lotto-{date}/',
  cDay: 'https://c.example.test/results-{date}/',
  dDay: 'https://d.example.test/day-{date}/',
  eDay: { ez2: 'https://e.example.test/ez2/{dmy}/', swertres: 'https://e.example.test/swertres/{dmy}/' },
};
export const SOURCES = makeSources(TEST_CONFIG);
