export interface FamousAyah {
  id: string;
  surahNumber: number;
  ayahLabelBn: string;
  ayahLabelEn: string;
  titleBn: string;
  titleEn: string;
  arabic: string;
  pronunciationBn: string;
  translationBn: string;
  translationEn: string;
  tafsirBn: string;
  virtueRefBn: string;
}

export interface QuranAdabItem {
  id: string;
  titleBn: string;
  titleEn: string;
  detailBn: string;
  reference: string;
}

export const QURAN_VIRTUE_POINTS: QuranAdabItem[] = [
  {
    id: 'best-of-you',
    titleBn: 'কুরআন শিক্ষা ও শেখানোর মর্যাদা',
    titleEn: 'Virtue of Learning and Teaching',
    detailBn: 'রাসূলুল্লাহ (সা.) বলেছেন: তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে নিজে কুরআন শেখে এবং অন্যকে শেখায়।',
    reference: 'সহিহ বুখারি ৫০২৭',
  },
  {
    id: 'letter-reward',
    titleBn: 'প্রতিটি হরফে দশ নেকি',
    titleEn: 'Reward for Every Letter',
    detailBn: 'আল্লাহর কিতাব থেকে একটি হরফ পাঠ করলেও একটি নেকি হয়, আর প্রতিটি নেকি দশগুণ পর্যন্ত বৃদ্ধি পায়।',
    reference: 'জামে তিরমিজি ২৯১০ (সহিহ)',
  },
  {
    id: 'intercession',
    titleBn: 'কিয়ামতের দিন সুপারিশকারী',
    titleEn: 'Intercessor on Judgment Day',
    detailBn: 'তোমরা কুরআন তিলাওয়াত করো, কারণ কিয়ামতের দিন এটি তার পাঠকারীদের জন্য সুপারিশকারী হিসেবে আসবে।',
    reference: 'সহিহ মুসলিম ৮০৪',
  },
  {
    id: 'healing-guidance',
    titleBn: 'মানবজাতির হেদায়েত ও প্রশান্তি',
    titleEn: 'Guidance and Healing',
    detailBn: 'কুরআন মুমিনদের জন্য পথপ্রদর্শক, অন্তরের ব্যাধির উপশম এবং আল্লাহর পক্ষ থেকে রহমত।',
    reference: 'সূরা বানী ইসরাঈল ১৭:৮২',
  },
];

