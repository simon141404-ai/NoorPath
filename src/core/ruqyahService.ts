import { bnToLatin, normalizeArabic, normalizeLatin } from './duaService';
import { RUQYAH_CATEGORIES, RUQYAH_QURAN_ITEMS } from '../data/ruqyahCore';
import type { RuqyahCategory, RuqyahItem } from '../data/ruqyahCore';
import { RUQYAH_DUA_ITEMS } from '../data/ruqyahDuas';

export type { RuqyahCategory, RuqyahItem };

export const RUQYAH_ITEMS: RuqyahItem[] = [...RUQYAH_QURAN_ITEMS, ...RUQYAH_DUA_ITEMS];

const SAVED_KEY = 'noorpath_ruqyah_saved_v1';

export function ruqyahNumber(item: RuqyahItem): number {
  return RUQYAH_ITEMS.findIndex((entry) => entry.id === item.id) + 1;
}

export function getRuqyahCategory(slug: string): RuqyahCategory | undefined {
  return RUQYAH_CATEGORIES.find((category) => category.slug === slug);
}

export function categoryTitle(slug: string, lang: 'bn' | 'en' = 'bn'): string {
  const category = getRuqyahCategory(slug);
  if (!category) return slug;
  return lang === 'bn' ? category.titleBn : category.titleEn;
}

export function getRuqyahById(id: string): RuqyahItem | undefined {
  return RUQYAH_ITEMS.find((item) => item.id === id);
}

export function getRuqyahByCategory(slug: string): RuqyahItem[] {
  return RUQYAH_ITEMS.filter((item) => item.category === slug);
}

/** Category list with the number of entries, used by the hub cards. */
export function getRuqyahCategoryCounts(): Array<RuqyahCategory & { count: number }> {
  return RUQYAH_CATEGORIES.map((category) => ({
    ...category,
    count: RUQYAH_ITEMS.filter((item) => item.category === category.slug).length,
  }));
}

function fields(item: RuqyahItem): string[] {
  return [
    item.titleBn,
    item.titleEn,
    item.transliterationBn,
    item.meaningBn,
    item.meaningEn,
    item.instructionsBn,
    item.reference,
    item.gradeBn,
    item.gradeEn,
    categoryTitle(item.category, 'bn'),
    categoryTitle(item.category, 'en'),
  ];
}

/** Bengali and English text match as typed; the Latin index also answers Banglish queries. */
function haystack(item: RuqyahItem): string {
  const parts = fields(item);
  return normalizeLatin([...parts, bnToLatin(item.titleBn), bnToLatin(item.meaningBn)].join(' '));
}

function plainHaystack(item: RuqyahItem): string {
  return fields(item).join(' ').toLowerCase();
}

/** Keyword, transliteration, reference or Arabic search; an empty query lists everything. */
export function searchRuqyah(query: string, categorySlug?: string): RuqyahItem[] {
  const pool = categorySlug ? getRuqyahByCategory(categorySlug) : RUQYAH_ITEMS;
  const raw = query.trim();
  if (!raw) return pool;

  const plain = raw.toLowerCase();
  const latin = normalizeLatin(raw) || normalizeLatin(bnToLatin(raw));
  const arabic = normalizeArabic(raw);
  const asNumber = Number(raw.replace(/[^\d০-৯]/g, '').replace(/[০-৯]/g, (digit) => String('০১২৩৪৫৬৭৮৯'.indexOf(digit))));

  return pool.filter((item) => {
    if (Number.isFinite(asNumber) && asNumber > 0 && ruqyahNumber(item) === asNumber) return true;
    if (plain.length >= 2 && plainHaystack(item).includes(plain)) return true;
    if (latin && haystack(item).includes(latin)) return true;
    if (arabic.length >= 2 && normalizeArabic(item.arabic).includes(arabic)) return true;
    return false;
  });
}

export function readSavedRuqyah(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function isRuqyahSaved(id: string): boolean {
  return readSavedRuqyah().includes(id);
}

/** Returns true when the item is saved after the toggle. */
export function toggleRuqyahSaved(id: string): boolean {
  const saved = readSavedRuqyah();
  const next = saved.includes(id) ? saved.filter((entry) => entry !== id) : [...saved, id];
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  return next.includes(id);
}
