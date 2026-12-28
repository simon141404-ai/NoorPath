export interface ProductivePillar {
  id: string;
  labelBn: string;
  labelEn: string;
  titleBn: string;
  titleEn: string;
  introBn: string;
  introEn: string;
  items: Array<{ headingBn: string; headingEn: string; detailBn: string; detailEn: string; ref?: string }>;
}

export const PRODUCTIVE_PILLARS: ProductivePillar[] = [
  {
    id: 'routine',
    labelBn: 'দৈনন্দিন রুটিন',
    labelEn: 'Daily Routine',
    titleBn: 'ক. ফজর থেকে ঘুম পর্যন্ত আদর্শ মুসলিমের দৈনন্দিন রুটিন',
    titleEn: 'A. Sunnah Routine from Fajr to Sleep',
    introBn: 'নবীজি (সা.) দোয়া করেছেন: “হে আল্লাহ! আমার উম্মতের ভোরবেলায় বরকত দিন।” (আবু দাউদ ২৬০৬)। পাঁচ ওয়াক্ত নামাজকে কেন্দ্র করে পুরো দিন সাজালে জীবনে শান্তি ও উৎপাদনশীলতা আসে।',
    introEn: 'Anchor your entire day around the five daily prayers—beginning with the blessed early hours after Fajr.',
    items: [
      { headingBn: 'ভোর (তাহাজ্জুদ ও ফজর)', headingEn: 'Dawn (Tahajjud & Fajr)', detailBn: 'ফজরের আগে ২-৪ রাকাত তাহাজ্জুদ ও ইস্তিগফার; ফজর জামাতে আদায় করে সকালের জিকির ও ১০-২০ মিনিট কুরআন তিলাওয়াত।', detailEn: 'Brief Tahajjud, Fajr on time, morning Adhkar, and focused Quran reflection.', ref: 'আবু দাউদ ২৬০৬' },
      { headingBn: 'সকাল থেকে যোহর (ইলম ও কর্ম)', headingEn: 'Morning to Dhuhr', detailBn: 'দিনের সবচেয়ে গুরুত্বপূর্ণ গভীর কাজ (ডিপ ওয়ার্ক/অধ্যয়ন) সকালে শেষ করুন; সম্ভব হলে ২ রাকাত চাশত/দুহা।', detailEn: 'Reserve morning clarity for highest-priority learning or work; optional Duha prayer.' },
      { headingBn: 'দুপুর ও আসর (ভারসাম্য ও পরিবার)', headingEn: 'Dhuhr & Asr', detailBn: 'যোহরের পর সংক্ষিপ্ত কাইলূলা (দুপুরের বিশ্রাম, ১০-২০ মিনিট); আসরের পর সন্ধ্যার জিকির, ব্যায়াম ও পরিবারের সাথে সময়।', detailEn: 'Brief midday rest, Asr prayer, evening Adhkar, movement, and family time.' },
      { headingBn: 'মাগরিব থেকে এশা ও ঘুম', headingEn: 'Maghrib to Sleep', detailBn: 'মাগরিবের পর অপ্রয়োজনীয় স্ক্রিন কমিয়ে পরিবারে কথা বলা, বই পড়া; এশার পর ওযু করে সূরা মুলক, ৩ কুল, আয়াতুল কুরসি ও তাসবিহে ফাতিমি পড়ে দ্রুত ঘুম।', detailEn: 'Limit late-night screens; sleep in wudu after Surah Al-Mulk, Ayat al-Kursi, and Tasbih Fatimah.', ref: 'সহিহ বুখারি ৫০১৭' },
    ],
  },
  {
    id: 'time',
    labelBn: 'সময়ের ব্যবহার',
    labelEn: 'Time Mastery',
    titleBn: 'খ. সময়ের সঠিক ব্যবহার ও ডিজিটাল সংযম',
    titleEn: 'B. Time Stewardship & Digital Balance',
    introBn: 'সূরা আসরে আল্লাহ সময়ের কসম খেয়ে বলেছেন মানুষ ক্ষতিগ্রস্ত—ঈমান, সৎকর্ম, সত্য ও ধৈর্যের উপদেশ ছাড়া।',
    introEn: 'Allah swears by time (Al-‘Asr) to remind us every unguarded hour is irreplaceable.',
    items: [
      { headingBn: 'সময়ের অপচয় ও মোবাইল আসক্তি কমানো', headingEn: 'Taming Phone Distraction', detailBn: 'নামাজের পর প্রথম ৩০ মিনিট ও ঘুমের আগে ১ ঘণ্টা ফোন দূরে রাখুন; নোটিফিকেশন বন্ধ করে নির্দিষ্ট সময়ে বার্তা দেখুন।', detailEn: 'Keep phones away after Fajr and before sleep; batch notifications intentionally.' },
      { headingBn: 'অগ্রাধিকার নির্ধারণ (আওলাউইয়্যাত)', headingEn: 'Prioritization', detailBn: 'ফরজ ইবাদত → পিতামাতা/পরিবার → হালাল দায়িত্ব/অধ্যয়ন → সমাজসেবা → বিনোদন।', detailEn: 'Obligations → Family → Work/Study → Service → Rest.' },
      { headingBn: 'অলসতা দূর করার দোয়া ও কৌশল', headingEn: 'Overcoming Laziness', detailBn: 'সকাল-সন্ধ্যায় “আল্লাহুম্মা ইন্নি আউযু বিকা মিনাল আজযি ওয়াল কাসাল” পড়ুন এবং বড় কাজকে ২৫ মিনিটের ছোট ধাপে ভাগ করুন।', detailEn: 'Recite the Prophetic du’a against laziness and break large tasks into 25-minute blocks.', ref: 'সহিহ বুখারি ২৮২৩' },
      { headingBn: 'দৈনিক, সাপ্তাহিক ও মাসিক লক্ষ্য', headingEn: 'Planning Rhythm', detailBn: 'প্রতিদিন ৩টি প্রধান লক্ষ্য লিখুন; প্রতি জুমাবার সপ্তাহের হিসাব এবং মাসের শেষে আত্মমূল্যায়ন করুন।', detailEn: 'Set 3 daily anchors, review weekly on Friday, and reflect monthly.' },
    ],
  },
  {
    id: 'learning',
    labelBn: 'জ্ঞান ও আত্মউন্নয়ন',
    labelEn: 'Knowledge',
    titleBn: 'গ. জ্ঞান অর্জন, কুরআন-আরবি অধ্যয়ন ও দক্ষতা উন্নয়ন',
    titleEn: 'C. Lifelong Learning & Skill Development',
    introBn: '“জ্ঞান অর্জন করা প্রত্যেক মুসলিমের ওপর ফরজ।” (ইবনে মাজাহ ২২৪)। দ্বীনি জ্ঞান ও কল্যাণকর দুনিয়াবী দক্ষতা উভয়ই উম্মাহর শক্তি।',
    introEn: 'Combine sacred literacy (Quran, Hadith, Arabic) with world-class professional skills.',
    items: [
      { headingBn: 'কুরআন ও হাদিস অধ্যয়নের পদ্ধতি', headingEn: 'Quran & Hadith Method', detailBn: 'প্রতিদিন কমপক্ষে ১ পৃষ্ঠা অর্থ ও শব্দে শব্দে তাফসিরসহ পড়ুন; সপ্তাহে ২-৩টি সহিহ হাদিস (রিয়াদুস সালিহিন থেকে) বুঝে আমল করুন।', detailEn: 'Read at least one page daily with meaning; apply 2–3 Hadith weekly from Riyad as-Salihin.' },
      { headingBn: 'আরবি শেখার ধাপে ধাপে পরিকল্পনা', headingEn: 'Arabic Roadmap', detailBn: 'প্রথমে কুরআনের সবচেয়ে বেশি ব্যবহৃত ৩০০ শব্দ (নূরপথের শব্দে শব্দে অর্থ ব্যবহার করুন), তারপর ব্যাকরণের মূলনীতি ও ছোট সূরা বুঝে পড়া।', detailEn: 'Start with the top 300 Quranic words via NoorPath’s Word-by-Word view, then basic grammar.' },
      { headingBn: 'শিক্ষার্থীদের স্টাডি রুটিন ও মনোযোগ', headingEn: 'Student Focus Routine', detailBn: 'কুরআন/মুখস্থ করার সেরা সময় ফজরের পর; নিয়মিত নোট নেওয়া, রিভিশন এবং ভালো সঙ্গী নির্বাচন করুন।', detailEn: 'Use post-Fajr hours for memory-heavy study; keep concise notes and righteous peers.' },
      { headingBn: 'ইসলামিক ও সাধারণ বই পড়ার অভ্যাস', headingEn: 'Reading Habit', detailBn: 'মাসে অন্তত ১টি নির্ভরযোগ্য ইসলামিক বই (সীরাত, তাফসির বা আখলাক) এবং ১টি পেশাগত দক্ষতার বই শেষ করার লক্ষ্য নিন।', detailEn: 'Read one verified Islamic book and one craft/skill book every month.' },
    ],
  },
  {
    id: 'career',
    labelBn: 'হালাল উপার্জন',
    labelEn: 'Halal Career',
    titleBn: 'ঘ. হালাল উপার্জন, ব্যবসা ও পেশাগত জীবন',
    titleEn: 'D. Halal Livelihood, Business & Workplace Ethics',
    introBn: 'হালাল রিজিক অনুসন্ধান করা ইবাদত এবং ফরজের পর অন্যতম গুরুত্বপূর্ণ দায়িত্ব। সত্যবাদী ব্যবসায়ী কিয়ামতে নবী, সিদ্দিক ও শহীদদের সাথে থাকবেন (তিরমিজি ১২০৯)।',
    introEn: 'Honest, excellent work done with pure intention turns your entire career into worship.',
    items: [
      { headingBn: 'সুদ (রিবা) ও প্রতারণা থেকে মুক্তি', headingEn: 'Avoiding Riba & Fraud', detailBn: 'পণ্যের দোষ গোপন না করা, মিথ্যা বিজ্ঞাপন না দেওয়া, ওজনে পূর্ণ মাপ এবং সুদমুক্ত সঞ্চয়-বিনিয়োগ খোঁজা।', detailEn: 'Disclose defects transparently, fulfill weights/contracts, and steer clear of interest (Riba).', ref: 'আল-কুরআন ২:২৭৫' },
      { headingBn: 'কর্মক্ষেত্রে নামাজ ও আমানতদারিতা', headingEn: 'Workplace Salah & Integrity', detailBn: 'সময়মতো অফিসে আসা, কর্মঘণ্টা নষ্ট না করা, ঘুষ-স্বজনপ্রীতি বর্জন এবং নামাজের বিরতি সুশৃঙ্খলভাবে পালন করা।', detailEn: 'Respect employer hours, reject bribery, and keep Salah calm and timely.' },
      { headingBn: 'সম্পদ ব্যবস্থাপনা ও সামাজিক দান', headingEn: 'Wealth Stewardship', detailBn: 'অপচয়মুক্ত জীবন, নিয়মিত যাকাত ও আয়ের একটি অংশ (যেমন ২.৫%-১০%) স্থায়ী সদকায় ব্যয় করার অভ্যাস।', detailEn: 'Live modestly, automate Zakat, and fund sustainable community charity.' },
    ],
  },
  {
    id: 'family',
    labelBn: 'পরিবার ও সমাজ',
    labelEn: 'Family & Society',
    titleBn: 'ঙ. পরিবার, আত্মীয়তা ও সামাজিক দায়িত্ব',
    titleEn: 'E. Family Harmony & Social Responsibility',
    introBn: 'নবীজি (সা.) বলেন: “তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে তার পরিবারের কাছে সর্বোত্তম।” (তিরমিজি ৩৮৯৫)।',
    introEn: 'True excellence begins inside your home with mercy, fairness, and kinship.',
    items: [
      { headingBn: 'পিতা-মাতার অধিকার ও সেবা', headingEn: 'Honoring Parents', detailBn: 'তাঁদের সাথে নম্র সুরে কথা বলা, “উহ” না বলা, বৃদ্ধ বয়সে সময় দেওয়া এবং নিয়মিত তাঁদের জন্য দোয়া করা (১৭:২৩-২৪)।', detailEn: 'Speak gently, serve them proactively in old age, and pray for their mercy daily.' },
      { headingBn: 'স্বামী-স্ত্রীর ভালোবাসা ও সন্তান লালন-পালন', headingEn: 'Spouse & Parenting', detailBn: 'একে অপরের দোষ গোপন রাখা, ঘরের কাজে সহযোগিতা, এবং সন্তানদের শাসনের চেয়ে ভালোবাসা ও উত্তম উদাহরণ দিয়ে দ্বীন শেখানো।', detailEn: 'Nurture mercy, shared chores, and lead children by living example.' },
      { headingBn: 'প্রতিবেশী ও আত্মীয়তার সম্পর্ক', headingEn: 'Neighbors & Kinship', detailBn: 'প্রতিবেশীর খোঁজ নেওয়া, বিপদে পাশে দাঁড়ানো এবং অহংকার ভুলে আত্মীয়দের সাথে সম্পর্ক বজায় রাখা।', detailEn: 'Check on neighbors regardless of background and repair severed family ties.' },
    ],
  },
  {
    id: 'character',
    labelBn: 'চরিত্র ও আত্মশুদ্ধি',
    labelEn: 'Character',
    titleBn: 'চ. চরিত্র গঠন ও আত্মশুদ্ধি (তাযকিয়া)',
    titleEn: 'F. Character Building & Heart Purification',
    introBn: 'কিয়ামতের দিন মুমিনের পাল্লায় সবচেয়ে ভারী জিনিস হবে উত্তম চরিত্র (আবু দাউদ ৪৭৯৯)।',
    introEn: 'Noble character is the heaviest deed upon the scale on the Day of Judgment.',
    items: [
      { headingBn: 'তাকওয়া, ইখলাস, সবর ও শুকর', headingEn: 'Core Virtues', detailBn: 'কাজটি মানুষের দেখানোর জন্য নয়, আল্লাহর সন্তুষ্টির জন্য করা; কষ্টে সবর ও অর্জনে শুকরিয়া।', detailEn: 'Anchor every action to sincerity (Ikhlas), patience, and gratitude.' },
      { headingBn: 'গিবত, হিংসা ও মিথ্যা বর্জন', headingEn: 'Guarding the Tongue', detailBn: 'যার উপস্থিতিতে কথা বলতে লজ্জা লাগে তার অনুপস্থিতিতে তা বলা গিবত; কারো সফলতায় খুশি হয়ে বরকতের দোয়া করলে হিংসা দূর হয়।', detailEn: 'Refuse gossip; pray “Allahumma barik” to heal envy instantly.' },
      { headingBn: 'রাগ নিয়ন্ত্রণ ও তাওবা', headingEn: 'Anger & Tawbah', detailBn: 'রেগে গেলে “আউযু বিল্লাহ” বলুন, চুপ থাকুন, দাঁড়িয়ে থাকলে বসে পড়ুন এবং ওযু করুন; প্রতি রাতে ঘুমানোর আগে ইস্তিগফার করুন।', detailEn: 'Seek refuge, pause, sit down, make wudu—and end every night with sincere repentance.' },
    ],
  },
  {
    id: 'health',
    labelBn: 'স্বাস্থ্য ও পরিচ্ছন্নতা',
    labelEn: 'Health',
    titleBn: 'ছ. স্বাস্থ্য, শরীরচর্চা, ঘুম ও পরিচ্ছন্নতা',
    titleEn: 'G. Holistic Health, Fitness & Cleanliness',
    introBn: '“শক্তিশালী মুমিন দুর্বল মুমিনের চেয়ে আল্লাহর কাছে অধিক উত্তম ও প্রিয়, যদিও উভয়ের মাঝেই কল্যাণ আছে।” (সহিহ মুসলিম ২৬৬৪)।',
    introEn: 'Your body is an Amanah (trust) requiring clean food, restful sleep, hygiene, and regular exercise.',
    items: [
      { headingBn: 'সুন্নাহসম্মত পরিমিত খাদ্যাভ্যাস', headingEn: 'Mindful Eating', detailBn: 'পাকস্থলীর এক-তৃতীয়াংশ খাবার, এক-তৃতীয়াংশ পানি ও এক-তৃতীয়াংশ শ্বাস নেওয়ার জন্য রাখা; অতিরিক্ত চিনি ও অপচয় কমানো।', detailEn: 'Follow the prophetic 1/3 food, 1/3 water, 1/3 breath principle.' },
      { headingBn: 'ঘুম, শরীরচর্চা ও মানসিক প্রশান্তি', headingEn: 'Sleep & Movement', detailBn: 'রাতে তাড়াতাড়ি ঘুম (এশার পর), প্রতিদিন অন্তত ৩০ মিনিট হাঁটা/সাঁতার/ব্যায়াম এবং মানসিক চাপ কমাতে জিকির ও প্রকৃতির সান্নিধ্য।', detailEn: 'Prioritize early sleep, 30 min daily movement, dhikr, and moments outdoors.' },
    ],
  },
];

