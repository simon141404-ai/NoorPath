import { ALL_114_SURAHS, JUZ_INDEX, type JuzMeta } from '../data/surahIndex';
import type { SurahMeta } from '../types';

export type RevelationFilter = 'all' | 'meccan' | 'medinan' | 'offline';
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
}

export function filterAndSortSurahs(opts: SurahFilterOptions): EnrichedSurah[] {
  const rawQ = opts.search.trim().toLowerCase();
  const normQ = normalizeDigits(rawQ);
  const asNum = /^\d+$/.test(normQ) ? Number(normQ) : NaN;

  const filtered = ENRICHED_SURAHS.filter((s) => {
    const isOffline = s.hasBundledText || opts.cachedSet.has(s.number);
    if (opts.revelation === 'offline' && !isOffline) return false;
    if (opts.revelation === 'meccan' && s.revelationType !== 'meccan') return false;
    if (opts.revelation === 'medinan' && s.revelationType !== 'medinan') return false;
    if (opts.juzFilter > 0 && !s.juzList.includes(opts.juzFilter)) return false;

    if (!rawQ) return true;
    if (!Number.isNaN(asNum) && (s.number === asNum || s.juzList.includes(asNum))) return true;
    if (rawQ === 'makki' || rawQ === 'makkah' || rawQ === 'mecca' || rawQ === 'মাক্কী' || rawQ === 'মক্কা') {
      return s.revelationType === 'meccan';
    }
    if (rawQ === 'madani' || rawQ === 'madinah' || rawQ === 'medina' || rawQ === 'মাদানী' || rawQ === 'মদিনা') {
      return s.revelationType === 'medinan';
    }
    return (
      s.nameEn.toLowerCase().includes(rawQ) ||
      s.nameEn.toLowerCase().replace(/['’-]/g, '').includes(rawQ.replace(/['’-]/g, '')) ||
      s.nameBn.includes(rawQ) ||
      s.meaningEn.toLowerCase().includes(rawQ) ||
      s.meaningBn.includes(rawQ) ||
      s.nameArabic.includes(rawQ)
    );
  });

  return filtered.sort((a, b) => {
    switch (opts.sort) {
      case 'number_desc':
        return b.number - a.number;
      case 'ayah_asc':
        return a.ayahCount - b.ayahCount || a.number - b.number;
      case 'ayah_desc':
        return b.ayahCount - a.ayahCount || a.number - b.number;
      case 'alpha':
        return a.nameEn.localeCompare(b.nameEn);
      case 'number_asc':
      default:
        return a.number - b.number;
    }
  });
}

export function filterJuzBreakdowns(search: string, juzFilter: number): JuzBreakdown[] {
  const rawQ = search.trim().toLowerCase();
  const normQ = normalizeDigits(rawQ);
  const asNum = /^\d+$/.test(normQ) ? Number(normQ) : NaN;

  return JUZ_BREAKDOWNS.filter((jb) => {
    if (juzFilter > 0 && jb.meta.number !== juzFilter) return false;
    if (!rawQ) return true;
    if (!Number.isNaN(asNum) && jb.meta.number === asNum) return true;
    if (
      jb.meta.nameEn.toLowerCase().includes(rawQ) ||
      jb.meta.nameBn.includes(rawQ) ||
      jb.meta.nameArabic.includes(rawQ)
    ) {
      return true;
    }
    return jb.segments.some((seg) => {
      const s = SURAH_MAP.get(seg.surahNumber);
      if (!s) return false;
      return (
        (!Number.isNaN(asNum) && s.number === asNum) ||
        s.nameEn.toLowerCase().includes(rawQ) ||
        s.nameBn.includes(rawQ) ||
        s.nameArabic.includes(rawQ)
      );
    });
  });
}
