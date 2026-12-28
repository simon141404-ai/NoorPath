import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWorshipProgress,
  getNextWorkflowStatus,
  getPrevWorkflowStatus,
  toggleBookmarkInList,
} from './store';

test('toggleBookmarkInList adds and removes bookmarks cleanly', () => {
  const sample = {
    type: 'ayah' as const,
    key: '1:1',
    titleBn: 'সূরা আল-ফাতিহা ১',
    titleEn: 'Surah Al-Fatihah 1',
    route: '/quran/1',
  };
  const added = toggleBookmarkInList([], sample);
  assert.equal(added.added, true);
  assert.equal(added.list.length, 1);

  const removed = toggleBookmarkInList(added.list, sample);
  assert.equal(removed.added, false);
  assert.equal(removed.list.length, 0);
});

test('countWorshipProgress calculates exact completion ratio', () => {
  const result = countWorshipProgress({
    dateISO: '2026-12-27',
    fajr: true,
    dhuhr: true,
    asr: false,
    maghrib: true,
    isha: false,
    quranRead: true,
    dhikrDone: false,
  });
  assert.equal(result.completed, 4);
  assert.equal(result.total, 7);
  assert.equal(result.percent, 57);
});

test('admin editorial workflow progresses strictly step by step', () => {
  assert.equal(getNextWorkflowStatus('draft'), 'editorial_review');
  assert.equal(getNextWorkflowStatus('editorial_review'), 'religious_review');
  assert.equal(getNextWorkflowStatus('religious_review'), 'approved');
  assert.equal(getNextWorkflowStatus('approved'), 'published');
  assert.equal(getNextWorkflowStatus('published'), null);
  assert.equal(getPrevWorkflowStatus('draft'), null);
  assert.equal(getPrevWorkflowStatus('religious_review'), 'editorial_review');
});
