import * as historyDeep from './islamicHistoryDeep';
import { THEMATIC_HISTORY_ERAS } from './islamicHistoryExtraEras';

export interface HistoryEraItem {
  id: string;
  order: number;
  periodBn: string;
  periodEn: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  keyEventsBn: string[];
  keyEventsEn: string[];
  citations: string[];
  routeLink?: string;
  routeLabelBn?: string;
  routeLabelEn?: string;
  disputeNoteBn?: string;
  /** Long-form narrative sections shown under the era's key events. */
  sectionsBn?: string[];
  sectionsEn?: string[];
}

export interface HistoryContribution {
  fieldBn: string;
  fieldEn: string;
  scholarBn: string;
  scholarEn: string;
  eraBn: string;
  summaryBn: string;
  summaryEn: string;
}

export interface SacredCity {
  id: string;
  nameBn: string;
  nameEn: string;
  arabicName: string;
  significanceBn: string;
  significanceEn: string;
  highlightsBn: string[];
  sourceRef: string;
}

const BASE_HISTORY_ERAS: HistoryEraItem[] = [
  {
    id: 'prophetic-eras',
    order: 1,
    periodBn: 'মানব ইতিহাসের সূচনা — খ্রিস্টীয় ৬ষ্ঠ শতক',
    periodEn: 'Dawn of Humanity – 6th Century CE',
    titleBn: 'নবী-রাসুলদের যুগের ইতিহাস',
    titleEn: 'Era of the Prophets',
    summaryBn: 'আদম (আ.) থেকে শুরু করে নূহ, ইবরাহিম, মূসা, দাউদ, সুলাইমান ও ঈসা (আ.) পর্যন্ত এক অবিচ্ছিন্ন তাওহিদ ও মানবসভ্যতার ধারা।',
    summaryEn: 'Unbroken chain of Tawhid and civilization from Adam through Nuh, Ibrahim, Musa, Dawud, Sulayman, and Isa (AS).',
    keyEventsBn: [
      'আদম (আ.): পৃথিবীতে প্রথম মানব পরিবার ও তাওহিদের সূচনা।',
      'ইবরাহিম ও ইসমাইল (আ.): মক্কায় কাবা ঘর পুনর্নির্মাণ ও হজের প্রবর্তন।',
      'মূসা (আ.) ও বনি ইসরাইল: ফেরাউন থেকে মুক্তি ও তাওরাত লাভ।',
      'দাউদ ও সুলাইমান (আ.): বায়তুল মুকাদ্দাস নির্মাণ ও ন্যায়শাসন।',
    ],
    keyEventsEn: [
      'Adam (AS): First human household and guidance on earth.',
      'Ibrahim & Ismail (AS): Rebuilt the Ka’bah in Makkah.',
      'Musa (AS): Exodus and revelation of the Torah.',
      'Dawud & Sulayman (AS): Golden era of justice and Al-Aqsa.',
    ],
    citations: ['আল-কুরআন', 'আল-বিদায়া ওয়ান-নিহায়া — ইবনে কাসির', 'কাসাসুল আম্বিয়া'],
    routeLink: '/biographies/prophets',
    routeLabelBn: '২৫+ নবীর জীবনী পড়ুন',
    routeLabelEn: 'Explore 25+ Prophets',
    disputeNoteBn: 'প্রাচীন নবীযুগের নির্দিষ্ট খ্রিস্টপূর্ব সালসমূহ কুরআন-হাদিসে নেই; এগুলো ঐতিহাসিক আনুমানিক সময়কাল।',
  },
  {
    id: 'seerah-era',
    order: 2,
    periodBn: '৫৭০ — ৬৩২ খ্রি. (১১ হি.)',
    periodEn: '570 – 632 CE (11 AH)',
    titleBn: 'রাসুলুল্লাহ (সা.)-এর যুগ ও মদিনা রাষ্ট্র',
    titleEn: 'Era of Prophet Muhammad ﷺ',
    summaryBn: 'অন্ধকারাচ্ছন্ন জাহিলিয়্যাত থেকে আলোর পথে মানবতার প্রত্যাবর্তন—কুরআন নাজিল, মদিনার সনদ, ক্ষমাশীল মক্কা বিজয় ও বিদায় ভাষণ।',
    summaryEn: 'Revelation of the Quran, Charter of Madinah, peaceful opening of Makkah, and universal human rights charter.',
    keyEventsBn: [
      '৬১০ খ্রি.: হেরা গুহায় সূরা আলাকের প্রথম ওহি লাভ।',
      '৬২২ খ্রি. (১ হি.): মদিনায় হিজরত, মসজিদে নববী ও মদিনার সনদ।',
      '৬২৮ খ্রি. (৬ হি.): হুদায়বিয়ার সন্ধি।',
      '৬৩০ খ্রি. (৮ হি.): রক্তপাতহীন মক্কা বিজয় ও সাধারণ ক্ষমা।',
      '৬৩২ খ্রি. (১০ হি.): বিদায় হজ ও বিদায় ভাষণ।',
    ],
    keyEventsEn: [
      '610 CE: First revelation in Cave Hira.',
      '622 CE: Hijrah, Masjid an-Nabawi, and Charter of Madinah.',
      '630 CE: Merciful Conquest of Makkah.',
      '632 CE: Farewell Hajj & Sermon.',
    ],
    citations: ['সহিহ বুখারি ও মুসলিম', 'সীরাতে ইবনে হিশাম', 'আর-রাহীকুল মাখতূম'],
    routeLink: '/seerah',
    routeLabelBn: 'পূর্ণাঙ্গ সীরাত খুলুন',
    routeLabelEn: 'Open Full Seerah',
  },
  {
    id: 'khulafa-rashidun',
    order: 3,
    periodBn: '১১ — ৪০ হি. (৬৩২ — ৬৬১ খ্রি.)',
    periodEn: '11 – 40 AH (632 – 661 CE)',
    titleBn: 'খুলাফায়ে রাশেদিনের স্বর্ণযুগ',
    titleEn: 'The Rightly Guided Caliphate',
    summaryBn: 'নবুওয়াতের আদর্শে পরিচালিত ৩০ বছরের শাসনামল—আবু বকর, উমর, উসমান ও আলী (রা.)-এর ন্যায়বিচার, কুরআন সংকলন ও রাষ্ট্রব্যবস্থা।',
    summaryEn: 'Thirty years guided by consultation (Shura), justice, welfare institutions, and Quran preservation.',
    keyEventsBn: [
      'আবু বকর (রা.) [১১-১৩ হি.]: ঐক্য রক্ষা ও কুরআন সংকলনের সূচনা।',
      'উমর (রা.) [১৩-২৩ হি.]: হিজরি সন, বাইতুল মাল, ইয়ারমুক, কাদিসিয়া ও শান্তিপূর্ণ বায়তুল মুকাদ্দাস বিজয়।',
      'উসমান (রা.) [২৩-৩৫ হি.]: মুসহাফে উসমানী সমগ্র মুসলিম বিশ্বে প্রেরণ।',
      'আলী (রা.) [৩৫-৪০ হি.]: বিচারবিদ্যার গভীরতা ও ফিতনা মোকাবিলা।',
    ],
    keyEventsEn: [
      'Abu Bakr (11–13 AH): Unified ummah & initiated Quran compilation.',
      'Umar (13–23 AH): Hijri calendar, judiciary, treasury & Jerusalem.',
      'Uthman (23–35 AH): Standardized Mushaf distributed globally.',
      'Ali (35–40 AH): Deep jurisprudence amid painful internal trials.',
    ],
    citations: ['সহিহ বুখারি', 'তারিখে তাবারি', 'আল-বিদায়া ওয়ান-নিহায়া'],
    disputeNoteBn: 'জামাল ও সিফফিনের মতো সাহাবিদের মধ্যকার বেদনাদায়ক ঘটনাগুলোর ক্ষেত্রে আহলুস সুন্নাহর নীতি হলো: সকলের প্রতি সম্মান রেখে নীরব থাকা ও তাঁদের ইজতিহাদি ভুলের ব্যাপারে আল্লাহর কাছে ক্ষমা প্রার্থনা করা।',
  },
  {
    id: 'umayyad-era',
    order: 4,
    periodBn: '৪১ — ১৩২ হি. (৬৬১ — ৭৫০ খ্রি.)',
    periodEn: '41 – 132 AH (661 – 750 CE)',
    titleBn: 'উমাইয়া যুগ (দামেস্ক রাজধানী)',
    titleEn: 'Umayyad Era (Capital: Damascus)',
    summaryBn: 'ইসলামের ভৌগোলিক বিস্তার—আন্দালুসিয়া (স্পেন) থেকে সিন্ধু ও মধ্য এশিয়া পর্যন্ত; কুব্বাতুস সাখরা নির্মাণ, মুদ্রা সংস্কার ও উমর ইবনে আবদুল আজিজের ন্যায়শাসন।',
    summaryEn: 'Expansion across Spain to Central Asia and Sindh, Dome of the Rock architecture, and Umar II’s reform.',
    keyEventsBn: [
      '৬৮০ খ্রি. (৬১ হি.): কারবালার হৃদয়বিদারক ঘটনা ও ইমাম হুসাইন (রা.)-এর শাহাদাত।',
      '৬৯১ খ্রি.: আবদুল মালিকের সময়ে কুব্বাতুস সাখরা (ডোম অব দ্য রক) নির্মাণ ও আরবি সরকারি ভাষা প্রচলন।',
      '৭১১ খ্রি.: তারিক ইবনে জিয়াদের আন্দালুস (স্পেন) এবং মুহাম্মদ ইবনে কাসিমের সিন্ধু আগমন।',
      '৭১৭-৭২০ খ্রি.: উমর ইবনে আবদুল আজিজের প্রথম সরকারি হাদিস সংকলনের নির্দেশ।',
    ],
    keyEventsEn: [
      '680 CE: Tragedy of Karbala and martyrdom of Husayn (RA).',
      '691 CE: Construction of the Dome of the Rock and standardized coinage.',
      '711 CE: Islam reached Iberia (Al-Andalus) and Sindh.',
      '717–720 CE: Official Hadith compilation ordered by Umar II.',
    ],
    citations: ['তারিখে তাবারি', 'আল-বিদায়া ওয়ান-নিহায়া'],
  },
  {
    id: 'abbasid-era',
    order: 5,
    periodBn: '১৩২ — ৬৫৬ হি. (৭৫০ — ১২৫৮ খ্রি.)',
    periodEn: '132 – 656 AH (750 – 1258 CE)',
    titleBn: 'আব্বাসীয় যুগ ও ইসলামের জ্ঞান-বিজ্ঞানের স্বর্ণযুগ',
    titleEn: 'Abbasid Era & Golden Age of Knowledge',
    summaryBn: 'বাগদাদে “বাইতুল হিকমা”, সিহাহ সিত্তাহর সংকলন, চার মাজহাবের পূর্ণতা, চিকিৎসা-গণিত-জ্যোতির্বিদ্যায় বিশ্বসেরা আবিষ্কার এবং ১২৫৮ সালে মঙ্গোল আক্রমণ।',
    summaryEn: 'House of Wisdom in Baghdad, canonical Hadith books, four schools of law, and scientific breakthroughs.',
    keyEventsBn: [
      '৭৬২ খ্রি.: খলিফা আল-মানসুর কর্তৃক বাগদাদ নগরী প্রতিষ্ঠা।',
      '৯ম শতক: সিহাহ সিত্তাহ (বুখারি, মুসলিম, তিরমিজি, আবু দাউদ, নাসাঈ, ইবনে মাজাহ) সংকলন।',
      '৮৫৯ খ্রি.: ফাতিমা আল-ফিহরি কর্তৃক মরক্কোয় বিশ্বের প্রাচীনতম বিশ্ববিদ্যালয় আল-কারাউইন প্রতিষ্ঠা।',
      '১১৮৭ খ্রি.: সুলতান সালাহউদ্দিন আইয়ুবি কর্তৃক বায়তুল মুকাদ্দাস পুনরুদ্ধার।',
      '১২৫৮ খ্রি.: হালাকু খানের নেতৃত্বে মঙ্গোলদের বাগদাদ ধ্বংস (পরবর্তীতে আইন জালুতে মঙ্গোলদের পরাজয়)।',
    ],
    keyEventsEn: [
      '762 CE: Founding of Baghdad.',
      '9th century: Compilation of the Six Canonical Hadith books.',
      '859 CE: Fatima al-Fihri founded University of al-Qarawiyyin.',
      '1187 CE: Salahuddin peacefully restored Jerusalem.',
      '1258 CE: Sack of Baghdad by Mongol forces.',
    ],
    citations: ['আল-কামিল ফিত-তারিখ — ইবনুল আসির', 'আল-বিদায়া ওয়ান-নিহায়া'],
  },
];

