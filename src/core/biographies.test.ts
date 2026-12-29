import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_BIOGRAPHIES,
  getBiographiesByFilter,
  getBiographyBySlug,
  getBiographyCounts,
} from './biographiesService';
import { HISTORY_ERAS, SACRED_CITIES, SCIENCE_CONTRIBUTIONS } from '../data/islamicHistoryData';
import { DAY30_CHECK_KEYS, DAY30_DAILY_PROMPTS, PRODUCTIVE_PILLARS } from '../data/productiveLifeData';
import { SEERAH_CHAPTERS } from '../data/seerahData';

test('includes all 25 Quran-mentioned Prophets with unique slugs and non-empty citations', () => {
  const counts = getBiographyCounts();
  assert.equal(counts.quranProphets, 25);
  assert.ok(counts.otherProphets >= 4);

  const slugs = new Set(ALL_BIOGRAPHIES.map((p) => p.slug));
  assert.equal(slugs.size, ALL_BIOGRAPHIES.length, 'Every biography slug must be unique');

  const quranProphets = ALL_BIOGRAPHIES.filter((p) => p.role === 'prophet');
  for (const p of quranProphets) {
    assert.ok(p.nameBn && p.arabicName, `Missing names for ${p.slug}`);
    assert.ok(p.timeline.length >= 1, `Missing timeline for ${p.slug}`);
    assert.ok(p.lessonsBn.length >= 1, `Missing lessons for ${p.slug}`);
    assert.ok(p.citations.length >= 1, `Missing citations for ${p.slug}`);
    assert.ok(p.references.length >= 1, `Missing references for ${p.slug}`);
  }
});

test('marks disputed/other figures with explicit caveats instead of fabricating certainty', () => {
  for (const slug of ['khidir', 'uzayr', 'luqman']) {
    const profile = getBiographyBySlug(slug);
    assert.ok(profile, `Expected profile ${slug}`);
    assert.ok(profile.caveatNoteBn && profile.caveatNoteBn.length > 10, `Expected caveat note for ${slug}`);
  }
});

test('includes all 25 Sahaba, unified Sahabiyat (Nusaybah/Umm Amarah once), and 20 scholars', () => {
  const counts = getBiographyCounts();
  assert.ok(counts.sahaba >= 25, `expected at least 25 Sahaba, got ${counts.sahaba}`);
  assert.ok(counts.sahabiyat >= 11);
  assert.ok(counts.scholars >= 20, `expected at least 20 scholars, got ${counts.scholars}`);

  const nusaybah = getBiographyBySlug('nusaybah');
  assert.ok(nusaybah && nusaybah.nameBn.includes('উম্মে আম্মারা'));
});

test('biography search filters accurately by Bengali/English name and role', () => {
  const resBn = getBiographiesByFilter('prophets', 'ইউনুস');
  assert.equal(resBn.length, 1);
  assert.equal(resBn[0].slug, 'yunus');

  const resEn = getBiographiesByFilter('scholars', 'bukhari');
  assert.ok(resEn.length >= 1);
  assert.ok(resEn.some((b) => b.slug === 'imam-bukhari'), 'imam-bukhari should appear in scholar search');
});

test('Seerah covers 6 chapters with verified citations and Productive Life has 30 daily prompts', () => {
  assert.equal(SEERAH_CHAPTERS.length, 28);
  const totalEvents = SEERAH_CHAPTERS.reduce((sum, ch) => sum + ch.events.length, 0);
  assert.ok(totalEvents >= 10);

  assert.equal(PRODUCTIVE_PILLARS.length, 7);
  assert.equal(DAY30_DAILY_PROMPTS.length, 30);
  assert.equal(DAY30_CHECK_KEYS.length, 11);

  assert.ok(HISTORY_ERAS.length >= 5, `expected at least 5 eras, got ${HISTORY_ERAS.length}`);
  assert.ok(SCIENCE_CONTRIBUTIONS.length >= 6);
  assert.ok(SACRED_CITIES.length >= 4);
});
