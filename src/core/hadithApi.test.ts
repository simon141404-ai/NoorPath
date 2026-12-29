import assert from 'node:assert/strict';
import test from 'node:test';
import { FULL_COLLECTIONS, HADITH_LANGS } from './hadithApi';
import { HADITH_COLLECTIONS } from '../data/duaHadithData';
import { HISNUL_CATEGORY_SLUG, HISNUL_CHAPTERS, HISNUL_DUAS } from '../data/hisnulMuslimData';

test('browsable collections carry complete bilingual metadata', () => {
  assert.ok(FULL_COLLECTIONS.length >= 9, `expected at least 9 collections, found ${FULL_COLLECTIONS.length}`);
  const slugs = new Set<string>();
  for (const col of FULL_COLLECTIONS) {
    assert.ok(!slugs.has(col.slug), `duplicate slug ${col.slug}`);
    slugs.add(col.slug);
    assert.ok(col.languages.length > 0, `${col.slug} lists no editions`);
    assert.ok(col.titleBn.trim().length > 0 && col.titleEn.trim().length > 0, `${col.slug} missing titles`);
    assert.ok(col.descriptionBn.trim().length > 20, `${col.slug} missing Bengali description`);
  }
  for (const slug of ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik']) {
    assert.ok(slugs.has(slug), `missing ${slug} collection`);
  }
});

test('curated collections without a remote edition stay curated-only', () => {
  const browsable = new Set(FULL_COLLECTIONS.map((c) => c.slug));
  assert.ok(browsable.has('bukhari') && browsable.has('muslim'));
  // Riyad as-Salihin has no edition in the open dataset, so it is curated only.
  assert.ok(HADITH_COLLECTIONS.some((c) => c.slug === 'riyad'));
});

test('hadith languages cover the shipped translation editions', () => {
  const codes = HADITH_LANGS.map((l) => l.code);
  assert.equal(new Set(codes).size, codes.length, 'duplicate language codes');
  for (const code of ['ben', 'eng', 'ara', 'urd']) {
    assert.ok(codes.includes(code as (typeof codes)[number]), `missing ${code} edition`);
  }
  for (const lang of HADITH_LANGS) {
    assert.ok(lang.labelBn.trim().length > 0 && lang.labelEn.trim().length > 0, `${lang.code} missing labels`);
  }
});

test('Hisnul Muslim duas are unique, complete and filed under one category', () => {
  assert.ok(HISNUL_DUAS.length >= 25, `expected at least 25 duas, found ${HISNUL_DUAS.length}`);
  const ids = new Set<string>();
  const arabic = new Set<string>();
  for (const dua of HISNUL_DUAS) {
    assert.ok(!ids.has(dua.id), `duplicate id ${dua.id}`);
    ids.add(dua.id);
    assert.ok(!arabic.has(dua.arabic), `duplicate arabic text on ${dua.id}`);
    arabic.add(dua.arabic);
    assert.equal(dua.category, HISNUL_CATEGORY_SLUG, `${dua.id} filed under ${dua.category}`);
    assert.ok(dua.arabic.trim().length > 3, `${dua.id} missing arabic`);
    assert.ok(dua.meaningBn.trim().length > 5, `${dua.id} missing Bengali meaning`);
    assert.ok(dua.transliterationBn.trim().length > 3, `${dua.id} missing transliteration`);
    assert.ok(dua.reference.trim().length > 3, `${dua.id} missing reference`);
    assert.ok((dua.gradeBn ?? '').trim().length > 0, `${dua.id} missing grade`);
  }
});

test('Hisnul Muslim chapter titles are bilingual', () => {
  assert.ok(HISNUL_CHAPTERS.length >= 5);
  const ids = new Set<string>();
  for (const chapter of HISNUL_CHAPTERS) {
    assert.ok(!ids.has(chapter.id), `duplicate chapter id ${chapter.id}`);
    ids.add(chapter.id);
    assert.ok(chapter.titleBn.trim().length > 0 && chapter.titleEn.trim().length > 0);
  }
});