export const QURAN_RECITATION_ADAB: QuranAdabItem[] = [
  {
    id: 'wudu',
    titleBn: 'পবিত্রতা ও অজু',
    titleEn: 'Purity and Ablution',
    detailBn: 'মুসহাফ (ছাপা কুরআন) স্পর্শ করার জন্য অজু থাকা আবশ্যক (চার ইমামের মতে)। মুখস্থ তিলাওয়াত অজু ছাড়া করা গেলেও অজুসহ করা উত্তম।',
    reference: 'সূরা ওয়াকিয়াহ ৫৬:৭৯',
  },
  {
    id: 'istiadha',
    titleBn: 'আউযুবিল্লাহ ও বিসমিল্লাহ পাঠ',
    titleEn: 'Seeking Refuge & Basmalah',
    detailBn: 'তিলাওয়াত শুরুর আগে “আউযু বিল্লাহি মিনাশ শাইতানির রাজিম” বলা ওয়াজিব বা দৃঢ় সুন্নাহ; সূরা তাওবাহ ছাড়া প্রতিটি সূরার শুরুতে “বিসমিল্লাহ” পাঠ করা।',
    reference: 'সূরা নাহল ১৬:৯৮',
  },
  {
    id: 'tarteel',
    titleBn: 'তারতিল ও তাজবিদসহ ধীরে পড়া',
    titleEn: 'Slow & Measured Recitation',
    detailBn: 'তাড়াহুড়া না করে মাখরাজ ও তাজবিদ ঠিক রেখে স্পষ্ট ও ধীরে ধীরে তিলাওয়াত করা এবং অর্থ বোঝার চেষ্টা করা।',
    reference: 'সূরা মুযযাম্মিল ৭৩:৪',
  },
  {
    id: 'listening',
    titleBn: 'মনোযোগ ও নীরবতা',
    titleEn: 'Listening Attentively',
    detailBn: 'যখন কুরআন তিলাওয়াত করা হয়, তখন অপ্রয়োজনীয় কথা বন্ধ করে মনোযোগসহ শোনা এবং শান্ত পরিবেশ বজায় রাখা।',
    reference: 'সূরা আরাফ ৭:২০৪',
  },
  {
    id: 'tadabbur',
    titleBn: 'চিন্তাভাবনা ও আমল (তাদাব্বুর)',
    titleEn: 'Reflection & Practice',
    detailBn: 'কুরআনের আয়াত কেবল সুর করে পড়ার জন্য নয়; এর অনুবাদ ও নির্ভরযোগ্য তাফসির পড়ে নিজের জীবনে বাস্তবায়ন করাই মূল উদ্দেশ্য।',
    reference: 'সূরা সাদ ৩৮:২৯',
  },
  {
    id: 'place',
    titleBn: 'সম্মানজনক স্থান ও সংরক্ষণ',
    titleEn: 'Respectful Handling',
    detailBn: 'কুরআন পরিচ্ছন্ন ও উঁচু স্থানে রাখা, কেবলামুখী হয়ে বসা এবং তিলাওয়াতের সময় ভক্তি ও বিনয় বজায় রাখা।',
    reference: 'ইসলামিক আদব',
  },
];

