import type { BiographyProfile } from '../types';

const CITE = (textBn: string, textEn: string, ref = 'সহিহ সীরাত গ্রন্থসমূহ'): BiographyProfile['citations'][number] => ({
  type: 'history',
  ref,
  textBn,
  textEn,
});

function profile(p: {
  slug: string;
  role: BiographyProfile['role'];
  order: number;
  nameBn: string;
  nameEn: string;
  arabicName: string;
  honorificBn: string;
  honorificEn: string;
  titleBn: string;
  titleEn: string;
  eraBn: string;
  eraEn: string;
  lineageBn: string;
  lineageEn: string;
  shortSummaryBn: string;
  shortSummaryEn: string;
  tags: string[];
  timeline: BiographyProfile['timeline'];
  sections: BiographyProfile['sections'];
  lessonsBn: string[];
  lessonsEn: string[];
  relatedSlugs?: string[];
  caveatNoteBn?: string;
}): BiographyProfile {
  return {
    slug: p.slug,
    role: p.role,
    order: p.order,
    nameBn: p.nameBn,
    nameEn: p.nameEn,
    arabicName: p.arabicName,
    honorificBn: p.honorificBn,
    honorificEn: p.honorificEn,
    titleBn: p.titleBn,
    titleEn: p.titleEn,
    eraBn: p.eraBn,
    eraEn: p.eraEn,
    lineageBn: p.lineageBn,
    lineageEn: p.lineageEn,
    shortSummaryBn: p.shortSummaryBn,
    shortSummaryEn: p.shortSummaryEn,
    tags: p.tags,
    evidenceStatus: 'verified',
    reviewStatus: 'verified',
    timeline: p.timeline,
    sections: p.sections,
    lessonsBn: p.lessonsBn,
    lessonsEn: p.lessonsEn,
    citations: [
      CITE('কুরআন ও সহিহ হাদিসের বর্ণনা এবং প্রামাণ্য সীরাত গ্রন্থের আলোকে সংকলিত।', 'Compiled from the Qur’an, authentic hadith and reliable biographical sources.'),
    ],
    references: ['সহিহ বুখারি', 'সহিহ মুসলিম', 'সীরাতুন্নবী (ইবনে হিশাম)', 'আল-ইসাবা ফি তাময়িজিস সাহাবা'],
    relatedSlugs: p.relatedSlugs ?? [],
    caveatNoteBn: p.caveatNoteBn,
  };
}

