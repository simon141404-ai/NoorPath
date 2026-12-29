import { ALL_114_SURAHS, JUZ_INDEX, type JuzMeta } from '../data/surahIndex';
import type { SurahMeta } from '../types';

export type RevelationFilter = 'all' | 'meccan' | 'medinan' | 'offline' | 'wbw';
export type SurahSortMode = 'number_asc' | 'number_desc' | 'ayah_asc' | 'ayah_desc' | 'alpha';

export interface SurahJuzSegment {
  surahNumber: number;
  startAyah: number;
  endAyah: number;
  ayahCount: number;
  juzNumber: number;
}

export interface JuzBreakdown {
  meta: JuzMeta;
  segments: SurahJuzSegment[];
  totalAyahs: number;
  endSurah: number;
  endAyah: number;
}

export interface EnrichedSurah extends SurahMeta {
  juzList: number[];
  juzRangeLabel: string;
  juzSegments: SurahJuzSegment[];
}

const BN_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function normalizeDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => BN_DIGIT_MAP[d] ?? d);
}

const SURAH_MAP = new Map<number, SurahMeta>(ALL_114_SURAHS.map((s) => [s.number, s]));

const SEARCH_PREFIX = /^(?:সূরা|সুরা|surah|sura|surat|juz|juza|para|পারা)\s*[:.\-]?\s*/i;

const REVELATION_KEYWORDS: Record<string, 'meccan' | 'medinan'> = {
  makki: 'meccan',
  makkah: 'meccan',
  mecca: 'meccan',
  'মাক্কী': 'meccan',
  'মক্কা': 'meccan',
  madani: 'medinan',
  madinah: 'medinan',
  medina: 'medinan',
  'মাদানী': 'medinan',
  'মদিনা': 'medinan',
};

/** Drops a leading "সূরা / surah / juz" style word so "সূরা ইয়াসিন" still finds Yasin. */
export function stripSearchPrefix(query: string): string {
  const stripped = query.trim().replace(SEARCH_PREFIX, '').trim();
  return stripped || query.trim();
}

/**
 * Folds spelling variants so "ইয়াসিন" / "ইয়াসীন", "ফাতিহা" / "ফাতেহা" and
 * "yasin" / "yaseen" resolve to the same key. Only used as a fallback so exact
 * matches keep priority.
 */
export function foldSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, '')
    .replace(/[\u0981-\u0983\u09bc-\u09cd\u09d7\u09e2\u09e3]/g, '')
    .replace(/ছ/g, 'স')
    .replace(/[’'`´\-–—_.:;,()[\]/]/g, '')
    .replace(/\s+/g, '')
    .replace(/e|i/g, 'e')
    .replace(/o|u/g, 'o')
    .replace(/(.)\1+/g, '$1');
}

function strictSurahMatch(s: SurahMeta, query: string): boolean {
  const q = query.toLowerCase();
  return (
    s.nameEn.toLowerCase().includes(q) ||
    s.nameEn.toLowerCase().replace(/['’-]/g, '').includes(q.replace(/['’-]/g, '')) ||
    s.nameBn.includes(q) ||
    s.meaningEn.toLowerCase().includes(q) ||
    s.meaningBn.includes(q) ||
    s.nameArabic.includes(q)
  );
}

function foldedSurahMatch(s: SurahMeta, query: string): boolean {
  const q = foldSearchText(query);
  if (!q) return false;
  return [s.nameBn, s.nameEn, s.meaningBn, s.meaningEn, s.nameArabic].some((field) => foldSearchText(field).includes(q));
}

/**
 * Filters Surahs by a free-text or numeric query. Exact matches win; spelling-folded
 * matches are used only when the exact pass finds nothing.
 */
export function matchSurahsByQuery(list: EnrichedSurah[], query: string): EnrichedSurah[] {
  const stripped = stripSearchPrefix(query);
  if (!stripped) return list;
  const digits = normalizeDigits(stripped).replace(/\D/g, '');
  if (digits) {
    const byNumber = list.filter((s) => String(s.number).startsWith(digits));
    if (byNumber.length > 0) return byNumber;
  }
  const strict = list.filter((s) => strictSurahMatch(s, stripped));
  if (strict.length > 0) return strict;
  return list.filter((s) => foldedSurahMatch(s, stripped));
}

export function surahMatchesQuery(s: SurahMeta, query: string): boolean {
  return matchSurahsByQuery([s as EnrichedSurah], query).length > 0;
}

/**
 * Compute exact Surah:Ayah segments for every one of the 30 Juz using canonical Hafs start boundaries.
 */
function buildJuzBreakdowns(): JuzBreakdown[] {
  const result: JuzBreakdown[] = [];

  for (let i = 0; i < JUZ_INDEX.length; i++) {
    const juz = JUZ_INDEX[i];
    const nextJuz = JUZ_INDEX[i + 1];

    // End boundary is immediately before the next Juz starts (or end of Surah 114).
    let endSurah = 114;
    let endAyah = SURAH_MAP.get(114)?.ayahCount ?? 6;
    if (nextJuz) {
      if (nextJuz.startAyah > 1) {
        endSurah = nextJuz.startSurah;
        endAyah = nextJuz.startAyah - 1;
      } else {
        endSurah = nextJuz.startSurah - 1;
        endAyah = SURAH_MAP.get(endSurah)?.ayahCount ?? 1;
      }
    }

    const segments: SurahJuzSegment[] = [];
    let totalAyahs = 0;

    for (let sn = juz.startSurah; sn <= endSurah; sn++) {
      const meta = SURAH_MAP.get(sn);
      if (!meta) continue;
      const segStart = sn === juz.startSurah ? juz.startAyah : 1;
      const segEnd = sn === endSurah ? endAyah : meta.ayahCount;
      const count = segEnd - segStart + 1;
      if (count <= 0) continue;
      segments.push({
        surahNumber: sn,
        startAyah: segStart,
        endAyah: segEnd,
        ayahCount: count,
        juzNumber: juz.number,
      });
      totalAyahs += count;
    }

    result.push({
      meta: juz,
      segments,
      totalAyahs,
      endSurah,
      endAyah,
    });
  }

  return result;
}

