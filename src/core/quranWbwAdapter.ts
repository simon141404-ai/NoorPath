import type { AyahWord, SurahWbwMap } from '../types';
import { getBundledWbw } from '../data/quranWbwData';

export { getBundledWbw };

export interface WbwFetchResult {
  wbw: SurahWbwMap;
  mode: 'bundled' | 'cached_offline' | 'live_api';
  noticeBn?: string;
  noticeEn?: string;
}

const WBW_CACHE_PREFIX = 'noorpath_wbw_cache_v1_';
const WBW_CACHE_INDEX_KEY = 'noorpath_wbw_cache_index_v1';

const memoryWbwCache = new Map<number, SurahWbwMap>();

function readWbwIndex(): number[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(WBW_CACHE_INDEX_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((n): n is number => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function writeWbwIndex(nums: number[]) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(WBW_CACHE_INDEX_KEY, JSON.stringify([...new Set(nums)].sort((a, b) => a - b)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function readCachedWbw(surahNumber: number): SurahWbwMap | null {
  const mem = memoryWbwCache.get(surahNumber);
  if (mem) return mem;
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${WBW_CACHE_PREFIX}${surahNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SurahWbwMap;
    if (!parsed || Object.keys(parsed).length === 0) return null;
    memoryWbwCache.set(surahNumber, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function persistWbw(surahNumber: number, data: SurahWbwMap): boolean {
  memoryWbwCache.set(surahNumber, data);
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(`${WBW_CACHE_PREFIX}${surahNumber}`, JSON.stringify(data));
    writeWbwIndex([...readWbwIndex(), surahNumber]);
    return true;
  } catch {
    return false;
  }
}

interface QuranComWord {
  position: number;
  char_type_name: string;
  text_uthmani?: string;
  text?: string;
  translation?: { text?: string };
  transliteration?: { text?: string };
}

interface QuranComVerse {
  verse_number: number;
  words: QuranComWord[];
}

interface QuranComResponse {
  verses?: QuranComVerse[];
  pagination?: { total_pages?: number };
}

async function fetchChapterWbwLang(surahNumber: number, lang: 'bn' | 'en'): Promise<QuranComVerse[]> {
  const allVerses: QuranComVerse[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const url = `https://api.quran.com/api/v4/verses/by_chapter/${surahNumber}?words=true&language=${lang}&word_fields=text_uthmani,translation,transliteration&per_page=50&page=${page}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = (await res.json()) as QuranComResponse;
    if (Array.isArray(payload.verses)) {
      allVerses.push(...payload.verses);
    }
    totalPages = payload.pagination?.total_pages ?? 1;
    page += 1;
  } while (page <= totalPages && page <= 10);
  return allVerses;
}

/**
 * Pure helper to merge Bengali and English Quran.com word-by-word verse payloads.
 */
export function cleanGloss(text?: string): string {
  return (text ?? '').trim().replace(/^["“”']+/, '').replace(/["“”']+$/, '').trim();
}

export function mergeWbwResponses(bnVerses: QuranComVerse[], enVerses: QuranComVerse[]): SurahWbwMap {
  const enMap = new Map<number, Map<number, string>>();
  for (const v of enVerses) {
    const wordsMap = new Map<number, string>();
    for (const w of v.words ?? []) {
      if (w.char_type_name === 'word') {
        wordsMap.set(w.position, cleanGloss(w.translation?.text));
      }
    }
    enMap.set(v.verse_number, wordsMap);
  }

  const out: SurahWbwMap = {};
  for (const v of bnVerses) {
    const enWords = enMap.get(v.verse_number);
    const words: AyahWord[] = (v.words ?? [])
      .filter((w) => w.char_type_name === 'word')
      .map((w) => {
        const item: AyahWord = {
          position: w.position,
          arabic: w.text_uthmani || w.text || '',
          bn: cleanGloss(w.translation?.text),
          en: enWords?.get(w.position) ?? '',
        };
        const tr = (w.transliteration?.text ?? '').trim();
        if (tr) item.transliteration = tr;
        return item;
      });
    if (words.length > 0) {
      out[v.verse_number] = words;
    }
  }
  return out;
}

/**
 * Local-first word-by-word Quran adapter:
 * 1) Instant offline bundled data for all 16 core Surahs.
 * 2) Persistent device cache for previously loaded Surahs.
 * 3) Live dual-language fetch (Bengali + English) from Quran.com API v4 with offline caching.
 */
export async function loadSurahWbw(surahNumber: number, allowLiveFetch = false): Promise<WbwFetchResult | null> {
  const bundled = getBundledWbw(surahNumber);
  if (bundled) {
    return { wbw: bundled, mode: 'bundled' };
  }
  const cached = readCachedWbw(surahNumber);
  if (cached) {
    return {
      wbw: cached,
      mode: 'cached_offline',
      noticeBn: 'ডিভাইসের অফলাইন ক্যাশ থেকে শব্দে শব্দে অর্থ লোড হয়েছে।',
      noticeEn: 'Loaded word-by-word meanings from offline device cache.',
    };
  }
  if (!allowLiveFetch) return null;

  try {
    const [bnVerses, enVerses] = await Promise.all([
      fetchChapterWbwLang(surahNumber, 'bn'),
      fetchChapterWbwLang(surahNumber, 'en'),
    ]);
    const merged = mergeWbwResponses(bnVerses, enVerses);
    if (Object.keys(merged).length === 0) return null;
    const saved = persistWbw(surahNumber, merged);
    return {
      wbw: merged,
      mode: 'live_api',
      noticeBn: saved
        ? 'Quran.com থেকে শব্দে শব্দে বাংলা ও ইংরেজি অর্থ লোড করে অফলাইনে সংরক্ষণ করা হয়েছে।'
        : 'Quran.com থেকে শব্দে শব্দে অর্থ লোড হয়েছে (সেশন ক্যাশ)।',
      noticeEn: saved
        ? 'Loaded Bengali & English word-by-word meanings from Quran.com and cached offline.'
        : 'Loaded word-by-word meanings live from Quran.com (session cache).',
    };
  } catch {
    return null;
  }
}
