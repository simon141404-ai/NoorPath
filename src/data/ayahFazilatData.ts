/**
 * Virtues (ফজিলত) of specific Quranic passages, restricted to narrations graded
 * sahih or hasan. Popular but weak reports (e.g. "Yasin is the heart of the Quran")
 * are deliberately left out.
 */
export interface AyahFazilat {
  textBn: string;
  textEn: string;
  sourceBn: string;
  sourceEn: string;
}

const key = (surah: number, ayah: number) => `${surah}:${ayah}`;

export const AYAH_FAZILAT: Record<string, AyahFazilat> = {
  [key(1, 1)]: {
    textBn:
      'সূরা ফাতিহা কুরআনের সর্বশ্রেষ্ঠ সূরা; এতে আল্লাহর প্রশংসা, একনিষ্ঠ ইবাদত ও হেদায়েতের প্রার্থনা একত্রিত। প্রতিটি রাকাতে এর পাঠ ফরজ।',
    textEn:
      'Surah al-Fatiha is the greatest surah of the Quran, gathering praise of Allah, sincere worship and a plea for guidance. Its recitation is obligatory in every unit of prayer.',
    sourceBn: 'সহিহ বুখারি ৪৪৭৪, ৫০০৬',
    sourceEn: 'Sahih al-Bukhari 4474, 5006',
  },
  [key(2, 255)]: {
    textBn:
      'আয়াতুল কুরসি কুরআনের সর্বশ্রেষ্ঠ আয়াত। যে ব্যক্তি রাতে ঘুমানোর আগে এটি পড়বে, তার জন্য সকাল পর্যন্ত আল্লাহর পক্ষ থেকে একজন রক্ষক নিযুক্ত থাকে এবং শয়তান কাছে আসতে পারে না।',
    textEn:
      'Ayat al-Kursi is the greatest verse of the Quran. Whoever recites it before sleeping has a guardian from Allah until morning, and Shaytan does not come near.',
    sourceBn: 'সহিহ বুখারি ২৩১১, ৫০০৬',
    sourceEn: 'Sahih al-Bukhari 2311, 5006',
  },
  [key(2, 285)]: {
    textBn:
      'সূরা বাকারার শেষ দুই আয়াত (২৮৫–২৮৬) রাতে পাঠ করলে তা পাঠকারীর জন্য যথেষ্ট হয়ে যায়।',
    textEn:
      'Whoever recites the last two verses of Surah al-Baqarah (285–286) at night, they will suffice him.',
    sourceBn: 'সহিহ বুখারি ৫০০৯, সহিহ মুসলিম ৮০৭',
    sourceEn: 'Sahih al-Bukhari 5009, Sahih Muslim 807',
  },
  [key(2, 286)]: {
    textBn:
      'সূরা বাকারার শেষ আয়াত—«রাব্বানা লা তুআখিযনা…»—রাতে পাঠ করা পাঠকারীর জন্য যথেষ্ট; এতে আল্লাহ বান্দার সাধ্যের বাইরে বোঝা চাপান না বলে ঘোষণা দিয়েছেন।',
    textEn:
      'The closing verse of al-Baqarah (“Rabbana la tu’akhidhna…”) suffices the one who recites it at night; Allah declares He does not burden a soul beyond its capacity.',
    sourceBn: 'সহিহ বুখারি ৫০০৯, সহিহ মুসলিম ৮০৭',
    sourceEn: 'Sahih al-Bukhari 5009, Sahih Muslim 807',
  },
  [key(18, 1)]: {
    textBn:
      'যে ব্যক্তি শুক্রবার রাতে সূরা কাহফের প্রথম দশ আয়াত পাঠ করবে, তার জন্য দু্ই জুমার মধ্যবর্তী সময়ে নূর হবে; আর শেষ দশ আয়াত পাঠ করলে দাজ্জালের ফিতনা থেকে সুরক্ষা।',
    textEn:
      'Whoever recites the first ten verses of Surah al-Kahf on Friday night will have light between the two Fridays; the last ten verses protect from the trial of Dajjal.',
    sourceBn: 'সহিহ মুসলিম ৮০৯; আবু দাউদ ৪৩২৩',
    sourceEn: 'Sahih Muslim 809; Abu Dawud 4323',
  },
  [key(18, 10)]: {
    textBn:
      'সূরা কাহফের প্রথম দশ আয়াত জুমার দিন পাঠ করা সুন্নাহ; এগুলো দাজ্জালের ফিতনা থেকে হেফাজতের কারণ।',
    textEn:
      'Reciting the first ten verses of al-Kahf on Friday is Sunnah and a protection from the trial of Dajjal.',
    sourceBn: 'আবু দাউদ ৪৩২৩, তিরমিজি ২৮৮৬',
    sourceEn: 'Abu Dawud 4323, Tirmidhi 2886',
  },
  [key(59, 22)]: {
    textBn:
      'সূরা হাশরের শেষ তিন আয়াত (২২–২৪) সকালে পাঠ করলে সন্ধ্যা পর্যন্ত সত্তর হাজার ফেরেশতা তার জন্য দোয়া করেন; সন্ধ্যায় পাঠ করলে সকাল পর্যন্ত।',
    textEn:
      'Whoever recites the last three verses of Surah al-Hashr (22–24) in the morning is prayed for by seventy thousand angels until evening, and likewise in the evening until morning.',
    sourceBn: 'তিরমিজি ২৯২২ (হাসান)',
    sourceEn: 'Tirmidhi 2922 (hasan)',
  },
  [key(67, 1)]: {
    textBn:
      'সূরা মুলক (তাবারাকাল্লাযী) কুরআনের ত্রিশ আয়াতের সূরা; পাঠকারীর জন্য এটি শাফায়াত করবে এবং কবরের আজাব থেকে রক্ষা করবে।',
    textEn:
      'Surah al-Mulk is a surah of thirty verses that will intercede for its reciter and protect from the punishment of the grave.',
    sourceBn: 'তিরমিজি ২৮৯১, আবু দাউদ ১৪০০ (হাসান)',
    sourceEn: 'Tirmidhi 2891, Abu Dawud 1400 (hasan)',
  },
  [key(112, 1)]: {
    textBn:
      'সূরা ইখলাস কুরআনের এক-তৃতীয়াংশের সমান; কেউ এটি পাঠ করলে যেন কুরআনের এক-তৃতীয়াংশ পাঠ করল।',
    textEn:
      'Surah al-Ikhlas equals one third of the Quran; whoever recites it is as if he recited a third of the Quran.',
    sourceBn: 'সহিহ বুখারি ৫০১৩',
    sourceEn: 'Sahih al-Bukhari 5013',
  },
  [key(113, 1)]: {
    textBn:
      'সূরা ফালাক ও নাস (মুআওবিযাত) সকাল-সন্ধ্যা তিনবার পাঠ করা সুন্নাহ; এগুলো প্রতিটি অনিষ্ট থেকে হেফাজতের মাধ্যম।',
    textEn:
      'Reciting al-Falaq and an-Nas three times morning and evening is Sunnah and a means of protection from every harm.',
    sourceBn: 'আবু দাউদ ৫০৮২, তিরমিজি ৩৫৭৫',
    sourceEn: 'Abu Dawud 5082, Tirmidhi 3575',
  },
  [key(114, 1)]: {
    textBn:
      'সূরা নাস কুরআনের সর্বশেষ সূরা; মুআওবিযাত হিসেবে এটি কুমন্ত্রণা ও অনিষ্ট থেকে আশ্রয়ের সর্বোত্তম মাধ্যম।',
    textEn:
      'Surah an-Nas is the final surah; as part of the Mu’awwidhat it is the strongest refuge from whisperings and harm.',
    sourceBn: 'আবু দাউদ ৫০৮২, তিরমিজি ৩৫৭৫',
    sourceEn: 'Abu Dawud 5082, Tirmidhi 3575',
  },
  [key(103, 1)]: {
    textBn:
      'সূরা আসর মানুষের জীবনের চারটি মৌলিক শর্ত ব্যাখ্যা করে: ঈমান, সৎকর্ম, সত্যের দাওয়াত ও ধৈর্যের পরামর্শ। ইমাম শাফিঈ (রহ.) বলতেন, কেবল এই সূরাই মানুষকে হেদায়েতের জন্য যথেষ্ট।',
    textEn:
      'Surah al-Asr sets out four conditions for salvation: faith, righteous deeds, calling to truth and patience. Imam al-Shafi’i said this surah alone suffices for guidance.',
    sourceBn: 'কুরআন ১০৩:১–৩; তাফসির ইবনে কাসির',
    sourceEn: 'Quran 103:1–3; Tafsir Ibn Kathir',
  },
  [key(36, 1)]: {
    textBn:
      'সূরা ইয়াসিন মাক্কী যুগের সূরা; নবী ﷺ মৃত্যুর পথে থাকা লোকদের কাছে এটি পড়ার নির্দেশ দিয়েছেন। তবে «ইয়াসিন কুরআনের হৃদয়» বর্ণনাটি দুর্বল।',
    textEn:
      'Surah Yasin is a Makkan surah; the Prophet ﷺ instructed reciting it for those in the throes of death. The report calling it “the heart of the Quran” is weak.',
    sourceBn: 'আবু দাউদ ৩১২১; বর্ণনাটি যয়ীফ — নাসিরুদ্দিন আলবানি',
    sourceEn: 'Abu Dawud 3121; the “heart of the Quran” report is da’if — al-Albani',
  },
};

export function getAyahFazilat(surah: number, ayah: number): AyahFazilat | undefined {
  return AYAH_FAZILAT[key(surah, ayah)];
}
