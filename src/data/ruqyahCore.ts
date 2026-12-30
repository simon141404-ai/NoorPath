/**
 * Ruqyah Shariah — types, categories and the Quranic entries.
 * Every item cites its Quran verse or hadith collection and number.
 */
export interface RuqyahCategory {
  slug: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
}

export interface RuqyahItem {
  id: string;
  category: string;
  titleBn: string;
  titleEn: string;
  arabic: string;
  transliterationBn: string;
  meaningBn: string;
  meaningEn: string;
  instructionsBn: string;
  instructionsEn: string;
  benefitBn?: string;
  benefitEn?: string;
  repeatBn?: string;
  repeatEn?: string;
  reference: string;
  gradeBn: string;
  gradeEn: string;
  quran?: { surah: number; ayah: number };
}

export const RUQYAH_CATEGORIES: RuqyahCategory[] = [
  {
    slug: 'brief',
    titleBn: 'সংক্ষিপ্ত রুকইয়াহ',
    titleEn: 'Brief Ruqyah',
    descriptionBn: 'সূরা ফাতিহা, আয়াতুল কুরসি ও মুআওবিযাত দিয়ে সবচেয়ে সহজ ও সর্বাধিক বর্ণিত রুকইয়াহ।',
    descriptionEn: 'The shortest and most widely narrated ruqyah — al-Fatiha, Ayat al-Kursi and the Mu‘awwidhat.',
  },
  {
    slug: 'evil-eye',
    titleBn: 'বদনজর ও হিংসা',
    titleEn: 'Evil Eye & Envy',
    descriptionBn: 'নজর, হিংসা ও কুদৃষ্টি থেকে সুরক্ষার দোয়া এবং নবী (সা.) এর শেখানো আদব।',
    descriptionEn: 'Prophetic supplications and etiquette for protection from the evil eye and envy.',
  },
  {
    slug: 'jinn-sihr',
    titleBn: 'জিন ও জাদু থেকে সুরক্ষা',
    titleEn: 'Protection from Jinn & Sihr',
    descriptionBn: 'জিন, শয়তান ও জাদুর অনিষ্ট থেকে দৈনিক সুরক্ষার যিকির ও আয়াত।',
    descriptionEn: 'Daily remembrances and verses that guard against jinn, shaytan and black magic.',
  },
  {
    slug: 'waswasah',
    titleBn: 'ওয়াসওয়াসা ও দুশ্চিন্তা',
    titleEn: 'Waswasah & Anxiety',
    descriptionBn: 'শয়তানের কুমন্ত্রণা, সন্দেহ, দুশ্চিন্তা ও মানসিক চাপে পাঠের দোয়া।',
    descriptionEn: 'Supplications for satanic whispers, doubt, anxiety and distress.',
  },
  {
    slug: 'illness',
    titleBn: 'সাধারণ রোগ ও ব্যথা',
    titleEn: 'Illness & Pain',
    descriptionBn: 'রোগীকে দেখা, ব্যথার স্থানে পড়া ও শিফা প্রার্থনার নবী (সা.) এর দোয়া।',
    descriptionEn: 'Duas for visiting the sick, pain in the body and seeking a cure.',
  },
];

