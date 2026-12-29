import { getTafsirOverride } from './cmsStore';
import { sanitizeRichHtml } from './sanitize';

export type TafsirLanguage = 'bn' | 'en' | 'ar' | 'ur' | 'ru' | 'ku';

export const TAFSIR_LANGUAGES: { code: TafsirLanguage; labelBn: string; labelEn: string; nativeLabel: string; dir?: 'rtl' }[] = [
  { code: 'bn', labelBn: 'বাংলা', labelEn: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'en', labelBn: 'ইংরেজি', labelEn: 'English', nativeLabel: 'English' },
  { code: 'ar', labelBn: 'আরবি', labelEn: 'Arabic', nativeLabel: 'العربية', dir: 'rtl' },
  { code: 'ur', labelBn: 'উর্দু', labelEn: 'Urdu', nativeLabel: 'اردو', dir: 'rtl' },
  { code: 'ru', labelBn: 'রুশ', labelEn: 'Russian', nativeLabel: 'Русский' },
  { code: 'ku', labelBn: 'কুর্দি', labelEn: 'Kurdish', nativeLabel: 'کوردی', dir: 'rtl' },
];

export interface TafsirSourceMeta {
  id: string;
  nameBn: string;
  nameEn: string;
  authorBn: string;
  language: TafsirLanguage;
  languageLabelBn: string;
  languageLabelEn: string;
  provider: 'quran_com' | 'jalalayn_cdn';
  resourceId?: number;
}

