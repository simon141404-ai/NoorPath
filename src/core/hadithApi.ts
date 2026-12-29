/**
 * Full canonical hadith collections via the open hadith-api dataset
 * (https://github.com/fawazahmed0/hadith-api, public domain / CC0).
 * Fetched per section so the app never ships multi-megabyte bundles.
 */
import { HADITH_SECTION_TITLES_BN } from '../data/hadithSectionTitlesBn';

const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';

export type HadithLangCode = 'ben' | 'eng' | 'ara' | 'urd' | 'tur' | 'ind' | 'rus' | 'fra' | 'tam';

export interface HadithLangOption {
  code: HadithLangCode;
  labelBn: string;
  labelEn: string;
  nativeLabel: string;
  rtl?: boolean;
}

export const HADITH_LANGS: HadithLangOption[] = [
  { code: 'ben', labelBn: 'বাংলা', labelEn: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'eng', labelBn: 'ইংরেজি', labelEn: 'English', nativeLabel: 'English' },
  { code: 'ara', labelBn: 'আরবি', labelEn: 'Arabic', nativeLabel: 'العربية', rtl: true },
  { code: 'urd', labelBn: 'উর্দু', labelEn: 'Urdu', nativeLabel: 'اردو', rtl: true },
  { code: 'tur', labelBn: 'তুর্কি', labelEn: 'Turkish', nativeLabel: 'Türkçe' },
  { code: 'ind', labelBn: 'ইন্দোনেশীয়', labelEn: 'Indonesian', nativeLabel: 'Bahasa' },
  { code: 'rus', labelBn: 'রুশ', labelEn: 'Russian', nativeLabel: 'Русский' },
  { code: 'fra', labelBn: 'ফরাসি', labelEn: 'French', nativeLabel: 'Français' },
  { code: 'tam', labelBn: 'তামিল', labelEn: 'Tamil', nativeLabel: 'தமிழ்' },
];

export interface FullCollectionMeta {
  slug: string;
  titleBn: string;
  titleEn: string;
  authorBn: string;
  authorEn: string;
  descriptionBn: string;
  descriptionEn: string;
  languages: HadithLangCode[];
}

