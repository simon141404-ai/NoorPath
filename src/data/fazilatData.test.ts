import assert from 'node:assert/strict';
import test from 'node:test';
import { AYAH_FAZILAT, getAyahFazilat } from './ayahFazilatData';
import { DUA_CATEGORY_FAZILAT } from './duaFazilatData';
import { HADITH_TOPIC_GUIDE } from './hadithTopicsGuide';
import { ASMA_AMAL_BN } from './asmaAmalData';

test('ayah fazilat keys are valid surah:ayah pairs', () => {
  const keys = Object.keys(AYAH_FAZILAT);
  assert.ok(keys.length >= 10, 'expected at least ten verse virtues');
  for (const k of keys) {
    const [surah, ayah] = k.split(':').map(Number);
    assert.ok(surah >= 1 && surah <= 114, `surah out of range in ${k}`);
    assert.ok(ayah >= 1, `ayah must start at 1 in ${k}`);
    assert.ok(AYAH_FAZILAT[k].textBn.length > 20);
    assert.ok(AYAH_FAZILAT[k].sourceBn.length > 0);
  }
  assert.equal(getAyahFazilat(2, 255)?.sourceBn.includes('বুখারি'), true);
  assert.equal(getAyahFazilat(2, 254), undefined);
});

test('dua category virtues reference a source', () => {
  const entries = Object.entries(DUA_CATEGORY_FAZILAT);
  assert.ok(entries.length >= 15);
  for (const [slug, fz] of entries) {
    assert.ok(slug.length > 0);
    assert.ok(fz.bn.length > 30, `${slug} needs a Bengali virtue`);
    assert.ok(fz.sourceBn.length > 0, `${slug} needs a source`);
  }
});

test('hadith topic guide covers the major chapters with points and reading paths', () => {
  assert.ok(HADITH_TOPIC_GUIDE.length >= 15);
  const ids = new Set(HADITH_TOPIC_GUIDE.map((t) => t.id));
  assert.equal(ids.size, HADITH_TOPIC_GUIDE.length, 'topic ids must be unique');
  for (const topic of HADITH_TOPIC_GUIDE) {
    assert.ok(topic.pointsBn.length >= 3, `${topic.id} needs key points`);
    assert.ok(topic.pointsEn.length === topic.pointsBn.length, `${topic.id} points must match in both languages`);
    assert.ok(topic.whereBn.length > 0 && topic.whereEn.length > 0);
  }
});

test('asma amal notes exist for all ninety-nine names', () => {
  for (let n = 1; n <= 99; n += 1) {
    assert.ok(ASMA_AMAL_BN[n] && ASMA_AMAL_BN[n].length > 10, `missing practice note for name ${n}`);
  }
});
