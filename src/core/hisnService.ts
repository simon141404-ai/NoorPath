import { normalizeArabic, normalizeLatin } from './duaService';

/**
 * Hisnul Muslim (267 supplications / 132 chapters) ships as a JSON asset so the main
 * bundle stays small; this module owns loading, counting and searching it.
 */
export interface HisnDua {
  id: number;
  arabic: string;
  bn: string;
  en: string;
  noteBn: string;
  noteEn: string;
  repeat: number;
}

export interface HisnChapter {
  n: number;
  titleBn: string;
  titleEn: string;
  duas: HisnDua[];
}

export interface HisnBook {
  source: string;
  chapters: HisnChapter[];
}

export interface HisnEntry {
  chapter: HisnChapter;
  dua: HisnDua;
}

const DATA_URL = '/data/hisnul-muslim.json';

let bookPromise: Promise<HisnBook | null> | null = null;

export function loadHisnBook(): Promise<HisnBook | null> {
  if (!bookPromise) {
    bookPromise = fetch(DATA_URL)
      .then((res) => (res.ok ? (res.json() as Promise<HisnBook>) : null))
      .catch(() => null);
  }
  return bookPromise;
}

export function resetHisnCache(): void {
  bookPromise = null;
}

export function hisnTotal(book: HisnBook): number {
  return book.chapters.reduce((sum, chapter) => sum + chapter.duas.length, 0);
}

/** Bengali, English, transliteration, Arabic or dua number. */
export function filterHisnDuas(book: HisnBook, query: string, chapterNumber?: number): HisnEntry[] {
  const chapters = chapterNumber ? book.chapters.filter((chapter) => chapter.n === chapterNumber) : book.chapters;
  const flat = chapters.flatMap((chapter) => chapter.duas.map((dua) => ({ chapter, dua })));
  const raw = query.trim();
  if (!raw) return flat;

  const plain = raw.toLowerCase();
  const latin = normalizeLatin(raw);
  const arabic = normalizeArabic(raw);
  const number = Number(raw.replace(/[^\d]/g, ''));

  return flat.filter(({ dua }) => {
    if (Number.isFinite(number) && number > 0 && dua.id === number) return true;
    if (plain.length >= 2 && (dua.bn.toLowerCase().includes(plain) || dua.en.toLowerCase().includes(plain))) return true;
    if (latin.length >= 3 && normalizeLatin(`${dua.noteEn} ${dua.en}`).includes(latin)) return true;
    if (arabic.length >= 2 && normalizeArabic(dua.arabic).includes(arabic)) return true;
    return false;
  });
}