export const FULL_COLLECTIONS: FullCollectionMeta[] = [
  {
    slug: 'bukhari',
    titleBn: 'সহিহ আল-বুখারি',
    titleEn: 'Sahih al-Bukhari',
    authorBn: 'ইমাম মুহাম্মাদ ইবনে ইসমাইল আল-বুখারি (রহ.)',
    authorEn: 'Imam Muhammad ibn Ismail al-Bukhari',
    descriptionBn: 'সিহাহ সিত্তার সর্বপ্রথম ও সর্বাধিক নির্ভরযোগ্য গ্রন্থ — সম্পূর্ণ ৭,৫৬৩টি হাদিস, অধ্যায়ভিত্তিক।',
    descriptionEn: 'The most authentic collection of the six canonical books — all 7,563 narrations, browsable by book.',
    languages: ['ben', 'eng', 'ara', 'urd', 'tur', 'ind', 'rus', 'fra', 'tam'],
  },
  {
    slug: 'muslim',
    titleBn: 'সহিহ মুসলিম',
    titleEn: 'Sahih Muslim',
    authorBn: 'ইমাম মুসলিম ইবনুল হাজ্জাজ (রহ.)',
    authorEn: 'Imam Muslim ibn al-Hajjaj',
    descriptionBn: 'সিহাহ সিত্তার দ্বিতীয় গ্রন্থ — বিশুদ্ধ সনদবিন্যাসে ৭,৪৭০টি হাদিস।',
    descriptionEn: 'The second of the six canonical books — 7,470 narrations with rigorous isnad arrangement.',
    languages: ['ben', 'eng', 'ara', 'urd', 'tur', 'ind', 'rus', 'fra', 'tam'],
  },
  {
    slug: 'abudawud',
    titleBn: 'সুনানে আবু দাউদ',
    titleEn: 'Sunan Abu Dawud',
    authorBn: 'ইমাম আবু দাউদ সুলাইমান ইবনুল আশআস (রহ.)',
    authorEn: 'Imam Abu Dawud Sulayman ibn al-Ash‘ath',
    descriptionBn: 'আহকাম ও ফিকহভিত্তিক সুনান গ্রন্থ — ৫,২৭৪টি হাদিস।',
    descriptionEn: 'The primary Sunan for legal rulings (ahkam) — 5,274 narrations.',
    languages: ['ben', 'eng', 'ara', 'urd', 'tur', 'ind', 'rus', 'fra'],
  },
  {
    slug: 'tirmidhi',
    titleBn: 'জামি আত-তিরমিজি',
    titleEn: 'Jami‘ at-Tirmidhi',
    authorBn: 'ইমাম আবু ঈসা মুহাম্মাদ আত-তিরমিজি (রহ.)',
    authorEn: 'Imam Abu Isa Muhammad at-Tirmidhi',
    descriptionBn: 'হাদিসের মান (সহিহ/হাসান/যাইফ) উল্লেখসহ সংকলিত জামে গ্রন্থ — ৩,৯৫৬টি হাদিস।',
    descriptionEn: 'A Jami‘ collection famous for grading each narration — 3,956 hadiths.',
    languages: ['ben', 'eng', 'ara', 'urd', 'tur', 'ind'],
  },
  {
    slug: 'nasai',
    titleBn: 'সুনানে নাসাঈ',
    titleEn: "Sunan an-Nasa'i",
    authorBn: 'ইমাম আহমাদ ইবনে শুআইব আন-নাসাঈ (রহ.)',
    authorEn: "Imam Ahmad ibn Shu'ayb an-Nasa'i",
    descriptionBn: 'সনদের নিরীক্ষায় সর্বাধিক কঠোর সুনান গ্রন্থ — ৫,৭৬১টি হাদিস।',
    descriptionEn: 'Considered the strictest of the Sunan in isnad criticism — 5,761 narrations.',
    languages: ['ben', 'eng', 'ara', 'urd', 'tur', 'ind'],
  },
  {
    slug: 'ibnmajah',
    titleBn: 'সুনানে ইবনে মাজাহ',
    titleEn: 'Sunan Ibn Majah',
    authorBn: 'ইমাম মুহাম্মাদ ইবনে ইয়াজিদ ইবনে মাজাহ (রহ.)',
    authorEn: 'Imam Muhammad ibn Yazid Ibn Majah',
    descriptionBn: 'সিহাহ সিত্তার ষষ্ঠ গ্রন্থ — ৪,৩৪১টি হাদিস।',
    descriptionEn: 'The sixth of the six canonical books — 4,341 narrations.',
    languages: ['ben', 'eng', 'ara', 'urd', 'tur', 'ind'],
  },
  {
    slug: 'malik',
    titleBn: 'মুওয়াত্তা মালিক',
    titleEn: 'Muwatta Malik',
    authorBn: 'ইমাম মালিক ইবনে আনাস (রহ.)',
    authorEn: 'Imam Malik ibn Anas',
    descriptionBn: 'মদিনার আমল অনুসারে সংকলিত প্রাচীনতম হাদিস-ফিকহ গ্রন্থ — ১,৮৫৮টি হাদিস।',
    descriptionEn: 'The earliest surviving hadith-fiqh compilation, aligned with Madinan practice — 1,858 narrations.',
    languages: ['ben', 'eng', 'ara', 'urd', 'tur', 'ind'],
  },
  {
    slug: 'nawawi',
    titleBn: 'ইমাম নববীর চল্লিশ হাদিস',
    titleEn: "Imam an-Nawawi's Forty Hadith",
    authorBn: 'ইমাম ইয়াহইয়া ইবনে শরফ আন-নববী (রহ.)',
    authorEn: 'Imam Yahya ibn Sharaf an-Nawawi',
    descriptionBn: 'দ্বীনের মূলনীতি সংবলিত ৪২টি নির্বাচিত হাদিস — নতুনদের জন্য সর্বোত্তম সূচনা।',
    descriptionEn: 'Forty-two narrations covering the foundations of the religion — the classic starting point.',
    languages: ['ben', 'eng', 'ara', 'tur', 'fra'],
  },
  {
    slug: 'qudsi',
    titleBn: 'হাদিসে কুদসি',
    titleEn: 'Forty Hadith Qudsi',
    authorBn: 'সংকলিত (আল্লাহর পক্ষ থেকে বর্ণিত বাণী)',
    authorEn: 'Collected (sacred narrations)',
    descriptionBn: 'রাসূলুল্লাহ ﷺ আল্লাহর পক্ষ থেকে যে বাণী জানিয়েছেন — ৪০টি হাদিসে কুদসি।',
    descriptionEn: 'Forty sacred hadiths in which the Prophet ﷺ conveys words from Allah.',
    languages: ['eng', 'ara', 'fra'],
  },
  {
    slug: 'dehlawi',
    titleBn: 'শাহ ওয়ালিউল্লাহ দেহলভীর চল্লিশ হাদিস',
    titleEn: 'Forty Hadith of Shah Waliullah Dehlawi',
    authorBn: 'শাহ ওয়ালিউল্লাহ মুহাদ্দিস দেহলভী (রহ.)',
    authorEn: 'Shah Waliullah Muhaddith Dehlawi',
    descriptionBn: 'উপমহাদেশের প্রখ্যাত মুহাদ্দিসের নির্বাচিত চল্লিশ হাদিস।',
    descriptionEn: 'Forty selected narrations by the great South Asian muhaddith.',
    languages: ['eng', 'ara', 'fra'],
  },
];