export const SCIENCE_CONTRIBUTIONS: HistoryContribution[] = [
  { fieldBn: 'গণিত ও অ্যালগরিদম', fieldEn: 'Mathematics & Algorithms', scholarBn: 'মুহাম্মদ ইবনে মূসা আল-খোয়ারিজমি', scholarEn: 'Al-Khwarizmi', eraBn: '৭৮০ — ৮৫০ খ্রি.', summaryBn: 'বীজগণিত (Al-Jabr) ও অ্যালগরিদম (Algorithm) শব্দের উৎস—আধুনিক কম্পিউটিংয়ের অন্যতম ভিত্তি।', summaryEn: 'Founder of Algebra and namesake of “Algorithm”.' },
  { fieldBn: 'চিকিৎসা বিজ্ঞান', fieldEn: 'Medicine', scholarBn: 'ইবনে সিনা (আভিসেনা)', scholarEn: 'Ibn Sina', eraBn: '৯৮০ — ১০৩৭ খ্রি.', summaryBn: '“আল-কানুন ফিত-তিব্ব” — প্রায় ৬০০ বছর ইউরোপ ও মুসলিম বিশ্বের প্রধান মেডিকেল পাঠ্যবই।', summaryEn: 'Author of The Canon of Medicine, taught globally for six centuries.' },
  { fieldBn: 'আলোকবিজ্ঞান ও বৈজ্ঞানিক পদ্ধতি', fieldEn: 'Optics & Experimental Method', scholarBn: 'হাসান ইবনুল হাইসাম', scholarEn: 'Ibn al-Haytham', eraBn: '৯৬৫ — ১০৪০ খ্রি.', summaryBn: '“কিতাবুল মানাজির” — ক্যামেরা অবস্কিউরা ও আধুনিক পরীক্ষামূলক বৈজ্ঞানিক পদ্ধতির পথিকৃৎ।', summaryEn: 'Pioneer of modern optics and experimental science.' },
  { fieldBn: 'বিশ্বকোষীয় শিক্ষা প্রতিষ্ঠান', fieldEn: 'Higher Education', scholarBn: 'ফাতিমা আল-ফিহরি', scholarEn: 'Fatima al-Fihri', eraBn: '৯ম শতক (মরক্কো)', summaryBn: 'মরক্কোর ফেজ নগরে আল-কারাউইন বিশ্ববিদ্যালয় প্রতিষ্ঠা—ইউনেস্কো স্বীকৃত বিশ্বের প্রাচীনতম চলমান বিশ্ববিদ্যালয়।', summaryEn: 'Founded the oldest continuously operating university (Al-Qarawiyyin).' },
  { fieldBn: 'ইঞ্জিনিয়ারিং ও রোবটিক্স', fieldEn: 'Mechanical Engineering', scholarBn: 'ইসমাইল আল-জাযারি', scholarEn: 'Al-Jazari', eraBn: '১১৩৬ — ১২০৬ খ্রি.', summaryBn: 'স্বয়ংক্রিয় যন্ত্র, ক্র্যাঙ্কশ্যাফট ও জলঘড়ির উদ্ভাবন—আধুনিক মেকানিক্যাল ইঞ্জিনিয়ারিংয়ের পূর্বপুরুষ।', summaryEn: 'Inventor of foundational mechanical automation devices and clocks.' },
  { fieldBn: 'ভূগোল ও ইতিহাস', fieldEn: 'Geography & Sociology', scholarBn: 'আল-বিরুনি ও ইবনে খালদুন', scholarEn: 'Al-Biruni & Ibn Khaldun', eraBn: '১১শ — ১৪শ শতক', summaryBn: 'পৃথিবীর পরিধি নির্ণয় ও “মুকাদ্দিমা” গ্রন্থে সমাজবিজ্ঞান ও ইতিহাসের দর্শনের সূচনা।', summaryEn: 'Measured Earth’s radius accurately and birthed modern historiography/sociology.' },
];

