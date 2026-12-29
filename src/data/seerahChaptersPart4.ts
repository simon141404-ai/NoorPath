import type { SeerahChapter } from '../types';

/** Chapters 22–28: Khandaq through the Prophet’s passing. */
export const SEERAH_CHAPTERS_PART4: SeerahChapter[] = [
  {
    id: 'khandaq',
    number: 22,
    titleBn: 'খন্দক (আহযাব) যুদ্ধ — সম্মিলিত শত্রুর অবরোধ',
    titleEn: 'The Battle of the Trench',
    spanBn: '৫ হিজরি (৬২৭ খ্রি.)',
    spanEn: '5 AH (627 CE)',
    introBn:
      'আরবের প্রায় সব গোত্র একজোট হয়ে মদীনাকে অবরোধ করে; নবীজি সালমান ফারসি (রা.)-এর পরামর্শে শহরের চারপাশে খন্দক (পরিখা) খনন করেন।',
    introEn:
      'Arabia’s tribes besieged Madinah; on Salman al-Farisi’s advice, a trench was dug around the city.',
    events: [
      {
        id: 'trench-digging',
        periodBn: '৫ হিজরি',
        periodEn: '5 AH',
        titleBn: 'পরিখা খনন ও মুজিযার নিদর্শন',
        titleEn: 'Digging the Trench',
        summaryBn:
          '১০,০০০ শত্রুর মুখে ৩,০০০ সাহাবি ৬ দিনে পরিখা খনন করেন; শীত ও ক্ষুধার মধ্যে নবীজির দুআয় খাবার বরকত লাভ করে।',
        summaryEn:
          'Three thousand companions dug the trench in six days against ten thousand enemies.',
        detailsBn: [
          'সালমান ফারসি (রা.) পরিখা খননের পরামর্শ দেন — এটি আরবের যুদ্ধকৌশলে নতুন, পারস্য থেকে আসা ধারণা।',
          'খননের সময় নবীজির হাতে খাবার অলৌকিকভাবে বরকত লাভ করে — জাবির (রা.)-এর সামান্য আটার রুটি হাজার মানুষের জন্য যথেষ্ট হয়।',
          'নবীজি পরিখা খননের সময় ভবিষ্যদ্বাণী করেন যে মুসলিমরা পারস্য ও রোমের রাজধানী জয় করবে।',
          'শত্রুরা প্রায় এক মাস অবরোধ করে রাখে, কিন্তু পরিখা অতিক্রম করতে ব্যর্থ হয়।',
        ],
        detailsEn: [
          'Salman al-Farisi proposed the trench, a Persian tactic new to Arabia.',
          'Food was miraculously blessed during the digging.',
          'The Prophet foretold the conquest of Persia and Rome.',
        ],
        lessonsBn:
          'পরামর্শ ও নতুন কৌশল গ্রহণ ইসলামের নীতি; বুদ্ধিমত্তা ও পরিশ্রম একসাথে কাজ করলে বড় সংকটও জয় করা যায়।',
        lessonsEn:
          'Islam embraces consultation and new strategies; wisdom and hard work overcome great crises.',
        citations: ['সহিহ বুখারি ৪১০৬', 'সীরাতে ইবনে হিশাম ৩/২২৫', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'ahzab-defeat',
        periodBn: '৫ হিজরি',
        periodEn: '5 AH',
        titleBn: 'আহযাবের পরাজয় ও আল্লাহর সাহায্য',
        titleEn: 'The Confederates’ Defeat',
        summaryBn:
          'ঠান্ডা, ঝড় ও ফেরেশতাদের মাধ্যমে আল্লাহ শত্রুবাহিনীকে ছিন্নভিন্ন করেন; কুরআন এই যুদ্ধকে “আল্লাহই যথেষ্ট” বলে ঘোষণা করে।',
        summaryEn:
          'Cold, storm and angels scattered the confederates; the Quran calls it Allah’s sufficient help.',
        detailsBn: [
          'কুরআন বলে: “তোমরা তাদের দেখেছ, যখন তারা তোমাদের উপরে এসেছিল পূর্ব ও পশ্চিম থেকে; তখন চোখ ঘুরছিল, হৃদয় কণ্ঠে এসে গিয়েছিল” (৩৩:১০)।',
          'আল্লাহ ঝড় ও ঠান্ডা পাঠিয়ে শত্রুর তাঁবু উল্টে দেন এবং তাদের মধ্যে বিভেদ সৃষ্টি করেন।',
          'হুদাইফা (রা.)-এর বর্ণনায় নবীজি শত্রুশিবিরে গিয়ে গোয়েন্দাগিরি করেন — আল্লাহ তাঁকে অদৃশ্য রাখেন।',
          'এই যুদ্ধে মুসলিমরা সামরিকভাবে সংখ্যায় কম হলেও কৌশল ও ঈমানে জয়ী হন।',
        ],
        detailsEn: [
          'Quran 33:10 describes the fear of that night.',
          'Allah sent a storm that scattered the besiegers.',
          'The Prophet himself scouted the enemy camp unseen.',
        ],
        lessonsBn:
          'আল্লাহর সাহায্য আসে ধৈর্য ও প্রস্তুতির সাথে; সংকটের সময় দুআ ও ঐক্যই মুমিনের হাতিয়ার।',
        lessonsEn:
          'Allah’s help follows patience and preparation; prayer and unity are the believer’s weapons in crisis.',
        citations: ['সূরা আল-আহযাব ৩৩:৯–২৫', 'সহিহ বুখারি ৪১০৪', 'সীরাতে ইবনে হিশাম ৩/২৬৩'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'hudaybiyyah',
    number: 23,
    titleBn: 'হুদায়বিয়ার সন্ধি ও বাইআতুর রিদওয়ান',
    titleEn: 'Treaty of Hudaybiyyah & the Pledge of Ridwan',
    spanBn: '৬ হিজরি (৬২৮ খ্রি.)',
    spanEn: '6 AH (628 CE)',
    introBn:
      'উমরাহর উদ্দেশ্যে রওনা হয়ে মক্কার কাছে হুদায়বিয়ায় থামতে হয়; কুরাইশদের সাথে দশ বছরের সন্ধি হয় — যা কুরআনে “স্পষ্ট বিজয়”।',
    introEn:
      'Stopped at Hudaybiyyah on the way to Umrah, he signed a ten-year truce — the Quran calls it a clear victory.',
    events: [
      {
        id: 'ridwan-pledge',
        periodBn: '৬ হিজরি',
        periodEn: '6 AH',
        titleBn: 'বাইআতুর রিদওয়ান — গাছের নিচে মৃত্যুর বাইয়াত',
        titleEn: 'The Pledge of Ridwan',
        summaryBn:
          'উসমান (রা.)-কে কুরাইশরা আটকে দিলে গুজব ছড়ায় যে তাঁকে হত্যা করা হয়েছে; নবীজি গাছের নিচে সাহাবিদের কাছ থেকে মৃত্যুর বাইয়াত নেন।',
        summaryEn:
          'When Uthman was detained, the Prophet took a pledge under the tree unto death.',
        detailsBn: [
          'কুরআন এই বাইয়াতের প্রশংসা করে: “আল্লাহ মুমিনদের প্রতি সন্তুষ্ট হলেন, যখন তারা গাছের নিচে আপনার কাছে বাইয়াত করছিল” (৪৮:১৮)।',
          '১,৪০০ সাহাবি বাইয়াত করেন; নবীজি নিজের এক হাত উসমান (রা.)-এর প্রতিনিধিত্বে রাখেন — তাঁর অনুপস্থিতিতেও বাইয়াত সম্পন্ন হয়।',
          'এরপর কুরাইশরা সন্ধির প্রস্তাব দেয় — যুদ্ধ নয়, কূটনীতির মাধ্যমে শান্তি প্রতিষ্ঠা।',
          'এই বাইয়াত মুসলিমদের ঈমান ও নেতার প্রতি আনুগত্যের সর্বোচ্চ দৃষ্টান্ত।',
        ],
        detailsEn: [
          'Quran 48:18 praises the pledge under the tree.',
          '1,400 companions pledged; the Prophet included Uthman by proxy.',
          'The pledge demonstrated ultimate loyalty.',
        ],
        lessonsBn:
          'নেতার প্রতি আনুগত্য ও ঈমানের দৃঢ়তা সংকটে পরীক্ষিত হয়; আল্লাহ এমন আনুগত্যকে “রিদওয়ান” (সন্তুষ্টি) নাম দিয়েছেন।',
        lessonsEn:
          'Loyalty is tested in crisis; Allah named such allegiance His pleasure (ridwan).',
        citations: ['সূরা আল-ফাতহ ৪৮:১৮', 'সহিহ বুখারি ৪১৫৩', 'সীরাতে ইবনে হিশাম ৩/৩০৮'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'treaty-terms',
        periodBn: '৬ হিজরি',
        periodEn: '6 AH',
        titleBn: 'সন্ধির শর্তাবলি ও “স্পষ্ট বিজয়”',
        titleEn: 'Treaty Terms & the Clear Victory',
        summaryBn:
          'সন্ধির শর্ত আপাতদৃষ্টিতে মুসলিমদের বিরুদ্ধে মনে হলেও তা দশ বছরের শান্তি ও ইসলামের বিস্তারের সুযোগ করে দেয়।',
        summaryEn:
          'The terms seemed unfavourable yet secured ten years of peace and expansion.',
        detailsBn: [
          'শর্ত: ১০ বছরের যুদ্ধবিরতি; মুসলিমরা সে বছর উমরাহ না করে ফিরে যাবে, পরের বছর করবে; মক্কার কোনো ব্যক্তি মুসলিমদের কাছে গেলে ফেরত দিতে হবে, কিন্তু মদীনার মুসলিম মক্কায় গেলে ফেরত দেওয়া বাধ্যতামূলক নয়।',
          'সাহাবিরা প্রথমে শর্তে অসন্তুষ্ট হন, কিন্তু নবীজি আল্লাহর নির্দেশে সন্ধি সম্পন্ন করেন; এরপর সূরা আল-ফাতহ নাজিল হয়।',
          'শান্তির ফলে দুই বছরে ইসলাম গ্রহণের সংখ্যা আগের সমস্ত বছরের চেয়ে বেশি হয়; খালিদ ইবনে ওয়ালিদ ও আমর ইবনে আস (রা.) ইসলাম গ্রহণ করেন।',
          'কুরআন ঘোষণা করে: “নিশ্চয়ই আমরা আপনাকে স্পষ্ট বিজয় দান করেছি” (৪৮:১)।',
        ],
        detailsEn: [
          'The truce lasted ten years and allowed free movement and da’wah.',
          'More people accepted Islam in two years than before.',
          'Quran 48:1 calls it a manifest victory.',
        ],
        lessonsBn:
          'কূটনীতি ও ধৈর্য যুদ্ধের চেয়ে বড় বিজয় দিতে পারে; দূরদর্শিতা দিয়ে সিদ্ধান্ত নেওয়া নেতৃত্বের গুণ।',
        lessonsEn:
          'Diplomacy and patience can achieve greater victories than war; foresight is a mark of leadership.',
        citations: ['সূরা আল-ফাতহ ৪৮:১', 'সহিহ বুখারি ২৭৩১–২৭৩২', 'সীরাতে ইবনে হিশাম ৩/৩২০'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'khaybar-mutah',
    number: 24,
    titleBn: 'খায়বার, মুতার যুদ্ধ ও রাজাদের কাছে চিঠি',
    titleEn: 'Khaybar, Mu’tah & Letters to Kings',
    spanBn: '৬–৭ হিজরি',
    spanEn: '6–7 AH',
    introBn:
      'হুদায়বিয়ার পর নবীজি খায়বারের ইহুদি দুর্গ জয় করেন, মুতার যুদ্ধে মুসলিম বাহিনী লড়াই করে এবং বিশ্বের রাজাদের কাছে ইসলামের দাওয়াতপত্র পাঠান।',
    introEn:
      'After Hudaybiyyah he conquered Khaybar’s fortresses, fought at Mu’tah, and sent letters to world rulers.',
    events: [
      {
        id: 'khaybar-conquest',
        periodBn: '৭ হিজরি',
        periodEn: '7 AH',
        titleBn: 'খায়বারের দুর্গ জয় ও আলী (রা.)-এর বীরত্ব',
        titleEn: 'The Conquest of Khaybar',
        summaryBn:
          'খায়বারের দুর্গগুলো একে একে জয় হয়; নবীজি ঘোষণা করেন, “আগামীকাল আমি এমন এক ব্যক্তিকে পতাকা দেব, যাকে আল্লাহ ও তাঁর রাসূল ভালোবাসেন” — সেই ব্যক্তি ছিলেন আলী (রা.)।',
        summaryEn:
          'The forts fell one by one; the Prophet gave the banner to Ali, whom Allah and His Messenger love.',
        detailsBn: [
          'খায়বার ছিল মদীনার বিরুদ্ধে ষড়যন্ত্রের কেন্দ্র; সেখানে শক্তিশালী দুর্গ ও অস্ত্রাগার ছিল।',
          'আলী (রা.)-এর চোখের অসুখে নবীজি নিজের থুতু লাগিয়ে দেন এবং তিনি সুস্থ হয়ে যান; এরপর দুর্গ জয় করেন।',
          'বিজয়ের পর ইহুদিরা খায়বারে থাকতে চাইলে নবীজি শর্ত দেন: ফসলের অর্ধেক মুসলিমদের দিতে হবে; প্রয়োজনে তিনি তাদের বিতাড়িত করতে পারেন।',
          'এই যুদ্ধে মুসলিমদের আত্মবিশ্বাস বাড়ে এবং উত্তর আরবের নিরাপত্তা নিশ্চিত হয়।',
        ],
        detailsEn: [
          'Khaybar was a centre of anti-Madinah plotting.',
          'The Prophet healed Ali’s eyes and he conquered the forts.',
          'The Jews were allowed to stay in exchange for half the produce.',
        ],
        lessonsBn:
          'বিজয়ের পরও শত্রুর সাথে ন্যায় ও চুক্তি রক্ষা ইসলামের নীতি; শক্তি প্রয়োগের পরেও সহনশীলতা দেখানো হয়েছে।',
        lessonsEn:
          'Even after victory, Islam upholds justice and treaties with former enemies.',
        citations: ['সহিহ বুখারি ৩৭১০', 'সীরাতে ইবনে হিশাম ৩/৩৪০', 'সূরা আল-ফাতহ ৪৮:২০'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'mutah-letters',
        periodBn: '৭–৮ হিজরি',
        periodEn: '7–8 AH',
        titleBn: 'মুতার যুদ্ধ ও রাষ্ট্রনায়কদের প্রতি দাওয়াত',
        titleEn: 'Mu’tah & the Royal Letters',
        summaryBn:
          'মুতায় ৩,০০০ মুসলিম রোমান বাহিনীর মুখোমুখি হয়ে বীরত্বের সাথে লড়ে; নবীজি পারস্য, রোম, মিশর ও হাবশার শাসকদের কাছে ইসলামের চিঠি পাঠান।',
        summaryEn:
          'At Mu’tah three thousand Muslims fought bravely; the Prophet sent letters to major rulers.',
        detailsBn: [
          'মুতায় যায়েদ ইবনে হারিসা, জাফর ইবনে আবি তালিব ও আবদুল্লাহ ইবনে রাওয়াহা (রা.) একে একে শহীদ হন; খালিদ ইবনে ওয়ালিদ (রা.) বাহিনীকে নিরাপদে ফিরিয়ে আনেন।',
          'নবীজি হিরাক্লিয়াস, কিসরা, মুকাওকিস ও নাজ্জাশির কাছে চিঠি পাঠান — সবাইকে এক আল্লাহর ইবাদতের আহ্বান জানান।',
          'হিরাক্লিয়াস চিঠি পেয়ে আবু সুফিয়ানকে জিজ্ঞাসাবাদ করেন এবং নবীজির সততা ও বংশমর্যাদার সাক্ষ্য পান।',
          'এই দাওয়াত প্রমাণ করে ইসলাম কেবল আরবের জন্য নয় — সমগ্র মানবতার জন্য প্রেরিত।',
        ],
        detailsEn: [
          'Zayd, Ja’far and Abdullah ibn Rawahah were martyred at Mu’tah.',
          'The Prophet sent letters to Heraclius, Khosrow, Muqawqis and the Negus.',
          'Heraclius questioned Abu Sufyan about the Prophet’s character.',
        ],
        lessonsBn:
          'ইসলামের দাওয়াত সর্বজনীন — জাতি-ভাষা-দেশ নির্বিশেষে সব মানুষের জন্য; শাসকদের কাছেও সত্য পৌঁছানো দায়িত্ব।',
        lessonsEn:
          'Islam’s call is universal; conveying truth to rulers is part of the mission.',
        citations: ['সহিহ বুখারি ৭ (হিরাক্লিয়াসের ঘটনা)', 'সীরাতে ইবনে হিশাম ৪/২৫৪', 'সূরা সাবা ৩৪:২৮'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'makkah-conquest',
    number: 25,
    titleBn: 'মক্কা বিজয় — সর্বোচ্চ ক্ষমার দৃষ্টান্ত',
    titleEn: 'The Conquest of Makkah',
    spanBn: 'রমজান, ৮ হিজরি (৬৩০ খ্রি.)',
    spanEn: 'Ramadan, 8 AH (630 CE)',
    introBn:
      'কুরাইশরা হুদায়বিয়ার সন্ধি ভঙ্গ করলে নবীজি ১০,০০০ সাহাবি নিয়ে মক্কায় প্রবেশ করেন — রক্তপাতহীন বিজয় ও সাধারণ ক্ষমা।',
    introEn:
      'When Quraysh broke the treaty, he entered Makkah with ten thousand companions — a bloodless conquest and general amnesty.',
    events: [
      {
        id: 'conquest-entry',
        periodBn: '২০ রমজান, ৮ হিজরি',
        periodEn: '20 Ramadan, 8 AH',
        titleBn: 'মক্কায় প্রবেশ, কাবা থেকে মূর্তি অপসারণ ও ক্ষমা',
        titleEn: 'Entry, Cleansing the Ka’bah & Amnesty',
        summaryBn:
          'নবীজি বিনয়ের সাথে উষ্ট্রে চড়ে মক্কায় প্রবেশ করেন; কাবার ৩৬০ মূর্তি ভেঙে ফেলেন এবং ঘোষণা করেন: “আজ তোমাদের বিরুদ্ধে কোনো অভিযোগ নেই, তোমরা মুক্ত।”',
        summaryEn:
          'He entered humbly, removed 360 idols, and declared: “No blame upon you today; you are free.”',
        detailsBn: [
          'নবীজি মক্কায় প্রবেশের সময় মাথা এত নিচু করেন যে উষ্ট্রের কাঁধের সাথে লেগে যায় — বিজয়ীর অহংকার নয়, বিনয়।',
          'কাবা থেকে মূর্তি অপসারণের সময় তিনি তেলাওয়াত করেন: “সত্য এসেছে, মিথ্যা বিলীন হয়েছে” (১৭:৮১)।',
          'আবু সুফিয়ান, হিন্দা ও অন্যান্যসহ যারা তাঁকে হত্যার ষড়যন্ত্র করেছিল, সবাইকে সাধারণ ক্ষমা দেওয়া হয় — কেবল কয়েকজন চরম অপরাধী ছাড়া।',
          'নবীজি ঘোষণা করেন: “আজ থেকে মক্কা পবিত্র; এখানে যুদ্ধ নিষিদ্ধ।”',
        ],
        detailsEn: [
          'He entered with his head bowed in humility.',
          'He removed the idols reciting 17:81.',
          'A general amnesty was granted, and Makkah was declared sacred.',
        ],
        lessonsBn:
          'ক্ষমা প্রতিশোধের চেয়ে শক্তিশালী; নবীজির ক্ষমাই মক্কাবাসীর হৃদয় জয় করে এবং ইসলামের ব্যাপক বিস্তারের কারণ হয়।',
        lessonsEn:
          'Forgiveness is stronger than revenge; his amnesty won Makkah’s hearts.',
        citations: ['সীরাতে ইবনে হিশাম ৪/৪০', 'সহিহ বুখারি ৪২৮০', 'সূরা আল-ইসরা ১৭:৮১'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'conquest-results',
        periodBn: '৮ হিজরি',
        periodEn: '8 AH',
        titleBn: 'মক্কা বিজয়ের ফল ও কুরআনের ঘোষণা',
        titleEn: 'Aftermath & Quranic Declaration',
        summaryBn:
          'মক্কা বিজয়ের পর আরবের গোত্রগুলো দলে দলে ইসলাম গ্রহণ করে; সূরা আন-নাসর নাজিল হয়।',
        summaryEn:
          'After the conquest, tribes entered Islam in multitudes; Surah An-Nasr was revealed.',
        detailsBn: [
          'সূরা আন-নাসর: “যখন আল্লাহর সাহায্য ও বিজয় আসবে এবং আপনি মানুষকে দলে দলে আল্লাহর দীনে প্রবেশ করতে দেখবেন...” (১১০:১–৩)।',
          'বিজয়ের দিন নবীজি কাবার চাবি উসমান ইবনে তালহার পরিবারকে ফিরিয়ে দেন — প্রতিশোধ নয়, ন্যায়।',
          'মক্কা বিজয়ের পর বিলাল (রা.) কাবার ছাদে আজান দেন — ইসলামের সর্বোচ্চ প্রতীকীয় বিজয়।',
          'এই বিজয়ের পর আরব উপদ্বীপে ইসলাম প্রধান শক্তি হয়ে ওঠে এবং ইয়েমেন-বাহরাইন থেকেও প্রতিনিধি দল আসতে থাকে।',
        ],
        detailsEn: [
          'Surah An-Nasr announced people entering Islam in multitudes.',
          'The Ka’bah’s keys were returned to their rightful family.',
          'Bilal called the adhan from the roof of the Ka’bah.',
        ],
        lessonsBn:
          'আল্লাহর সাহায্য ও বিনয় একসাথে আসে; বিজয়ের পর ক্ষমা ও ন্যায় প্রতিষ্ঠাই প্রকৃত বিজয়।',
        lessonsEn:
          'Allah’s help comes with humility; true victory is establishing justice after triumph.',
        citations: ['সূরা আন-নাসর ১১০:১–৩', 'সহিহ বুখারি ৪২৮০', 'সীরাতে ইবনে হিশাম ৪/৬৫'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'hunain-taif-tabuk',
    number: 26,
    titleBn: 'হুনাইন, তায়েফ ও তাবুক অভিযান',
    titleEn: 'Hunayn, Ta’if & Tabuk',
    spanBn: '৮–৯ হিজরি',
    spanEn: '8–9 AH',
    introBn:
      'মক্কা বিজয়ের পর হাওয়াযিন ও সাকিফ গোত্র হুনাইনে আক্রমণ করে; এরপর তাবুক অভিযানে রোমান শক্তির মুখোমুখি প্রস্তুতি নেওয়া হয়।',
    introEn:
      'Hawazin and Thaqif attacked at Hunayn; later the Tabuk expedition prepared for Roman power.',
    events: [
      {
        id: 'hunain-battle',
        periodBn: 'শাওয়াল, ৮ হিজরি',
        periodEn: 'Shawwal, 8 AH',
        titleBn: 'হুনাইনের প্রাথমিক বিপর্যয় ও আল্লাহর সাহায্য',
        titleEn: 'Hunayn: Initial Setback & Victory',
        summaryBn:
          'নতুন মুসলিমদের সংখ্যাগর্বে প্রাথমিকভাবে বাহিনী ছত্রভঙ্গ হয়, কিন্তু নবীজি অটল থাকেন এবং আল্লাহ সাহায্য করেন।',
        summaryEn:
          'Pride in numbers caused an initial rout, but the Prophet stood firm and Allah granted victory.',
        detailsBn: [
          'কুরআন বলে: “তোমাদের সংখ্যাধিক্য তোমাদের কাজে আসেনি; তখন তোমরা পেছনে ফিরে যাচ্ছিলে” (৯:২৫)।',
          'নবীজি ঘোষণা করেন: “আমি নবী, মিথ্যা নই; আমি ইবনুল মুত্তালিবের সন্তান” — এই ঘোষণায় সাহাবিরা ফিরে আসেন।',
          'বিজয়ের পর নবীজি হাওয়াযিনের বন্দীদের মুক্ত করে দেন এবং তাদের সম্পদ ফিরিয়ে দেন — উদারতার সর্বোচ্চ দৃষ্টান্ত।',
          'এরপর তায়েফ অবরোধ করা হয়, কিন্তু ফল না হওয়ায় নবীজি ফিরে আসেন; পরে তায়েফবাসী নিজেরাই ইসলাম গ্রহণ করে।',
        ],
        detailsEn: [
          'Quran 9:25 recalls the initial retreat.',
          'The Prophet’s firm stand rallied the believers.',
          'He freed the Hawazin captives and returned their wealth.',
        ],
        lessonsBn:
          'সংখ্যার অহংকার পরাজয় আনে; বিনয় ও আল্লাহর উপর ভরসাই বিজয়ের আসল কারণ।',
        lessonsEn:
          'Pride in numbers brings defeat; humility and trust in Allah bring victory.',
        citations: ['সূরা আত-তাওবা ৯:২৫–২৬', 'সহিহ বুখারি ২৯৭৫', 'সীরাতে ইবনে হিশাম ৪/১১০'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'tabuk-expedition',
        periodBn: 'রজব, ৯ হিজরি',
        periodEn: 'Rajab, 9 AH',
        titleBn: 'তাবুক অভিযান ও কঠিন সময়ের দান',
        titleEn: 'Tabuk & Generosity in Hardship',
        summaryBn:
          'প্রচণ্ড গরম ও দীর্ঘ পথের কষ্টে ৩০,০০০ সাহাবি তাবুকে যান; উসমান (রা.) বিপুল সম্পদ দান করেন।',
        summaryEn:
          'Thirty thousand companions marched to Tabuk in extreme heat; Uthman donated enormously.',
        detailsBn: [
          'এই অভিযানকে “জায়শুল উসরা” (কষ্টের বাহিনী) বলা হয় — খাদ্য ও পানির তীব্র সংকট ছিল।',
          'উসমান (রা.) ৩০০ উষ্ট্র ও বিপুল অর্থ দান করেন; নবীজি বলেন, “আজকের পর উসমানের কোনো আমল তার ক্ষতি করবে না।”',
          'রোমানরা মুসলিমদের আগমনের খবরে যুদ্ধ না করেই পিছু হটে; নবীজি অঞ্চলটির শাসকদের সাথে চুক্তি করেন।',
          'ফিরতি পথে মুনাফিকদের ষড়যন্ত্র প্রকাশ পায় এবং সূরা আত-তাওবা নাজিল হয়।',
        ],
        detailsEn: [
          'The expedition was called the Army of Hardship.',
          'Uthman’s immense donation earned the Prophet’s praise.',
          'The Romans withdrew without battle.',
        ],
        lessonsBn:
          'কষ্টের সময়ের দান ও ত্যাগই প্রকৃত ঈমানের পরীক্ষা; নেতৃত্ব মানে কঠিন সময়ে সামনে থাকা।',
        lessonsEn:
          'Giving in hardship tests true faith; leadership means being at the front in difficulty.',
        citations: ['সূরা আত-তাওবা ৯:৩৮–৪১', 'সহিহ বুখারি ২৭৮৯', 'সীরাতে ইবনে হিশাম ৪/১৬১'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'farewell-hajj',
    number: 27,
    titleBn: 'বিদায় হজ ও বিদায় ভাষণ',
    titleEn: 'The Farewell Pilgrimage & Sermon',
    spanBn: '৯–১০ হিজরি (৬৩২ খ্রি.)',
    spanEn: '9–10 AH (632 CE)',
    introBn:
      'নবীজি একমাত্র হজ পালন করেন এবং আরাফাতে প্রায় এক লক্ষ সাহাবির সামনে মানবাধিকারের সর্বপ্রথম সর্বজনীন ঘোষণা দেন।',
    introEn:
      'He performed his only Hajj and delivered history’s first universal declaration of human rights at Arafah.',
    events: [
      {
        id: 'farewell-sermon',
        periodBn: '৯ জিলহজ, ১০ হিজরি',
        periodEn: '9 Dhul-Hijjah, 10 AH',
        titleBn: 'আরাফার ভাষণ: জীবন, সম্পদ ও সম্মানের পবিত্রতা',
        titleEn: 'The Sermon at Arafah',
        summaryBn:
          '“তোমাদের জীবন, সম্পদ ও সম্মান পরস্পরের জন্য পবিত্র... কোনো আরবের উপর অনারবের শ্রেষ্ঠত্ব নেই... নারীদের ব্যাপারে আল্লাহকে ভয় করো।”',
        summaryEn:
          '“Your lives, property and honour are sacred… no Arab is superior to a non-Arab… fear Allah regarding women.”',
        detailsBn: [
          'ভাষণের মূল বিষয়: তাওহীদ, রক্ত-সম্পদ-সম্মানের পবিত্রতা, সুদ সম্পূর্ণ বাতিল, জাহিলিয়াতের প্রথা বিলোপ, নারীর অধিকার ও তাদের প্রতি সদাচরণ।',
          'নবীজি ঘোষণা করেন: “আমি তোমাদের জন্য দুটি জিনিস রেখে যাচ্ছি; যতক্ষণ তা ধারণ করবে, পথভ্রষ্ট হবে না — আল্লাহর কিতাব ও আমার সুন্নাহ।”',
          'তিনি জিজ্ঞেস করেন: “আমি কি পৌঁছে দিয়েছি?” সবাই “হ্যাঁ” বললে তিনি বলেন, “হে আল্লাহ, তুমি সাক্ষী হও।”',
          'এরপর সূরা আল-মায়িদা ৫:৩ নাজিল হয়: “আজ আমি তোমাদের জন্য তোমাদের দ্বীনকে পরিপূর্ণ করলাম।”',
        ],
        detailsEn: [
          'The sermon covered tawhid, sanctity of life and property, abolition of usury, and women’s rights.',
          'He left the Quran and Sunnah as the two guides.',
          'Quran 5:3 announced the completion of the religion.',
        ],
        lessonsBn:
          'বিদায় ভাষণ মানবাধিকার ও সমতার সর্বপ্রথম সনদ; ইসলাম নারী-পুরুষ, আরব-অনারব সবাইকে সমান মর্যাদা দিয়েছে।',
        lessonsEn:
          'The farewell sermon is the earliest charter of human rights and equality.',
        citations: ['সূরা আল-মায়িদা ৫:৩', 'সহিহ মুসলিম ১২১৮', 'সহিহ বুখারি ১৭৩৯'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'sermon-legacy',
        periodBn: '১০ হিজরি',
        periodEn: '10 AH',
        titleBn: 'ভাষণের স্থায়ী প্রভাব ও আজকের প্রাসঙ্গিকতা',
        titleEn: 'Enduring Legacy',
        summaryBn:
          'ভাষণে ঘোষিত সমতা, নারীর অধিকার ও সম্পদের পবিত্রতা আজও মুসলিম সমাজের সংবিধান।',
        summaryEn:
          'Its principles of equality, women’s rights and sanctity of property remain a constitution for Muslims.',
        detailsBn: [
          'নবীজি বলেন: “তোমাদের নারীদের প্রতি সদাচরণের নির্দেশ দিচ্ছি; তারা তোমাদের কাছে আমানত।”',
          'মক্কাবাসীর কাছে ঘোষণা: “মক্কা চিরকাল পবিত্র; এর ঘাস কাটা যাবে না, গাছ কাটা যাবে না, শিকার করা যাবে না।”',
          'তিনি জাহিলিয়াতের সমস্ত গর্ব ও বংশ-কুলের শ্রেষ্ঠত্ব বাতিল করেন: “তাকওয়াই শ্রেষ্ঠত্বের মাপকাঠি।”',
          'এই ভাষণই প্রমাণ করে ইসলাম নারী, দুর্বল ও সংখ্যালঘুর অধিকার রক্ষায় কতটা অগ্রণী।',
        ],
        detailsEn: [
          'He entrusted women’s rights to the community.',
          'Makkah’s sacredness was reaffirmed.',
          'Taqua, not lineage, became the standard of superiority.',
        ],
        lessonsBn:
          'ভাষণের শিক্ষা আজও প্রাসঙ্গিক — সমতা, নারীর সম্মান ও সম্পদের ন্যায়সংগত বণ্টন ইসলামের মূলনীতি।',
        lessonsEn:
          'Its lessons remain relevant: equality, respect for women and fair distribution of wealth.',
        citations: ['সহিহ মুসলিম ১২১৮', 'সীরাতে ইবনে হিশাম ৪/২৫০', 'সূরা আল-হুজুরাত ৪৯:১৩'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'passing-legacy',
    number: 28,
    titleBn: 'ইন্তেকাল, দাফন ও চিরস্থায়ী উত্তরাধিকার',
    titleEn: 'The Passing & Everlasting Legacy',
    spanBn: '১২ রবিউল আউয়াল, ১১ হিজরি (৬৩২ খ্রি.)',
    spanEn: '12 Rabi al-Awwal, 11 AH (632 CE)',
    introBn:
      '৬৩ বছর বয়সে মদীনায় নবীজি ইন্তেকাল করেন; তাঁর রেখে যাওয়া দ্বীন, কুরআন ও সুন্নাহ আজও সমগ্র মানবতার পথপ্রদর্শক।',
    introEn:
      'He passed away at sixty-three in Madinah, leaving the religion, Quran and Sunnah as guidance for all humanity.',
    events: [
      {
        id: 'final-illness',
        periodBn: 'সফর–রবিউল আউয়াল, ১১ হিজরি',
        periodEn: 'Safar–Rabi al-Awwal, 11 AH',
        titleBn: 'শেষ অসুস্থতা, শেষ অসিয়ত ও ইন্তেকাল',
        titleEn: 'Final Illness & Passing',
        summaryBn:
          'অসুস্থ অবস্থায়ও নবীজি নামাজে ইমামতি করেন; শেষ অসিয়ত ছিল “নামাজ ও অধীনস্থদের অধিকার রক্ষা করো”; ১২ রবিউল আউয়াল সোমবার তিনি ইন্তেকাল করেন।',
        summaryEn:
          'Even while ill he led the prayer; his last counsel was to guard the prayer and those under one’s care.',
        detailsBn: [
          'নবীজি অসুস্থ অবস্থায় আবু বকর (রা.)-কে নামাজে ইমামতি করতে বলেন — এটি তাঁর খিলাফতের পরোক্ষ ইঙ্গিত।',
          'শেষ নির্দেশ: “আস-সালাত, আস-সালাত; এবং তোমাদের ডান হাত যাদের অধীনে তাদের ব্যাপারে আল্লাহকে ভয় করো।”',
          'তিনি বলেছিলেন: “আমি তোমাদের মধ্যে দুটি ভারী জিনিস রেখে যাচ্ছি — আল্লাহর কিতাব ও আমার সুন্নাহ।”',
          'আয়েশা (রা.)-এর কোলে ইন্তেকালের সময় তাঁর শেষ কথা ছিল: “হে আল্লাহ, আমাকে সর্বোচ্চ সঙ্গী (রফিকুল আ‘লা)-এর সাথে মিলিত করো।”',
        ],
        detailsEn: [
          'He asked Abu Bakr to lead the prayer during his illness.',
          'His final counsel: guard the prayer and those under your care.',
          'His last words were a prayer to join the highest companions.',
        ],
        lessonsBn:
          'নবীজি শেষ পর্যন্ত নামাজ ও মানুষের অধিকারের কথা বলেছেন; তাঁর জীবন ও মৃত্যু উভয়ই আল্লাহর জন্য নিবেদিত ছিল।',
        lessonsEn:
          'Until his last breath he spoke of prayer and people’s rights; his life and death were for Allah.',
        citations: ['সহিহ বুখারি ৪৪৪৯', 'সহিহ মুসলিম ২৪৪০', 'সূরা আলে ইমরান ৩:১৪৪'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'burial-legacy',
        periodBn: '১৩ রবিউল আউয়াল, ১১ হিজরি',
        periodEn: '13 Rabi al-Awwal, 11 AH',
        titleBn: 'দাফন, খিলাফত ও চিরস্থায়ী উত্তরাধিকার',
        titleEn: 'Burial, Succession & Legacy',
        summaryBn:
          'নবীজিকে আয়েশা (রা.)-এর ঘরে দাফন করা হয়; আবু বকর (রা.) খলিফা হন এবং ইসলামের বিশ্বব্যাপী বিস্তার শুরু হয়।',
        summaryEn:
          'He was buried in Aishah’s room; Abu Bakr became caliph and Islam spread worldwide.',
        detailsBn: [
          'নবীজির ইন্তেকালে কেউ কেউ ঈমান হারানোর উপক্রম হলে আবু বকর (রা.) বলেন: “যে মুহাম্মদের ইবাদত করত, সে জেনে রাখুক তিনি ইন্তেকাল করেছেন; আর যে আল্লাহর ইবাদত করত, তিনি চিরঞ্জীব, কখনো মৃত্যুবরণ করবেন না” (সূরা ৩:১৪৪)।',
          'নবীজি ﷺ বলেছেন: “আমার কবরকে উৎসবের স্থান বানাও না; আমার উপর দরুদ পাঠ করো, তা আমার কাছে পৌঁছে যায়।”',
          'তাঁর রেখে যাওয়া উত্তরাধিকার: কুরআন, সুন্নাহ, ১১৪ সূরার শিক্ষা, মানবাধিকারের ঘোষণা এবং এক আল্লাহর উপর ঈমান।',
          'আজ বিশ্বের প্রায় দুই বিলিয়ন মুসলিম তাঁর অনুসরণ করেন — ইতিহাসের সর্বোচ্চ প্রভাবশালী ব্যক্তিত্ব হিসেবে তাঁর জীবন সাক্ষ্য দেয়।',
        ],
        detailsEn: [
          'Abu Bakr reminded the community that Allah alone is eternal (3:144).',
          'The Prophet asked not to make his grave a place of festivity.',
          'His legacy — Quran, Sunnah and tawhid — guides billions today.',
        ],
        lessonsBn:
          'নবীজির ইন্তেকালে ইসলাম শেষ হয়নি; তাঁর শিক্ষা চিরকাল জীবন্ত — প্রতিটি মুসলিমের দায়িত্ব সেই উত্তরাধিকার রক্ষা করা।',
        lessonsEn:
          'His passing did not end the message; preserving that legacy is every Muslim’s duty.',
        citations: ['সূরা আলে ইমরান ৩:১৪৪', 'সহিহ বুখারি ৪৪৫০', 'সহিহ মুসলিম ৯৭৭'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
];
