import { ENCYCLOPEDIA_ARTICLES_PART1 } from '../data/encyclopediaArticlesPart1';
import { ENCYCLOPEDIA_ARTICLES_PART2 } from '../data/encyclopediaArticlesPart2';
import { ENCYCLOPEDIA_ARTICLES_PART3 } from '../data/encyclopediaArticlesPart3';
import { ENCYCLOPEDIA_ARTICLES_PART4 } from '../data/encyclopediaArticlesPart4';
import { ENCYCLOPEDIA_CATEGORIES } from '../data/encyclopediaCategories';
import type {
  EncyclopediaArticle,
  EncyclopediaCategory,
  HadithEvidence,
  HadithGrade,
  QuranEvidence,
  SalafFatwaNote,
  TafsirEntry,
} from '../types';
import { getState } from './store';

export const BUNDLED_ENCYCLOPEDIA_ARTICLES: EncyclopediaArticle[] = [
  ...ENCYCLOPEDIA_ARTICLES_PART1,
  ...ENCYCLOPEDIA_ARTICLES_PART2,
  ...ENCYCLOPEDIA_ARTICLES_PART3,
  ...ENCYCLOPEDIA_ARTICLES_PART4,
];

export function getAllCategories(): EncyclopediaCategory[] {
  const custom = getState().customCategories ?? [];
  return [...ENCYCLOPEDIA_CATEGORIES, ...custom];
}

export function getAllArticles(): EncyclopediaArticle[] {
  const { customArticles, articleOverrides } = getState();
  const bundledMerged = BUNDLED_ENCYCLOPEDIA_ARTICLES.map((art) => {
    const ov = articleOverrides?.[art.slug];
    return ov ? { ...art, ...ov } : art;
  });
  const customSlugs = new Set(customArticles.map((a) => a.slug));
  return [...customArticles, ...bundledMerged.filter((a) => !customSlugs.has(a.slug))];
}

export function getArticleBySlug(slug: string): EncyclopediaArticle | null {
  return getAllArticles().find((a) => a.slug === slug) ?? null;
}

export function getCategoryStats(cat: EncyclopediaCategory): {
  monographs: number;
  guides: number;
  planned: number;
  total: number;
  percentPublished: number;
} {
  const allCustom = (getState().customArticles ?? []).filter((a) => a.categoryId === cat.id).length;
  const monographs = cat.subtopics.filter((s) => s.status === 'monograph').length + allCustom;
  const guides = cat.subtopics.filter((s) => s.status === 'guide').length;
  const planned = cat.subtopics.filter((s) => s.status === 'planned').length;
  const total = monographs + guides + planned;
  const ready = monographs + guides;
  return {
    monographs,
    guides,
    planned,
    total,
    percentPublished: total > 0 ? Math.round((ready / total) * 100) : 0,
  };
}

export function getLibraryTotals() {
  const articles = getAllArticles();
  const categories = getAllCategories();
  const quranCount = articles.reduce((sum, a) => sum + a.quranEvidences.length, 0);
  const hadithCount = articles.reduce((sum, a) => sum + a.hadithEvidences.length, 0);
  const tafsirCount = articles.reduce((sum, a) => sum + a.tafsirViews.length, 0);
  const salafCount = articles.reduce((sum, a) => sum + a.salafNotes.length, 0);
  return {
    categories: categories.length,
    monographs: articles.length,
    quranCount,
    hadithCount,
    tafsirCount,
    salafCount,
  };
}

export interface IndexedTafsirRow extends TafsirEntry {
  articleSlug: string;
  articleTitleBn: string;
  articleTitleEn: string;
}

export function getAllTafsirComparisons(filterWork = ''): IndexedTafsirRow[] {
  const q = filterWork.trim().toLowerCase();
  const rows: IndexedTafsirRow[] = [];
  for (const art of getAllArticles()) {
    for (const tv of art.tafsirViews) {
      if (
        !q ||
        tv.workBn.toLowerCase().includes(q) ||
        tv.workEn.toLowerCase().includes(q) ||
        tv.authorBn.toLowerCase().includes(q) ||
        tv.summaryBn.toLowerCase().includes(q) ||
        tv.summaryEn.toLowerCase().includes(q) ||
        tv.verseRef.toLowerCase().includes(q)
      ) {
        rows.push({
          ...tv,
          articleSlug: art.slug,
          articleTitleBn: art.titleBn,
          articleTitleEn: art.titleEn,
        });
      }
    }
  }
  return rows;
}

export interface IndexedQuranRow extends QuranEvidence {
  articleSlug: string;
  articleTitleBn: string;
  articleTitleEn: string;
}

