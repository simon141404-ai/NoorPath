import assert from 'node:assert/strict';
import test from 'node:test';

import { decodeProgressCode, encodeProgressCode } from './progressCode';
import type { ReadingProgressSnapshot } from './store';

const sample: ReadingProgressSnapshot = {
  lastReadSurah: 18,
  lastReadAyah: 40,
  surahProgress: { '1': 100, '18': 36, '103': 100 },
  quranReadAyahs: { '1': 7, '18': 40, '103': 3 },
  quranStarted: true,
  readingSeconds: 615,
};

test('a progress code round-trips through another device', () => {
  const code = encodeProgressCode(sample);
  assert.match(code, /^[A-Za-z0-9_-]+$/, 'code must be URL-safe and copy/paste friendly');
  assert.deepEqual(decodeProgressCode(code), sample);
});

test('codes tolerate whitespace and the URL-safe alphabet', () => {
  const code = encodeProgressCode(sample);
  const messy = `  ${code.slice(0, 8)}\n${code.slice(8)}  `;
  assert.deepEqual(decodeProgressCode(messy), sample);
});

test('garbage codes are rejected instead of wiping progress', () => {
  assert.equal(decodeProgressCode(''), null);
  assert.equal(decodeProgressCode('hello world'), null);
  assert.equal(decodeProgressCode('TlAxMTh8NDB8NjE1fHh8eQ'), null);
});

test('out-of-range surahs are dropped from a decoded code', () => {
  const code = encodeProgressCode({ ...sample, surahProgress: { '0': 100, '999': 50, '2': 30 } });
  assert.deepEqual(decodeProgressCode(code)?.surahProgress, { '2': 30 });
});
