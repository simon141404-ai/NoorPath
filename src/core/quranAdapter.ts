import type { BundledSurah } from '../types';
import { getBundledSurah, QURAN_META } from '../data/quranData';

export interface QuranFetchResult {
  surah: BundledSurah;
  mode: 'bundled' | 'cached_offline' | 'live_api';
  noticeBn?: string;
  noticeEn?: string;
}

const CACHE_PREFIX = 'noorpath_surah_cache_v1_';
const CACHE_INDEX_KEY = 'noorpath_surah_cache_index_v1';

const memoryCache = new Map<number, BundledSurah>();

function readIndex(): number[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CACHE_INDEX_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((n): n is number => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function writeIndex(nums: number[]) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CACHE_INDEX_KEY, JSON.stringify([...new Set(nums)].sort((a, b) => a - b)));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function getCachedSurahNumbers(): number[] {
  const mem = [...memoryCache.keys()];
  const stored = readIndex();
  return [...new Set([...mem, ...stored])].sort((a, b) => a - b);
}

export function isSurahCachedOffline(surahNumber: number): boolean {
  if (getBundledSurah(surahNumber)) return true;
  if (memoryCache.has(surahNumber)) return true;
  return readIndex().includes(surahNumber);
}

export function readCachedSurah(surahNumber: number): BundledSurah | null {
  const mem = memoryCache.get(surahNumber);
  if (mem) return mem;
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${surahNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BundledSurah;
    if (!parsed?.ayahs?.length) return null;
    memoryCache.set(surahNumber, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function persistSurah(surahNumber: number, data: BundledSurah): boolean {
  memoryCache.set(surahNumber, data);
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(`${CACHE_PREFIX}${surahNumber}`, JSON.stringify(data));
    writeIndex([...readIndex(), surahNumber]);
    return true;
  } catch {
    return false;
  }
}

export function clearQuranOfflineCache(): number {
  const nums = readIndex();
  memoryCache.clear();
  if (typeof localStorage !== 'undefined') {
    nums.forEach((n) => {
      try {
        localStorage.removeItem(`${CACHE_PREFIX}${n}`);
      } catch {
        // ignore
      }
    });
    try {
      localStorage.removeItem(CACHE_INDEX_KEY);
    } catch {
      // ignore
    }
  }
  return nums.length;
}

/**
 * Local-first Quran data adapter with persistent offline caching.
 * 1) Uses 16 verified bundled Surahs offline instantly.
 * 2) Checks persistent device cache for previously downloaded Surahs.
 * 3) Optionally fetches from AlQuran Cloud API (uthmani Arabic + bn.bengali + en.sahih)
 *    and caches the Surah locally for full offline reading afterward.
 */
export async function loadSurahData(surahNumber: number, allowLiveFetch = false): Promise<QuranFetchResult | null> {
  const bundled = getBundledSurah(surahNumber);
  if (bundled) {
    return { surah: bundled, mode: 'bundled' };
  }
  const cached = readCachedSurah(surahNumber);
  if (cached) {
    return {
      surah: cached,
      mode: 'cached_offline',
      noticeBn: 'এই ডিভাইসে অফলাইন ক্যাশ থেকে লোডকৃত (AlQuran Cloud API সংস্করণ)।',
      noticeEn: 'Loaded from persistent offline device cache (AlQuran Cloud edition).',
    };
  }
  const meta = QURAN_META.find((s) => s.number === surahNumber);
  if (!meta || !allowLiveFetch) return null;

  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,bn.bengali,en.sahih`);
    if (!res.ok) return null;
    const payload = (await res.json()) as {
      data?: Array<{
        ayahs?: Array<{ numberInSurah: number; text: string; juz: number }>;
      }>;
    };
    const [ar, bn, en] = payload.data ?? [];
    if (!ar?.ayahs?.length) return null;
    const built: BundledSurah = {
      meta: { ...meta, hasBundledText: false },
      bismillahBefore: surahNumber !== 1 && surahNumber !== 9,
      sourceNoteBn: 'উৎস: AlQuran Cloud (quran-uthmani, bn.bengali, en.sahih) — অফলাইন ব্যবহারের জন্য ডিভাইসে সংরক্ষিত।',
      sourceNoteEn: 'Source: AlQuran Cloud (quran-uthmani, bn.bengali, en.sahih) — cached locally on device for offline reading.',
      ayahs: ar.ayahs.map((a, idx) => ({
        numberInSurah: a.numberInSurah,
        arabic: a.text,
        transliterationBn: '',
        translationBn: bn?.ayahs?.[idx]?.text ?? '',
        translationEn: en?.ayahs?.[idx]?.text ?? '',
        juz: a.juz,
      })),
    };
    const savedOffline = persistSurah(surahNumber, built);
    return {
      surah: built,
      mode: 'live_api',
      noticeBn: savedOffline
        ? 'AlQuran Cloud থেকে লোড করা হয়েছে এবং অফলাইনে পড়ার জন্য ডিভাইসে সংরক্ষণ করা হয়েছে।'
        : 'AlQuran Cloud API থেকে লাইভ লোড করা হয়েছে (সেশন ক্যাশ)।',
      noticeEn: savedOffline
        ? 'Loaded from AlQuran Cloud and cached locally for offline reading.'
        : 'Loaded live from AlQuran Cloud API (session cache).',
    };
  } catch {
    return null;
  }
}