export function getThematicQuranEvidences(query = ''): IndexedQuranRow[] {
  const q = query.trim().toLowerCase();
  const out: IndexedQuranRow[] = [];
  for (const art of getAllArticles()) {
    for (const qe of art.quranEvidences) {
      if (
        !q ||
        qe.ref.toLowerCase().includes(q) ||
        qe.surahNameBn.toLowerCase().includes(q) ||
        qe.surahNameEn.toLowerCase().includes(q) ||
        qe.translationBn.toLowerCase().includes(q) ||
        qe.translationEn.toLowerCase().includes(q) ||
        art.titleBn.toLowerCase().includes(q)
      ) {
        out.push({
          ...qe,
          articleSlug: art.slug,
          articleTitleBn: art.titleBn,
          articleTitleEn: art.titleEn,
        });
      }
    }
  }
  return out;
}

export interface IndexedHadithRow extends HadithEvidence {
  articleSlug: string;
  articleTitleBn: string;
  articleTitleEn: string;
}

export function getThematicHadithEvidences(query = '', gradeFilter: HadithGrade | 'all' = 'all'): IndexedHadithRow[] {
  const q = query.trim().toLowerCase();
  const out: IndexedHadithRow[] = [];
  for (const art of getAllArticles()) {
    for (const he of art.hadithEvidences) {
      if (gradeFilter !== 'all' && he.grade !== gradeFilter) continue;
      if (
        !q ||
        he.bookBn.toLowerCase().includes(q) ||
        he.bookEn.toLowerCase().includes(q) ||
        he.translationBn.toLowerCase().includes(q) ||
        he.translationEn.toLowerCase().includes(q) ||
        art.titleBn.toLowerCase().includes(q)
      ) {
        out.push({
          ...he,
          articleSlug: art.slug,
          articleTitleBn: art.titleBn,
          articleTitleEn: art.titleEn,
        });
      }
    }
  }
  return out;
}

export interface IndexedSalafRow extends SalafFatwaNote {
  articleSlug: string;
  articleTitleBn: string;
  articleTitleEn: string;
}

export function getAllSalafNotes(): IndexedSalafRow[] {
  const out: IndexedSalafRow[] = [];
  for (const art of getAllArticles()) {
    for (const sn of art.salafNotes) {
      out.push({
        ...sn,
        articleSlug: art.slug,
        articleTitleBn: art.titleBn,
        articleTitleEn: art.titleEn,
      });
    }
  }
  return out;
}

export function getHadithGradeBadge(grade: HadithGrade): { bn: string; en: string; cls: string } {
  switch (grade) {
    case 'muttafaqun':
      return { bn: 'মুত্তাফাকুন আলাইহি', en: 'Agreed Upon', cls: 'bg-[var(--np-primary-soft)] text-[var(--np-primary)] border-[var(--np-primary)]/40' };
    case 'sahih':
      return { bn: 'সহিহ', en: 'Sahih', cls: 'bg-[var(--np-primary-soft)] text-[var(--np-primary)] border-[var(--np-primary)]/40' };
    case 'hasan':
      return { bn: 'হাসান', en: 'Hasan', cls: 'bg-[#EBF4FF] dark:bg-[#10253E] text-[#1E4B7A] dark:text-[#86B9F2] border-[#1E4B7A]/30' };
    case 'daif':
      return { bn: 'জয়িফ (দুর্বল)', en: 'Da’if (Weak)', cls: 'bg-[#FFF5E5] dark:bg-[#2F210B] text-[#8C5A14] dark:text-[#F0C87B] border-[#8C5A14]/40' };
    default:
      return { bn: 'অযাচাইকৃত', en: 'Unverified', cls: 'bg-[var(--np-surface-soft)] text-[var(--np-text-muted)] border-[var(--np-border)]' };
  }
}

export function getFiqhLevelBadge(level: string): { bn: string; en: string; cls: string } {
  const map: Record<string, { bn: string; en: string; cls: string }> = {
    farz: { bn: 'ফরজ', en: 'Fard', cls: 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]' },
    wajib: { bn: 'ওয়াজিব', en: 'Wajib', cls: 'bg-[var(--np-gold-soft)] text-[#7A5110] dark:text-[#F0C87B]' },
    sunnah: { bn: 'সুন্নত', en: 'Sunnah', cls: 'bg-[#EBF4FF] dark:bg-[#10253E] text-[#1E4B7A] dark:text-[#86B9F2]' },
    mustahab: { bn: 'মুস্তাহাব', en: 'Mustahab', cls: 'bg-[var(--np-surface-soft)] text-[var(--np-text-secondary)]' },
    mubah: { bn: 'মুবাহ', en: 'Mubah', cls: 'bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]' },
    makruh: { bn: 'মাকরুহ', en: 'Makruh', cls: 'bg-[#FFF5E5] dark:bg-[#2F210B] text-[#8C5A14] dark:text-[#F0C87B]' },
    haram: { bn: 'হারাম', en: 'Haram', cls: 'bg-[#FDECEC] dark:bg-[#3A1515] text-[#9E2A2B] dark:text-[#F49797]' },
  };
  return map[level] ?? map.mubah;
}
