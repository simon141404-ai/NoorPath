import type { EncyclopediaArticle, HadithEvidence } from '../types';

type SeedHadith = Omit<HadithEvidence, 'explanationBn' | 'explanationEn'> &
  Partial<Pick<HadithEvidence, 'explanationBn' | 'explanationEn'>>;

type SeedArticle = Omit<EncyclopediaArticle, 'hadithEvidences'> & { hadithEvidences: SeedHadith[] };

function withExplanations(article: SeedArticle): EncyclopediaArticle {
  return {
    ...article,
    hadithEvidences: article.hadithEvidences.map((h) => ({
      explanationBn: `হাদিসটি “${article.titleBn}” বিষয়ে মূল দলিল হিসেবে উদ্ধৃত।`,
      explanationEn: `Cited as primary evidence on “${article.titleEn}”.`,
      ...h,
    })),
  };
}

const TAGS = {
  reviewStatus: 'editorial_review' as const,
  verifiedTagBn: 'প্রাথমিক সূত্র যাচাইকৃত · চূড়ান্ত মুফতি পর্যালোচনা অপেক্ষমাণ',
  verifiedTagEn: 'Primary citations verified · Awaiting final scholar sign-off',
  updatedAt: '2026-12-29',
};

const SEEDS: SeedArticle[] = [
  {
    slug: 'salah-khushu',
    categoryId: 'salah',
    titleBn: 'নামাজে খুশু ও মনোযোগ',
    titleEn: 'Khushu: Concentration and Presence in Salah',
    arabicTitle: 'الخشوع في الصلاة',
    subtitleBn: 'নামাজে মন হারিয়ে যাওয়ার কারণ, শরিয়তের বিধান ও ব্যবহারিক সমাধান',
    subtitleEn: 'Causes of distraction in prayer, its rulings, and practical remedies',
    ...TAGS,
    audioSurahRef: 23,
    definitionBn:
      'খুশু হলো নামাজে অন্তরের উপস্থিতি ও বিনয় — শরীর দাঁড়িয়ে থাকলেও অন্তর আল্লাহর সামনে নত থাকে। আলেমরা বলেন, খুশু নামাজের “রূহ”; বাকি সব অঙ্গ-ভঙ্গি তার খোলস।',
    definitionEn:
      'Khushu is presence of heart and humility in prayer — the body stands while the heart bows before Allah. Scholars call it the soul of salah; the rest is its frame.',
    importanceBn:
      'কুরআনে সফল মুমিনদের প্রথম গুণ “নামাজে বিনয়ী” হওয়া। খুশু ছাড়া নামাজ শারীরিকভাবে আদায় হয়, কিন্তু আত্মিক পুষ্টি কমে যায়। এটি তাকওয়া, ধৈর্য ও আল্লাহর স্মরণ বৃদ্ধির প্রধান মাধ্যম।',
    importanceEn:
      'The Qur’an lists humility in prayer as the first quality of successful believers. Without khushu the prayer is valid physically but nourishes little; khushu is the main route to taqwa, patience and mindfulness of Allah.',
    quranEvidences: [
      {
        ref: '23:1-2',
        surahNumber: 23,
        surahNameBn: 'সূরা আল-মুমিনুন',
        surahNameEn: 'Al-Mu’minun',
        arabic: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ',
        transliterationBn: 'কাদ আফলাহাল মুমিনূন; আল্লাযীনা হুম ফী সালাতিহিম খাশিঊন',
        translationBn: 'নিশ্চয়ই সফল হয়েছে মুমিনরা, যারা নিজেদের নামাজে বিনয়ী।',
        translationEn: 'Successful indeed are the believers, those who are humble in their prayers.',
        explanationBn: 'সূরা আল-মুমিনুনের সূচনায় সফলতার প্রথম শর্ত হিসেবে খুশুকে উল্লেখ করা হয়েছে; আলেমগণ বলেন, এটিই নামাজের প্রাণ।',
        explanationEn: 'The surah opens by making khushu the first condition of success — scholars call it the life of prayer.',
      },
      {
        ref: '2:45',
        surahNumber: 2,
        surahNameBn: 'সূরা আল-বাকারা',
        surahNameEn: 'Al-Baqarah',
        arabic: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ',
        transliterationBn: 'ওয়াসতাঈনূ বিস সবরি ওয়াস সালাহ; ওয়া ইন্নাহা লাকাবীরাতুন ইল্লা আলাল খাশিঈন',
        translationBn: 'ধৈর্য ও নামাজের মাধ্যমে সাহায্য চাও; নিশ্চয়ই তা ভারী, কিন্তু খুশুশীলদের জন্য নয়।',
        translationEn: 'Seek help through patience and prayer; indeed it is burdensome except for the humble.',
        explanationBn: 'খুশু নামাজকে সহজ করে; খুশুহীন নামাজ কষ্টকর মনে হয়।',
        explanationEn: 'Khushu makes prayer light; without it, prayer feels burdensome.',
      },
    ],
    hadithEvidences: [
      {
        bookBn: 'সহিহ বুখারি',
        bookEn: 'Sahih al-Bukhari',
        reference: 'হাদিস ৬৩১',
        grade: 'sahih',
        gradeNoteBn: 'সহিহ',
        gradeNoteEn: 'Sahih',
        arabic: 'صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي',
        transliterationBn: 'সাল্লূ কামা রাআইতুমূনী উসাল্লী',
        translationBn: 'তোমরা নামাজ পড়ো যেভাবে আমাকে নামাজ পড়তে দেখেছ।',
        translationEn: 'Pray as you have seen me praying.',
      },
      {
        bookBn: 'সুনানে আবু দাউদ',
        bookEn: 'Sunan Abi Dawud',
        reference: 'হাদিস ৭৯৬',
        grade: 'hasan',
        gradeNoteBn: 'হাসান — আলবানি',
        gradeNoteEn: 'Hasan — al-Albani',
        arabic: 'إِنَّ الرَّجُلَ لَيَنْصَرِفُ وَمَا كُتِبَ لَهُ إِلَّا عُشْرُ صَلَاتِهِ',
        transliterationBn: 'ইন্নার রাজুলা লাইয়ানসারিফু ওয়া মা কুতিবা লাহু ইল্লা উশরু সালাতিহ',
        translationBn: 'লোক নামাজ শেষ করে অথচ তার জন্য নামাজের এক-দশমাংশও লেখা হয় না।',
        translationEn: 'A man may finish his prayer and only a tenth of it is recorded for him.',
      },
    ],
    tafsirViews: [
      {
        workBn: 'তাফসির ইবনে কাসির',
        workEn: 'Tafsir Ibn Kathir',
        authorBn: 'ইমাম ইবনে কাসির',
        authorEn: 'Imam Ibn Kathir',
        verseRef: '23:2',
        summaryBn: 'খুশু অর্থ ভয়, বিনয় ও আল্লাহর প্রতি মনোযোগ; এটি ছাড়া নামাজ দেহের নড়াচড়ায় সীমিত হয়ে যায়।',
        summaryEn: 'Khushu means fear, humility and attentiveness to Allah; without it prayer reduces to bodily movement.',
        referenceNote: 'তাফসির ইবনে কাসির, সূরা মুমিনুন ২',
      },
      {
        workBn: 'তাফসির আস-সাদি',
        workEn: 'Tafsir as-Sa’di',
        authorBn: 'শায়খ আবদুর রহমান আস-সাদি',
        authorEn: 'Shaykh Abd al-Rahman as-Sa’di',
        verseRef: '23:1-2',
        summaryBn: 'খুশু হলো অন্তরের উপস্থিতি; নামাজে যা বলা হচ্ছে তা বোঝা ও তার উপর আমল করার সংকল্প।',
        summaryEn: 'Khushu is presence of heart: understanding what is recited and resolving to act upon it.',
        referenceNote: 'তাইসিরুল কারিমির রহমান',
      },
    ],
    fiqh: {
      shariRulingBn: 'খুশু ফরজ নয়, কিন্তু নামাজের পূর্ণতা ও সওয়াবের জন্য অপরিহার্য; ইচ্ছাকৃত অমনোযোগ মাকরুহ।',
      shariRulingEn: 'Khushu is not a pillar whose absence invalidates prayer, but it is essential to its perfection and reward; deliberate heedlessness is disliked.',
      classifications: [
        { labelBn: 'খুশু অর্জনের চেষ্টা', labelEn: 'Striving for khushu', level: 'wajib', detailBn: 'অন্তরকে আল্লাহর দিকে ফেরানোর চেষ্টা করা কর্তব্য।', detailEn: 'Turning the heart towards Allah is an obligation of effort.' },
        { labelBn: 'নামাজে অন্যমনস্কতা', labelEn: 'Distraction in prayer', level: 'makruh', detailBn: 'শয়তানের কুমন্ত্রণায় ডানে-বাঁয়ে দেখা মাকরুহ।', detailEn: 'Looking around under satanic whispers is disliked.' },
      ],
      madhabOpinions: [
        { madhabBn: 'হানাফি', madhabEn: 'Hanafi', opinionBn: 'নামাজে দৃষ্টি সিজদার স্থানে রাখা এবং অপ্রয়োজনীয় নড়াচড়া বর্জন করা জরুরি।', opinionEn: 'Keep the gaze at the place of prostration and avoid unnecessary movement.', evidenceBn: 'আবু দাউদ ৯০৯', evidenceEn: 'Abu Dawud 909' },
        { madhabBn: 'শাফেঈ', madhabEn: 'Shafi’i', opinionBn: 'সিজদার স্থানে দৃষ্টি রাখা ও দাঁড়ানো অবস্থায় বিনয়ী ভঙ্গি সুন্নত।', opinionEn: 'Gazing at the prostration point with a composed posture is Sunnah.', evidenceBn: 'বুখারি ৭৪৭', evidenceEn: 'Bukhari 747' },
        { madhabBn: 'মালিকি', madhabEn: 'Maliki', opinionBn: 'খুশু না থাকলে নামাজ ফাসিদ হয় না, তবে সওয়াব কমে যায়।', opinionEn: 'Absence of khushu does not invalidate prayer but reduces reward.', evidenceBn: 'আবু দাউদ ৭৯৬', evidenceEn: 'Abu Dawud 796' },
        { madhabBn: 'হাম্বলি', madhabEn: 'Hanbali', opinionBn: 'নামাজে অন্তর উপস্থিত না হলে পুনরায় পড়ার তাগিদ দেওয়া হয় না, বরং সংশোধনের নির্দেশ।', opinionEn: 'Prayer is not repeated for lack of presence; the instruction is to improve.', evidenceBn: 'বুখারি ৬৩১', evidenceEn: 'Bukhari 631' },
      ],
      differenceReasonBn: 'মতভেদ সওয়াব ও পূর্ণতার স্তরে, নামাজের বৈধতা নিয়ে নয়।',
      differenceReasonEn: 'The differences concern reward and perfection, not validity.',
      dosBn: ['নামাজের আগে অজু ও পোশাক ঠিক করুন', 'আয়াতের অর্থ বুঝে পড়ুন', 'সিজদার স্থানে দৃষ্টি রাখুন', 'সিজদায় দীর্ঘ দোয়া করুন'],
      dosEn: ['Prepare wudu and clothing carefully', 'Recite with understanding', 'Keep the gaze at the prostration point', 'Make longer dua in sujud'],
      dontsBn: ['মোবাইল সাথে নিয়ে নামাজে ঢুকবেন না', 'খালি পেটে বা অত্যন্ত ক্লান্ত অবস্থায় নামাজে দাঁড়াবেন না', 'তাড়াহুড়ো করে রুকু-সিজদা করবেন না'],
      dontsEn: ['Do not bring the phone into prayer', 'Avoid praying while very hungry or exhausted', 'Do not rush the bowing and prostration'],
    },
    practice: {
      howToBn: 'খুশু কোনো একক কৌশল নয়; প্রস্তুতি, অর্থ বোঝা, ধীরগতি ও আল্লাহর সামনে দাঁড়ানোর অনুভূতি — এই চারটি মিলে গড়ে ওঠে।',
      howToEn: 'Khushu is not one technique: preparation, understanding, slowness and the sense of standing before Allah together build it.',
      stepsBn: ['নামাজের আগে ২ মিনিট চুপচাপ বসুন ও মৃত্যুর কথা স্মরণ করুন', 'প্রতিটি আরবি শব্দের অর্থ মনে করুন', 'রুকু-সিজদায় কমপক্ষে ৩ বার তাসবিহ পড়ুন', 'সিজদায় নিজের প্রয়োজন আল্লাহকে বলুন', 'সালাম ফেরানোর আগে চুপচাপ বসে যিকির করুন'],
      stepsEn: ['Sit quietly for two minutes before prayer and recall death', 'Recall the meaning of each Arabic phrase', 'Say the tasbih at least three times in ruku and sujud', 'Speak your needs to Allah in sujud', 'Sit calmly in dhikr before the closing salam'],
      duasBn: [
        { title: 'নামাজের শুরু', arabic: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ', transliteration: 'সুবহানাকা আল্লাহুম্মা ওয়া বিহামদিকা', meaning: 'হে আল্লাহ, আপনার প্রশংসাসহ পবিত্রতা ঘোষণা করি।', ref: 'আবু দাউদ ৭৭৫' },
      ],
      mistakesBn: [
        { mistake: 'দ্রুত নামাজ শেষ করে বেরিয়ে যাওয়া', correction: 'প্রতিটি রুকনে অন্তত একবার তাসবিহ পরিমাণ থামা ওয়াজিব — তাড়াহুড়ো নামাজ নষ্ট করে।' },
        { mistake: 'নামাজে ফোনের নোটিফিকেশন', correction: 'নামাজের আগে ফোন সাইলেন্ট করুন; মনোযোগ আল্লাহর প্রতি ফেরানোই খুশুর ভিত্তি।' },
      ],
      mistakesEn: [
        { mistake: 'Finishing prayer hastily', correction: 'Pausing at each pillar for at least one tasbih is required; haste spoils the prayer.' },
        { mistake: 'Phone notifications during prayer', correction: 'Silence the phone before prayer; turning attention to Allah is the basis of khushu.' },
      ],
      faqs: [
        { qBn: 'মনোযোগ না থাকলে নামাজ আবার পড়তে হবে?', aBn: 'না; তবে বারবার অমনোযোগ হলে নামাজের পদ্ধতি ও প্রস্তুতি সংশোধন করা জরুরি।', qEn: 'Must I repeat the prayer if I lose focus?', aEn: 'No, but repeated distraction calls for correcting preparation and method.' },
        { qBn: 'খুশু বাড়ানোর সবচেয়ে সহজ উপায়?', aBn: 'ধীরে পড়া ও প্রতিটি আরবি শব্দের অর্থ মনে করা।', qEn: 'Easiest way to increase khushu?', aEn: 'Slow down and recall the meaning of each phrase.' },
      ],
      masailBn: ['খুশুর জন্য নামাজ দীর্ঘ করা জরুরি নয়; গুণই মুখ্য।', 'শিশু কাঁদলে নামাজ সংক্ষিপ্ত করা সুন্নত।', 'নামাজে হাই আসলে মুখ ঢেকে রাখা মুস্তাহাব।'],
      masailEn: ['Long prayer is not required for khushu; quality matters.', 'Shortening prayer if a child cries is Sunnah.', 'Covering the mouth when yawning in prayer is recommended.'],
    },
    salafNotes: [
      { sourceBn: 'হাসান বসরি (রহ.)', sourceEn: 'Hasan al-Basri', summaryBn: '“নামাজ হলো দেহের ইবাদত ও অন্তরের আমানত; যার অন্তর উপস্থিত নয়, তার নামাজ পূর্ণ নয়।”', summaryEn: '“Prayer is worship of the body and a trust of the heart; where the heart is absent, prayer is incomplete.”', reference: 'যুহদ গ্রন্থসমূহ' },
    ],
    summaryBn:
      'খুশু নামাজের প্রাণ। প্রস্তুতি, অর্থ বোঝা, ধীরগতি ও আল্লাহর সামনে দাঁড়ানোর অনুভূতি — এই চারটি অভ্যাস গড়ে তুললে নামাজ কষ্টের বদলে প্রশান্তির উৎস হয়ে ওঠে।',
    summaryEn:
      'Khushu is the life of prayer. Preparation, understanding, slowness and the sense of standing before Allah turn prayer from burden into comfort.',
    references: ['কুরআন ২৩:১-২, ২:৪৫', 'সহিহ বুখারি ৬৩১', 'সুনানে আবু দাউদ ৭৯৬', 'তাফসির ইবনে কাসির'],
    relatedSlugs: ['salah-pillars-rulings', 'dua-adab-qabul'],
    externalRoute: '/namaz',
  },
  {
    slug: 'quran-tajweed-basics',
    categoryId: 'quran',
    titleBn: 'তাজবীদের মৌলিক নিয়ম',
    titleEn: 'Tajweed: Essential Rules of Recitation',
    arabicTitle: 'أحكام التجويد الأساسية',
    subtitleBn: 'মাখরাজ, নুন সাকিন ও তানভিনের নিয়ম, মদ এবং তিলাওয়াতের আদব',
    subtitleEn: 'Points of articulation, rules of nun sakinah and tanween, madd, and etiquette of recitation',
    ...TAGS,
    audioSurahRef: 73,
    definitionBn:
      'তাজবীদ শব্দের অর্থ সুন্দর ও যথাযথ করা। পরিভাষায় প্রতিটি হরফকে তার মাখরাজ (উচ্চারণস্থল) ও সিফাত (গুণ) অনুযায়ী উচ্চারণ করা এবং মদ, গুন্নাহ ও অন্যান্য নিয়ম রক্ষা করা।',
    definitionEn:
      'Tajweed means to beautify and perfect. Technically it is pronouncing every letter from its articulation point (makhraj) with its qualities (sifat), observing the rules of madd, ghunnah and more.',
    importanceBn:
      'কুরআন তার নিজস্ব ভাষায় নাজিল হয়েছে; ভুল উচ্চারণ অর্থ পরিবর্তন করতে পারে। তাজবীদ শেখা ফরজে কিফায়া, আর প্রত্যেকের জন্য যতটুকু অর্থ বিকৃত না হয় ততটুকু শেখা কর্তব্য।',
    importanceEn:
      'The Qur’an was revealed in its own language; a wrong pronunciation can change the meaning. Learning tajweed is a communal obligation, and every individual must learn enough to avoid distorting meaning.',
    quranEvidences: [
      {
        ref: '73:4',
        surahNumber: 73,
        surahNameBn: 'সূরা আল-মুযযাম্মিল',
        surahNameEn: 'Al-Muzzammil',
        arabic: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
        transliterationBn: 'ওয়া রাত্তিলিল কুরআনা তারতীলা',
        translationBn: 'এবং কুরআন তিলাওয়াত করুন ধীরে ও স্পষ্টভাবে।',
        translationEn: 'And recite the Qur’an with measured recitation.',
        explanationBn: 'তারতীল অর্থ ধীরে, স্পষ্ট ও প্রতিটি হরফের হক আদায় করে পড়া — এটিই তাজবীদের মূল ভিত্তি।',
        explanationEn: 'Tartil means slow, clear recitation giving every letter its right — the foundation of tajweed.',
      },
      {
        ref: '16:98',
        surahNumber: 16,
        surahNameBn: 'সূরা আন-নাহল',
        surahNameEn: 'An-Nahl',
        arabic: 'فَإِذَا قَرَأْتَ الْقُرْآنَ فَاسْتَعِذْ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
        transliterationBn: 'ফাইযা কারাতাল কুরআনা ফাসতাইয বিস্লাহি মিনাশ শাইতানির রাজীম',
        translationBn: 'যখন কুরআন পড়বে, তখন বিতাড়িত শয়তান থেকে আল্লাহর আশ্রয় চাও।',
        translationEn: 'When you recite the Qur’an, seek refuge in Allah from the accursed Satan.',
        explanationBn: 'তিলাওয়াত শুরু করার আগে আউযু বিল্লাহ পড়া সুন্নত — এতে মনোযোগ ও হেফাজত নিশ্চিত হয়।',
        explanationEn: 'Saying a’udhu billah before recitation is Sunnah, securing focus and protection.',
      },
    ],
    hadithEvidences: [
      {
        bookBn: 'সহিহ বুখারি',
        bookEn: 'Sahih al-Bukhari',
        reference: 'হাদিস ৫০২৭',
        grade: 'sahih',
        gradeNoteBn: 'সহিহ',
        gradeNoteEn: 'Sahih',
        arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
        transliterationBn: 'খাইরুকুম মান তাআল্লামাল কুরআনা ওয়া আল্লামাহু',
        translationBn: 'তোমাদের মধ্যে সর্বোত্তম সে, যে কুরআন শেখে ও শেখায়।',
        translationEn: 'The best among you are those who learn the Qur’an and teach it.',
      },
      {
        bookBn: 'জামে তিরমিজি',
        bookEn: 'Jami’ at-Tirmidhi',
        reference: 'হাদিস ২৯১৯',
        grade: 'sahih',
        gradeNoteBn: 'সহিহ — আলবানি',
        gradeNoteEn: 'Sahih — al-Albani',
        arabic: 'الْمَاهِرُ بِالْقُرْآنِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ',
        transliterationBn: 'আল-মাহিরু বিল কুরআনি মাআস সাফারাতিল কিরামিল বারারাহ',
        translationBn: 'কুরআনে পারদর্শী ব্যক্তি সম্মানিত লেখক (ফেরেশতা) দের সাথে থাকবে।',
        translationEn: 'The one skilled in the Qur’an is with the noble, righteous scribes (angels).',
      },
    ],
    tafsirViews: [
      {
        workBn: 'তাফসির ইবনে কাসির',
        workEn: 'Tafsir Ibn Kathir',
        authorBn: 'ইমাম ইবনে কাসির',
        authorEn: 'Imam Ibn Kathir',
        verseRef: '73:4',
        summaryBn: 'তারতীল হলো প্রতিটি হরফ স্পষ্টভাবে উচ্চারণ করা, তাড়াহুড়ো না করা; সাহাবিরা ধীরে পড়তেন।',
        summaryEn: 'Tartil is clear articulation without haste; the Companions recited slowly.',
        referenceNote: 'তাফসির ইবনে কাসির, সূরা মুযযাম্মিল ৪',
      },
      {
        workBn: 'আল-ইতকান ফি উলুমিল কুরআন',
        workEn: 'Al-Itqan fi Ulum al-Qur’an',
        authorBn: 'ইমাম সুয়ুতি',
        authorEn: 'Imam al-Suyuti',
        verseRef: '73:4',
        summaryBn: 'সুয়ুতি তাজবীদের নিয়মাবলি ও কিরাআতের বৈচিত্র্যকে কুরআন বিজ্ঞানের অংশ হিসেবে বর্ণনা করেছেন।',
        summaryEn: 'Al-Suyuti treats tajweed and the variant recitations as part of Qur’anic sciences.',
        referenceNote: 'আল-ইতকান, নাওয়ু রাসমিল মুসহাফ',
      },
    ],
    fiqh: {
      shariRulingBn: 'তাজবীদ শেখা ফরজে কিফায়া; অর্থ বিকৃত হয় এমন ভুল এড়ানো প্রত্যেকের জন্য জরুরি।',
      shariRulingEn: 'Learning tajweed is a communal obligation; avoiding errors that distort meaning is required of everyone.',
      classifications: [
        { labelBn: 'নুন সাকিন ও তানভিনের ইযহার', labelEn: 'Izhar of nun sakinah', level: 'wajib', detailBn: 'হলকি হরফের আগে নুন স্পষ্ট উচ্চারণ।', detailEn: 'Pronounce nun clearly before throat letters.' },
        { labelBn: 'ইদগাম', labelEn: 'Idgham', level: 'wajib', detailBn: 'ইয়ারলামুন ও রা-এর আগে নুন মিলিয়ে পড়া।', detailEn: 'Merge nun into yarmalun letters and ra.' },
        { labelBn: 'ইকলাব', labelEn: 'Iqlab', level: 'wajib', detailBn: 'বা-এর আগে নুন মীমে রূপান্তর ও গুন্নাহ।', detailEn: 'Convert nun to mim with ghunnah before ba.' },
        { labelBn: 'ইখফা', labelEn: 'Ikhfa', level: 'wajib', detailBn: 'বাকি ১৫ হরফের আগে নুন আংশিক লুকিয়ে গুন্নাহসহ পড়া।', detailEn: 'Hide nun partially with ghunnah before the remaining fifteen letters.' },
      ],
      madhabOpinions: [
        { madhabBn: 'হানাফি', madhabEn: 'Hanafi', opinionBn: 'তিলাওয়াতে তারতীল ওয়াজিব; দ্রুত পড়ে হরফ গিলে ফেলা নিষিদ্ধ।', opinionEn: 'Tartil is obligatory; swallowing letters by rushing is prohibited.', evidenceBn: 'কুরআন ৭৩:৪', evidenceEn: 'Qur’an 73:4' },
        { madhabBn: 'শাফেঈ', madhabEn: 'Shafi’i', opinionBn: 'মাখরাজ ঠিক রাখা ফরজ; সুন্দর সুর মুস্তাহাব কিন্তু নিয়মের চেয়ে গুরুত্বপূর্ণ নয়।', opinionEn: 'Correct articulation is obligatory; beautifying the voice is recommended but secondary.', evidenceBn: 'বুখারি ৭৫৪', evidenceEn: 'Bukhari 754' },
        { madhabBn: 'মালিকি', madhabEn: 'Maliki', opinionBn: 'মদে তাবীয়ি (স্বাভাবিক ২ হারকাত) রক্ষা করা জরুরি।', opinionEn: 'Preserving the natural madd of two counts is required.', evidenceBn: 'কুরআন ২:২৩৮', evidenceEn: 'Qur’an 2:238' },
        { madhabBn: 'হাম্বলি', madhabEn: 'Hanbali', opinionBn: 'গুন্নাহ ও ইখফার নিয়ম যথাসম্ভব রক্ষা করা উত্তম।', opinionEn: 'Observing ghunnah and ikhfa as far as possible is best.', evidenceBn: 'তিরমিজি ২৯২৩', evidenceEn: 'Tirmidhi 2923' },
      ],
      differenceReasonBn: 'মতভেদ মূলত ওয়াজিব ও মুস্তাহাব স্তরের নির্ধারণে; মূল পাঠ শুদ্ধ রাখা সবাই একমত।',
      differenceReasonEn: 'Differences concern which rules are obligatory versus recommended; all agree the text must be preserved.',
      dosBn: ['আউযু ও বিসমিল্লাহ দিয়ে শুরু করুন', 'ধীরে পড়ুন ও প্রতিটি হরফ স্পষ্ট করুন', 'শিক্ষকের মুখ থেকে শুনে অনুশীলন করুন'],
      dosEn: ['Begin with a’udhu and basmalah', 'Recite slowly and clearly', 'Practise by listening to a teacher'],
      dontsBn: ['তাড়াহুড়ো করে হরফ মিলিয়ে ফেলবেন না', 'সুরের প্রতিযোগিতায় নিয়ম ভাঙবেন না', 'অশুদ্ধ উচ্চারণ নিয়ে বিতর্ক করবেন না'],
      dontsEn: ['Do not merge letters by rushing', 'Do not break rules for melodic competition', 'Do not argue over imperfect pronunciation'],
    },
    practice: {
      howToBn: 'প্রথমে মাখরাজ, তারপর নুন সাকিন ও মদের নিয়ম, শেষে সুর — এই ক্রমে অগ্রসর হওয়াই নিরাপদ।',
      howToEn: 'Start with articulation points, then nun sakinah and madd, and finally voice beautification.',
      stepsBn: ['প্রতিদিন ১০ মিনিট মাখরাজ অনুশীলন করুন', 'একজন যোগ্য শিক্ষকের কাছ থেকে সংশোধন নিন', 'একই আয়াত ধীরে তিনবার পড়ুন', 'নিজের তিলাওয়াত রেকর্ড করে তুলনা করুন', 'প্রতি সপ্তাহে একটি নতুন নিয়ম মুখস্থ করুন'],
      stepsEn: ['Practise articulation for ten minutes daily', 'Get correction from a qualified teacher', 'Recite the same verse slowly three times', 'Record yourself and compare', 'Memorise one new rule each week'],
      duasBn: [
        { title: 'জ্ঞান বৃদ্ধির দোয়া', arabic: 'رَبِّ زِدْنِي عِلْمًا', transliteration: 'রব্বি যিদনী ইলমা', meaning: 'হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।', ref: 'কুরআন ২০:১১৪' },
      ],
      mistakesBn: [
        { mistake: 'অর্থ না বুঝে অতি দ্রুত পড়া', correction: 'ধীরে পড়া ওয়াজিব; গতি নয়, শুদ্ধতা মুখ্য।' },
        { mistake: 'শিক্ষক ছাড়া নিজে নিজে নিয়ম অনুমান করা', correction: 'তাজবীদ শ্রবণনির্ভর বিদ্যা; যোগ্য শিক্ষকের সংশোধন অপরিহার্য।' },
      ],
      mistakesEn: [
        { mistake: 'Reciting very fast without understanding', correction: 'Slow recitation is required; accuracy matters more than speed.' },
        { mistake: 'Guessing rules without a teacher', correction: 'Tajweed is an auditory science; correction from a qualified teacher is essential.' },
      ],
      faqs: [
        { qBn: 'তাজবীদ না জেনে কুরআন পড়া যাবে?', aBn: 'পড়া যাবে, তবে ভুল সংশোধনের চেষ্টা করা কর্তব্য; অজ্ঞতার ভুল ক্ষমাযোগ্য।', qEn: 'Can I recite without tajweed?', aEn: 'Yes, but you must strive to correct errors; mistakes from ignorance are excused.' },
        { qBn: 'মদ কত প্রকার?', aBn: 'মূলত দুই ভাগ: মদে তাবীয়ি (স্বাভাবিক, ২ হারকাত) ও মদে ফরয়ি (হামজা বা সুকুনের কারণে ৪-৬ হারকাত)।', qEn: 'How many types of madd?', aEn: 'Two main types: natural madd (two counts) and secondary madd (four to six counts due to hamzah or sukun).' },
      ],
      masailBn: ['মুসহাফ স্পর্শ করে পড়ার সময় অজু থাকা মুস্তাহাব।', 'কুরআন শুনলে মনোযোগ দেওয়া কর্তব্য।', 'তিলাওয়াতের সিজদার আয়াত পড়লে সিজদা সুন্নত।'],
      masailEn: ['Wudu is recommended when touching the mushaf.', 'Listening attentively to recitation is required.', 'Prostration is Sunnah on reaching a verse of sajdah.'],
    },
    salafNotes: [
      { sourceBn: 'আলী (রা.)', sourceEn: 'Ali (RA)', summaryBn: 'তিনি তারতীলকে ব্যাখ্যা করেছেন — হরফগুলো স্পষ্ট উচ্চারণ করা এবং তাড়াহুড়ো না করা।', summaryEn: 'He explained tartil as clear articulation of letters without haste.', reference: 'তাফসির তাবারী' },
    ],
    summaryBn:
      'তাজবীদ মানে ধীরে, স্পষ্ট ও নিয়ম মেনে পড়া। মাখরাজ, নুন সাকিন ও তানভিনের চার নিয়ম এবং মদ — এই তিনটি ভিত্তি আয়ত্ত করলে তিলাওয়াত শুদ্ধ ও সুন্দর হয়ে ওঠে।',
    summaryEn:
      'Tajweed means slow, clear recitation by the rules. Mastering articulation, the four rules of nun sakinah and tanween, and madd makes recitation sound and accurate.',
    references: ['কুরআন ৭৩:৪, ১৬:৯৮', 'সহিহ বুখারি ৫০২৭', 'জামে তিরমিজি ২৯১৯', 'আল-ইতকান ফি উলুমিল কুরআন'],
    relatedSlugs: ['surah-fatihah-tafsir', 'daily-sunnah-routine'],
    externalRoute: '/quran',
  },
];

export const ENCYCLOPEDIA_ARTICLES_PART4: EncyclopediaArticle[] = SEEDS.map(withExplanations);
