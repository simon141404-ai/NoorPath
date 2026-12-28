export interface FeaturedPrayerText {
  id: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  arabic: string;
  pronunciationBn: string;
  meaningBn: string;
  meaningEn: string;
  reference: string;
  noteBn: string;
}

export interface VerifiedQuranAmal {
  id: string;
  surahNumber: number;
  titleBn: string;
  whenBn: string;
  benefitBn: string;
  reference: string;
}

export interface DailySunnahItem {
  id: string;
  timeGroupBn: string;
  titleBn: string;
  detailBn: string;
  reference: string;
}

export const SAYYIDUL_ISTIGHFAR: FeaturedPrayerText = {
  id: 'sayyidul-istighfar',
  titleBn: 'সাইয়েদুল ইস্তিগফার (শ্রেষ্ঠ ক্ষমা প্রার্থনার দোয়া)',
  titleEn: 'Sayyid al-Istighfar (Master Supplication for Forgiveness)',
  subtitleBn: 'সকাল ও সন্ধ্যায় আন্তরিক বিশ্বাসের সাথে পাঠ করা বিশেষ সুন্নাহ',
  arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
  pronunciationBn: 'আল্লাহুম্মা আনতা রাব্বী লা ইলাহা ইল্লা আনতা, খালাকতানী ওয়া আনা আবদুকা, ওয়া আনা আলা আহদিকা ওয়া ওয়া’দিকা মাস্তাতা’তু। আঊযু বিকা মিন শাররি মা সানা’তু, আবূউ লাকা বিনি’মাতিকা আলাইয়্যা, ওয়া আবূউ বিযাম্বী, ফাগফির লী, ফাইন্নাহু লা ইয়াগফিরুয যুনূবা ইল্লা আনতা।',
  meaningBn: 'হে আল্লাহ! আপনি আমার প্রতিপালক, আপনি ছাড়া কোনো সত্য উপাস্য নেই। আপনি আমাকে সৃষ্টি করেছেন এবং আমি আপনার বান্দা। আমি আমার সাধ্যমতো আপনার অঙ্গীকার ও প্রতিশ্রুতির ওপর অটল রয়েছি। আমি যা করেছি তার অনিষ্ট থেকে আপনার আশ্রয় চাই। আপনার প্রদত্ত নেয়ামত আমি স্বীকার করছি এবং আমার গুনাহও স্বীকার করছি। অতএব আমাকে ক্ষমা করুন; নিশ্চয়ই আপনি ছাড়া আর কেউ গুনাহ ক্ষমা করতে পারে না।',
  meaningEn: 'O Allah, You are my Lord; there is no deity worthy of worship except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
  reference: 'সহিহ বুখারি ৬৩০৬',
  noteBn: 'যে ব্যক্তি দৃঢ় বিশ্বাসের সাথে দিনে এটি পড়ে সন্ধ্যার আগে মারা যায় অথবা রাতে পড়ে সকালের আগে মারা যায়, সে জান্নাতবাসীদের অন্তর্ভুক্ত হবে (সহিহ বুখারি)।',
};

