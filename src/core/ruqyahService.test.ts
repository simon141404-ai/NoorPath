import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getRuqyahByCategory,
  getRuqyahCategory,
  getRuqyahCategoryCounts,
  getRuqyahById,
  isRuqyahSaved,
  readSavedRuqyah,
  RUQYAH_ITEMS,
  ruqyahNumber,
  searchRuqyah,
  toggleRuqyahSaved,
} from './ruqyahService';
import { RUQYAH_CATEGORIES } from '../data/ruqyahCore';

test('every ruqyah belongs to a known category and cites a source', () => {
  for (const item of RUQYAH_ITEMS) {
    assert.ok(getRuqyahCategory(item.category), `${item.id} has unknown category ${item.category}`);
    assert.ok(item.reference.trim().length > 0, `${item.id} has no reference`);
    assert.ok(item.gradeBn.trim().length > 0, `${item.id} has no grade`);
    assert.match(item.arabic, /[\u0600-\u06FF]/, `${item.id} has no Arabic text`);
    assert.ok(item.meaningBn.length > 10, `${item.id} has no Bengali meaning`);
    assert.ok(item.meaningEn.length > 10, `${item.id} has no English meaning`);
  }
});

test('category counts add up to the whole collection', () => {
  const counts = getRuqyahCategoryCounts();
  assert.equal(counts.length, RUQYAH_CATEGORIES.length);
  assert.equal(
    counts.reduce((sum, category) => sum + category.count, 0),
    RUQYAH_ITEMS.length
  );
  assert.ok(counts.every((category) => category.count > 0), 'every category must hold at least one ruqyah');
});

test('ids are unique and numbering matches the list order', () => {
  const ids = new Set(RUQYAH_ITEMS.map((item) => item.id));
  assert.equal(ids.size, RUQYAH_ITEMS.length);
  assert.equal(ruqyahNumber(RUQYAH_ITEMS[0]), 1);
  assert.equal(ruqyahNumber(RUQYAH_ITEMS[RUQYAH_ITEMS.length - 1]), RUQYAH_ITEMS.length);
});

test('searching finds ruqyah by Bengali keyword, Arabic text and number', () => {
  assert.ok(searchRuqyah('বদনজর').length > 0, 'Bengali keyword should match');
  assert.ok(searchRuqyah('evil eye').length > 0, 'English keyword should match');
  assert.ok(searchRuqyah('الله').length > 0, 'Arabic keyword should match');
  const byNumber = searchRuqyah(String(ruqyahNumber(RUQYAH_ITEMS[1])));
  assert.ok(byNumber.some((item) => item.id === RUQYAH_ITEMS[1].id), 'number should match');
  assert.equal(searchRuqyah('qqqzzz').length, 0);
});

test('category filter narrows the results', () => {
  const category = RUQYAH_CATEGORIES[2];
  const results = searchRuqyah('', category.slug);
  assert.equal(results.length, getRuqyahByCategory(category.slug).length);
  assert.ok(results.every((item) => item.category === category.slug));
});

test('saved list degrades gracefully without localStorage', () => {
  assert.deepEqual(readSavedRuqyah(), []);
  assert.equal(isRuqyahSaved('rq-fatiha'), false);
  assert.equal(toggleRuqyahSaved('rq-fatiha'), true);
  assert.ok(getRuqyahById('rq-fatiha'));
});
