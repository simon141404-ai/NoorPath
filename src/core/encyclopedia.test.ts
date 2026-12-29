import test from 'node:test';
import assert from 'node:assert/strict';
import { ENCYCLOPEDIA_CATEGORIES } from '../data/encyclopediaCategories';
import {
  BUNDLED_ENCYCLOPEDIA_ARTICLES,
  getAllTafsirComparisons,
  getCategoryStats,
  getHadithGradeBadge,
  getThematicHadithEvidences,
  getThematicQuranEvidences,
} from './encyclopediaService';

test('ENCYCLOPEDIA_CATEGORIES covers all 12 numbered pillars', () => {
  assert.equal(ENCYCLOPEDIA_CATEGORIES.length, 12);
  ENCYCLOPEDIA_CATEGORIES.forEach((cat, idx) => {
    assert.equal(cat.number, idx + 1);
    assert.ok(cat.subtopics.length > 0, `Category ${cat.id} must define subtopics`);
    const hasMonograph = BUNDLED_ENCYCLOPEDIA_ARTICLES.some((a) => a.categoryId === cat.id);
    assert.ok(hasMonograph, `Category ${cat.id} must have at least one full 8-section monograph`);
  });
});

test('Every bundled monograph satisfies all 8 mandatory scholarly sections', () => {
  assert.ok(BUNDLED_ENCYCLOPEDIA_ARTICLES.length >= 16, 'expected at least 16 monographs');
  for (const art of BUNDLED_ENCYCLOPEDIA_ARTICLES) {
    assert.ok(art.definitionBn.trim().length > 20, `${art.slug}: missing definitionBn`);
    assert.ok(art.importanceBn.trim().length > 20, `${art.slug}: missing importanceBn`);
    assert.ok(art.quranEvidences.length >= 1, `${art.slug}: missing quranEvidences`);
    assert.ok(art.hadithEvidences.length >= 1, `${art.slug}: missing hadithEvidences`);
    assert.ok(art.tafsirViews.length >= 1, `${art.slug}: missing tafsirViews`);
    assert.ok(art.fiqh.classifications.length >= 1, `${art.slug}: missing fiqh classifications`);
    assert.ok(art.fiqh.madhabOpinions.length >= 1, `${art.slug}: missing madhab opinions`);
    assert.ok(art.practice.stepsBn.length >= 1, `${art.slug}: missing practice steps`);
    assert.ok(art.summaryBn.trim().length > 10, `${art.slug}: missing summaryBn`);
    assert.ok(art.references.length >= 1, `${art.slug}: missing references`);
    for (const he of art.hadithEvidences) {
      assert.ok(['muttafaqun', 'sahih', 'hasan', 'daif', 'unverified'].includes(he.grade));
      assert.ok(getHadithGradeBadge(he.grade).bn.length > 0);
    }
  }
});

test('Surah Al-Fatihah monograph includes 7 major comparative Tafsir works', () => {
  const fatihah = BUNDLED_ENCYCLOPEDIA_ARTICLES.find((a) => a.slug === 'surah-fatihah-tafsir');
  assert.ok(fatihah);
  assert.equal(fatihah.tafsirViews.length, 7);
  const works = fatihah.tafsirViews.map((t) => t.workBn).join(' ');
  ['আত-তাবারি', 'ইবনে কাসির', 'আল-কুরতুবি', 'আল-বাগাভি', 'আল-জালালাইন', 'আস-সাদি', 'মা’আরিফুল কুরআন'].forEach((w) => {
    assert.ok(works.includes(w), `Missing Tafsir work: ${w}`);
  });
});

test('Thematic indexes and honest category completeness stats compute accurately', () => {
  assert.ok(getAllTafsirComparisons('ইবনে কাসির').length >= 4);
  assert.ok(getThematicQuranEvidences('2:183').length === 1);
  assert.ok(getThematicHadithEvidences('', 'muttafaqun').length >= 2);
  const iman = ENCYCLOPEDIA_CATEGORIES[0];
  const stats = getCategoryStats(iman);
  assert.equal(stats.planned, 1);
  assert.ok(stats.percentPublished < 100, 'Category with planned subtopics must not report 100% complete');
});