export const FAMOUS_AYAHS: FamousAyah[] = [
  {
    id: 'ayatul-kursi',
    surahNumber: 2,
    ayahLabelBn: 'সূরা আল-বাকারা • আয়াত ২৫৫ (আয়াতুল কুরসি)',
    ayahLabelEn: 'Surah Al-Baqarah • 2:255 (Ayatul Kursi)',
    titleBn: 'আয়াতুল কুরসি',
    titleEn: 'Ayatul Kursi',
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    pronunciationBn: 'আল্লাহু লা ইলাহা ইল্লা হুয়াল হাইয়্যুল কাইয়্যুম। লা তা’খুযুহু সিনাতুও ওয়ালা নাওম। লাহু মা ফিস সামাওয়াতি ওয়া মা ফিল আরদ। মান যাল্লাযি ইয়াশফাউ ইনদাহু ইল্লা বি-ইযনিহি। ইয়া’লামু মা বাইনা আইদিহিম ওয়া মা খালফাহুম। ওয়া লা ইউহিতুনা বিশাইয়িম মিন ইলমিহি ইল্লা বিমা শা-আ। ওয়াসিআ কুরসিয়্যুহুস সামাওয়াতি ওয়াল আরদ। ওয়া লা ইয়াউদুহু হিফজুহুমা, ওয়া হুয়াল আলিয়্যুল আজিম।',
    translationBn: 'আল্লাহ—তিনি ছাড়া কোনো সত্য উপাস্য নেই। তিনি চিরঞ্জীব, সর্বসত্তার ধারক। তাঁকে তন্দ্রা বা নিদ্রা স্পর্শ করে না। আসমান ও জমিনে যা কিছু আছে সবই তাঁর। কে আছে যে তাঁর অনুমতি ছাড়া তাঁর কাছে সুপারিশ করবে? তাদের সামনে ও পেছনে যা কিছু আছে সবই তিনি জানেন। তাঁর জ্ঞানের কোনো কিছুই তারা আয়ত্ত করতে পারে না, তবে তিনি যা চান তা ছাড়া। তাঁর কুরসি আসমান ও জমিনকে পরিবেষ্টন করে আছে। এগুলোর রক্ষণাবেক্ষণ তাঁকে ক্লান্ত করে না। আর তিনিই সর্বোচ্চ, মহান।',
    translationEn: 'Allah—there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
    tafsirBn: 'এ আয়াতে তাওহিদ ও আল্লাহর পরিপূর্ণ গুণাবলি সংক্ষেপে অথচ গভীরভাবে বর্ণিত হয়েছে। তিনি কখনো ক্লান্ত হন না, ঘুম তাঁকে স্পর্শ করে না এবং সৃষ্টিজগতের প্রতিটি অণু-পরমাণু তাঁর জ্ঞান ও নিয়ন্ত্রণে।',
    virtueRefBn: 'প্রতি ফরজ নামাজের পর আয়াতুল কুরসি পাঠ করলে মৃত্যু ছাড়া জান্নাতে প্রবেশে কোনো বাধা থাকে না (সুনান নাসায়ি আল-কুবরা ৯৯২৮, সহিহ)। ঘুমের আগে পড়লে সকাল পর্যন্ত আল্লাহর নিরাপত্তা থাকে (সহিহ বুখারি ২৩১১)।',
  },
  {
    id: 'baqarah-285-286',
    surahNumber: 2,
    ayahLabelBn: 'সূরা আল-বাকারা • আয়াত ২৮৫–২৮৬',
    ayahLabelEn: 'Surah Al-Baqarah • 2:285–286',
    titleBn: 'সূরা বাকারার শেষ দুই আয়াত',
    titleEn: 'Last Two Ayahs of Al-Baqarah',
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا',
    pronunciationBn: 'লা ইউকাল্লিফুল্লাহু নাফসান ইল্লা উসআহা। লাহা মা কাসাবাত ওয়া আলাইহা মাকতাসাবাত। রব্বানা লা তুআখিযনা ইন নাসিনা আও আখতা’না। রব্বানা ওয়া লা তাহমিল আলাইনা ইসরান কামা হামালতাহু আলাল্লাযিনা মিন কাবলিনা। রব্বানা ওয়া লা তুহাম্মিলনা মা লা তাকাতা লানা বিহি, ওয়া’ফু আন্না ওয়াগফির লানা ওয়ারহামনা।',
    translationBn: 'আল্লাহ কোনো ব্যক্তিকে তার সাধ্যের বাইরে দায়িত্ব দেন না। সে ভালো যা অর্জন করে তা তারই জন্য এবং মন্দ যা করে তার দায়ও তার ওপর। হে আমাদের প্রতিপালক! আমরা যদি ভুলে যাই বা ভুল করি তবে আমাদের পাকড়াও করবেন না। হে আমাদের রব! আমাদের ওপর এমন বোঝা চাপিয়ে দেবেন না যা বহনের সাধ্য আমাদের নেই। আমাদের ক্ষমা করুন, আমাদের মার্জনা করুন এবং আমাদের প্রতি দয়া করুন।',
    translationEn: 'Allah does not charge a soul except with that within its capacity. It will have what it has gained, and it will bear what it has earned. Our Lord, do not impose blame upon us if we have forgotten or erred. Our Lord, burden us not with that which we have no ability to bear. And pardon us; and forgive us; and have mercy upon us.',
    tafsirBn: 'এ আয়াত মুমিনকে আশ্বস্ত করে যে, ইসলামের প্রতিটি বিধান মানুষের সামর্থ্যের মধ্যে। পাশাপাশি ভুল-ত্রুটির জন্য আল্লাহর কাছে ক্ষমা ও সহজতার দোয়া শেখায়।',
    virtueRefBn: 'নবীজি (সা.) বলেছেন: যে ব্যক্তি রাতে সূরা বাকারার শেষ দুই আয়াত পাঠ করবে, তা তার জন্য যথেষ্ট হবে (সহিহ বুখারি ৫০০৯, সহিহ মুসলিম ৮০৮)।',
  },
  {
    id: 'ash-sharh-5-6',
    surahNumber: 94,
    ayahLabelBn: 'সূরা আশ-শারহ • আয়াত ৫–৬',
    ayahLabelEn: 'Surah Ash-Sharh • 94:5–6',
    titleBn: 'কষ্টের পরই স্বস্তি',
    titleEn: 'With Hardship Comes Ease',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    pronunciationBn: 'ফাইন্না মাআল উসরি ইউসরা। ইন্না মাআল উসরি ইউসরা।',
    translationBn: 'নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি। নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি।',
    translationEn: 'For indeed, with hardship will be ease. Indeed, with hardship will be ease.',
    tafsirBn: 'বিপদ ও পরীক্ষার সময় হতাশ না হয়ে আল্লাহর ওপর তাওয়াক্কুল করার জন্য এটি কুরআনের সবচেয়ে সান্ত্বনাদায়ক বাণীগুলোর একটি। একটি কষ্ট কখনো দুটি স্বস্তির ওপর বিজয়ী হতে পারে না।',
    virtueRefBn: 'সূরা আশ-শারহ ৯৪:৫–৬ — বিপদে ধৈর্য ও আশার প্রেরণাদায়ক আয়াত।',
  },
  {
    id: 'az-zumar-53',
    surahNumber: 39,
    ayahLabelBn: 'সূরা আয-যুমার • আয়াত ৫৩',
    ayahLabelEn: 'Surah Az-Zumar • 39:53',
    titleBn: 'আল্লাহর রহমত থেকে নিরাশ না হওয়া',
    titleEn: 'Never Despair of Allah’s Mercy',
    arabic: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنْفُسِهِمْ لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ',
    pronunciationBn: 'কুল ইয়া ইবাদিয়াল্লাযিনা আসরাফু আলা আনফুসিহিম লা তাকনাতু মির রাহমাতিল্লাহ। ইন্নাল্লাহা ইয়াগফিরুয যুনুবা জামিআ। ইন্নাহু হুয়াল গাফুরুর রাহিম।',
    translationBn: 'বলুন, হে আমার বান্দারা, যারা নিজেদের ওপর সীমালঙ্ঘন করেছ! আল্লাহর রহমত থেকে নিরাশ হয়ো না। নিশ্চয়ই আল্লাহ সমস্ত গুনাহ ক্ষমা করেন। নিশ্চয়ই তিনি অত্যন্ত ক্ষমাশীল, পরম দয়ালু।',
    translationEn: 'Say, “O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful.”',
    tafsirBn: 'যত বড় ভুলই হোক না কেন, খাঁটি তাওবা করে ফিরে এলে আল্লাহ ক্ষমা করেন। শয়তানের নিরাশা দূর করে আল্লাহর কাছে ফিরে আসার সর্বশ্রেষ্ঠ আহ্বান।',
    virtueRefBn: 'সূরা আয-যুমার ৩৯:৫৩ — তাওবা ও ক্ষমার আশ্বাস।',
  },
  {
    id: 'baqarah-152',
    surahNumber: 2,
    ayahLabelBn: 'সূরা আল-বাকারা • আয়াত ১৫২',
    ayahLabelEn: 'Surah Al-Baqarah • 2:152',
    titleBn: 'আল্লাহর স্মরণ ও কৃতজ্ঞতা',
    titleEn: 'Remembrance & Gratitude',
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    pronunciationBn: 'ফাযকুরুনি আযকুরকুম ওয়াশকুরু লি ওয়া লা তাকফুরুন।',
    translationBn: 'অতএব তোমরা আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করব। আর আমার কৃতজ্ঞতা প্রকাশ করো এবং অকৃতজ্ঞ হয়ো না।',
    translationEn: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    tafsirBn: 'বান্দা যখন নামাজ, দোয়া ও জিকিরের মাধ্যমে আল্লাহকে স্মরণ করে, আল্লাহও তাকে তাঁর রহমত, নিরাপত্তা ও সাহায্যের মাধ্যমে স্মরণ করেন।',
    virtueRefBn: 'সূরা আল-বাকারা ২:১৫২ — জিকির ও শোকরের মর্যাদা।',
  },
];
