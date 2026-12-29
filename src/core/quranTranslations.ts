/**
 * Chapter-wide Quran translations in many languages, fetched once per Surah from
 * the public Quran.com API and cached in localStorage so reading stays instant.
 */
export interface TranslationOption {
  code: string;
  translationId: number;
  labelBn: string;
  labelEn: string;
  nativeLabel: string;
  rtl?: boolean;
  /** Bundled offline translations shipped with the app. */
  bundled?: boolean;
}

export const TRANSLATION_OPTIONS: TranslationOption[] = [
  { code: 'bn', translationId: 161, labelBn: 'বাংলা', labelEn: 'Bengali', nativeLabel: 'বাংলা', bundled: true },
  { code: 'en', translationId: 131, labelBn: 'ইংরেজি', labelEn: 'English', nativeLabel: 'English', bundled: true },
  { code: 'ur', translationId: 97, labelBn: 'উর্দু', labelEn: 'Urdu', nativeLabel: 'اردو', rtl: true },
  { code: 'hi', translationId: 122, labelBn: 'হিন্দি', labelEn: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'id', translationId: 134, labelBn: 'ইন্দোনেশীয়', labelEn: 'Indonesian', nativeLabel: 'Bahasa Indonesia' },
  { code: 'ms', translationId: 130, labelBn: 'মালয়', labelEn: 'Malay', nativeLabel: 'Bahasa Melayu' },
  { code: 'tr', translationId: 77, labelBn: 'তুর্কি', labelEn: 'Turkish', nativeLabel: 'Türkçe' },
  { code: 'fa', translationId: 29, labelBn: 'ফারসি', labelEn: 'Persian', nativeLabel: 'فارسی', rtl: true },
  { code: 'fr', translationId: 136, labelBn: 'ফরাসি', labelEn: 'French', nativeLabel: 'Français' },
  { code: 'de', translationId: 27, labelBn: 'জার্মান', labelEn: 'German', nativeLabel: 'Deutsch' },
  { code: 'es', translationId: 83, labelBn: 'স্পেনীয়', labelEn: 'Spanish', nativeLabel: 'Español' },
  { code: 'pt', translationId: 43, labelBn: 'পর্তুগিজ', labelEn: 'Portuguese', nativeLabel: 'Português' },
  { code: 'ru', translationId: 79, labelBn: 'রুশ', labelEn: 'Russian', nativeLabel: 'Русский' },
  { code: 'zh', translationId: 56, labelBn: 'চীনা', labelEn: 'Chinese', nativeLabel: '中文' },
  { code: 'ta', translationId: 133, labelBn: 'তামিল', labelEn: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'sw', translationId: 129, labelBn: 'সোয়াহিলি', labelEn: 'Swahili', nativeLabel: 'Kiswahili' },
];

const LANG_KEY = 'noorpath_quran_translation_lang_v1';
const CACHE_PREFIX = 'noorpath_quran_tr_v1:';

/** localStorage is unavailable during SSR and in node tests. */
const storage = (() => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
})();

type Listener = () => void;
const listeners = new Set<Listener>();
const memory = new Map<string, Record<number, string>>();
const loading = new Set<string>();

let activeLang = (() => {
  const stored = storage?.getItem(LANG_KEY);
  return TRANSLATION_OPTIONS.some((o) => o.code === stored) ? (stored as string) : 'bn';
})();

function emit() {
  listeners.forEach((fn) => fn());
}

export function getTranslationLang(): string {
  return activeLang;
}

export function getTranslationOption(code = activeLang): TranslationOption {
  return TRANSLATION_OPTIONS.find((o) => o.code === code) ?? TRANSLATION_OPTIONS[0];
}

function cacheKey(surah: number, code: string): string {
  return `${CACHE_PREFIX}${surah}:${code}`;
}

/** Reads cached ayah translations for a Surah; `null` when not downloaded yet. */
export function getChapterTranslation(surah: number, code = activeLang): Record<number, string> | null {
  const key = `${surah}:${code}`;
  const inMemory = memory.get(key);
  if (inMemory) return inMemory;
  try {
    const raw = storage?.getItem(cacheKey(surah, code));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<number, string>;
    memory.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function isTranslationLoading(surah: number, code = activeLang): boolean {
  return loading.has(`${surah}:${code}`);
}

/**
 * Downloads the whole chapter in one request. Resolves with the translation map,
 * or `null` when the request fails (the reader then keeps the bundled translation).
 */
export async function loadChapterTranslation(surah: number, code = activeLang): Promise<Record<number, string> | null> {
  const option = getTranslationOption(code);
  const cached = getChapterTranslation(surah, code);
  if (cached) return cached;
  const key = `${surah}:${code}`;
  if (loading.has(key)) return null;
  loading.add(key);
  emit();
  try {
    const res = await fetch(`https://api.quran.com/api/v4/quran/translations/${option.translationId}?chapter_number=${surah}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { translations?: { text?: string }[] };
    const list = data.translations ?? [];
    if (list.length === 0) return null;
    const map: Record<number, string> = {};
    list.forEach((item, index) => {
      map[index + 1] = (item.text ?? '').replace(/<[^>]*>/g, '').trim();
    });
    memory.set(key, map);
    try {
      storage?.setItem(cacheKey(surah, code), JSON.stringify(map));
    } catch {
      // Quota exceeded — keep the in-memory copy only.
    }
    return map;
  } catch {
    return null;
  } finally {
    loading.delete(key);
    emit();
  }
}

export function setTranslationLang(code: string) {
  if (!TRANSLATION_OPTIONS.some((o) => o.code === code)) return;
  activeLang = code;
  storage?.setItem(LANG_KEY, code);
  emit();
}

export function subscribeTranslations(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Translation text for one ayah in the active language, if downloaded. */
export function ayahTranslation(surah: number, ayahNumber: number, code = activeLang): string | null {
  const map = getChapterTranslation(surah, code);
  return map?.[ayahNumber] ?? null;
}
