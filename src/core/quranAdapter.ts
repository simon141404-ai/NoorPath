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

const BISMILLAH_REGEX = /^\uFEFF?\s*بِسْمِ\s+[\u0600-\u06FF\u0670\u0671\s]{8,42}ٱ?لرَّحِيمِ\s*/u;

function stripDuplicateBismillah(text: string, surahNumber: number, ayahNum: number): string {
  if (surahNumber === 1 || surahNumber === 9 || ayahNum !== 1) return text;
  const cleaned = text.replace(BISMILLAH_REGEX, '').trim();
  return cleaned.length > 0 ? cleaned : text;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 10000): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchFromQuranComFallback(surahNumber: number, meta: (typeof QURAN_META)[number]): Promise<BundledSurah | null> {
  try {
    const verses: BundledSurah['ayahs'] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const url = `https://api.quran.com/api/v4/verses/by_chapter/${surahNumber}?fields=text_uthmani,juz_number&translations=161,131&per_page=50&page=${page}`;
      const payload = (await fetchJsonWithTimeout(url)) as {
        verses?: Array<{
          verse_number: number;
          text_uthmani?: string;
          juz_number?: number;
          translations?: Array<{ resource_id: number; text: string }>;
        }>;
        pagination?: { total_pages?: number };
      };
      for (const v of payload.verses ?? []) {
        const bn = v.translations?.find((t) => t.resource_id === 161)?.text ?? '';
        const en = v.translations?.find((t) => t.resource_id === 131)?.text ?? '';
        verses.push({
          numberInSurah: v.verse_number,
          arabic: v.text_uthmani ?? '',
          transliterationBn: '',
          translationBn: bn.replace(/<sup[^>]*>.*?<\/sup>/gi, '').replace(/<[^>]+>/g, '').trim(),
          translationEn: en.replace(/<sup[^>]*>.*?<\/sup>/gi, '').replace(/<[^>]+>/g, '').trim(),
          juz: v.juz_number ?? meta.juzStart,
        });
      }
      totalPages = payload.pagination?.total_pages ?? 1;
      page += 1;
    } while (page <= totalPages && page <= 10);

    if (verses.length === 0) return null;
    return {
      meta: { ...meta, hasBundledText: false },
      bismillahBefore: surahNumber !== 1 && surahNumber !== 9,
      sourceNoteBn: 'উৎস: Quran.com API v4 (উসমানি লিপি, বাংলা ও ইংরেজি অনুবাদ) — অফলাইন ব্যবহারের জন্য সংরক্ষিত।',
      sourceNoteEn: 'Source: Quran.com API v4 (Uthmani text, Bengali & English translations) — cached locally.',
      ayahs: verses,
    };
  } catch {
    return null;
  }
}

/**
 * Local-first Quran data adapter with persistent offline caching.
 * 1) Uses 16 verified bundled Surahs offline instantly.
 * 2) Checks persistent device cache for previously downloaded Surahs.
 * 3) Fetches from AlQuran Cloud API (uthmani Arabic + bn.bengali + en.transliteration + en.sahih)
 *    with automatic fallback to Quran.com API v4 and local offline caching.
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
      noticeBn: 'এই ডিভাইসে অফলাইন ক্যাশ থেকে লোডকৃত।',
      noticeEn: 'Loaded from persistent offline device cache.',
    };
  }
  const meta = QURAN_META.find((s) => s.number === surahNumber);
  if (!meta || !allowLiveFetch) return null;

  let built: BundledSurah | null = null;
  try {
    const payload = (await fetchJsonWithTimeout(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,bn.bengali,en.transliteration,en.sahih`
    )) as {
      data?: Array<{
        ayahs?: Array<{ numberInSurah: number; text: string; juz: number }>;
      }>;
    };
    const [ar, bn, tr, en] = payload.data ?? [];
    if (ar?.ayahs?.length) {
      built = {
        meta: { ...meta, hasBundledText: false },
        bismillahBefore: surahNumber !== 1 && surahNumber !== 9,
        sourceNoteBn: 'উৎস: AlQuran Cloud (উসমানি লিপি, মুহিউদ্দীন খান বাংলা অনুবাদ ও ইংরেজি অনুবাদ) — অফলাইনে সংরক্ষিত।',
        sourceNoteEn: 'Source: AlQuran Cloud (quran-uthmani, bn.bengali, en.transliteration, en.sahih) — cached locally.',
        ayahs: ar.ayahs.map((a, idx) => ({
          numberInSurah: a.numberInSurah,
          arabic: stripDuplicateBismillah(a.text, surahNumber, a.numberInSurah),
          transliterationBn: tr?.ayahs?.[idx]?.text ?? '',
          translationBn: bn?.ayahs?.[idx]?.text ?? '',
          translationEn: en?.ayahs?.[idx]?.text ?? '',
          juz: a.juz,
        })),
      };
    }
  } catch {
    built = null;
  }

  if (!built) {
    built = await fetchFromQuranComFallback(surahNumber, meta);
  }
  if (!built) return null;

  const savedOffline = persistSurah(surahNumber, built);
  return {
    surah: built,
    mode: 'live_api',
    noticeBn: savedOffline
      ? 'সফলভাবে লোড করা হয়েছে এবং অফলাইনে পড়ার জন্য ডিভাইসে সংরক্ষিত হয়েছে।'
      : 'লাইভ API থেকে লোড করা হয়েছে (সেশন ক্যাশ)।',
    noticeEn: savedOffline
      ? 'Loaded successfully and cached locally for offline reading.'
      : 'Loaded live from API (session cache).',
  };
}
