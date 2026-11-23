import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const route = readFileSync(new URL('../app/api/tirehtoori/route.ts', import.meta.url), 'utf8');
const page = readFileSync(new URL('../app/tyokalut/vallanvaihto/page.tsx', import.meta.url), 'utf8');

test('unfinished minutes endpoint explicitly refuses processing', () => {
  assert.match(route, /status:\s*501/);
  assert.match(route, /no-store/);
  assert.doesNotMatch(route, /req\.json\(|request\.json\(/);
});

test('minutes tool never uploads entered minutes to the placeholder API', () => {
  assert.doesNotMatch(page, /fetch\s*\(/);
  assert.doesNotMatch(page, /XMLHttpRequest|sendBeacon/);
  assert.match(page, /Tarkista teksti paikallisesti/);
});

test('local minutes file is size-limited before reading', () => {
  assert.match(page, /file\.size\s*>\s*200_000/);
  assert.match(page, /file\.text\(\)/);
  assert.match(page, /text\.length\s*>\s*200_000/);
  assert.ok(page.indexOf('file.size > 200_000') < page.indexOf('file.text()'));
});

test('late file reads cannot overwrite newer user edits', () => {
  assert.match(page, /useRef\(0\)/);
  assert.match(page, /sequence !== importSequence\.current/);
  assert.match(page, /\+\+importSequence\.current; setMinutes\(event\.target\.value\)/);
});

test('editing the draft clears stale import errors and success messages', () => {
  assert.match(page, /setMinutes\(event\.target\.value\); setMessage\(''\); setError\(''\)/);
});
