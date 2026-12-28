import type { EncyclopediaCategory } from '../types';

/**
 * Complete 12-pillar Islamic Digital Encyclopedia category structure.
 * Status truthfulness policy:
 * - 'monograph': full 8-section research article with Quran, Hadith, Tafsir, 4-Madhab Fiqh & Q&A.
 * - 'guide': existing structured interactive learning page on NoorPath.
 * - 'planned': queued for upcoming scholarly drafting & review (never marked complete).
 */
export const ENCYCLOPEDIA_CATEGORIES: EncyclopediaCategory[] = [
  {
    id: 'iman-purification',
    number: 1,
    titleBn: 'ঈমান, আকিদা, কালেমা ও পবিত্রতা',
    titleEn: 'Iman, Aqidah, Kalimas & Purification',
    summaryBn: 'তাওহীদ, ঈমানের রুকন, ছয় কালেমা, অজু, গোসল, তায়াম্মুম, নাপাকি ও আজান-ইকামতের দলিলভিত্তিক আলোচনা।',
    summaryEn: 'Tawhid, articles of faith, Six Kalimas, Wudu, Ghusl, Tayammum, impurity rulings, and Azan.',
    primaryRoute: '/basics',
    subtopics: [
      { slug: 'tawhid-iman', titleBn: 'তাওহীদ ও ঈমানের ছয় রুকন', titleEn: 'Tawhid & Six Articles of Faith', status: 'monograph', route: '/library/tawhid-iman' },
      { slug: 'wudu-taharah', titleBn: 'ওযু, গোসল ও তায়াম্মুম (তাহারাত)', titleEn: 'Wudu, Ghusl & Tayammum', status: 'monograph', route: '/library/wudu-taharah' },
      { slug: 'six-kalimas', titleBn: 'ছয় কালেমা ও অর্থ', titleEn: 'Six Kalimas with Meanings', status: 'guide', route: '/basics' },
      { slug: 'azan-iqamat', titleBn: 'আজান, ইকামত ও জবাব', titleEn: 'Azan, Iqamat & Responses', status: 'guide', route: '/basics' },
      { slug: 'najasat-masail', titleBn: 'নাপাকি ও পবিত্রতার বিস্তারিত মাসআলা', titleEn: 'Detailed Rulings of Impurity', status: 'planned', route: '/wudu' },
    ],
  },
  {
    id: 'salah',
    number: 2,
    titleBn: 'নামাজ শিক্ষা ও ফিকহ',
    titleEn: 'Salah Guide & Fiqh',
    summaryBn: 'পাঁচ ওয়াক্তের ওয়াক্ত, রাকাত, ফরজ-ওয়াজিব-সুন্নত, জামাত, জুমা, কাজা, ঈদ ও নফল নামাজের বিধান।',
    summaryEn: 'Obligatory prayers, rakats, conditions, pillars, congregational, Jumu’ah, Qaza, Eid, and Nafl Salah.',
    primaryRoute: '/namaz',
    subtopics: [
      { slug: 'salah-pillars-rulings', titleBn: 'নামাজের ফরজ, ওয়াজিব, সুন্নত ও আহকাম', titleEn: 'Pillars, Wajib & Sunnah of Salah', status: 'monograph', route: '/library/salah-pillars-rulings' },
      { slug: 'salah-illustrated', titleBn: 'চিত্রসহ ধাপে ধাপে নামাজ শিক্ষা', titleEn: 'Illustrated Step-by-Step Salah', status: 'guide', route: '/namaz' },
      { slug: 'jumuah-eid-salah', titleBn: 'জুমা ও ঈদের নামাজের বিধান', titleEn: 'Jumu’ah & Eid Prayer Rulings', status: 'guide', route: '/namaz' },
      { slug: 'qaza-jamat-masail', titleBn: 'কাজা ও জামাতের বিস্তারিত মাসআলা', titleEn: 'Qaza & Congregation Rulings', status: 'planned', route: '/namaz' },
    ],
  },
  {
    id: 'quran',
    number: 3,
    titleBn: 'আল-কুরআন, তাফসির ও তিলাওয়াত',
    titleEn: 'Al-Quran, Tafsir & Recitation',
    summaryBn: '১১৪ সূরা, ৩০ পারা, শব্দে শব্দে বাংলা ও ইংরেজি অর্থ, অডিও তিলাওয়াত এবং আয়াতভিত্তিক তুলনামূলক তাফসির।',
    summaryEn: '114 Surahs, 30 Juz, word-by-word BN/EN view, audio recitation, and comparative Tafsir.',
    primaryRoute: '/quran',
    subtopics: [
      { slug: 'surah-fatihah-tafsir', titleBn: 'সূরা আল-ফাতিহা — তুলনামূলক তাফসির', titleEn: 'Surah Al-Fatihah — Comparative Tafsir', status: 'monograph', route: '/library/surah-fatihah-tafsir' },
      { slug: 'quran-explorer', titleBn: '১১৪ সূরা ও ৩০ পারা সূচি (শব্দে শব্দে)', titleEn: '114 Surahs & 30 Juz Explorer', status: 'guide', route: '/quran' },
      { slug: 'quran-guide', titleBn: 'আয়াতুল কুরসি, তিলাওয়াত ও আদব', titleEn: 'Ayatul Kursi & Quran Adab', status: 'guide', route: '/quran/guide' },
      { slug: 'surah-baqarah-tafsir', titleBn: 'সূরা আল-বাকারা পূর্ণ তাফসির সংকলন', titleEn: 'Surah Al-Baqarah Tafsir Monograph', status: 'planned', route: '/quran/2' },
    ],
  },
  {
    id: 'sawm-ramadan',
    number: 4,
    titleBn: 'রোজা, রমজান, সেহরি, ইফতার ও ঈদ',
    titleEn: 'Sawm, Ramadan, Sehri, Iftar & Eid',
    summaryBn: 'রোজার ফরজ-সুন্নত, রোজা ভঙ্গের কারণ, কাফফারা, লাইলাতুল কদর, ইতিকাফ ও ঈদুল ফিতরের পূর্ণাঙ্গ বিধান।',
    summaryEn: 'Fasting rulings, nullifiers, expiation, Laylatul Qadr, I’tikaf, and Eid al-Fitr.',
    primaryRoute: '/ramadan',
    subtopics: [
      { slug: 'sawm-ramadan-rulings', titleBn: 'রোজা, রমজান ও লাইলাতুল কদরের ফিকহ', titleEn: 'Fasting, Ramadan & Laylatul Qadr', status: 'monograph', route: '/library/sawm-ramadan-rulings' },
      { slug: 'ramadan-table', titleBn: 'সেহরি ও ইফতারের ৩০ দিনের সময়সূচি', titleEn: '30-Day Sehri & Iftar Table', status: 'guide', route: '/ramadan' },
      { slug: 'itikaf-fidya', titleBn: 'ইতিকাফ, ফিদিয়া ও কাজা মাসআলা', titleEn: 'I’tikaf, Fidyah & Makeup Fasts', status: 'planned', route: '/ramadan' },
    ],
  },
  {
    id: 'hajj-qurbani',
    number: 5,
    titleBn: 'হজ, উমরাহ, কুরবানি ও আকিকা',
    titleEn: 'Hajj, Umrah, Qurbani & Aqiqah',
    summaryBn: 'ইহরাম, তাওয়াফ, সাঈ, আরাফা, কুরবানির পশু ও অংশ এবং নবজাতকের আকিকার শরয়ি বিধান।',
    summaryEn: 'Ihram, Tawaf, Sa’i, Arafah, Qurbani animal requirements, and Aqiqah rulings.',
    primaryRoute: '/hajj',
    subtopics: [
      { slug: 'hajj-umrah-rulings', titleBn: 'হজ ও উমরাহর রুকন, ওয়াজিব ও সুন্নত', titleEn: 'Pillars & Wajib Acts of Hajj & Umrah', status: 'monograph', route: '/library/hajj-umrah-rulings' },
      { slug: 'hajj-checklist', titleBn: 'ধাপে ধাপে হজ ও উমরাহ চেকলিস্ট', titleEn: 'Hajj & Umrah Step Checklist', status: 'guide', route: '/hajj' },
      { slug: 'qurbani-guide', titleBn: 'কুরবানি ও আকিকা নির্দেশিকা', titleEn: 'Qurbani & Aqiqah Guide', status: 'guide', route: '/qurbani' },
    ],
  },
  {
    id: 'zakat-charity',
    number: 6,
    titleBn: 'যাকাত, ফিতরা, সদকা ও দান',
    titleEn: 'Zakat, Fitra, Sadaqah & Charity',
    summaryBn: 'নিসাব, হাওল, যাকাতযোগ্য সম্পদ, সূরা তাওবার ৮টি ব্যয়ের খাত, সদকাতুল ফিতর ও নফল দানের ফজিলত।',
    summaryEn: 'Nisab thresholds, Hawl, zakatable assets, 8 recipients, Fitra, and voluntary charity.',
    primaryRoute: '/zakat',
    subtopics: [
      { slug: 'zakat-nisab-masarif', titleBn: 'যাকাত, নিসাব, ৮ খাত ও ফিতরার ফিকহ', titleEn: 'Zakat, Nisab, 8 Masarif & Fitra', status: 'monograph', route: '/library/zakat-nisab-masarif' },
      { slug: 'zakat-calculator', titleBn: 'যাকাত ক্যালকুলেটর ও ফিতরা তথ্য', titleEn: 'Zakat Calculator & Fitra Info', status: 'guide', route: '/zakat' },
      { slug: 'waqf-inheritance', titleBn: 'ওয়াকফ ও সদকায়ে জারিয়ার মাসআলা', titleEn: 'Waqf & Ongoing Charity Rulings', status: 'planned', route: '/zakat' },
    ],
  },
  {
    id: 'dua-dhikr',
    number: 7,
    titleBn: 'দৈনন্দিন দোয়া, দরুদ ও জিকির',
    titleEn: 'Daily Duas, Durood & Adhkar',
    summaryBn: 'সাইয়্যিদুল ইস্তিগফার, দরুদ ইবরাহিম, সকাল-সন্ধ্যার মাসনুন জিকির ও দোয়া কবুলের আদব।',
    summaryEn: 'Sayyidul Istighfar, Durood Ibrahim, morning/evening adhkar, and etiquette of dua.',
    primaryRoute: '/dua',
    subtopics: [
      { slug: 'sayyidul-istighfar-adhkar', titleBn: 'সাইয়্যিদুল ইস্তিগফার ও সকাল-সন্ধ্যার জিকির', titleEn: 'Sayyidul Istighfar & Daily Adhkar', status: 'monograph', route: '/library/sayyidul-istighfar-adhkar' },
      { slug: 'dua-collection', titleBn: 'বিষয়ভিত্তিক দোয়া ও দরুদ সংকলন', titleEn: 'Categorized Dua & Durood Library', status: 'guide', route: '/dua' },
    ],
  },
  {
    id: 'hadith-sunnah',
    number: 8,
    titleBn: 'হাদিস, সুন্নাহ ও উসূলে হাদিস',
    titleEn: 'Hadith, Sunnah & Methodology',
    summaryBn: 'সহিহ, হাসান ও জয়িফ হাদিসের মানদণ্ড, সিহাহ সিত্তাহ পরিচিতি এবং প্রধান হাদিসসমূহের ব্যাখ্যা।',
    summaryEn: 'Grading criteria (Sahih, Hasan, Da’if), major collections, and commentary on key Hadiths.',
    primaryRoute: '/hadith',
    subtopics: [
      { slug: 'hadith-intentions-methodology', titleBn: 'হাদিস শাস্ত্রের মূলনীতি ও নিয়তের হাদিস', titleEn: 'Hadith Methodology & Hadith on Intentions', status: 'monograph', route: '/library/hadith-intentions-methodology' },
      { slug: 'hadith-library', titleBn: 'হাদিস সংকলন (বুখারি, মুসলিম, রিয়াদ)', titleEn: 'Hadith Collection Browser', status: 'guide', route: '/hadith' },
    ],
  },
  {
    id: 'janazah-afterlife',
    number: 9,
    titleBn: 'মৃত্যু, জানাজা, কাফন ও দাফন',
    titleEn: 'Death, Janazah, Shrouding & Burial',
    summaryBn: 'মুমূর্ষু ব্যক্তির হক, গোসল, কাফন, জানাজার নামাজ, দাফন পদ্ধতি, শোক ও কবর জিয়ারতের বিধান।',
    summaryEn: 'Rights of the dying, washing, shrouding, Janazah prayer, burial, and grave visitation.',
    primaryRoute: '/janazah',
    subtopics: [
      { slug: 'janazah-burial-rulings', titleBn: 'জানাজা, গোসল, কাফন ও দাফনের পূর্ণাঙ্গ বিধান', titleEn: 'Janazah, Washing, Shroud & Burial', status: 'monograph', route: '/library/janazah-burial-rulings' },
      { slug: 'janazah-guide', titleBn: 'জানাজা ও কবর জিয়ারতের ধাপে ধাপে দোয়া', titleEn: 'Janazah Prayers & Grave Etiquette', status: 'guide', route: '/janazah' },
    ],
  },
  {
    id: 'asmaul-husna',
    number: 10,
    titleBn: 'আল্লাহর ৯৯টি নাম (আসমাউল হুসনা)',
    titleEn: '99 Names of Allah (Asma ul-Husna)',
    summaryBn: 'আল্লাহর সুন্দরতম নামসমূহের আকিদাগত মূলনীতি, আরবি-বাংলা অর্থ, দলিল ও আমলগত তাৎপর্য।',
    summaryEn: 'Theology of Allah’s beautiful names, meanings, Quranic sources, and spiritual reflections.',
    primaryRoute: '/names',
    subtopics: [
      { slug: 'asmaul-husna-aqidah', titleBn: 'আসমাউল হুসনার আকিদা, দলিল ও তাৎপর্য', titleEn: 'Theology & Reflection of Asma ul-Husna', status: 'monograph', route: '/library/asmaul-husna-aqidah' },
      { slug: 'names-browser', titleBn: '৯৯টি নামের পূর্ণাঙ্গ তালিকা ও অর্থ', titleEn: 'Complete 99 Names Browser', status: 'guide', route: '/names' },
    ],
  },
  {
    id: 'calendar-days',
    number: 11,
    titleBn: 'বাংলা, ইংরেজি ও হিজরি ক্যালেন্ডার',
    titleEn: 'Bangla, Gregorian & Hijri Calendar',
    summaryBn: 'হিজরি বর্ষের ইতিহাস, চাঁদ দেখার নীতি, ১২ মাসের ফজিলত ও ইসলামের স্বীকৃত গুরুত্বপূর্ণ দিবসসমূহ।',
    summaryEn: 'History of Hijri calendar, moon-sighting rulings, 12 months, and authentic Islamic observances.',
    primaryRoute: '/calendar',
    subtopics: [
      { slug: 'hijri-calendar-islamic-days', titleBn: 'হিজরি বর্ষ, ১২ মাস ও ইসলামিক দিবসসমূহ', titleEn: 'Hijri Year, 12 Months & Islamic Days', status: 'monograph', route: '/library/hijri-calendar-islamic-days' },
      { slug: 'calendar-tool', titleBn: 'বাংলা ও হিজরি ক্যালেন্ডার রূপান্তর', titleEn: 'Interactive Calendar Converter', status: 'guide', route: '/calendar' },
    ],
  },
  {
    id: 'tools-worship',
    number: 12,
    titleBn: 'সময়সূচি, তাসবিহ ও দৈনন্দিন আমল',
    titleEn: 'Prayer Times, Tasbih & Daily Worship',
    summaryBn: 'নামাজের সময় নির্ধারণের শরয়ি নীতি, নিষিদ্ধ ওয়াক্ত, তাসবিহ ও দৈনন্দিন আত্মসমালোচনা (মুহাসাবা)।',
    summaryEn: 'Astronomical & juristic prayer timing principles, forbidden times, Tasbih etiquette, and Muhasaba.',
    primaryRoute: '/prayer-times',
    subtopics: [
      { slug: 'daily-muhasaba-tasbih', titleBn: 'দৈনন্দিন মুহাসাবা ও তাসবিহ-জিকিরের আদব', titleEn: 'Daily Accountability & Dhikr Etiquette', status: 'monograph', route: '/library/daily-muhasaba-tasbih' },
      { slug: 'prayer-times-tool', titleBn: 'নামাজের সময়সূচি ও নিষিদ্ধ ওয়াক্ত', titleEn: 'Prayer Times & Forbidden Windows', status: 'guide', route: '/prayer-times' },
      { slug: 'tasbih-tool', titleBn: 'ডিজিটাল তাসবিহ ও আমল ট্র্যাকার', titleEn: 'Digital Tasbih & Worship Tracker', status: 'guide', route: '/tasbih' },
    ],
  },
];