export const DUROOD_COLLECTION: FeaturedPrayerText[] = [
  {
    id: 'durood-ibrahim',
    titleBn: 'দরুদে ইবরাহিম (সর্বোত্তম দরুদ)',
    titleEn: 'Durood Ibrahim',
    subtitleBn: 'নামাজের শেষ বৈঠকে এবং যেকোনো সময় পাঠের উত্তম দরুদ',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    pronunciationBn: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিউ ওয়া আলা আলি মুহাম্মাদ, কামা সাল্লাইতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীম, ইন্নাকা হামীদুম মাজীদ। আল্লাহুম্মা বারিক আলা মুহাম্মাদিউ ওয়া আলা আলি মুহাম্মাদ, কামা বারাকতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীম, ইন্নাকা হামীদুম মাজীদ।',
    meaningBn: 'হে আল্লাহ! মুহাম্মদ (সা.) এবং তাঁর পরিবারের ওপর রহমত বর্ষণ করুন, যেমন আপনি ইবরাহিম (আ.) ও তাঁর পরিবারের ওপর রহমত বর্ষণ করেছিলেন। নিশ্চয়ই আপনি প্রশংসিত, মহিমান্বিত। হে আল্লাহ! মুহাম্মদ (সা.) ও তাঁর পরিবারের ওপর বরকত নাযিল করুন, যেমন আপনি ইবরাহিম (আ.) ও তাঁর পরিবারের ওপর বরকত নাযিল করেছিলেন। নিশ্চয়ই আপনি প্রশংসিত, মহিমান্বিত।',
    meaningEn: 'O Allah, send prayers upon Muhammad and the family of Muhammad as You sent prayers upon Ibrahim and the family of Ibrahim; indeed, You are Praiseworthy and Glorious. O Allah, bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim; indeed, You are Praiseworthy and Glorious.',
    reference: 'সহিহ বুখারি ৩৩৭০, সহিহ মুসলিম ৪০৬',
    noteBn: 'সর্বোত্তম ও সর্বাধিক বিশুদ্ধ দরুদ শরিফ।',
  },
  {
    id: 'durood-short',
    titleBn: 'সংক্ষিপ্ত দরুদ শরিফ',
    titleEn: 'Short Durood',
    subtitleBn: 'দৈনন্দিন জিকিরে ও নবীজির (সা.) নাম শুনলে পাঠ',
    arabic: 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ',
    pronunciationBn: 'সাল্লাল্লাহু আলাইহি ওয়া সাল্লাম।',
    meaningBn: 'আল্লাহর রহমত ও শান্তি তাঁর ওপর বর্ষিত হোক।',
    meaningEn: 'May Allah send peace and blessings upon him.',
    reference: 'সহিহ মুসলিম ৪০৮ (যে একবার দরুদ পাঠ করে আল্লাহ তার ওপর দশবার রহমত বর্ষণ করেন)',
    noteBn: 'শুক্রবারে বেশি বেশি দরুদ পড়া বিশেষভাবে উৎসাহিত (সুনান আবু দাউদ ১০৪৭)।',
  },
  {
    id: 'durood-allahumma-salli',
    titleBn: 'দরুদে রাসূল (সহজ দরুদ)',
    titleEn: 'Concise Salawat',
    subtitleBn: 'চলাফেরা ও তাসবিহ হিসেবে পাঠের জন্য সহজ',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    pronunciationBn: 'আল্লাহুম্মা সাল্লি ওয়া সাল্লিম আলা নাবিয়্যিনা মুহাম্মাদ।',
    meaningBn: 'হে আল্লাহ! আমাদের নবী মুহাম্মদ (সা.)-এর ওপর রহমত ও শান্তি বর্ষণ করুন।',
    meaningEn: 'O Allah, send peace and blessings upon our Prophet Muhammad.',
    reference: 'সাধারণ বিশুদ্ধ দরুদ বাক্য',
    noteBn: 'সকাল-সন্ধ্যায় ১০ বার পাঠের বর্ণনা রয়েছে।',
  },
];

