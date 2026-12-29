import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bnToLatin,
  getCategoryCounts,
  getDuaById,
  getDuasByCategory,
  normalizeArabic,
  resolveDuaAudio,
  searchDuas,
} from './duaService';
import { DUA_CATEGORIES, DUAS } from '../data/duaHadithData';

test('every dua has a source reference, arabic text and a known category', () => {
  const slugs = new Set(DUA_CATEGORIES.map((c) => c.slug));
  assert.ok(DUAS.length >= 40, `expected at least 40 duas, found ${DUAS.length}`);
  const ids = new Set<string>();
  for (const dua of DUAS) {
    assert.ok(dua.reference.trim().length > 3, `${dua.id} missing reference`);
    assert.ok(dua.arabic.trim().length > 3, `${dua.id} missing arabic`);
    assert.ok(dua.meaningBn.trim().length > 5, `${dua.id} missing Bengali meaning`);
    assert.ok(dua.transliterationBn.trim().length > 3, `${dua.id} missing transliteration`);
    assert.ok(slugs.has(dua.category), `${dua.id} uses unknown category ${dua.category}`);
    for (const extra of dua.categories ?? []) {
      assert.ok(slugs.has(extra), `${dua.id} uses unknown secondary category ${extra}`);
    }
    assert.ok(!ids.has(dua.id), `duplicate dua id ${dua.id}`);
    ids.add(dua.id);
  }
});

test('category counts only expose categories that actually contain duas', () => {
  const counts = getCategoryCounts();
  const withContent = counts.filter((c) => c.count > 0);
  assert.ok(withContent.length >= 20, `expected >= 20 populated categories, found ${withContent.length}`);
  assert.equal(withContent.reduce((sum, c) => sum + c.count, 0) >= DUAS.length, true);
});

test('Bangla text transliterates to Latin for phonetic matching', () => {
  assert.equal(bnToLatin('আল্লাহুম্মা'), 'allahumma');
  assert.equal(bnToLatin('রব্বানা'), 'rbbana');
  assert.equal(bnToLatin('৩৫'), '35');
});

test('search matches Bangla, Banglish, Arabic and serial number queries', () => {
  const byBangla = searchDuas('ঘুম থেকে');
  assert.ok(byBangla.length > 0, 'Bangla query should match the waking-up dua');
  assert.ok(byBangla.some((d) => d.arabic.includes('أَحْيَانَا')), 'waking-up dua should be found');

  const byBanglish = searchDuas('allahumma');
  assert.ok(byBanglish.length > 0, 'Banglish query should match duas containing Allahumma');

  const byArabic = searchDuas('رَبِّ زِدْنِي');
  assert.ok(byArabic.length > 0, 'Arabic query should match the knowledge dua');
  assert.ok(byArabic.some((d) => d.arabic.includes('زِدْنِي')), 'knowledge dua should be in the Arabic results');

  const byNumber = searchDuas('1');
  assert.equal(byNumber.length, 1);
  assert.equal(byNumber[0].id, DUAS[0].id);
});

test('Arabic normalisation strips diacritics so unvocalised queries match', () => {
  assert.equal(normalizeArabic('رَبِّ'), 'رب');
});

test('dua detail lookup, category filtering and audio resolution work', () => {
  for (const id of ['dua-quranic-4', 'dua-quranic-6']) {
    const dua = getDuaById(id);
    assert.ok(dua, `${id} should exist`);
    assert.ok(resolveDuaAudio(dua!)?.startsWith('https://everyayah.com/data/'), `${id} should resolve recitation audio`);
  }
  const quranic = getDuasByCategory('quranic');
  assert.ok(quranic.length >= 3);
  assert.ok(quranic.every((d) => d.category === 'quranic' || (d.categories ?? []).includes('quranic')));
});
