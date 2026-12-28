export interface KalimaItem {
  id: string;
  number: number;
  titleBn: string;
  titleEn: string;
  arabic: string;
  transliterationBn: string;
  meaningBn: string;
  meaningEn: string;
  noteBn: string;
  noteEn: string;
}

export interface AzanLine {
  arabic: string;
  transliterationBn: string;
  meaningBn: string;
  replyArabic: string;
  replyBn: string;
  countLabel: string;
  onlyFajr?: boolean;
  onlyIqamat?: boolean;
}

export interface BasicTopic {
  id: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  pointsBn: string[];
  pointsEn: string[];
  noteBn?: string;
  noteEn?: string;
}

export const SIX_KALIMAS: KalimaItem[] = [
  {
    id: 'kalima-1',
    number: 1,
    titleBn: 'কালেমা তাইয়্যেবা (পবিত্র বাক্য)',
    titleEn: 'First Kalima — Tayyibah (Word of Purity)',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    transliterationBn: 'লা ইলাহা ইল্লাল্লাহু মুহাম্মাদুর রাসূলুল্লাহ।',
    meaningBn: 'আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই; মুহাম্মাদ (সা.) আল্লাহর রাসূল।',
    meaningEn: 'There is no deity worthy of worship except Allah; Muhammad (peace be upon him) is the Messenger of Allah.',
    noteBn: 'তাওহীদ ও রিসালাতের মূল স্বীকারোক্তি। হাদিসে ‘লা ইলাহা ইল্লাল্লাহ’-কে সর্বোত্তম জিকির বলা হয়েছে (তিরমিযী)।',
    noteEn: 'The core declaration of Tawhid and prophethood.',
  },
  {
    id: 'kalima-2',
    number: 2,
    titleBn: 'কালেমা শাহাদাত (সাক্ষ্য বাক্য)',
    titleEn: 'Second Kalima — Shahadah (Testimony of Faith)',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliterationBn: 'আশহাদু আল লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু।',
    meaningBn: 'আমি সাক্ষ্য দিচ্ছি যে, আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই; তিনি এক, তাঁর কোনো শরিক নেই। আমি আরও সাক্ষ্য দিচ্ছি যে, মুহাম্মাদ (সা.) তাঁর বান্দা ও রাসূল।',
    meaningEn: 'I bear witness that there is no deity worthy of worship except Allah, alone without partner; and I bear witness that Muhammad is His servant and Messenger.',
    noteBn: 'ইসলামে প্রবেশের এবং তাশাহহুদে সাক্ষ্য দেওয়ার প্রধান বাক্য (সহিহ মুসলিম)।',
    noteEn: 'The foundational testimony of entering Islam and reciting in Tashahhud (Sahih Muslim).',
  },
  {
    id: 'kalima-3',
    number: 3,
    titleBn: 'কালেমা তামজীদ (মহিমা ও প্রশংসার বাক্য)',
    titleEn: 'Third Kalima — Tamjeed (Glorification)',
    arabic: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    transliterationBn: 'সুবহানাল্লাহি ওয়ালহামদু লিল্লাহি ওয়া লা ইলাহা ইল্লাল্লাহু ওয়াল্লাহু আকবার, ওয়া লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহিল আলিয়্যিল আযীম।',
    meaningBn: 'আল্লাহ পবিত্র, সব প্রশংসা আল্লাহর, আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই, আল্লাহ সর্বশ্রেষ্ঠ; এবং সুউচ্চ ও মহান আল্লাহ ছাড়া কোনো শক্তি ও সামর্থ্য নেই।',
    meaningEn: 'Glory be to Allah, all praise is due to Allah, there is no deity except Allah, Allah is the Greatest; and there is no power nor strength except through Allah, the Most High, the Most Great.',
    noteBn: 'সহিহ মুসলিমে বর্ণিত আল্লাহর নিকট অতি প্রিয় চারটি বাক্যের সাথে হাওকালা যুক্ত রূপ।',
    noteEn: 'Combines the four beloved words of remembrance in Sahih Muslim with Hawqalah.',
  },
  {
    id: 'kalima-4',
    number: 4,
    titleBn: 'কালেমা তাওহীদ (একত্ববাদের ঘোষণা)',
    titleEn: 'Fourth Kalima — Tawheed (Oneness of Allah)',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ حَيٌّ لَا يَمُوتُ أَبَدًا أَبَدًا، ذُو الْجَلَالِ وَالْإِكْرَامِ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliterationBn: 'লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু, ইউহয়ী ওয়া ইউমীতু, ওয়া হুয়া হাইয়্যুল লা ইয়ামূতু আবাদান আবাদা; যুল জালালি ওয়াল ইকরাম, বিয়াদিহিল খাইর, ওয়া হুয়া আলা কুল্লি শাইয়িন কাদীর।',
    meaningBn: 'আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই, তিনি এক, তাঁর কোনো শরিক নেই। রাজত্ব ও প্রশংসা তাঁরই। তিনি জীবন দান করেন ও মৃত্যু ঘটান। তিনি চিরঞ্জীব, কখনো মৃত্যুবরণ করবেন না। তিনি মহিমাময় ও সম্মানিত। সকল কল্যাণ তাঁরই হাতে এবং তিনি সর্ববিষয়ে শক্তিমান।',
    meaningEn: 'None has the right to be worshipped except Allah alone, without partner. To Him belongs dominion and praise. He gives life and causes death, He is Ever-Living and never dies, Possessor of Majesty and Honor. In His hand is all good, and He is capable of all things.',
    noteBn: 'দক্ষিণ এশিয়ার প্রচলিত শিক্ষাক্রমে চার নম্বর কালেমা হিসেবে পরিচিত (এর মূল অংশ ‘লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু...’ সহিহ বুখারি ও মুসলিমে বর্ণিত)।',
    noteEn: 'Traditional South Asian compilation built on the authentic Tahleel narrated in Bukhari and Muslim.',
  },
  {
    id: 'kalima-5',
    number: 5,
    titleBn: 'কালেমা রদ্দে কুফর (কুফর প্রত্যাখ্যানের দোয়া)',
    titleEn: 'Fifth Kalima — Radde Kufr (Rejection of Disbelief)',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ أَنْ أُشْرِكَ بِكَ شَيْئًا وَأَنَا أَعْلَمُ بِهِ، وَأَسْتَغْفِرُكَ لِمَا لَا أَعْلَمُ بِهِ',
    transliterationBn: 'আল্লাহুম্মা ইন্নী আঊযু বিকা মিন আন উশরিকা বিকা শাইআন ওয়া আনা আ‘লামু বিহী, ওয়া আসতাগফিরুকা লিমা লা আ‘লামু বিহী।',
    meaningBn: 'হে আল্লাহ! আমি জেনে-বুঝে আপনার সাথে কোনো কিছুকে শরিক করা থেকে আপনার আশ্রয় চাই এবং অজান্তে হয়ে যাওয়া ভুলের জন্য আপনার কাছে ক্ষমা চাই।',
    meaningEn: 'O Allah, I seek refuge in You from knowingly associating anything with You, and I seek Your forgiveness for what I do not know.',
    noteBn: 'উপমহাদেশে ‘রদ্দে কুফর’ এর দীর্ঘ পাঠ প্রচলিত আছে; তবে উপর্যুক্ত শিরক থেকে আশ্রয়ের মূল বাক্যটি মুসনাদে আহমাদ ও আদাবুল মুফরাদে সহিহ সনদে বর্ণিত।',
    noteEn: 'Note: The concise refuge-from-shirk supplication above is authentically narrated in Musnad Ahmad and Al-Adab Al-Mufrad.',
  },
  {
    id: 'kalima-6',
    number: 6,
    titleBn: 'কালেমা ইস্তিগফার (ক্ষমা প্রার্থনা)',
    titleEn: 'Sixth Kalima — Istighfar (Seeking Forgiveness)',
    arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ أَذْنَبْتُهُ عَمْدًا أَوْ خَطَأً، سِرًّا أَوْ عَلَانِيَةً، وَأَتُوبُ إِلَيْهِ',
    transliterationBn: 'আসতাগফিরুল্লাহা রাব্বী মিন কুল্লি যাম্বিন আযনাবতুহু আমদান আও খাতাআন, সিররান আও আলানিয়াতান, ওয়া আতূবু ইলাইহ।',
    meaningBn: 'আমি আমার প্রতিপালক আল্লাহর নিকট ইচ্ছাকৃত বা অনিচ্ছাকৃত, গোপনে বা প্রকাশ্যে কৃত সকল গুনাহ থেকে ক্ষমা প্রার্থনা করছি এবং তাঁরই দিকে ফিরে আসছি (তাওবা করছি)।',
    meaningEn: 'I seek forgiveness from Allah, my Lord, for every sin I have committed knowingly or mistakenly, secretly or openly, and I turn to Him in repentance.',
    noteBn: 'ইস্তিগফারের ক্ষেত্রে হাদিসে বর্ণিত সর্বোত্তম দোয়া হলো ‘সাইয়্যিদুল ইস্তিগফার’ (দোয়া বিভাগে সংযুক্ত)।',
    noteEn: 'For the highest Prophetic formula of forgiveness, see Sayyidul Istighfar in the Duas section.',
  },
];

