import { DUA_CATEGORIES, DUAS } from '../data/duaHadithData';
import type { DuaCategory, DuaItem } from '../types';

const BN_TO_LATIN: Record<string, string> = {
  'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou',
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng', 'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n',
  'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n', 'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
  'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm', 'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh',
  'স': 's', 'হ': 'h', 'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y', 'ৎ': 't', 'ং': 'ng', 'ঃ': 'h', 'ঁ': '',
  'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi',
  'ো': 'o', 'ৌ': 'ou', '্': '',
};

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function bnToLatin(input: string): string {
  let out = '';
  for (const ch of input) {
    if (BN_TO_LATIN[ch] !== undefined) out += BN_TO_LATIN[ch];
    else if (BN_DIGITS.includes(ch)) out += String(BN_DIGITS.indexOf(ch));
    else out += ch;
  }
  return out;
}

/** Latin/phonetic normalisation shared by Banglish, English and transliterated Arabic. */
export function normalizeLatin(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’ʿʾ'`´]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Arabic diacritics and tatweel removal so unvocalised queries still match. */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

const IS_ARABIC = /[\u0600-\u06FF]/;

export function duaNumber(dua: DuaItem): number {
  return DUAS.findIndex((d) => d.id === dua.id) + 1;
}

export function categoryTitle(slug: string, lang: 'bn' | 'en' = 'bn'): string {
  const cat = DUA_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return slug;
  return lang === 'bn' ? cat.titleBn : cat.titleEn;
}

function duaHaystack(dua: DuaItem): { bn: string; latin: string; arabic: string; number: string } {
  const cats = [dua.category, ...(dua.categories ?? [])].map((c) => categoryTitle(c, 'bn')).join(' ');
  const catsEn = [dua.category, ...(dua.categories ?? [])].map((c) => categoryTitle(c, 'en')).join(' ');
  const bn = [dua.titleBn, dua.meaningBn, dua.transliterationBn, dua.reference, dua.whenBn ?? '', dua.explanationBn ?? '', cats, ...(dua.tags ?? [])]
    .join(' ')
    .toLowerCase();
  const latin = normalizeLatin(
    [dua.titleEn, dua.meaningEn, dua.transliterationBn, dua.reference, catsEn, ...(dua.tags ?? [])].join(' ') +
      ' ' +
      bnToLatin(bn)
  );
  return {
    bn,
    latin,
    arabic: normalizeArabic(dua.arabic),
    number: String(duaNumber(dua)),
  };
}

export interface DuaSearchResult {
  dua: DuaItem;
  score: number;
}

/** Bangla / Banglish / Arabic / English / reference / serial-number search. */
export function searchDuas(query: string, categorySlug?: string): DuaItem[] {
  const pool = categorySlug
    ? DUAS.filter((d) => d.category === categorySlug || (d.categories ?? []).includes(categorySlug))
    : DUAS;
  const q = query.trim();
  if (!q) return pool;

  if (/^\d{1,3}$/.test(q)) {
    const num = Number(q);
    const exact = pool.find((d) => duaNumber(d) === num);
    if (exact) return [exact];
  }

  const arabicQuery = IS_ARABIC.test(q) ? normalizeArabic(q) : '';
  const latinQuery = arabicQuery ? '' : normalizeLatin(bnToLatin(q));
  const bnQuery = q.toLowerCase();

  const scored: DuaSearchResult[] = [];
  for (const dua of pool) {
    const hay = duaHaystack(dua);
    let score = 0;
    if (hay.number === q) score += 60;
    if (bnQuery.length > 1 && hay.bn.includes(bnQuery)) score += 40;
    if (arabicQuery && hay.arabic.includes(arabicQuery)) score += 45;
    if (latinQuery) {
      if (hay.latin.includes(latinQuery)) score += 35;
      const tokens = latinQuery.split(' ').filter((t) => t.length > 2);
      if (tokens.length > 1 && tokens.every((tok) => hay.latin.includes(tok))) score += 20;
    }
    if (score > 0) scored.push({ dua, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((r) => r.dua);
}

export function getDuaById(id: string): DuaItem | undefined {
  return DUAS.find((d) => d.id === id);
}

export function getDuasByCategory(slug: string): DuaItem[] {
  return DUAS.filter((d) => d.category === slug || (d.categories ?? []).includes(slug));
}

export function getCategoryCounts(): Array<{ category: DuaCategory; count: number }> {
  return DUA_CATEGORIES.map((category) => ({ category, count: getDuasByCategory(category.slug).length }));
}

/** Licensed recitation audio: explicit URL first, otherwise the Quran ayah recitation. */
export function resolveDuaAudio(dua: DuaItem): string | undefined {
  if (dua.audioUrl) return dua.audioUrl;
  if (dua.quran) {
    const pad = (n: number) => String(n).padStart(3, '0');
    return `https://everyayah.com/data/Alafasy_128kbps/${pad(dua.quran.surah)}${pad(dua.quran.ayah)}.mp3`;
  }
  return undefined;
}

export function duaSlug(dua: DuaItem): string {
  return dua.id;
}

export function relatedDuas(dua: DuaItem, limit = 4): DuaItem[] {
  const cats = new Set([dua.category, ...(dua.categories ?? [])]);
  return DUAS.filter((d) => d.id !== dua.id && (cats.has(d.category) || (d.categories ?? []).some((c) => cats.has(c)))).slice(0, limit);
}
