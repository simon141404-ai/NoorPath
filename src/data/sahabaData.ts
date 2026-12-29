import type { BioCitation, BioSection, BiographyProfile, TimelineEvent } from '../types';
import type { CompanionSeed } from './biographySeedTypes';
import { SAHABA_SEEDS_1 } from './sahabaSeeds1';
import { SAHABA_SEEDS_2 } from './sahabaSeeds2';
import { SAHABA_SEEDS_3 } from './sahabaSeeds3';
import { SAHABA_SEEDS_4 } from './sahabaSeeds4';

export type { CompanionSeed } from './biographySeedTypes';

export function buildCompanionProfile(s: CompanionSeed, role: 'sahabi' | 'sahabiyah'): BiographyProfile {
  let index = 1;
  const nextTitle = (bn: string, en: string) => ({
    titleBn: `${index++}. ${bn}`,
    titleEn: en,
  });

  const sections: BioSection[] = [
    {
      ...nextTitle('জন্ম, বংশপরিচয় ও পরিবেশ', 'Birth, Lineage & Setting'),
      contentBn: `${s.eraBn}। ${s.lineageBn}${s.birthPlaceBn ? ` জন্মস্থান: ${s.birthPlaceBn}।` : ''}`,
      contentEn: `${s.eraEn}. ${s.lineageEn}${s.birthPlaceEn ? ` Born in ${s.birthPlaceEn}.` : ''}`,
    },
    { ...nextTitle('ইসলাম গ্রহণের ঘটনা', 'Embracing Islam'), contentBn: s.conversionBn, contentEn: s.conversionEn },
    {
      ...nextTitle('রাসুলুল্লাহ ﷺ-এর সাথে সম্পর্ক ও সাহচর্য', 'Companionship with the Prophet ﷺ'),
      contentBn: s.relationshipBn,
      contentEn: s.relationshipEn,
    },
    {
      ...nextTitle('ইসলামের জন্য অবদান ও খেদমত', 'Service to Islam'),
      contentBn: s.contributionBn,
      contentEn: s.contributionEn,
    },
    ...(s.battlesBn
      ? [{ ...nextTitle('গুরুত্বপূর্ণ যুদ্ধ ও অভিযান', 'Battles & Campaigns'), contentBn: s.battlesBn, contentEn: s.battlesEn ?? '' }]
      : []),
    { ...nextTitle('উল্লেখযোগ্য ঘটনা ও পরীক্ষা', 'Notable Events & Trials'), contentBn: s.eventsBn, contentEn: s.eventsEn },
    {
      ...nextTitle('ইলম, হাদিস বর্ণনা ও শিক্ষা', 'Knowledge & Hadith'),
      contentBn: `${s.knowledgeBn}${s.hadithCountBn ? ` ${s.hadithCountBn}` : ''}`,
      contentEn: `${s.knowledgeEn}${s.hadithCountEn ? ` ${s.hadithCountEn}` : ''}`,
    },
    { ...nextTitle('চরিত্র ও ব্যক্তিত্ব', 'Character & Personality'), contentBn: s.characterBn, contentEn: s.characterEn },
    { ...nextTitle('পরিবার ও সন্তান-সন্ততি', 'Family & Children'), contentBn: s.familyBn, contentEn: s.familyEn },
    {
      ...nextTitle('ইন্তেকাল ও ঐতিহাসিক উত্তরাধিকার', 'Passing & Legacy'),
      contentBn: `${s.passingBn}${s.deathPlaceBn ? ` সমাধিস্থল: ${s.deathPlaceBn}।` : ''}`,
      contentEn: `${s.passingEn}${s.deathPlaceEn ? ` Buried in ${s.deathPlaceEn}.` : ''}`,
    },
    ...(s.extraSections ?? []).map((extra) => ({
      ...nextTitle(extra.titleBn, extra.titleEn),
      contentBn: extra.contentBn,
      contentEn: extra.contentEn,
    })),
  ];

  const citations: BioCitation[] = [
    {
      type: 'hadith',
      ref: s.citationRef,
      textBn: s.citationBn,
      textEn: s.citationEn,
      gradeBn: 'সহিহ / প্রমাণিত উৎস',
      gradeEn: 'Verified source',
    },
  ];

  const timeline: TimelineEvent[] = [
    {
      periodBn: s.eraBn.split('—')[0].trim(),
      periodEn: s.eraEn.split('–')[0].trim(),
      titleBn: 'জন্ম ও বংশপরিচয়',
      titleEn: 'Birth & Lineage',
      detailBn: s.birthPlaceBn ? `${s.birthPlaceBn}-এ জন্ম। ${s.lineageBn}` : s.lineageBn,
      detailEn: s.birthPlaceEn ? `Born in ${s.birthPlaceEn}. ${s.lineageEn}` : s.lineageEn,
    },
    {
      periodBn: 'ইসলাম গ্রহণ',
      periodEn: 'Conversion',
      titleBn: 'ঈমানের আলো',
      titleEn: 'Embracing Faith',
      detailBn: s.conversionBn,
      detailEn: s.conversionEn,
    },
    {
      periodBn: 'খেদমত ও অবদান',
      periodEn: 'Service',
      titleBn: s.titleBn,
      titleEn: s.titleEn,
      detailBn: s.contributionBn,
      detailEn: s.contributionEn,
    },
    {
      periodBn: 'ইন্তেকাল',
      periodEn: 'Passing',
      titleBn: 'দুনিয়া থেকে বিদায়',
      titleEn: 'Return to Allah',
      detailBn: s.passingBn,
      detailEn: s.passingEn,
    },
  ];

  return {
    slug: s.slug,
    role,
    order: s.order,
    nameBn: s.nameBn,
    nameEn: s.nameEn,
    arabicName: s.arabicName,
    honorificBn: s.honorificBn ?? '(রা.)',
    honorificEn: s.honorificEn ?? '(RA)',
    titleBn: s.titleBn,
    titleEn: s.titleEn,
    eraBn: s.eraBn,
    eraEn: s.eraEn,
    birthPlaceBn: s.birthPlaceBn,
    birthPlaceEn: s.birthPlaceEn,
    deathPlaceBn: s.deathPlaceBn,
    deathPlaceEn: s.deathPlaceEn,
    hadithCountBn: s.hadithCountBn,
    hadithCountEn: s.hadithCountEn,
    lineageBn: s.lineageBn,
    lineageEn: s.lineageEn,
    shortSummaryBn: s.shortSummaryBn,
    shortSummaryEn: s.shortSummaryEn,
    tags: s.tags,
    hasLimitedInfo: s.hasLimitedInfo,
    evidenceStatus: s.caveatBn ? 'historical_disputed' : 'verified',
    timeline,
    sections,
    lessonsBn: s.lessonsBn,
    lessonsEn: s.lessonsEn,
    citations,
    references: s.references,
    relatedSlugs: s.relatedSlugs,
    caveatNoteBn: s.caveatBn,
  };
}

export const SAHABA_SEEDS: CompanionSeed[] = [
  ...SAHABA_SEEDS_1,
  ...SAHABA_SEEDS_2,
  ...SAHABA_SEEDS_3,
  ...SAHABA_SEEDS_4,
];

export const SAHABA_PROFILES: BiographyProfile[] = SAHABA_SEEDS.map((s) => buildCompanionProfile(s, 'sahabi'));