export const TAFSIR_SOURCES: TafsirSourceMeta[] = [
  {
    id: 'abu-bakr-zakaria',
    nameBn: 'তাফসির আবুবকর জাকারিয়া',
    nameEn: 'Tafsir Abu Bakr Zakaria',
    authorBn: 'ড. আবু বকর মুহাম্মাদ যাকারিয়া (কিং ফাহাদ কমপ্লেক্স)',
    language: 'bn',
    languageLabelBn: 'বাংলা',
    languageLabelEn: 'Bengali',
    provider: 'quran_com',
    resourceId: 166,
  },
  {
    id: 'ibn-kathir',
    nameBn: 'তাফসির ইবনে কাসির',
    nameEn: 'Tafsir Ibn Kathir',
    authorBn: 'হাফেজ ইবনে কাসির (রহ.) — তাওহীদ পাবলিকেশন',
    language: 'bn',
    languageLabelBn: 'বাংলা',
    languageLabelEn: 'Bengali',
    provider: 'quran_com',
    resourceId: 164,
  },
  {
    id: 'ahsanul-bayaan',
    nameBn: 'তাফসিরে আহসানুল বায়ান',
    nameEn: 'Tafsir Ahsanul Bayan',
    authorBn: 'বায়ান ফাউন্ডেশন',
    language: 'bn',
    languageLabelBn: 'বাংলা',
    languageLabelEn: 'Bengali',
    provider: 'quran_com',
    resourceId: 165,
  },
  {
    id: 'maarif-ul-quran',
    nameBn: "তাফসির মা'আরিফুল কুরআন",
    nameEn: "Ma'ariful Quran",
    authorBn: 'মুফতি মুহাম্মাদ শফি (রহ.)',
    language: 'en',
    languageLabelBn: 'ইংরেজি সংস্করণ',
    languageLabelEn: 'English Edition',
    provider: 'quran_com',
    resourceId: 168,
  },
  {
    id: 'al-jalalayn',
    nameBn: 'তাফসিরে জালালাইন',
    nameEn: 'Tafsir Al-Jalalayn',
    authorBn: 'ইমাম জালালুদ্দীন মাহাল্লী ও সুয়ূতী (রহ.)',
    language: 'en',
    languageLabelBn: 'ইংরেজি সংস্করণ',
    languageLabelEn: 'English Edition',
    provider: 'jalalayn_cdn',
  },
  {
    id: 'fathul-majid',
    nameBn: 'তাফসির ফাতহুল মাজিদ',
    nameEn: 'Tafsir Fathul Majid',
    authorBn: 'শায়খ আব্দুর রহমান ইবনে হাসান আলুশ শায়খ',
    language: 'bn',
    languageLabelBn: 'বাংলা',
    languageLabelEn: 'Bengali',
    provider: 'quran_com',
    resourceId: 381,
  },
  {
    id: 'en-ibn-kathir',
    nameBn: 'তাফসির ইবনে কাসির (সংক্ষিপ্ত, ইংরেজি)',
    nameEn: 'Ibn Kathir (Abridged)',
    authorBn: 'হাফেজ ইবনে কাসির (রহ.)',
    language: 'en',
    languageLabelBn: 'ইংরেজি',
    languageLabelEn: 'English',
    provider: 'quran_com',
    resourceId: 169,
  },
  {
    id: 'tazkirul-quran',
    nameBn: 'তাযকিরুল কুরআন (ইংরেজি)',
    nameEn: 'Tazkirul Quran',
    authorBn: 'মাওলানা ওয়াহিদুদ্দিন খান',
    language: 'en',
    languageLabelBn: 'ইংরেজি',
    languageLabelEn: 'English',
    provider: 'quran_com',
    resourceId: 817,
  },
  {
    id: 'ar-muyassar',
    nameBn: 'তাফসির মুয়াসসার',
    nameEn: 'Tafsir Muyassar',
    authorBn: 'মুয়াসসার — আরবি মূল',
    language: 'ar',
    languageLabelBn: 'আরবি',
    languageLabelEn: 'Arabic',
    provider: 'quran_com',
    resourceId: 16,
  },
  {
    id: 'ar-ibn-kathir',
    nameBn: 'তাফসির ইবনে কাসির (আরবি)',
    nameEn: 'Tafsir Ibn Kathir (Arabic)',
    authorBn: 'হাফেজ ইবনে কাসির (রহ.)',
    language: 'ar',
    languageLabelBn: 'আরবি',
    languageLabelEn: 'Arabic',
    provider: 'quran_com',
    resourceId: 14,
  },
  {
    id: 'ur-bayan-ul-quran',
    nameBn: 'বয়ানুল কুরআন (উর্দু)',
    nameEn: 'Bayan ul Quran',
    authorBn: 'মাওলানা আশরাফ আলী থানভী (রহ.)',
    language: 'ur',
    languageLabelBn: 'উর্দু',
    languageLabelEn: 'Urdu',
    provider: 'quran_com',
    resourceId: 159,
  },
  {
    id: 'ru-saddi',
    nameBn: 'তাফসির আস-সাদি (রুশ)',
    nameEn: "Al-Sa'di Tafsir (Russian)",
    authorBn: 'শায়খ আব্দুর রহমান আস-সাদি (রহ.)',
    language: 'ru',
    languageLabelBn: 'রুশ',
    languageLabelEn: 'Russian',
    provider: 'quran_com',
    resourceId: 170,
  },
  {
    id: 'ku-rebar',
    nameBn: 'রেবার কুর্দি তাফসির',
    nameEn: 'Rebar Kurdish Tafsir',
    authorBn: 'রেবার পাবলিকেশন',
    language: 'ku',
    languageLabelBn: 'কুর্দি',
    languageLabelEn: 'Kurdish',
    provider: 'quran_com',
    resourceId: 804,
  },
];

export interface TafsirLoadResult {
  tafsirId: string;
  surahNumber: number;
  ayahNumber: number;
  html: string;
  plainText: string;
  source: 'admin_override' | 'cache' | 'live_api' | 'fallback';
  sourceNoteBn: string;
  sourceNoteEn: string;
}

const CACHE_PREFIX = 'noorpath_tafsir_cache_v1_';
const memoryCache = new Map<string, TafsirLoadResult>();