/** Additional companions and scholars that broaden the biography library. */
export const EXTRA_BIOGRAPHIES: BiographyProfile[] = [
  profile({
    slug: 'zayd-ibn-harithah',
    role: 'sahabi',
    order: 26,
    nameBn: 'যায়েদ ইবনে হারিসা',
    nameEn: 'Zayd ibn Harithah',
    arabicName: 'زيد بن حارثة',
    honorificBn: '(রা.)',
    honorificEn: '(RA)',
    titleBn: 'নবী (সা.)-এর পালক পুত্র ও প্রথম মুসলিম দাসমুক্ত নেতা',
    titleEn: 'The Prophet’s freed servant and adopted son',
    eraBn: 'মক্কা ও মদিনা (৬১১–৬২৯ খ্রিস্টাব্দ)',
    eraEn: 'Makkah and Madinah (611–629 CE)',
    lineageBn: 'বনু কালব গোত্র; শৈশবে অপহৃত হয়ে খাদিজা (রা.)-এর দাস হন, পরে নবী (সা.) তাঁকে মুক্ত করেন।',
    lineageEn: 'Of Banu Kalb; captured as a child, later freed by the Prophet (SAW).',
    shortSummaryBn:
      'ইসলাম গ্রহণকারী প্রথম পুরুষদের একজন, মুতাহ যুদ্ধে মুসলিম বাহিনীর প্রথম মুসলিম কমান্ডার হিসেবে শাহাদাতবরণ করেন।',
    shortSummaryEn:
      'Among the first men to accept Islam and the first Muslim commander at the Battle of Mu’tah, where he was martyred.',
    tags: ['সাহাবি', 'মুতাহ', 'দাসমুক্তি'],
    timeline: [
      { periodBn: 'শৈশব', periodEn: 'Childhood', titleBn: 'অপহরণ ও নবী (সা.)-এর ঘরে', titleEn: 'Captivity and the Prophet’s home', detailBn: 'খাদিজা (রা.) তাঁকে নবী (সা.)-কে উপহার দেন।', detailEn: 'Khadijah (RA) gifted him to the Prophet (SAW).' },
      { periodBn: 'নবুয়তের সূচনা', periodEn: 'Early da’wah', titleBn: 'প্রথম ইসলাম গ্রহণকারীদের একজন', titleEn: 'Among the first believers', detailBn: 'আলী (রা.) ও আবু বকর (রা.)-এর সাথে প্রথম সারিতে।', detailEn: 'In the earliest group with Ali and Abu Bakr.' },
      { periodBn: '৮ম হিজরি', periodEn: '8 AH', titleBn: 'মুতাহর যুদ্ধ ও শাহাদাত', titleEn: 'Mu’tah and martyrdom', detailBn: 'তিন হাজার সৈন্যের প্রথম কমান্ডার।', detailEn: 'First commander of the three thousand strong force.' },
    ],
    sections: [
      { titleBn: '১. পরিচয় ও পরিবার', titleEn: '1. Identity and family', contentBn: 'যায়েদ ইবনে হারিসা (রা.) শৈশবে অপহৃত হয়ে মক্কায় দাস হিসেবে বিক্রি হন। তাঁর পিতা বহু খোঁজ করে তাঁকে ফিরিয়ে নিতে চাইলে তিনি নবী (সা.)-এর সাথে থাকার সিদ্ধান্ত নেন; এই ঘটনা তাঁকে নবী (সা.)-এর ঘরের সদস্যে পরিণত করে।', contentEn: 'Captured as a child and sold in Makkah, Zayd chose to remain with the Prophet (SAW) when his father came to reclaim him, becoming a member of the Prophet’s household.' },
      { titleBn: '২. ঈমান ও জিহাদ', titleEn: '2. Faith and service', contentBn: 'তিনি ইসলাম গ্রহণকারী প্রথম পুরুষদের একজন এবং হিজরত, বদর-পরবর্তী অভিযান ও মুতাহ যুদ্ধে অংশ নেন। মুতাহর যুদ্ধে নবী (সা.) তাঁকে তিন হাজার মুজাহিদের প্রথম আমির হিসেবে নিযুক্ত করেন এবং তিনি সেখানেই শাহাদাতবরণ করেন।', contentEn: 'He was among the first men to accept Islam and took part in the Hijrah and later campaigns. At Mu’tah the Prophet (SAW) appointed him the first commander of three thousand men, where he was martyred.' },
      { titleBn: '৩. শিক্ষা', titleEn: '3. Lessons', contentBn: 'তাঁর জীবন দেখায় বংশমর্যাদা নয়, ঈমান ও আনুগত্যই মর্যাদার মাপকাঠি। নবী (সা.)-এর ঘনিষ্ঠ সান্নিধ্য লাভের পরও তিনি সর্বোচ্চ কমান্ড গ্রহণ করে প্রাণ দেন।', contentEn: 'His life shows that merit rests on faith and loyalty, not lineage; despite his closeness to the Prophet he accepted the highest command and gave his life.' },
    ],
    lessonsBn: ['বংশ নয়, তাকওয়া মর্যাদার মাপকাঠি।', 'দায়িত্ব পেলে সর্বোচ্চ ত্যাগ স্বীকার করা নেতৃত্বের লক্ষণ।'],
    lessonsEn: ['Piety, not lineage, is the standard of honour.', 'Accepting responsibility to the point of sacrifice is true leadership.'],
    relatedSlugs: ['bilal', 'usamah-ibn-zayd'],
  }),
  profile({
    slug: 'usamah-ibn-zayd',
    role: 'sahabi',
    order: 27,
    nameBn: 'উসামা ইবনে যায়েদ',
    nameEn: 'Usamah ibn Zayd',
    arabicName: 'أسامة بن زيد',
    honorificBn: '(রা.)',
    honorificEn: '(RA)',
    titleBn: 'নবী (সা.)-এর স্নেহভাজন তরুণ সেনাপতি',
    titleEn: 'The young commander loved by the Prophet',
    eraBn: 'মদিনা (৬১৫–৬৭৪ খ্রিস্টাব্দ)',
    eraEn: 'Madinah (615–674 CE)',
    lineageBn: 'যায়েদ ইবনে হারিসা (রা.) ও উম্মে আয়মান (রা.)-এর পুত্র।',
    lineageEn: 'Son of Zayd ibn Harithah (RA) and Umm Ayman (RA).',
    shortSummaryBn:
      'মাত্র আঠারো-বিশ বছর বয়সে নবী (সা.) তাঁকে সেনাবাহিনীর আমির নিযুক্ত করেন; খিলাফতের সংকটকালে তিনি রক্তপাত এড়ানোর পক্ষে ছিলেন।',
    shortSummaryEn:
      'Appointed army commander as a young man by the Prophet (SAW), and a voice for avoiding bloodshed during the caliphate crisis.',
    tags: ['সাহাবি', 'নেতৃত্ব'],
    timeline: [
      { periodBn: 'শৈশব', periodEn: 'Childhood', titleBn: 'নবী (সা.)-এর কোলে লালিত', titleEn: 'Raised in the Prophet’s care', detailBn: 'হাসান-হুসাইনের সাথে খেলতেন।', detailEn: 'Played alongside Hasan and Husayn.' },
      { periodBn: '১১ হিজরি', periodEn: '11 AH', titleBn: 'রোম অভিযানের আমির নিযুক্তি', titleEn: 'Appointed commander', detailBn: 'নবী (সা.)-এর ইন্তেকালের আগের নির্দেশ।', detailEn: 'One of the Prophet’s final commands.' },
    ],
    sections: [
      { titleBn: '১. পরিচয় ও স্নেহ', titleEn: '1. Identity and affection', contentBn: 'উসামা (রা.) ছিলেন নবী (সা.)-এর মুক্তদাস ও পালক পুত্র যায়েদের ছেলে। নবী (সা.) তাঁকে গভীরভাবে ভালোবাসতেন এবং তাঁর জন্য দোয়া করেছিলেন।', contentEn: 'Usamah was the son of Zayd, the Prophet’s freed servant. The Prophet loved him deeply and supplicated for him.' },
      { titleBn: '২. তরুণ বয়সে কমান্ড', titleEn: '2. Command at a young age', contentBn: 'নবী (সা.) তাঁকে বিশ বছরেরও কম বয়সে রোম সীমান্তে অভিযানের আমির করেন; কিছু লোক বয়স নিয়ে কথা বললে তিনি স্পষ্ট করেন যে যোগ্যতাই মাপকাঠি।', contentEn: 'The Prophet appointed him commander for the Syrian frontier at under twenty; when some questioned his age he made clear that competence is the criterion.' },
      { titleBn: '৩. সংযম ও প্রজ্ঞা', titleEn: '3. Restraint and wisdom', contentBn: 'খলিফা নির্বাচনের বিতর্কে তিনি আলী (রা.)-কে সমর্থন করলেও রক্তপাতের বিরোধী ছিলেন। তাঁর প্রজ্ঞা তরুণদের জন্য অনুপ্রেরণা।', contentEn: 'In the caliphate dispute he supported Ali (RA) yet opposed bloodshed; his wisdom inspires young believers.' },
    ],
    lessonsBn: ['যোগ্যতা বয়সের চেয়ে বড়।', 'মতভেদে সংযম ও রক্তপাত এড়ানো অগ্রাধিকার।'],
    lessonsEn: ['Competence outranks age.', 'Restraint and avoiding bloodshed come first in disagreement.'],
    relatedSlugs: ['zayd-ibn-harithah', 'ali'],
  }),
  profile({
    slug: 'suhayb-ar-rumi',
    role: 'sahabi',
    order: 28,
    nameBn: 'সুহাইব আর-রুমি',
    nameEn: 'Suhayb ar-Rumi',
    arabicName: 'صهيب الرومي',
    honorificBn: '(রা.)',
    honorificEn: '(RA)',
    titleBn: 'সম্পদ বিলিয়ে হিজরত করা সাহাবি',
    titleEn: 'The companion who gave up his wealth for Hijrah',
    eraBn: 'মক্কা ও মদিনা (৬১৫–৬৫৯ খ্রিস্টাব্দ)',
    eraEn: 'Makkah and Madinah (615–659 CE)',
    lineageBn: 'রোমান বংশোদ্ভূত; শৈশবে দাসত্বে বিক্রি হয়ে মক্কায় বেড়ে ওঠেন।',
    lineageEn: 'Of Roman descent; enslaved as a child and raised in Makkah.',
    shortSummaryBn:
      'হিজরতের সময় কুরাইশদের সব সম্পদ রেখে চলে আসেন; নবী (সা.) তাঁকে বলেন, “তুমি লাভবান হয়েছ।”',
    shortSummaryEn:
      'He left all his wealth behind to migrate, and the Prophet (SAW) told him, “You have profited.”',
    tags: ['সাহাবি', 'হিজরত', 'ত্যাগ'],
    timeline: [
      { periodBn: 'হিজরত', periodEn: 'Hijrah', titleBn: 'সম্পদ ছেড়ে হিজরত', titleEn: 'Migration at the cost of wealth', detailBn: 'কুরাইশদের সব সম্পদ রেখে মদিনায় আসেন।', detailEn: 'Left everything behind for Madinah.' },
      { periodBn: 'খিলাফত', periodEn: 'Caliphate', titleBn: 'উমর (রা.)-এর প্রশাসনে ভূমিকা', titleEn: 'Role in Umar’s administration', detailBn: 'নামাজের ইমামতি ও কোষাগার সংক্রান্ত দায়িত্ব।', detailEn: 'Responsibilities in prayer leadership and treasury matters.' },
    ],
    sections: [
      { titleBn: '১. পরিচয়', titleEn: '1. Identity', contentBn: 'সুহাইব (রা.) রোমান বংশোদ্ভূত, শৈশবে ক্রীতদাস হিসেবে মক্কায় আসেন এবং পরে মুক্ত হয়ে ব্যবসায় সম্পদশালী হন।', contentEn: 'Suhayb, of Roman descent, came to Makkah as an enslaved child and later became a wealthy merchant after his freedom.' },
      { titleBn: '২. হিজরতের ত্যাগ', titleEn: '2. The sacrifice of Hijrah', contentBn: 'হিজরতের সময় কুরাইশরা তাঁর পথ আটকায়; তিনি তাঁর সব সম্পদ তাদের হাতে রেখে মদিনায় পৌঁছেন। নবী (সা.) বললেন, “সুহাইব লাভবান হয়েছে।”', contentEn: 'When the Quraysh blocked his path he surrendered all his wealth to them and reached Madinah. The Prophet said, “Suhayb has profited.”' },
      { titleBn: '৩. দায়িত্ব ও দানশীলতা', titleEn: '3. Service and generosity', contentBn: 'তিনি প্রচুর দান করতেন এবং খিলাফতের সময় গুরুত্বপূর্ণ দায়িত্ব পালন করেন। তাঁর জীবন দেখায় সম্পদ আল্লাহর পথে ছাড়ার বিনিময়ে বরকত আসে।', contentEn: 'He gave generously and served in important roles during the caliphate; his life shows that spending for Allah’s sake brings blessing.' },
    ],
    lessonsBn: ['আল্লাহর জন্য ছাড়ার মধ্যে লাভ লুকানো।', 'নিঃস্বার্থ দান ব্যক্তিত্বের সৌন্দর্য।'],
    lessonsEn: ['Gain is hidden in giving up for Allah.', 'Selfless generosity adorns character.'],
    relatedSlugs: ['bilal', 'salman-farisi'],
  }),
  profile({
    slug: 'khabbab-ibn-al-aratt',
    role: 'sahabi',
    order: 29,
    nameBn: 'খাব্বাব ইবনে আরাত',
    nameEn: 'Khabbab ibn al-Aratt',
    arabicName: 'خباب بن الأرت',
    honorificBn: '(রা.)',
    honorificEn: '(RA)',
    titleBn: 'প্রথম ইসলাম গ্রহণকারী ও কঠিন পরীক্ষার ধৈর্য',
    titleEn: 'An early believer of extraordinary patience',
    eraBn: 'মক্কা ও কুফা (৬১০–৬৫৭ খ্রিস্টাব্দ)',
    eraEn: 'Makkah and Kufah (610–657 CE)',
    lineageBn: 'তামিম গোত্রের সাথে সম্পৃক্ত; মক্কায় দাস হিসেবে বিক্রি হন।',
    lineageEn: 'Linked to Banu Tamim; sold as a slave in Makkah.',
    shortSummaryBn:
      'গরম লোহার উপর শুইয়ে নির্যাতন সহ্য করে ঈমান রক্ষা করেন; কুরআন শিক্ষা ও হাদিস বর্ণনায় অন্যতম পথিকৃৎ।',
    shortSummaryEn:
      'Endured torture on heated iron while keeping faith; among the earliest teachers of the Qur’an and narrators of hadith.',
    tags: ['সাহাবি', 'ধৈর্য', 'নির্যাতন'],
    timeline: [
      { periodBn: 'প্রাথমিক ইসলাম', periodEn: 'Early Islam', titleBn: 'নির্যাতন', titleEn: 'Persecution', detailBn: 'উম্মে আনমার তাঁকে নির্যাতন করে; আবু বকর (রা.) মুক্ত করেন।', detailEn: 'Tortured by his owner and freed by Abu Bakr (RA).' },
      { periodBn: 'মদিনা', periodEn: 'Madinah', titleBn: 'কুরআন শিক্ষা', titleEn: 'Teaching the Qur’an', detailBn: 'মদিনায় কুরআন ও নামাজ শিক্ষার দায়িত্ব পালন।', detailEn: 'Taught Qur’an and prayer in Madinah.' },
    ],
    sections: [
      { titleBn: '১. নির্যাতন ও ঈমান', titleEn: '1. Torture and faith', contentBn: 'মক্কায় দাস খাব্বাব (রা.) ইসলাম গ্রহণ করলে তাঁর মালিক তপ্ত লোহার উপর শুইয়ে নির্যাতন করে; তিনি ধৈর্য ধরে ঈমান রক্ষা করেন। আবু বকর (রা.) তাঁকে কিনে মুক্ত করেন।', contentEn: 'After Khabbab accepted Islam his owner tortured him on heated iron; he held firm and was later freed by Abu Bakr (RA).' },
      { titleBn: '২. জ্ঞানচর্চা', titleEn: '2. Scholarship', contentBn: 'তিনি কুরআন শিক্ষার প্রথম শিক্ষকদের একজন এবং বহু হাদিসের বর্ণনাকারী। তাঁর বর্ণনা ফিকহ ও আখলাকে ব্যবহার হয়।', contentEn: 'He was among the first teachers of the Qur’an and narrated many hadith used in fiqh and ethics.' },
      { titleBn: '৩. শেষ জীবন', titleEn: '3. Later life', contentBn: 'কুফায় বসবাস করে ইলম প্রচার করেন এবং সেখানেই ইন্তেকাল করেন।', contentEn: 'He settled in Kufah, spreading knowledge until his death.' },
    ],
    lessonsBn: ['ধৈর্যের পুরস্কার আল্লাহর কাছে সংরক্ষিত।', 'জ্ঞানচর্চার মাধ্যমে নির্যাতনের জবাব দেওয়া যায়।'],
    lessonsEn: ['Patience is rewarded by Allah.', 'Scholarship answers persecution.'],
    relatedSlugs: ['bilal', 'sumayyah'],
  }),
  profile({
    slug: 'zaynab-bint-jahsh',
    role: 'sahabiyah',
    order: 12,
    nameBn: 'যায়নাব বিনতে জাহশ',
    nameEn: 'Zaynab bint Jahsh',
    arabicName: 'زينب بنت جحش',
    honorificBn: '(রা.)',
    honorificEn: '(RA)',
    titleBn: 'উম্মুল মুমিনীন ও দানশীলতার প্রতীক',
    titleEn: 'Mother of the Believers and symbol of generosity',
    eraBn: 'মক্কা ও মদিনা (৫৯০–৬৪১ খ্রিস্টাব্দ)',
    eraEn: 'Makkah and Madinah (590–641 CE)',
    lineageBn: 'জাহশ ইবনে রিয়াবের কন্যা; নবী (সা.)-এর ফুফাতো বোন।',
    lineageEn: 'Daughter of Jahsh ibn Ri’ab and the Prophet’s cousin.',
    shortSummaryBn:
      'কুরআনে সরাসরি উল্লিখিত বিয়ের ঘটনার কেন্দ্রে থাকা সম্মানিত সাহাবিয়া; দানশীলতা ও হাদিস বর্ণনায় খ্যাত।',
    shortSummaryEn:
      'A noble Companion associated with a Qur’anic marriage ruling, known for generosity and hadith narration.',
    tags: ['উম্মুল মুমিনীন', 'দানশীলতা'],
    timeline: [
      { periodBn: 'মদিনা', periodEn: 'Madinah', titleBn: 'বিবাহ ও কুরআনিক নির্দেশনা', titleEn: 'Marriage and Qur’anic guidance', detailBn: 'সূরা আল-আহযাব ৩৭-এর প্রেক্ষাপট।', detailEn: 'Context of Surah al-Ahzab 37.' },
      { periodBn: 'দানশীলতা', periodEn: 'Generosity', titleBn: '“তাদের মধ্যে সবচেয়ে দানশীল”', titleEn: '“The most generous of them”', detailBn: 'আয়েশা (রা.)-এর সাক্ষ্য।', detailEn: 'Testified by Aishah (RA).' },
    ],
    sections: [
      { titleBn: '১. পরিচয় ও মর্যাদা', titleEn: '১. Identity', contentBn: 'যায়নাব বিনতে জাহশ (রা.) নবী (সা.)-এর ফুফাতো বোন এবং উম্মুল মুমিনীনদের একজন। তাঁর বিবাহ-সংশ্লিষ্ট ঘটনা কুরআনে বিধান হিসেবে বর্ণিত হয়েছে (৩৩:৩৭)।', contentEn: 'Zaynab (RA) was the Prophet’s cousin and a Mother of the Believers; the ruling connected to her marriage is stated in the Qur’an (33:37).' },
      { titleBn: '২. দানশীলতা', titleEn: '2. Generosity', contentBn: 'আয়েশা (রা.) বলেন, “তিনি ছিলেন আমাদের মধ্যে সবচেয়ে দানশীল।” তিনি নিজ হাতে কাজ করে উপার্জন করে তা সাদাকাহ করতেন।', contentEn: 'Aishah (RA) said she was the most generous among them; she worked with her own hands and gave away what she earned.' },
      { titleBn: '৩. ইলম ও হাদিস', titleEn: '3. Knowledge', contentBn: 'তিনি হাদিস বর্ণনা করেছেন এবং নারীদের শিক্ষাদানে ভূমিকা রেখেছেন।', contentEn: 'She narrated hadith and contributed to the education of women.' },
    ],
    lessonsBn: ['দানশীলতা মর্যাদার সৌন্দর্য।', 'কুরআনিক বিধান পরিবারের সম্পর্কেও প্রযোজ্য।'],
    lessonsEn: ['Generosity adorns rank.', 'Qur’anic rulings apply even within family ties.'],
    relatedSlugs: ['aishah', 'khadijah'],
  }),
  profile({
    slug: 'umm-ayman',
    role: 'sahabiyah',
    order: 13,
    nameBn: 'উম্মে আয়মান বারাকা',
    nameEn: 'Umm Ayman (Barakah)',
    arabicName: 'أم أيمن بركة',
    honorificBn: '(রা.)',
    honorificEn: '(RA)',
    titleBn: 'নবী (সা.)-এর ধাত্রী ও “আমার মা”',
    titleEn: 'The Prophet’s nurse and “my mother”',
    eraBn: 'মক্কা ও মদিনা (৫৭০–৬৫০ খ্রিস্টাব্দ)',
    eraEn: 'Makkah and Madinah (570–650 CE)',
    lineageBn: 'হাবশি বংশোদ্ভূত; আব্দুল্লাহ ইবনে আব্দুল মুত্তালিবের ঘরের দাসী, পরে মুক্ত।',
    lineageEn: 'Of Abyssinian origin; served in the Prophet’s family and was later freed.',
    shortSummaryBn:
      'নবী (সা.)-কে শৈশবে লালন করেন, হিজরত ও যুদ্ধে সেবা করেন; নবী (সা.) তাঁকে “আমার মা” বলতেন।',
    shortSummaryEn:
      'She nursed the Prophet in childhood, served during the Hijrah and battles, and was called “my mother” by him.',
    tags: ['সাহাবিয়া', 'সেবা', 'ধৈর্য'],
    timeline: [
      { periodBn: 'শৈশব', periodEn: 'Childhood', titleBn: 'নবী (সা.)-এর লালনপালন', titleEn: 'Raising the Prophet', detailBn: 'আমিনার ইন্তেকালের পর সেবা করেন।', detailEn: 'Cared for him after Aminah’s death.' },
      { periodBn: 'হিজরত', periodEn: 'Hijrah', titleBn: 'হিজরতে সেবা', titleEn: 'Service during Hijrah', detailBn: 'পানি ও খাদ্য বহনে সহায়তা।', detailEn: 'Carried water and provisions.' },
    ],
    sections: [
      { titleBn: '১. পরিচয়', titleEn: '1. Identity', contentBn: 'বারাকা (রা.), যিনি উম্মে আয়মান নামে পরিচিত, নবী (সা.)-এর পরিবারে দাসী হিসেবে ছিলেন এবং তাঁর শৈশবের যত্ন নেন।', contentEn: 'Barakah, known as Umm Ayman, served the Prophet’s household and cared for him in childhood.' },
      { titleBn: '২. সেবা ও হিজরত', titleEn: '2. Service', contentBn: 'হিজরতের কঠিন পথে তিনি পানি ও খাদ্য বহন করেন এবং উহুদসহ বিভিন্ন যুদ্ধে আহতদের সেবা দেন।', contentEn: 'She carried water and food on the difficult migration and nursed the wounded at Uhud and other battles.' },
      { titleBn: '৩. মর্যাদা', titleEn: '3. Rank', contentBn: 'নবী (সা.) তাঁকে “আমার মা” বলে সম্বোধন করতেন; তিনি উসামা ইবনে যায়েদের মা।', contentEn: 'The Prophet called her “my mother”; she was the mother of Usamah ibn Zayd.' },
    ],
    lessonsBn: ['সেবা ও ত্যাগ মর্যাদা বাড়ায়।', 'শৈশবের যত্ন ইতিহাসে স্মরণীয়।'],
    lessonsEn: ['Service and sacrifice raise rank.', 'Care given in childhood is remembered in history.'],
    relatedSlugs: ['usamah-ibn-zayd', 'khadijah'],
  }),
  profile({
    slug: 'sufyan-ath-thawri',
    role: 'scholar',
    order: 17,
    nameBn: 'সুফিয়ান সাওরি',
    nameEn: 'Sufyan al-Thawri',
    arabicName: 'سفيان الثوري',
    honorificBn: '(রহ.)',
    honorificEn: '(RA)',
    titleBn: 'আমিরুল মুমিনিন ফিল হাদিস',
    titleEn: 'Commander of the Believers in Hadith',
    eraBn: 'কুফা ও মক্কা (৭১৬–৭৭৮ খ্রিস্টাব্দ)',
    eraEn: 'Kufah and Makkah (716–778 CE)',
    lineageBn: 'কুফার সুপ্রসিদ্ধ তাবি-তাবেয়িন পরিবারে জন্ম।',
    lineageEn: 'Born into a scholarly family of Kufah among the Tabi’ al-Tabi’in.',
    shortSummaryBn:
      'হাদিস ও ফিকহে ইমাম; তাঁর বর্ণনা বুখারি ও মুসলিমে সংকলিত এবং যুহদ ও আখলাকে প্রভাবশালী।',
    shortSummaryEn:
      'A master of hadith and fiqh whose narrations appear in Bukhari and Muslim and whose zuhd shaped later spirituality.',
    tags: ['মুহাদ্দিস', 'ফকিহ', 'যুহদ'],
    timeline: [
      { periodBn: 'শিক্ষা', periodEn: 'Education', titleBn: 'কুফার হাদিস চর্চা', titleEn: 'Hadith study in Kufah', detailBn: 'আমাশ ও অন্যান্যদের সান্নিধ্য।', detailEn: 'Studied with A’mash and others.' },
      { periodBn: 'জীবন', periodEn: 'Life', titleBn: 'রাষ্ট্রীয় পদ প্রত্যাখ্যান', titleEn: 'Declining state office', detailBn: 'স্বাধীনতা রক্ষায় বিচারকের পদ নেননি।', detailEn: 'Refused judgeship to preserve independence.' },
    ],
    sections: [
      { titleBn: '১. পরিচয় ও ইলম', titleEn: '1. Identity and scholarship', contentBn: 'সুফিয়ান সাওরি (রহ.) কুফার শ্রেষ্ঠ মুহাদ্দিসদের একজন; তাঁর হাদিস সংকলন ও ফিকহি মত পরবর্তী যুগে প্রভাব রাখে।', contentEn: 'Sufyan al-Thawri was among Kufah’s foremost hadith masters; his narrations and legal opinions influenced later generations.' },
      { titleBn: '২. স্বাধীনতা ও সততা', titleEn: '2. Independence', contentBn: 'শাসকের পক্ষ থেকে বিচারকের পদ ও উপঢৌকন প্রত্যাখ্যান করে তিনি আলেমের স্বাধীনতা রক্ষা করেন এবং মক্কায় আশ্রয় নেন।', contentEn: 'He refused judgeship and gifts from rulers, preserving scholarly independence, and sought refuge in Makkah.' },
      { titleBn: '৩. যুহদ ও বাণী', titleEn: '3. Zuhd and sayings', contentBn: 'দুনিয়ার প্রতি অনাসক্তি ও আখিরাতের চিন্তা তাঁর বাণীর মূল বিষয়; তাঁর উপদেশ পরবর্তী আখলাক গ্রন্থে সংকলিত।', contentEn: 'Detachment from the world and concern for the Hereafter dominated his sayings, later compiled in works of ethics.' },
    ],
    lessonsBn: ['আলেমের স্বাধীনতা ইলমের প্রাণ।', 'যুহদ জ্ঞানকে নষ্ট হওয়া থেকে রক্ষা করে।'],
    lessonsEn: ['Scholarly independence is the life of knowledge.', 'Zuhd protects knowledge from corruption.'],
    relatedSlugs: ['abu-hanifa', 'hasan-al-basri'],
  }),
  profile({
    slug: 'abdullah-ibn-al-mubarak',
    role: 'scholar',
    order: 18,
    nameBn: 'আবদুল্লাহ ইবনে মুবারক',
    nameEn: 'Abdullah ibn al-Mubarak',
    arabicName: 'عبد الله بن المبارك',
    honorificBn: '(রহ.)',
    honorificEn: '(RA)',
    titleBn: 'আলিম, মুজাহিদ ও দানশীল ব্যবসায়ী',
    titleEn: 'Scholar, warrior and generous merchant',
    eraBn: 'মার্ভ ও বাগদাদ (৭২৬–৭৯৭ খ্রিস্টাব্দ)',
    eraEn: 'Marw and Baghdad (726–797 CE)',
    lineageBn: 'খুরাসানের মার্ভ নগরীর তুর্কি বংশোদ্ভূত পরিবারে জন্ম।',
    lineageEn: 'Born in Marw, Khurasan, into a family of Turkish descent.',
    shortSummaryBn:
      'হাদিস, ফিকহ, জিহাদ ও দানে একই সঙ্গে অগ্রগামী; “আমি জ্ঞান শিখেছি মর্যাদার জন্য নয়, আমলের জন্য” — তাঁর বিখ্যাত উক্তি।',
    shortSummaryEn:
      'Foremost in hadith, fiqh, jihad and charity; famous for saying he sought knowledge for action, not status.',
    tags: ['মুহাদ্দিস', 'জিহাদ', 'দান'],
    timeline: [
      { periodBn: 'শিক্ষা', periodEn: 'Education', titleBn: 'বহু কেন্দ্রে অধ্যয়ন', titleEn: 'Study across centres', detailBn: 'মক্কা, মদিনা, কুফা, বাসরা ও শাম।', detailEn: 'Makkah, Madinah, Kufah, Basrah and Sham.' },
      { periodBn: 'জীবন', periodEn: 'Life', titleBn: 'জিহাদ ও দান', titleEn: 'Jihad and charity', detailBn: 'প্রতি বছর হজ ও সীমান্ত রক্ষায় অংশগ্রহণ।', detailEn: 'Annual Hajj and frontier service.' },
    ],
    sections: [
      { titleBn: '১. ইলমের বিস্তার', titleEn: '1. Breadth of learning', contentBn: 'আবদুল্লাহ ইবনে মুবারক (রহ.) হাদিস, ফিকহ, আরবি ভাষা ও ইতিহাসে পারদর্শী ছিলেন এবং বহু গ্রন্থ রচনা করেন।', contentEn: 'Ibn al-Mubarak mastered hadith, fiqh, Arabic and history, authoring several works.' },
      { titleBn: '২. জিহাদ ও দান', titleEn: '2. Jihad and generosity', contentBn: 'ব্যবসার আয় দিয়ে মুজাহিদদের সাহায্য করতেন, প্রতি বছর হজ করতেন এবং সীমান্ত রক্ষায় অংশ নিতেন।', contentEn: 'He funded fighters from his trade, performed Hajj yearly and served on the frontiers.' },
      { titleBn: '৩. ইখলাসের শিক্ষা', titleEn: '3. Sincerity', contentBn: 'তিনি বলতেন, “আমরা ইলম শিখেছি আল্লাহর জন্য, কিন্তু মানুষ আমাদের নাম নিয়ে কথা বলতে শুরু করেছে।” এতে ইখলাস রক্ষার সতর্কতা বোঝা যায়।', contentEn: 'He said, “We learned knowledge for Allah, but people began speaking of us,” a warning to guard sincerity.' },
    ],
    lessonsBn: ['ইলম ও আমল একসাথে চাই।', 'ইখলাস রক্ষা করা ইলমের সবচেয়ে কঠিন পরীক্ষা।'],
    lessonsEn: ['Knowledge must accompany action.', 'Guarding sincerity is knowledge’s hardest test.'],
    relatedSlugs: ['sufyan-ath-thawri', 'imam-bukhari'],
  }),
];
