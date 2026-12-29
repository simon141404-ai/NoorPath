import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ENRICHED_SURAHS,
  filterAndSortSurahs,
  filterJuzBreakdowns,
  getQuranCorpusStats,
  JUZ_BREAKDOWNS,
  normalizeDigits,
} from './quranExplorer';

test('JUZ_BREAKDOWNS covers all 30 Juz and sums exactly to 6,236 Ayahs', () => {
  assert.equal(JUZ_BREAKDOWNS.length, 30);
  const total = JUZ_BREAKDOWNS.reduce((sum, jb) => sum + jb.totalAyahs, 0);
  assert.equal(total, 6236);
  assert.equal(JUZ_BREAKDOWNS[0].meta.startSurah, 1);
  assert.equal(JUZ_BREAKDOWNS[0].endSurah, 2);
  assert.equal(JUZ_BREAKDOWNS[0].endAyah, 141);
});

test('ENRICHED_SURAHS computes exact multi-Juz spans (e.g., Al-Baqarah spans Juz 1-3)', () => {
  const baqarah = ENRICHED_SURAHS.find((s) => s.number === 2)!;
  assert.deepEqual(baqarah.juzList, [1, 2, 3]);
  assert.equal(baqarah.juzRangeLabel, '1–3');
  assert.equal(baqarah.juzSegments[0].startAyah, 1);
  assert.equal(baqarah.juzSegments[0].endAyah, 141);
  assert.equal(baqarah.juzSegments[2].endAyah, 286);

  const fatihah = ENRICHED_SURAHS.find((s) => s.number === 1)!;
  assert.deepEqual(fatihah.juzList, [1]);

  const nas = ENRICHED_SURAHS.find((s) => s.number === 114)!;
  assert.deepEqual(nas.juzList, [30]);
});

test('Juz 30 contains all 37 short Surahs (78-114) totaling 564 Ayahs', () => {
  const juz30 = JUZ_BREAKDOWNS[29];
  assert.equal(juz30.meta.number, 30);
  assert.equal(juz30.segments.length, 37);
  assert.equal(juz30.segments[0].surahNumber, 78);
  assert.equal(juz30.segments[36].surahNumber, 114);
  assert.equal(juz30.totalAyahs, 564);
});

test('filterAndSortSurahs supports Bengali digits, Arabic, revelation place, Juz membership, and sorting', () => {
  assert.equal(normalizeDigits('১১৪'), '114');

  const yasinByBnNum = filterAndSortSurahs({
    search: '৩৬',
    revelation: 'all',
    juzFilter: 0,
    sort: 'number_asc',
    cachedSet: new Set(),
  });
  assert.ok(yasinByBnNum.some((s) => s.number === 36));

  const yasinByAr = filterAndSortSurahs({
    search: 'يس',
    revelation: 'all',
    juzFilter: 0,
    sort: 'number_asc',
    cachedSet: new Set(),
  });
  assert.equal(yasinByAr.length, 1);
  assert.equal(yasinByAr[0].number, 36);

  // Juz 2 should include Surah 2 (Al-Baqarah) even though its juzStart is 1
  const juz2 = filterAndSortSurahs({
    search: '',
    revelation: 'all',
    juzFilter: 2,
    sort: 'number_asc',
    cachedSet: new Set(),
  });
  assert.equal(juz2.length, 1);
  assert.equal(juz2[0].number, 2);

  const longest = filterAndSortSurahs({
    search: '',
    revelation: 'all',
    juzFilter: 0,
    sort: 'ayah_desc',
    cachedSet: new Set(),
  });
  assert.equal(longest[0].number, 2);
  assert.equal(longest[0].ayahCount, 286);

  const shortest = filterAndSortSurahs({
    search: '',
    revelation: 'all',
    juzFilter: 0,
    sort: 'ayah_asc',
    cachedSet: new Set(),
  });
  assert.equal(shortest[0].ayahCount, 3);

  const stats = getQuranCorpusStats();
  assert.equal(stats.totalSurahs, 114);
  assert.equal(stats.totalAyahs, 6236);
  assert.equal(stats.meccan + stats.medinan, 114);

  const juzByName = filterJuzBreakdowns('Amma', 0);
  assert.ok(juzByName.some((j) => j.meta.number === 30));

  const juz18 = filterJuzBreakdowns('Qad Aflaha', 0);
  assert.equal(juz18.length, 1);
  assert.equal(juz18[0].meta.number, 18);
});

test('search tolerates Bengali/English spelling variants and "সূরা" prefixes', () => {
  const find = (search: string) =>
    filterAndSortSurahs({ search, revelation: 'all', juzFilter: 0, sort: 'number_asc', cachedSet: new Set() });

  for (const term of ['ইয়াসিন', 'ইয়াসীন', 'ইয়াছিন', 'সূরা ইয়াসিন', 'সূরা ৩৬', 'yasin', 'yaseen', 'Ya-Sin']) {
    const result = find(term);
    assert.equal(result.length, 1, `expected exactly Surah 36 for "${term}"`);
    assert.equal(result[0].number, 36, `wrong Surah for "${term}"`);
  }

  assert.deepEqual(find('ফাতেহা').map((s) => s.number)[0], 1);
  assert.deepEqual(find('কাহফ').map((s) => s.number), [18]);

  // Exact matches keep priority: "নাস" must not fall back to fuzzy matches elsewhere.
  assert.deepEqual(find('নাস').map((s) => s.number), [110, 114]);
  assert.deepEqual(find('নিসা').map((s) => s.number), [4]);
});

test('Juz search treats a bare number as that Juz only', () => {
  assert.deepEqual(filterJuzBreakdowns('৫', 0).map((j) => j.meta.number), [5]);
  assert.deepEqual(filterJuzBreakdowns('5', 0).map((j) => j.meta.number), [5]);
  assert.deepEqual(filterJuzBreakdowns('পারা ৫', 0).map((j) => j.meta.number), [5]);
  assert.deepEqual(filterJuzBreakdowns('কাহফ', 0).map((j) => j.meta.number), [15, 16]);
});
