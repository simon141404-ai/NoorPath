import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getQuranOverallPercent,
  getReadingProgressSnapshot,
  getSurahProgress,
  markSurahComplete,
  mergeReadingProgress,
  recordLastRead,
  resetQuranProgress,
} from './store';

test('marking a surah read records 100% and moves the resume point to its last ayah', () => {
  markSurahComplete(1, 7);
  assert.equal(getSurahProgress(1), 100);
  const snapshot = getReadingProgressSnapshot();
  assert.equal(snapshot.lastReadSurah, 1);
  assert.equal(snapshot.lastReadAyah, 7);
  assert.equal(snapshot.quranReadAyahs['1'], 7);
  assert.equal(snapshot.quranStarted, true);
});

test('overall progress counts read ayahs instead of staying at zero', () => {
  assert.ok(getQuranOverallPercent() >= 1);
});

test('merging another device keeps the furthest position and never rolls back', () => {
  recordLastRead(2, 20, 286);
  const before = getReadingProgressSnapshot();

  mergeReadingProgress({
    lastReadSurah: 2,
    lastReadAyah: 5,
    surahProgress: { '2': 2 },
    quranReadAyahs: { '2': 5 },
    quranStarted: true,
    readingSeconds: 0,
  });

  const after = getReadingProgressSnapshot();
  assert.equal(after.lastReadAyah, 20, 'a stale device must not rewind the resume point');
  assert.equal(after.surahProgress['2'], before.surahProgress['2']);
  assert.equal(after.quranReadAyahs['2'], 20);
});

test('merging a deeper device advances progress and ignores junk keys', () => {
  mergeReadingProgress({
    lastReadSurah: 18,
    lastReadAyah: 40,
    surahProgress: { '18': 36, '999': 80, abc: 10 },
    quranReadAyahs: { '18': 40 },
    quranStarted: true,
    readingSeconds: 120,
  });

  const snapshot = getReadingProgressSnapshot();
  assert.equal(snapshot.lastReadSurah, 18);
  assert.equal(snapshot.lastReadAyah, 40);
  assert.equal(snapshot.surahProgress['18'], 36);
  assert.equal(snapshot.surahProgress['999'], undefined);
  assert.equal(snapshot.surahProgress.abc, undefined);
  assert.equal(snapshot.readingSeconds, 120);
});

test('merging null or malformed payloads is a no-op', () => {
  const before = getReadingProgressSnapshot();
  assert.equal(mergeReadingProgress(null), false);
  assert.equal(mergeReadingProgress(undefined), false);
  assert.deepEqual(getReadingProgressSnapshot(), before);
});

test('resetting reading progress clears every surah badge and the resume point', () => {
  markSurahComplete(1, 7);
  recordLastRead(2, 20, 286);

  resetQuranProgress();

  const snapshot = getReadingProgressSnapshot();
  assert.equal(snapshot.lastReadSurah, 1);
  assert.equal(snapshot.lastReadAyah, 1);
  assert.deepEqual(snapshot.surahProgress, {});
  assert.deepEqual(snapshot.quranReadAyahs, {});
  assert.equal(snapshot.quranStarted, false);
  assert.equal(snapshot.readingSeconds, 0);
  assert.equal(getSurahProgress(1), 0);
  assert.equal(getSurahProgress(2), 0);
  assert.equal(getQuranOverallPercent(), 0);
});
