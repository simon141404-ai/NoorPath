import type { SurahWbwMap } from '../types';

/**
 * Curated offline word-by-word (Uthmani Arabic + Bengali + English + transliteration)
 * for all 16 bundled Surahs (87 Ayahs total).
 * Source attribution: Quran.com API v4 word-by-word corpus.
 */
export const BUNDLED_WBW: Record<number, SurahWbwMap> = {
  "1": {
    "1": [
      {
        "position": 1,
        "arabic": "بِسْمِ",
        "bn": "নামে",
        "en": "In (the) name",
        "transliteration": "bis'mi"
      },
      {
        "position": 2,
        "arabic": "ٱللَّهِ",
        "bn": "আল্লাহ (র)",
        "en": "(of) Allah",
        "transliteration": "l-lahi"
      },
      {
        "position": 3,
        "arabic": "ٱلرَّحْمَـٰنِ",
        "bn": "পরম করুণাময়",
        "en": "the Most Gracious",
        "transliteration": "l-raḥmāni"
      },
      {
        "position": 4,
        "arabic": "ٱلرَّحِيمِ",
        "bn": "অসীম দয়ালু",
        "en": "the Most Merciful",
        "transliteration": "l-raḥīmi"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "ٱلْحَمْدُ",
        "bn": "সকল প্রশংসা",
        "en": "All praises and thanks",
        "transliteration": "al-ḥamdu"
      },
      {
        "position": 2,
        "arabic": "لِلَّهِ",
        "bn": "আল্লাহ্‌রই জন্য",
        "en": "(be) to Allah",
        "transliteration": "lillahi"
      },
      {
        "position": 3,
        "arabic": "رَبِّ",
        "bn": "(যিনি) রব",
        "en": "the Lord",
        "transliteration": "rabbi"
      },
      {
        "position": 4,
        "arabic": "ٱلْعَـٰلَمِينَ",
        "bn": "সারা জগতের",
        "en": "of the universe",
        "transliteration": "l-ʿālamīna"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "ٱلرَّحْمَـٰنِ",
        "bn": "অশেষ করুণাময়",
        "en": "The Most Gracious",
        "transliteration": "al-raḥmāni"
      },
      {
        "position": 2,
        "arabic": "ٱلرَّحِيمِ",
        "bn": "পরম দয়ালু",
        "en": "the Most Merciful",
        "transliteration": "l-raḥīmi"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "مَـٰلِكِ",
        "bn": "অধিপতি",
        "en": "(The) Master",
        "transliteration": "māliki"
      },
      {
        "position": 2,
        "arabic": "يَوْمِ",
        "bn": "দিনের",
        "en": "(of the) Day",
        "transliteration": "yawmi"
      },
      {
        "position": 3,
        "arabic": "ٱلدِّينِ",
        "bn": "বিচারের",
        "en": "(of the) Judgment",
        "transliteration": "l-dīni"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "إِيَّاكَ",
        "bn": "আপনারই শুধু",
        "en": "You Alone",
        "transliteration": "iyyāka"
      },
      {
        "position": 2,
        "arabic": "نَعْبُدُ",
        "bn": "আমরা ইবাদত করি",
        "en": "we worship",
        "transliteration": "naʿbudu"
      },
      {
        "position": 3,
        "arabic": "وَإِيَّاكَ",
        "bn": "এবং আপনারই (কাছে  শুধু)",
        "en": "and You Alone",
        "transliteration": "wa-iyyāka"
      },
      {
        "position": 4,
        "arabic": "نَسْتَعِينُ",
        "bn": "আমরা সাহায্য চাই।",
        "en": "we ask for help",
        "transliteration": "nastaʿīnu"
      }
    ],
    "6": [
      {
        "position": 1,
        "arabic": "ٱهْدِنَا",
        "bn": "আমাদেরকে দেখান",
        "en": "Guide us",
        "transliteration": "ih'dinā"
      },
      {
        "position": 2,
        "arabic": "ٱلصِّرَٰطَ",
        "bn": "পথ",
        "en": "(to) the path",
        "transliteration": "l-ṣirāṭa"
      },
      {
        "position": 3,
        "arabic": "ٱلْمُسْتَقِيمَ",
        "bn": "সরল সঠিক",
        "en": "the straight",
        "transliteration": "l-mus'taqīma"
      }
    ],
    "7": [
      {
        "position": 1,
        "arabic": "صِرَٰطَ",
        "bn": "(সেই) পথে",
        "en": "(The) path",
        "transliteration": "ṣirāṭa"
      },
      {
        "position": 2,
        "arabic": "ٱلَّذِينَ",
        "bn": "যাদেরকে",
        "en": "(of) those",
        "transliteration": "alladhīna"
      },
      {
        "position": 3,
        "arabic": "أَنْعَمْتَ",
        "bn": "আপনি অনুগ্রহ দান করেছেন",
        "en": "You have bestowed (Your) Favors",
        "transliteration": "anʿamta"
      },
      {
        "position": 4,
        "arabic": "عَلَيْهِمْ",
        "bn": "তাদের উপর",
        "en": "on them",
        "transliteration": "ʿalayhim"
      },
      {
        "position": 5,
        "arabic": "غَيْرِ",
        "bn": "নয় (পথ)",
        "en": "not (of)",
        "transliteration": "ghayri"
      },
      {
        "position": 6,
        "arabic": "ٱلْمَغْضُوبِ",
        "bn": "অভিশপ্তদের",
        "en": "those who earned (Your) wrath",
        "transliteration": "l-maghḍūbi"
      },
      {
        "position": 7,
        "arabic": "عَلَيْهِمْ",
        "bn": "যাদের উপর (গজব পরেছে)",
        "en": "on themselves",
        "transliteration": "ʿalayhim"
      },
      {
        "position": 8,
        "arabic": "وَلَا",
        "bn": "এবং না",
        "en": "and not",
        "transliteration": "walā"
      },
      {
        "position": 9,
        "arabic": "ٱلضَّآلِّينَ",
        "bn": "পথভ্রষ্টদের",
        "en": "(of) those who go astray",
        "transliteration": "l-ḍālīna"
      }
    ]
  },
  "94": {
    "1": [
      {
        "position": 1,
        "arabic": "أَلَمْ",
        "bn": "করি দিই নি?",
        "en": "Have not",
        "transliteration": "alam"
      },
      {
        "position": 2,
        "arabic": "نَشْرَحْ",
        "bn": "আমরা উন্মুক্ত",
        "en": "We expanded",
        "transliteration": "nashraḥ"
      },
      {
        "position": 3,
        "arabic": "لَكَ",
        "bn": "তোমার জন্যে",
        "en": "for you",
        "transliteration": "laka"
      },
      {
        "position": 4,
        "arabic": "صَدْرَكَ",
        "bn": "তোমার বক্ষকে",
        "en": "your breast",
        "transliteration": "ṣadraka"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "وَوَضَعْنَا",
        "bn": "এবং আমরা নামিয়েছি",
        "en": "And We removed",
        "transliteration": "wawaḍaʿnā"
      },
      {
        "position": 2,
        "arabic": "عَنكَ",
        "bn": "তোমার থেকে",
        "en": "from you",
        "transliteration": "ʿanka"
      },
      {
        "position": 3,
        "arabic": "وِزْرَكَ",
        "bn": "তোমার ভার",
        "en": "your burden",
        "transliteration": "wiz'raka"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "ٱلَّذِىٓ",
        "bn": "যা",
        "en": "Which",
        "transliteration": "alladhī"
      },
      {
        "position": 2,
        "arabic": "أَنقَضَ",
        "bn": "ভেঙ্গে দিচ্ছিলো",
        "en": "weighed upon",
        "transliteration": "anqaḍa"
      },
      {
        "position": 3,
        "arabic": "ظَهْرَكَ",
        "bn": "তোমার পিঠ",
        "en": "your back",
        "transliteration": "ẓahraka"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "وَرَفَعْنَا",
        "bn": "ও আমরা সুউচ্চ করেছি",
        "en": "And We raised high",
        "transliteration": "warafaʿnā"
      },
      {
        "position": 2,
        "arabic": "لَكَ",
        "bn": "তোমার জন্যে",
        "en": "for you",
        "transliteration": "laka"
      },
      {
        "position": 3,
        "arabic": "ذِكْرَكَ",
        "bn": "তোমার খ্যাতি/ স্মরণকে",
        "en": "your reputation",
        "transliteration": "dhik'raka"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "فَإِنَّ",
        "bn": "অতএব নিশ্চয়ই",
        "en": "So indeed",
        "transliteration": "fa-inna"
      },
      {
        "position": 2,
        "arabic": "مَعَ",
        "bn": "সাথে",
        "en": "with",
        "transliteration": "maʿa"
      },
      {
        "position": 3,
        "arabic": "ٱلْعُسْرِ",
        "bn": "কষ্টের",
        "en": "the hardship",
        "transliteration": "l-ʿus'ri"
      },
      {
        "position": 4,
        "arabic": "يُسْرًا",
        "bn": "স্বস্তি (আছে)",
        "en": "(is) ease",
        "transliteration": "yus'ran"
      }
    ],
    "6": [
      {
        "position": 1,
        "arabic": "إِنَّ",
        "bn": "নিশ্চয়ই",
        "en": "Indeed",
        "transliteration": "inna"
      },
      {
        "position": 2,
        "arabic": "مَعَ",
        "bn": "সাথে",
        "en": "with",
        "transliteration": "maʿa"
      },
      {
        "position": 3,
        "arabic": "ٱلْعُسْرِ",
        "bn": "কষ্টের",
        "en": "the hardship",
        "transliteration": "l-ʿus'ri"
      },
      {
        "position": 4,
        "arabic": "يُسْرًۭا",
        "bn": "স্বস্তি (আছে)",
        "en": "(is) ease",
        "transliteration": "yus'ran"
      }
    ],
    "7": [
      {
        "position": 1,
        "arabic": "فَإِذَا",
        "bn": "অতএব যখনই",
        "en": "So when",
        "transliteration": "fa-idhā"
      },
      {
        "position": 2,
        "arabic": "فَرَغْتَ",
        "bn": "তুমি অবসর হও",
        "en": "you have finished",
        "transliteration": "faraghta"
      },
      {
        "position": 3,
        "arabic": "فَٱنصَبْ",
        "bn": "তুমি তখন ইবাদাত করো",
        "en": "then labor hard",
        "transliteration": "fa-inṣab"
      }
    ],
    "8": [
      {
        "position": 1,
        "arabic": "وَإِلَىٰ",
        "bn": "এবং প্রতি",
        "en": "And to",
        "transliteration": "wa-ilā"
      },
      {
        "position": 2,
        "arabic": "رَبِّكَ",
        "bn": "তোমার রবের",
        "en": "your Lord",
        "transliteration": "rabbika"
      },
      {
        "position": 3,
        "arabic": "فَٱرْغَب",
        "bn": "তখন মনোনিবেশ করো",
        "en": "turn your attention",
        "transliteration": "fa-ir'ghab"
      }
    ]
  },
  "97": {
    "1": [
      {
        "position": 1,
        "arabic": "إِنَّآ",
        "bn": "নিশ্চয়ই",
        "en": "Indeed, We",
        "transliteration": "innā"
      },
      {
        "position": 2,
        "arabic": "أَنزَلْنَـٰهُ",
        "bn": "তা আমরা অবতীর্ণ করেছি",
        "en": "revealed it",
        "transliteration": "anzalnāhu"
      },
      {
        "position": 3,
        "arabic": "فِى",
        "bn": "মধ্যে",
        "en": "in",
        "transliteration": "fī"
      },
      {
        "position": 4,
        "arabic": "لَيْلَةِ",
        "bn": "রাতের",
        "en": "(the) Night",
        "transliteration": "laylati"
      },
      {
        "position": 5,
        "arabic": "ٱلْقَدْرِ",
        "bn": "কদরের/ মহিমার",
        "en": "(of) Power",
        "transliteration": "l-qadri"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "وَمَآ",
        "bn": "এবং কিসে",
        "en": "And what",
        "transliteration": "wamā"
      },
      {
        "position": 2,
        "arabic": "أَدْرَىٰكَ",
        "bn": "তোমাকে জানাবে",
        "en": "can make you know",
        "transliteration": "adrāka"
      },
      {
        "position": 3,
        "arabic": "مَا",
        "bn": "কি সেই",
        "en": "what",
        "transliteration": "mā"
      },
      {
        "position": 4,
        "arabic": "لَيْلَةُ",
        "bn": "রাত",
        "en": "(the) Night",
        "transliteration": "laylatu"
      },
      {
        "position": 5,
        "arabic": "ٱلْقَدْرِ",
        "bn": "কদরের",
        "en": "(of) Power (is)",
        "transliteration": "l-qadri"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "لَيْلَةُ",
        "bn": "রাত",
        "en": "(The) Night",
        "transliteration": "laylatu"
      },
      {
        "position": 2,
        "arabic": "ٱلْقَدْرِ",
        "bn": "কদরের",
        "en": "(of) Power",
        "transliteration": "l-qadri"
      },
      {
        "position": 3,
        "arabic": "خَيْرٌۭ",
        "bn": "শ্রেষ্ঠ",
        "en": "(is) better",
        "transliteration": "khayrun"
      },
      {
        "position": 4,
        "arabic": "مِّنْ",
        "bn": "হতেও",
        "en": "than",
        "transliteration": "min"
      },
      {
        "position": 5,
        "arabic": "أَلْفِ",
        "bn": "হাজার",
        "en": "a thousand",
        "transliteration": "alfi"
      },
      {
        "position": 6,
        "arabic": "شَهْرٍۢ",
        "bn": "মাস",
        "en": "month(s)",
        "transliteration": "shahrin"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "تَنَزَّلُ",
        "bn": "অবতীর্ণ হয়",
        "en": "Descend",
        "transliteration": "tanazzalu"
      },
      {
        "position": 2,
        "arabic": "ٱلْمَلَـٰٓئِكَةُ",
        "bn": "ফেরেশতারা",
        "en": "the Angels",
        "transliteration": "l-malāikatu"
      },
      {
        "position": 3,
        "arabic": "وَٱلرُّوحُ",
        "bn": "এবং রূহ (জিব্রাঈল)",
        "en": "and the Spirit",
        "transliteration": "wal-rūḥu"
      },
      {
        "position": 4,
        "arabic": "فِيهَا",
        "bn": "তার মধ্যে",
        "en": "therein",
        "transliteration": "fīhā"
      },
      {
        "position": 5,
        "arabic": "بِإِذْنِ",
        "bn": "অনুমতিক্রমে",
        "en": "by (the) permission",
        "transliteration": "bi-idh'ni"
      },
      {
        "position": 6,
        "arabic": "رَبِّهِم",
        "bn": "তাদের রবের",
        "en": "(of) their Lord",
        "transliteration": "rabbihim"
      },
      {
        "position": 7,
        "arabic": "مِّن",
        "bn": "প্রত্যেক",
        "en": "for",
        "transliteration": "min"
      },
      {
        "position": 8,
        "arabic": "كُلِّ",
        "bn": "সব",
        "en": "every",
        "transliteration": "kulli"
      },
      {
        "position": 9,
        "arabic": "أَمْرٍۢ",
        "bn": "কাজে",
        "en": "affair",
        "transliteration": "amrin"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "سَلَـٰمٌ",
        "bn": "শান্তির",
        "en": "Peace",
        "transliteration": "salāmun"
      },
      {
        "position": 2,
        "arabic": "هِىَ",
        "bn": "সেই (রাত)",
        "en": "it (is)",
        "transliteration": "hiya"
      },
      {
        "position": 3,
        "arabic": "حَتَّىٰ",
        "bn": "পর্যন্ত",
        "en": "until",
        "transliteration": "ḥattā"
      },
      {
        "position": 4,
        "arabic": "مَطْلَعِ",
        "bn": "উদয়",
        "en": "(the) emergence",
        "transliteration": "maṭlaʿi"
      },
      {
        "position": 5,
        "arabic": "ٱلْفَجْرِ",
        "bn": "ঊষার",
        "en": "(of) the dawn",
        "transliteration": "l-fajri"
      }
    ]
  },
  "99": {
    "1": [
      {
        "position": 1,
        "arabic": "إِذَا",
        "bn": "যখন",
        "en": "When",
        "transliteration": "idhā"
      },
      {
        "position": 2,
        "arabic": "زُلْزِلَتِ",
        "bn": "প্রকম্পিত হবে",
        "en": "is shaken",
        "transliteration": "zul'zilati"
      },
      {
        "position": 3,
        "arabic": "ٱلْأَرْضُ",
        "bn": "পৃথিবী",
        "en": "the earth",
        "transliteration": "l-arḍu"
      },
      {
        "position": 4,
        "arabic": "زِلْزَالَهَا",
        "bn": "তার (ভীষণ) কম্পনে",
        "en": "(with) its earthquake",
        "transliteration": "zil'zālahā"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "وَأَخْرَجَتِ",
        "bn": "এবং বের করবে",
        "en": "And brings forth",
        "transliteration": "wa-akhrajati"
      },
      {
        "position": 2,
        "arabic": "ٱلْأَرْضُ",
        "bn": "পৃথিবী",
        "en": "the earth",
        "transliteration": "l-arḍu"
      },
      {
        "position": 3,
        "arabic": "أَثْقَالَهَا",
        "bn": "বোঝাগুলোকে তার",
        "en": "its burdens",
        "transliteration": "athqālahā"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "وَقَالَ",
        "bn": "এবং বলবে",
        "en": "And says",
        "transliteration": "waqāla"
      },
      {
        "position": 2,
        "arabic": "ٱلْإِنسَـٰنُ",
        "bn": "মানুষ",
        "en": "man",
        "transliteration": "l-insānu"
      },
      {
        "position": 3,
        "arabic": "مَا",
        "bn": "কি",
        "en": "What",
        "transliteration": "mā"
      },
      {
        "position": 4,
        "arabic": "لَهَا",
        "bn": "হয়েছে তার",
        "en": "(is) with it",
        "transliteration": "lahā"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "يَوْمَئِذٍۢ",
        "bn": "সেদিন",
        "en": "That Day",
        "transliteration": "yawma-idhin"
      },
      {
        "position": 2,
        "arabic": "تُحَدِّثُ",
        "bn": "সে বর্ণনা করবে",
        "en": "it will report",
        "transliteration": "tuḥaddithu"
      },
      {
        "position": 3,
        "arabic": "أَخْبَارَهَا",
        "bn": "তার বৃত্তান্ত",
        "en": "its news",
        "transliteration": "akhbārahā"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "بِأَنَّ",
        "bn": "কেননা",
        "en": "Because",
        "transliteration": "bi-anna"
      },
      {
        "position": 2,
        "arabic": "رَبَّكَ",
        "bn": "তোমার রব",
        "en": "your Lord",
        "transliteration": "rabbaka"
      },
      {
        "position": 3,
        "arabic": "أَوْحَىٰ",
        "bn": "আদেশ করবেন (এইরূপ করার)",
        "en": "inspired",
        "transliteration": "awḥā"
      },
      {
        "position": 4,
        "arabic": "لَهَا",
        "bn": "তাকে",
        "en": "[to] it",
        "transliteration": "lahā"
      }
    ],
    "6": [
      {
        "position": 1,
        "arabic": "يَوْمَئِذٍۢ",
        "bn": "সেদিন",
        "en": "That Day",
        "transliteration": "yawma-idhin"
      },
      {
        "position": 2,
        "arabic": "يَصْدُرُ",
        "bn": "বের হবে",
        "en": "will proceed",
        "transliteration": "yaṣduru"
      },
      {
        "position": 3,
        "arabic": "ٱلنَّاسُ",
        "bn": "মানুষ",
        "en": "the mankind",
        "transliteration": "l-nāsu"
      },
      {
        "position": 4,
        "arabic": "أَشْتَاتًۭا",
        "bn": "দলে দলে ভাগ হয়ে",
        "en": "(in) scattered groups",
        "transliteration": "ashtātan"
      },
      {
        "position": 5,
        "arabic": "لِّيُرَوْا۟",
        "bn": "দেখানোর জন্য",
        "en": "to be shown",
        "transliteration": "liyuraw"
      },
      {
        "position": 6,
        "arabic": "أَعْمَـٰلَهُمْ",
        "bn": "তাদের কৃতকর্মকে",
        "en": "their deeds",
        "transliteration": "aʿmālahum"
      }
    ],
    "7": [
      {
        "position": 1,
        "arabic": "فَمَن",
        "bn": "অতঃপর যে",
        "en": "So whoever",
        "transliteration": "faman"
      },
      {
        "position": 2,
        "arabic": "يَعْمَلْ",
        "bn": "করবে",
        "en": "does",
        "transliteration": "yaʿmal"
      },
      {
        "position": 3,
        "arabic": "مِثْقَالَ",
        "bn": "পরিমাণ",
        "en": "(equal to the) weight",
        "transliteration": "mith'qāla"
      },
      {
        "position": 4,
        "arabic": "ذَرَّةٍ",
        "bn": "অণু",
        "en": "(of) an atom",
        "transliteration": "dharratin"
      },
      {
        "position": 5,
        "arabic": "خَيْرًۭا",
        "bn": "সৎকর্ম",
        "en": "good",
        "transliteration": "khayran"
      },
      {
        "position": 6,
        "arabic": "يَرَهُۥ",
        "bn": "সে তা দেখবে",
        "en": "will see it",
        "transliteration": "yarahu"
      }
    ],
    "8": [
      {
        "position": 1,
        "arabic": "وَمَن",
        "bn": "এবং যে",
        "en": "And whoever",
        "transliteration": "waman"
      },
      {
        "position": 2,
        "arabic": "يَعْمَلْ",
        "bn": "করবে",
        "en": "does",
        "transliteration": "yaʿmal"
      },
      {
        "position": 3,
        "arabic": "مِثْقَالَ",
        "bn": "পরিমাণ",
        "en": "(equal to the) weight",
        "transliteration": "mith'qāla"
      },
      {
        "position": 4,
        "arabic": "ذَرَّةٍۢ",
        "bn": "অণু",
        "en": "(of) an atom",
        "transliteration": "dharratin"
      },
      {
        "position": 5,
        "arabic": "شَرًّۭا",
        "bn": "অসৎকর্ম",
        "en": "evil",
        "transliteration": "sharran"
      },
      {
        "position": 6,
        "arabic": "يَرَهُۥ",
        "bn": "সে তা  দেখবে",
        "en": "will see it",
        "transliteration": "yarahu"
      }
    ]
  },
  "102": {
    "1": [
      {
        "position": 1,
        "arabic": "أَلْهَىٰكُمُ",
        "bn": "তোমাদের মোহাচ্ছন্ন করে রেখেছে",
        "en": "Diverts you",
        "transliteration": "alhākumu"
      },
      {
        "position": 2,
        "arabic": "ٱلتَّكَاثُرُ",
        "bn": "প্রাচুর্যের প্রতিযোগিতা",
        "en": "the competition to increase",
        "transliteration": "l-takāthuru"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "حَتَّىٰ",
        "bn": "যতক্ষণ না",
        "en": "Until",
        "transliteration": "ḥattā"
      },
      {
        "position": 2,
        "arabic": "زُرْتُمُ",
        "bn": "তোমরা উপস্থিত হও",
        "en": "you visit",
        "transliteration": "zur'tumu"
      },
      {
        "position": 3,
        "arabic": "ٱلْمَقَابِرَ",
        "bn": "কবরসমূহে",
        "en": "the graves",
        "transliteration": "l-maqābira"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "كَلَّا",
        "bn": "এটা সঙ্গত নয়",
        "en": "Nay",
        "transliteration": "kallā"
      },
      {
        "position": 2,
        "arabic": "سَوْفَ",
        "bn": "শীঘ্রই",
        "en": "Soon",
        "transliteration": "sawfa"
      },
      {
        "position": 3,
        "arabic": "تَعْلَمُونَ",
        "bn": "তোমরা জানবে",
        "en": "you will know",
        "transliteration": "taʿlamūna"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "ثُمَّ",
        "bn": "আবার বলি",
        "en": "Then",
        "transliteration": "thumma"
      },
      {
        "position": 2,
        "arabic": "كَلَّا",
        "bn": "এটা সঙ্গত নয়",
        "en": "nay",
        "transliteration": "kallā"
      },
      {
        "position": 3,
        "arabic": "سَوْفَ",
        "bn": "শীঘ্রই",
        "en": "Soon",
        "transliteration": "sawfa"
      },
      {
        "position": 4,
        "arabic": "تَعْلَمُونَ",
        "bn": "তোমরা জানবে",
        "en": "you will know",
        "transliteration": "taʿlamūna"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "كَلَّا",
        "bn": "সাবধান!",
        "en": "Nay",
        "transliteration": "kallā"
      },
      {
        "position": 2,
        "arabic": "لَوْ",
        "bn": "যদি",
        "en": "If",
        "transliteration": "law"
      },
      {
        "position": 3,
        "arabic": "تَعْلَمُونَ",
        "bn": "তোমরা জানতে",
        "en": "you know",
        "transliteration": "taʿlamūna"
      },
      {
        "position": 4,
        "arabic": "عِلْمَ",
        "bn": "জ্ঞানে",
        "en": "(with) a knowledge",
        "transliteration": "ʿil'ma"
      },
      {
        "position": 5,
        "arabic": "ٱلْيَقِينِ",
        "bn": "নিশ্চিত",
        "en": "(of) certainty",
        "transliteration": "l-yaqīni"
      }
    ],
    "6": [
      {
        "position": 1,
        "arabic": "لَتَرَوُنَّ",
        "bn": "অবশ্যই তোমরা দেখবে",
        "en": "Surely you will see",
        "transliteration": "latarawunna"
      },
      {
        "position": 2,
        "arabic": "ٱلْجَحِيمَ",
        "bn": "দোযখ",
        "en": "the Hellfire",
        "transliteration": "l-jaḥīma"
      }
    ],
    "7": [
      {
        "position": 1,
        "arabic": "ثُمَّ",
        "bn": "আবার (শুনো)",
        "en": "Then",
        "transliteration": "thumma"
      },
      {
        "position": 2,
        "arabic": "لَتَرَوُنَّهَا",
        "bn": "অবশ্যই তা তোমরা দেখবে",
        "en": "surely you will see it",
        "transliteration": "latarawunnahā"
      },
      {
        "position": 3,
        "arabic": "عَيْنَ",
        "bn": "চোখে",
        "en": "(with the) eye",
        "transliteration": "ʿayna"
      },
      {
        "position": 4,
        "arabic": "ٱلْيَقِينِ",
        "bn": "প্রত্যয়",
        "en": "(of) certainty",
        "transliteration": "l-yaqīni"
      }
    ],
    "8": [
      {
        "position": 1,
        "arabic": "ثُمَّ",
        "bn": "পরে",
        "en": "Then",
        "transliteration": "thumma"
      },
      {
        "position": 2,
        "arabic": "لَتُسْـَٔلُنَّ",
        "bn": "অবশ্যই তোমাদের জিজ্ঞেস করা হবেই",
        "en": "surely you will be asked",
        "transliteration": "latus'alunna"
      },
      {
        "position": 3,
        "arabic": "يَوْمَئِذٍ",
        "bn": "সেদিন",
        "en": "that Day",
        "transliteration": "yawma-idhin"
      },
      {
        "position": 4,
        "arabic": "عَنِ",
        "bn": "সম্পর্কে",
        "en": "about",
        "transliteration": "ʿani"
      },
      {
        "position": 5,
        "arabic": "ٱلنَّعِيمِ",
        "bn": "নিয়ামতসমূহ",
        "en": "the pleasures",
        "transliteration": "l-naʿīmi"
      }
    ]
  },
  "103": {
    "1": [
      {
        "position": 1,
        "arabic": "وَٱلْعَصْرِ",
        "bn": "শপথ মহাকালের",
        "en": "By the time",
        "transliteration": "wal-ʿaṣri"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "إِنَّ",
        "bn": "নিশ্চয়ই",
        "en": "Indeed",
        "transliteration": "inna"
      },
      {
        "position": 2,
        "arabic": "ٱلْإِنسَـٰنَ",
        "bn": "মানুষ",
        "en": "mankind",
        "transliteration": "l-insāna"
      },
      {
        "position": 3,
        "arabic": "لَفِى",
        "bn": "অবশ্যই মধ্যে",
        "en": "(is) surely, in",
        "transliteration": "lafī"
      },
      {
        "position": 4,
        "arabic": "خُسْرٍ",
        "bn": "ক্ষতির",
        "en": "loss",
        "transliteration": "khus'rin"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "إِلَّا",
        "bn": "(তাদের) ছাড়া",
        "en": "Except",
        "transliteration": "illā"
      },
      {
        "position": 2,
        "arabic": "ٱلَّذِينَ",
        "bn": "যারা",
        "en": "those who",
        "transliteration": "alladhīna"
      },
      {
        "position": 3,
        "arabic": "ءَامَنُوا۟",
        "bn": "ঈমান এনেছে",
        "en": "believe",
        "transliteration": "āmanū"
      },
      {
        "position": 4,
        "arabic": "وَعَمِلُوا۟",
        "bn": "এবং করেছে",
        "en": "and do",
        "transliteration": "waʿamilū"
      },
      {
        "position": 5,
        "arabic": "ٱلصَّـٰلِحَـٰتِ",
        "bn": "সৎকর্মের",
        "en": "righteous deeds",
        "transliteration": "l-ṣāliḥāti"
      },
      {
        "position": 6,
        "arabic": "وَتَوَاصَوْا۟",
        "bn": "এবং পরস্পরকে উপদেশ দিয়েছে",
        "en": "and enjoin (each other)",
        "transliteration": "watawāṣaw"
      },
      {
        "position": 7,
        "arabic": "بِٱلْحَقِّ",
        "bn": "সত্যের",
        "en": "to the truth",
        "transliteration": "bil-ḥaqi"
      },
      {
        "position": 8,
        "arabic": "وَتَوَاصَوْا۟",
        "bn": "ও পরস্পরকে উপদেশ দিয়েছে",
        "en": "and enjoin (each other)",
        "transliteration": "watawāṣaw"
      },
      {
        "position": 9,
        "arabic": "بِٱلصَّبْرِ",
        "bn": "ধৈর্যের",
        "en": "to [the] patience",
        "transliteration": "bil-ṣabri"
      }
    ]
  },
  "105": {
    "1": [
      {
        "position": 1,
        "arabic": "أَلَمْ",
        "bn": "নাই কি",
        "en": "Have not",
        "transliteration": "alam"
      },
      {
        "position": 2,
        "arabic": "تَرَ",
        "bn": "তুমি দেখো",
        "en": "you seen",
        "transliteration": "tara"
      },
      {
        "position": 3,
        "arabic": "كَيْفَ",
        "bn": "কেমন",
        "en": "how",
        "transliteration": "kayfa"
      },
      {
        "position": 4,
        "arabic": "فَعَلَ",
        "bn": "করেছেন",
        "en": "dealt",
        "transliteration": "faʿala"
      },
      {
        "position": 5,
        "arabic": "رَبُّكَ",
        "bn": "তোমার রব",
        "en": "your Lord",
        "transliteration": "rabbuka"
      },
      {
        "position": 6,
        "arabic": "بِأَصْحَـٰبِ",
        "bn": "বাহিনীর সাথে",
        "en": "with (the) Companions",
        "transliteration": "bi-aṣḥābi"
      },
      {
        "position": 7,
        "arabic": "ٱلْفِيلِ",
        "bn": "হাতি",
        "en": "(of the) Elephant",
        "transliteration": "l-fīli"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "أَلَمْ",
        "bn": "নাই কি",
        "en": "Did not",
        "transliteration": "alam"
      },
      {
        "position": 2,
        "arabic": "يَجْعَلْ",
        "bn": "তিনি পরণত করে",
        "en": "He make",
        "transliteration": "yajʿal"
      },
      {
        "position": 3,
        "arabic": "كَيْدَهُمْ",
        "bn": "তাদের ষড়যন্ত্রকে",
        "en": "their plan",
        "transliteration": "kaydahum"
      },
      {
        "position": 4,
        "arabic": "فِى",
        "bn": "মধ্যে",
        "en": "go",
        "transliteration": "fī"
      },
      {
        "position": 5,
        "arabic": "تَضْلِيلٍۢ",
        "bn": "নিষ্ফলতার",
        "en": "astray",
        "transliteration": "taḍlīlin"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "وَأَرْسَلَ",
        "bn": "এবং পাঠিয়েছেন",
        "en": "And He sent",
        "transliteration": "wa-arsala"
      },
      {
        "position": 2,
        "arabic": "عَلَيْهِمْ",
        "bn": "তাদের বিরুদ্ধে",
        "en": "against them",
        "transliteration": "ʿalayhim"
      },
      {
        "position": 3,
        "arabic": "طَيْرًا",
        "bn": "পাখি",
        "en": "birds",
        "transliteration": "ṭayran"
      },
      {
        "position": 4,
        "arabic": "أَبَابِيلَ",
        "bn": "ঝাঁকে ঝাঁকে",
        "en": "(in) flocks",
        "transliteration": "abābīla"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "تَرْمِيهِم",
        "bn": "তাদের উপর নিক্ষেপ করে",
        "en": "Striking them",
        "transliteration": "tarmīhim"
      },
      {
        "position": 2,
        "arabic": "بِحِجَارَةٍۢ",
        "bn": "পাথরসমূহকে",
        "en": "with stones",
        "transliteration": "biḥijāratin"
      },
      {
        "position": 3,
        "arabic": "مِّن",
        "bn": "হতে",
        "en": "of",
        "transliteration": "min"
      },
      {
        "position": 4,
        "arabic": "سِجِّيلٍۢ",
        "bn": "কংকরের",
        "en": "baked clay",
        "transliteration": "sijjīlin"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "فَجَعَلَهُمْ",
        "bn": "অতঃপর তিনি তাদের করে দেন",
        "en": "Then He made them",
        "transliteration": "fajaʿalahum"
      },
      {
        "position": 2,
        "arabic": "كَعَصْفٍۢ",
        "bn": "ভুসির মতো",
        "en": "like straw",
        "transliteration": "kaʿaṣfin"
      },
      {
        "position": 3,
        "arabic": "مَّأْكُولٍۭ",
        "bn": "খাওয়া/ভক্ষিত",
        "en": "eaten up",
        "transliteration": "makūlin"
      }
    ]
  },
  "106": {
    "1": [
      {
        "position": 1,
        "arabic": "لِإِيلَـٰفِ",
        "bn": "যেহেতু আসক্তি আছে",
        "en": "For (the) familiarity",
        "transliteration": "liīlāfi"
      },
      {
        "position": 2,
        "arabic": "قُرَيْشٍ",
        "bn": "কুরাইশদের",
        "en": "(of the) Quraish",
        "transliteration": "qurayshin"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "إِۦلَـٰفِهِمْ",
        "bn": "আসক্তি আছে",
        "en": "Their familiarity",
        "transliteration": "īlāfihim"
      },
      {
        "position": 2,
        "arabic": "رِحْلَةَ",
        "bn": "ভ্রমণে",
        "en": "(with the) journey",
        "transliteration": "riḥ'lata"
      },
      {
        "position": 3,
        "arabic": "ٱلشِّتَآءِ",
        "bn": "শীতের",
        "en": "(of) winter",
        "transliteration": "l-shitāi"
      },
      {
        "position": 4,
        "arabic": "وَٱلصَّيْفِ",
        "bn": "ও গ্রীষ্মের",
        "en": "and summer",
        "transliteration": "wal-ṣayfi"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "فَلْيَعْبُدُوا۟",
        "bn": "অতএব তারা ইবাদত করুক",
        "en": "So let them worship",
        "transliteration": "falyaʿbudū"
      },
      {
        "position": 2,
        "arabic": "رَبَّ",
        "bn": "রবের",
        "en": "(the) Lord",
        "transliteration": "rabba"
      },
      {
        "position": 3,
        "arabic": "هَـٰذَا",
        "bn": "এই",
        "en": "(of) this",
        "transliteration": "hādhā"
      },
      {
        "position": 4,
        "arabic": "ٱلْبَيْتِ",
        "bn": "ঘরের",
        "en": "House",
        "transliteration": "l-bayti"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "ٱلَّذِىٓ",
        "bn": "যিনি",
        "en": "The One Who",
        "transliteration": "alladhī"
      },
      {
        "position": 2,
        "arabic": "أَطْعَمَهُم",
        "bn": "তাদেরকে খাবার দিয়েছেন",
        "en": "feeds them",
        "transliteration": "aṭʿamahum"
      },
      {
        "position": 3,
        "arabic": "مِّن",
        "bn": "হতে",
        "en": "[from]",
        "transliteration": "min"
      },
      {
        "position": 4,
        "arabic": "جُوعٍۢ",
        "bn": "ক্ষুধা",
        "en": "(against) hunger",
        "transliteration": "jūʿin"
      },
      {
        "position": 5,
        "arabic": "وَءَامَنَهُم",
        "bn": "এবং তাদের নিরাপত্তা দিয়েছেন",
        "en": "and gives them security",
        "transliteration": "waāmanahum"
      },
      {
        "position": 6,
        "arabic": "مِّنْ",
        "bn": "হতে",
        "en": "from",
        "transliteration": "min"
      },
      {
        "position": 7,
        "arabic": "خَوْفٍۭ",
        "bn": "ভয়",
        "en": "fear",
        "transliteration": "khawfin"
      }
    ]
  },
  "107": {
    "1": [
      {
        "position": 1,
        "arabic": "أَرَءَيْتَ",
        "bn": "তুমি কি দেখেছ",
        "en": "Have you seen",
        "transliteration": "ara-ayta"
      },
      {
        "position": 2,
        "arabic": "ٱلَّذِى",
        "bn": "(তাকে) যে",
        "en": "the one who",
        "transliteration": "alladhī"
      },
      {
        "position": 3,
        "arabic": "يُكَذِّبُ",
        "bn": "মিথ্যা অভিহিত করে",
        "en": "denies",
        "transliteration": "yukadhibu"
      },
      {
        "position": 4,
        "arabic": "بِٱلدِّينِ",
        "bn": "বিচার দিনকে",
        "en": "the Judgment",
        "transliteration": "bil-dīni"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "فَذَٰلِكَ",
        "bn": "সে তো সে-ই",
        "en": "Then that",
        "transliteration": "fadhālika"
      },
      {
        "position": 2,
        "arabic": "ٱلَّذِى",
        "bn": "যে",
        "en": "(is) the one who",
        "transliteration": "alladhī"
      },
      {
        "position": 3,
        "arabic": "يَدُعُّ",
        "bn": "ধাক্কা দেয়",
        "en": "repulses",
        "transliteration": "yaduʿʿu"
      },
      {
        "position": 4,
        "arabic": "ٱلْيَتِيمَ",
        "bn": "ইয়াতিমকে",
        "en": "the orphan",
        "transliteration": "l-yatīma"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "وَلَا",
        "bn": "এবং না",
        "en": "And (does) not",
        "transliteration": "walā"
      },
      {
        "position": 2,
        "arabic": "يَحُضُّ",
        "bn": "উৎসাহিত করে",
        "en": "feel the urge",
        "transliteration": "yaḥuḍḍu"
      },
      {
        "position": 3,
        "arabic": "عَلَىٰ",
        "bn": "ব্যাপারে",
        "en": "to",
        "transliteration": "ʿalā"
      },
      {
        "position": 4,
        "arabic": "طَعَامِ",
        "bn": "খাদ্যদানের",
        "en": "feed",
        "transliteration": "ṭaʿāmi"
      },
      {
        "position": 5,
        "arabic": "ٱلْمِسْكِينِ",
        "bn": "অভাবগ্রস্তকে",
        "en": "the poor",
        "transliteration": "l-mis'kīni"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "فَوَيْلٌۭ",
        "bn": "অতএব দুর্ভোগ",
        "en": "So woe",
        "transliteration": "fawaylun"
      },
      {
        "position": 2,
        "arabic": "لِّلْمُصَلِّينَ",
        "bn": "(ঐসব) সালাত আদায়কারীদের জন্য",
        "en": "to those who pray",
        "transliteration": "lil'muṣallīna"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "ٱلَّذِينَ",
        "bn": "যাদের (বৈশিষ্ট্য হলো)",
        "en": "Those who",
        "transliteration": "alladhīna"
      },
      {
        "position": 2,
        "arabic": "هُمْ",
        "bn": "তারা",
        "en": "[they]",
        "transliteration": "hum"
      },
      {
        "position": 3,
        "arabic": "عَن",
        "bn": "সম্বন্ধে",
        "en": "about",
        "transliteration": "ʿan"
      },
      {
        "position": 4,
        "arabic": "صَلَاتِهِمْ",
        "bn": "তাদের সালাত",
        "en": "their prayers",
        "transliteration": "ṣalātihim"
      },
      {
        "position": 5,
        "arabic": "سَاهُونَ",
        "bn": "উদাসীন",
        "en": "(are) neglectful",
        "transliteration": "sāhūna"
      }
    ],
    "6": [
      {
        "position": 1,
        "arabic": "ٱلَّذِينَ",
        "bn": "যাদের (বৈশিষ্ট্য হলো)",
        "en": "Those who",
        "transliteration": "alladhīna"
      },
      {
        "position": 2,
        "arabic": "هُمْ",
        "bn": "তারা",
        "en": "[they]",
        "transliteration": "hum"
      },
      {
        "position": 3,
        "arabic": "يُرَآءُونَ",
        "bn": "লোকদেখানোর (কাজ করে)",
        "en": "make show",
        "transliteration": "yurāūna"
      }
    ],
    "7": [
      {
        "position": 1,
        "arabic": "وَيَمْنَعُونَ",
        "bn": "এবং দেওয়া হতে বিরত থাকে",
        "en": "And they deny",
        "transliteration": "wayamnaʿūna"
      },
      {
        "position": 2,
        "arabic": "ٱلْمَاعُونَ",
        "bn": "সংসারের প্রয়োজনীয় ছোটখাটো জিনিসের",
        "en": "[the] small kindnesses",
        "transliteration": "l-māʿūna"
      }
    ]
  },
  "108": {
    "1": [
      {
        "position": 1,
        "arabic": "إِنَّآ",
        "bn": "নিশ্চয়ই আমরা",
        "en": "Indeed, We",
        "transliteration": "innā"
      },
      {
        "position": 2,
        "arabic": "أَعْطَيْنَـٰكَ",
        "bn": "আমরা তোমাকে দিয়েছি",
        "en": "We have given you",
        "transliteration": "aʿṭaynāka"
      },
      {
        "position": 3,
        "arabic": "ٱلْكَوْثَرَ",
        "bn": "কাউসার",
        "en": "Al-Kauthar",
        "transliteration": "l-kawthara"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "فَصَلِّ",
        "bn": "সুতরাং তুমি সালাত পড়ো",
        "en": "So pray",
        "transliteration": "faṣalli"
      },
      {
        "position": 2,
        "arabic": "لِرَبِّكَ",
        "bn": "তোমার রবের উদ্দেশ্যে",
        "en": "to your Lord",
        "transliteration": "lirabbika"
      },
      {
        "position": 3,
        "arabic": "وَٱنْحَرْ",
        "bn": "এবং তুমি কুরবানী করো",
        "en": "and sacrifice",
        "transliteration": "wa-in'ḥar"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "إِنَّ",
        "bn": "নিশ্চয়ই",
        "en": "Indeed",
        "transliteration": "inna"
      },
      {
        "position": 2,
        "arabic": "شَانِئَكَ",
        "bn": "তোমার দুশমন",
        "en": "your enemy",
        "transliteration": "shāni-aka"
      },
      {
        "position": 3,
        "arabic": "هُوَ",
        "bn": "সে-ই তো",
        "en": "he (is)",
        "transliteration": "huwa"
      },
      {
        "position": 4,
        "arabic": "ٱلْأَبْتَرُ",
        "bn": "নির্বংশ",
        "en": "the one cut off",
        "transliteration": "l-abtaru"
      }
    ]
  },
  "109": {
    "1": [
      {
        "position": 1,
        "arabic": "قُلْ",
        "bn": "বলো",
        "en": "Say",
        "transliteration": "qul"
      },
      {
        "position": 2,
        "arabic": "يَـٰٓأَيُّهَا",
        "bn": "হে",
        "en": "O",
        "transliteration": "yāayyuhā"
      },
      {
        "position": 3,
        "arabic": "ٱلْكَـٰفِرُونَ",
        "bn": "কাফিররা",
        "en": "disbelievers",
        "transliteration": "l-kāfirūna"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "لَآ",
        "bn": "না",
        "en": "Not",
        "transliteration": "lā"
      },
      {
        "position": 2,
        "arabic": "أَعْبُدُ",
        "bn": "আমি ইবাদাত করি",
        "en": "I worship",
        "transliteration": "aʿbudu"
      },
      {
        "position": 3,
        "arabic": "مَا",
        "bn": "যার",
        "en": "what",
        "transliteration": "mā"
      },
      {
        "position": 4,
        "arabic": "تَعْبُدُونَ",
        "bn": "তোমরা ইবাদাত কর",
        "en": "you worship",
        "transliteration": "taʿbudūna"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "وَلَآ",
        "bn": "এবং না",
        "en": "And not",
        "transliteration": "walā"
      },
      {
        "position": 2,
        "arabic": "أَنتُمْ",
        "bn": "তোমরা",
        "en": "you",
        "transliteration": "antum"
      },
      {
        "position": 3,
        "arabic": "عَـٰبِدُونَ",
        "bn": "ইবাদাতকারী",
        "en": "(are) worshippers",
        "transliteration": "ʿābidūna"
      },
      {
        "position": 4,
        "arabic": "مَآ",
        "bn": "যার",
        "en": "(of) what",
        "transliteration": "mā"
      },
      {
        "position": 5,
        "arabic": "أَعْبُدُ",
        "bn": "আমি ইবাদাত করি",
        "en": "I worship",
        "transliteration": "aʿbudu"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "وَلَآ",
        "bn": "আর না",
        "en": "And not",
        "transliteration": "walā"
      },
      {
        "position": 2,
        "arabic": "أَنَا۠",
        "bn": "আমি",
        "en": "I am",
        "transliteration": "anā"
      },
      {
        "position": 3,
        "arabic": "عَابِدٌۭ",
        "bn": "ইবাদাতকারী",
        "en": "a worshipper",
        "transliteration": "ʿābidun"
      },
      {
        "position": 4,
        "arabic": "مَّا",
        "bn": "যার",
        "en": "(of) what",
        "transliteration": "mā"
      },
      {
        "position": 5,
        "arabic": "عَبَدتُّمْ",
        "bn": "তোমরা ইবাদাত করেছ",
        "en": "you worship",
        "transliteration": "ʿabadttum"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "وَلَآ",
        "bn": "আর না",
        "en": "And not",
        "transliteration": "walā"
      },
      {
        "position": 2,
        "arabic": "أَنتُمْ",
        "bn": "তোমরা",
        "en": "you",
        "transliteration": "antum"
      },
      {
        "position": 3,
        "arabic": "عَـٰبِدُونَ",
        "bn": "ইবাদাতকারী",
        "en": "(are) worshippers",
        "transliteration": "ʿābidūna"
      },
      {
        "position": 4,
        "arabic": "مَآ",
        "bn": "যার",
        "en": "(of) what",
        "transliteration": "mā"
      },
      {
        "position": 5,
        "arabic": "أَعْبُدُ",
        "bn": "আমি ইবাদাত করি",
        "en": "I worship",
        "transliteration": "aʿbudu"
      }
    ],
    "6": [
      {
        "position": 1,
        "arabic": "لَكُمْ",
        "bn": "তোমাদের জন্য",
        "en": "For you",
        "transliteration": "lakum"
      },
      {
        "position": 2,
        "arabic": "دِينُكُمْ",
        "bn": "তোমার ধর্ম",
        "en": "(is) your religion",
        "transliteration": "dīnukum"
      },
      {
        "position": 3,
        "arabic": "وَلِىَ",
        "bn": "এবং আমার জন্য",
        "en": "and for me",
        "transliteration": "waliya"
      },
      {
        "position": 4,
        "arabic": "دِينِ",
        "bn": "আমার ধর্ম",
        "en": "(is) my religion",
        "transliteration": "dīni"
      }
    ]
  },
  "110": {
    "1": [
      {
        "position": 1,
        "arabic": "إِذَا",
        "bn": "যখন",
        "en": "When",
        "transliteration": "idhā"
      },
      {
        "position": 2,
        "arabic": "جَآءَ",
        "bn": "আসবে",
        "en": "comes",
        "transliteration": "jāa"
      },
      {
        "position": 3,
        "arabic": "نَصْرُ",
        "bn": "সাহায্য",
        "en": "(the) Help",
        "transliteration": "naṣru"
      },
      {
        "position": 4,
        "arabic": "ٱللَّهِ",
        "bn": "আল্লাহর",
        "en": "(of) Allah",
        "transliteration": "l-lahi"
      },
      {
        "position": 5,
        "arabic": "وَٱلْفَتْحُ",
        "bn": "ও বিজয়",
        "en": "and the Victory",
        "transliteration": "wal-fatḥu"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "وَرَأَيْتَ",
        "bn": "এবং তুমি দেখবে",
        "en": "And you see",
        "transliteration": "wara-ayta"
      },
      {
        "position": 2,
        "arabic": "ٱلنَّاسَ",
        "bn": "মানুষকে",
        "en": "the people",
        "transliteration": "l-nāsa"
      },
      {
        "position": 3,
        "arabic": "يَدْخُلُونَ",
        "bn": "প্রবেশ করছে",
        "en": "entering",
        "transliteration": "yadkhulūna"
      },
      {
        "position": 4,
        "arabic": "فِى",
        "bn": "মধ্যে",
        "en": "into",
        "transliteration": "fī"
      },
      {
        "position": 5,
        "arabic": "دِينِ",
        "bn": "দীনের",
        "en": "(the) religion",
        "transliteration": "dīni"
      },
      {
        "position": 6,
        "arabic": "ٱللَّهِ",
        "bn": "আল্লাহর",
        "en": "(of) Allah",
        "transliteration": "l-lahi"
      },
      {
        "position": 7,
        "arabic": "أَفْوَاجًۭا",
        "bn": "দলে দলে",
        "en": "(in) multitudes",
        "transliteration": "afwājan"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "فَسَبِّحْ",
        "bn": "তখন তুমি গুণগান করবে",
        "en": "Then glorify",
        "transliteration": "fasabbiḥ"
      },
      {
        "position": 2,
        "arabic": "بِحَمْدِ",
        "bn": "প্রশংসার সাথে",
        "en": "with (the) praises",
        "transliteration": "biḥamdi"
      },
      {
        "position": 3,
        "arabic": "رَبِّكَ",
        "bn": "তোমার রবের",
        "en": "(of) your Lord",
        "transliteration": "rabbika"
      },
      {
        "position": 4,
        "arabic": "وَٱسْتَغْفِرْهُ ۚ",
        "bn": "এবং তাঁর (নিকট) ক্ষমা চাও",
        "en": "and ask His forgiveness",
        "transliteration": "wa-is'taghfir'hu"
      },
      {
        "position": 5,
        "arabic": "إِنَّهُۥ",
        "bn": "নিশ্চয়ই",
        "en": "Indeed, He",
        "transliteration": "innahu"
      },
      {
        "position": 6,
        "arabic": "كَانَ",
        "bn": "হলেন",
        "en": "is",
        "transliteration": "kāna"
      },
      {
        "position": 7,
        "arabic": "تَوَّابًۢا",
        "bn": "ক্ষমাপরবশ",
        "en": "Oft-Returning",
        "transliteration": "tawwāban"
      }
    ]
  },
  "111": {
    "1": [
      {
        "position": 1,
        "arabic": "تَبَّتْ",
        "bn": "ধ্বংস হোক",
        "en": "Perish",
        "transliteration": "tabbat"
      },
      {
        "position": 2,
        "arabic": "يَدَآ",
        "bn": "দু'হাত",
        "en": "(the) hands",
        "transliteration": "yadā"
      },
      {
        "position": 3,
        "arabic": "أَبِى",
        "bn": "আবু",
        "en": "(of) Abu",
        "transliteration": "abī"
      },
      {
        "position": 4,
        "arabic": "لَهَبٍۢ",
        "bn": "লাহাবের",
        "en": "Lahab",
        "transliteration": "lahabin"
      },
      {
        "position": 5,
        "arabic": "وَتَبَّ",
        "bn": "এবং সেও ধ্বংস হোক",
        "en": "and perish he",
        "transliteration": "watabba"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "مَآ",
        "bn": "না",
        "en": "Not",
        "transliteration": "mā"
      },
      {
        "position": 2,
        "arabic": "أَغْنَىٰ",
        "bn": "কাজে আসলো",
        "en": "(will) avail",
        "transliteration": "aghnā"
      },
      {
        "position": 3,
        "arabic": "عَنْهُ",
        "bn": "তার পক্ষে",
        "en": "him",
        "transliteration": "ʿanhu"
      },
      {
        "position": 4,
        "arabic": "مَالُهُۥ",
        "bn": "তার সম্পদ",
        "en": "his wealth",
        "transliteration": "māluhu"
      },
      {
        "position": 5,
        "arabic": "وَمَا",
        "bn": "আর যা",
        "en": "and what",
        "transliteration": "wamā"
      },
      {
        "position": 6,
        "arabic": "كَسَبَ",
        "bn": "সে  উপার্জন করেছিল",
        "en": "he earned",
        "transliteration": "kasaba"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "سَيَصْلَىٰ",
        "bn": "শীঘ্রই জ্বলবে",
        "en": "He will be burnt",
        "transliteration": "sayaṣlā"
      },
      {
        "position": 2,
        "arabic": "نَارًۭا",
        "bn": "আগুনে",
        "en": "(in) a Fire",
        "transliteration": "nāran"
      },
      {
        "position": 3,
        "arabic": "ذَاتَ",
        "bn": "সমন্বিত",
        "en": "of",
        "transliteration": "dhāta"
      },
      {
        "position": 4,
        "arabic": "لَهَبٍۢ",
        "bn": "শিখা",
        "en": "Blazing Flames",
        "transliteration": "lahabin"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "وَٱمْرَأَتُهُۥ",
        "bn": "এবং তার স্ত্রীও",
        "en": "And his wife",
        "transliteration": "wa-im'ra-atuhu"
      },
      {
        "position": 2,
        "arabic": "حَمَّالَةَ",
        "bn": "বহনকারিণী",
        "en": "(the) carrier",
        "transliteration": "ḥammālata"
      },
      {
        "position": 3,
        "arabic": "ٱلْحَطَبِ",
        "bn": "কাঠের",
        "en": "(of) firewood",
        "transliteration": "l-ḥaṭabi"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "فِى",
        "bn": "মধ্যে",
        "en": "In",
        "transliteration": "fī"
      },
      {
        "position": 2,
        "arabic": "جِيدِهَا",
        "bn": "তার গলার",
        "en": "her neck",
        "transliteration": "jīdihā"
      },
      {
        "position": 3,
        "arabic": "حَبْلٌۭ",
        "bn": "দড়ি",
        "en": "(will be) a rope",
        "transliteration": "ḥablun"
      },
      {
        "position": 4,
        "arabic": "مِّن",
        "bn": "থেকে",
        "en": "of",
        "transliteration": "min"
      },
      {
        "position": 5,
        "arabic": "مَّسَدٍۭ",
        "bn": "পাকানো",
        "en": "palm-fiber",
        "transliteration": "masadin"
      }
    ]
  },
  "112": {
    "1": [
      {
        "position": 1,
        "arabic": "قُلْ",
        "bn": "বলো",
        "en": "Say",
        "transliteration": "qul"
      },
      {
        "position": 2,
        "arabic": "هُوَ",
        "bn": "তিনি",
        "en": "He",
        "transliteration": "huwa"
      },
      {
        "position": 3,
        "arabic": "ٱللَّهُ",
        "bn": "আল্লাহ",
        "en": "(is) Allah",
        "transliteration": "l-lahu"
      },
      {
        "position": 4,
        "arabic": "أَحَدٌ",
        "bn": "এক-অদ্বিতীয়",
        "en": "the One",
        "transliteration": "aḥadun"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "ٱللَّهُ",
        "bn": "আল্লাহ",
        "en": "Allah",
        "transliteration": "al-lahu"
      },
      {
        "position": 2,
        "arabic": "ٱلصَّمَدُ",
        "bn": "অমুখাপেক্ষী",
        "en": "the Eternal, the Absolute",
        "transliteration": "l-ṣamadu"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "لَمْ",
        "bn": "নি",
        "en": "Not",
        "transliteration": "lam"
      },
      {
        "position": 2,
        "arabic": "يَلِدْ",
        "bn": "তিনি (কাউকে) জন্ম দেন",
        "en": "He begets",
        "transliteration": "yalid"
      },
      {
        "position": 3,
        "arabic": "وَلَمْ",
        "bn": "এবং নি",
        "en": "and not",
        "transliteration": "walam"
      },
      {
        "position": 4,
        "arabic": "يُولَدْ",
        "bn": "তাঁকে জন্ম দেয়া হয়",
        "en": "He is begotten",
        "transliteration": "yūlad"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "وَلَمْ",
        "bn": "এবং নাই",
        "en": "And not",
        "transliteration": "walam"
      },
      {
        "position": 2,
        "arabic": "يَكُن",
        "bn": "(হয়)",
        "en": "is",
        "transliteration": "yakun"
      },
      {
        "position": 3,
        "arabic": "لَّهُۥ",
        "bn": "তাঁর",
        "en": "for Him",
        "transliteration": "lahu"
      },
      {
        "position": 4,
        "arabic": "كُفُوًا",
        "bn": "সমতুল্য/ সমান",
        "en": "equivalent",
        "transliteration": "kufuwan"
      },
      {
        "position": 5,
        "arabic": "أَحَدٌۢ",
        "bn": "কেউই",
        "en": "any [one]",
        "transliteration": "aḥadun"
      }
    ]
  },
  "113": {
    "1": [
      {
        "position": 1,
        "arabic": "قُلْ",
        "bn": "বলো",
        "en": "Say",
        "transliteration": "qul"
      },
      {
        "position": 2,
        "arabic": "أَعُوذُ",
        "bn": "আমি আশ্রয় চাই",
        "en": "I seek refuge",
        "transliteration": "aʿūdhu"
      },
      {
        "position": 3,
        "arabic": "بِرَبِّ",
        "bn": "স্রষ্টার নিকট",
        "en": "in (the) Lord",
        "transliteration": "birabbi"
      },
      {
        "position": 4,
        "arabic": "ٱلْفَلَقِ",
        "bn": "প্রভাতের",
        "en": "(of) the dawn",
        "transliteration": "l-falaqi"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "مِن",
        "bn": "হতে",
        "en": "From",
        "transliteration": "min"
      },
      {
        "position": 2,
        "arabic": "شَرِّ",
        "bn": "অনিষ্ট",
        "en": "(the) evil",
        "transliteration": "sharri"
      },
      {
        "position": 3,
        "arabic": "مَا",
        "bn": "যা",
        "en": "(of) what",
        "transliteration": "mā"
      },
      {
        "position": 4,
        "arabic": "خَلَقَ",
        "bn": "তিনি সৃষ্টি করেছেন",
        "en": "He created",
        "transliteration": "khalaqa"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "وَمِن",
        "bn": "এবং হতে",
        "en": "And from",
        "transliteration": "wamin"
      },
      {
        "position": 2,
        "arabic": "شَرِّ",
        "bn": "অনিষ্ট",
        "en": "(the) evil",
        "transliteration": "sharri"
      },
      {
        "position": 3,
        "arabic": "غَاسِقٍ",
        "bn": "রাতের অন্ধকারের",
        "en": "(of) darkness",
        "transliteration": "ghāsiqin"
      },
      {
        "position": 4,
        "arabic": "إِذَا",
        "bn": "যখন",
        "en": "when",
        "transliteration": "idhā"
      },
      {
        "position": 5,
        "arabic": "وَقَبَ",
        "bn": "তা গভীর হয়",
        "en": "it spreads",
        "transliteration": "waqaba"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "وَمِن",
        "bn": "এবং হতে",
        "en": "And from",
        "transliteration": "wamin"
      },
      {
        "position": 2,
        "arabic": "شَرِّ",
        "bn": "অনিষ্ট",
        "en": "(the) evil",
        "transliteration": "sharri"
      },
      {
        "position": 3,
        "arabic": "ٱلنَّفَّـٰثَـٰتِ",
        "bn": "ফুঁকদানকারীর (রাতের) অনিষ্ট",
        "en": "(of) the blowers",
        "transliteration": "l-nafāthāti"
      },
      {
        "position": 4,
        "arabic": "فِى",
        "bn": "মধ্যে",
        "en": "in",
        "transliteration": "fī"
      },
      {
        "position": 5,
        "arabic": "ٱلْعُقَدِ",
        "bn": "গিঁটগুলোর",
        "en": "the knots",
        "transliteration": "l-ʿuqadi"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "وَمِن",
        "bn": "এবং হতে",
        "en": "And from",
        "transliteration": "wamin"
      },
      {
        "position": 2,
        "arabic": "شَرِّ",
        "bn": "অনিষ্ট",
        "en": "(the) evil",
        "transliteration": "sharri"
      },
      {
        "position": 3,
        "arabic": "حَاسِدٍ",
        "bn": "হিংসুকের",
        "en": "(of) an envier",
        "transliteration": "ḥāsidin"
      },
      {
        "position": 4,
        "arabic": "إِذَا",
        "bn": "যখন",
        "en": "when",
        "transliteration": "idhā"
      },
      {
        "position": 5,
        "arabic": "حَسَدَ",
        "bn": "সে হিংসা করে",
        "en": "he envies",
        "transliteration": "ḥasada"
      }
    ]
  },
  "114": {
    "1": [
      {
        "position": 1,
        "arabic": "قُلْ",
        "bn": "বলো",
        "en": "Say",
        "transliteration": "qul"
      },
      {
        "position": 2,
        "arabic": "أَعُوذُ",
        "bn": "আমি আশ্রয় চাই",
        "en": "I seek refuge",
        "transliteration": "aʿūdhu"
      },
      {
        "position": 3,
        "arabic": "بِرَبِّ",
        "bn": "রবের নিকট",
        "en": "in (the) Lord",
        "transliteration": "birabbi"
      },
      {
        "position": 4,
        "arabic": "ٱلنَّاسِ",
        "bn": "মানুষের",
        "en": "(of) mankind",
        "transliteration": "l-nāsi"
      }
    ],
    "2": [
      {
        "position": 1,
        "arabic": "مَلِكِ",
        "bn": "মহা অধিপতির (নিকট)",
        "en": "(The) King",
        "transliteration": "maliki"
      },
      {
        "position": 2,
        "arabic": "ٱلنَّاسِ",
        "bn": "মানুষের",
        "en": "(of) mankind",
        "transliteration": "l-nāsi"
      }
    ],
    "3": [
      {
        "position": 1,
        "arabic": "إِلَـٰهِ",
        "bn": "ইলাহ্‌র (নিকট)",
        "en": "(The) God",
        "transliteration": "ilāhi"
      },
      {
        "position": 2,
        "arabic": "ٱلنَّاسِ",
        "bn": "মানুষের",
        "en": "(of) mankind",
        "transliteration": "l-nāsi"
      }
    ],
    "4": [
      {
        "position": 1,
        "arabic": "مِن",
        "bn": "হতে",
        "en": "From",
        "transliteration": "min"
      },
      {
        "position": 2,
        "arabic": "شَرِّ",
        "bn": "অমঙ্গল",
        "en": "(the) evil",
        "transliteration": "sharri"
      },
      {
        "position": 3,
        "arabic": "ٱلْوَسْوَاسِ",
        "bn": "কুমন্ত্রণার",
        "en": "(of) the whisperer",
        "transliteration": "l-waswāsi"
      },
      {
        "position": 4,
        "arabic": "ٱلْخَنَّاسِ",
        "bn": "আত্নগোপনকারী",
        "en": "the one who withdraws",
        "transliteration": "l-khanāsi"
      }
    ],
    "5": [
      {
        "position": 1,
        "arabic": "ٱلَّذِى",
        "bn": "যে",
        "en": "The one who",
        "transliteration": "alladhī"
      },
      {
        "position": 2,
        "arabic": "يُوَسْوِسُ",
        "bn": "কুমন্ত্রণা দেয়",
        "en": "whispers",
        "transliteration": "yuwaswisu"
      },
      {
        "position": 3,
        "arabic": "فِى",
        "bn": "মধ্যে",
        "en": "in",
        "transliteration": "fī"
      },
      {
        "position": 4,
        "arabic": "صُدُورِ",
        "bn": "অন্তরসমূহের",
        "en": "(the) breasts",
        "transliteration": "ṣudūri"
      },
      {
        "position": 5,
        "arabic": "ٱلنَّاسِ",
        "bn": "মানুষের",
        "en": "(of) mankind",
        "transliteration": "l-nāsi"
      }
    ],
    "6": [
      {
        "position": 1,
        "arabic": "مِنَ",
        "bn": "মধ্য হতে",
        "en": "From",
        "transliteration": "mina"
      },
      {
        "position": 2,
        "arabic": "ٱلْجِنَّةِ",
        "bn": "জিনের",
        "en": "the jinn",
        "transliteration": "l-jinati"
      },
      {
        "position": 3,
        "arabic": "وَٱلنَّاسِ",
        "bn": "ও মানুষের",
        "en": "and men",
        "transliteration": "wal-nāsi"
      }
    ]
  }
};

export function getBundledWbw(surahNumber: number): SurahWbwMap | null {
  return BUNDLED_WBW[surahNumber] ?? null;
}
