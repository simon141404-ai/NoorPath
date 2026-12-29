import { getTafsirOverride } from './cmsStore';
import { sanitizeRichHtml } from './sanitize';
import { FEATURED_EDITIONS, findEdition, type TafsirEdition, type TafsirLanguage } from './tafsirRegistry';

export type { TafsirLanguage } from './tafsirRegistry';
export type TafsirSourceMeta = TafsirEdition;

/** Featured editions, kept as a named export for the admin CMS. */
export const TAFSIR_SOURCES: TafsirEdition[] = FEATURED_EDITIONS;

export interface TafsirLoadResult {
  tafsirId: string;
  surahNumber: number;
  ayahNumber: number;
  html: string;
  plainText: string;
  source: 'admin_override' | 'cache' | 'live_api' | 'fallback';
  sourceNoteBn: string;
  sourceNoteEn: string;
  /** Set when the commentary covers a span starting before the requested ayah. */
  groupFromAyah?: number;
}

const CACHE_PREFIX = 'noorpath_tafsir_cache_v2_';
const memoryCache = new Map<string, TafsirLoadResult>();

function cacheKey(editionId: string, surah: number, ayah: number): string {
  return `${editionId}_${surah}_${ayah}`;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function plainTextToHtml(text: string): string {
  const escaped = text
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .split(/\n{2,}/)
    .map((p) => `<p>${p.trim().replace(/\n/g, '<br />')}</p>`)
    .join('');
  return sanitizeRichHtml(escaped);
}

const BUNDLED_FALLBACKS: Record<string, { titleBn: string; textBn: string }> = {
  '1:1': {
    titleBn: 'বিসমিল্লাহর তাৎপর্য',
    textBn:
      '‘বিসমিল্লাহির রাহমানির রাহীম’—পরম করুণাময় ও অসীম দয়ালু আল্লাহর নামে প্রতিটি কল্যাণকর কাজ শুরু করার মাধ্যমে বান্দা তার অসহায়ত্ব স্বীকার করে এবং আল্লাহর সাহায্য ও বরকত কামনা করে। সূরা ফাতিহা সালাতের প্রতিটি রাকাতে পাঠ করা হয় এবং এটি সমগ্র কুরআনের সারসংক্ষেপ।',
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
  if (mem) return { ...mem, source: 'cache' };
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
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k?.startsWith(CACHE_PREFIX)) keys.push(k);
      }
      keys.slice(0, Math.max(1, Math.floor(keys.length / 3))).forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
    } catch {
      // give up silently; the in-memory cache still serves this session
    }
  }
}

async function fetchQuranCom(edition: TafsirEdition, surah: number, ayah: number): Promise<string> {
  if (!edition.resourceId) return '';
  const res = await fetch(`https://api.quran.com/api/v4/tafsirs/${edition.resourceId}/by_ayah/${surah}:${ayah}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return '';
  const data = (await res.json()) as { tafsir?: { text?: string } };
  return data.tafsir?.text?.trim() ?? '';
}

async function fetchAlQuranCloud(edition: TafsirEdition, surah: number, ayah: number): Promise<string> {
  if (!edition.editionId) return '';
  const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/${encodeURIComponent(edition.editionId)}`);
  if (!res.ok) return '';
  const data = (await res.json()) as { data?: { text?: string } };
  const text = data.data?.text?.trim() ?? '';
  return text ? plainTextToHtml(text) : '';
}

