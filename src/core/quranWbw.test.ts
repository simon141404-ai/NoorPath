import test from 'node:test';
import assert from 'node:assert/strict';
import { BUNDLED_SURAHS } from '../data/quranData';
import { BUNDLED_WBW, getBundledWbw } from '../data/quranWbwData';
import { mergeWbwResponses } from './quranWbwAdapter';

test('BUNDLED_WBW covers all 16 bundled offline Surahs with exact Ayah counts', () => {
  const bundledNums = Object.keys(BUNDLED_SURAHS).map(Number).sort((a, b) => a - b);
  assert.equal(bundledNums.length, 16);

  for (const num of bundledNums) {
    const wbw = getBundledWbw(num);
    assert.ok(wbw, `Missing WBW data for Surah ${num}`);
    const expectedAyahs = BUNDLED_SURAHS[num].ayahs.length;
    assert.equal(Object.keys(wbw).length, expectedAyahs, `Ayah count mismatch for Surah ${num}`);

    for (let a = 1; a <= expectedAyahs; a++) {
      const words = wbw[a];
      assert.ok(Array.isArray(words) && words.length > 0, `Empty word list for ${num}:${a}`);
      words.forEach((w, idx) => {
        assert.equal(w.position, idx + 1, `Invalid position at ${num}:${a} word ${idx + 1}`);
        assert.ok(w.arabic.trim().length > 0, `Empty Arabic at ${num}:${a}:${w.position}`);
        assert.ok(w.bn.trim().length > 0, `Empty Bengali gloss at ${num}:${a}:${w.position}`);
        assert.ok(w.en.trim().length > 0, `Empty English gloss at ${num}:${a}:${w.position}`);
      });
    }
  }
});

test('BUNDLED_WBW Surah 1 and Surah 112 have accurate word counts', () => {
  assert.equal(BUNDLED_WBW[1][1].length, 4); // Bismillahir Rahmanir Rahim
  assert.equal(BUNDLED_WBW[1][5].length, 4); // Iyyaka na'budu wa iyyaka nasta'in
  assert.equal(BUNDLED_WBW[112][1].length, 4); // Qul huwa Allahu ahad
  assert.equal(BUNDLED_WBW[112][2].length, 2); // Allahus Samad
});

test('mergeWbwResponses merges BN and EN words and skips verse-end markers', () => {
  const bn = [
    {
      verse_number: 1,
      words: [
        { position: 1, char_type_name: 'word', text_uthmani: 'قُلْ', translation: { text: 'বলুন' }, transliteration: { text: 'qul' } },
        { position: 2, char_type_name: 'word', text_uthmani: 'هُوَ', translation: { text: 'তিনি' } },
        { position: 3, char_type_name: 'end', text_uthmani: '١', translation: { text: '(১)' } },
      ],
    },
  ];
  const en = [
    {
      verse_number: 1,
      words: [
        { position: 1, char_type_name: 'word', text_uthmani: 'قُلْ', translation: { text: 'Say' } },
        { position: 2, char_type_name: 'word', text_uthmani: 'هُوَ', translation: { text: 'He' } },
        { position: 3, char_type_name: 'end', text_uthmani: '١', translation: { text: '(1)' } },
      ],
    },
  ];
  const merged = mergeWbwResponses(bn, en);
  assert.equal(merged[1].length, 2);
  assert.deepEqual(merged[1][0], {
    position: 1,
    arabic: 'قُلْ',
    bn: 'বলুন',
    en: 'Say',
    transliteration: 'qul',
  });
  assert.deepEqual(merged[1][1], {
    position: 2,
    arabic: 'هُوَ',
    bn: 'তিনি',
    en: 'He',
  });
});
