import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  FEATURED_EDITIONS,
  LANGUAGE_GROUPS,
  findEdition,
  getEditions,
  groupEditions,
  groupOf,
  languageLabel,
  resetEditionCatalog,
} from './tafsirRegistry';
import { TAFSIR_REFERENCE_CATALOG } from '../data/tafsirReferenceCatalog';

test('featured editions keep the original Bengali tafsirs at the top', () => {
  const ids = FEATURED_EDITIONS.map((e) => e.id);
  for (const required of ['abu-bakr-zakaria', 'ibn-kathir', 'ahsanul-bayaan', 'fathul-majid']) {
    assert.ok(ids.includes(required), `${required} must stay in the featured list`);
  }
  assert.deepEqual(ids.slice(0, 4), ['abu-bakr-zakaria', 'ibn-kathir', 'ahsanul-bayaan', 'fathul-majid']);
});

test('every featured edition carries a real resource id or cloud edition', () => {
  for (const edition of FEATURED_EDITIONS) {
    assert.ok(
      (edition.provider === 'quran_com' && typeof edition.resourceId === 'number') ||
        (edition.provider === 'alquran_cloud' && typeof edition.editionId === 'string') ||
        edition.provider === 'jalalayn_cdn',
      `${edition.id} has no fetchable target`
    );
  }
});

test('featured ids are unique', () => {
  const ids = FEATURED_EDITIONS.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('getEditions falls back to featured editions without storage', () => {
  resetEditionCatalog();
  const editions = getEditions();
  assert.ok(editions.length >= FEATURED_EDITIONS.length);
  assert.equal(findEdition('abu-bakr-zakaria').id, 'abu-bakr-zakaria');
  // Unknown ids degrade to the first featured edition instead of throwing.
  assert.equal(findEdition('does-not-exist').id, FEATURED_EDITIONS[0].id);
});

test('groupEditions keeps featured first and filters by name or author', () => {
  const { featured, groups } = groupEditions(getEditions());
  assert.ok(featured.length > 0);
  assert.ok(featured.every((e) => e.featured));
  assert.ok(featured.some((e) => e.language === 'bn'), 'Bengali featured tafsirs must be listed');
  // Discovered (non-featured) editions are always grouped under a known language.
  for (const group of groups) {
    assert.ok(group.editions.length > 0);
    assert.ok(group.editions.every((e) => !e.featured && groupOf(e.language) === group.code));
  }

  const search = groupEditions(getEditions(), 'qurtubi');
  const hits = [...search.featured, ...search.groups.flatMap((g) => g.editions)];
  assert.ok(hits.length > 0);
  assert.ok(hits.every((e) => `${e.nameBn} ${e.nameEn} ${e.authorBn} ${e.authorEn}`.toLowerCase().includes('qurtubi')));

  const none = groupEditions(getEditions(), 'zzz-no-such-tafsir');
  assert.equal(none.featured.length + none.groups.length, 0);
});

test('language helpers map every edition into a known group', () => {
  const codes = LANGUAGE_GROUPS.map((g) => g.code);
  for (const edition of FEATURED_EDITIONS) {
    assert.ok(codes.includes(groupOf(edition.language)));
  }
  assert.equal(groupOf('ru'), 'other');
  assert.equal(groupOf('ku'), 'other');
  assert.equal(groupOf('ar'), 'ar');
  assert.equal(languageLabel('ru', 'bn'), 'রুশ');
  assert.equal(languageLabel('ar', 'en'), 'Arabic');
});

test('reference catalogue lists the requested classical works', () => {
  const names = TAFSIR_REFERENCE_CATALOG.map((r) => r.nameEn).join(' | ');
  for (const needle of ['al-Razi', 'al-Baydawi', 'Kashshaf', 'al-Shawkani', 'Ruh al-Ma', 'al-Durr', 'Ibn Abi Hatim', 'Abd al-Razzaq', 'Mujahid', 'Wahidi', 'Zad al-Masir', 'Uthaymeen', 'Zubdat', 'Tawdihul', 'Usmani', 'Mazhari', 'Tadabbur', 'Fi Zilal', 'Tafhim', 'Al-Mizan', 'al-Manar', 'Study Quran', 'Ziaul', 'Nurul', 'Mujibur', 'Abbas Ali']) {
    assert.ok(names.includes(needle), `missing reference entry for ${needle}`);
  }
  const ids = TAFSIR_REFERENCE_CATALOG.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
});