export const VERIFIED_QURAN_AMAL: VerifiedQuranAmal[] = [
  {
    id: 'amal-kursi',
    surahNumber: 2,
    titleBn: 'আয়াতুল কুরসি (সূরা বাকারা ২:২৫৫)',
    whenBn: 'প্রতি ফরজ নামাজের পর ও ঘুমানোর আগে',
    benefitBn: 'ঘুমের আগে পড়লে সকাল পর্যন্ত আল্লাহর নিরাপত্তা থাকে এবং প্রতি ফরজ নামাজের পর পাঠের উচ্চ মর্যাদা রয়েছে।',
    reference: 'সহিহ বুখারি ২৩১১, নাসায়ি আল-কুবরা ৯৯২৮',
  },
  {
    id: 'amal-baqarah-last',
    surahNumber: 2,
    titleBn: 'সূরা বাকারার শেষ দুই আয়াত (২:২৮৫–২৮৬)',
    whenBn: 'প্রতিদিন রাতে ঘুমানোর আগে',
    benefitBn: 'নবীজি (সা.) বলেছেন: রাতে যে এ দুটি আয়াত পড়ে, তা তার জন্য যথেষ্ট হয়ে যায়।',
    reference: 'সহিহ বুখারি ৫০০৯, সহিহ মুসলিম ৮০৮',
  },
  {
    id: 'amal-mulk',
    surahNumber: 67,
    titleBn: 'সূরা আল-মুলক (৬৭)',
    whenBn: 'প্রতি রাতে ঘুমানোর আগে',
    benefitBn: 'এ সূরা পাঠকারীর জন্য সুপারিশ করবে যতক্ষণ না তাকে ক্ষমা করা হয়।',
    reference: 'জামে তিরমিজি ২৮৯১ (হাসান), আবু দাউদ ১৪০০',
  },
  {
    id: 'amal-kahf',
    surahNumber: 18,
    titleBn: 'সূরা আল-কাহফ (১৮)',
    whenBn: 'শুক্রবারে (বৃহস্পতিবার সূর্যাস্তের পর থেকে শুক্রবার সূর্যাস্ত পর্যন্ত)',
    benefitBn: 'শুক্রবারে পাঠ করলে এক জুমা থেকে পরবর্তী জুমা পর্যন্ত নূর (আলোকিত হেদায়েত) থাকে।',
    reference: 'সুনান আল-কুবরা লিল-বাইহাকি, হাকিম (সহিহ)',
  },
  {
    id: 'amal-quls',
    surahNumber: 112,
    titleBn: 'তিন কুল (ইখলাস, ফালাক ও নাস)',
    whenBn: 'সকাল-সন্ধ্যায় ৩ বার ও প্রতি ফরজ নামাজের পর ১ বার (ঘুমানোর আগে হাতে ফুঁ দিয়ে শরীর মোছা)',
    benefitBn: 'সব ধরনের অনিষ্ট থেকে আল্লাহর আশ্রয় ও নিরাপত্তার জন্য যথেষ্ট হয়।',
    reference: 'সুনান আবু দাউদ ৫০৮২, সহিহ বুখারি ৫০১৭',
  },
];

export interface HadithTopicInfo {
  id: string;
  labelBn: string;
  labelEn: string;
}

export const HADITH_TOPICS: HadithTopicInfo[] = [
  { id: 'all', labelBn: 'সব বিষয়', labelEn: 'All Topics' },
  { id: 'iman', labelBn: 'ঈমান ও নিয়ত', labelEn: 'Faith & Intention' },
  { id: 'ibadah', labelBn: 'ইবাদত ও জ্ঞান', labelEn: 'Worship & Knowledge' },
  { id: 'akhlaq', labelBn: 'আখলাক ও আচরণ', labelEn: 'Character & Manners' },
  { id: 'dhikr', labelBn: 'জিকির ও দান', labelEn: 'Dhikr & Charity' },
];

