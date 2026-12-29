export interface BanglaDateInfo {
  year: number;
  monthIndex: number; // 0 = Boishakh .. 11 = Chaitra
  day: number;
  monthBn: string;
  monthEn: string;
  seasonBn: string;
  seasonEn: string;
  formattedBn: string;
  formattedEn: string;
}

export interface IslamicWeekday {
  /** 0 = Sunday, matching Date.getDay() */
  index: number;
  bn: string;
  en: string;
  arabic: string;
  transliteration: string;
  /** Literal Arabic meaning of the day name. */
  meaningBn: string;
  meaningEn: string;
  /** Recommended practice associated with the day, when there is one. */
  practiceBn?: string;
  practiceEn?: string;
}

/** Arabic, Bengali and English day names with the practice tied to each day. */
export const WEEKDAYS: IslamicWeekday[] = [
  {
    index: 0,
    bn: 'রবিবার',
    en: 'Sunday',
    arabic: 'الأَحَد',
    transliteration: 'al-Ahad',
    meaningBn: 'প্রথম / এক',
    meaningEn: 'The first / one',
    practiceBn: 'সপ্তাহের প্রথম দিন — নতুন সপ্তাহের নিয়ত ও পরিকল্পনা নবায়ন করুন।',
    practiceEn: 'First day of the week — renew your intention and plan for the week.',
  },
  {
    index: 1,
    bn: 'সোমবার',
    en: 'Monday',
    arabic: 'الاِثْنَيْن',
    transliteration: 'al-Ithnayn',
    meaningBn: 'দ্বিতীয়',
    meaningEn: 'The second',
    practiceBn: 'রাসূলুল্লাহ ﷺ সোমবার নফল রোজা রাখতেন (সহিহ মুসলিম ১১৬২)।',
    practiceEn: 'The Prophet ﷺ used to fast on Mondays (Sahih Muslim 1162).',
  },
  {
    index: 2,
    bn: 'মঙ্গলবার',
    en: 'Tuesday',
    arabic: 'الثُّلَاثَاء',
    transliteration: 'ath-Thulatha',
    meaningBn: 'তৃতীয়',
    meaningEn: 'The third',
  },
  {
    index: 3,
    bn: 'বুধবার',
    en: 'Wednesday',
    arabic: 'الأَرْبِعَاء',
    transliteration: 'al-Arbi‘a',
    meaningBn: 'চতুর্থ',
    meaningEn: 'The fourth',
  },
  {
    index: 4,
    bn: 'বৃহস্পতিবার',
    en: 'Thursday',
    arabic: 'الخَمِيس',
    transliteration: 'al-Khamis',
    meaningBn: 'পঞ্চম',
    meaningEn: 'The fifth',
    practiceBn: 'সোমবার ও বৃহস্পতিবার নফল রোজা রাখা সুন্নাহ (সহিহ মুসলিম ১১৬২)।',
    practiceEn: 'Voluntary fasting on Mondays and Thursdays is Sunnah (Sahih Muslim 1162).',
  },
  {
    index: 5,
    bn: 'শুক্রবার',
    en: 'Friday',
    arabic: 'الجُمُعَة',
    transliteration: "al-Jumu'ah",
    meaningBn: 'সমাবেশ / একত্র হওয়ার দিন',
    meaningEn: 'The day of gathering',
    practiceBn: 'সপ্তাহের সেরা দিন — গোসল, উত্তম পোশাক, দ্রুত মসজিদে গমন, খুতবা মনোযোগে শোনা এবং সূরা কাহফ তিলাওয়াত (সহিহ বুখারি ৮৮৩, সহিহ মুসলিম ৮৫৭)।',
    practiceEn: 'The best day of the week — bathe, wear your best clothes, go early, listen to the khutbah attentively, and recite Surah al-Kahf (Bukhari 883, Muslim 857).',
  },
  {
    index: 6,
    bn: 'শনিবার',
    en: 'Saturday',
    arabic: 'السَّبْت',
    transliteration: 'as-Sabt',
    meaningBn: 'বিশ্রাম',
    meaningEn: 'Rest',
    practiceBn: 'পূর্ববর্তী সপ্তাহের ইবাদত-জীবনের হিসাব নিয়ে পরবর্তী সপ্তাহের লক্ষ্য ঠিক করুন।',
    practiceEn: 'Review the previous week’s worship and set goals for the next.',
  },
];

