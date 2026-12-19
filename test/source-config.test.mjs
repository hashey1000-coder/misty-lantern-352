import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceConfig, makeSources, secretStrings } from '../lib/source-config.mjs';
import { TEST_CONFIG } from './helpers/sources.mjs';

test('SOURCES_JSON from the environment wins over the local file', () => {
  assert.deepEqual(loadSourceConfig({ SOURCES_JSON: JSON.stringify(TEST_CONFIG) }), TEST_CONFIG);
});

test('date templates are filled with the date slug', () => {
  const s = makeSources(TEST_CONFIG);
  assert.equal(s.aDay('swertres', '2026-12-05'), 'https://a.example.test/swertres-december-5-2026/');
  assert.equal(s.bVar('ez2'), 'B_EZ2');
});

test('every host, URL prefix and inline variable name is masked in CI logs', () => {
  const m = secretStrings(TEST_CONFIG);
  for (const v of ['a.example.test', 'b.example.test', 'c.example.test', 'https://c.example.test/results-', 'https://b.example.test/ez2/', 'B_SWERTRES']) assert.ok(m.includes(v), v);
});