/** Verses of the Quran used as ruqyah. */
export const RUQYAH_QURAN_ITEMS: RuqyahItem[] = [
  {
    id: 'rq-fatiha',
    category: 'brief',
    titleBn: 'সূরা আল-ফাতিহা',
    titleEn: 'Surah al-Fatiha',
    arabic:
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    transliterationBn:
      'বিসমিল্লাহির রাহমানির রাহিম। আলহামদু লিল্লাহি রব্বিল আলামিন। আর-রাহমানির রাহিম। মালিকি ইয়াওমিদ্দিন। ইয়্যাকা নাবুদু ওয়া ইয়্যাকা নাসতাইন। ইহদিনাস সিরাতাল মুস্তাকিম। সিরাতাল্লাযিনা আনআমতা আলাইহিম, গইরিল মাগদুবি আলাইহিম ওয়ালাদ্দাল্লিন।',
    meaningBn:
      'পরম করুণাময় ও অসীম দয়ালু আল্লাহর নামে। সমস্ত প্রশংসা আল্লাহর, যিনি সকল সৃষ্টির প্রতিপালক, পরম করুণাময়, অসীম দয়ালু, বিচার দিনের মালিক। আমরা কেবল তোমারই ইবাদত করি এবং কেবল তোমারই সাহায্য চাই। আমাদের সরল পথ দেখাও — তাদের পথ, যাদের প্রতি তুমি অনুগ্রহ করেছ; তাদের পথ নয়, যাদের প্রতি ক্রোধ করা হয়েছে এবং যারা পথভ্রষ্ট।',
    meaningEn:
      'In the name of Allah, the Most Merciful, the Very Merciful. All praise is for Allah, Lord of all the worlds, the Most Merciful, the Very Merciful, Master of the Day of Judgement. You alone we worship and from You alone we seek help. Show us the straight path — the path of those You favoured, not of those who earned anger nor of those who went astray.',
    instructionsBn:
      'রুকইয়াহর পানি বা জয়তুন তেলের উপর সূরা ফাতিহা ৩, ৫ বা ৭ বার পড়ে হালকা ফুঁ দিন, এরপর রোগীর শরীরে মাসেহ করুন। রোগী নিজেও দুই হাতে পড়ে ফুঁ দিয়ে শরীরে বুলিয়ে নিতে পারেন।',
    instructionsEn:
      'Recite al-Fatiha 3, 5 or 7 times over water or olive oil, blow gently, then wipe over the affected area. The patient may also recite into his own hands, blow and wipe over the body.',
    benefitBn:
      'সাহাবি রা. এক গোত্রপ্রধানের উপর সূরা ফাতিহা পড়ে ফুঁ দিলে তিনি সুস্থ হয়ে যান; নবী (সা.) বললেন, “তুমি কীভাবে জানলে যে এটি রুকইয়াহ?” — অর্থাৎ সূরা ফাতিহা নিজেই শিফা।',
    benefitEn:
      'A Companion recited al-Fatiha over a tribal chief who recovered, and the Prophet (peace be upon him) asked, “How did you know it is a ruqyah?” — al-Fatiha is itself a cure.',
    repeatBn: '৩, ৫ বা ৭ বার',
    repeatEn: '3, 5 or 7 times',
    reference: 'সহিহ আল-বুখারি ৫৭৩৫; সহিহ মুসলিম ২২০১',
    gradeBn: 'সহিহ',
    gradeEn: 'Sahih',
    quran: { surah: 1, ayah: 1 },
  },
  {
    id: 'rq-ayatul-kursi',
    category: 'brief',
    titleBn: 'আয়াতুল কুরসি',
    titleEn: 'Ayat al-Kursi',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliterationBn:
      'আল্লাহু লা ইলাহা ইল্লা হুয়াল হাইয়্যুল কাইয়্যুম। লা তা’খুযুহু সিনাতুঁ ওয়া লা নাউম। লাহু মা ফিস সামাওয়াতি ওয়া মা ফিল আরদ। মান যাল্লাযি ইয়াশফাউ ইনদাহু ইল্লা বিইযনিহ। ইয়ালামু মা বাইনা আইদিহিম ওয়া মা খালফাহুম, ওয়া লা ইউহিতুনা বিশাইয়িম মিন ইলমিহি ইল্লা বিমা শাআ। ওয়াসিআ কুরসিয়্যুহুস সামাওয়াতি ওয়াল আরদ, ওয়া লা ইয়াউদুহু হিফযুহুমা, ওয়া হুয়াল আলিয়্যুল আযিম।',
    meaningBn:
      'আল্লাহ — তিনি ছাড়া কোনো ইলাহ নেই; তিনি চিরঞ্জীব, সর্বসত্তার ধারক। তন্দ্রা বা নিদ্রা তাঁকে স্পর্শ করে না। আসমান ও জমিনে যা কিছু আছে সবই তাঁর। কে আছে যে তাঁর অনুমতি ছাড়া তাঁর কাছে সুপারিশ করবে? তিনি জানেন তাদের সামনে ও পেছনে যা কিছু আছে; তারা তাঁর জ্ঞানের কিছুই আয়ত্ত করতে পারে না, কেবল যতটুকু তিনি চান। তাঁর কুরসি আসমান ও জমিন পরিব্যাপ্ত করে আছে এবং এ দুটির রক্ষণাবেক্ষণ তাঁর জন্য কষ্টকর নয়। তিনি সর্বোচ্চ, মহান।',
    meaningEn:
      'Allah — there is no god but He, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and the earth. Who could intercede with Him except by His permission? He knows what is before them and what is behind them, and they encompass nothing of His knowledge except what He wills. His Kursi extends over the heavens and the earth, and their preservation does not tire Him. He is the Most High, the Most Great.',
    instructionsBn:
      'প্রতিটি ফরজ নামাজের পর ও ঘুমানোর আগে একবার পড়ুন। রুকইয়াহর জন্য পানি বা তেলের উপর পড়ে ফুঁ দিয়ে মাসেহ করা যায়।',
    instructionsEn:
      'Recite once after every obligatory prayer and before sleeping. For ruqyah, recite over water or oil, blow and wipe.',
    benefitBn:
      'নবী (সা.) বলেছেন: “যে রাতে আয়াতুল কুরসি পড়বে, তার জন্য আল্লাহর পক্ষ থেকে একজন রক্ষক নিযুক্ত থাকে এবং সকাল পর্যন্ত শয়তান তার কাছে আসতে পারে না।”',
    benefitEn:
      'The Prophet (peace be upon him) said: “Whoever recites Ayat al-Kursi at night has a guardian from Allah, and shaytan cannot come near him until morning.”',
    repeatBn: 'প্রতি নামাজের পর ও ঘুমের আগে',
    repeatEn: 'After each prayer and before sleep',
    reference: 'সূরা আল-বাকারা ২:২৫৫; সহিহ আল-বুখারি ২৩১১',
    gradeBn: 'কুরআনের আয়াত · সহিহ',
    gradeEn: 'Quran verse · Sahih',
    quran: { surah: 2, ayah: 255 },
  },
  {
    id: 'rq-muawwidhat',
    category: 'brief',
    titleBn: 'সূরা ইখলাস, ফালাক ও নাস',
    titleEn: 'Al-Ikhlas, Al-Falaq & An-Nas',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ ۞ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ ۞ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliterationBn:
      'কুল হুওয়াল্লাহু আহাদ। আল্লাহুস সামাদ। লাম ইয়ালিদ ওয়া লাম ইউলাদ। ওয়া লাম ইয়াকুল্লাহু কুফুওয়ান আহাদ। কুল আউযু বিরব্বিল ফালাক। মিন শাররি মা খালাক। ওয়া মিন শাররি গাসিকিন ইযা ওয়াকাব। ওয়া মিন শাররিন নাফফাসাতি ফিল উকাদ। ওয়া মিন শাররি হাসিদিন ইযা হাসাদ। কুল আউযু বিরব্বিন নাস। মালিকিন নাস। ইলাহিন নাস। মিন শাররিল ওয়াসওয়াসিল খান্নাস। আল্লাযি ইউওয়াসবিসু ফি সুদুরিন নাস। মিনাল জিন্নাতি ওয়ান নাস।',
    meaningBn:
      'বলুন: তিনি আল্লাহ, এক-অদ্বিতীয়। আল্লাহ অমুখাপেক্ষী। তিনি জন্ম দেননি এবং জন্মগ্রহণ করেননি। তাঁর সমতুল্য কেউ নেই। বলুন: আমি আশ্রয় চাই ভোরের প্রতিপালকের কাছে — তিনি যা সৃষ্টি করেছেন তার অনিষ্ট থেকে, রাতের অন্ধকারের অনিষ্ট থেকে যখন তা ছেয়ে যায়, গ্রন্থিতে ফুঁ দিয়ে জাদুকারীদের অনিষ্ট থেকে এবং হিংসুকের অনিষ্ট থেকে যখন সে হিংসা করে। বলুন: আমি আশ্রয় চাই মানুষের প্রতিপালক, মানুষের অধিপতি, মানুষের ইলাহর কাছে — কুমন্ত্রণাদাতা আত্মগোপনকারীর অনিষ্ট থেকে, যে মানুষের অন্তরে কুমন্ত্রণা দেয়, জিন ও মানুষের মধ্য থেকে।',
    meaningEn:
      'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none comparable to Him. Say: I seek refuge in the Lord of the daybreak from the evil of what He created, from the evil of darkness when it settles, from the evil of those who blow on knots, and from the evil of an envier when he envies. Say: I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers in the hearts of mankind, from among jinn and mankind.',
    instructionsBn:
      'সকাল-সন্ধ্যা ও ঘুমানোর আগে তিন সূরা একসাথে ৩ বার পড়ে দুই হাতে ফুঁ দিয়ে মাথা, মুখ ও শরীরে বুলিয়ে নিন। অসুস্থতা বা ভয়ের সময়ও এভাবে পড়ুন।',
    instructionsEn:
      'Morning, evening and before sleep, recite the three surahs together 3 times, blow into the cupped hands and wipe over the head, face and body. Do the same in illness or fear.',
    benefitBn:
      'নবী (সা.) ঘুমানোর আগে দুই হাত একত্র করে এ তিন সূরা পড়ে ফুঁ দিতেন এবং মাথা থেকে শুরু করে শরীরে বুলিয়ে নিতেন — তিনবার।',
    benefitEn:
      'Before sleeping the Prophet (peace be upon him) would cup his hands, recite these three surahs, blow into them and wipe over his body starting from the head — three times.',
    repeatBn: '৩ বার',
    repeatEn: '3 times',
    reference: 'সূরা ইখলাস ১১২, ফালাক ১১৩, নাস ১১৪; সহিহ আল-বুখারি ৫০১৭; আবু দাউদ ৫০৮২',
    gradeBn: 'কুরআনের আয়াত · সহিহ',
    gradeEn: 'Quran verses · Sahih',
    quran: { surah: 112, ayah: 1 },
  },
  {
    id: 'rq-baqarah-end',
    category: 'brief',
    titleBn: 'সূরা বাকারার শেষ দুই আয়াত',
    titleEn: 'Last Two Verses of Al-Baqarah',
    arabic:
      'آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِنْ رُسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنْتَ مَوْلَانَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
    transliterationBn:
      'আমানার রাসুলু বিমা উনযিলা ইলাইহি মির রব্বিহি ওয়াল মুমিনুন। কুল্লুন আমানা বিল্লাহি ওয়া মালাইকাতিহি ওয়া কুতুবিহি ওয়া রুসুলিহ। লা নুফাররিকু বাইনা আহাদিম মির রুসুলিহ। ওয়া কালু সামিনা ওয়া আতানা, গুফরানাকা রব্বানা ওয়া ইলাইকাল মাসির। লা ইউকাল্লিফুল্লাহু নাফসান ইল্লা উসআহা, লাহা মা কাসাবাত ওয়া আলাইহা মাকতাসাবাত। রব্বানা লা তুআখিযনা ইন নাসিনা আও আখতানা। রব্বানা ওয়া লা তাহমিল আলাইনা ইসরান কামা হামালতাহু আলাল্লাযিনা মিন কাবলিনা। রব্বানা ওয়া লা তুহাম্মিলনা মা লা তাকাতা লানা বিহ। ওয়াফু আন্না, ওয়াগফির লানা, ওয়ারহামনা, আনতা মাওলানা ফানসুরনা আলাল কাওমিল কাফিরিন।',
    meaningBn:
      'রাসূল তার প্রতিপালকের পক্ষ থেকে যা তাঁর প্রতি অবতীর্ণ হয়েছে তাতে ঈমান এনেছেন এবং মুমিনগণও। সবাই ঈমান এনেছে আল্লাহ, তাঁর ফেরেশতাগণ, তাঁর কিতাবসমূহ ও তাঁর রাসূলগণের প্রতি; “আমরা তাঁর রাসূলগণের মধ্যে কোনো তারতম্য করি না।” তারা বলেছে: আমরা শুনেছি ও মান্য করেছি; হে আমাদের প্রতিপালক, আপনার ক্ষমা প্রার্থনা করি, প্রত্যাবর্তন তো আপনারই কাছে। আল্লাহ কারও উপর তার সামর্থ্যের বাইরে বোঝা চাপান না। সে যা অর্জন করেছে তা তারই। হে আমাদের প্রতিপালক, ভুলে গেলে বা ভুল করলে আমাদের পাকড়াও করবেন না। আমাদের পূর্ববর্তীদের উপর যেমন ভার চাপিয়েছিলেন তেমন আমাদের উপর ভার চাপাবেন না। যে কাজ আমাদের সামর্থ্যের বাইরে তা আমাদের উপর চাপাবেন না। আমাদের ক্ষমা করুন, মার্জনা করুন, দয়া করুন; আপনি আমাদের অভিভাবক, সুতরাং কাফির সম্প্রদায়ের বিরুদ্ধে আমাদের সাহায্য করুন।',
    meaningEn:
      'The Messenger believes in what was revealed to him from his Lord, and so do the believers. All believe in Allah, His angels, His books and His messengers: “We make no distinction between any of His messengers.” They say: We hear and we obey; Your forgiveness, our Lord, and to You is the return. Allah does not burden a soul beyond its capacity. It gets the reward of what it earned. Our Lord, do not hold us accountable if we forget or err. Our Lord, do not lay on us a burden like that which You laid on those before us. Our Lord, do not burden us with what we cannot bear. Pardon us, forgive us, have mercy on us. You are our Protector, so grant us victory over the disbelieving people.',
    instructionsBn:
      'রাতে ঘুমানোর আগে শেষ দুই আয়াত পড়াই যথেষ্ট — নবী (সা.) বলেছেন এ দুটি যে পড়বে তার জন্য যথেষ্ট। রুকইয়াহর জন্য ৩ বার পড়ে ফুঁ দিলেও জায়েজ।',
    instructionsEn:
      'Reciting these two verses before sleeping suffices for the night, as the Prophet (peace be upon him) said. For ruqyah they may also be recited 3 times with a gentle breath.',
    benefitBn: 'নবী (সা.) বলেছেন: “যে ব্যক্তি রাতে সূরা বাকারার শেষ দুই আয়াত পড়বে, তা তার জন্য যথেষ্ট হবে।”',
    benefitEn: 'The Prophet (peace be upon him) said: “Whoever recites the last two verses of al-Baqarah at night, that will suffice him.”',
    repeatBn: 'রাতে একবার (রুকইয়াহয় ৩ বার)',
    repeatEn: 'Once at night (3 times for ruqyah)',
    reference: 'সূরা আল-বাকারা ২:২৮৫-২৮৬; সহিহ আল-বুখারি ৫০০৯; সহিহ মুসলিম ৮০৭',
    gradeBn: 'কুরআনের আয়াত · সহিহ',
    gradeEn: 'Quran verses · Sahih',
    quran: { surah: 2, ayah: 285 },
  },
];