export interface IslamicMonthInfo {
  number: number;
  arabic: string;
  bn: string;
  en: string;
  transliteration?: string;
  meaningBn?: string;
  meaningEn?: string;
  summaryBn: string;
  summaryEn: string;
  significanceBn: string;
  isSacred?: boolean;
}

export interface IslamicMilestone {
  id: string;
  titleBn: string;
  titleEn: string;
  hijriLabelBn: string;
  hijriLabelEn: string;
  approxGregorian2026: string;
  approxGregorian2027: string;
  noteBn: string;
  category: 'ramadan' | 'eid' | 'hajj' | 'sacred';
}

const BANGLA_MONTHS = [
  { bn: 'বৈশাখ', en: 'Boishakh', seasonBn: 'গ্রীষ্ম', seasonEn: 'Summer' },
  { bn: 'জ্যৈষ্ঠ', en: 'Jyoishtho', seasonBn: 'গ্রীষ্ম', seasonEn: 'Summer' },
  { bn: 'আষাঢ়', en: 'Asharh', seasonBn: 'বর্ষা', seasonEn: 'Monsoon' },
  { bn: 'শ্রাবণ', en: 'Srabon', seasonBn: 'বর্ষা', seasonEn: 'Monsoon' },
  { bn: 'ভাদ্র', en: 'Bhadro', seasonBn: 'শরৎ', seasonEn: 'Autumn' },
  { bn: 'আশ্বিন', en: 'Ashwin', seasonBn: 'শরৎ', seasonEn: 'Autumn' },
  { bn: 'কার্তিক', en: 'Kartik', seasonBn: 'হেমন্ত', seasonEn: 'Late Autumn' },
  { bn: 'অগ্রহায়ণ', en: 'Agrahayan', seasonBn: 'হেমন্ত', seasonEn: 'Late Autumn' },
  { bn: 'পৌষ', en: 'Poush', seasonBn: 'শীত', seasonEn: 'Winter' },
  { bn: 'মাঘ', en: 'Magh', seasonBn: 'শীত', seasonEn: 'Winter' },
  { bn: 'ফাল্গুন', en: 'Falgun', seasonBn: 'বসন্ত', seasonEn: 'Spring' },
  { bn: 'চৈত্র', en: 'Chaitra', seasonBn: 'বসন্ত', seasonEn: 'Spring' },
];

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Converts a Gregorian Date to the Revised Bangladesh Bengali Calendar (Bangla Academy 2019 revision).
 * Pohela Boishakh is always April 14; first 6 months = 31 days, next 5 = 30 days (Falgun = 29/30 in leap year).
 */