export const HADITH_META_EXT: Record<string, { topic: string; explanationBn: string }> = {
  'had-bukhari-1': {
    topic: 'iman',
    explanationBn: 'কোনো আমল ছোট বা বড় হোক, আল্লাহর কাছে তার মূল্য নির্ধারিত হয় ব্যক্তির আন্তরিক নিয়তের ওপর। তাই যেকোনো ভালো কাজ শুরু করার আগে আল্লাহর সন্তুষ্টির নিয়ত করা জরুরি।',
  },
  'had-bukhari-2': {
    topic: 'akhlaq',
    explanationBn: 'ইবাদতের পাশাপাশি অন্যের সম্মান, নিরাপত্তা ও অধিকার রক্ষা করা প্রকৃত মুসলিমের পরিচয়। কটু কথা বা অন্যায় কাজ থেকে হাত ও মুখকে বিরত রাখা অপরিহার্য।',
  },
  'had-bukhari-3': {
    topic: 'iman',
    explanationBn: 'হিংসা-বিদ্বেষ মুক্ত সমাজ গড়তে ইসলাম পারস্পরিক সহানুভূতি ও শুভকামনাকে পূর্ণ ঈমানের অংশ হিসেবে ঘোষণা করেছে।',
  },
  'had-bukhari-4': {
    topic: 'ibadah',
    explanationBn: 'দ্বীনের দাওয়াত ও শিক্ষা দেওয়ার ক্ষেত্রে কঠোরতা নয়, বরং প্রজ্ঞা, সহনশীলতা ও ভালোবাসা অবলম্বন করাই নবীজির (সা.) আদর্শ।',
  },
  'had-bukhari-5': {
    topic: 'akhlaq',
    explanationBn: 'অহেতুক কথা, গিবত, মিথ্যা ও ঝগড়া থেকে বেঁচে থাকা একজন মুমিনের অন্যতম শ্রেষ্ঠ গুণ। কল্যাণকর কথা না থাকলে নীরব থাকাই উত্তম।',
  },
  'had-muslim-1': {
    topic: 'ibadah',
    explanationBn: 'বাহ্যিক পরিচ্ছন্নতা (অজু-গোসল-পোশাক) এবং অভ্যন্তরীণ পবিত্রতা (শিরক, অহংকার ও হিংসামুক্ত অন্তর)—উভয়ই ঈমানের গুরুত্বপূর্ণ অংশ।',
  },
  'had-muslim-2': {
    topic: 'ibadah',
    explanationBn: 'সত্য ও উপকারী ইসলামিক জ্ঞান অর্জন করা প্রতিটি মুসলিমের জন্য অত্যন্ত বরকতময়। এ পথ জান্নাতের পথকে সহজ করে দেয়।',
  },
  'had-muslim-3': {
    topic: 'iman',
    explanationBn: 'আল্লাহ, তাঁর কিতাব, রাসূল, নেতৃত্ব ও সাধারণ মানুষের প্রতি আন্তরিক সততা ও কল্যাণকামিতাই দ্বীনের সারকথা।',
  },
  'had-muslim-4': {
    topic: 'dhikr',
    explanationBn: 'বাহ্যিকভাবে দান করলে টাকা কমে মনে হলেও, আল্লাহ তাতে বরকত, নিরাপত্তা ও বহুগুণ প্রতিদান দান করেন।',
  },
  'had-riyad-1': {
    topic: 'ibadah',
    explanationBn: 'শুদ্ধভাবে কুরআন তিলাওয়াত শেখা, অর্থ বোঝা এবং তা অন্যের কাছে পৌঁছে দেওয়া মুসলিম সমাজের সর্বোত্তম খেদমতগুলোর একটি।',
  },
  'had-riyad-2': {
    topic: 'akhlaq',
    explanationBn: 'টাকা-পয়সা না থাকলেও মানুষের সাথে নম্র ব্যবহার ও আন্তরিক হাসিখুশি আচরণের মাধ্যমে সদকার সওয়াব অর্জন করা যায়।',
  },
  'had-riyad-3': {
    topic: 'akhlaq',
    explanationBn: 'পরিবার, শিশু, বৃদ্ধ, দুর্বল মানুষ ও সকল প্রাণীর প্রতি সহানুভূতিশীল হওয়া আল্লাহর রহমত লাভের প্রধান মাধ্যম।',
  },
  'had-riyad-4': {
    topic: 'akhlaq',
    explanationBn: 'যারা আমাদের উপকার করেন—পিতা-মাতা, শিক্ষক, সহকর্মী বা সাধারণ মানুষ—তাঁদের প্রতি কৃতজ্ঞতা প্রকাশ করা সুন্নাহ ও উন্নত চরিত্রের পরিচয়।',
  },
  'had-riyad-5': {
    topic: 'dhikr',
    explanationBn: 'দৈনন্দিন কাজের ফাঁকে কয়েক সেকেন্ডে পড়া এই ছোট জিকিরটি মিজানের পাল্লায় অনেক ভারী এবং আল্লাহর কাছে অত্যন্ত প্রিয়।',
  },
};