export interface ApiSection {
  number: number;
  name: string;
}

export interface ApiHadith {
  number: number;
  arabicNumber: number;
  text: string;
}

function editionName(slug: string, lang: HadithLangCode): string {
  return `${lang}-${slug}`;
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

type SectionIndex = Record<string, Record<string, Record<string, string>>>;

let sectionIndexPromise: Promise<SectionIndex | null> | null = null;

/** Compact book index shipped with the app (27 KB) instead of the multi-megabyte API payload. */
function loadSectionIndex(): Promise<SectionIndex | null> {
  if (!sectionIndexPromise) {
    sectionIndexPromise = fetch('/hadith-sections.json')
      .then((res) => (res.ok ? (res.json() as Promise<SectionIndex>) : null))
      .catch(() => null);
  }
  return sectionIndexPromise;
}

/** Section/book index for a collection in the requested language, falling back to English names. */
export async function fetchSections(slug: string, lang: HadithLangCode, _signal?: AbortSignal): Promise<ApiSection[]> {
  const index = await loadSectionIndex();
  const byLang = index?.[slug];
  if (!byLang) return [];
  const names = byLang[lang] ?? byLang.eng ?? byLang.ben ?? null;
  if (!names) return [];
  const bnTitles = lang === 'ben' ? HADITH_SECTION_TITLES_BN[slug] : undefined;
  return Object.entries(names)
    .map(([num, name]) => ({ number: Number(num), name: bnTitles?.[Number(num)] ?? name }))
    .sort((a, b) => a.number - b.number);
}

interface SectionResponse {
  hadiths?: { hadithnumber: number; arabicnumber: number; text: string }[];
}

/** Narrations of one section, in the requested language edition. */
export async function fetchSectionHadiths(
  slug: string,
  lang: HadithLangCode,
  section: number,
  signal?: AbortSignal
): Promise<ApiHadith[]> {
  const data = await fetchJson<SectionResponse>(`${BASE}/${editionName(slug, lang)}/sections/${section}.min.json`, signal);
  return (data?.hadiths ?? []).map((h) => ({
    number: h.hadithnumber,
    arabicNumber: h.arabicnumber,
    text: h.text,
  }));
}