export const IMAN_ISLAM_TOPICS: BasicTopic[] = [
  {
    id: 'pillars-islam',
    titleBn: 'ইসলামের পাঁচটি স্তম্ভ (আরকানুল ইসলাম)',
    titleEn: 'The Five Pillars of Islam',
    summaryBn: 'সহিহ বুখারি ও মুসলিমে (হাদিসে জিবরীল) বর্ণিত ইসলামের পাঁচটি মৌলিক ভিত্তি।',
    summaryEn: 'The five core practices of Islam narrated in Sahih Bukhari and Muslim.',
    pointsBn: [
      '১. শাহাদাত (কালেমা): আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই এবং মুহাম্মাদ (সা.) তাঁর রাসূল—এ সাক্ষ্য দেওয়া।',
      '২. সালাত (নামাজ): প্রতিদিন পাঁচ ওয়াক্ত ফরজ নামাজ যথাযথভাবে আদায় করা।',
      '৩. যাকাত: নিসাব পরিমাণ সম্পদের মালিক হলে বছরান্তে ২.৫% যাকাত আদায় করা।',
      '৪. সাওম (রোজা): রমজান মাসে সুবহে সাদিক থেকে সূর্যাস্ত পর্যন্ত রোজা রাখা।',
      '৫. হজ: শারীরিক ও আর্থিকভাবে সামর্থ্যবান হলে জীবনে একবার পবিত্র কাবায় হজ পালন করা।',
    ],
    pointsEn: [
      '1. Shahadah: Bearing witness that none is worthy of worship but Allah and Muhammad ﷺ is His Messenger.',
      '2. Salah: Establishing the five daily obligatory prayers.',
      '3. Zakat: Giving the obligatory charity (2.5%) when eligible wealth reaches Nisab for a lunar year.',
      '4. Sawm: Fasting during the month of Ramadan.',
      '5. Hajj: Performing pilgrimage to Makkah once in a lifetime if able.',
    ],
  },
  {
    id: 'pillars-iman',
    titleBn: 'ঈমানের ছয়টি রুকন (আরকানুল ঈমান)',
    titleEn: 'The Six Articles of Faith (Iman)',
    summaryBn: 'অন্তরে দৃঢ় বিশ্বাস, মুখে স্বীকারোক্তি ও কর্মের মাধ্যমে বাস্তব প্রকাশই হলো ঈমান।',
    summaryEn: 'The six foundational beliefs of a Muslim narrated in the Hadith of Jibril.',
    pointsBn: [
      '১. আল্লাহর প্রতি ঈমান: তাঁর সত্তা, রবুবিয়্যাত, উলুহিয়্যাত ও সুন্দর নাম-গুণাবলির প্রতি অবিচল বিশ্বাস।',
      '২. ফেরেশতাগণের প্রতি ঈমান: নূরের তৈরি আল্লাহর অনুগত সৃষ্টি (যেমন জিবরীল, মীকাঈল, ইসরাফীল ও মালাকুল মাউত)।',
      '৩. আসমানী কিতাবসমূহের প্রতি ঈমান: তাওরাত, যাবূর, ইঞ্জিল এবং সর্বশেষ ও অবিকৃত কিতাব আল-কুরআন।',
      '৪. নবী ও রাসূলগণের প্রতি ঈমান: আদম (আ.) থেকে সর্বশেষ নবী মুহাম্মাদ (সা.) পর্যন্ত সব নবী-রাসূলের প্রতি বিশ্বাস।',
      '৫. আখিরাত বা পরকালের প্রতি ঈমান: মৃত্যু, কবর, পুনরুত্থান, হিসাব, মীযান, জান্নাত ও জাহান্নামের প্রতি বিশ্বাস।',
      '৬. তাকদীরের (ভালো-মন্দের) প্রতি ঈমান: সবকিছুই আল্লাহর পূর্বজ্ঞান, লিখন, ইচ্ছা ও সৃষ্টির অধীন—এই দৃঢ় বিশ্বাস।',
    ],
    pointsEn: [
      '1. Belief in Allah — His oneness, lordship, exclusive right to worship, and Names & Attributes.',
      '2. Belief in the Angels created from light.',
      '3. Belief in the Divine Books (Torah, Zabur, Injil, and the final preserved Quran).',
      '4. Belief in the Prophets and Messengers from Adam to Muhammad ﷺ.',
      '5. Belief in the Last Day (resurrection, judgment, Paradise, and Hellfire).',
      '6. Belief in Divine Decree (Qadar), both good and difficult.',
    ],
  },
  {
    id: 'aqidah-summary',
    titleBn: 'আকিদা ও তাওহীদের মূলনীতি',
    titleEn: 'Core Aqidah & Tawhid',
    summaryBn: 'ইসলামের সকল ইবাদত ও আমল কবুল হওয়ার পূর্বশর্ত হলো বিশুদ্ধ আকিদা।',
    summaryEn: 'Sound creed (Aqidah) is the foundation upon which all acts of worship rest.',
    pointsBn: [
      'তাওহীদুর রবুবিয়্যাত: সৃষ্টি, রিযিক, জীবন-মৃত্যু ও পরিচালনায় একমাত্র আল্লাহই মালিক ও প্রতিপালক।',
      'তাওহীদুল উলুহিয়্যাত: ইবাদত, দোয়া, নযর, সিজদা, ভয় ও আশা একমাত্র আল্লাহর জন্যই নিবেদিত।',
      'তাওহীদুল আসমা ওয়াস সিফাত: কুরআন ও সহিহ সুন্নাহয় বর্ণিত আল্লাহর নাম ও গুণাবলিতে কোনো বিকৃতি বা সাদৃশ্য আরোপ ছাড়াই বিশ্বাস রাখা।',
      'শিরক থেকে বেঁচে থাকা: আল্লাহর সাথে কোনো ব্যক্তি, মাজার, তাবিজ বা সৃষ্টিকে সমকক্ষ করা বড় গুনাহ (সূরা লুকমান ৩১:১৩)।',
    ],
    pointsEn: [
      'Tawhid ar-Rububiyyah: Allah alone is Creator, Sustainer, and Controller.',
      'Tawhid al-Uluhiyyah: All worship, supplication, and devotion belong exclusively to Allah.',
      'Tawhid al-Asma was-Sifat: Affirming Allah’s revealed Names and Attributes without distortion.',
      'Avoiding Shirk: Never directing worship or ultimate reliance to any creation.',
    ],
  },
];