async function fetchJalalaynCdn(surah: number, ayah: number): Promise<string> {
  const res = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/en-al-jalalayn/${surah}/${ayah}.json`);
  if (!res.ok) return '';
  const data = (await res.json()) as { text?: string };
  return data.text ? plainTextToHtml(data.text) : '';
}

async function fetchRaw(edition: TafsirEdition, surah: number, ayah: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    if (edition.provider === 'quran_com') return await fetchQuranCom(edition, surah, ayah);
    if (edition.provider === 'alquran_cloud') return await fetchAlQuranCloud(edition, surah, ayah);
    if (edition.provider === 'jalalayn_cdn') return await fetchJalalaynCdn(surah, ayah);
    return '';
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function editionNote(edition: TafsirEdition, lang: 'bn' | 'en'): string {
  const author = lang === 'bn' ? edition.authorBn : edition.authorEn;
  const name = lang === 'bn' ? edition.nameBn : edition.nameEn;
  const origin = edition.source === 'local' ? (lang === 'bn' ? 'স্থানীয় সংস্করণ' : 'local edition') : lang === 'bn' ? 'অনলাইন ক্যাটালগ' : 'online catalogue';
  return `${name} (${author}) · ${origin}`;
}

/**
 * Load commentary for exactly one ayah. When the selected edition has no entry for that verse,
 * older classical works often explain a run of verses together — we walk back a few ayahs and
 * report the covered span instead of showing an empty panel.
 */
export async function loadTafsir(surahNumber: number, ayahNumber: number, tafsirId: string): Promise<TafsirLoadResult> {
  const edition = findEdition(tafsirId);

  const override = getTafsirOverride(surahNumber, ayahNumber, edition.id);
  if (override && override.contentHtml.trim()) {
    const safeHtml = sanitizeRichHtml(override.contentHtml);
    return {
      tafsirId: edition.id,
      surahNumber,
      ayahNumber,
      html: safeHtml,
      plainText: stripTags(safeHtml),
      source: 'admin_override',
      sourceNoteBn: `নূরপথ অ্যাডমিন সম্পাদিত বাংলা তাফসির (${edition.nameBn}) · হালনাগাদ: ${override.updatedAt}`,
      sourceNoteEn: `Admin custom Bengali tafsir note (${edition.nameEn}) · Updated: ${override.updatedAt}`,
    };
  }

  const cached = readFromCache(cacheKey(edition.id, surahNumber, ayahNumber));
  if (cached) {
    return {
      ...cached,
      sourceNoteBn: `${editionNote(edition, 'bn')} · অফলাইন ক্যাশ`,
      sourceNoteEn: `${editionNote(edition, 'en')} · offline cache`,
    };
  }

  const attempts: number[] = [ayahNumber];
  for (let back = 1; back <= 3; back += 1) {
    if (ayahNumber - back >= 1) attempts.push(ayahNumber - back);
  }
  for (let ahead = 1; ahead <= 2; ahead += 1) {
    if (ayahNumber + ahead <= 286) attempts.push(ayahNumber + ahead);
  }

  for (const candidateAyah of attempts) {
    const raw = await fetchRaw(edition, surahNumber, candidateAyah);
    if (!raw) continue;
    const sanitized = sanitizeRichHtml(raw);
    if (stripTags(sanitized).length < 20) continue;
    const grouped = candidateAyah !== ayahNumber;
    const entry: TafsirLoadResult = {
      tafsirId: edition.id,
      surahNumber,
      ayahNumber: candidateAyah,
      html: sanitized,
      plainText: stripTags(sanitized),
      source: 'live_api',
      sourceNoteBn: grouped
        ? candidateAyah < ayahNumber
          ? `${editionNote(edition, 'bn')} · আয়াত ${surahNumber}:${candidateAyah}–${ayahNumber} একসাথে ব্যাখ্যা করা হয়েছে`
          : `${editionNote(edition, 'bn')} · আয়াত ${surahNumber}:${ayahNumber}–${candidateAyah} একসাথে ব্যাখ্যা করা হয়েছে`
        : editionNote(edition, 'bn'),
      sourceNoteEn: grouped
        ? candidateAyah < ayahNumber
          ? `${editionNote(edition, 'en')} · verses ${surahNumber}:${candidateAyah}–${ayahNumber} are explained together`
          : `${editionNote(edition, 'en')} · verses ${surahNumber}:${ayahNumber}–${candidateAyah} are explained together`
        : editionNote(edition, 'en'),
      groupFromAyah: grouped ? candidateAyah : undefined,
    };
    writeToCache(cacheKey(edition.id, surahNumber, ayahNumber), entry);
    return entry;
  }

  const bundled = BUNDLED_FALLBACKS[`${surahNumber}:${ayahNumber}`];
  if (bundled) {
    const html = sanitizeRichHtml(`<h3>${bundled.titleBn}</h3><p>${bundled.textBn}</p>`);
    return {
      tafsirId: edition.id,
      surahNumber,
      ayahNumber,
      html,
      plainText: `${bundled.titleBn}\n\n${bundled.textBn}`,
      source: 'fallback',
      sourceNoteBn: `অফলাইন সংক্ষিপ্ত নোট — ${edition.nameBn}-এ এই আয়াতের আলাদা ব্যাখ্যা পাওয়া যায়নি`,
      sourceNoteEn: `Offline short note — no separate entry in ${edition.nameEn} for this verse`,
    };
  }

  const html = sanitizeRichHtml(
    `<p>এই আয়াতে <strong>${edition.nameBn}</strong>-এর আলাদা কোনো ব্যাখ্যা পাওয়া যায়নি।</p>` +
      `<p>অন্য একটি তাফসির নির্বাচন করুন, অথবা ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</p>`
  );
  return {
    tafsirId: edition.id,
    surahNumber,
    ayahNumber,
    html,
    plainText: stripTags(html),
    source: 'fallback',
    sourceNoteBn: `এই আয়াতে ${edition.nameBn}-এর ব্যাখ্যা নেই`,
    sourceNoteEn: `No commentary in ${edition.nameEn} for this verse`,
  };
}

/** True when the edition's language should be rendered right-to-left. */
export function isRtlEdition(language: TafsirLanguage): boolean {
  return language === 'ar' || language === 'ur' || language === 'ku';
}

/** Clears the localStorage cache — used by the admin "refresh cache" action and tests. */
export function clearTafsirCache() {
  memoryCache.clear();
  if (typeof localStorage === 'undefined') return;
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (k?.startsWith(CACHE_PREFIX)) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
}