export function getBanglaDate(date: Date = new Date()): BanglaDateInfo {
  const gYear = date.getFullYear();
  const gMonth = date.getMonth(); // 0..11
  const gDay = date.getDate();

  const currentUtc = Date.UTC(gYear, gMonth, gDay);
  const pohelaBoishakhThisYear = Date.UTC(gYear, 3, 14); // April 14

  let banglaYear: number;
  let startUtc: number;
  let leapCheckYear: number;

  if (currentUtc >= pohelaBoishakhThisYear) {
    banglaYear = gYear - 593;
    startUtc = pohelaBoishakhThisYear;
    // Falgun of this Bangla year falls in Feb/Mar of gYear + 1
    leapCheckYear = gYear + 1;
  } else {
    banglaYear = gYear - 594;
    startUtc = Date.UTC(gYear - 1, 3, 14);
    // Falgun of this Bangla year falls in Feb/Mar of gYear
    leapCheckYear = gYear;
  }

  const diffDays = Math.floor((currentUtc - startUtc) / 86_400_000);
  const monthLengths = [
    31, 31, 31, 31, 31, 31, // Boishakh .. Ashwin
    30, 30, 30, 30,         // Kartik .. Magh
    isGregorianLeapYear(leapCheckYear) ? 30 : 29, // Falgun
    30,                     // Chaitra
  ];

  let remaining = diffDays;
  let monthIndex = 0;
  for (let i = 0; i < monthLengths.length; i++) {
    if (remaining < monthLengths[i]) {
      monthIndex = i;
      break;
    }
    remaining -= monthLengths[i];
  }

  const day = remaining + 1;
  const meta = BANGLA_MONTHS[monthIndex] ?? BANGLA_MONTHS[0];

  return {
    year: banglaYear,
    monthIndex,
    day,
    monthBn: meta.bn,
    monthEn: meta.en,
    seasonBn: meta.seasonBn,
    seasonEn: meta.seasonEn,
    formattedBn: `${toBanglaDigits(day)} ${meta.bn} ${toBanglaDigits(banglaYear)} বঙ্গাব্দ`,
    formattedEn: `${day} ${meta.en} ${banglaYear} BS`,
  };
}