export const DAY30_DAILY_PROMPTS: string[] = [
  'প্রতিটি ফরজ নামাজ শান্তভাবে ও প্রথম ওয়াক্তে আদায় করুন।',
  'আজ অন্তত একজনের প্রতি কোনো স্বার্থ ছাড়া সদয় হোন।',
  'পিতা-মাতার জন্য বিশেষ দোয়া ও তাঁদের সাথে নম্রভাবে কথা বলুন।',
  'আজ সারা দিনে একবারও গিবত বা কটু কথা বলবেন না।',
  'সূরা ফাতিহার অর্থ শব্দে শব্দে পড়ে নামাজে প্রয়োগ করুন।',
  'অহংকার ভেঙে আজ আগে সালাম দিন ও মুচকি হাসুন।',
  'সপ্তাহ ১ পর্যালোচনা: কোন অভ্যাসটি সবচেয়ে সহজ ও কোনটি কঠিন ছিল?',
  'আজ ঘুমের আগে নিজের ১০টি নিয়ামতের জন্য আলহামদুলিল্লাহ বলুন।',
  'একটি অপ্রয়োজনীয় ফোনের অভ্যাস কমিয়ে সেই সময় বই পড়ুন।',
  'নিজ উপার্জন ও খরচে হালাল-হারামের হিসাব মিলিয়ে দেখুন।',
  'একজন পুরোনো আত্মীয় বা বন্ধুর খোঁজখবর নিন।',
  'রাগ উঠলে চুপ থেকে “আউযু বিল্লাহ” পড়ুন ও ওযু করুন।',
  'আজ ৩০ মিনিট দ্রুত হাঁটুন বা শরীরচর্চা করুন।',
  'সপ্তাহ ২ পর্যালোচনা: নামাজ ও কুরআনে ধারাবাহিকতা কতটা বেড়েছে?',
  'কোনো একটি ছোট সুন্নাহ (মিসওয়াক/ডান দিক থেকে শুরু) পুনর্জীবিত করুন।',
  'একজন এতিম বা অভাবী মানুষকে সামর্থ্য অনুযায়ী গোপনে দান করুন।',
  'সকাল-সন্ধ্যার জিকির (আয়াতুল কুরসি ও ৩ কুল) পূর্ণ মনোযোগে পড়ুন।',
  'একটি নতুন সূরা বা দোয়া মুখস্থ করার চেষ্টা শুরু করুন।',
  'পরিবারের ঘরের কাজে আজ নিজ থেকে হাত লাগান।',
  'ক্ষমা প্রার্থনা ও কারো প্রতি ক্ষোভ থাকলে মন থেকে ক্ষমা করে দিন।',
  'সপ্তাহ ৩ পর্যালোচনা: আপনার চরিত্র ও সময়ের ব্যবহারে কী পরিবর্তন এসেছে?',
  'কোনো এক নবীর জীবনী পড়ে তার একটি গুণ নিজের জীবনে ধারণ করুন।',
  'আজকে একজন সাহাবি বা সাহাবিয়ার ত্যাগের গল্প পরিবারকে শোনান।',
  'রাতের ইবাদতে (তাহাজ্জুদ বা দীর্ঘ বিতর) অন্তত ১০ মিনিট ব্যয় করুন।',
  'কাজের টেবিল, কক্ষ ও পোশাক পরিচ্ছন্ন রাখুন—পরিচ্ছন্নতা ঈমানের অঙ্গ।',
  'অপচয় রোধ করুন: পানি, বিদ্যুৎ ও খাবারের হিসাব রাখুন।',
  'মৃত্যু ও আখিরাত স্মরণ করে আন্তরিক তাওবা ও ইস্তিগফার করুন।',
  'সপ্তাহ ৪ পর্যালোচনা: পরবর্তী মাসের জন্য ৩টি স্থায়ী অভ্যাস বেছে নিন।',
  'নিজের জীবনের দীর্ঘমেয়াদী ইসলামিক ও পেশাগত লক্ষ্য লিখে ফেলুন।',
  'আলহামদুলিল্লাহ! ৩০ দিন সম্পন্ন করার শুকরিয়া আদায় করুন ও ধারাবাহিকতা ধরে রাখুন।',
];

export const DAY30_CHECK_KEYS: Array<{ key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'quran' | 'dhikr' | 'hadith' | 'goodDeed' | 'habitGuard' | 'muhasaba'; bn: string; en: string }> = [
  { key: 'fajr', bn: 'ফজর', en: 'Fajr' },
  { key: 'dhuhr', bn: 'যোহর', en: 'Dhuhr' },
  { key: 'asr', bn: 'আসর', en: 'Asr' },
  { key: 'maghrib', bn: 'মাগরিব', en: 'Maghrib' },
  { key: 'isha', bn: 'এশা', en: 'Isha' },
  { key: 'quran', bn: 'কুরআন লক্ষ্য', en: 'Quran Goal' },
  { key: 'dhikr', bn: 'জিকির ও দোয়া', en: 'Dhikr & Dua' },
  { key: 'hadith', bn: '১টি হাদিস পাঠ', en: 'Daily Hadith' },
  { key: 'goodDeed', bn: '১টি ভালো কাজ', en: 'Good Deed' },
  { key: 'habitGuard', bn: 'খারাপ অভ্যাস ত্যাগ', en: 'Habit Guard' },
  { key: 'muhasaba', bn: 'আত্মপর্যালোচনা', en: 'Muhasaba' },
];
