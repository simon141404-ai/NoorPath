import type { BioSection } from '../types';

function sec(titleBn: string, titleEn: string, contentBn: string, contentEn: string): BioSection {
  return { titleBn, titleEn, contentBn, contentEn };
}

/**
 * Hand-written long-form sections merged into the generated biography profiles.
 * The generated profiles carry structure and citations; these add the depth a
 * reader expects when they open a life story.
 */
export const BIO_DEEP_SECTIONS: Record<string, BioSection[]> = {
  adam: [
    sec(
      'সৃষ্টির সূচনা ও খিলাফতের ঘোষণা',
      'The beginning of creation and the announcement of khilafah',
      'আল্লাহ তাআলা ঘোষণা করেন যে তিনি পৃথিবীতে প্রতিনিধি (খলিফা) বানাবেন; ফেরেশতারা প্রশ্ন করলে তিনি বলেন, “আমি জানি যা তোমরা জানো না” (২:৩০)। আদম (আ.)-কে তিনি নিজ হাতে সৃষ্টি করেন, রূহ ফুঁকে দেন এবং ফেরেশতাদেরকে তাঁকে সিজদা করার নির্দেশ দেন। সব ফেরেশতা সিজদা করেন, শুধু ইবলিস অহংকারবশত অস্বীকার করে — এখান থেকেই অহংকারের ভয়ংকর পরিণতির সূচনা।',
      'Allah announced that He would place a representative (khalifah) on earth; when the angels asked, He replied, “I know what you do not know” (2:30). He created Adam with His own hands, breathed the soul into him, and commanded the angels to prostrate. All obeyed except Iblis, whose arrogance began the gravest of spiritual diseases.',
    ),
    sec(
      'নাম শেখা, ভুল ও তাওবার পথ',
      'Names, the slip, and the path of repentance',
      'আদম (আ.)-কে আল্লাহ সব নাম শিক্ষা দেন, যা জ্ঞানের মাধ্যমে মানুষের মর্যাদা প্রতিষ্ঠা করে। এরপর শয়তানের প্ররোচনায় তিনি নিষিদ্ধ বৃক্ষের কাছে যান; ভুল করার সাথে সাথেই তিনি আল্লাহর কাছে তাওবা করেন — “হে আমাদের রব, আমরা নিজেদের প্রতি জুলুম করেছি; আপনি ক্ষমা না করলে আমরা ক্ষতিগ্রস্ত হব” (৭:২৩)। এ থেকেই মানবজাতির জন্য তাওবার দরজা খোলা হয়।',
      'Allah taught Adam the names of all things, establishing human dignity through knowledge. Then, misled by Satan, he approached the forbidden tree; immediately he turned back in repentance: “Our Lord, we have wronged ourselves; unless You forgive us we will be among the losers” (7:23). The door of tawbah for humanity opened with that very act.',
    ),
    sec(
      'পৃথিবীতে আগমন ও পারিবারিক শিক্ষা',
      'Life on earth and family lessons',
      'পৃথিবীতে নামার পর আদম (আ.) ও হাওয়া (আ.)-এর সংসার থেকে সন্তানদের ধারা শুরু হয়। প্রথম দুই পুত্রের কুরবানির ঘটনা (৫:২৭-৩১) দেখায় হিংসা কীভাবে প্রথম হত্যায় পরিণত হয়; কুরআন এ ঘটনাকে প্রতিটি প্রজন্মের জন্য সতর্কবার্তা বানিয়ে দিয়েছে।',
      'After descending to earth, the family of Adam and Hawwa (AS) began the human line. The story of the two sons and their offerings (5:27-31) shows how envy led to the first murder; the Qur’an preserves it as a warning for every generation.',
    ),
  ],
  nuh: [
    sec(
      '৯৫০ বছরের ধৈর্যের দাওয়াত',
      'Nine hundred and fifty years of patient calling',
      'নূহ (আ.) তাঁর জাতিকে ডাকেন রাত-দিন, গোপনে-প্রকাশ্যে: “তোমরা আল্লাহর ইবাদত করো, তিনি ছাড়া তোমাদের কোনো উপাস্য নেই” (৭:৫৯)। কুরআন জানায় তিনি ৫০ বছর কম ৯৫০ বছর তাদের মধ্যে অবস্থান করেন (২৯:১৪) — অথচ তারা প্রতিবার কান বন্ধ করত, ব্যঙ্গ করত এবং মুখে কাপড় দিয়ে মুখ লুকাত।',
      'Nuh (AS) called his people night and day, in secret and in public: “Worship Allah, you have no god other than Him” (7:59). The Qur’an states he remained among them for 950 years less fifty (29:14) — yet they covered their ears, mocked him and wrapped their faces in their clothes.',
    ),
    sec(
      'নৌকা নির্মাণ ও উপহাসের জবাব',
      'Building the Ark and answering mockery',
      'আল্লাহর নির্দেশে তিনি পাহাড়ের মতো বড় নৌকা নির্মাণ শুরু করেন। তাঁর জাতির নেতারা প্রতিটি তক্তায় উপহাস করে; তিনি উত্তর দেন, “তোমরা আজ আমাদের উপহাস করছ, কাল আমরাও তোমাদের উপহাস করব” (১১:৩৮)। ধৈর্য ও আনুগত্যের এই দীর্ঘ অধ্যায় ঈমানের সবচেয়ে বড় পরীক্ষা।',
      'By Allah’s command he began building an ark the size of a hill. The chiefs mocked him at every plank; he replied, “If you ridicule us now, we will ridicule you just as you ridicule” (11:38). This long chapter of patience and obedience is one of the greatest tests of faith.',
    ),
    sec(
      'প্লাবন, পরিবার ও নবুয়তের শিক্ষা',
      'The Flood, family, and the lesson of prophethood',
      'পানি উপচে পড়লে নৌকায় ওঠে ঈমানদাররা এবং প্রতিটি প্রাণীর জোড়া; তাঁর নিজের ছেলে ঈমান না আনার কারণে ডুবে যায় — নবুয়তের বন্ধন রক্তের বন্ধনের ঊর্ধ্বে। প্লাবন শেষে নৌকা জুদি পর্বতে থামে এবং মানবজাতির নতুন সূচনা হয়। নবী (সা.)-এর হাদিসে নূহ (আ.)-কে পৃথিবীবাসীর প্রতি প্রেরিত প্রথম রাসূল হিসেবে চিহ্নিত করা হয়েছে (সহিহ বুখারি ৩৩৪০)।',
      'When the water rose, the believers and pairs of every creature boarded; his own son drowned for refusing faith — the bond of prophethood stands above blood. The ark came to rest on al-Judi and humanity began anew. The Prophet (SAW) identified Nuh (AS) as the first Messenger sent to the people of the earth (Sahih al-Bukhari 3340).',
    ),
  ],
  ibrahim: [
    sec(
      'তাওহিদের যুক্তি ও মূর্তিভাঙা',
      'The reasoning of Tawhid and breaking the idols',
      'ইবরাহিম (আ.) তারকা, চাঁদ ও সূর্যের উদয়-অস্ত দেখে যুক্তি দিয়ে ঘোষণা করেন — যা ক্ষয়প্রাপ্ত হয় তা রব হতে পারে না (৬:৭৫-৭৯)। তিনি গোপনে মূর্তিগুলো ভেঙে দেন এবং সবচেয়ে বড়টির গলায় কুঠার ঝুলিয়ে দেন, যাতে জাতিকে চিন্তা করতে বাধ্য করা যায়। যুক্তি ও সাহসের এই মিলনই দাওয়াতের মূল মডেল।',
      'Observing the stars, moon and sun rise and set, Ibrahim (AS) reasoned that whatever perishes cannot be Lord (6:75-79). He broke the idols secretly and hung the axe on the largest one to force his people to think. This union of reason and courage is the model of da’wah.',
    ),
    sec(
      'আগুন, হিজরত ও কাবার পুনর্নির্মাণ',
      'The fire, the migration and rebuilding the Ka’bah',
      'আগুনে নিক্ষিপ্ত হওয়ার সময় তিনি বলেন, “আল্লাহই আমার জন্য যথেষ্ট, তিনিই উত্তম কার্যনির্বাহী”; আল্লাহ আগুনকে শান্ত করে দেন (২১:৬৯)। এরপর তিনি হিজরত করে শাম ও মিসরে যান, এবং ইসমাইল (আ.)-এর সাথে মক্কায় কাবার ভিত্তি পুনর্নির্মাণ করেন — “হে আমাদের রব, আমাদের পক্ষ থেকে কবুল করুন” (২:১২৭)।',
      'As he was thrown into the fire he said, “Allah is sufficient for me, He is the best Disposer of affairs”; Allah made the fire cool (21:69). He then migrated through Sham and Egypt, and with Ismail (AS) rebuilt the foundations of the Ka’bah in Makkah: “Our Lord, accept this from us” (2:127).',
    ),
    sec(
      'পরীক্ষা, কুরবানি ও মিল্লাত',
      'Trials, sacrifice and the millah',
      'সন্তান কামনার পর দীর্ঘ অপেক্ষা, তারপর ইসমাইল (আ.)-কে কুরবানির নির্দেশ — এই পরীক্ষায় তিনি আল্লাহর হুকুম মেনে নেন এবং আল্লাহ ফিদিয়া হিসেবে দুম্বা দেন (৩৭:১০২-১০৭)। কুরআন তাঁকে “মিল্লাতে ইবরাহিম” তথা একনিষ্ঠ তাওহিদের পথের প্রতীক এবং মুসলিমদের পিতা হিসেবে পরিচয় দিয়েছে (২২:৭৮)।',
      'After years of longing for a child came the command to sacrifice Ismail (AS); Ibrahim submitted and Allah ransomed him with a ram (37:102-107). The Qur’an presents him as the millah of pure monotheism and the father of the Muslim community (22:78).',
    ),
  ],
  musa: [
    sec(
      'জন্ম, নীল নদ ও ফেরাউনের প্রাসাদ',
      'Birth, the Nile, and Pharaoh’s palace',
      'ফেরাউনের নির্দেশে নবজাতক ছেলেদের হত্যার সময় মূসা (আ.)-এর জন্ম হয়; আল্লাহর নির্দেশে তাঁকে সিন্দুকে ভরে নীল নদে ভাসিয়ে দেওয়া হয় এবং ফেরাউনের নিজের প্রাসাদে তিনি প্রতিপালিত হন (২০:৩৮-৪০)। আল্লাহর পরিকল্পনা কীভাবে জালিমের ঘরেই রক্ষাকর্তা তৈরি করে, এ তার চমৎকার উদাহরণ।',
      'Musa (AS) was born as Pharaoh ordered the killing of newborn boys; by Allah’s command he was placed in a basket on the Nile and raised in Pharaoh’s own palace (20:38-40). It is a striking example of how Allah’s plan raises a deliverer within the tyrant’s own house.',
    ),
    sec(
      'নবুয়ত, নিদর্শন ও বনি ইসরাইলের মুক্তি',
      'Prophethood, signs and the exodus',
      'তুর পাহাড়ে আগুনের কাছে তিনি নবুয়ত লাভ করেন এবং লাঠি ও হাতের মুজিজা পান (২০:১৭-২৩)। ফেরাউন ও তার জাদুকরদের মোকাবিলায় জাদুকররা ঈমান আনে; অবশেষে রাতের বেলা বনি ইসরাইলকে নিয়ে তিনি বেরিয়ে পড়েন এবং সমুদ্র বিভক্ত হয়ে যায় (২৬:৬৩)।',
      'At the burning bush on Mount Tur he received prophethood with the signs of the staff and the shining hand (20:17-23). In the confrontation with Pharaoh the magicians embraced faith; finally he led the Children of Israel out by night and the sea was parted (26:63).',
    ),
    sec(
      'তাওরাত, গো-বাছুর ও উম্মতের শিক্ষা',
      'The Torah, the calf, and lessons for the Ummah',
      'তুরে ৪০ রাতের পর তিনি তাওরাত লাভ করেন; পেছনে তাঁর জাতি গো-বাছুর পূজা শুরু করে (৭:১৪২-১৪৮)। এই ঘটনা দেখায় নেতৃত্বের অনুপস্থিতিতে ঈমান কত দ্রুত দুর্বল হতে পারে। মূসা (আ.)-এর জীবনে শিক্ষা: জুলুমের বিরুদ্ধে দাঁড়ানো, আল্লাহর ওয়াদার উপর ভরসা এবং নিজের জাতির সংশোধনে অবিরাম ধৈর্য।',
      'After forty nights on Tur he received the Torah; behind him his people began worshipping a calf (7:142-148). It shows how quickly faith weakens without leadership. The life of Musa (AS) teaches standing against tyranny, trusting Allah’s promise, and relentless patience in reforming one’s own people.',
    ),
  ],
  isa: [
    sec(
      'মুহিজা, ইনজিল ও তাওহিদের দাওয়াত',
      'Miracles, the Injil, and the call to Tawhid',
      'ঈসা (আ.) আল্লাহর নির্দেশে পিতা ছাড়াই জন্মগ্রহণ করেন এবং দোলনায় কথা বলেন (১৯:২৯-৩৩)। তিনি মৃতকে জীবিত করা, অন্ধ ও কুষ্ঠরোগীকে সুস্থ করার মুজিজা পান এবং ইনজিল লাভ করেন। তাঁর দাওয়াতের কেন্দ্র ছিল একই — “নিশ্চয়ই আল্লাহ আমার রব ও তোমাদের রব, অতএব তাঁর ইবাদত করো” (৩:৫১)।',
      'Isa (AS) was born without a father by Allah’s command and spoke in the cradle (19:29-33). He was given miracles — reviving the dead, healing the blind and the leper — and received the Injil. His call was the same: “Indeed Allah is my Lord and your Lord, so worship Him” (3:51).',
    ),
    sec(
      'ক্রুশ, উত্তোলন ও কিয়ামতের আগমন',
      'The crucifixion, the raising, and the return',
      'কুরআন স্পষ্ট করে যে তাঁকে হত্যা করা হয়নি, ক্রুশবিদ্ধও করা হয়নি; বরং আল্লাহ তাঁকে নিজের কাছে উঠিয়ে নিয়েছেন (৪:১৫৭-১৫৮)। সহিহ হাদিসে তিনি কিয়ামতের আগে অবতরণ করবেন, ইনসাফ প্রতিষ্ঠা করবেন এবং দ্বীনের সেবা করবেন (সহিহ বুখারি ৩৪৪৮)।',
      'The Qur’an states clearly that he was neither killed nor crucified; rather Allah raised him to Himself (4:157-158). Authentic hadith report that he will return before the Day of Judgement to establish justice and serve the religion (Sahih al-Bukhari 3448).',
    ),
    sec(
      'মুসলিমদের ঈমান ও তাঁর প্রতি আদব',
      'Muslim belief and etiquette towards him',
      'মুসলিম হিসেবে আমরা ঈসা (আ.)-কে আল্লাহর বান্দা ও রাসূল, মারইয়াম (আ.)-এর পুত্র এবং সর্বশেষ নবী মুহাম্মদ (সা.)-এর পূর্বসূরি হিসেবে বিশ্বাস করি। তাঁর নামে কোনো অতিরঞ্জন বা অবমূল্যায়ন — দুটোই ইসলামে নিষিদ্ধ; সঠিক পথ হলো কুরআন-সুন্নাহর মধ্যমপন্থা।',
      'Muslims believe Isa (AS) to be a servant and Messenger of Allah, son of Maryam (AS), and a predecessor of the final Prophet Muhammad (SAW). Neither exaggeration nor disparagement is permitted; the balanced path is that of the Qur’an and Sunnah.',
    ),
  ],
  'abu-bakr': [
    sec(
      'সত্যবাদিতার উপাধি ও প্রথম বিশ্বাস',
      'Al-Siddiq and the first to believe',
      'আবু বকর (রা.) ছিলেন প্রাপ্তবয়স্ক পুরুষদের মধ্যে প্রথম ইসলাম গ্রহণকারী। মিরাজের ঘটনা শুনে তিনি না দেখেই বিশ্বাস করেন, ফলে নবী (সা.) তাঁকে “সিদ্দিক” উপাধি দেন। তাঁর ইসলাম গ্রহণের বরকতে উসমান, তালহা, যুবাইর, আবদুর রহমান ইবনে আউফসহ বহু প্রভাবশালী ব্যক্তি ইসলামে আসেন।',
      'Abu Bakr (RA) was the first adult man to accept Islam. When he heard of the night journey he believed without hesitation, and the Prophet (SAW) gave him the title al-Siddiq. Through him many influential figures — Uthman, Talhah, Zubayr and Abd al-Rahman ibn Awf — entered Islam.',
    ),
    sec(
      'গুহা, হিজরত ও খিলাফতের সূচনা',
      'The cave, the Hijrah and the beginning of the caliphate',
      'হিজরতের সময় তিনি নবী (সা.)-এর সাথী ছিলেন; কুরআনে যাকে “দুইজনের দ্বিতীয়” বলা হয়েছে (৯:৪০)। নবী (সা.)-এর ইন্তেকালের পর সাহাবিরা তাঁকে খলিফা হিসেবে নির্বাচিত করেন; তিনি রিদ্দা যুদ্ধ পরিচালনা, জাল নবুয়ত দমন এবং কুরআন সংকলনের সূচনা করেন।',
      'He accompanied the Prophet (SAW) during the Hijrah and is described in the Qur’an as the “second of the two” (9:40). After the Prophet’s passing the Companions chose him as caliph; he faced the Riddah conflicts, suppressed false prophets, and initiated the compilation of the Qur’an.',
    ),
    sec(
      'সাদাসিধা জীবন ও বিখ্যাত ভাষণ',
      'Simplicity and his famous address',
      'খলিফা হয়েও তিনি দাসীকে দুধ দোহন করে জীবিকা নির্বাহ করতেন; রাষ্ট্রীয় কোষাগার থেকে নিজের নামে কিছু নেননি। তাঁর প্রথম ভাষণে বলেছিলেন: “আমি তোমাদের সেরা নই; আমি সঠিক পথে থাকলে সহযোগিতা করো, ভুল করলে সংশোধন করো।” — যা ইসলামি শাসনের দায়বদ্ধতার সনদ।',
      'Even as caliph he earned his living by milking livestock for others and took nothing from the treasury for himself. In his first address he said: “I am not the best among you; support me when I am right and correct me when I am wrong” — a charter of accountability in Islamic governance.',
    ),
  ],
  umar: [
    sec(
      'ইসলাম গ্রহণ ও আল-ফারুক উপাধি',
      'Accepting Islam and the title al-Faruq',
      'উমর (রা.) প্রথমে ইসলামের কঠোর বিরোধী ছিলেন; রাসূল (সা.)-এর দোয়া “আল্লাহুম্মা আযযিল ইসলামা বিআহাদিল উমারাইন” এর বরকতে তিনি ইসলাম গ্রহণ করেন। তাঁর ইসলাম গ্রহণ মক্কায় মুসলিমদের প্রকাশ্য দাওয়াতের পথ খুলে দেয়; নবী (সা.) তাঁকে “ফারুক” (সত্য-মিথ্যার পার্থক্যকারী) বলেছেন।',
      'Umar (RA) was initially a fierce opponent; through the Prophet’s supplication he accepted Islam, which allowed the Muslims of Makkah to worship openly. The Prophet (SAW) called him al-Faruq, the one who distinguishes truth from falsehood.',
    ),
    sec(
      'বিস্তার, ন্যায়বিচার ও কল্যাণ রাষ্ট্র',
      'Expansion, justice and the welfare state',
      'তাঁর যুগে পারস্য ও বাইজেন্টাইন সাম্রাজ্যের বিশাল অংশ ইসলামি রাষ্ট্রে যুক্ত হয়, কিন্তু তিনি বিজিতদের জান-মাল, উপাসনালয় ও সম্পদের নিরাপত্তা নিশ্চিত করেন। হিজরি সন প্রবর্তন, দেওয়ান ব্যবস্থা, রাতের টহল, খাদ্য মজুদ ও ভাতা ব্যবস্থা তাঁর যুগের সংস্কার।',
      'During his rule large parts of the Persian and Byzantine empires joined the Islamic state, yet he guaranteed the lives, property and places of worship of the conquered. The Hijri calendar, the diwan system, night patrols, food reserves and stipends were his reforms.',
    ),
    sec(
      'তাকওয়া, রাতের কান্না ও শাহাদাত',
      'Piety, night prayers and martyrdom',
      'তিনি নিজের পোশাকে তালি লাগাতেন, রাতের পর রাত কান্নায় কাঁপতেন এই ভয়ে যে আল্লাহ তাঁর আমল কবুল করবেন কি না। ৬৪৪ খ্রিস্টাব্দে ফজরের নামাজে আবু লুলুর ছুরিকাঘাতে শাহাদাতবরণ করেন; মৃত্যুর সময়ও তিনি ঋণগ্রস্তদের কথা ভেবেছিলেন।',
      'He patched his own clothes and wept at night fearing that his deeds might not be accepted. He was martyred by Abu Lu’lu’s dagger during the Fajr prayer in 644 CE, and even at the end he remembered those in debt.',
    ),
  ],
  uthman: [
    sec(
      'উদারতা ও “যুন-নুরাইন”',
      'Generosity and Dhun-Nurayn',
      'উসমান (রা.) নবী (সা.)-এর দুই কন্যার স্বামী হওয়ায় “যুন-নুরাইন” (দুই নূরের অধিকারী) নামে পরিচিত। তাবুক যুদ্ধে তিনি এক হাজার উট ও বিপুল সম্পদ দান করেন; রুমা কূপ কিনে মুসলিমদের জন্য ওয়াকফ করেন।',
      'Uthman (RA) married two daughters of the Prophet (SAW) and is known as Dhun-Nurayn, the possessor of two lights. He donated a thousand camels and vast wealth for the Tabuk expedition and purchased the Rumah well as a waqf for the Muslims.',
    ),
    sec(
      'কুরআনের প্রামাণিক কপি',
      'The authoritative Qur’anic copy',
      'ইসলামের বিস্তারে বিভিন্ন অঞ্চলে কিরাআতের পার্থক্য দেখা দিলে তিনি যাইদ ইবনে সাবিতের নেতৃত্বে একটি প্রামাণিক কপি প্রস্তুত করেন এবং প্রধান কেন্দ্রগুলোতে পাঠান। এই সিদ্ধান্ত কুরআনের একতাকে চিরস্থায়ী করেছে — তাঁর সবচেয়ে বড় খিদমত।',
      'When recitation differences emerged across regions, he commissioned an authoritative copy under Zayd ibn Thabit and sent it to the major centres. This decision preserved the unity of the Qur’an — his greatest service to the Ummah.',
    ),
    sec(
      'ধৈর্য, অবরোধ ও শাহাদাত',
      'Patience, siege and martyrdom',
      'অভ্যন্তরীণ ষড়যন্ত্র ও অবরোধের সময়ও তিনি রক্তপাত এড়াতে চেয়েছিলেন; বলেছিলেন, “আমি কখনোই মুসলিমদের রক্তে নিজের হাত রাঙাব না।” ৬৫৬ খ্রিস্টাব্দে কুরআন তিলাওয়াতরত অবস্থায় তিনি শাহাদাতবরণ করেন। তাঁর উদারতা ও সংযম ইসলামি ইতিহাসে প্রবাদতুল্য।',
      'Even during the siege he refused to shed Muslim blood, saying he would never stain his hands with it. He was martyred in 656 CE while reciting the Qur’an. His generosity and restraint became proverbial in Islamic history.',
    ),
  ],
  ali: [
    sec(
      'শৈশব, সাহস ও জ্ঞান',
      'Childhood, courage and knowledge',
      'আলী (রা.) নবী (সা.)-এর প্রতিপালনে বড় হন এবং প্রথম কিশোর হিসেবে ইসলাম গ্রহণ করেন। খায়বারের যুদ্ধে তিনি বীরত্ব দেখান; নবী (সা.) তাঁকে বলেন, “আমি জ্ঞানের শহর, আলী তার দরজা” (তিরমিজি ৩৭২৩)। তিনি ছিলেন সবচেয়ে বেশি ফতোয়া প্রদানকারী সাহাবিদের একজন।',
      'Ali (RA) was raised by the Prophet (SAW) and was the first youth to accept Islam. He displayed courage at Khaybar, and the Prophet (SAW) said of him, “I am the city of knowledge and Ali is its gate” (Tirmidhi 3723). He was among the Companions who issued the most fatwas.',
    ),
    sec(
      'খিলাফত, ফিতনা ও সংযম',
      'Caliphate, turmoil and restraint',
      'খলিফা হিসেবে তিনি রাষ্ট্রীয় সম্পদের বণ্টনে সমতা আনেন এবং যুদ্ধের সময়ও প্রতিপক্ষের প্রতি ইনসাফ বজায় রাখেন। অভ্যন্তরীণ ফিতনার সময় তিনি বারবার সন্ধি ও আলোচনার পথ খুঁজেছেন, যদিও পরিস্থিতি ক্রমশ জটিল হয়।',
      'As caliph he equalised the distribution of state wealth and maintained justice even towards opponents in battle. During the internal turmoil he repeatedly sought reconciliation and dialogue, even as events grew more complex.',
    ),
    sec(
      'ইলম, তাকওয়া ও শাহাদাত',
      'Knowledge, piety and martyrdom',
      'তাঁর বাণী ও উপদেশ সংকলিত হয়েছে নাহজুল বালাগা-জাতীয় গ্রন্থে; দুনিয়ার প্রতি অনাসক্তি ও মৃত্যুর স্মরণ তাঁর জীবনের বৈশিষ্ট্য। ৬৬১ খ্রিস্টাব্দে কুফার মসজিদে ফজরের নামাজের সময় আঘাতপ্রাপ্ত হয়ে শাহাদাতবরণ করেন।',
      'His sermons and letters were preserved in collections such as Nahj al-Balaghah; detachment from the world and remembrance of death marked his life. He was fatally struck during the Fajr prayer in the mosque of Kufah in 661 CE.',
    ),
  ],
  khadijah: [
    sec(
      'ব্যবসায়িক নেতৃত্ব ও চরিত্র',
      'Business leadership and character',
      'খাদিজা (রা.) মক্কার অন্যতম সফল ব্যবসায়ী ছিলেন; তিনি নিজের সম্পদ দিয়ে বাণিজ্য কাফেলা পাঠাতেন। তাঁর সততা ও বিচক্ষণতার কারণে অনেকেই তাঁকে “তাহিরা” (পবিত্র) বলত। মুহাম্মদ (সা.)-এর আমানতদারি দেখে তিনি তাঁকে কাফেলার দায়িত্ব দেন এবং পরবর্তীতে বিবাহের প্রস্তাব দেন।',
      'Khadijah (RA) was one of Makkah’s most successful businesswomen, sending her own trade caravans. Her integrity earned her the title al-Tahirah. Impressed by the Prophet’s trustworthiness she entrusted him with her caravan and later proposed marriage.',
    ),
    sec(
      'প্রথম ওহি ও সবচেয়ে বড় সমর্থন',
      'The first revelation and unshakable support',
      'হেরা গুহায় প্রথম ওহির পর ভীত ও কাঁপা অবস্থায় ফিরে আসা নবী (সা.)-কে তিনি বলেন, “আল্লাহর কসম, আল্লাহ আপনাকে কখনো লাঞ্ছিত করবেন না।” তিনিই প্রথম ইসলাম গ্রহণকারী; তাঁর সম্পদ ও সাহস প্রথম ১০ বছর দাওয়াতের মূল ভিত্তি ছিল।',
      'After the first revelation the trembling Prophet (SAW) returned from the cave of Hira and she assured him, “By Allah, Allah will never disgrace you.” She was the first to believe, and her wealth and courage sustained the first decade of da’wah.',
    ),
    sec(
      'মর্যাদা ও বিদায়',
      'Her rank and passing',
      'নবী (সা.) তাঁকে জান্নাতের ঘরের সুসংবাদ দেন এবং তাঁর মৃত্যুর পরও তাঁর কথা স্মরণ করতেন; আয়েশা (রা.) বলেছেন, নবী (সা.)-এর কাছে খাদিজার মর্যাদা ছিল অতুলনীয়। ৬১৯ খ্রিস্টাব্দে — “দুঃখের বছর”-এ — তিনি ইন্তেকাল করেন।',
      'The Prophet (SAW) gave her glad tidings of a house in Paradise and remembered her long after her death; Aishah (RA) said no one held a place with him like Khadijah. She passed away in 619 CE, the “Year of Sorrow”.',
    ),
  ],
  aishah: [
    sec(
      'জ্ঞান ও হাদিস বর্ণনা',
      'Scholarship and narration of hadith',
      'আয়েশা (রা.) নবী (সা.)-এর ঘরে বড় হয়ে ইসলামের গভীর জ্ঞান অর্জন করেন; তাঁর থেকে বর্ণিত হাদিসের সংখ্যা দুই হাজারের বেশি। ফিকহ, তাফসির, চিকিৎসা ও আরব কবিতায় তাঁর বিচক্ষণতা সাহাবিদেরও প্রশ্নের উত্তর দিত।',
      'Raised in the Prophet’s household, Aishah (RA) gained deep knowledge of Islam and narrated more than two thousand hadith. Her insight in fiqh, tafsir, medicine and Arabic poetry answered questions even of senior Companions.',
    ),
    sec(
      'ইফকের ঘটনা ও নির্দোষতা',
      'The incident of al-Ifk and her vindication',
      'এক সফরে পিছিয়ে পড়ার ঘটনাকে কেন্দ্র করে মুনাফিকরা তাঁর চরিত্রে অপবাদ দেয়; কুরআন সূরা আন-নূরের ১১-২০ আয়াতে তাঁর নির্দোষতা ঘোষণা করে। এই ঘটনা অপবাদের ভয়াবহতা এবং প্রমাণ ছাড়া অভিযোগের নিষেধাজ্ঞা শেখায়।',
      'On a journey the hypocrites slandered her character; the Qur’an vindicated her in Surah an-Nur 24:11-20. The episode teaches the gravity of slander and the prohibition of accusations without evidence.',
    ),
    sec(
      'শিক্ষাদান ও রাজনৈতিক সংযম',
      'Teaching and political restraint',
      'তাঁর ঘর পরিণত হয় জ্ঞানের মজলিসে; তাবেয়িনদের অনেকেই তাঁর কাছ থেকে শিক্ষা নেন। জামালের ঘটনায় তাঁর ভূমিকা নিয়ে ঐতিহাসিক বিতর্ক আছে — তবে ইতিহাসের ছাত্রদের উচিত সাহাবিদের ব্যাপারে উত্তম ধারণা রাখা ও বিতর্কিত বিশ্লেষণে সংযম অবলম্বন করা।',
      'Her home became a learning circle where many of the Tabi’un studied. The Battle of the Camel is historically debated; students of history should hold good opinion of the Companions and exercise restraint in disputed analysis.',
    ),
  ],
  bilal: [
    sec(
      'দাসত্ব থেকে মুক্তি ও প্রথম মুয়াজ্জিন',
      'From slavery to the first mu’adhdhin',
      'বিলাল (রা.) হাবশি বংশোদ্ভূত দাস ছিলেন; ইসলাম গ্রহণের পর উমাইয়া ইবনে খালাফ তাকে উত্তপ্ত বালির উপর নির্যাতন করে। “আহাদ, আহাদ” বলতে বলতে তিনি সহ্য করেন; আবু বকর (রা.) তাঁকে কিনে মুক্ত করেন। মক্কা বিজয়ের পর কাবায় আযান দেওয়ার সম্মান তিনি পান।',
      'Bilal (RA) was an Abyssinian slave who endured torture on burning sand after accepting Islam, repeating “Ahad, Ahad”. Abu Bakr (RA) bought and freed him. After the conquest of Makkah he was honoured to give the adhan on the Ka’bah.',
    ),
    sec(
      'রাসূলের ভালোবাসা ও আযানের সৌন্দর্য',
      'The Prophet’s love and the beauty of adhan',
      'তাঁর আযান শুনে নবী (সা.) মুচকি হাসতেন; হিজরতের পর মসজিদে নববীর প্রথম মুয়াজ্জিন ছিলেন তিনি। রাসূল (সা.) তাঁকে “জান্নাতে তার পদধ্বনি শুনেছি” বলে সুসংবাদ দেন — সহিহ বুখারি ১১৪৯।',
      'The Prophet (SAW) smiled hearing his adhan, and he was the first mu’adhdhin of Masjid an-Nabawi. The Prophet told him he had heard his footsteps in Paradise (Sahih al-Bukhari 1149).',
    ),
    sec(
      'বিনয় ও শেষ জীবন',
      'Humility and later life',
      'নবী (সা.)-এর ইন্তেকালের পর তিনি মদিনায় আযান দিতে পারতেন না, কেঁদে ফেলতেন; পরে শামে চলে যান এবং সেখানেই ইন্তেকাল করেন। তাঁর জীবন দাসত্বের শৃঙ্খল ভেঙে মানবমর্যাদার সবচেয়ে বড় দৃষ্টান্ত।',
      'After the Prophet’s passing he could not call the adhan in Madinah without weeping; he later moved to Sham where he passed away. His life is the greatest example of human dignity breaking the chains of slavery.',
    ),
  ],
  'salman-farisi': [
    sec(
      'সত্যের সন্ধানে দীর্ঘ পথ',
      'A long journey in search of truth',
      'পারস্যের ইস্পাহান থেকে শুরু করে সিরিয়া, ইরাক ও আরবের মরুভূমি — সত্য ধর্মের সন্ধানে তিনি একের পর এক ধর্মীয় শিক্ষকের সেবা করেন। শেষ পর্যন্ত ক্রীতদাস হিসেবে মদিনায় পৌঁছান এবং নবী (সা.)-কে চিহ্নিত করে ইসলাম গ্রহণ করেন।',
      'From Isfahan in Persia through Syria, Iraq and the Arabian desert, he served one teacher after another in search of the true religion, finally reaching Madinah as a slave and recognising the Prophet (SAW).',
    ),
    sec(
      'খন্দকের পরামর্শ ও “সালমান আল-ফারিসি”',
      'The trench strategy and “Salman the Persian”',
      'খন্দকের যুদ্ধে তিনি পারসিক কৌশল — শহরের চারপাশে পরিখা খনন — পরামর্শ দেন, যা মদিনাকে রক্ষা করে। নবী (সা.) তাঁকে “আমাদের পরিবারের সদস্য” বলেছেন এবং আনসার-মুহাজিরের বিরোধে তাঁকে দুই পক্ষের ভাই হিসেবে গ্রহণ করেন।',
      'At the Battle of the Trench he proposed the Persian tactic of digging a defensive ditch around Madinah, saving the city. The Prophet (SAW) called him a member of his family and settled a dispute by accepting him as brother to both Ansar and Muhajirun.',
    ),
    sec(
      'জ্ঞান ও ইবাদতের ঐতিহ্য',
      'A legacy of knowledge and worship',
      'তিনি পারস্যে ইসলামি প্রশাসনের ভিত্তি স্থাপনে ভূমিকা রাখেন এবং হাদিস বর্ণনা করেন। তাঁর জীবন দেখায় সত্যের সন্ধানে দীর্ঘ ভ্রমণ, কষ্ট ও ধৈর্য শেষ পর্যন্ত পুরস্কৃত হয়।',
      'He helped lay the foundations of Islamic administration in Persia and narrated hadith. His life shows that long travel, hardship and patience in seeking truth are ultimately rewarded.',
    ),
  ],
  'imam-bukhari': [
    sec(
      'সহিহ সংকলনের পদ্ধতি',
      'The method behind the Sahih',
      'ইমাম বুখারি (রহ.) ষোলো বছরে প্রায় ছয় লক্ষ হাদিস যাচাই করে ৭,৫৬৩টি হাদিস (পুনরাবৃত্তিসহ) নির্বাচন করেন। তিনি প্রতিটি হাদিস লেখার আগে গোসল করে দুই রাকাত নামাজ পড়ে আল্লাহর কাছে ইস্তিখারা করতেন — সনদের কঠোর মানদণ্ডের জন্য তাঁর সংকলন “সহিহ” নামে পরিচিত।',
      'Imam Bukhari examined some six hundred thousand narrations over sixteen years and selected 7,563 (with repetition). Before recording each hadith he would bathe, pray two rak’ah and seek Allah’s guidance — his rigorous criteria earned the collection the title “Sahih”.',
    ),
    sec(
      'সফর ও শিক্ষকদের বৈচিত্র্য',
      'Travel and diverse teachers',
      'নিশ্চিত সনদের জন্য তিনি মক্কা, মদিনা, কুফা, বাসরা, বাগদাদ, মিসর, শাম ও খুরাসানে সফর করেন এবং হাজারো শিক্ষকের কাছ থেকে হাদিস শ্রবণ করেন। এই পরিশ্রম হাদিস শাস্ত্রকে একটি পূর্ণাঙ্গ বিজ্ঞানে পরিণত করে।',
      'Seeking reliable chains he travelled to Makkah, Madinah, Kufah, Basrah, Baghdad, Egypt, Sham and Khurasan, learning from thousands of teachers. This effort turned hadith studies into a complete science.',
    ),
    sec(
      'বিনয় ও উত্তরাধিকার',
      'Humility and legacy',
      'বিখ্যাত হয়েও তিনি বলতেন, “আমার কোনো হাদিস যদি সনদের দিক থেকে দুর্বল হয়, তবে তা আমার গর্দানের উপর।” তাঁর সহিহ পরবর্তী হাজার বছরের মুসলিম জ্ঞানচর্চার ভিত্তি।',
      'Despite his fame he said that if any narration of his proved weak in chain, the responsibility was on his own neck. His Sahih became a foundation of Muslim scholarship for a thousand years.',
    ),
  ],
  'hasan-al-basri': [
    sec(
      'তাবেয়িনের শ্রেষ্ঠ বক্তা',
      'The foremost orator of the Tabi’un',
      'হাসান বসরি (রহ.) সাহাবি ওসমান, আলীসহ বহু সাহাবির সান্নিধ্য পান। তাঁর উপদেশে দুনিয়ার প্রতি অনাসক্তি, মৃত্যুর স্মরণ ও আখিরাতের জবাবদিহি প্রধান বিষয় ছিল; বাসরার মসজিদে তাঁর মজলিস হাজারো মানুষ শুনত।',
      'Hasan al-Basri met many Companions including Uthman and Ali. His sermons centred on detachment from the world, remembrance of death and accountability in the Hereafter; thousands listened to him in the mosque of Basrah.',
    ),
    sec(
      'আলেম ও শাসকের সম্পর্ক',
      'Scholars and rulers',
      'তিনি শাসকদের ভুলের সমালোচনা নির্ভয়ে করতেন, কিন্তু বিদ্রোহে অংশ নেননি — ইলম ও সংযমের ভারসাম্য তাঁর জীবনের বৈশিষ্ট্য। তাঁর বাণীগুলো পরবর্তী যুগের যুহদ ও আখলাক গ্রন্থের মূল উপাদান।',
      'He criticised rulers’ mistakes fearlessly yet did not join rebellion — balancing knowledge with restraint. His sayings became core material for later works on zuhd and ethics.',
    ),
  ],
  'umar-ibn-abdul-aziz': [
    sec(
      'সংস্কার ও জুলুম বন্ধ',
      'Reform and ending oppression',
      'উমর ইবনে আবদুল আজিজ (রহ.) সংক্ষিপ্ত শাসনকালেই উমাইয়া আমলের অনেক অন্যায় বন্ধ করেন, বাইতুল মালের সম্পদ ফিরিয়ে দেন এবং গভর্নরদের জবাবদিহি নিশ্চিত করেন। তাঁর সময়ে যাকাত দেওয়ার লোক পাওয়া যেত না — এমন কল্যাণ ছড়িয়ে পড়ে।',
      'In a brief rule Umar ibn Abd al-Aziz ended many injustices of the Umayyad period, restored misappropriated wealth and held governors accountable. Welfare spread so widely that recipients of zakat became scarce.',
    ),
    sec(
      'সাদাসিধা জীবন ও ইলম',
      'Simplicity and scholarship',
      'খলিফা হয়েও তিনি সাধারণ পোশাক পরতেন, ঘরে ছোট প্রদীপ জ্বালাতেন এবং ইলম চর্চায় সময় দিতেন। “পঞ্চম খলিফা” হিসেবে তাঁর সুনাম খুলাফায়ে রাশেদিনের আদর্শের স্মারক।',
      'Even as caliph he wore simple clothes, lit a small lamp at home and devoted time to scholarship. His reputation as the “fifth caliph” recalls the model of the Rashidun.',
    ),
  ],
};