function cacheKey(surah: number, ayah: number, tafsirId: string): string {
  return `${tafsirId}_${surah}_${ayah}`;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizePlainTextToHtml(text: string): string {
  const escaped = text
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${p.trim().replace(/\n/g, '<br />')}</p>`)
    .join('');
  return sanitizeRichHtml(escaped);
}

const BUNDLED_FALLBACKS: Record<string, { titleBn: string; textBn: string }> = {
  '1:1': {
    titleBn: 'বিসমিল্লাহর তাৎপর্য',
    textBn:
      '‘বিসমিল্লাহির রাহমানির রাহীম’—পরম করুণাময় ও অসীম দয়ালু আল্লাহর নামে প্রতিটি কল্যাণকর কাজ শুরু করার মাধ্যমে বান্দা তার অসহায়ত্ব স্বীকার করে এবং আল্লাহর সাহায্য ও বরকত কামনা করে। সূরা ফাতিহা সালাতের প্রতিটি রাকাতে পাঠ করা ফরজ/ওয়াজিব এবং এটি সমগ্র কুরআনের সারসংক্ষেপ।',
  },
  '1:2': {
    titleBn: 'সকল প্রশংসার মালিক আল্লাহ',
    textBn:
      'আসমান, জমিন ও সকল সৃষ্টির একমাত্র প্রতিপালক আল্লাহ তাআলা। বান্দার অন্তরে কৃতজ্ঞতা, বিনয় ও তাওহীদের অনুভূতি জাগ্রত করার জন্য কুরআনের প্রথম নির্দেশনা হলো আল্লাহর প্রশংসা ও শুকরিয়া আদায় করা।',
  },
  '1:5': {
    titleBn: 'তাওহীদের মূলনীতি',
    textBn:
      'ইমাম ইবনে তাইমিয়্যাহ ও অন্যান্য মুফাসসিরগণ উল্লেখ করেছেন যে এই একটি আয়াতেই সমগ্র দ্বীনের সারকথা নিহিত—ইবাদত কেবল এক আল্লাহর জন্য এবং চূড়ান্ত সাহায্য প্রার্থনাও কেবল তাঁর কাছেই।',
  },
  '1:6': {
    titleBn: 'সিরাতাল মুস্তাকীম',
    textBn:
      'সরল পথ বলতে ইসলাম, কুরআন ও সুন্নাহর সেই ভারসাম্যপূর্ণ পথ বোঝায় যে পথে নবীগণ, সিদ্দিকগণ, শহীদগণ ও সৎকর্মশীলগণ চলেছেন।',
  },
  '2:255': {
    titleBn: 'আয়াতুল কুরসির মর্যাদা',
    textBn:
      'সহিহ মুসলিমের হাদিসে রাসূলুল্লাহ ﷺ আয়াতুল কুরসিকে কুরআনের সর্বশ্রেষ্ঠ আয়াত বলে ঘোষণা করেছেন। এতে আল্লাহর একত্ববাদ, চিরঞ্জীব সত্তা, সর্বব্যাপী জ্ঞান, অসীম ক্ষমতা ও সার্বভৌমত্বের পূর্ণ ঘোষণা রয়েছে।',
  },
  '94:5': {
    titleBn: 'কষ্টের সাথেই স্বস্তি',
    textBn:
      'আল্লাহ তাআলা মুমিনদের আশ্বস্ত করেছেন যে প্রতিটি পরীক্ষার পেছনেই রয়েছে প্রশান্তি ও সমাধান। তাই বিপদের সময়ে নিরাশ না হয়ে ধৈর্য ও তাওয়াক্কুল অবলম্বন করা মুমিনের বৈশিষ্ট্য।',
  },
  '94:6': {
    titleBn: 'দুই স্বস্তির সুসংবাদ',
    textBn:
      'ইবনে আব্বাস (রা.) ও বহু মুফাসসিরের মতে, এখানে একটি কষ্টের বিপরীতে দুটি স্বস্তির ওয়াদা করা হয়েছে। সুতরাং কোনো কঠিন পরিস্থিতিতে কখনোই আল্লাহর রহমত থেকে নিরাশ হওয়া উচিত নয়।',
  },
  '103:1': {
    titleBn: 'সময়ের শপথ',
    textBn:
      'ইমাম শাফিঈ (রহ.) বলেন, মানুষ যদি কেবল সূরা আল-আসর নিয়েই গভীরভাবে চিন্তা করত, তবে তা তাদের হেদায়াতের জন্য যথেষ্ট হতো। সফলতার ৪টি শর্ত হলো—ঈমান, নেক আমল, সত্যের উপদেশ ও ধৈর্যের উপদেশ।',
  },
  '112:1': {
    titleBn: 'খাঁটি তাওহীদের ঘোষণা',
    textBn:
      'সূরা আল-ইখলাসকে হাদিসে কুরআনের এক-তৃতীয়াংশের সমতুল্য বলা হয়েছে। এতে সকল শিরক ও সৃষ্টির সাদৃশ্য থেকে আল্লাহ তাআলার পবিত্রতা ও একক সত্তার ঘোষণা দেওয়া হয়েছে।',
  },
};

function readFromCache(key: string): TafsirLoadResult | null {
  const mem = memoryCache.get(key);
  if (mem) return mem;
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TafsirLoadResult;
    if (!parsed?.html) return null;
    const hit: TafsirLoadResult = { ...parsed, source: 'cache' };
    memoryCache.set(key, hit);
    return hit;
  } catch {
    return null;
  }
}

function writeToCache(key: string, entry: TafsirLoadResult) {
  memoryCache.set(key, entry);
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota gracefully
  }
}

async function fetchTafsirHtml(meta: TafsirSourceMeta, surahNumber: number, ayahNumber: number): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 11000);
  try {
    if (meta.provider === 'quran_com' && meta.resourceId) {
      const res = await fetch(
        `https://api.quran.com/api/v4/tafsirs/${meta.resourceId}/by_ayah/${surahNumber}:${ayahNumber}`,
        { signal: controller.signal }
      );
      if (!res.ok) return '';
      const data = (await res.json()) as { tafsir?: { text?: string } };
      return data.tafsir?.text?.trim() ?? '';
    }
    if (meta.provider === 'jalalayn_cdn') {
      const res = await fetch(
        `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/en-al-jalalayn/${surahNumber}/${ayahNumber}.json`,
        { signal: controller.signal }
      );
      if (!res.ok) return '';
      const data = (await res.json()) as { text?: string };
      return data.text ? normalizePlainTextToHtml(data.text) : '';
    }
    return '';
  } catch {
    return '';
  } finally {
    window.clearTimeout(timer);
  }
}