export const ISLAMIC_MONTHS: IslamicMonthInfo[] = [
  {
    number: 1,
    arabic: 'مُحَرَّم',
    bn: 'মুহাররম',
    en: 'Muharram',
    transliteration: 'মুহাররম',
    meaningBn: 'নিষিদ্ধ / সম্মানিত',
    meaningEn: 'Forbidden / sacred',
    isSacred: true,
    summaryBn: 'হিজরি বছরের প্রথম ও চারটি সম্মানিত মাসের একটি।',
    summaryEn: 'The first month of the Hijri year and one of the four sacred months.',
    significanceBn: '১০ মুহাররম আশুরা উপলক্ষে ৯ ও ১০ অথবা ১০ ও ১১ তারিখে নফল রোজা রাখা সুন্নাহ (সহিহ মুসলিম ১১৬৩, ১১৩৪)।',
  },
  {
    number: 2,
    arabic: 'صَفَر',
    bn: 'সফর',
    en: 'Safar',
    transliteration: 'সফর',
    meaningBn: 'শূন্য / ফাঁকা',
    meaningEn: 'Empty',
    summaryBn: 'হিজরি বছরের দ্বিতীয় মাস। এ মাসে কোনো কুলক্ষণ বা অশুভ বিশ্বাস নেই।',
    summaryEn: 'The second Islamic month. There is no bad omen associated with Safar in Islam.',
    significanceBn: 'রাসূলুল্লাহ (সা.) স্পষ্ট করেছেন যে, ইসলামে সফর মাসে কোনো অশুভতা নেই (সহিহ বুখারি ৫৭০৭)।',
  },
  {
    number: 3,
    arabic: 'رَبِيع الأَوَّل',
    bn: 'রবিউল আউয়াল',
    en: 'Rabi al-Awwal',
    transliteration: 'রবিউল আউয়াল',
    meaningBn: 'প্রথম বসন্ত',
    meaningEn: 'The first spring',
    summaryBn: 'এ মাসে মহানবী হযরত মুহাম্মদ (সা.) জন্মগ্রহণ করেন, মদিনায় হিজরত করেন এবং ইন্তেকাল করেন।',
    summaryEn: 'The month of the birth, migration (Hijrah), and passing of Prophet Muhammad (peace be upon him).',
    significanceBn: 'নবীজির (সা.) সিরাত অধ্যয়ন, দরুদ পাঠ ও সুন্নাহ অনুসরণের মাধ্যমে তাঁর প্রতি ভালোবাসা প্রকাশ করা উত্তম।',
  },
  {
    number: 4,
    arabic: 'رَبِيع الثَّانِي',
    bn: 'রবিউস সানি',
    en: 'Rabi al-Thani',
    transliteration: 'রবিউস সানি',
    meaningBn: 'দ্বিতীয় বসন্ত',
    meaningEn: 'The second spring',
    summaryBn: 'হিজরি বছরের চতুর্থ মাস, বসন্তকালীন মাসগুলোর দ্বিতীয় অংশ।',
    summaryEn: 'The fourth month of the Islamic calendar.',
    significanceBn: 'সারা বছরের মতো এ মাসেও নিয়মিত ফরজ ইবাদত, আইয়ামে বিজের রোজা (১৩, ১৪, ১৫) ও সদকা অব্যাহত রাখা যায়।',
  },
  {
    number: 5,
    arabic: 'جُمَادَى الأُولَى',
    bn: 'জুমাদাল উলা',
    en: 'Jumada al-Ula',
    transliteration: 'জুমাদাল উলা',
    meaningBn: 'প্রথম শুষ্কতা / জমাট',
    meaningEn: 'The first freeze / dry season',
    summaryBn: 'হিজরি বছরের পঞ্চম মাস।',
    summaryEn: 'The fifth month of the Islamic calendar.',
    significanceBn: 'দৈনন্দিন নামাজ, কুরআন তিলাওয়াত ও দান-সদকার মাধ্যমে আত্মশুদ্ধির ধারাবাহিকতা বজায় রাখা।',
  },
  {
    number: 6,
    arabic: 'جُمَادَى الآخِرَة',
    bn: 'জুমাদাল উখরা',
    en: 'Jumada al-Thani',
    transliteration: 'জুমাদাল উখরা',
    meaningBn: 'শেষ শুষ্কতা / জমাট',
    meaningEn: 'The last freeze / dry season',
    summaryBn: 'হিজরি বছরের ষষ্ঠ মাস।',
    summaryEn: 'The sixth month of the Islamic calendar.',
    significanceBn: 'রজব ও রমজানের প্রস্তুতির আগে আত্মপর্যালোচনা ও কাজা রোজা থাকলে আদায়ের উপযুক্ত সময়।',
  },
  {
    number: 7,
    arabic: 'رَجَب',
    bn: 'রজব',
    en: 'Rajab',
    transliteration: 'রজব',
    meaningBn: 'সম্মান ও শ্রদ্ধা',
    meaningEn: 'Honour and reverence',
    isSacred: true,
    summaryBn: 'চারটি সম্মানিত (আশহুরে হুরুম) মাসের একটি; ঐতিহাসিকভাবে ইসরা ও মিরাজ এ মাসের সাথে সম্পৃক্ত বলে প্রসিদ্ধ।',
    summaryEn: 'One of the four sacred months; traditionally associated with the Night Journey (Isra and Miraj).',
    significanceBn: 'এ মাসে পাপ বর্জন ও তাওবার গুরুত্ব বেশি। নির্দিষ্ট তারিখে বিশেষ নামাজ বা রোজার বিষয়ে সহিহ হাদিসে বাধ্যতামূলক বিধান নেই।',
  },
  {
    number: 8,
    arabic: 'شَعْبَان',
    bn: 'শাবান',
    en: 'Sha’ban',
    transliteration: 'শাবান',
    meaningBn: 'শাখা-প্রশাখায় ছড়িয়ে পড়া',
    meaningEn: 'Branching out / scattering',
    summaryBn: 'রমজানের পূর্ববর্তী প্রস্তুতির মাস। নবীজি (সা.) রমজানের বাইরে এ মাসে সবচেয়ে বেশি নফল রোজা রাখতেন।',
    summaryEn: 'The month preceding Ramadan. The Prophet (peace be upon him) fasted most in this month outside Ramadan.',
    significanceBn: 'সহিহ বুখারি (১৯৭০) অনুযায়ী রাসূলুল্লাহ (সা.) শাবানে অধিক রোজা রাখতেন যাতে রমজানের প্রস্তুতি হয়।',
  },
  {
    number: 9,
    arabic: 'رَمَضَان',
    bn: 'রমজান',
    en: 'Ramadan',
    transliteration: 'রমজান',
    meaningBn: 'দগ্ধকারী তীব্র গরম',
    meaningEn: 'Scorching heat',
    summaryBn: 'আল-কুরআন নাযিলের মাস, ফরজ সিয়াম, তারাবিহ, এতেকাফ ও লাইলাতুল কদরের মহিমান্বিত মাস।',
    summaryEn: 'The blessed month of obligatory fasting, revelation of the Quran, Tarawih, and Laylatul Qadr.',
    significanceBn: 'এ মাসের শেষ দশকের বিজোড় রাতগুলোতে লাইলাতুল কদর অনুসন্ধান করা হয়, যা হাজার মাসের চেয়েও উত্তম (সূরা কদর)।',
  },
  {
    number: 10,
    arabic: 'شَوَّال',
    bn: 'শাওয়াল',
    en: 'Shawwal',
    transliteration: 'শাওয়াল',
    meaningBn: 'উঁচু হওয়া / ওজন হ্রাস',
    meaningEn: 'To rise / lose weight',
    summaryBn: '১ শাওয়াল পবিত্র ঈদুল ফিতরের দিন। এ মাসে ৬টি নফল রোজা রাখার বিশেষ ফজিলত রয়েছে।',
    summaryEn: 'Begins with Eid al-Fitr on 1 Shawwal; fasting six voluntary days in Shawwal carries great reward.',
    significanceBn: 'রমজানের রোজার পর শাওয়ালের ৬টি রোজা রাখলে সারা বছর রোজা রাখার সওয়াব পাওয়া যায় (সহিহ মুসলিম ১১৬৪)।',
  },
  {
    number: 11,
    arabic: 'ذُو القَعْدَة',
    bn: 'জিলকদ',
    en: 'Dhu al-Qi’dah',
    transliteration: 'জিলকদ',
    meaningBn: 'বসে থাকার মাস (যুদ্ধবিরতি)',
    meaningEn: 'The month of sitting (truce)',
    isSacred: true,
    summaryBn: 'সম্মানিত চার মাসের একটি এবং হজের তিন মাসের প্রথম মাস।',
    summaryEn: 'One of the four sacred months and the first month of the Hajj season.',
    significanceBn: 'হজযাত্রীরা এ মাসে হজের প্রস্তুতি ও সফর শুরু করেন। এ মাসেও গুনাহ থেকে বেঁচে থাকা বিশেষ গুরুত্বপূর্ণ।',
  },
  {
    number: 12,
    arabic: 'ذُو الحِجَّة',
    bn: 'জিলহজ',
    en: 'Dhu al-Hijjah',
    transliteration: 'জিলহজ',
    meaningBn: 'হজের মাস',
    meaningEn: 'The month of pilgrimage',
    isSacred: true,
    summaryBn: 'হজ, আরাফার দিন, ঈদুল আজহা ও কুরবানির মাস; এর প্রথম ১০ দিন বছরের সর্বশ্রেষ্ঠ দিনসমূহ।',
    summaryEn: 'The month of Hajj, the Day of Arafah, Eid al-Adha, and Qurbani; its first ten days are the best days of the year.',
    significanceBn: '৯ জিলহজ আরাফার রোজা (হাজি ব্যতীত) বিগত ও আগত এক বছরের গুনাহ মাফের মাধ্যম (সহিহ মুসলিম ১১৬২)।',
  },
];