export const DAILY_SUNNAHS: DailySunnahItem[] = [
  {
    id: 'sun-wake',
    timeGroupBn: 'সকাল',
    titleBn: 'ঘুম থেকে উঠে আলহামদুলিল্লাহ ও দোয়া',
    detailBn: 'চোখ খুলেই দুই হাত দিয়ে মুখমণ্ডল মুছে ঘুম ভাঙার দোয়া পড়া এবং মিসওয়াক করা।',
    reference: 'সহিহ বুখারি ৬৩১৪, ২৪৫',
  },
  {
    id: 'sun-dress',
    timeGroupBn: 'সকাল',
    titleBn: 'ডান দিক থেকে পোশাক ও জুতা পরা',
    detailBn: 'পোশাক, জুতা পরা, চুল আঁচড়ানো ও ভালো কাজ ডান দিক থেকে শুরু করা এবং খোলার সময় বাম দিক থেকে।',
    reference: 'সহিহ বুখারি ১৬৮, সহিহ মুসলিম ২০৯৭',
  },
  {
    id: 'sun-eat',
    timeGroupBn: 'খাবার',
    titleBn: 'ডান হাতে ও বিসমিল্লাহ বলে খাওয়া',
    detailBn: 'খাবারের আগে বিসমিল্লাহ বলা, ডান হাতে নিজের সামনের দিক থেকে খাওয়া এবং খাবারের খুঁত না ধরা।',
    reference: 'সহিহ বুখারি ৫৩৭৬, ৫৪০৯',
  },
  {
    id: 'sun-water',
    timeGroupBn: 'খাবার',
    titleBn: 'বসে তিন শ্বাসে পানি পান করা',
    detailBn: 'পাত্রে ফুঁ না দিয়ে বসে দুই বা তিন ঢোকে ধীরে ধীরে পানি পান করা।',
    reference: 'সহিহ মুসলিম ২০২৮',
  },
  {
    id: 'sun-salam',
    timeGroupBn: 'আচরণ',
    titleBn: 'পরিচিত-অপরিচিত সবাইকে সালাম দেওয়া',
    detailBn: 'আসসালামু আলাইকুম বলে সালামের প্রচলন করা এবং সুন্দর হাসিমুখে কথা বলা।',
    reference: 'সহিহ বুখারি ১২',
  },
  {
    id: 'sun-home',
    timeGroupBn: 'ঘর',
    titleBn: 'ঘরে প্রবেশ ও বের হওয়ার সময় সালাম ও দোয়া',
    detailBn: 'বিসমিল্লাহ বলে ঘরে ঢোকা ও পরিবারের সদস্যদের সালাম দেওয়া; বের হওয়ার সময় তাওয়াক্কুলের দোয়া পড়া।',
    reference: 'সুনান আবু দাউদ ৫০৯৫',
  },
  {
    id: 'sun-sleep',
    timeGroupBn: 'রাত',
    titleBn: 'অজু করে ডান কাতে শয়ন ও তিন কুল পাঠ',
    detailBn: 'বিছানা ঝেড়ে নেওয়া, অজুসহ ডান কাতে শুয়ে আয়াতুল কুরসি ও তিন কুল পাঠ করে ঘুমানো।',
    reference: 'সহিহ বুখারি ২৪৭, ৫০১৭',
  },
];