export async function loadTafsir(
  surahNumber: number,
  ayahNumber: number,
  tafsirId: string
): Promise<TafsirLoadResult> {
  const meta = TAFSIR_SOURCES.find((t) => t.id === tafsirId) ?? TAFSIR_SOURCES[0];

  // 1. Admin CMS custom Bengali override always takes highest priority
  const override = getTafsirOverride(surahNumber, ayahNumber, meta.id);
  if (override && override.contentHtml.trim()) {
    const safeHtml = sanitizeRichHtml(override.contentHtml);
    return {
      tafsirId: meta.id,
      surahNumber,
      ayahNumber,
      html: safeHtml,
      plainText: stripTags(safeHtml),
      source: 'admin_override',
      sourceNoteBn: `নূরপথ অ্যাডমিন সম্পাদিত বাংলা তাফসির (${meta.nameBn}) · হালনাগাদ: ${override.updatedAt}`,
      sourceNoteEn: `Admin custom Bengali Tafsir note (${meta.nameEn}) · Updated: ${override.updatedAt}`,
    };
  }

  // 2. Check memory/localStorage cache
  const key = cacheKey(surahNumber, ayahNumber, meta.id);
  const cached = readFromCache(key);
  if (cached) {
    return {
      ...cached,
      sourceNoteBn: `${meta.nameBn} · অফলাইন ক্যাশ থেকে প্রদর্শিত`,
      sourceNoteEn: `${meta.nameEn} · Loaded from local cache`,
    };
  }

  // 3. Live API fetch with timeout, falling back across sources in the same language
  const fallbackChain: TafsirSourceMeta[] = [meta];
  TAFSIR_SOURCES.filter((src) => src.id !== meta.id && src.language === meta.language).forEach((src) => fallbackChain.push(src));
  TAFSIR_SOURCES.filter((src) => src.language === 'bn' && !fallbackChain.some((f) => f.id === src.id)).forEach((src) => fallbackChain.push(src));
  TAFSIR_SOURCES.filter((src) => src.language === 'en' && !fallbackChain.some((f) => f.id === src.id)).forEach((src) => fallbackChain.push(src));

  for (const candidate of fallbackChain) {
    const html = await fetchTafsirHtml(candidate, surahNumber, ayahNumber);
    if (!html) continue;
    const sanitized = sanitizeRichHtml(html);
    if (stripTags(sanitized).length === 0) continue;
    const switched = candidate.id !== meta.id;
    const entry: TafsirLoadResult = {
      tafsirId: candidate.id,
      surahNumber,
      ayahNumber,
      html: sanitized,
      plainText: stripTags(sanitized),
      source: 'live_api',
      sourceNoteBn: switched
        ? `${candidate.nameBn} (${candidate.authorBn}) · ${candidate.languageLabelBn} — ${meta.nameBn}-এ এই আয়াতের টেক্সট পাওয়া যায়নি, তাই স্বয়ংক্রিয়ভাবে দেখানো হচ্ছে`
        : `${candidate.nameBn} (${candidate.authorBn}) · ${candidate.languageLabelBn}`,
      sourceNoteEn: switched
        ? `${candidate.nameEn} · ${candidate.languageLabelEn} — no text in ${meta.nameEn} for this ayah, showing this edition instead`
        : `${candidate.nameEn} · ${candidate.languageLabelEn}`,
    };
    writeToCache(cacheKey(surahNumber, ayahNumber, candidate.id), entry);
    return entry;
  }

  // 4. Clean Bengali fallback when offline or verse commentary is unavailable
  const bundledKey = `${surahNumber}:${ayahNumber}`;
  const bundled = BUNDLED_FALLBACKS[bundledKey];
  if (bundled) {
    const html = sanitizeRichHtml(`<h3>${bundled.titleBn}</h3><p>${bundled.textBn}</p>`);
    return {
      tafsirId: meta.id,
      surahNumber,
      ayahNumber,
      html,
      plainText: `${bundled.titleBn}\n\n${bundled.textBn}`,
      source: 'fallback',
      sourceNoteBn: `অফলাইন সংক্ষিপ্ত তাফসির নোট (অনলাইনে সংযুক্ত হলে ${meta.nameBn} থেকে বিস্তারিত লোড হবে)`,
      sourceNoteEn: `Offline summary note (connect online for full ${meta.nameEn})`,
    };
  }

  const fallbackHtml = sanitizeRichHtml(
    `<p>এই মুহূর্তে <strong>${meta.nameBn}</strong> থেকে আয়াত ${surahNumber}:${ayahNumber}-এর বিস্তারিত তাফসির লোড করা সম্ভব হয়নি। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা অন্য একটি তাফসির নির্বাচন করুন।</p><p>অনুগ্রহ করে পরে আবার চেষ্টা করুন।</p>`
  );
  return {
    tafsirId: meta.id,
    surahNumber,
    ayahNumber,
    html: fallbackHtml,
    plainText: stripTags(fallbackHtml),
    source: 'fallback',
    sourceNoteBn: `উৎস উপলব্ধ নয় (${meta.nameBn})`,
    sourceNoteEn: `Source temporarily unavailable (${meta.nameEn})`,
  };
}
