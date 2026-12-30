import type { CalcMethodId, CityPreset } from './types';

/**
 * Easy-to-rename Brand Configuration.
 * Change these values in one place to rebrand NoorPath across the entire app.
 */
export const BRAND = {
  nameBn: 'নূরপথ',
  nameEn: 'NoorPath',
  taglineBn: 'বাংলায় সহিহ ইসলামিক শিক্ষা ও দৈনন্দিন ইবাদত সঙ্গী',
  taglineEn: 'Bengali-first Islamic learning & daily worship companion',
  email: 'editorial@noorpath.example.org',
  domain: 'noorpath.example.org',
  version: '1.0',
} as const;

export const APP_IMAGES = {
  heroMosque: '/images/hero-mosque.jpg',
  quranDesk: '/images/quran-desk.jpg',
  namazArch: '/images/namaz-arch.jpg',
  kaabaDusk: '/images/kaaba-dusk.jpg',
} as const;

export const KAABA_COORDS = {
  lat: 21.422487,
  lng: 39.826206,
} as const;

export const BANGLADESH_CITIES: CityPreset[] = [
  { id: 'dhaka', nameBn: 'ঢাকা', nameEn: 'Dhaka', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 23.8103, lng: 90.4125, timezoneOffsetHours: 6 },
  { id: 'chattogram', nameBn: 'চট্টগ্রাম', nameEn: 'Chattogram', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 22.3569, lng: 91.7832, timezoneOffsetHours: 6 },
  { id: 'sylhet', nameBn: 'সিলেট', nameEn: 'Sylhet', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 24.8949, lng: 91.8687, timezoneOffsetHours: 6 },
  { id: 'rajshahi', nameBn: 'রাজশাহী', nameEn: 'Rajshahi', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 24.3745, lng: 88.6042, timezoneOffsetHours: 6 },
  { id: 'khulna', nameBn: 'খুলনা', nameEn: 'Khulna', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 22.8456, lng: 89.5403, timezoneOffsetHours: 6 },
  { id: 'barishal', nameBn: 'বরিশাল', nameEn: 'Barishal', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 22.701, lng: 90.3535, timezoneOffsetHours: 6 },
  { id: 'rangpur', nameBn: 'রংপুর', nameEn: 'Rangpur', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 25.7439, lng: 89.2752, timezoneOffsetHours: 6 },
  { id: 'mymensingh', nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 24.7471, lng: 90.4203, timezoneOffsetHours: 6 },
  { id: 'cox-bazar', nameBn: 'কক্সবাজার', nameEn: 'Cox’s Bazar', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 21.4272, lng: 92.0058, timezoneOffsetHours: 6 },
  { id: 'gazipur', nameBn: 'গাজীপুর', nameEn: 'Gazipur', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 23.9999, lng: 90.4203, timezoneOffsetHours: 6 },
  { id: 'cumilla', nameBn: 'কুমিল্লা', nameEn: 'Cumilla', countryBn: 'বাংলাদেশ', countryEn: 'Bangladesh', lat: 23.4607, lng: 91.1809, timezoneOffsetHours: 6 },
  { id: 'london', nameBn: 'লন্ডন', nameEn: 'London', countryBn: 'যুক্তরাজ্য', countryEn: 'United Kingdom', lat: 51.5072, lng: -0.1276, timezoneOffsetHours: 0 },
  { id: 'makkah', nameBn: 'মক্কা', nameEn: 'Makkah', countryBn: 'সৌদি আরব', countryEn: 'Saudi Arabia', lat: 21.3891, lng: 39.8579, timezoneOffsetHours: 3 },
];

export interface CalcMethodConfig {
  id: CalcMethodId;
  nameBn: string;
  nameEn: string;
  fajrAngle: number;
  ishaAngle: number;
  ishaFixedMinutes?: number;
}

