import type { SeerahChapter } from '../types';

/** Chapters 1–14: pre-Islamic Arabia through the pledge of Aqabah. */
export const SEERAH_CHAPTERS_PART1: SeerahChapter[] = [
  {
    id: 'arabia-jahiliyyah',
    number: 1,
    titleBn: 'আরব উপদ্বীপ ও মক্কার অবস্থা — জাহিলি যুগের পটভূমি',
    titleEn: 'Arabia & Makkah Before Islam',
    spanBn: 'নবুওয়াতের পূর্বকাল',
    spanEn: 'Pre-Islamic era',
    introBn:
      'নবুওয়াতের পূর্বে আরব ছিল গোত্রীয় সংঘর্ষ, মূর্তিপূজা ও সামাজিক অন্যায়ে জর্জরিত; তবু কাবা, হজ, আরবি ভাষা ও ইবরাহিম (আ.)-এর কিছু নিদর্শন টিকে ছিল। এই পটভূমি বুঝলেই নবুওয়াতের প্রয়োজনীয়তা স্পষ্ট হয়।',
    introEn:
      'Pre-Islamic Arabia was fragmented by tribal warfare, idolatry and social injustice, yet the Ka’bah, Hajj and the Arabic language survived as remnants of Ibrahim’s legacy.',
    events: [
      {
        id: 'arabia-political-religious',
        periodBn: '৫ম–৬ষ্ঠ শতক',
        periodEn: '5th–6th century CE',
        titleBn: 'ধর্মীয় ও রাজনৈতিক অবস্থা: ৩৬০ মূর্তি, গোত্রীয় যুদ্ধ ও সাম্রাজ্যের চাপ',
        titleEn: 'Religious & Political Conditions',
        summaryBn:
          'কাবার চারপাশে ৩৬০টি মূর্তি স্থাপিত হয়, লাত-মানাত-উযযাকে উপাস্য বানানো হয়; পারস্য ও রোমের মধ্যে আরব ব্যবসায়িক ও রাজনৈতিকভাবে চাপের মুখে ছিল।',
        summaryEn:
          'Hundreds of idols surrounded the Ka’bah; Lat, Manat and Uzza were worshipped, while Arabia sat between the Persian and Roman empires.',
        detailsBn: [
          'কুরাইশরা নিজেদের কাবা ও হজের রক্ষক দাবি করলেও তাওহীদ ভুলে মূর্তিপূজায় লিপ্ত হয়; হুবাল ছিল কাবার সর্ববৃহৎ মূর্তি।',
          'ইহুদি ও খ্রিস্টান সম্প্রদায়ও বিকৃত তাওরাত-ইনজিল ধারণ করত; ইবরাহিম (আ.)-এর খাঁটি তাওহীদের অনুসারী “হানিফ”রা ছিলেন অল্পসংখ্যক।',
          'গোত্রীয় “আসাবিয়্যাহ” ছিল সর্বোচ্চ আইন — এক গোত্রের অপরাধে গোটা গোত্র যুদ্ধে জড়াত, যুদ্ধ চলত কয়েক দশক ধরে।',
          'নিরাপত্তাহীনতার কারণে কাবা ঘরের মূল্যবান সম্পদ ও হাজরে আসওয়াদ লুণ্ঠনের শিকার হয়।',
        ],
        detailsEn: [
          'Quraysh guarded the Ka’bah yet worshipped idols; Hubal was the largest.',
          'Jewish and Christian communities held corrupted scriptures; a few hanifs kept pure monotheism.',
          'Tribal loyalty (asabiyyah) was the law — one crime could spark decades of war.',
        ],
        lessonsBn:
          'মানব সমাজ যখন ওহি থেকে বিচ্ছিন্ন হয়, তখন সে নিজের হাতে অন্যায় ও অস্থিরতার নিয়ম বানিয়ে ফেলে — সমাধান কেবল নবুওয়াতেই।',
        lessonsEn:
          'Cut off from revelation, societies legislate injustice for themselves; only prophethood restores moral order.',
        citations: ['সূরা আল-ফীল ১০৫:১–৫', 'সীরাতে ইবনে হিশাম ১/১০৫', 'আর-রাহীকুল মাখতূম, ১ম অধ্যায়'],
        hadithGradeBn: 'ঐতিহাসিক বর্ণনা',
      },
      {
        id: 'arabia-social-moral',
        periodBn: '৫ম–৬ষ্ঠ শতক',
        periodEn: '5th–6th century CE',
        titleBn: 'সামাজিক ও নৈতিক অবক্ষয়: কন্যা সন্তান হত্যা, সুদ ও দাসপ্রথা',
        titleEn: 'Social & Moral Decay',
        summaryBn:
          'কন্যা সন্তান জীবন্ত কবর দেওয়া, সুদভিত্তিক শোষণ, মদ্যপান, জুয়া ও নারীর প্রতি অবিচার ছিল সাধারণ ব্যাপার — কুরআন এই অবস্থাকে “জাহিলিয়াত” নাম দিয়েছে।',
        summaryEn:
          'Female infanticide, usury, gambling and the abuse of women were routine; the Quran calls this era jahiliyyah.',
        detailsBn: [
          'কুরআন স্পষ্ট বলেছে: “তারা যখন কন্যা সন্তানের সুসংবাদ পেত, তখন মুখ কালো হয়ে যেত” (৪৩:১৭) — এবং জীবন্ত দাফনের নিন্দা করেছে (৮১:৮–৯)।',
          'সুদ এত ব্যাপক ছিল যে ঋণ পরিশোধ না হলে ঋণদাতা ঋণগ্রস্তের পরিবারকে দাস বানিয়ে নিত; মদ্যপান ও জুয়া ছিল গোত্রীয় গর্বের অংশ।',
          'বিবাহ ও উত্তরাধিকারে নারীর কোনো অধিকার ছিল না; স্বামী মৃত্যুর পর নারীকে সম্পত্তির মতো উত্তরাধিকারী গণ্য করা হতো।',
          'দাসপ্রথা অর্থনীতির ভিত্তি ছিল; যুদ্ধবন্দী ও ঋণগ্রস্তরা দাসে পরিণত হতো।',
        ],
        detailsEn: [
          'The Quran condemns female infanticide (81:8–9) and the shame attached to daughters (43:17).',
          'Usury and gambling were normal; women had no inheritance rights.',
          'Slavery underpinned the economy.',
        ],
        lessonsBn:
          'ইসলামের আগমন নারী, দাস, এতিম ও দুর্বলের অধিকার প্রতিষ্ঠা করেছিল — এই সংস্কারই নবুওয়াতের সত্যতার অন্যতম প্রমাণ।',
        lessonsEn:
          'Islam’s first social achievement was restoring the rights of women, orphans, slaves and the weak.',
        citations: ['সূরা আত-তাকভীর ৮১:৮–৯', 'সূরা আয-যুখরুফ ৪৩:১৭', 'সূরা আল-জুমুআ ৬২:২'],
        hadithGradeBn: 'কুরআনিক',
      },
    ],
  },
  {
    id: 'birth-lineage',
    number: 2,
    titleBn: 'বরকতময় জন্ম ও বংশপরিচয় (আমুল ফীল)',
    titleEn: 'Blessed Birth & Noble Lineage',
    spanBn: '৫৭০ খ্রি. (রবিউল আউয়াল)',
    spanEn: '570 CE',
    introBn:
      'আবরাহার হস্তী বাহিনী ধ্বংস হওয়ার বছরেই মক্কায় জন্মগ্রহণ করেন মুহাম্মদ ﷺ — বানু হাশিমের সর্বোচ্চ বংশে, পিতৃহীন অবস্থায়।',
    introEn:
      'In the Year of the Elephant, Muhammad ﷺ was born into Banu Hashim, already fatherless.',
    events: [
      {
        id: 'birth-amul-feel',
        periodBn: '১২ রবিউল আউয়াল, ৫৭০ খ্রি.',
        periodEn: '12 Rabi al-Awwal, 570 CE',
        titleBn: 'জন্ম, নামকরণ ও পিতৃহীনতা',
        titleEn: 'Birth, Naming & Orphanhood',
        summaryBn:
          'পিতা আবদুল্লাহ মদীনায় ইন্তেকাল করেন জন্মের আগেই; দাদা আবদুল মুত্তালিব নবজাতকের নাম রাখেন “মুহাম্মদ”।',
        summaryEn:
          'His father Abdullah died before his birth; grandfather Abdul Muttalib named him Muhammad.',
        detailsBn: [
          'পূর্ণ নাম: মুহাম্মদ ইবনে আবদুল্লাহ ইবনে আবদুল মুত্তালিব ইবনে হাশিম ইবনে আবদে মানাফ — ইসমাইল (আ.)-এর বংশধারা।',
          'মাতা আমিনা বিনতে ওয়াহাব; জন্মের পর দাদা আবদুল মুত্তালিব তাকে কাবার কাছে নিয়ে আল্লাহর শুকরিয়া আদায় করেন।',
          'আবরাহার হস্তীবাহিনীর ধ্বংস (সূরা আল-ফীল) ছিল আল্লাহর বিশেষ নিদর্শন, যা মক্কাবাসীর স্মৃতিতে সদ্য ছিল।',
          'নবুওয়াতের পর রাসূল ﷺ নিজের জন্ম সম্পর্কে বলেছেন, তিনি ইবরাহিম (আ.)-এর দুআ, ঈসা (আ.)-এর সুসংবাদ ও মায়ের স্বপ্নের ফল।',
        ],
        detailsEn: [
          'Full name: Muhammad ibn Abdullah ibn Abdul Muttalib of Banu Hashim, descendant of Ismail (AS).',
          'Mother: Aminah bint Wahb; grandfather Abdul Muttalib gave thanks at the Ka’bah.',
          'His birth followed the destruction of Abrahah’s army (Surah Al-Fil).',
        ],
        lessonsBn:
          'আল্লাহ তাঁর শেষ নবীকে সমাজের সবচেয়ে সম্মানিত বংশে পাঠিয়েছেন, যাতে মানুষের কাছে তাঁর পরিচয় ও আমানতদারিতা প্রশ্নাতীত হয়।',
        lessonsEn:
          'Allah placed the final Prophet in the most respected lineage so his honesty would be beyond dispute.',
        citations: ['সূরা আল-ফীল ১০৫:১–৫', 'সীরাতে ইবনে হিশাম ১/১৫৭', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'সহিহ (সনদসহ সীরাত)',
      },
      {
        id: 'halimah-foster',
        periodBn: '৫৭০–৫৭৬ খ্রি.',
        periodEn: '570–576 CE',
        titleBn: 'হালিমা সাদিয়ার দুধপান ও বরকতের ঘটনা',
        titleEn: 'Foster Care with Halimah al-Sa’diyah',
        summaryBn:
          'বানু সাদ গোত্রে হালিমা (রা.)-এর ঘরে লালিত হন; তাঁর আগমনেই সেই ঘরে বরকত আসে।',
        summaryEn:
          'Raised in the household of Halimah al-Sa’diyah, where blessings multiplied after his arrival.',
        detailsBn: [
          'মক্কার সম্ভ্রান্ত পরিবারের সন্তানদের শহরের বাইরে বেদুইন গোত্রে দুধপান করানোর রীতি ছিল, যাতে বিশুদ্ধ আরবি ও সাহস শেখা যায়।',
          'হালিমা (রা.) বর্ণনা করেন, শুষ্ক স্তন ও ক্ষুধার্ত উষ্ট্রী নিয়ে আসার পর নবীজির আগমনেই দুধ প্রবাহিত হয় ও পরিবার সচ্ছল হয়ে যায়।',
          'এই সময়ে শিশু নবীকে দুধপান করান হালিমা ও সুওয়াইবা (আবু লাহাবের দাসী)।',
          'শৈশবেই তাঁর ভাষা ছিল নির্মল ও মুখ ছিল সদা হাস্যময়; খেলার সাথীরা তাঁকে “আল-আমিন” বলত।',
        ],
        detailsEn: [
          'Noble Makkan families sent infants to Bedouin tribes for pure Arabic and courage.',
          'Halimah’s household was blessed as soon as the infant arrived.',
          'He was nursed by both Thuwaybah and Halimah.',
        ],
        lessonsBn:
          'নবীজির জীবনের শুরু থেকেই বরকত ও সততা প্রকাশ পায় — প্রতিটি পর্যায়ে তিনি মানবতার জন্য রহমত।',
        lessonsEn:
          'Blessing and truthfulness marked his life from infancy; he was mercy at every stage.',
        citations: ['সহিহ মুসলিম ২৩১৬ (হালিমার বর্ণনা)', 'সীরাতে ইবনে হিশাম ১/১৬৪', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'childhood-guardians',
    number: 3,
    titleBn: 'শৈশব: মাতা, দাদা ও চাচার স্নেহছায়া',
    titleEn: 'Childhood Under Guardians',
    spanBn: '৫৭৬–৫৮৪ খ্রি.',
    spanEn: '576–584 CE',
    introBn:
      'ছয় বছর বয়সে মাতার ইন্তেকাল, আট বছর বয়সে দাদার ইন্তেকাল — এরপর চাচা আবু তালিবের সুরক্ষায় বেড়ে ওঠেন তিনি।',
    introEn:
      'His mother died when he was six and his grandfather when he was eight; his uncle Abu Talib then raised him.',
    events: [
      {
        id: 'mother-grandfather-death',
        periodBn: '৫৭৬–৫৭৮ খ্রি.',
        periodEn: '576–578 CE',
        titleBn: 'মাতা আমিনা ও দাদা আবদুল মুত্তালিবের ইন্তেকাল',
        titleEn: 'Death of Aminah & Abdul Muttalib',
        summaryBn:
          'মদীনার দিকে সফরে মাতা আমিনা ইন্তেকাল করেন; দুই বছর পর দাদাও ইন্তেকাল করেন, তখন নবীজির বয়স আট বছর।',
        summaryEn:
          'His mother died during a journey; his grandfather died two years later, leaving him at eight.',
        detailsBn: [
          'মাতা আমিনাকে আবওয়া নামক স্থানে দাফন করা হয়; নবীজি (সা.) পরবর্তীতে তাঁর কবর জিয়ারত করেছেন।',
          'দাদা আবদুল মুত্তালিবের মৃত্যুর পর সন্তানদের মধ্যে আবু তালিব নবীজির লালনপালনের দায়িত্ব নেন।',
          'এই এতিমত্ব কুরআনে সরাসরি উল্লেখিত: “তিনি কি আপনাকে এতিম পেয়ে আশ্রয় দেননি?” (৯৩:৬)।',
          'নবীজি ﷺ বলেছেন, তিনি জান্নাতে মাতা-পিতা, দাদা-দাদি ও চাচা-চাচীর সান্নিধ্য চেয়েছেন — এতিমের প্রতি তাঁর গভীর ভালোবাসা এর প্রমাণ।',
        ],
        detailsEn: [
          'His mother died at Abwa; he later visited her grave.',
          'His grandfather’s death left him under Abu Talib’s care.',
          'The Quran recalls this directly: “Did He not find you an orphan and give you refuge?” (93:6).',
        ],
        lessonsBn:
          'এতিমের প্রতি দয়া ও তাদের অধিকার রক্ষা ইসলামের মৌলিক নির্দেশ; নবীজি নিজেই এতিম ছিলেন।',
        lessonsEn:
          'Kindness to orphans is a core Islamic duty — the Prophet himself was one.',
        citations: ['সূরা আদ-দুহা ৯৩:৬', 'সীরাতে ইবনে হিশাম ১/১৬৮', 'সহিহ বুখারি ৫৩০৪ (এতিমের লালনপালন)'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'abu-talib-household',
        periodBn: '৫৭৮–৫৮৪ খ্রি.',
        periodEn: '578–584 CE',
        titleBn: 'আবু তালিবের ঘরে লালনপালন ও শামের সফর',
        titleEn: 'Life with Abu Talib & the Journey to Sham',
        summaryBn:
          'আবু তালিবের সংকীর্ণ সংসারে নবীজি পরিশ্রমী ও বিশ্বস্ত বালক হিসেবে বেড়ে ওঠেন; ১২ বছর বয়সে শাম সফরে বুহাইরা পাদ্রীর ঘটনা ঘটে।',
        summaryEn:
          'He grew up diligent and trustworthy in Abu Talib’s modest home; at twelve he joined a trade journey to Sham.',
        detailsBn: [
          'আবু তালিব ছিলেন বনু হাশিমের প্রধান ও কাবা রক্ষণাবেক্ষণের দায়িত্বপ্রাপ্ত; তাঁর ঘরে অভাব থাকলেও নবীজিকে তিনি নিজ সন্তানদের চেয়ে বেশি ভালোবাসতেন।',
          'নবীজি ছোটবেলায় ভেড়া চরাতেন — পরবর্তীতে বলেছেন, প্রত্যেক নবীই ভেড়া চরিয়েছেন (সহিহ বুখারি ২২৬২)।',
          'শাম সফরে বুহাইরা পাদ্রী নবীজির চেহারায় নবুওয়াতের লক্ষণ দেখে আবু তালিবকে ফিরে যাওয়ার পরামর্শ দেন।',
          'এই সফরেই নবীজি ব্যবসায়ের প্রাথমিক অভিজ্ঞতা ও সততার খ্যাতি অর্জন করেন।',
        ],
        detailsEn: [
          'Abu Talib was chief of Banu Hashim and guardian of the Ka’bah.',
          'The Prophet tended sheep as a boy and later noted every prophet did so (Bukhari 2262).',
          'On the journey to Sham, the monk Bahira recognised signs of prophethood.',
        ],
        lessonsBn:
          'পরিশ্রম ও দায়িত্ববোধ শৈশবেই নবীজির চরিত্রের অংশ হয়ে গিয়েছিল; পশু চরানো ও ব্যবসা তাঁকে মানুষ চেনার শিক্ষা দিয়েছে।',
        lessonsEn:
          'Hard work and responsibility shaped him early; shepherding and trade taught him to know people.',
        citations: ['সহিহ বুখারি ২২৬২', 'সীরাতে ইবনে হিশাম ১/১৮০', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'youth-al-amin',
    number: 4,
    titleBn: 'যুবকাল, হিলফুল ফুযুল ও আল-আমিন উপাধি',
    titleEn: 'Youth, Hilf al-Fudul & Al-Amin',
    spanBn: '৫৮৪–৫৯৫ খ্রি.',
    spanEn: '584–595 CE',
    introBn:
      'যৌবনে তিনি মূর্তিপূজা, মদ্যপান ও অন্যায় থেকে সম্পূর্ণ দূরে ছিলেন; সততা ও আমানতদারিতার কারণে মক্কাবাসী তাঁকে “আল-আমিন” নাম দেয়।',
    introEn:
      'In his youth he stayed entirely away from idolatry, drinking and injustice; Makkans called him Al-Amin.',
    events: [
      {
        id: 'hilf-al-fudul',
        periodBn: '৫৯০ খ্রি.',
        periodEn: '590 CE',
        titleBn: 'হিলফুল ফুযুল: মজলুমের পক্ষে চুক্তি',
        titleEn: 'Hilf al-Fudul — the Alliance of Justice',
        summaryBn:
          'এক ইয়েমেনি ব্যবসায়ীর প্রতি জুলুমের প্রতিক্রিয়ায় মক্কার ন্যায়পরায়ণ ব্যক্তিরা মজলুমের পক্ষে চুক্তি করেন; নবীজি ছিলেন এতে অংশগ্রহণকারী।',
        summaryEn:
          'After a Yemeni merchant was wronged, Makkah’s honourable men pledged to defend the oppressed; the Prophet joined.',
        detailsBn: [
          'চুক্তির শর্ত ছিল: মক্কায় কোনো মজলুমের ওপর জুলুম হলে সবাই মিলে তার পক্ষে দাঁড়াবে, যতক্ষণ না তার হক ফিরিয়ে দেওয়া হয়।',
          'নবীজি ﷺ পরে বলেছেন, তিনি এই চুক্তিতে যোগ দিতে গর্ববোধ করেন এবং নবুওয়াতের পরও ডাকলে তিনি সাড়া দিতেন।',
          'এটি প্রমাণ করে ইসলামের আগেই তিনি ন্যায় ও মানবাধিকারের প্রতি অঙ্গীকারবদ্ধ ছিলেন।',
          'হিলফুল ফুযুল আধুনিক মানবাধিকার চেতনার সঙ্গে তুলনীয় — তবে তা ছিল সীমিত, ইসলামই একে সর্বজনীন করেছে।',
        ],
        detailsEn: [
          'The pact bound its members to defend any wronged person in Makkah until justice was restored.',
          'The Prophet later said he would answer the alliance’s call even after prophethood.',
          'It shows his pre-Islamic commitment to justice.',
        ],
        lessonsBn:
          'ন্যায়ের পক্ষে সবাইকে একত্র হওয়া ইসলামের শিক্ষা; মুমিন কখনো জুলুমের সামনে নীরব থাকতে পারে না।',
        lessonsEn:
          'Uniting for justice is Islamic teaching; a believer cannot remain silent before oppression.',
        citations: ['সীরাতে ইবনে হিশাম ১/১৪১', 'সহিহ বুখারি ২২৯৬ (চুক্তি স্মরণ)', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'হাসান/সহিহ সূত্রে',
      },
      {
        id: 'trustworthiness',
        periodBn: '৫৯০–৫৯৫ খ্রি.',
        periodEn: '590–595 CE',
        titleBn: 'আল-আমিন: আমানতদারিতার সর্বোচ্চ দৃষ্টান্ত',
        titleEn: 'Al-Amin — The Trustworthy',
        summaryBn:
          'মক্কাবাসী নিজেদের ধনসম্পদ তাঁর কাছে আমানত রাখত; তিনি কখনো মিথ্যা বলেননি, কখনো আমানতের খিয়ানত করেননি।',
        summaryEn:
          'Makkans entrusted him with their wealth; he never lied nor betrayed a trust.',
        detailsBn: [
          'মক্কায় তাঁর উপাধি ছিল “আল-আমিন” (বিশ্বস্ত) ও “আস-সাদিক” (সত্যবাদী) — শত্রুরাও তাঁকে মিথ্যাবাদী বলে অভিযুক্ত করতে পারেনি।',
          'হেরা গুহায় প্রথম ওহির পর খাদিজা (রা.) তাঁর চরিত্রের সাক্ষ্য দেন: “আল্লাহ আপনাকে কখনো অপমান করবেন না; আপনি আত্মীয়ের খোঁজ নেন, অসহায়ের বোঝা বহন করেন, অতিথিকে দান করেন।”',
          'মক্কা বিজয়ের দিন যারা তাঁকে হত্যার ষড়যন্ত্র করেছিল, তাদেরও তিনি সাধারণ ক্ষমা দেন — আমানতের প্রতি তাঁর অঙ্গীকার আজীবন অটুট ছিল।',
          'তাঁর সততা সম্পর্কে আল্লাহ নিজেই ঘোষণা করেছেন: “তিনি নিজের প্রবৃত্তির কথা বলে না” (৫৩:৩)।',
        ],
        detailsEn: [
          'Known as Al-Amin (the trustworthy) and As-Sadiq (the truthful), even by opponents.',
          'Khadijah (RA) testified to his character after the first revelation.',
          'Allah declares: “He does not speak out of desire” (53:3).',
        ],
        lessonsBn:
          'দাওয়াতের সবচেয়ে বড় দলিল সততার সাথে জীবনের বাস্তবতা — চরিত্রই মানুষের হৃদয় জয় করে।',
        lessonsEn:
          'Character is the strongest evidence for the message; integrity wins hearts.',
        citations: ['সূরা আন-নাজম ৫৩:৩', 'সহিহ বুখারি ৩', 'সীরাতে ইবনে হিশাম ১/১৯৩'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'marriage-khadijah',
    number: 5,
    titleBn: 'খাদিজা (রা.)-এর সাথে বিবাহ ও পারিবারিক জীবন',
    titleEn: 'Marriage to Khadijah & Family Life',
    spanBn: '৫৯৫ খ্রি.',
    spanEn: '595 CE',
    introBn:
      '২৫ বছর বয়সে খাদিজা বিনতে খুওয়াইলিদ (রা.)-এর সাথে বিবাহ — এই দাম্পত্য ইসলামের প্রথম ঘর, প্রথম দাওয়াতের আশ্রয়।',
    introEn:
      'At twenty-five he married Khadijah (RA); their home became the first refuge of Islam.',
    events: [
      {
        id: 'khadijah-marriage',
        periodBn: '৫৯৫ খ্রি.',
        periodEn: '595 CE',
        titleBn: 'ব্যবসায়িক আমানত থেকে পবিত্র বিবাহ',
        titleEn: 'From Trade Trust to Blessed Marriage',
        summaryBn:
          'খাদিজা (রা.)-এর ব্যবসা পরিচালনার সুযোগে নবীজির সততা প্রমাণিত হয়; খাদিজা (রা.) নিজেই বিবাহের প্রস্তাব পাঠান।',
        summaryEn:
          'His honesty in managing Khadijah’s trade led her to propose marriage.',
        detailsBn: [
          'খাদিজা (রা.) ছিলেন মক্কার অন্যতম ধনী ও সম্মানিত ব্যবসায়ী নারী; তিনি নবীজিকে নিজের কাফেলার দায়িত্ব দেন।',
          'আমানতদারিতা ও লাভ দেখে খাদিজা (রা.) মাইসারাকে মাধ্যমে প্রস্তাব পাঠান; বিবাহে অংশ নেন আবু তালিব ও হামজা।',
          'বিবাহকালে নবীজির বয়স ২৫, খাদিজা (রা.)-এর বয়স ৪০; দাম্পত্য ২৫ বছর স্থায়ী হয় এবং খাদিজা (রা.)-এর জীবদ্দশায় তিনি দ্বিতীয় বিবাহ করেননি।',
          'সন্তান: কাসিম, আবদুল্লাহ, জয়নাব, রুকাইয়া, উম্মে কুলসুম ও ফাতিমা (রা.)।',
        ],
        detailsEn: [
          'Khadijah (RA) was a leading Makkan businesswoman who entrusted him with her caravan.',
          'Impressed by his honesty, she proposed; the marriage lasted 25 years.',
          'Children: Qasim, Abdullah, Zaynab, Ruqayyah, Umm Kulthum and Fatimah.',
        ],
        lessonsBn:
          'দাম্পত্য জীবনের ভিত্তি সম্পদ নয়, চরিত্র ও আমানতদারিতা; নবীজির ঘর ছিল শান্তি ও স্নেহের আদর্শ।',
        lessonsEn:
          'Marriage rests on character and trust, not wealth; his home was a model of peace and affection.',
        citations: ['সহিহ বুখারি ৩৮১৮', 'সীরাতে ইবনে হিশাম ১/১৮৭', 'সহিহ মুসলিম ২৪৩০'],
        hadithGradeBn: 'সহিহ',
      },
      {
        id: 'family-mercy',
        periodBn: '৫৯৫–৬১৯ খ্রি.',
        periodEn: '595–619 CE',
        titleBn: 'সন্তান-স্নেহ ও পারিবারিক দায়িত্ববোধ',
        titleEn: 'Mercy Within the Family',
        summaryBn:
          'নবীজি সন্তানদের প্রতি অত্যন্ত স্নেহশীল ছিলেন, ঘরের কাজে সাহায্য করতেন এবং কখনো খাদিজা (রা.)-কে কষ্ট দেননি।',
        summaryEn:
          'He was deeply affectionate with his children, helped at home, and never hurt Khadijah.',
        detailsBn: [
          'আয়েশা (রা.) বলেন, নবীজি ﷺ ঘরের কাজে সাহায্য করতেন, জুতা সেলাই করতেন ও পোশাক মেরামত করতেন (সহিহ বুখারি ৬৭৬)।',
          'সন্তান ইবরাহিমের মৃত্যুতে তিনি কাঁদেন; সাহাবিরা অবাক হলে বলেন, “এটা রহমত” (সহিহ বুখারি ১৩০৩)।',
          'দৌহিত্র হাসান-হুসাইনকে কোলে নিয়ে বলেন, “এরা আমার দুই ফুল” — পারিবারিক ভালোবাসা ইসলামের অংশ।',
          'খাদিজা (রা.)-এর ইন্তেকালের পরও তিনি তাঁর বোনদের সম্মান করতেন এবং খাদিজা (রা.)-এর কথা স্মরণ করে কাঁদতেন।',
        ],
        detailsEn: [
          'He mended his own clothes and shoes (Bukhari 676).',
          'He wept at his son Ibrahim’s death, saying “this is mercy” (Bukhari 1303).',
          'He honoured Khadijah’s memory long after her death.',
        ],
        lessonsBn:
          'রাসূল ﷺ ছিলেন কোমল হৃদয়ের পারিবারিক মানুষ — সন্তান-স্নেহ ও স্ত্রীর প্রতি সম্মান ইসলামের শিক্ষা।',
        lessonsEn:
          'The Prophet was a tender family man; affection and respect at home are Islamic values.',
        citations: ['সহিহ বুখারি ৬৭৬', 'সহিহ বুখারি ১৩০৩', 'সহিহ মুসলিম ২৩১৪'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
  {
    id: 'kabah-rebuild',
    number: 6,
    titleBn: 'কাবা পুনর্নির্মাণ ও হাজরে আসওয়াদ',
    titleEn: 'Rebuilding the Ka’bah & the Black Stone',
    spanBn: '৬০৫ খ্রি.',
    spanEn: '605 CE',
    introBn:
      '৩৫ বছর বয়সে কাবা পুনর্নির্মাণের সময় হাজরে আসওয়াদ স্থাপন নিয়ে গোত্রীয় সংঘাতের আশঙ্কা দেখা দেয়; নবীজির প্রজ্ঞা সংকট সমাধান করে।',
    introEn:
      'At thirty-five, a tribal feud over placing the Black Stone was resolved by his wisdom.',
    events: [
      {
        id: 'black-stone-dispute',
        periodBn: '৬০৫ খ্রি.',
        periodEn: '605 CE',
        titleBn: 'হাজরে আসওয়াদ স্থাপনের বিরোধ ও প্রজ্ঞাপূর্ণ মীমাংসা',
        titleEn: 'The Black Stone Dispute',
        summaryBn:
          'প্রতিটি গোত্র সম্মানের দাবি করলে নবীজি নিজের চাদর বিছিয়ে পাথর তার উপর রাখেন এবং প্রত্যেক গোত্রের নেতাকে একসাথে বহন করতে বলেন।',
        summaryEn:
          'He spread his cloak, placed the stone on it, and asked every tribal chief to lift it together.',
        detailsBn: [
          'বন্যা ও অগ্নিকাণ্ডে কাবা ক্ষতিগ্রস্ত হওয়ার পর কুরাইশরা তা পুনর্নির্মাণ করে; হাজরে আসওয়াদ স্থাপন নিয়ে বনু আবদে দার ও বনু কাবের মধ্যে রক্তক্ষয়ের হুমকি দেখা দেয়।',
          'নবীজির প্রস্তাব: পাথর চাদরে রেখে সব গোত্রপ্রধান একসাথে ধরে তুলবে এবং নবীজি নিজ হাতে স্থাপন করবেন।',
          'এতে প্রতিটি গোত্রের সম্মান রক্ষা পায় এবং মক্কায় গৃহযুদ্ধ এড়ানো যায়।',
          'এই ঘটনাই প্রমাণ করে তিনি ছিলেন সর্বোত্তম মীমাংসাকারী — শত্রুরাও তাঁর ন্যায়বিচারে আস্থা রাখত।',
        ],
        detailsEn: [
          'The Ka’bah had been damaged by flood and fire.',
          'His cloak solution preserved every tribe’s honour and prevented war.',
          'Even opponents trusted his judgment.',
        ],
        lessonsBn:
          'সংঘাত সমাধানে সম্মান ও ন্যায় উভয় রক্ষা করা সম্ভব — প্রজ্ঞা শক্তি নয়, ইনসাফ দিয়ে কাজ করে।',
        lessonsEn:
          'Wise leadership protects both honour and justice; it works through fairness, not force.',
        citations: ['সীরাতে ইবনে হিশাম ১/২০৯', 'আর-রাহীকুল মাখতূম', 'সহিহ বুখারি ১৫৮২ (হাজরে আসওয়াদ)'],
        hadithGradeBn: 'সহিহ (ঘটনা)',
      },
      {
        id: 'hira-retreat',
        periodBn: '৬০৫–৬১০ খ্রি.',
        periodEn: '605–610 CE',
        titleBn: 'হেরা গুহায় ধ্যান ও সত্যের সন্ধান',
        titleEn: 'Retreat in the Cave of Hira',
        summaryBn:
          'মক্কার সমাজের অন্যায় দেখে তিনি নির্জনে ধ্যান করতেন; রমজান মাসে হেরা গুহায় আল্লাহর ইবাদতে নিমগ্ন হতেন।',
        summaryEn:
          'Disturbed by society’s injustice, he retreated to the cave of Hira to worship in Ramadan.',
        detailsBn: [
          'হেরা গুহা জাবালে নূরের সর্বোচ্চ শিখরে অবস্থিত, কাবার দিকে মুখ করে; তিনি প্রায়ই একা সেখানে রাত কাটাতেন।',
          'খাদিজা (রা.) তাঁকে খাবার পৌঁছে দিতেন এবং তাঁর এই ধ্যানকে সমর্থন করতেন।',
          'তিনি স্বপ্নে সত্য দেখতে শুরু করেন — আয়েশা (রা.) বর্ণনা করেন, প্রথমেই তাঁর স্বপ্ন সত্যে পরিণত হতো (সহিহ বুখারি ৩)।',
          'এই একাকীত্ব ও চিন্তা ছিল ওহি লাভের প্রস্তুতি — আল্লাহ তাঁকে ধীরে ধীরে নবুওয়াতের জন্য প্রস্তুত করেন।',
        ],
        detailsEn: [
          'He spent nights alone in the cave of Hira facing the Ka’bah.',
          'Khadijah (RA) supported him and brought provisions.',
          'True dreams preceded revelation (Bukhari 3).',
        ],
        lessonsBn:
          'সত্যের সন্ধানী মানুষকে আল্লাহ পথ দেখান; ধৈর্য ও নির্জন ইবাদত অন্তরকে ওহি গ্রহণের যোগ্য করে।',
        lessonsEn:
          'Allah guides the sincere seeker; patience and worship prepare the heart for revelation.',
        citations: ['সহিহ বুখারি ৩', 'সীরাতে ইবনে হিশাম ১/২৩৬', 'আর-রাহীকুল মাখতূম'],
        hadithGradeBn: 'সহিহ',
      },
    ],
  },
];