export const NAJASA_RULES: BasicTopic[] = [
  {
    id: 'najasa-types',
    titleBn: 'নাপাকি (নাজাসাত)-এর প্রকারভেদ ও পবিত্রতার বিধান',
    titleEn: 'Types of Impurity (Najasa) & Purification',
    summaryBn: 'হানাফি ফিকহ অনুযায়ী প্রকৃত নাপাকি (নাজাসাতে হাকীকিয়্যাহ) দুই প্রকার: গালীযা (ভারী) ও খাফীফা (হালকা)।',
    summaryEn: 'Summary of ritual impurities and how to purify body, clothes, and prayer spaces.',
    pointsBn: [
      'নাজাসাতে গালীযা (ভারী নাপাকি): মানুষের মল-মূত্র, প্রবাহিত রক্ত, পুঁজ, বমি (মুখ ভরে), মদ, হারাম পশুর মূত্র-পায়খানা ইত্যাদি।',
      'নাজাসাতে খাফীফা (হালকা নাপাকি): হালাল পশুর (গরু, ছাগল, ভেড়া) মূত্র ও হারাম পাখির বিষ্ঠা।',
      'পবিত্র করার নিয়ম: দৃশ্যমান নাপাকি হলে চিহ্ন ও গন্ধ দূর হওয়া পর্যন্ত পবিত্র পানি দিয়ে ধুতে হবে। অদৃশ্য নাপাকি হলে (যেমন শুকিয়ে যাওয়া প্রস্রাব) হানাফি মতে ৩ বার ধুয়ে প্রতিবার ভালোভাবে নিংড়ে নিতে হবে।',
      'কাপড়ে নাপাকি লাগলে শুধু ওই স্থান ধুলেই কাপড় পবিত্র হয়ে যায়; সম্পূর্ণ কাপড় ধোয়া বাধ্যতামূলক নয়।',
    ],
    pointsEn: [
      'Heavy impurity (Ghaliza): Human waste, flowing blood, pus, mouthful vomit, alcohol, etc.',
      'Light impurity (Khafifa): Urine of permissible animals (e.g., cows, goats) in Hanafi fiqh.',
      'Purification: Wash with pure water until visible trace/odor is gone; for invisible impurity, wash and wring 3 times (Hanafi view).',
      'Washing only the affected spot suffices; washing the entire garment is not mandatory.',
    ],
    noteBn: 'মতভেদ নোট: হালাল পশুর মূত্রের বিধান নিয়ে ইমামদের মধ্যে মতপার্থক্য রয়েছে (শাফিঈ/হাম্বলি মতে কিছু ক্ষেত্রে পবিত্র)। স্থানীয় নির্ভরযোগ্য আলেমের পরামর্শ নেওয়া উত্তম।',
    noteEn: 'Note: Classical schools differ on specific minor rulings (such as urine of permissible animals); consult a trusted local scholar when needed.',
  },
  {
    id: 'hukmi-purity',
    titleBn: 'হদসে আসগর ও হদসে আকবর (অদৃশ্য অপবিত্রতা)',
    titleEn: 'Minor & Major Ritual Impurity',
    summaryBn: 'শরীরে কোনো দৃশ্যমান ময়লা না থাকলেও বিশেষ অবস্থায় নামাজের জন্য পবিত্রতা ফরজ হয়।',
    summaryEn: 'When Wudu or Ghusl is required even if no visible dirt is present.',
    pointsBn: [
      'হদসে আসগর (ছোট অপবিত্রতা): ওযু ভঙ্গ হলে হয়; পবিত্র হতে অজু (বা অপারগতায় তায়াম্মুম) করা আবশ্যক।',
      'হদসে আকবর (বড় অপবিত্রতা): সহবাস, স্বপ্নদোষ, হায়েয বা নিফাসের পর হয়; পবিত্র হতে ফরজ গোসল আবশ্যক।',
      'পানি না থাকলে বা অসুস্থতার কারণে পানি ব্যবহারে ক্ষতির আশঙ্কা হলে তায়াম্মুমের মাধ্যমে পবিত্রতা অর্জন বৈধ।',
    ],
    pointsEn: [
      'Minor state (Hadath Asghar): Requires Wudu (or Tayammum if unable).',
      'Major state (Hadath Akbar): After marital relations, seminal emission, menstruation, or post-natal bleeding; requires Ghusl.',
      'If water is unavailable or harmful to health, Tayammum serves as a valid substitute.',
    ],
  },
];

