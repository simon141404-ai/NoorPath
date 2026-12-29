/**
 * Virtues (ফজিলত) of the dua categories, quoted from the hadith collections that
 * carry the supplications themselves. Kept separate from the category records so
 * the CMS-facing data stays small.
 */
export interface DuaFazilat {
  bn: string;
  en: string;
  sourceBn: string;
  sourceEn: string;
}

export const DUA_CATEGORY_FAZILAT: Record<string, DuaFazilat> = {
  morning: {
    bn: 'যে ব্যক্তি সকাল-সন্ধ্যায় তিনবার «বিসমিল্লাহিল্লাযী লা ইয়াদুররু…» পড়বে, তাকে কোনো কিছু ক্ষতি করতে পারবে না। রাসূল ﷺ সকালের জিকিরকে দিনের সুরক্ষার ঢাল বলে বর্ণনা করেছেন।',
    en: 'Whoever recites “Bismillahilladhi la yadurru…” three times in the morning and evening will not be harmed by anything. The Prophet ﷺ described morning remembrance as a shield for the day.',
    sourceBn: 'তিরমিজি ৩৩৮৮, আবু দাউদ ৫০৮৮',
    sourceEn: 'Tirmidhi 3388, Abu Dawud 5088',
  },
  evening: {
    bn: 'সন্ধ্যার যিকির দিনের কাজের হিসাব ও রাতের নিরাপত্তার প্রার্থনা। রাসূল ﷺ বলেছেন, সন্ধ্যায় যে ব্যক্তি এই জিকিরগুলো পড়বে সে সকাল পর্যন্ত হেফাজতে থাকবে।',
    en: 'Evening remembrance closes the day with accountability and asks protection for the night; the Prophet ﷺ promised safety until morning for the one who recites it.',
    sourceBn: 'আবু দাউদ ৫০৬৮, তিরমিজি ৩৩৯২',
    sourceEn: 'Abu Dawud 5068, Tirmidhi 3392',
  },
  sleeping: {
    bn: 'ঘুমানোর আগে «বিসমিকা আল্লাহুম্মা আমূতু ওয়া আহইয়া» পড়ে ঘুমানো সুন্নাহ; রাসূল ﷺ প্রতি রাতে বিছানায় শোবার আগে এটিই পড়তেন।',
    en: 'Reciting “Bismika Allahumma amutu wa ahya” before sleep is Sunnah; the Prophet ﷺ recited it every night before lying down.',
    sourceBn: 'সহিহ বুখারি ৬৩২৪',
    sourceEn: 'Sahih al-Bukhari 6324',
  },
  waking: {
    bn: 'ঘুম থেকে উঠে «আলহামদুলিল্লাহিল্লাযী আহইয়ানা বা’দা মা আমাতানা ওয়া ইলাইহিন নুশুর» পড়া রাসূল ﷺ-এর অভ্যাস ছিল।',
    en: 'On waking the Prophet ﷺ would say “Alhamdulillahilladhi ahyana ba’da ma amatana wa ilayhin-nushur”.',
    sourceBn: 'সহিহ বুখারি ৬৩১২',
    sourceEn: 'Sahih al-Bukhari 6312',
  },
  eating: {
    bn: 'খাবারের শুরুতে «বিসমিল্লাহ» বললে শয়তান সেই খাবারে অংশ নিতে পারে না; শেষে «আলহামদুলিল্লাহ» বললে তা সাদাকার সমান সওয়াব হয়।',
    en: 'Saying “Bismillah” before eating keeps Shaytan from sharing the meal, and praising Allah afterwards carries the reward of charity.',
    sourceBn: 'আবু দাউদ ৩৭৬৭, তিরমিজি ৩৪৫৭',
    sourceEn: 'Abu Dawud 3767, Tirmidhi 3457',
  },
  travel: {
    bn: 'সফরে আরোহণের দোয়া «সুবহানাল্লাযী সাখখারা লানা হাযা…» পড়লে সফর আল্লাহর হেফাজতে হয়; রাসূল ﷺ প্রতিবার সফরে এটি পড়তেন।',
    en: 'The riding supplication “Subhanalladhi sakhkhara lana hadha…” places the journey under Allah’s protection; the Prophet ﷺ recited it on every trip.',
    sourceBn: 'সহিহ মুসলিম ১৩৪২',
    sourceEn: 'Sahih Muslim 1342',
  },
  prayer: {
    bn: 'মসজিদে প্রবেশের দোয়া পড়লে জান্নাতের দরজা খুলে দেওয়া হয় এবং শয়তান সেই ব্যক্তি থেকে সরে যায়।',
    en: 'The dua for entering the mosque opens the gates of Paradise and drives Shaytan away from the person.',
    sourceBn: 'সহিহ মুসলিম ৭১৩',
    sourceEn: 'Sahih Muslim 713',
  },
  'after-prayer': {
    bn: 'প্রতিটি ফরজ নামাজের পর আয়াতুল কুরসি পড়লে জান্নাতে প্রবেশে শুধু মৃত্যুই বাধা থাকে; এরপর ৩৩/৩৩/৩৪ তাসবিহ গুনাহ মাফের কারণ।',
    en: 'After each obligatory prayer, Ayat al-Kursi leaves only death between the servant and Paradise; the 33/33/34 tasbih then erases sins.',
    sourceBn: 'নাসাঈ, আমালুল ইয়াওম ১০০; সহিহ মুসলিম ৫৯৬',
    sourceEn: 'al-Nasa’i, Amal al-Yawm 100; Sahih Muslim 596',
  },
  protection: {
    bn: 'সূরা ইখলাস, ফালাক ও নাস (মুআওবিযাত) সকাল-সন্ধ্যা তিনবার পড়লে দিন-রাতের সমস্ত অনিষ্ট থেকে হেফাজতের জন্য যথেষ্ট।',
    en: 'Reciting Surah al-Ikhlas, al-Falaq and an-Nas three times morning and evening is sufficient protection against every harm of the day and night.',
    sourceBn: 'আবু দাউদ ৫০৮২, তিরমিজি ৩৫৭৫',
    sourceEn: 'Abu Dawud 5082, Tirmidhi 3575',
  },
  forgiveness: {
    bn: 'সাইয়িদুল ইস্তিগফার পাঠ করলে দিনে বা রাতে মৃত্যু হলে জান্নাতে প্রবেশের প্রতিশ্রুতি রয়েছে; এটি ক্ষমা প্রার্থনার সর্বোত্তম রূপ।',
    en: 'Whoever recites Sayyid al-Istighfar during the day or night and dies that same day or night is promised Paradise; it is the most complete form of seeking forgiveness.',
    sourceBn: 'সহিহ বুখারি ৬৩০৬',
    sourceEn: 'Sahih al-Bukhari 6306',
  },
  ramadan: {
    bn: 'রোজাদারের ইফতারের সময়ের দোয়া ফিরিয়ে দেওয়া হয় না; আর লাইলাতুল কদরের দোয়া «আল্লাহুম্মা ইন্নাকা আফুউন…» রাসূল ﷺ আয়েশা (রা.)-কে শিখিয়েছিলেন।',
    en: 'The fasting person’s supplication at iftar is not rejected, and the Prophet ﷺ taught Aisha (RA) the Laylat al-Qadr dua “Allahumma innaka ‘afuwwun…”.',
    sourceBn: 'ইবনে মাজাহ ১৭৫৩; তিরমিজি ৩৫১৩',
    sourceEn: 'Ibn Majah 1753; Tirmidhi 3513',
  },
  anxiety: {
    bn: '«আল্লাহুম্মা ইন্নী আঊযুবিকা মিনাল হাম্মি ওয়াল হাযান…» দুশ্চিন্তা, ঋণ ও দুর্বলতা থেকে মুক্তির জন্য রাসূল ﷺ-এর শেখানো দোয়া।',
    en: '“Allahumma inni a’udhu bika min al-hammi wal-hazan…” is the Prophet’s ﷺ supplication for relief from anxiety, debt and weakness.',
    sourceBn: 'সহিহ বুখারি ২৮৯৩',
    sourceEn: 'Sahih al-Bukhari 2893',
  },
  debt: {
    bn: 'ঋণের বোঝা থেকে মুক্তির দোয়া «আল্লাহুম্মাকফিনী বিহালালিকা আন হারামিকা…» পড়লে আল্লাহ যথেষ্ট হয়ে যান।',
    en: 'The dua “Allahummakfini bi-halalika ‘an haramika…” is enough for the one burdened by debt.',
    sourceBn: 'তিরমিজি ৩৫৬৩',
    sourceEn: 'Tirmidhi 3563',
  },
  sick: {
    bn: 'রোগীর কাছে গিয়ে সাতবার «আসআলুল্লাহাল আযীম…» পড়ে দুআ করলে আরোগ্যের প্রত্যাশা করা হয়; নিজের শরীরে ফুঁ দেওয়ার সুন্নাহও রয়েছে।',
    en: 'Reciting “As’alullah al-‘Azim…” seven times for the sick is a means of healing, as is the Sunnah of blowing over oneself with the Mu’awwidhat.',
    sourceBn: 'আবু দাউদ ৩১০৬, তিরমিজি ২০৮৩',
    sourceEn: 'Abu Dawud 3106, Tirmidhi 2083',
  },
  parents: {
    bn: 'পিতা-মাতার জন্য দোয়া কবুল হয়—«রাব্বির হামহুমা কামা রাব্বায়ানী সাগীরা» কুরআনেরই শিক্ষা; মৃত পিতা-মাতার জন্য দোয়া সদকায়ে জারিয়ার অংশ।',
    en: 'Supplication for parents is answered — “Rabbi irhamhuma kama rabbayani saghira” is taught by the Quran itself, and dua for deceased parents counts as ongoing charity.',
    sourceBn: 'সূরা আল-ইসরা ২৪; সূরা নূহ ২৮',
    sourceEn: 'Quran 17:24; 71:28',
  },
  quranic: {
    bn: 'কুরআনে বর্ণিত দোয়াগুলো আল্লাহ নিজেই শিখিয়েছেন, তাই কবুলের সম্ভাবনা সর্বাধিক; এগুলো পড়ার সময় অন্তর উপস্থিত রাখা কর্তব্য।',
    en: 'The supplications of the Quran were taught by Allah Himself, making them the most fitting to be answered; recite them with a present heart.',
    sourceBn: 'সূরা আল-ফাতিহা ৬, সূরা আল-বাকারা ২০১',
    sourceEn: 'Quran 1:6; 2:201',
  },
  istikhara: {
    bn: 'ইস্তিখারার দোয়া পড়ে সিদ্ধান্ত নিলে আল্লাহ সেই কাজে কল্যাণ দেন; জাবির (রা.) বলেন, রাসূল ﷺ কুরআনের সূরার মতো করে আমাদের ইস্তিখারা শিখিয়েছিলেন।',
    en: 'Whoever performs istikhara and then proceeds, Allah places good in that affair; Jabir (RA) said the Prophet ﷺ taught them istikhara as he taught a surah of the Quran.',
    sourceBn: 'সহিহ বুখারি ৬৩৮২',
    sourceEn: 'Sahih al-Bukhari 6382',
  },
  ruqyah: {
    bn: 'ফাতিহা ও মুআওবিযাত দিয়ে রুকইয়াহ করা রাসূল ﷺ-এর সুন্নাহ; শরীয়তসিদ্ধ রুকইয়াহতে শিফা আল্লাহরই হাতে।',
    en: 'Ruqyah with al-Fatiha and the Mu’awwidhat is Sunnah; healing in a lawful ruqyah rests with Allah alone.',
    sourceBn: 'সহিহ বুখারি ৫৭৩৬, ৫০১৭',
    sourceEn: 'Sahih al-Bukhari 5736, 5017',
  },
  'evil-eye': {
    bn: 'নজর লাগা সত্য; মুআওবিযাত ও «আল্লাহুম্মা আযিল আন্সা…» জাতীয় দোয়া দিয়ে সুরক্ষা চাওয়া সুন্নাহ।',
    en: 'The evil eye is real; seeking protection through the Mu’awwidhat and the narrated supplications is Sunnah.',
    sourceBn: 'সহিহ মুসলিম ২১৮৮, তিরমিজি ২০৫৯',
    sourceEn: 'Sahih Muslim 2188, Tirmidhi 2059',
  },
  home: {
    bn: 'ঘরে প্রবেশের সময় «বিসমিল্লাহি ওয়ালাজনা…» ও সালাম দিলে ঘরে বরকত হয় এবং শয়তান রাত কাটানোর জায়গা পায় না।',
    en: 'Entering the home with “Bismillahi walajna…” and a greeting of salam brings blessing, and Shaytan finds no place to stay the night.',
    sourceBn: 'আবু দাউদ ৫০৯৬',
    sourceEn: 'Abu Dawud 5096',
  },
  wudu: {
    bn: 'অজু শেষে কালিমা শাহাদাত পড়লে জান্নাতের আটটি দরজা খুলে দেওয়া হয়, যে দরজা দিয়ে ইচ্ছা প্রবেশ করা যায়।',
    en: 'After wudu, reciting the testimony of faith opens the eight gates of Paradise; one may enter through whichever he wishes.',
    sourceBn: 'সহিহ মুসলিম ২৩৪',
    sourceEn: 'Sahih Muslim 234',
  },
  adhan: {
    bn: 'আজানের পর «আল্লাহুম্মা রাব্বা হাযিহিদ দা’ওয়াতিত তাম্মাহ…» পড়লে কিয়ামতের দিন রাসূল ﷺ-এর সুপারিশ লাভের আশা।',
    en: 'After the adhan, “Allahumma Rabba hadhihi’d-da’wati’t-tammah…” carries the hope of the Prophet’s ﷺ intercession on the Day of Judgement.',
    sourceBn: 'সহিহ বুখারি ৬১৪',
    sourceEn: 'Sahih al-Bukhari 614',
  },
  mosque: {
    bn: 'মসজিদে প্রবেশ ও বের হওয়ার দোয়া রহমত ও ক্ষমা প্রার্থনার মাধ্যম; মসজিদে অবস্থান করলে ফেরেশতারা দোয়া করে।',
    en: 'The duas for entering and leaving the mosque seek mercy and forgiveness, and the angels supplicate for the one who stays in the mosque.',
    sourceBn: 'সহিহ মুসলিম ৭১৩, আবু দাউদ ৪৬৫',
    sourceEn: 'Sahih Muslim 713, Abu Dawud 465',
  },
  'hisnul-muslim': {
    bn: 'হিসনুল মুসলিম সংকলনে নবী ﷺ-এর দৈনন্দিন জীবনের প্রায় সব দোয়া একত্রিত হয়েছে; প্রতিদিন এক-দুটি করে আমল করলে এক বছরে সম্পূর্ণ সংকলন আয়ত্ত হয়।',
    en: 'Hisnul Muslim gathers nearly every supplication of the Prophet’s ﷺ daily life; practising one or two a day completes the collection within a year.',
    sourceBn: 'সংকলন: সাঈদ ইবনে আলী ইবনে ওয়াহফ আল-কাহতানী',
    sourceEn: 'Compiled by Sa’id ibn Ali ibn Wahf al-Qahtani',
  },
  daily: {
    bn: 'দৈনন্দিন দোয়াগুলো জীবনের প্রতিটি কাজকে ইবাদতে রূপ দেয়; ছোট ছোট যিকিরে অন্তর আল্লাহর সাথে যুক্ত থাকে।',
    en: 'Everyday supplications turn ordinary acts into worship, keeping the heart connected to Allah throughout the day.',
    sourceBn: 'সহিহ মুসলিম ২৬৭৪ (জিকিরের ফজিলত)',
    sourceEn: 'Sahih Muslim 2674 (virtue of remembrance)',
  },
};