export const JUZ_BREAKDOWNS: JuzBreakdown[] = buildJuzBreakdowns();

function buildEnrichedSurahs(): EnrichedSurah[] {
  const bySurah = new Map<number, SurahJuzSegment[]>();
  for (const jb of JUZ_BREAKDOWNS) {
    for (const seg of jb.segments) {
      const list = bySurah.get(seg.surahNumber) ?? [];
      list.push(seg);
      bySurah.set(seg.surahNumber, list);
    }
  }

  return ALL_114_SURAHS.map((s) => {
    const segs = bySurah.get(s.number) ?? [];
    const juzList = segs.map((x) => x.juzNumber);
    const first = juzList[0] ?? s.juzStart;
    const last = juzList[juzList.length - 1] ?? first;
    const juzRangeLabel = first === last ? `${first}` : `${first}–${last}`;
    return {
      ...s,
      juzList,
      juzRangeLabel,
      juzSegments: segs,
    };
  });
}

export const ENRICHED_SURAHS: EnrichedSurah[] = buildEnrichedSurahs();

export function getQuranCorpusStats() {
  let meccan = 0;
  let medinan = 0;
  let totalAyahs = 0;
  for (const s of ALL_114_SURAHS) {
    if (s.revelationType === 'meccan') meccan++;
    else medinan++;
    totalAyahs += s.ayahCount;
  }
  return { totalSurahs: ALL_114_SURAHS.length, totalAyahs, totalJuz: JUZ_INDEX.length, meccan, medinan };
}

export interface SurahFilterOptions {
  search: string;
  revelation: RevelationFilter;
  juzFilter: number; // 0 = all Juz, 1..30 = specific Juz
  sort: SurahSortMode;
  cachedSet: Set<number>;
  wbwSet?: Set<number>;
}

export function filterAndSortSurahs(opts: SurahFilterOptions): EnrichedSurah[] {
  const keywordRevelation = REVELATION_KEYWORDS[stripSearchPrefix(opts.search).toLowerCase()] ?? null;

  const candidates = ENRICHED_SURAHS.filter((s) => {
    if (keywordRevelation) {
      if (s.revelationType !== keywordRevelation) return false;
    } else {
      const isOffline = s.hasBundledText || opts.cachedSet.has(s.number);
      if (opts.revelation === 'offline' && !isOffline) return false;
      if (opts.revelation === 'wbw' && !opts.wbwSet?.has(s.number)) return false;
      if (opts.revelation === 'meccan' && s.revelationType !== 'meccan') return false;
      if (opts.revelation === 'medinan' && s.revelationType !== 'medinan') return false;
    }
    if (opts.juzFilter > 0 && !s.juzList.includes(opts.juzFilter)) return false;
    return true;
  });

  const matched = keywordRevelation ? candidates : matchSurahsByQuery(candidates, opts.search);

  return matched.sort((a, b) => {
    switch (opts.sort) {
      case 'number_desc':
        return b.number - a.number;
      case 'ayah_asc':
        return a.ayahCount - b.ayahCount || a.number - b.number;
      case 'ayah_desc':
        return b.ayahCount - a.ayahCount || b.number - a.number;
      case 'alpha':
        return a.nameEn.localeCompare(b.nameEn);
      case 'number_asc':
      default:
        return a.number - b.number;
    }
  });
}

export function filterJuzBreakdowns(search: string, juzFilter: number): JuzBreakdown[] {
  const base = JUZ_BREAKDOWNS.filter((jb) => juzFilter === 0 || jb.meta.number === juzFilter);
  const stripped = stripSearchPrefix(search);
  if (!stripped) return base;

  const digits = normalizeDigits(stripped).replace(/\D/g, '');
  if (digits && /^\d+$/.test(normalizeDigits(stripped).trim())) {
    // A bare number selects that Juz only, never every Juz containing that Surah.
    const exact = base.filter((jb) => jb.meta.number === Number(digits));
    if (exact.length > 0) return exact;
  }

  const strict = base.filter((jb) => juzMatchesStrict(jb, stripped));
  if (strict.length > 0) return strict;
  const foldedQuery = foldSearchText(stripped);
  return base.filter((jb) => juzMatchesFolded(jb, foldedQuery));
}

function juzMatchesStrict(jb: JuzBreakdown, query: string): boolean {
  const q = query.toLowerCase();
  if (jb.meta.nameEn.toLowerCase().includes(q) || jb.meta.nameBn.includes(q) || jb.meta.nameArabic.includes(q)) return true;
  return jb.segments.some((seg) => {
    const s = SURAH_MAP.get(seg.surahNumber);
    return s ? strictSurahMatch(s, query) : false;
  });
}

function juzMatchesFolded(jb: JuzBreakdown, foldedQuery: string): boolean {
  if (!foldedQuery) return false;
  if ([jb.meta.nameBn, jb.meta.nameEn, jb.meta.nameArabic].some((name) => foldSearchText(name).includes(foldedQuery))) return true;
  return jb.segments.some((seg) => {
    const s = SURAH_MAP.get(seg.surahNumber);
    return s ? foldedSurahMatch(s, foldedQuery) : false;
  });
}
