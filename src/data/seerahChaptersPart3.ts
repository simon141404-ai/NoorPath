import type { SeerahChapter } from '../types';

/** Chapters 15–21: Aqabah pledges, Hijrah, Madinah state, and the three major battles. */
export const SEERAH_CHAPTERS_PART3: SeerahChapter[] = [
  {
    id: 'aqabah-pledges',
    number: 15,
    titleBn: 'আকাবার বাইয়াত ও হিজরতের প্রস্তুতি',
    titleEn: 'The Pledges of Aqabah',
    spanBn: '৬২০–৬২২ খ্রি.',
    spanEn: '620–622 CE',
    introBn:
      'মদীনার ইয়াসরিব থেকে আসা আনসারগণ আকাবায় নবীজির হাতে বাইয়াত গ্রহণ করেন — হিজরতের পথ খুলে যায়।',
    introEn:
      'Delegations from Yathrib pledged allegiance at Aqabah, opening the way for the Hijrah.',
    events: [
      {
        id: 'first-aqabah',
        periodBn: '১১তম নবুওয়াত বর্ষ, ৬২০ খ্রি.',
        periodEn: '11th year of prophethood, 620 CE',
        titleBn: 'প্রথম আকাবার বাইয়াত — ১২ জন মদীনাবাসী',
        titleEn: 'The First Pledge of Aqabah',
        summaryBn:
          'হজের মৌসুমে ইয়াসরিবের ১২ জন নবীজির হাতে বাইয়াত করেন — আল্লাহর সাথে শিরক না করা, চুরি-ব্যভিচার না করার অঙ্গীকার।',
        summaryEn:
          'Twelve men from Yathrib pledged to worship Allah alone and avoid major sins.',
        detailsBn: [
          'বাইয়াতের শর্ত ছিল: আল্লাহর সাথে কাউকে শরিক না করা, চুরি না করা, ব্যভিচার না করা, সন্তান হত্যা না করা, অপবাদ না রটানো এবং নবীজির আনুগত্য করা।',
          'নবীজি তাঁদের সাথে মুসআব ইবনে উমাইর (রা.)-কে পাঠান — তিনিই ইসলামের প্রথম দূত।',
          'মুসআব (রা.) মদীনায় কুরআন শিক্ষা দেন; তাঁর দাওয়াতে সাদ ইবনে মুয়াজ ও উসাইদ ইবনে হুযাইরসহ বহু মানুষ ইসলাম গ্রহণ করেন।',
          'এই বাইয়াতই হিজরতের ভিত্তি স্থাপন করে — মদীনায় ইসলামের প্রথম রাষ্ট্রীয় পরিকল্পনা শুরু হয়।',
        ],
        detailsEn: [
          'They pledged to worship Allah alone and avoid major sins.',
          'Mus’ab ibn Umayr was sent as the first teacher of Islam.',
          'His teaching brought many Madinans into the faith.',
        ],
        lessonsBn:
          'দাওয়াতের কাজে প্রশিক্ষিত শিক্ষক পাঠানো জরুরি; মুসআব (রা.)-এর মতো দক্ষ দাঈ একটি শহর বদলে দিয়েছিলেন।',
        lessonsEn:
          'Sending trained teachers is essential; one skilled caller transformed a city.',
        citations: ['সীরাতে ইবনে হিশাম ১/৪৩১', 'সহিহ বুখারি ৪১৮ (বাইয়াতের শর্ত)', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'second-aqabah',
        periodBn: '১২তম নবুওয়াত বর্ষ, ৬২২ খ্রি.',
        periodEn: '12th year of prophethood, 622 CE',
        titleBn: 'দ্বিতীয় আকাবার বাইয়াত — ৭৩ জন পুরুষ ও ২ জন নারী',
        titleEn: 'The Second Pledge of Aqabah',
        summaryBn:
          '৭৫ জন মদীনাবাসী নবীজির হাতে বাইয়াত করেন এবং তাঁকে নিজেদের জান-মাল দিয়ে রক্ষার অঙ্গীকার করেন।',
        summaryEn:
          'Seventy-five Madinans pledged to defend him with their lives and wealth.',
        detailsBn: [
          'এই বাইয়াতকে “বাইয়াতুল হারব” (যুদ্ধের বাইয়াত) বলা হয় — নবীজিকে সন্তান-পরিবারের মতো রক্ষা করার প্রতিশ্রুতি।',
          'নবীজি তাঁদের মধ্য থেকে ১২ জন নকিব (প্রতিনিধি) নির্বাচন করেন — ৯ জন খাযরাজ ও ৩ জন আউস গোত্রের।',
          'বাইয়াতের পর নবীজি সাহাবিদের মদীনায় হিজরতের অনুমতি দেন; মুসলিমরা দলে দলে মক্কা ত্যাগ করতে থাকেন।',
          'কুরাইশরা এই সংবাদ পেয়ে হিজরত ঠেকাতে নবীজিকে হত্যার পরিকল্পনা করে — কিন্তু আল্লাহ তাঁকে রক্ষা করেন।',
        ],
        detailsEn: [
          'This was the pledge of war — to defend him as they would their own families.',
          'Twelve leaders (naqib) were appointed.',
          'Muslims began migrating in groups, prompting Quraysh’s assassination plot.',
        ],
        lessonsBn:
          'সংগঠন ও নেতৃত্ব ছাড়া দাওয়াত টেকে না; নবীজি প্রতিনিধি নিয়োগ দিয়ে মদীনায় ইসলামের ভিত্তি গড়েন।',
        lessonsEn:
          'Organization and leadership sustain a movement; the Prophet built Madinah’s foundation through delegates.',
        citations: ['সীরাতে ইবনে হিশাম ১/৪৪১', 'সহিহ বুখারি ৪১৮', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'hijrah-madinah',
    number: 16,
    titleBn: 'মক্কা থেকে মদীনায় হিজরত',
    titleEn: 'The Hijrah to Madinah',
    spanBn: 'রবিউল আউয়াল, ৬২২ খ্রি.',
    spanEn: 'Rabi al-Awwal, 622 CE',
    introBn:
      'নবীজি ও আবু বকর (রা.) গুহায় তিন দিন লুকিয়ে থাকার পর উষ্ট্রপথে মদীনার দিকে রওনা হন — ইসলামের নতুন যুগ শুরু।',
    introEn:
      'After three days in the cave with Abu Bakr, he set out for Madinah — a new era began.',
    events: [
      {
        id: 'cave-thawr',
        periodBn: '২৭ সফর, ৬২২ খ্রি.',
        periodEn: '27 Safar, 622 CE',
        titleBn: 'হত্যার ষড়যন্ত্র, আলী (রা.)-এর আত্মত্যাগ ও গুহায় তিন রাত',
        titleEn: 'The Plot, Ali’s Sacrifice & the Cave',
        summaryBn:
          'কুরাইশ যুবকরা ঘরে ঘেরাও করলে আলী (রা.) নবীজির বিছানায় শোন, আর নবীজি আবু বকরকে নিয়ে গুহায় আশ্রয় নেন।',
        summaryEn:
          'Ali slept in his bed while the Prophet and Abu Bakr hid in the cave.',
        detailsBn: [
          'কুরাইশরা প্রত্যেক গোত্র থেকে একজন করে যুবক নিয়ে একসাথে নবীজিকে হত্যার পরিকল্পনা করে; আল্লাহ নবীজিকে ঘুম থেকে জাগিয়ে বের করে দেন।',
          'নবীজি আলী (রা.)-কে আমানতগুলো ফিরিয়ে দেওয়ার দায়িত্ব দিয়ে যান — শত্রুর আমানতও তিনি রক্ষা করেন।',
          'গুহায় আবু বকর (রা.) ভয় পেলে নবীজি বলেন: “ভয় পেয়ো না, আল্লাহ আমাদের সাথে আছেন” (৯:৪০)।',
          'কুরাইশরা গুহার মুখে পৌঁছালে মাকড়সার জাল ও পায়রা দেখে ফিরে যায় — আল্লাহর হেফাজতের সুস্পষ্ট নিদর্শন।',
        ],
        detailsEn: [
          'Quraysh plotted a joint assassination; Allah protected him.',
          'Ali slept in his bed and returned the trusts to their owners.',
          'In the cave he reassured Abu Bakr: “Allah is with us” (9:40).',
        ],
        lessonsBn:
          'আমানতদারিতা শত্রুর প্রতিও রক্ষা করতে হয়; আর আল্লাহর উপর ভরসা করলে সবচেয়ে বিপদেও নিরাপত্তা আসে।',
        lessonsEn:
          'Trusts must be honoured even towards enemies; trust in Allah brings safety in the gravest danger.',
        citations: ['সূরা আত-তাওবা ৯:৪০', 'সহিহ বুখারি ৩৬৫৩', 'সীরাতে ইবনে হিশাম ১/৪৮৩'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'arrival-quba',
        periodBn: '১২ রবিউল আউয়াল, ৬২২ খ্রি.',
        periodEn: '12 Rabi al-Awwal, 622 CE',
        titleBn: 'কুবা আগমন, সুরাকার অনুসরণ ও মদীনায় প্রবেশ',
        titleEn: 'Quba, Suraqah & Entry into Madinah',
        summaryBn:
          'কুবায় প্রথম মসজিদ নির্মিত হয়; সুরাকা (রা.)-কে নবীজি দুআর মাধ্যমে ঘোড়ার পেটে ধসিয়ে দেন এবং ভবিষ্যতে পারস্যের রাজবলয় পাওয়ার সুসংবাদ দেন।',
        summaryEn:
          'The first mosque was built at Quba; his prayer stopped Suraqah’s horse, and he foretold Suraqah would wear the Persian crown.',
        detailsBn: [
          'কুবায় ১০ দিন অবস্থান করে নবীজি মসজিদুল কুবা নির্মাণ করেন — ইসলামের প্রথম মসজিদ (কুরআনে “তাকওয়ার উপর প্রতিষ্ঠিত মসজিদ”, ৯:১০৮)।',
          'পথে সুরাকা ইবনে মালিক পুরস্কারের লোভে অনুসরণ করলে নবীজির দুআয় ঘোড়ার পা বালিতে ধসে যায়; পরে সুরাকা ইসলাম গ্রহণ করেন।',
          'নবীজি ভবিষ্যদ্বাণী করেন: “সুরাকা, কিসরা (পারস্যের সম্রাট)-এর স্বর্ণ কাঁকন তুমি পরবে।” উমর (রা.)-এর খিলাফতে তা সত্য হয়।',
          'মদীনায় প্রবেশের দিন আনসাররা উৎসবমুখরভাবে স্বাগত জানান; নবীজি বলেন, “হে আল্লাহ, আমাদের মদীনাকে ভালোবাসা দান করুন।”',
        ],
        detailsEn: [
          'Masjid Quba was the first mosque, praised in Quran 9:108.',
          'Suraqah’s horse sank into the sand; he later accepted Islam.',
          'The Prophet foretold Suraqah would wear the Persian emperor’s bracelets.',
        ],
        lessonsBn:
          'হিজরত কেবল পালানো নয় — নতুন সমাজ গঠনের সূচনা; প্রথম কাজই ছিল মসজিদ নির্মাণ, অর্থাৎ ইবাদত ও শিক্ষার কেন্দ্র।',
        lessonsEn:
          'Hijrah was not escape but state-building; the first act was building a mosque — a centre of worship and learning.',
        citations: ['সূরা আত-তাওবা ৯:১০৮', 'সহিহ বুখারি ৩৯০৬', 'সীরাতে ইবনে হিশাম ১/৪৯৩'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'madinah-mosque',
    number: 17,
    titleBn: 'মসজিদে নববী ও মুহাজির-আনসার ভ্রাতৃত্ব',
    titleEn: 'The Prophet’s Mosque & Brotherhood',
    spanBn: '৬২২ খ্রি.',
    spanEn: '622 CE',
    introBn:
      'মদীনায় পৌঁছে নবীজি মসজিদে নববী নির্মাণ করেন এবং প্রত্যেক মুহাজিরকে একজন আনসারের সাথে ভ্রাতৃত্ববন্ধনে আবদ্ধ করেন।',
    introEn:
      'In Madinah he built the Prophet’s Mosque and paired every emigrant with a helper.',
    events: [
      {
        id: 'masjid-nabawi',
        periodBn: '৬২২ খ্রি.',
        periodEn: '622 CE',
        titleBn: 'মসজিদে নববী নির্মাণ ও এর বহুমুখী ভূমিকা',
        titleEn: 'Building Masjid al-Nabawi',
        summaryBn:
          'নবীজি নিজ হাতে ইট বহন করে মসজিদ নির্মাণ করেন; এটি ছিল ইবাদত, শিক্ষা, বিচার ও রাষ্ট্রীয় সিদ্ধান্তের কেন্দ্র।',
        summaryEn:
          'He carried bricks himself; the mosque became a centre of worship, education, justice and governance.',
        detailsBn: [
          'মসজিদের জায়গা ছিল দুই এতিমের খেজুর শুকানোর মাঠ; নবীজি তা ক্রয় করে নির্মাণ করেন।',
          'প্রথম মসজিদটি ছিল কাঁচা ইটের দেয়াল, খেজুর পাতার ছাদ ও কাঠের খুঁটি — অত্যন্ত সাধারণ, কিন্তু আল্লাহর ঘর হিসেবে সর্বোচ্চ মর্যাদার।',
          'মসজিদের পাশে “সুফফা” নির্মিত হয় — গরিব সাহাবিদের থাকার ও শিক্ষার স্থান; এখান থেকেই “আহলুস সুফফা” নাম।',
          'মসজিদে নববী একইসাথে সংসদ, আদালত, হাসপাতাল ও শিক্ষাকেন্দ্র হিসেবে কাজ করেছে — ইসলামে মসজিদ কেবল নামাজের স্থান নয়।',
        ],
        detailsEn: [
          'The land was purchased from two orphans.',
          'The first mosque was simple: mud brick, palm roof and wooden pillars.',
          'The Suffah served as a dormitory and school for the poor.',
        ],
        lessonsBn:
          'মসজিদ মুসলিম সমাজের কেন্দ্র — ইবাদতের পাশাপাশি শিক্ষা, সেবা ও বিচারের প্রতিষ্ঠান হওয়া উচিত।',
        lessonsEn:
          'The mosque is the heart of Muslim society — a place of worship, learning, service and justice.',
        citations: ['সহিহ বুখারি ৪৪৪', 'সীরাতে ইবনে হিশাম ২/১১০', 'সূরা আত-তাওবা ৯:১০৮'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'muhajir-ansar',
        periodBn: '৬২২–৬২৩ খ্রি.',
        periodEn: '622–623 CE',
        titleBn: 'মুহাজির-আনসার ভ্রাতৃত্ব (মুআখাত)',
        titleEn: 'Brotherhood of Muhajirun & Ansar',
        summaryBn:
          'প্রত্যেক মুহাজিরকে একজন আনসারের সাথে ভাই বানানো হয়; আনসাররা নিজেদের সম্পত্তি ভাগ করে নেন — ইতিহাসে অতুলনীয় আতিথেয়তা।',
        summaryEn:
          'Each emigrant was paired with a helper who shared his wealth — unmatched generosity in history.',
        detailsBn: [
          'মুহাজিররা মক্কায় নিজের ঘর-বাড়ি ছেড়ে এসেছিলেন; আনসাররা তাদের নিজেদের বাড়িতে আশ্রয় দেন এবং সম্পত্তিতে সমান অংশীদার করেন।',
          'এই ভ্রাতৃত্ব কুরআনে প্রশংসিত: “যারা আগে ঘর ও ঈমানে প্রতিষ্ঠিত হয়েছিল, তারা মুহাজিরদের ভালোবাসে” (৫৯:৯)।',
          'আনসাররা নিজেদের জন্য রাখার আগে মুহাজিরদের দিতেন — আল্লাহ তাদের “মুফলিহুন” (সফলকাম) বলে ঘোষণা করেছেন।',
          'এই ব্যবস্থাই মদীনায় সামাজিক ঐক্য গড়ে তোলে এবং ইসলামের প্রথম রাষ্ট্রের ভিত্তি মজবুত করে।',
        ],
        detailsEn: [
          'Ansar shared their homes and wealth with the emigrants.',
          'Quran 59:9 praises them for preferring others over themselves.',
          'This brotherhood built the social cohesion of the new state.',
        ],
        lessonsBn:
          'ঈমানের বন্ধন রক্তের বন্ধনের চেয়ে শক্তিশালী; নিঃস্বার্থ দান ও আতিথেয়তা ইসলামের সমাজব্যবস্থার মূল।',
        lessonsEn:
          'Faith bonds outlast blood ties; selfless giving is the core of Islamic society.',
        citations: ['সূরা আল-হাশর ৫৯:৯', 'সহিহ বুখারি ৩৯৩১', 'সীরাতে ইবনে হিশাম ২/১২০'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'madinah-charter',
    number: 18,
    titleBn: 'মদিনা সনদ — বিশ্বের প্রথম লিখিত সংবিধান',
    titleEn: 'The Charter of Madinah',
    spanBn: '৬২৩ খ্রি.',
    spanEn: '623 CE',
    introBn:
      'নবীজি মুসলিম, ইহুদি ও মুশরিক গোত্রগুলোর মধ্যে চুক্তি সম্পাদন করেন — ধর্মীয় স্বাধীনতা, বিচারিক স্বাধীনতা ও পারস্পরিক প্রতিরক্ষার নিশ্চয়তা।',
    introEn:
      'He concluded a pact among Muslims, Jews and pagan tribes guaranteeing religious freedom and mutual defence.',
    events: [
      {
        id: 'charter-text',
        periodBn: '৬২৩ খ্রি.',
        periodEn: '623 CE',
        titleBn: 'সনদের মূল শর্তাবলি ও ধর্মীয় সহাবস্থান',
        titleEn: 'Key Clauses & Coexistence',
        summaryBn:
          'সনদে ঘোষণা করা হয়: সবাই এক জাতি, ধর্মে জোর করা যাবে না, বিচারে নবীজিকে কর্তৃত্ব দেওয়া হলো, কোনো গোত্রকে অন্যায় সহায়তা করা যাবে না।',
        summaryEn:
          'The charter declared one community, freedom of religion, the Prophet’s arbitration, and no help to oppressors.',
        detailsBn: [
          'প্রথম অনুচ্ছেদ: “এই চুক্তি কুরাইশ ও ইয়াসরিবের মুমিনদের জন্য... তারা একে অপরের সহায়ক ও পরামর্শদাতা।”',
          'ধর্মীয় স্বাধীনতা: “ইহুদিদের তাদের ধর্ম, মুসলিমদের তাদের ধর্ম; কেউ কারো প্রতি জুলুম করলে তার বিরুদ্ধে সবাই একজোট হবে।”',
          'বিচার: নবীজি ﷺ ছিলেন সর্বোচ্চ মীমাংসাকারী; রক্তপাতের ক্ষতিপূরণ, হত্যার বিচার ও যুদ্ধবন্দীর মুক্তির নিয়ম নির্ধারিত হয়।',
          'সম্মিলিত প্রতিরক্ষা: মদীনার বিরুদ্ধে বাইরের আক্রমণ হলে সব গোত্র একসাথে প্রতিরোধ করবে; কোনো গোত্র গোপনে শত্রুকে সহায়তা করবে না।',
        ],
        detailsEn: [
          'The charter united the tribes into one community with mutual consultation.',
          'Religious freedom was guaranteed for Jews and Muslims.',
          'The Prophet was the final arbiter; external attacks required joint defence.',
        ],
        lessonsBn:
          'ইসলাম ধর্মীয় বৈচিত্র্যের মধ্যে শান্তিপূর্ণ সহাবস্থান ও ন্যায়বিচারের রাষ্ট্রব্যবস্থা প্রতিষ্ঠা করেছে — এই সনদই তার দলিল।',
        lessonsEn:
          'Islam established peaceful coexistence and justice across religious difference — the charter is the proof.',
        citations: ['সীরাতে ইবনে হিশাম ২/১৪৭', 'সূরা আল-মুমতাহিনা ৬০:৮', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'ঐতিহাসিক দলিল',
      },
      {
        id: 'constitution-values',
        periodBn: '৬২৩ খ্রি.',
        periodEn: '623 CE',
        titleBn: 'সনদের নৈতিক ভিত্তি ও আধুনিক তাৎপর্য',
        titleEn: 'Values & Modern Relevance',
        summaryBn:
          'সনদে ন্যায়বিচার, চুক্তির পবিত্রতা ও মজলুমের সহায়তা নিশ্চিত করা হয় — যা আধুনিক সংবিধানের অনেক নীতির সাথে সামঞ্জস্যপূর্ণ।',
        summaryEn:
          'The charter enshrined justice, treaty sanctity and support for the oppressed — principles echoed in modern constitutions.',
        detailsBn: [
          'ন্যায়বিচার সবার জন্য সমান — গরিব-ধনী, মুসলিম-অমুসলিম নির্বিশেষে।',
          'চুক্তি ভঙ্গকারীকে “আল্লাহর লানত ও অভিশাপ” দেওয়া হয় — চুক্তির পবিত্রতা ইসলামে অত্যন্ত গুরুত্বপূর্ণ।',
          'নিরাপত্তা ও আশ্রয়ের নীতি: একজন মুসলিমের দেওয়া আশ্রয় সব মুসলিমের জন্য বাধ্যতামূলক — রাষ্ট্রীয় সিদ্ধান্তের প্রাতিষ্ঠানিক রূপ।',
          'মদীনার ইহুদিরা প্রথমে সনদ মানলেও পরে ভঙ্গ করলে তাদের বিরুদ্ধে ব্যবস্থা নেওয়া হয় — চুক্তিভঙ্গের পরিণতি স্পষ্ট।',
        ],
        detailsEn: [
          'Justice applied equally to rich and poor, Muslim and non-Muslim.',
          'Breaking a treaty brought divine curse — covenants are sacred.',
          'Asylum granted by one Muslim bound the whole community.',
        ],
        lessonsBn:
          'চুক্তি ও অঙ্গীকার পূরণ ইসলামের মৌলিক শিক্ষা; রাষ্ট্র পরিচালনায় ন্যায় ও পরামর্শ ছাড়া স্থিতি আসে না।',
        lessonsEn:
          'Fulfilling covenants is fundamental in Islam; justice and consultation sustain a state.',
        citations: ['সূরা আল-মায়িদা ৫:১', 'সূরা আন-নাহল ১৬:৯১', 'সীরাতে ইবনে হিশাম ২/১৪৭'],
        hadithGradeBn: 'কুরআনিক',
      },
    ],
  },
  {
    id: 'qiblah-legislation',
    number: 19,
    titleBn: 'কিবলা পরিবর্তন ও ইবাদতের বিধান প্রবর্তন',
    titleEn: 'Qiblah Change & New Legislation',
    spanBn: '৬২৩–৬২৪ খ্রি.',
    spanEn: '623–624 CE',
    introBn:
      'মদীনায় রোজা, যাকাত, কিবলা পরিবর্তনসহ ইসলামের বড় বিধানগুলো নাজিল হয় — মুসলিম উম্মতের স্বতন্ত্র পরিচয় প্রতিষ্ঠিত হয়।',
    introEn:
      'In Madinah, fasting, zakat and the qiblah change established the community’s distinct identity.',
    events: [
      {
        id: 'qiblah-change',
        periodBn: 'রজব, ২ হিজরি (৬২৪ খ্রি.)',
        periodEn: 'Rajab, 2 AH (624 CE)',
        titleBn: 'বাইতুল মাকদিস থেকে কাবামুখী কিবলা',
        titleEn: 'From Jerusalem to the Ka’bah',
        summaryBn:
          '১৬–১৭ মাস বাইতুল মাকদিসের দিকে নামাজের পর আল্লাহ নবীজিকে কাবামুখী কিবলা নির্দেশ দেন — মুসলিমদের স্বতন্ত্র পরিচয় সুস্পষ্ট হয়।',
        summaryEn:
          'After 16–17 months facing Jerusalem, Allah commanded the qiblah towards the Ka’bah.',
        detailsBn: [
          'কুরআন বলে: “আমরা আপনার মুখ আসমানে উঠানো দেখছি; কাজেই আমরা আপনাকে সেই কিবলার দিকে ফিরিয়ে দিলাম যাতে আপনি সন্তুষ্ট হবেন” (২:১৪৪)।',
          'কিবলা পরিবর্তনের খবর মসজিদে কুবা ও মসজিদে নববীতে নামাজরত সাহাবিদের কাছে পৌঁছালে তাঁরা নামাজের মধ্যেই কিবলা ঘুরিয়ে নেন।',
          'ইহুদি ও মুশরিকরা এই পরিবর্তনে বিরূপ প্রতিক্রিয়া দেখায়; আল্লাহ বলেন, “পূর্ব-পশ্চিম আল্লাহরই” (২:১৪২)।',
          'কিবলা পরিবর্তন মুসলিম উম্মতের স্বতন্ত্র পরিচয়ের ঘোষণা — উম্মতে মুহাম্মদীকে আলাদা জাতি হিসেবে প্রতিষ্ঠিত করে।',
        ],
        detailsEn: [
          'Quran 2:144 records the command to face the Ka’bah.',
          'Worshippers turned during prayer when news reached them.',
          'The change established the distinct identity of the Muslim ummah.',
        ],
        lessonsBn:
          'কিবলা কেবল দিক নয় — একত্ববাদের প্রতীক; আল্লাহর নির্দেশের কাছে সবকিছু সমর্পিত হওয়ার শিক্ষা।',
        lessonsEn:
          'The qiblah is a symbol of unity; it teaches total submission to Allah’s command.',
        citations: ['সূরা আল-বাকারা ২:১৪২–১৪৪', 'সহিহ বুখারি ৪০২', 'সীরাতে ইবনে হিশাম ২/১৭০'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'fasting-zakat',
        periodBn: 'শাবান, ২ হিজরি',
        periodEn: 'Sha’ban, 2 AH',
        titleBn: 'রোজা ও যাকাত ফরজ হওয়া',
        titleEn: 'Fasting & Zakat Ordained',
        summaryBn:
          '২য় হিজরিতে রমজানের রোজা ফরজ হয় এবং যাকাতের বিধান প্রতিষ্ঠিত হয় — সামাজিক ন্যায়ের অর্থনৈতিক ভিত্তি গড়ে ওঠে।',
        summaryEn:
          'In the second year, Ramadan fasting became obligatory and zakat was established.',
        detailsBn: [
          'কুরআন: “হে ঈমানদারগণ, তোমাদের উপর রোজা ফরজ করা হয়েছে, যেমন তোমাদের পূর্ববর্তীদের উপর ফরজ ছিল” (২:১৮৩)।',
          'যাকাত: “তাদের সম্পদ থেকে সদকা গ্রহণ করুন, যার দ্বারা আপনি তাদের পবিত্র করবেন” (৯:১০৩) — যাকাত সম্পদ পবিত্র করে ও সমাজে ভারসাম্য আনে।',
          'যাকাতের ৮টি খাত কুরআনে নির্ধারিত (৯:৬০) — ফকির, মিসকিন, যাকাত আদায়কারী, হৃদয় জয়, দাসমুক্তি, ঋণগ্রস্ত, আল্লাহর পথ ও পথিক।',
          'নবীজি রমজানে বেশি দান করতেন; তিনি বলেছেন, “যাকাত ইসলামের সেতু” — দারিদ্র্য বিমোচন ও সামাজিক সম্প্রীতি এর মূল লক্ষ্য।',
        ],
        detailsEn: [
          'Quran 2:183 ordains fasting; 9:103 ordains zakat.',
          'The eight categories of zakat recipients are defined in 9:60.',
          'Zakat purifies wealth and balances society.',
        ],
        lessonsBn:
          'ইবাদত কেবল ব্যক্তিগত নয় — রোজা আত্মশুদ্ধি দেয় আর যাকাত সমাজকে ন্যায়ভিত্তিক করে; দুটিই একসাথে চলে।',
        lessonsEn:
          'Worship is not only personal: fasting purifies the self while zakat makes society just.',
        citations: ['সূরা আল-বাকারা ২:১৮৩', 'সূরা আত-তাওবা ৯:৬০', 'সূরা আত-তাওবা ৯:১০৩'],
        hadithGradeBn: 'কুরআনিক',
      },
    ],
  },
  {
    id: 'badr',
    number: 20,
    titleBn: 'বদর যুদ্ধ — হক ও বাতিলের প্রথম নির্ণায়ক',
    titleEn: 'The Battle of Badr',
    spanBn: '১৭ রমজান, ২ হিজরি (৬২৪ খ্রি.)',
    spanEn: '17 Ramadan, 2 AH (624 CE)',
    introBn:
      '৩১৩ জন সাহাবি ১০০০ শত্রুর বিরুদ্ধে লড়াই করেন — আল্লাহর সাহায্যে মুসলিমরা প্রথম বড় বিজয় লাভ করেন।',
    introEn:
      '313 believers faced a thousand enemies and won a decisive victory with Allah’s help.',
    events: [
      {
        id: 'badr-battle',
        periodBn: '১৭ রমজান, ২ হিজরি',
        periodEn: '17 Ramadan, 2 AH',
        titleBn: 'যুদ্ধের প্রেক্ষাপট, ঘটনাপ্রবাহ ও ফলাফল',
        titleEn: 'Causes, Course & Outcome',
        summaryBn:
          'মুহাজিরদের সম্পদ লুটকারী কুরাইশ কাফেলাকে ধরতে বেরিয়ে দুপক্ষ বদরে মুখোমুখি হয়; মুসলিমরা ৩১৩, শত্রু ১০০০ — আল্লাহর ফেরেশতারা সাহায্য করেন।',
        summaryEn:
          'The two sides met at Badr: 313 Muslims against a thousand Quraysh; angels aided the believers.',
        detailsBn: [
          'নবীজি দুআ করেন: “হে আল্লাহ, এই ছোট দলটি যদি ধ্বংস হয় তবে পৃথিবীতে আপনার ইবাদতকারী কেউ থাকবে না।”',
          'আল্লাহ কুরআনে ঘোষণা করেন: “নিশ্চয়ই আল্লাহ বদরে তোমাদের সাহায্য করেছেন, যখন তোমরা ছিলে দুর্বল” (৩:১২৩)।',
          'শত্রুর ৭০ জন নিহত ও ৭০ জন বন্দী হয়; মুসলিম শহীদ ১৪ জন। বন্দীদের মুক্তিপণ ছিল শিক্ষা দেওয়া বা অর্থ।',
          'বদরকে কুরআনে “ইয়াওমুল ফুরকান” (সত্য-মিথ্যার পার্থক্যের দিন) বলা হয়েছে (৮:৪১)।',
        ],
        detailsEn: [
          '313 Muslims defeated a thousand Quraysh.',
          'Allah sent angels as reinforcement (3:123).',
          'Seventy enemies were killed and seventy captured; fourteen Muslims were martyred.',
        ],
        lessonsBn:
          'সফলতা সংখ্যায় নয়, আল্লাহর সাহায্যে; আর যুদ্ধে বিজয়ী হয়েও মুসলিমরা নৈতিকতা ও বন্দীর প্রতি সদাচরণ দেখিয়েছে।',
        lessonsEn:
          'Victory comes from Allah, not numbers; even in triumph the Muslims showed restraint and mercy.',
        citations: ['সূরা আলে ইমরান ৩:১২৩', 'সূরা আল-আনফাল ৮:৪১', 'সহিহ বুখারি ৩৯৫৬'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'badr-lessons',
        periodBn: '২ হিজরি',
        periodEn: '2 AH',
        titleBn: 'বদরের শিক্ষা ও সাহাবিদের আত্মত্যাগ',
        titleEn: 'Lessons & Sacrifice',
        summaryBn:
          'বদর প্রমাণ করে সত্যের পক্ষে অল্পসংখ্যক মানুষও বড় শক্তিকে হারাতে পারে; সাহাবিদের ঈমান ও ত্যাগই ছিল মূল শক্তি।',
        summaryEn:
          'Badr showed that a small, sincere force can defeat a larger one.',
        detailsBn: [
          'আনসারদের নেতা সাদ ইবনে মুয়াজ (রা.) বলেছিলেন: “আমরা সমুদ্রেও যুদ্ধ করব, যদি আপনি বলেন।”',
          'নবীজি যুদ্ধের আগে সাহাবিদের সাথে পরামর্শ করেন — শূরা (পরামর্শ) ইসলামের রাষ্ট্রীয় নীতি।',
          'বদরের বিজয় মদীনায় মুসলিমদের অবস্থান সুদৃঢ় করে এবং আরব গোত্রগুলোর দৃষ্টিভঙ্গি বদলে দেয়।',
          'নবীজি বদরের শহীদদের সম্পর্কে বলেন, “তারা আমার কাছে জীবিতদের চেয়েও প্রিয়।”',
        ],
        detailsEn: [
          'The Ansar pledged to fight even in the sea.',
          'The Prophet consulted his companions before battle.',
          'Badr secured Madinah’s standing in Arabia.',
        ],
        lessonsBn:
          'পরামর্শ, ঐক্য ও আত্মত্যাগ — এই তিনটি গুণই বদরের বিজয়ের মূল কারণ; আজও মুসলিম উম্মতের জন্য এটাই পথ।',
        lessonsEn:
          'Consultation, unity and sacrifice won Badr; the same path serves the ummah today.',
        citations: ['সীরাতে ইবনে হিশাম ২/২৫৭', 'সহিহ বুখারি ৩৯৫৬', 'সূরা আল-আনফাল ৮:১৭'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'uhud',
    number: 21,
    titleBn: 'উহুদ যুদ্ধ — ধৈর্য ও আনুগত্যের পরীক্ষা',
    titleEn: 'The Battle of Uhud',
    spanBn: '৭ শাওয়াল, ৩ হিজরি (৬২৫ খ্রি.)',
    spanEn: '7 Shawwal, 3 AH (625 CE)',
    introBn:
      'তীরন্দাজদের অবস্থান ত্যাগের কারণে মুসলিমরা কঠিন পরাজয়ের মুখে পড়ে; নবীজি নিজেও আহত হন এবং হামজা (রা.) শহীদ হন।',
    introEn:
      'When the archers left their posts, the Muslims suffered a setback; the Prophet was wounded and Hamzah martyred.',
    events: [
      {
        id: 'uhud-battle',
        periodBn: '৭ শাওয়াল, ৩ হিজরি',
        periodEn: '7 Shawwal, 3 AH',
        titleBn: 'উহুদের ঘটনাপ্রবাহ ও কুরআনের বিশ্লেষণ',
        titleEn: 'The Course of Uhud',
        summaryBn:
          'প্রথমে মুসলিমরা বিজয়ের কাছাকাছি পৌঁছায়; কিন্তু তীরন্দাজরা নির্দেশ অমান্য করে অবস্থান ছাড়লে খালিদ ইবনে ওয়ালিদের অশ্বারোহী বাহিনী পেছন থেকে আক্রমণ করে।',
        summaryEn:
          'Victory slipped away when the archers disobeyed and the cavalry attacked from behind.',
        detailsBn: [
          'নবীজি ৭০ জন তীরন্দাজকে উহুদ পাহাড়ের গিরিপথে নিয়োগ করেন এবং বলেছিলেন: “আমাদের পিছন থেকে কেউ আসুক বা না আসুক, তোমরা স্থান ছাড়বে না।”',
          'তীরন্দাজরা গনিমতের মাল দেখে অবস্থান ছাড়লে খালিদ ইবনে ওয়ালিদ সুযোগ নিয়ে পেছন থেকে আক্রমণ করেন।',
          'কুরআন এই ঘটনার কারণ ব্যাখ্যা করে: “তোমরা ব্যর্থ হলে আল্লাহর নির্দেশের অবাধ্যতার কারণে” (৩:১৫২)।',
          'হামজা (রা.) শহীদ হন; নবীজি আহত হয়ে রক্ত ঝরলেও বলেন, “হে আল্লাহ, আমার জাতিকে ক্ষমা করুন, তারা জানে না।”',
        ],
        detailsEn: [
          'Seventy archers were ordered never to leave their post.',
          'They left for spoils; Khalid’s cavalry attacked from behind.',
          'The Quran attributes the setback to disobedience (3:152).',
        ],
        lessonsBn:
          'আনুগত্য ও শৃঙ্খলা ছাড়া বিজয় টেকে না; আর ব্যর্থতার পরও নবীজি উম্মতের জন্য ক্ষমা প্রার্থনা করেছেন।',
        lessonsEn:
          'Discipline and obedience are essential; even after defeat, the Prophet prayed for his people’s forgiveness.',
        citations: ['সূরা আলে ইমরান ৩:১৫২–১৫৫', 'সহিহ বুখারি ৪০৭২', 'সীরাতে ইবনে হিশাম ৩/১০'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'uhud-lessons',
        periodBn: '৩ হিজরি',
        periodEn: '3 AH',
        titleBn: 'উহুদের শিক্ষা ও শহীদদের মর্যাদা',
        titleEn: 'Lessons & the Honour of Martyrs',
        summaryBn:
          'উহুদ প্রমাণ করে দুনিয়ার লোভ ঈমানকে ক্ষতিগ্রস্ত করে; শহীদরা জীবিত — আল্লাহর কাছে রিযিকপ্রাপ্ত।',
        summaryEn:
          'Uhud shows how love of the world weakens faith; martyrs are alive with their Lord.',
        detailsBn: [
          'কুরআন বলে: “আল্লাহর পথে নিহতদের মৃত বলো না; বরং তারা জীবিত, কিন্তু তোমরা অনুভব করো না” (২:১৫৪)।',
          'নবীজি উহুদ শহীদদের দাফনের সময় বলেছিলেন: “আমি তাদের ব্যাপারে সাক্ষ্য দেব।”',
          'এই যুদ্ধের পর মুসলিমরা শিক্ষা নিয়ে আরও সংগঠিত হয় এবং হুদায়বিয়ার সন্ধি পর্যন্ত ধৈর্যের কৌশল গ্রহণ করে।',
          'উহুদ থেকে শিক্ষা: শত্রুর প্রতি দয়া ও নবীজির প্রতি আনুগত্য — পরাজয়ের পরও মুসলিমরা নৈতিক উচ্চতায় ছিলেন।',
        ],
        detailsEn: [
          'Quran 2:154 declares martyrs alive with their Lord.',
          'The Prophet testified for the martyrs of Uhud.',
          'The community reorganised and adopted patient strategy.',
        ],
        lessonsBn:
          'পরাজয়ও শিক্ষার অংশ; শহীদের মর্যাদা সর্বোচ্চ — এই বিশ্বাসই মুমিনকে সাহস দেয়।',
        lessonsEn:
          'Defeat teaches; the highest honour belongs to martyrs — this belief gives believers courage.',
        citations: ['সূরা আল-বাকারা ২:১৫৪', 'সহিহ বুখারি ৪০৪৩', 'সীরাতে ইবনে হিশাম ৩/৪৫'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
];
