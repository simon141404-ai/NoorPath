import type { BundledSurah, SurahMeta } from '../types';
import { ALL_114_SURAHS, JUZ_INDEX, type JuzMeta } from './surahIndex';

/**
 * Complete index of all 114 Surahs & 30 Juz.
 * 16 frequently recited Surahs are bundled offline below in exact Uthmani script with
 * Bengali transliteration, Bengali meaning, and English meaning.
 * Remaining Surahs can be loaded via the AlQuran Cloud API adapter and are cached locally
 * on the device for full offline reading afterward.
 */
export const QURAN_META: SurahMeta[] = ALL_114_SURAHS;
export { JUZ_INDEX, type JuzMeta };

const metaOf = (n: number): SurahMeta => QURAN_META.find((s) => s.number === n)!;

export const BUNDLED_SURAHS: Record<number, BundledSurah> = {
  1: {
    meta: metaOf(1),
    bismillahBefore: false,
    sourceNoteBn: 'উৎস: কুরআন মাজীদ (উসমানি পাঠ) — বাংলা অর্থ সংক্ষিপ্ত ও সাধারণ পাঠোপযোগী; চূড়ান্ত প্রকাশনার পূর্বে অনুমোদিত অনুবাদ ও আলেম পর্যালোচনা সুপারিশকৃত।',
    sourceNoteEn: 'Source: Standard Uthmani text — bundled for offline foundational reading.',
    ayahs: [
      { numberInSurah: 1, arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', transliterationBn: 'বিসমিল্লাহির রাহমানির রাহীম', translationBn: 'শুরু করছি পরম করুণাময়, অসীম দয়ালু আল্লাহর নামে।', translationEn: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.', juz: 1 },
      { numberInSurah: 2, arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', transliterationBn: 'আলহামদু লিল্লাহি রাব্বিল আলামীন', translationBn: 'সমস্ত প্রশংসা আল্লাহর জন্য, যিনি সমগ্র জগতের প্রতিপালক।', translationEn: 'All praise is due to Allah, Lord of the worlds.', juz: 1 },
      { numberInSurah: 3, arabic: 'الرَّحْمَٰنِ الرَّحِيمِ', transliterationBn: 'আর-রাহমানির রাহীম', translationBn: 'যিনি পরম করুণাময়, অসীম দয়ালু।', translationEn: 'The Entirely Merciful, the Especially Merciful.', juz: 1 },
      { numberInSurah: 4, arabic: 'مَالِكِ يَوْمِ الدِّينِ', transliterationBn: 'মালিকি ইয়াওমিদ্দীন', translationBn: 'যিনি বিচার দিবসের মালিক।', translationEn: 'Sovereign of the Day of Recompense.', juz: 1 },
      { numberInSurah: 5, arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', transliterationBn: 'ইয়্যাকা না‘বুদু ওয়া ইয়্যাকা নাসতাঈন', translationBn: 'আমরা কেবল আপনারই ইবাদত করি এবং কেবল আপনারই কাছে সাহায্য চাই।', translationEn: 'It is You we worship and You we ask for help.', juz: 1 },
      { numberInSurah: 6, arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', transliterationBn: 'ইহদিনাস সিরাতাল মুস্তাকীম', translationBn: 'আমাদেরকে সরল-সঠিক পথ দেখান।', translationEn: 'Guide us to the straight path.', juz: 1 },
      { numberInSurah: 7, arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', transliterationBn: 'সিরাতাল্লাযীনা আন‘আমতা আলাইহিম, গাইরিল মাগদূবি আলাইহিম ওয়ালাদ্দল্লীন', translationBn: 'তাদের পথ, যাদের ওপর আপনি অনুগ্রহ করেছেন; তাদের নয়, যারা ক্রোধের পাত্র এবং যারা পথভ্রষ্ট।', translationEn: 'The path of those upon whom You have bestowed favor, not of those who have evoked anger or of those who are astray.', juz: 1 },
    ],
  },
  94: {
    meta: metaOf(94),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ (উসমানি লিপি)।',
    sourceNoteEn: 'Bundled offline foundational Surah (Uthmani text).',
    ayahs: [
      { numberInSurah: 1, arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ', transliterationBn: 'আলাম নাশরাহ লাকা সদরাক', translationBn: 'আমি কি আপনার বক্ষকে প্রশস্ত করে দিইনি?', translationEn: 'Did We not expand for you, [O Muhammad], your breast?', juz: 30 },
      { numberInSurah: 2, arabic: 'وَوَضَعْنَا عَنكَ وِزْرَكَ', transliterationBn: 'ওয়া ওয়াদা‘না আনকা উইযরাক', translationBn: 'এবং আপনার ওপর থেকে আপনার ভার নামিয়ে দিইনি?', translationEn: 'And We removed from you your burden', juz: 30 },
      { numberInSurah: 3, arabic: 'الَّذِي أَنقَضَ ظَهْرَكَ', transliterationBn: 'আল্লাযী আনকাদা যাহরাক', translationBn: 'যা আপনার পিঠকে নুইয়ে দিচ্ছিল,', translationEn: 'Which had weighed upon your back', juz: 30 },
      { numberInSurah: 4, arabic: 'وَرَفَعْنَا لَكَ ذِكْرَكَ', transliterationBn: 'ওয়া রাফা‘না লাকা যিকরাক', translationBn: 'এবং আমি আপনার খ্যাতিকে উচ্চ মর্যাদা দিয়েছি।', translationEn: 'And raised high for you your repute.', juz: 30 },
      { numberInSurah: 5, arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا', transliterationBn: 'ফাইন্না মা‘আল উসরি ইউসরা', translationBn: 'অতএব নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি।', translationEn: 'For indeed, with hardship [will be] ease.', juz: 30 },
      { numberInSurah: 6, arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', transliterationBn: 'ইন্না মা‘আল উসরি ইউসরা', translationBn: 'নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি।', translationEn: 'Indeed, with hardship [will be] ease.', juz: 30 },
      { numberInSurah: 7, arabic: 'فَإِذَا فَرَغْتَ فَانصَبْ', transliterationBn: 'ফাইযা ফারাগতা ফানসাব', translationBn: 'অতএব যখনই আপনি অবসর পান, তখনই ইবাদতে নিমগ্ন হন,', translationEn: 'So when you have finished [your duties], then stand up [for worship].', juz: 30 },
      { numberInSurah: 8, arabic: 'وَإِلَىٰ رَبِّكَ فَارْغَب', transliterationBn: 'ওয়া ইলা রাব্বিকা ফারগাব', translationBn: 'এবং আপনার প্রতিপালকের প্রতিই মনোনিবেশ করুন।', translationEn: 'And to your Lord direct [your] longing.', juz: 30 },
    ],
  },
  97: {
    meta: metaOf(97),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ (উসমানি লিপি)।',
    sourceNoteEn: 'Bundled offline foundational Surah (Uthmani text).',
    ayahs: [
      { numberInSurah: 1, arabic: 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ', transliterationBn: 'ইন্না আনযালনাহু ফী লাইলাতিল কাদর', translationBn: 'নিশ্চয়ই আমি এটি (কুরআন) অবতীর্ণ করেছি কদরের রাতে।', translationEn: 'Indeed, We sent the Quran down during the Night of Decree.', juz: 30 },
      { numberInSurah: 2, arabic: 'وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ', transliterationBn: 'ওয়া মা আদরাকা মা লাইলাতুল কাদর', translationBn: 'আর কদরের রাত কী, তা কি আপনি জানেন?', translationEn: 'And what can make you know what is the Night of Decree?', juz: 30 },
      { numberInSurah: 3, arabic: 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ', transliterationBn: 'লাইলাতুল কাদরি খাইরুম মিন আলফি শাহর', translationBn: 'কদরের রাত হাজার মাসের চেয়েও উত্তম।', translationEn: 'The Night of Decree is better than a thousand months.', juz: 30 },
      { numberInSurah: 4, arabic: 'تَنَزَّلُ الْمَلَائِكَةُ وَالرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍ', transliterationBn: 'তানাযযালুল মালাইকাতু ওয়ার-রূহু ফীহা বিইযনি রাব্বিহিম মিন কুল্লি আমর', translationBn: 'এ রাতে ফেরেশতাগণ ও রূহ (জিবরাঈল) তাদের প্রতিপালকের অনুমতিক্রমে প্রত্যেক সিদ্ধান্ত নিয়ে অবতীর্ণ হন।', translationEn: 'The angels and the Spirit descend therein by permission of their Lord for every matter.', juz: 30 },
      { numberInSurah: 5, arabic: 'سَلَامٌ هِيَ حَتَّىٰ مَطْلَعِ الْفَجْرِ', transliterationBn: 'সালামুন হিয়া হাত্তা মাতলা‘ইল ফাজর', translationBn: 'শান্তি ও কল্যাণময় এই রাত ফজর উদয় হওয়া পর্যন্ত।', translationEn: 'Peace it is until the emergence of dawn.', juz: 30 },
    ],
  },
  99: {
    meta: metaOf(99),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ (উসমানি লিপি)।',
    sourceNoteEn: 'Bundled offline foundational Surah (Uthmani text).',
    ayahs: [
      { numberInSurah: 1, arabic: 'إِذَا زُلْزِلَتِ الْأَرْضُ زِلْزَالَهَا', transliterationBn: 'ইযা যুলযিলাতিল আরদু যিলযালাহা', translationBn: 'যখন পৃথিবী তার প্রবল কম্পনে প্রকম্পিত হবে,', translationEn: 'When the earth is shaken with its [final] earthquake', juz: 30 },
      { numberInSurah: 2, arabic: 'وَأَخْرَجَتِ الْأَرْضُ أَثْقَالَهَا', transliterationBn: 'ওয়া আখরাজাতিল আরদু আসকালাহা', translationBn: 'এবং পৃথিবী তার ভেতরের বোঝাসমূহ বের করে দেবে,', translationEn: 'And the earth discharges its burdens', juz: 30 },
      { numberInSurah: 3, arabic: 'وَقَالَ الْإِنسَانُ مَا لَهَا', transliterationBn: 'ওয়া কালাল ইনসানু মা লাহা', translationBn: 'এবং মানুষ বলবে, এর কী হলো?', translationEn: 'And man says, "What is [wrong] with it?"', juz: 30 },
      { numberInSurah: 4, arabic: 'يَوْمَئِذٍ تُحَدِّثُ أَخْبَارَهَا', transliterationBn: 'ইয়াওমাইযিন তুহাদ্দিসু আখবারাহা', translationBn: 'সেদিন পৃথিবী তার সকল বৃত্তান্ত বর্ণনা করবে,', translationEn: 'That Day, it will report its news', juz: 30 },
      { numberInSurah: 5, arabic: 'بِأَنَّ رَبَّكَ أَوْحَىٰ لَهَا', transliterationBn: 'বিআন্না রাব্বাকা আওহা লাহা', translationBn: 'কারণ আপনার প্রতিপালক তাকে সে নির্দেশ দিয়েছেন।', translationEn: 'Because your Lord has commanded it.', juz: 30 },
      { numberInSurah: 6, arabic: 'يَوْمَئِذٍ يَصْدُرُ النَّاسُ أَشْتَاتًا لِّيُرَوْا أَعْمَالَهُمْ', transliterationBn: 'ইয়াওমাইযিই ইয়াসদুরুন নাসু আশতাতাল লিইউরাও আ‘মালাহুম', translationBn: 'সেদিন মানুষ বিভিন্ন দলে বেরিয়ে আসবে, যাতে তাদেরকে তাদের আমলসমূহ দেখানো যায়।', translationEn: 'That Day, the people will depart separated [into categories] to be shown [the result of] their deeds.', juz: 30 },
      { numberInSurah: 7, arabic: 'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ', transliterationBn: 'ফামাই ইয়া‘মাল মিসকালা যাররাতিন খাইরাই ইয়ারাহ', translationBn: 'অতএব যে ব্যক্তি অণু পরিমাণ সৎকর্ম করবে, সে তা দেখতে পাবে।', translationEn: 'So whoever does an atom’s weight of good will see it,', juz: 30 },
      { numberInSurah: 8, arabic: 'وَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ شَرًّا يَرَهُ', transliterationBn: 'ওয়া মাই ইয়া‘মাল মিসকালা যাররাতিন শাররাই ইয়ারাহ', translationBn: 'এবং যে ব্যক্তি অণু পরিমাণ অসৎকর্ম করবে, সে তাও দেখতে পাবে।', translationEn: 'And whoever does an atom’s weight of evil will see it.', juz: 30 },
    ],
  },
  102: {
    meta: metaOf(102),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ (উসমানি লিপি)।',
    sourceNoteEn: 'Bundled offline foundational Surah (Uthmani text).',
    ayahs: [
      { numberInSurah: 1, arabic: 'أَلْهَاكُمُ التَّكَاثُرُ', transliterationBn: 'আলহাকুমুত তাকাসুর', translationBn: 'প্রাচুর্যের প্রতিযোগিতা তোমাদেরকে গাফেল করে রেখেছে,', translationEn: 'Competition in [worldly] increase diverts you', juz: 30 },
      { numberInSurah: 2, arabic: 'حَتَّىٰ زُرْتُمُ الْمَقَابِرَ', transliterationBn: 'হাত্তা যুরতুমুল মাকাবির', translationBn: 'যতক্ষণ না তোমরা কবরে গিয়ে পৌঁছো।', translationEn: 'Until you visit the graveyards.', juz: 30 },
      { numberInSurah: 3, arabic: 'كَلَّا سَوْفَ تَعْلَمُونَ', transliterationBn: 'কাল্লা সাওফা তা‘লামূন', translationBn: 'কখনই নয়, অচিরেই তোমরা জানতে পারবে।', translationEn: 'No! You are going to know.', juz: 30 },
      { numberInSurah: 4, arabic: 'ثُمَّ كَلَّا سَوْفَ تَعْلَمُونَ', transliterationBn: 'সুম্মা কাল্লা সাওফা তা‘লামূন', translationBn: 'আবারও বলছি, কখনই নয়, অচিরেই তোমরা জানতে পারবে।', translationEn: 'Then no! You are going to know.', juz: 30 },
      { numberInSurah: 5, arabic: 'كَلَّا لَوْ تَعْلَمُونَ عِلْمَ الْيَقِينِ', transliterationBn: 'কাল্লা লাও তা‘লামূনা ইলমাল ইয়াকীন', translationBn: 'কখনই নয়; যদি তোমরা নিশ্চিত জ্ঞান রাখতে!', translationEn: 'No! If you only knew with knowledge of certainty...', juz: 30 },
      { numberInSurah: 6, arabic: 'لَتَرَوُنَّ الْجَحِيمَ', transliterationBn: 'লাতারাউন্নাল জাহীম', translationBn: 'তোমরা অবশ্যই জাহান্নাম প্রত্যক্ষ করবে,', translationEn: 'You will surely see the Hellfire.', juz: 30 },
      { numberInSurah: 7, arabic: 'ثُمَّ لَتَرَوُنَّهَا عَيْنَ الْيَقِينِ', transliterationBn: 'সুম্মা লাতারাউন্নাহা আইনাল ইয়াকীন', translationBn: 'অতঃপর তোমরা তা অবশ্যই চাক্ষুষ প্রত্যক্ষ করবে।', translationEn: 'Then you will surely see it with the eye of certainty.', juz: 30 },
      { numberInSurah: 8, arabic: 'ثُمَّ لَتُسْأَلُنَّ يَوْمَئِذٍ عَنِ النَّعِيمِ', transliterationBn: 'সুম্মা লাতুসআলুন্না ইয়াওমাইযিন আনিন না‘ঈম', translationBn: 'তারপর সেদিন অবশ্যই তোমাদেরকে প্রদত্ত নিয়ামতসমূহ সম্পর্কে জিজ্ঞাসা করা হবে।', translationEn: 'Then you will surely be asked that Day about pleasure.', juz: 30 },
    ],
  },
  103: {
    meta: metaOf(103),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'وَالْعَصْرِ', transliterationBn: 'ওয়াল আসর', translationBn: 'সময়ের শপথ!', translationEn: 'By time,', juz: 30 },
      { numberInSurah: 2, arabic: 'إِنَّ الْإِنسَانَ لَفِي خُسْرٍ', transliterationBn: 'ইন্নাল ইনসানা লাফী খুসর', translationBn: 'নিশ্চয়ই মানুষ ক্ষতির মধ্যে রয়েছে,', translationEn: 'Indeed, mankind is in loss,', juz: 30 },
      { numberInSurah: 3, arabic: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', transliterationBn: 'ইল্লাল্লাযীনা আমানূ ওয়া আমিলুস সালিহাতি ওয়া তাওয়াসাও বিল হাক্কি ওয়া তাওয়াসাও বিস সাবর', translationBn: 'তবে তারা ব্যতীত, যারা ঈমান এনেছে, সৎকর্ম করেছে এবং পরস্পরকে সত্যের ও ধৈর্যের উপদেশ দিয়েছে।', translationEn: 'Except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.', juz: 30 },
    ],
  },
  105: {
    meta: metaOf(105),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ', transliterationBn: 'আলাম তারা কাইফা ফা‘আলা রাব্বুকা বিআসহাবিল ফীল', translationBn: 'আপনি কি দেখেননি আপনার প্রতিপালক হস্তীবাহিনীর সাথে কী আচরণ করেছেন?', translationEn: 'Have you not considered, [O Muhammad], how your Lord dealt with the companions of the elephant?', juz: 30 },
      { numberInSurah: 2, arabic: 'أَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ', transliterationBn: 'আলাম ইয়াজ‘আল কাইদাহুম ফী তাদলীল', translationBn: 'তিনি কি তাদের চক্রান্ত ব্যর্থ করে দেননি?', translationEn: 'Did He not make their plan into misguidance?', juz: 30 },
      { numberInSurah: 3, arabic: 'وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ', transliterationBn: 'ওয়া আরসালা আলাইহিম তাইরান আবাবীল', translationBn: 'এবং তিনি তাদের ওপর ঝাঁকে ঝাঁকে পাখি প্রেরণ করেছিলেন,', translationEn: 'And He sent against them birds in flocks,', juz: 30 },
      { numberInSurah: 4, arabic: 'تَرْمِيهِم بِحِجَارَةٍ مِّن سِجِّيلٍ', transliterationBn: 'তারমীহিম বিহিজারাতিম মিন সিজ্জীল', translationBn: 'যারা তাদের ওপর পোড়া মাটির কঙ্কর নিক্ষেপ করছিল।', translationEn: 'Striking them with stones of hard clay,', juz: 30 },
      { numberInSurah: 5, arabic: 'فَجَعَلَهُمْ كَعَصْفٍ مَّأْكُولٍ', transliterationBn: 'ফাজা‘আলাহুম কা‘আসফিম মা‘কূল', translationBn: 'অতঃপর তিনি তাদেরকে ভক্ষিত ভুষির মতো করে দিলেন।', translationEn: 'And He made them like eaten straw.', juz: 30 },
    ],
  },
  106: {
    meta: metaOf(106),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'لِإِيلَافِ قُرَيْشٍ', transliterationBn: 'লিঈলাফি কুরাইশ', translationBn: 'কুরাইশের আসক্তির কারণে,', translationEn: 'For the accustomed security of the Quraysh –', juz: 30 },
      { numberInSurah: 2, arabic: 'إِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ', transliterationBn: 'ঈলাফিহিম রিহলাতাশ শিতাই ওয়াস সাইফ', translationBn: 'তাদের শীত ও গ্রীষ্মকালীন ভ্রমণে নিরাপদ আসক্তির কারণে—', translationEn: 'Their accustomed security [in] the caravan of winter and summer –', juz: 30 },
      { numberInSurah: 3, arabic: 'فَلْيَعْبُدُوا رَبَّ هَٰذَا الْبَيْتِ', transliterationBn: 'ফালইয়া‘বুদূ রাব্বা হাযাল বাইত', translationBn: 'অতএব তারা যেন এই গৃহের (কাবার) প্রতিপালকের ইবাদত করে,', translationEn: 'Let them worship the Lord of this House,', juz: 30 },
      { numberInSurah: 4, arabic: 'الَّذِي أَطْعَمَهُم مِّن جُوعٍ وَآمَنَهُم مِّنْ خَوْفٍ', transliterationBn: 'আল্লাযী আত‘আমাহুম মিন জূ‘ইন ওয়া আমানাহুম মিন খাওফ', translationBn: 'যিনি তাদেরকে ক্ষুধায় অন্ন দিয়েছেন এবং ভীতি থেকে নিরাপত্তা দান করেছেন।', translationEn: 'Who has fed them, [saving them] from hunger and made them safe, [saving them] from fear.', juz: 30 },
    ],
  },
  107: {
    meta: metaOf(107),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ', transliterationBn: 'আরাআইতাল্লাযী ইউকাযযিবু বিদ্দীন', translationBn: 'আপনি কি দেখেছেন তাকে, যে প্রতিদান দিবসকে অস্বীকার করে?', translationEn: 'Have you seen the one who denies the Recompense?', juz: 30 },
      { numberInSurah: 2, arabic: 'فَذَٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ', transliterationBn: 'ফাযালিকাল্লাযী ইয়াদু‘উল ইয়াতীম', translationBn: 'সে-ই তো এতিমকে রূঢ়ভাবে তাড়িয়ে দেয়,', translationEn: 'For that is the one who drives away the orphan', juz: 30 },
      { numberInSurah: 3, arabic: 'وَلَا يَحُضُّ عَلَىٰ طَعَامِ الْمِسْكِينِ', transliterationBn: 'ওয়ালা ইয়াহুদ্দু আলা তা‘আমিল মিসকীন', translationBn: 'এবং মিসকীনকে অন্ন দানে উৎসাহিত করে না।', translationEn: 'And does not encourage the feeding of the poor.', juz: 30 },
      { numberInSurah: 4, arabic: 'فَوَيْلٌ لِّلْمُصَلِّينَ', transliterationBn: 'ফাওয়াইলুল লিলমুসাল্লীন', translationBn: 'অতএব দুর্ভোগ সেই সালাত আদায়কারীদের জন্য,', translationEn: 'So woe to those who pray', juz: 30 },
      { numberInSurah: 5, arabic: 'الَّذِينَ هُمْ عَن صَلَاتِهِمْ سَاهُونَ', transliterationBn: 'আল্লাযীনা হুম আন সালাতিহিম সাহূন', translationBn: 'যারা তাদের নামাজ সম্পর্কে উদাসীন,', translationEn: '[But] who are heedless of their prayer –', juz: 30 },
      { numberInSurah: 6, arabic: 'الَّذِينَ هُمْ يُرَاءُونَ', transliterationBn: 'আল্লাযীনা হুম ইউরাঊন', translationBn: 'যারা লোক দেখানোর জন্য তা করে,', translationEn: 'Those who make show [of their deeds]', juz: 30 },
      { numberInSurah: 7, arabic: 'وَيَمْنَعُونَ الْمَاعُونَ', transliterationBn: 'ওয়া ইয়ামনা‘ঊনাল মাঊন', translationBn: 'এবং নিত্যপ্রয়োজনীয় সাধারণ বস্তুও দিতে বিরত থাকে।', translationEn: 'And withhold [simple] assistance.', juz: 30 },
    ],
  },
  108: {
    meta: metaOf(108),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', transliterationBn: 'ইন্না আ‘তাইনাকাল কাওসার', translationBn: 'নিশ্চয়ই আমি আপনাকে কাওসার (অশেষ কল্যাণ) দান করেছি।', translationEn: 'Indeed, We have granted you, [O Muhammad], al-Kawthar.', juz: 30 },
      { numberInSurah: 2, arabic: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', transliterationBn: 'ফাসাল্লি লিরাব্বিকা ওয়ানহার', translationBn: 'অতএব আপনি আপনার প্রতিপালকের জন্য নামাজ পড়ুন এবং কুরবানি করুন।', translationEn: 'So pray to your Lord and sacrifice.', juz: 30 },
      { numberInSurah: 3, arabic: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', transliterationBn: 'ইন্না শানিয়াকা হুয়াল আবতার', translationBn: 'নিশ্চয়ই আপনার প্রতি বিদ্বেষপোষণকারীই নির্বংশ।', translationEn: 'Indeed, your enemy is the one cut off.', juz: 30 },
    ],
  },
  109: {
    meta: metaOf(109),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'قُلْ يَا أَيُّهَا الْكَافِرُونَ', transliterationBn: 'কুল ইয়া আইয়্যুহাল কাফিরূন', translationBn: 'বলুন, হে কাফিরগণ!', translationEn: 'Say, "O disbelievers,', juz: 30 },
      { numberInSurah: 2, arabic: 'لَا أَعْبُدُ مَا تَعْبُدُونَ', transliterationBn: 'লা আ‘বুদু মা তা‘বুদূন', translationBn: 'আমি তার ইবাদত করি না, যার ইবাদত তোমরা করো।', translationEn: 'I do not worship what you worship.', juz: 30 },
      { numberInSurah: 3, arabic: 'وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ', transliterationBn: 'ওয়ালা আনতুম আবিদুনা মা আ‘বুদ', translationBn: 'এবং তোমরাও তাঁর ইবাদতকারী নও, যাঁর ইবাদত আমি করি।', translationEn: 'Nor are you worshippers of what I worship.', juz: 30 },
      { numberInSurah: 4, arabic: 'وَلَا أَنَا عَابِدٌ مَّا عَبَدتُّمْ', transliterationBn: 'ওয়ালা আনা আবিদুম মা আবাদতুম', translationBn: 'এবং আমি ইবাদতকারী নই, যার ইবাদত তোমরা করে আসছ।', translationEn: 'Nor will I be a worshipper of what you worship.', juz: 30 },
      { numberInSurah: 5, arabic: 'وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ', transliterationBn: 'ওয়ালা আনতুম আবিদুনা মা আ‘বুদ', translationBn: 'এবং তোমরাও তাঁর ইবাদতকারী নও, যাঁর ইবাদত আমি করি।', translationEn: 'Nor will you be worshippers of what I worship.', juz: 30 },
      { numberInSurah: 6, arabic: 'لَكُمْ دِينُكُمْ وَلِيَ دِينِ', transliterationBn: 'লাকুম দীনুকুম ওয়ালিয়া দীন', translationBn: 'তোমাদের জন্য তোমাদের দ্বীন, আর আমার জন্য আমার দ্বীন।', translationEn: 'For you is your religion, and for me is my religion."', juz: 30 },
    ],
  },
  110: {
    meta: metaOf(110),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ', transliterationBn: 'ইযা যাআ নাসরুল্লাহি ওয়াল ফাতহ', translationBn: 'যখন আল্লাহর সাহায্য ও বিজয় আসবে,', translationEn: 'When the victory of Allah has come and the conquest,', juz: 30 },
      { numberInSurah: 2, arabic: 'وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا', transliterationBn: 'ওয়া রাআইতান নাসা ইয়াদখুলূনা ফী দীনিল্লাহি আফওয়াজা', translationBn: 'এবং আপনি মানুষকে দলে দলে আল্লাহর দ্বীনে প্রবেশ করতে দেখবেন,', translationEn: 'And you see the people entering into the religion of Allah in multitudes,', juz: 30 },
      { numberInSurah: 3, arabic: 'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا', transliterationBn: 'ফাসাব্বিহ বিহামদি রাব্বিকা ওয়াস্তাগফিরহু, ইন্নাহু কানা তাওয়াবা', translationBn: 'তখন আপনার প্রতিপালকের প্রশংসাসহ পবিত্রতা ঘোষণা করুন এবং তাঁর কাছে ক্ষমা প্রার্থনা করুন। নিশ্চয়ই তিনি তওবা কবুলকারী।', translationEn: 'Then exalt Him with praise of your Lord and ask forgiveness of Him. Indeed, He is ever Accepting of repentance.', juz: 30 },
    ],
  },
  111: {
    meta: metaOf(111),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ', transliterationBn: 'তাব্বাত ইয়াদা আবী লাহাবিও ওয়াতাব্ব', translationBn: 'ধ্বংস হোক আবু লাহাবের দু’হাত এবং সে নিজেও ধ্বংস হোক।', translationEn: 'May the hands of Abu Lahab be ruined, and ruined is he.', juz: 30 },
      { numberInSurah: 2, arabic: 'مَا أَغْنَىٰ عَنْهُ مَالُهُ وَمَا كَسَبَ', transliterationBn: 'মা আগনা আনহু মালুহু ওয়ামা কাসাব', translationBn: 'তার ধন-সম্পদ ও উপার্জন তার কোনো কাজে আসেনি।', translationEn: 'His wealth will not avail him or that which he gained.', juz: 30 },
      { numberInSurah: 3, arabic: 'سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ', transliterationBn: 'সাইয়াসলা নারান যাতা লাহাব', translationBn: 'অচিরেই সে লেলিহান শিখাযুক্ত আগুনে প্রবেশ করবে,', translationEn: 'He will [enter to] burn in a Fire of [blazing] flame', juz: 30 },
      { numberInSurah: 4, arabic: 'وَامْرَأَتُهُ حَمَّالَةَ الْحَطَبِ', transliterationBn: 'ওয়ামরাআতুহু হাম্মালাতাল হাতাব', translationBn: 'এবং তার স্ত্রীও, যে ইন্ধন বহনকারিণী,', translationEn: 'And his wife [as well] – the carrier of firewood.', juz: 30 },
      { numberInSurah: 5, arabic: 'فِي جِيدِهَا حَبْلٌ مِّن مَّسَدٍ', transliterationBn: 'ফী জীদিহা হাবলুম মিম মাসাদ', translationBn: 'তার গলায় থাকবে খেজুরের আঁশের পাকানো রশি।', translationEn: 'Around her neck is a rope of [twisted] fiber.', juz: 30 },
    ],
  },
  112: {
    meta: metaOf(112),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ', transliterationBn: 'কুল হুয়াল্লাহু আহাদ', translationBn: 'বলুন, তিনি আল্লাহ, একক।', translationEn: 'Say, "He is Allah, [who is] One,', juz: 30 },
      { numberInSurah: 2, arabic: 'اللَّهُ الصَّمَدُ', transliterationBn: 'আল্লাহুস সামাদ', translationBn: 'আল্লাহ অমুখাপেক্ষী (সকল সৃষ্টির আশ্রয়স্থল)।', translationEn: 'Allah, the Eternal Refuge.', juz: 30 },
      { numberInSurah: 3, arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', transliterationBn: 'লাম ইয়ালিদ ওয়া লাম ইউলাদ', translationBn: 'তিনি কাউকে জন্ম দেননি এবং তাঁকেও জন্ম দেওয়া হয়নি।', translationEn: 'He neither begets nor is born,', juz: 30 },
      { numberInSurah: 4, arabic: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', transliterationBn: 'ওয়া লাম ইয়াকুল্লাহু কুফুওয়ান আহাদ', translationBn: 'এবং তাঁর সমতুল্য কেউ নেই।', translationEn: 'Nor is there to Him any equivalent."', juz: 30 },
    ],
  },
  113: {
    meta: metaOf(113),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', transliterationBn: 'কুল আঊযু বিরাব্বিল ফালাক', translationBn: 'বলুন, আমি আশ্রয় প্রার্থনা করছি ঊষার প্রতিপালকের,', translationEn: 'Say, "I seek refuge in the Lord of daybreak', juz: 30 },
      { numberInSurah: 2, arabic: 'مِن شَرِّ مَا خَلَقَ', transliterationBn: 'মিন শাররি মা খালাক', translationBn: 'তিনি যা সৃষ্টি করেছেন তার অনিষ্ট থেকে,', translationEn: 'From the evil of that which He created', juz: 30 },
      { numberInSurah: 3, arabic: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', transliterationBn: 'ওয়া মিন শাররি গাসিকিন ইযা ওয়াকাব', translationBn: 'এবং রাতের অন্ধকারের অনিষ্ট থেকে, যখন তা গভীর হয়,', translationEn: 'And from the evil of darkness when it settles', juz: 30 },
      { numberInSurah: 4, arabic: 'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', transliterationBn: 'ওয়া মিন শাররিন নাফফাসাতি ফিল উকাদ', translationBn: 'এবং গ্রন্থিতে ফুঁক দানকারিণীদের অনিষ্ট থেকে,', translationEn: 'And from the evil of the blowers in knots', juz: 30 },
      { numberInSurah: 5, arabic: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', transliterationBn: 'ওয়া মিন শাররি হাসিদিন ইযা হাসাদ', translationBn: 'এবং হিংসুকের অনিষ্ট থেকে, যখন সে হিংসা করে।', translationEn: 'And from the evil of an envier when he envies."', juz: 30 },
    ],
  },
  114: {
    meta: metaOf(114),
    bismillahBefore: true,
    sourceNoteBn: 'অফলাইন ভিত্তিমূলক পাঠ।',
    sourceNoteEn: 'Bundled offline foundational Surah.',
    ayahs: [
      { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', transliterationBn: 'কুল আঊযু বিরাব্বিন নাস', translationBn: 'বলুন, আমি আশ্রয় প্রার্থনা করছি মানুষের প্রতিপালকের,', translationEn: 'Say, "I seek refuge in the Lord of mankind,', juz: 30 },
      { numberInSurah: 2, arabic: 'مَلِكِ النَّاسِ', transliterationBn: 'মালিকিন নাস', translationBn: 'মানুষের অধিপতির,', translationEn: 'The Sovereign of mankind,', juz: 30 },
      { numberInSurah: 3, arabic: 'إِلَٰهِ النَّاسِ', transliterationBn: 'ইলাহিন নাস', translationBn: 'মানুষের মাবুদের কাছে,', translationEn: 'The God of mankind,', juz: 30 },
      { numberInSurah: 4, arabic: 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', transliterationBn: 'মিন শাররিল ওয়াসওয়াসিল খান্নাস', translationBn: 'আত্মগোপনকারী কুমন্ত্রণাদাতার অনিষ্ট থেকে,', translationEn: 'From the evil of the retreating whisperer,', juz: 30 },
      { numberInSurah: 5, arabic: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', transliterationBn: 'আল্লাযী ইউওয়াসউইসু ফী সুদূরিন নাস', translationBn: 'যে মানুষের অন্তরে কুমন্ত্রণা দেয়,', translationEn: 'Who whispers [evil] into the breasts of mankind,', juz: 30 },
      { numberInSurah: 6, arabic: 'مِنَ الْجِنَّةِ وَالنَّاسِ', transliterationBn: 'মিনাল জিন্নাতি ওয়ান নাস', translationBn: 'জিনদের মধ্য থেকে ও মানুষের মধ্য থেকে।', translationEn: 'From among the jinn and mankind."', juz: 30 },
    ],
  },
};

export const DAILY_VERSE = {
  surahNumber: 94,
  ayahLabelBn: 'সূরা আশ-শারহ (৯৪:৬)',
  ayahLabelEn: 'Surah Ash-Sharh (94:6)',
  arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
  transliterationBn: 'ইন্না মা‘আল উসরি ইউসরা',
  translationBn: 'নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি।',
  translationEn: 'Indeed, with hardship will be ease.',
};

export function getBundledSurah(surahNumber: number): BundledSurah | null {
  return BUNDLED_SURAHS[surahNumber] ?? null;
}