export const AZAN_LINES: AzanLine[] = [
  {
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
    transliterationBn: 'আল্লাহু আকবার, আল্লাহু আকবার',
    meaningBn: 'আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ সর্বশ্রেষ্ঠ।',
    replyArabic: 'اللَّهُ أَكْبَرُ',
    replyBn: 'মুয়াজ্জিনের সাথে অনুরূপ বলা।',
    countLabel: '২ বার (আজানের শুরুতে ৪ বার)',
  },
  {
    arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliterationBn: 'আশহাদু আল লা ইলাহা ইল্লাল্লাহ',
    meaningBn: 'আমি সাক্ষ্য দিচ্ছি যে, আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই।',
    replyArabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
    replyBn: 'অনুরূপ জবাব দেওয়া।',
    countLabel: '২ বার',
  },
  {
    arabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    transliterationBn: 'আশহাদু আন্না মুহাম্মাদার রাসূলুল্লাহ',
    meaningBn: 'আমি সাক্ষ্য দিচ্ছি যে, মুহাম্মাদ (সা.) আল্লাহর রাসূল।',
    replyArabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    replyBn: 'অনুরূপ জবাব দেওয়া (দরূদও পড়া যায়)।',
    countLabel: '২ বার',
  },
  {
    arabic: 'حَيَّ عَلَى الصَّلَاةِ',
    transliterationBn: 'হাইয়া আলাস সালাহ',
    meaningBn: 'নামাজের দিকে এসো।',
    replyArabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    replyBn: '“লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ” বলা সুন্নাহ।',
    countLabel: '২ বার',
  },
  {
    arabic: 'حَيَّ عَلَى الْفَلَاحِ',
    transliterationBn: 'হাইয়া আলাল ফালাহ',
    meaningBn: 'কল্যাণ ও সফলতার দিকে এসো।',
    replyArabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    replyBn: '“লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ” বলা সুন্নাহ।',
    countLabel: '২ বার',
  },
  {
    arabic: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
    transliterationBn: 'আস-সালাতু খাইরুম মিনান নাওম',
    meaningBn: 'ঘুম থেকে নামাজ উত্তম।',
    replyArabic: 'صَدَقْتَ وَبَرَرْتَ',
    replyBn: 'শুধুমাত্র ফজরের আজানে বলতে হয় (জবাবে ‘সাদাকতা ওয়া বারারতা’ অথবা অনুরূপ বলা)।',
    countLabel: '২ বার (কেবল ফজরে)',
    onlyFajr: true,
  },
  {
    arabic: 'قَدْ قَامَتِ الصَّلَاةُ',
    transliterationBn: 'কাদ কামাতিস সালাহ',
    meaningBn: 'নিশ্চয়ই নামাজ শুরু হয়ে গেছে।',
    replyArabic: 'أَقَامَهَا اللَّهُ وَأَدَامَهَا',
    replyBn: 'শুধু ইকামতে বলা হয়; জবাবে “আকামাহাল্লাহু ওয়া আদামাহা” অথবা ‘আল্লাহু আকবার’ বলা যায়।',
    countLabel: '২ বার (কেবল ইকামতে)',
    onlyIqamat: true,
  },
  {
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ — لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliterationBn: 'আল্লাহু আকবার, আল্লাহু আকবার — লা ইলাহা ইল্লাল্লাহ',
    meaningBn: 'আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ ছাড়া কোনো সত্য ইলাহ নেই।',
    replyArabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    replyBn: 'অনুরূপ জবাব দিয়ে আজানের দোয়া পাঠ করা।',
    countLabel: 'শেষে ১ বার',
  },
];

export const AZAN_DUA = {
  arabic: 'اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
  transliterationBn: 'আল্লাহুম্মা রাব্বা হাযিহিদ দা‘ওয়াতিত তাম্মাতি ওয়াস সালাতিল কায়িমাতি, আতি মুহাম্মাদানিল ওয়াসীলাতা ওয়াল ফাদীলাতা, ওয়াব‘আসহু মাকামাম মাহমূদানিল্লাযী ওয়া‘আদতাহ।',
  meaningBn: 'হে আল্লাহ! এই পরিপূর্ণ আহ্বান ও প্রতিষ্ঠিত হতে যাওয়া নামাজের রব, মুহাম্মাদ (সা.)-কে ওয়াসীলা ও সর্বোচ্চ মর্যাদা দান করুন এবং তাঁকে সেই প্রশংসিত স্থানে পৌঁছে দিন, যার প্রতিশ্রুতি আপনি তাঁকে দিয়েছেন।',
  meaningEn: 'O Allah, Lord of this perfect call and established prayer, grant Muhammad Al-Wasilah and virtue, and raise him to the praised station You have promised him.',
  reference: 'সহিহ বুখারি ৬১৪',
};
