import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWorshipProgress,
  createDefaultState,
  getState,
  incrementTasbih,
  resetTasbih,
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

test('incrementTasbih is a single shared counter for the page and the sidebar', () => {
  const before = createDefaultState();
  assert.equal(before.tasbihCounts.subhanallah ?? 0, 0);
  const first = incrementTasbih('subhanallah', 1);
  const second = incrementTasbih('subhanallah', 1);
  assert.equal(first, 1);
  assert.equal(second, 2);
  // The sidebar renders from the same key, so it can never drift from /tasbih.
  assert.equal(getState().tasbihCounts.subhanallah, 2);
  resetTasbih('subhanallah');
  assert.equal(getState().tasbihCounts.subhanallah, 0);
  // Resetting one dhikr must not touch the others.
  incrementTasbih('allahuakbar', 3);
  resetTasbih('subhanallah');
  assert.equal(getState().tasbihCounts.allahuakbar, 3);
});

test('incrementTasbih never drops below zero', () => {
  incrementTasbih('salawat', -5);
  assert.equal(getState().tasbihCounts.salawat, 0);
});