export const CALC_METHODS: Record<CalcMethodId, CalcMethodConfig> = {
  karachi: {
    id: 'karachi',
    nameBn: 'ইসলামিক ফাউন্ডেশন বাংলাদেশ (হানাফি)',
    nameEn: 'Islamic Foundation Bangladesh (Hanafi)',
    fajrAngle: 18,
    ishaAngle: 18,
  },
  mwl: {
    id: 'mwl',
    nameBn: 'মুসলিম ওয়ার্ল্ড লিগ (MWL)',
    nameEn: 'Muslim World League (MWL)',
    fajrAngle: 18,
    ishaAngle: 17,
  },
  umm_al_qura: {
    id: 'umm_al_qura',
    nameBn: 'উম্মুল কুরা, মক্কা',
    nameEn: 'Umm al-Qura University, Makkah',
    fajrAngle: 18.5,
    ishaAngle: 0,
    ishaFixedMinutes: 90,
  },
  isna: {
    id: 'isna',
    nameBn: 'ইসলামিক সোসাইটি অব নর্থ আমেরিকা (ISNA)',
    nameEn: 'Islamic Society of North America (ISNA)',
    fajrAngle: 15,
    ishaAngle: 15,
  },
  egypt: {
    id: 'egypt',
    nameBn: 'মিশরীয় জেনারেল অথরিটি',
    nameEn: 'Egyptian General Authority of Survey',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
};

export const HIJRI_MONTHS = [
  { bn: 'মুহাররম', en: 'Muharram', ar: 'مُحَرَّم' },
  { bn: 'সফর', en: 'Safar', ar: 'صَفَر' },
  { bn: 'রবিউল আউয়াল', en: 'Rabi al-Awwal', ar: 'رَبِيع الأَوَّل' },
  { bn: 'রবিউস সানি', en: 'Rabi al-Thani', ar: 'رَبِيع الثَّانِي' },
  { bn: 'জুমাদাল উলা', en: 'Jumada al-Ula', ar: 'جُمَادَى الأُولَى' },
  { bn: 'জুমাদাল উখরা', en: 'Jumada al-Akhirah', ar: 'جُمَادَى الآخِرَة' },
  { bn: 'রজব', en: 'Rajab', ar: 'رَجَب' },
  { bn: 'শাবান', en: 'Sha’ban', ar: 'شَعْبَان' },
  { bn: 'রমজান', en: 'Ramadan', ar: 'رَمَضَان' },
  { bn: 'শাওয়াল', en: 'Shawwal', ar: 'شَوَّال' },
  { bn: 'জিলকদ', en: 'Dhul Qi’dah', ar: 'ذُو القَعْدَة' },
  { bn: 'জিলহজ', en: 'Dhul Hijjah', ar: 'ذُو الحِجَّة' },
] as const;

export const TASBIH_PRESETS = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللَّهِ', bn: 'সুবহানাল্লাহ', en: 'SubhanAllah', meaningBn: 'আল্লাহ পবিত্র', meaningEn: 'Glory be to Allah', defaultTarget: 33 },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', bn: 'আলহামদুলিল্লাহ', en: 'Alhamdulillah', meaningBn: 'সকল প্রশংসা আল্লাহর', meaningEn: 'All praise is due to Allah', defaultTarget: 33 },
  { id: 'allahuakbar', arabic: 'اللَّهُ أَكْبَرُ', bn: 'আল্লাহু আকবার', en: 'Allahu Akbar', meaningBn: 'আল্লাহ সর্বশ্রেষ্ঠ', meaningEn: 'Allah is the Greatest', defaultTarget: 34 },
  { id: 'astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', bn: 'আস্তাগফিরুল্লাহ', en: 'Astaghfirullah', meaningBn: 'আমি আল্লাহর কাছে ক্ষমা প্রার্থনা করছি', meaningEn: 'I seek forgiveness from Allah', defaultTarget: 100 },
  { id: 'lailahaillallah', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', bn: 'লা ইলাহা ইল্লাল্লাহ', en: 'La ilaha illallah', meaningBn: 'আল্লাহ ছাড়া কোনো সত্য মাবুদ নেই', meaningEn: 'There is no deity worthy of worship except Allah', defaultTarget: 100 },
  { id: 'salawat', arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', bn: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ', en: 'Salawat upon the Prophet ﷺ', meaningBn: 'হে আল্লাহ, মুহাম্মাদ ﷺ-এর ওপর দরূদ বর্ষণ করুন', meaningEn: 'O Allah, send blessings upon Muhammad ﷺ', defaultTarget: 100 },
] as const;

export const DEFAULT_NISAB_GOLD_GRAMS = 87.48; // ~7.5 tola
export const DEFAULT_NISAB_SILVER_GRAMS = 612.36; // ~52.5 tola
