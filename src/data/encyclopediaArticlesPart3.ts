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

/** Monographs that fill the thinnest shelves of the library. */
const SEEDS: SeedArticle[] = [
  {
    slug: 'dua-adab-qabul',
    categoryId: 'dua-dhikr',
    titleBn: 'দোয়ার আদব, কবুলের শর্ত ও উত্তম সময়',
    titleEn: 'The Etiquette of Dua, Conditions of Acceptance & Best Times',
    arabicTitle: 'آداب الدعاء وشروط الإجابة',
    subtitleBn: 'কুরআন-সুন্নাহর আলোকে দোয়ার নিয়ম, বাধা ও কবুলের সময়',
    subtitleEn: 'Rules, obstacles and accepted times of supplication in light of the Qur’an and Sunnah',
    ...TAGS,
    audioSurahRef: 40,
    definitionBn:
      'দোয়া হলো বান্দার পক্ষ থেকে আল্লাহর কাছে প্রার্থনা ও তাঁরই কাছে নিজের অভাব প্রকাশ। নবী (সা.) বলেছেন, “দোয়াই ইবাদত” — অর্থাৎ দোয়া নিছক চাওয়া নয়, বরং আল্লাহর সাথে সম্পর্কের স্বীকৃতি।',
    definitionEn:
      'Dua is the servant’s petition to Allah and the acknowledgement of need before Him. The Prophet (SAW) said, “Dua is worship” — it is not mere requesting, but a confession of one’s relationship with Allah.',
    importanceBn:
      'দোয়া তাকদির পরিবর্তনের মাধ্যম, অন্তরের প্রশান্তি এবং আল্লাহর নৈকট্যের দরজা। বিপদে-স্বস্তিতে সর্বদা দোয়া করা সুন্নত; বিপদে পড়ে তখনই ডাকা আল্লাহর সাথে সম্পর্কের দুর্বলতার লক্ষণ।',
    importanceEn:
      'Dua is a means of change, of peace of heart, and of nearness to Allah. The Sunnah is to call upon Him in ease and hardship alike; calling only in crisis signals a weak relationship.',
    quranEvidences: [
      {
        ref: '40:60',
        surahNumber: 40,
        surahNameBn: 'সূরা গাফির',
        surahNameEn: 'Ghafir',
        arabic: 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
        transliterationBn: 'ওয়া কালা রব্বুকুমুদ’ঊনী আস্তাজিব লাকুম',
        translationBn: 'তোমাদের রব বলেছেন: আমাকে ডাকো, আমি তোমাদের ডাকে সাড়া দেব।',
        translationEn: 'Your Lord says: Call upon Me; I will respond to you.',
        explanationBn: 'আয়াতটি দোয়ার সরাসরি ওয়াদা। এর পরের অংশে দোয়া থেকে অহংকারবশত মুখ ফিরিয়ে নেওয়াকে জাহান্নামের কারণ বলা হয়েছে — অর্থাৎ দোয়া ইবাদতের অন্তর্ভুক্ত।',
        explanationEn: 'This verse is a direct promise of response; the following words warn that turning away from dua out of arrogance leads to Hell, confirming dua as worship.',
      },
      {
        ref: '2:186',
        surahNumber: 2,
        surahNameBn: 'সূরা আল-বাকারা',
        surahNameEn: 'Al-Baqarah',
        arabic: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
        transliterationBn: 'ওয়া ইযা সাআলাকা ইবাদী আন্নী ফাইন্নী কারীব, উজীবু দা’ওয়াতাদ দা’ই ইযা দা’আন',
        translationBn: 'যখন আমার বান্দারা আমার সম্পর্কে জিজ্ঞেস করে, (বলো) আমি নিকটেই; আমি আহ্বানকারীর আহ্বানে সাড়া দিই যখন সে আমাকে ডাকে।',
        translationEn: 'When My servants ask about Me, indeed I am near. I respond to the call of the caller when he calls upon Me.',
        explanationBn: 'আল্লাহর নৈকট্য কোনো মাধ্যম ছাড়াই — এখানে কোনো মধ্যস্থতাকারীর প্রয়োজন নেই, বরং সরল ইখলাসই প্রধান শর্ত।',
        explanationEn: 'Allah’s nearness requires no intermediary; sincerity is the primary condition of the call.',
      },
    ],
    hadithEvidences: [
      {
        bookBn: 'জামে তিরমিজি',
        bookEn: 'Jami’ at-Tirmidhi',
        reference: 'হাদিস ৩৩৭২',
        grade: 'hasan',
        gradeNoteBn: 'হাসান সহিহ — আলবানি',
        gradeNoteEn: 'Hasan Sahih — al-Albani',
        arabic: 'الدُّعَاءُ هُوَ الْعِبَادَةُ',
        transliterationBn: 'আদ দুআউ হুয়াল ইবাদাহ',
        translationBn: 'দোয়াই ইবাদত।',
        translationEn: 'Dua is worship.',
      },
      {
        bookBn: 'জামে তিরমিজি',
        bookEn: 'Jami’ at-Tirmidhi',
        reference: 'হাদিস ২৫৯৭',
        grade: 'hasan',
        gradeNoteBn: 'হাসান — আলবানি',
        gradeNoteEn: 'Hasan — al-Albani',
        arabic: 'ادْعُوا اللَّهَ وَأَنْتُمْ مُوقِنُونَ بِالْإِجَابَةِ',
        transliterationBn: 'উদ’উল্লাহা ওয়া আন্তুম মূকিনূনা বিল ইজাবাহ',
        translationBn: 'তোমরা আল্লাহকে ডাকো এই বিশ্বাস নিয়ে যে তিনি সাড়া দেবেন।',
        translationEn: 'Call upon Allah while being certain of being answered.',
      },
    ],
    tafsirViews: [
      {
        workBn: 'তাফসির ইবনে কাসির',
        workEn: 'Tafsir Ibn Kathir',
        authorBn: 'ইমাম ইবনে কাসির',
        authorEn: 'Imam Ibn Kathir',
        verseRef: '40:60',
        summaryBn: 'ইবনে কাসির বলেন, আল্লাহ বান্দাকে দোয়ার নির্দেশ দিয়েছেন এবং সাড়া দেওয়ার ওয়াদা করেছেন; দোয়া পরিত্যাগ করা আল্লাহর ইবাদত থেকে মুখ ফেরানোর শামিল।',
        summaryEn: 'Ibn Kathir explains that Allah commands dua and promises response; abandoning it is turning away from His worship.',
        referenceNote: 'তাফসির ইবনে কাসির, সূরা গাফির ৬০',
      },
      {
        workBn: 'তাফসির আল-কুরতুবি',
        workEn: 'Tafsir al-Qurtubi',
        authorBn: 'ইমাম আল-কুরতুবি',
        authorEn: 'Imam al-Qurtubi',
        verseRef: '2:186',
        summaryBn: 'কুরতুবি উল্লেখ করেন, আয়াতে আল্লাহ নিজের নৈকট্যের কথা বলেছেন কোনো মাধ্যম ছাড়াই, যা দোয়ার সরলতা ও ইখলাসের প্রমাণ।',
        summaryEn: 'Al-Qurtubi notes that Allah declares His nearness without intermediary, proving the simplicity and sincerity of dua.',
        referenceNote: 'আল-জামি লি আহকামিল কুরআন, সূরা বাকারা ১৮৬',
      },
    ],
    fiqh: {
      shariRulingBn: 'দোয়া মুস্তাহাব ও অনেক ক্ষেত্রে ইবাদত; ফরজ নামাজের পর ও দুঃখ-কষ্টে বিশেষভাবে সুন্নত।',
      shariRulingEn: 'Dua is mustahabb and in many contexts an act of worship; especially emphasised after obligatory prayer and in hardship.',
      classifications: [
        { labelBn: 'ইবাদত হিসেবে দোয়া', labelEn: 'Dua as worship', level: 'mustahab', detailBn: 'সর্বদা, বিশেষত সকাল-সন্ধ্যা ও নামাজের পর।', detailEn: 'At all times, especially morning, evening and after prayer.' },
        { labelBn: 'হারাম বস্তুর জন্য দোয়া', labelEn: 'Dua for something unlawful', level: 'haram', detailBn: 'পাপ বা সম্পর্কচ্ছেদ কামনা করা নিষিদ্ধ।', detailEn: 'Asking for sin or severing kinship is prohibited.' },
      ],
      madhabOpinions: [
        { madhabBn: 'হানাফি', madhabEn: 'Hanafi', opinionBn: 'দোয়া ইবাদত; নির্দিষ্ট সময়ে সম্মিলিত দোয়া জায়েজ, তবে বিদআতপূর্ণ আয়োজন বর্জনীয়।', opinionEn: 'Dua is worship; collective dua at set times is permitted but innovative formal gatherings are avoided.', evidenceBn: 'কুরআন ৪০:৬০, তিরমিজি ৩৩৭২', evidenceEn: 'Qur’an 40:60; Tirmidhi 3372' },
        { madhabBn: 'শাফেঈ', madhabEn: 'Shafi’i', opinionBn: 'দোয়ায় আল্লাহর প্রশংসা ও দরুদ দিয়ে শুরু-শেষ করা মুস্তাহাব।', opinionEn: 'Beginning and ending dua with praise of Allah and salawat is recommended.', evidenceBn: 'তিরমিজি ৩৪৭৭', evidenceEn: 'Tirmidhi 3477' },
        { madhabBn: 'মালিকি', madhabEn: 'Maliki', opinionBn: 'দোয়ার মূল শর্ত ইখলাস ও হালাল উপার্জন; উচ্চৈঃস্বরে অতিরঞ্জন নিষিদ্ধ।', opinionEn: 'Sincerity and lawful earning are core conditions; exaggerated loudness is disliked.', evidenceBn: 'কুরআন ৭:৫৫', evidenceEn: 'Qur’an 7:55' },
        { madhabBn: 'হাম্বলি', madhabEn: 'Hanbali', opinionBn: 'দোয়ার সময় হাত উত্তোলন ও আল্লাহর নামে শুরু করা সুন্নত।', opinionEn: 'Raising the hands and beginning with Allah’s names is Sunnah.', evidenceBn: 'আবু দাউদ ১৪৮৮', evidenceEn: 'Abu Dawud 1488' },
      ],
      differenceReasonBn: 'মতভেদ মূলত দোয়ার পদ্ধতি ও সম্মিলিত আয়োজনের বিধান নিয়ে, মূল বৈধতা নিয়ে নয়।',
      differenceReasonEn: 'Differences concern method and collective arrangements, not the basic legitimacy of dua.',
      dosBn: ['আল্লাহর প্রশংসা ও দরুদ দিয়ে শুরু করুন', 'ইখলাস ও দৃঢ় বিশ্বাস রাখুন', 'হালাল উপার্জন নিশ্চিত করুন', 'কিবলামুখী হয়ে হাত তুলুন'],
      dosEn: ['Begin with praise and salawat', 'Maintain sincerity and certainty', 'Ensure lawful earnings', 'Face the qiblah and raise the hands'],
      dontsBn: ['হারাম বা সম্পর্কচ্ছেদের দোয়া করবেন না', 'তাড়াহুড়ো করে “কবুল হয়নি” বলবেন না', 'অতিরঞ্জিত ছন্দে দোয়া করবেন না'],
      dontsEn: ['Do not ask for sin or severing ties', 'Do not rush to say it was not accepted', 'Avoid exaggerated rhythmic chanting'],
    },
    practice: {
      howToBn: 'দোয়া একটি কথোপকথন: প্রশংসা দিয়ে শুরু, নিজের অভাব প্রকাশ, দরুদ দিয়ে সমাপ্তি — এবং আল্লাহর ওয়াদার উপর ভরসা।',
      howToEn: 'Dua is a conversation: begin with praise, state your need, close with salawat, and trust Allah’s promise.',
      stepsBn: ['অজু ও কিবলামুখী হোন', 'আলহামদুলিল্লাহ ও দরুদ পড়ুন', 'নিজের প্রয়োজন স্পষ্ট ভাষায় বলুন', 'আল্লাহর নাম ব্যবহার করে চাওয়া পুনরাবৃত্তি করুন', 'দরুদ দিয়ে শেষ করুন ও আমিন বলুন'],
      stepsEn: ['Make wudu and face the qiblah', 'Praise Allah and send salawat', 'State your need clearly', 'Repeat using Allah’s names', 'Close with salawat and say amin'],
      duasBn: [
        { title: 'সর্বোত্তম দোয়া', arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', transliteration: 'রব্বানা আতিনা ফিদ্দুনিয়া হাসানাতাও…', meaning: 'দুনিয়া ও আখিরাতের কল্যাণ এবং জাহান্নাম থেকে মুক্তি।', ref: 'কুরআন ২:২০১' },
      ],
      mistakesBn: [
        { mistake: '“আমার দোয়া কবুল হয় না” বলে হতাশ হওয়া', correction: 'হাদিসে বলা হয়েছে, তাড়াহুড়ো না করলে দোয়া কবুল হয় — হয় তা দুনিয়ায় দেওয়া হয়, নয় আখিরাতে সংরক্ষিত থাকে।' },
        { mistake: 'কেবল বিপদে দোয়া করা', correction: 'স্বস্তিতে দোয়া করলে বিপদে সাড়া পাওয়ার সম্ভাবনা বেশি — তিরমিজি ৩৩৮২।' },
      ],
      mistakesEn: [
        { mistake: 'Giving up saying “my dua is not answered”', correction: 'The hadith teaches that dua is answered if one is not hasty — either granted here or stored for the Hereafter.' },
        { mistake: 'Calling only in crisis', correction: 'Dua in ease increases the likelihood of response in hardship (Tirmidhi 3382).' },
      ],
      faqs: [
        { qBn: 'দোয়া কি তাকদির পরিবর্তন করে?', aBn: 'হাদিসে আছে দোয়া ও বিপদ পরস্পরকে প্রতিরোধ করে; আল্লাহর ইলম চিরন্তন, কিন্তু দোয়া তারই অংশ।', qEn: 'Does dua change destiny?', aEn: 'The hadith states dua and calamity repel each other; Allah’s knowledge is eternal and dua is part of it.' },
        { qBn: 'কোন সময়ে দোয়া কবুল হয়?', aBn: 'আজান ও ইকামতের মাঝে, সিজদায়, শেষ রাতে, জুমার দিন ও বৃষ্টির সময়।', qEn: 'When is dua accepted?', aEn: 'Between adhan and iqamah, in sujud, in the last third of the night, on Friday and during rain.' },
      ],
      masailBn: ['রোগীর জন্য দোয়া করা মুস্তাহাব।', 'অমুসলিমের হেদায়েতের জন্য দোয়া করা জায়েজ।', 'মৃতের জন্য ক্ষমা প্রার্থনা করা সুন্নত।'],
      masailEn: ['Dua for the sick is recommended.', 'Praying for a non-Muslim’s guidance is permitted.', 'Seeking forgiveness for the deceased is Sunnah.'],
    },
    salafNotes: [
      { sourceBn: 'উমর (রা.)', sourceEn: 'Umar (RA)', summaryBn: 'তিনি বলতেন, “আমি উত্তর পাওয়ার আশায় থেমে যাই না; আমার কাজ শুধু দোয়া করা।”', summaryEn: 'He would say, “I do not stop at the answer; my duty is only to ask.”', reference: 'আল-আদাবুল মুফরাদ' },
      { sourceBn: 'হাসান বসরি (রহ.)', sourceEn: 'Hasan al-Basri', summaryBn: '“যে দোয়া করতে জানে না, তার বিপদ বড়; কেননা দোয়াই মুমিনের অস্ত্র।”', summaryEn: '“Whoever does not know how to ask is in greater trouble, for dua is the believer’s weapon.”', reference: 'যুহদ গ্রন্থসমূহ' },
    ],
    summaryBn:
      'দোয়া ইবাদত, আর কবুলের শর্ত হলো ইখলাস, হালাল উপার্জন, দৃঢ় বিশ্বাস ও ধৈর্য। উত্তম সময় ও আদব মেনে দোয়া করলে হতাশার কোনো কারণ নেই — উত্তর দুনিয়ায়, আখিরাতে বা বিপদ প্রতিরোধে আসে।',
    summaryEn:
      'Dua is worship; its conditions are sincerity, lawful earnings, certainty and patience. With proper etiquette and timing there is no cause for despair — the answer comes in this life, the next, or by averting harm.',
    references: ['আল-কুরআন ৪০:৬০, ২:১৮৬', 'জামে তিরমিজি ৩৩৭২, ২৫৯৭', 'তাফসির ইবনে কাসির', 'আল-জামি লি আহকামিল কুরআন'],
    relatedSlugs: ['sayyidul-istighfar-adhkar', 'daily-muhasaba-tasbih'],
    externalRoute: '/dua',
  },
];

export const ENCYCLOPEDIA_ARTICLES_PART3: EncyclopediaArticle[] = SEEDS.map(withExplanations);