export const SACRED_CITIES: SacredCity[] = [
  {
    id: 'makkah', nameBn: 'মক্কা মুকাররমা', nameEn: 'Makkah al-Mukarramah', arabicName: 'مكة المكرمة',
    significanceBn: 'পৃথিবীর সর্বপ্রাচীন ইবাদতগাহ পবিত্র কাবা, জমজম কূপ এবং রাসুলুল্লাহ (সা.)-এর জন্মভূমি ও ইসলামের কিবলা।',
    significanceEn: 'Home to the Ka’bah, Zamzam, birthplace of Prophet Muhammad ﷺ, and Qibla of all Muslims.',
    highlightsBn: ['এক রাকাত নামাজের সওয়াব এক লক্ষ গুণ।', 'ইবরাহিম ও ইসমাইল (আ.) কর্তৃক কাবার ভিত্তি স্থাপন।', 'হজ ও উমরাহর প্রধান কেন্দ্র।'],
    sourceRef: 'আল-কুরআন ৩:৯৬; ইবনে মাজাহ ১৪০৬',
  },
  {
    id: 'madinah', nameBn: 'মদিনা মুনাওয়ারা', nameEn: 'Madinah al-Munawwarah', arabicName: 'المدينة المنورة',
    significanceBn: 'হিজরতের আশ্রয়স্থল, মসজিদে নববী, রওজা মুবারক ও ইসলামের প্রথম শান্তিময় কল্যাণরাষ্ট্রের রাজধানী।',
    significanceEn: 'City of Hijrah, Masjid an-Nabawi, and first pluralistic Islamic society.',
    highlightsBn: ['মসজিদে নববীতে এক রাকাত নামাজ অন্য মসজিদের তুলনায় ১,০০০ গুণ উত্তম।', 'মসজিদে কুবা—ইসলামের প্রথম মসজিদ।', 'জান্নাতুল বাকি ও রিয়াদুল জান্নাত।'],
    sourceRef: 'সহিহ বুখারি ১১৯০, ১১৯৫',
  },
  {
    id: 'jerusalem', nameBn: 'বায়তুল মুকাদ্দাস (মসজিদুল আকসা)', nameEn: 'Al-Aqsa / Bayt al-Maqdis', arabicName: 'المسجد الأقصى',
    significanceBn: 'মুসলিমদের প্রথম কিবলা, মিরাজের রাতে সকল নবীর ইমামতির স্থান এবং ইসলামের তৃতীয় পবিত্রতম মসজিদ।',
    significanceEn: 'First Qibla, site of Isra & Mi’raj congregational prayer, and third holiest sanctuary.',
    highlightsBn: ['মসজিদুল আকসায় নামাজের বিশেষ ফজিলত (২৫০ বা ৫০০ গুণ)।', 'অসংখ্য নবীর স্মৃতিবিজড়িত পবিত্র ভূমি।', 'উমর (রা.) ও সালাহউদ্দিন আইয়ুবির ক্ষমাশীল বিজয়ের ইতিহাস।'],
    sourceRef: 'আল-কুরআন ১৭:১; সহিহ বুখারি ১১৮৯',
  },
  {
    id: 'baghdad-cordoba', nameBn: 'দামেস্ক, বাগদাদ, কায়রো ও কর্ডোবা', nameEn: 'Damascus, Baghdad, Cairo & Cordoba', arabicName: 'مدن الحضارة الإسلامية',
    significanceBn: 'মুসলিম সভ্যতার শিক্ষা, লাইব্রেরি, স্থাপত্য ও আন্তর্জাতিক সহাবস্থানের ঐতিহাসিক রাজধানীসমূহ।',
    significanceEn: 'Historic beacons of science, libraries, architecture, and pluralistic culture.',
    highlightsBn: ['দামেস্ক: উমাইয়া মসজিদ ও সাহাবিদের স্মৃতি।', 'বাগদাদ: বাইতুল হিকমা ও ইমাম আবু হানিফার সমাধি।', 'কায়রো: আল-আজহার বিশ্ববিদ্যালয়।', 'কর্ডোবা: ইউরোপের জ্ঞান-আলো ও বিশাল গ্রন্থাগার।'],
    sourceRef: 'তারিখে বাগদাদ; আল-বিদায়া ওয়ান-নিহায়া',
  },
];

export const HISTORY_ERAS: HistoryEraItem[] = (() => {
  const { HISTORY_ERA_SECTIONS, EXTRA_HISTORY_ERAS } = historyDeep;
  const base = BASE_HISTORY_ERAS.map((era) => {
    const extra = HISTORY_ERA_SECTIONS[era.id];
    return extra ? { ...era, sectionsBn: extra.bn, sectionsEn: extra.en } : era;
  });
  return [...base, ...EXTRA_HISTORY_ERAS, ...THEMATIC_HISTORY_ERAS].sort((a, b) => a.order - b.order);
})();
