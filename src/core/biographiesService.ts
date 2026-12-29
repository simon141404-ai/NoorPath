import { PROPHETS_PART_1 } from '../data/prophetsPart1';
import { PROPHETS_PART_2 } from '../data/prophetsPart2';
import { SAHABA_PROFILES } from '../data/sahabaData';
import { SAHABIYAT_PROFILES } from '../data/sahabiyatData';
import { SCHOLARS_PROFILES } from '../data/scholarsData';
import { EXTRA_BIOGRAPHIES } from '../data/extraBiographies';
import { BIO_DEEP_SECTIONS } from '../data/biographyDeepDives';
import type { BiographyProfile, BiographyRole } from '../types';

const BASE_BIOGRAPHIES: BiographyProfile[] = [
  ...PROPHETS_PART_1,
  ...PROPHETS_PART_2,
  ...SAHABA_PROFILES,
  ...SAHABIYAT_PROFILES,
  ...SCHOLARS_PROFILES,
  ...EXTRA_BIOGRAPHIES,
];

/** Hand-written deep-dive sections are appended to the generated profile sections. */
export const ALL_BIOGRAPHIES: BiographyProfile[] = BASE_BIOGRAPHIES.map((profile) => {
  const deep = BIO_DEEP_SECTIONS[profile.slug];
  if (!deep) return profile;
  return {
    ...profile,
    sections: [...profile.sections, ...deep],
    hasLimitedInfo: false,
  };
});

export type BiographyFilter = 'all' | 'prophets' | 'sahaba' | 'sahabiyat' | 'scholars';

export function getRoleMeta(role: BiographyRole): { bn: string; en: string; badgeClass: string } {
  switch (role) {
    case 'prophet':
      return {
        bn: 'নবী ও রাসুল',
        en: 'Prophet',
        badgeClass: 'bg-[var(--np-primary-soft)] text-[var(--np-primary)] border-[var(--np-primary)]/30',
      };
    case 'other_prophet':
      return {
        bn: 'বর্ণিত নবী/মনীষী',
        en: 'Other Honored Figure',
        badgeClass: 'bg-[var(--np-gold-soft)] text-[var(--np-gold)] border-[var(--np-gold)]/30',
      };
    case 'sahabi':
      return {
        bn: 'সাহাবি',
        en: 'Sahabi',
        badgeClass: 'bg-[#E0F2FE]/70 dark:bg-[#0C4A6E]/30 text-[#0369A1] dark:text-[#7DD3FC] border-[#0284C7]/25',
      };
    case 'sahabiyah':
      return {
        bn: 'সাহাবিয়া',
        en: 'Sahabiyah',
        badgeClass: 'bg-[#FCE7F3]/70 dark:bg-[#831843]/30 text-[#9D174D] dark:text-[#F9A8D4] border-[#DB2777]/25',
      };
    case 'tabiin':
      return {
        bn: 'তাবেঈ ইমাম',
        en: 'Tabi’i Imam',
        badgeClass: 'bg-[#EDE9FE]/70 dark:bg-[#4C1D95]/30 text-[#6D28D9] dark:text-[#C4B5FD] border-[#7C3AED]/25',
      };
    case 'scholar':
    default:
      return {
        bn: 'ইমাম ও মনীষী',
        en: 'Great Scholar',
        badgeClass: 'bg-[#F3F4F6] dark:bg-[#1F2937] text-[var(--np-text-secondary)] border-[var(--np-border)]',
      };
  }
}

export function getBiographyBySlug(slug: string): BiographyProfile | undefined {
  return ALL_BIOGRAPHIES.find((p) => p.slug === slug);
}

export function getBiographiesByFilter(filter: BiographyFilter, query = ''): BiographyProfile[] {
  const byRole = ALL_BIOGRAPHIES.filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'prophets') return p.role === 'prophet' || p.role === 'other_prophet';
    if (filter === 'sahaba') return p.role === 'sahabi';
    if (filter === 'sahabiyat') return p.role === 'sahabiyah';
    if (filter === 'scholars') return p.role === 'tabiin' || p.role === 'scholar';
    return true;
  });

  const q = query.trim().toLowerCase();
  if (!q) return byRole;

  return byRole.filter((p) => {
    const haystack = [
      p.nameBn,
      p.nameEn,
      p.arabicName,
      p.titleBn,
      p.titleEn,
      p.eraBn,
      p.eraEn,
      p.shortSummaryBn,
      p.shortSummaryEn,
      ...p.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getBiographyCounts() {
  return {
    total: ALL_BIOGRAPHIES.length,
    quranProphets: ALL_BIOGRAPHIES.filter((p) => p.role === 'prophet').length,
    otherProphets: ALL_BIOGRAPHIES.filter((p) => p.role === 'other_prophet').length,
    sahaba: ALL_BIOGRAPHIES.filter((p) => p.role === 'sahabi').length,
    sahabiyat: ALL_BIOGRAPHIES.filter((p) => p.role === 'sahabiyah').length,
    scholars: ALL_BIOGRAPHIES.filter((p) => p.role === 'tabiin' || p.role === 'scholar').length,
  };
}

export function getRelatedBiographies(profile: BiographyProfile): BiographyProfile[] {
  const list: BiographyProfile[] = [];
  for (const slug of profile.relatedSlugs) {
    const found = getBiographyBySlug(slug);
    if (found && !list.some((x) => x.slug === found.slug)) {
      list.push(found);
    }
  }
  return list;
}
