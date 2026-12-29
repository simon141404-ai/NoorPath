import assert from 'node:assert/strict';
import test from 'node:test';
import { QURAN_META } from '../data/quranData';
import { searchBundledAyahs } from './quranAyahSearch';
import { isSajdaAyah, khatmDayIndex, quranAyahHref, SAJDA_AYAHS, surahProgressPercent } from './quranExtras';

test('every Sajda verse exists inside its Surah', () => {
  assert.equal(SAJDA_AYAHS.length, 15);
  SAJDA_AYAHS.forEach(({ surah, ayah }) => {
    const meta = QURAN_META.find((s) => s.number === surah);
    assert.ok(meta, `Surah ${surah} should exist`);
    assert.ok(ayah >= 1 && ayah <= meta.ayahCount, `Ayah ${surah}:${ayah} should be in range`);
    assert.equal(isSajdaAyah(surah, ayah), true);
  });
  assert.equal(isSajdaAyah(1, 1), false);
});

test('ayah links deep-link only when the ayah is not the first', () => {
  assert.equal(quranAyahHref(2, 1), '/quran/2');
  assert.equal(quranAyahHref(2, 255), '/quran/2#ayah-255');
});

test('surah progress percent is clamped and ayah based', () => {
  assert.equal(surahProgressPercent(1, 1), Math.round((1 / 7) * 100));
  assert.equal(surahProgressPercent(1, 7), 100);
  assert.equal(surahProgressPercent(1, 99), 100);
  assert.equal(surahProgressPercent(1, 0), 0);
});

test('khatm day index counts from the start date', () => {
  assert.equal(khatmDayIndex(null), null);
  const today = new Date().toISOString().slice(0, 10);
  assert.equal(khatmDayIndex(today), 1);
});

test('ayah search finds bundled translations by Bengali and English terms', () => {
  const bn = searchBundledAyahs('কষ্টের সাথেই');
  assert.ok(bn.length > 0);
  assert.equal(bn[0].surahNumber, 94);

  const en = searchBundledAyahs('hardship');
  assert.ok(en.length > 0);
  assert.ok(en.every((hit) => hit.surahNumber >= 1 && hit.ayahNumber >= 1));

  assert.equal(searchBundledAyahs('a').length, 0);
});