export const ISLAMIC_MILESTONES: IslamicMilestone[] = [
  {
    id: 'ramadan-start',
    titleBn: 'পবিত্র রমজান শুরু',
    titleEn: 'Start of Ramadan',
    hijriLabelBn: '১ রমজান',
    hijriLabelEn: '1 Ramadan',
    approxGregorian2026: '১৮ ফেব্রুয়ারি ২০২৬ (আনুমানিক)',
    approxGregorian2027: '৮ ফেব্রুয়ারি ২০২৭ (আনুমানিক)',
    noteBn: 'চাঁদ দেখার ওপর ভিত্তি করে বাংলাদেশে ১ দিন আগে বা পরে হতে পারে।',
    category: 'ramadan',
  },
  {
    id: 'laylatul-qadr',
    titleBn: 'লাইলাতুল কদর অনুসন্ধান',
    titleEn: 'Laylatul Qadr Nights',
    hijriLabelBn: 'রমজানের শেষ দশকের বিজোড় রাত',
    hijriLabelEn: 'Odd nights of last 10 days',
    approxGregorian2026: '১১–১৮ মার্চ ২০২৬ (আনুমানিক)',
    approxGregorian2027: '২৮ ফেব্রুয়ারি – ৭ মার্চ ২০২৭',
    noteBn: '২১, ২৩, ২৫, ২৭ ও ২৯ রমজানের রাতগুলোতে বেশি ইবাদত করা সুন্নাহ।',
    category: 'ramadan',
  },
  {
    id: 'eid-ul-fitr',
    titleBn: 'পবিত্র ঈদুল ফিতর',
    titleEn: 'Eid al-Fitr',
    hijriLabelBn: '১ শাওয়াল',
    hijriLabelEn: '1 Shawwal',
    approxGregorian2026: '২০ মার্চ ২০২৬ (আনুমানিক)',
    approxGregorian2027: '৯ মার্চ ২০২৭ (আনুমানিক)',
    noteBn: 'জাতীয় চাঁদ দেখা কমিটির ঘোষণার ওপর চূড়ান্ত তারিখ নির্ভরশীল।',
    category: 'eid',
  },
  {
    id: 'day-of-arafah',
    titleBn: 'পবিত্র আরাফার দিন',
    titleEn: 'Day of Arafah',
    hijriLabelBn: '৯ জিলহজ',
    hijriLabelEn: '9 Dhu al-Hijjah',
    approxGregorian2026: '২৬ মে ২০২৬ (আনুমানিক)',
    approxGregorian2027: '১৫ মে ২০২৭ (আনুমানিক)',
    noteBn: 'যাঁরা হজে নেই তাঁদের জন্য এ দিনের রোজা অত্যন্ত ফজিলতপূর্ণ।',
    category: 'hajj',
  },
  {
    id: 'eid-ul-adha',
    titleBn: 'পবিত্র ঈদুল আজহা ও কুরবানি',
    titleEn: 'Eid al-Adha & Qurbani',
    hijriLabelBn: '১০ জিলহজ',
    hijriLabelEn: '10 Dhu al-Hijjah',
    approxGregorian2026: '২৭ মে ২০২৬ (আনুমানিক)',
    approxGregorian2027: '১৬ মে ২০২৭ (আনুমানিক)',
    noteBn: '১০, ১১ ও ১২ জিলহজ কুরবানি আদায়ের দিন। চাঁদ দেখার ওপর নির্ভরশীল।',
    category: 'eid',
  },
  {
    id: 'ashura',
    titleBn: 'পবিত্র আশুরা',
    titleEn: 'Day of Ashura',
    hijriLabelBn: '১০ মুহাররম',
    hijriLabelEn: '10 Muharram',
    approxGregorian2026: '২৫ জুন ২০২৬ (আনুমানিক)',
    approxGregorian2027: '১৫ জুন ২০২৭ (আনুমানিক)',
    noteBn: 'ইহুদিদের সাথে পার্থক্য রাখতে ১০ তারিখের সাথে ৯ বা ১১ তারিখেও রোজা রাখা উত্তম।',
    category: 'sacred',
  },
];
