import type { HistoryEraItem } from './islamicHistoryData';

/**
 * Long-form narrative for each era. Keyed by era id so the timeline data file
 * stays readable while the history page can render real depth.
 */
export const HISTORY_ERA_SECTIONS: Record<string, { bn: string[]; en: string[] }> = {
  'prophetic-eras': {
    bn: [
      'আদম (আ.) থেকে নূহ (আ.) পর্যন্ত মানবজাতি এক আল্লাহর ইবাদতের উপর ছিল। নূহ (আ.)-এর জাতি প্রথম মূর্তিপূজায় লিপ্ত হয়; ৯৫০ বছরের দাওয়াতের পর আল্লাহর নির্দেশে নৌকা নির্মাণ এবং মহাপ্লবনের মাধ্যমে ঈমানদাররা রক্ষা পান।',
      'ইবরাহিম (আ.) তাওহিদের পতাকা উঁচু করে মূর্তিপূজা ও তারকাপূজার বিরুদ্ধে দাঁড়ান। আগুন থেকে নিষ্কৃতি, ইসমাইল (আ.)-কে কুরবানির পরীক্ষা এবং মক্কায় কাবার পুনর্নির্মাণ — এ তিনটি ঘটনা উম্মতের ঈমানি ভিত্তি গড়ে দেয়।',
      'মূসা (আ.) ফেরাউনের জুলুমের বিরুদ্ধে আল্লাহর পক্ষ থেকে নিদর্শন নিয়ে আসেন, বনি ইসরাইলকে মুক্ত করেন এবং তাওরাত লাভ করেন। দাউদ ও সুলাইমান (আ.)-এর যুগে ন্যায়বিচার ও বায়তুল মুকাদ্দাসের ভিত্তি স্থাপিত হয়।',
      'ঈসা (আ.)-কে আল্লাহ বিশেষ মুজিজা দিয়ে পাঠান; তাঁর অনুসারীদের মধ্যে তাওহিদের শিক্ষা বিকৃত হতে থাকে। এই শূন্যতা পূরণ করতেই মুহাম্মদ (সা.)-কে সর্বশেষ নবী হিসেবে পাঠানো হয়।',
      'শিক্ষা: প্রাচীন নবীদের প্রতিটি ঘটনা একই বার্তা পুনরাবৃত্তি করে — এক আল্লাহর ইবাদত, ন্যায়বিচার ও আখিরাতের জবাবদিহি। ইতিহাস তাই নিছক গল্প নয়, তাওহিদের ধারাবাহিক প্রমাণ।',
    ],
    en: [
      'From Adam (AS) to Nuh (AS), humanity remained on the worship of one God. Nuh’s people introduced the first idolatry; after 950 years of calling, Allah commanded the Ark, and the believers were saved through the Flood.',
      'Ibrahim (AS) raised the banner of Tawhid against idol and star worship. Deliverance from the fire, the trial of sacrificing Ismail (AS), and rebuilding the Ka’bah in Makkah laid the foundation of the Ummah’s faith.',
      'Musa (AS) confronted Pharaoh with divine signs, freed the Children of Israel, and received the Torah. Under Dawud and Sulayman (AS) justice flourished and the foundations of Bayt al-Maqdis were laid.',
      'Isa (AS) was sent with special miracles; over time the pure monotheism he taught was distorted. Muhammad (SAW) was then sent as the final Prophet to restore the original message.',
      'Lesson: every prophetic story repeats the same call — worship of one God, justice, and accountability in the Hereafter. History is therefore evidence for Tawhid, not mere storytelling.',
    ],
  },
  'seerah-era': {
    bn: [
      '৫৭০ খ্রিস্টাব্দে মক্কার বনু হাশিম বংশে রাসুলুল্লাহ (সা.)-এর জন্ম। ৪০ বছর বয়সে হেরা গুহায় প্রথম ওহি নাজিল হয়; এরপর ১৩ বছর মক্কায় গোপন ও প্রকাশ্য দাওয়াত চলে।',
      'মক্কার কুরাইশদের নির্যাতন চরমে পৌঁছালে ৬২২ খ্রিস্টাব্দে মদিনায় হিজরত হয়। হিজরতকে কেন্দ্র করে ইসলামি বর্ষপঞ্জি শুরু হয়; মদিনায় মসজিদে নববী নির্মাণ ও ভ্রাতৃত্বের চুক্তি হয়।',
      'মদিনায় মিসাক-ই-মদিনা নামে একটি লিখিত সনদ প্রণীত হয়, যেখানে মুসলিম, ইহুদি ও অন্যান্য গোত্রের অধিকার ও কর্তব্য নির্ধারিত হয় — এটি পৃথিবীর প্রথম লিখিত সংবিধানগুলোর অন্যতম হিসেবে বিবেচিত।',
      'বদর, উহুদ, খন্দক, খায়বার, মক্কা বিজয় ও হুনাইন — প্রতিটি যুদ্ধের পেছনে ছিল চুক্তিভঙ্গ, নির্যাতন বা আত্মরক্ষার বাস্তব প্রেক্ষাপট। মক্কা বিজয়ে সাধারণ ক্ষমা ঘোষণা ইসলামের চরিত্রের সবচেয়ে বড় প্রমাণ।',
      '৬৩২ খ্রিস্টাব্দে বিদায় হজের ভাষণে তিনি মানবাধিকার, নারীর অধিকার, সুদ বন্ধ, রক্তের সমতা ও আমানতের গুরুত্ব ঘোষণা করেন। একই বছরে মদিনায় তাঁর ইন্তেকালের মাধ্যমে নবুয়তের যুগ সমাপ্ত হয়।',
    ],
    en: [
      'Born in 570 CE into Banu Hashim in Makkah, the Prophet (SAW) received the first revelation at the age of forty in the cave of Hira, followed by thirteen years of public and private da’wah in Makkah.',
      'As persecution peaked, the Hijrah to Madinah took place in 622 CE, marking the start of the Islamic calendar. The Prophet built Masjid an-Nabawi and established brotherhood between the Muhajirun and Ansar.',
      'The Constitution of Madinah was a written charter defining the rights and duties of Muslims, Jews and other tribes — among the earliest written constitutions in human history.',
      'Badr, Uhud, Khandaq, Khaybar, the conquest of Makkah and Hunayn each had concrete causes: treaty violations, persecution or self-defence. The general amnesty at the conquest of Makkah is the clearest proof of Islam’s character.',
      'In 632 CE, the Farewell Sermon declared human rights, the rights of women, the prohibition of interest, racial equality and the sanctity of trusts. His passing in Madinah that year closed the age of prophethood.',
    ],
  },
  'khulafa-rashidun': {
    bn: [
      'আবু বকর (রা.)-এর খিলাফতকালে (৬৩২–৬৩৪) রিদ্দা যুদ্ধ, কুরআন সংকলনের সূচনা এবং বিশাল অঞ্চলে ইসলামের সীমান্ত বিস্তার ঘটে। তিনি দুই বছরে কুরআনকে এক গ্রন্থে সংকলনের কাজ শুরু করেন।',
      'উমর (রা.)-এর যুগে (৬৩৪–৬৪৪) পারস্য ও রোম সাম্রাজ্যের বিশাল অংশ ইসলামি রাষ্ট্রের অন্তর্ভুক্ত হয়। প্রশাসনিক কাঠামো, হিজরি সন প্রবর্তন, বিচারব্যবস্থা, রাতের টহল ও কল্যাণ রাষ্ট্রের ভিত্তি স্থাপিত হয়।',
      'উসমান (রা.)-এর সময়ে (৬৪৪–৬৫৬) কুরআনের প্রামাণিক কপি প্রস্তুত করে বিভিন্ন অঞ্চলে পাঠানো হয়; ইসলামি নৌবহর গঠিত হয় এবং প্রশাসনিক সম্প্রসারণ ঘটে।',
      'আলী (রা.)-এর খিলাফতকালে (৬৫৬–৬৬১) অভ্যন্তরীণ ফিতনা সত্ত্বেও জ্ঞানচর্চা ও বিচারব্যবস্থা সচল থাকে। খুলাফায়ে রাশেদিনের যুগকে সুন্নি ঐতিহ্যে ন্যায়ভিত্তিক আদর্শ শাসনের মডেল হিসেবে গণ্য করা হয়।',
      'শিক্ষা: এই যুগ প্রমাণ করে শাসনব্যবস্থা যখন শরিয়াহ, শূরা (পরামর্শ) ও আমানতের উপর প্রতিষ্ঠিত হয়, তখন সমাজে ন্যায় ও কল্যাণ প্রতিষ্ঠিত হয়।',
    ],
    en: [
      'Under Abu Bakr (RA), 632–634 CE, the Riddah conflicts were resolved, the compilation of the Qur’an began, and the frontiers of Islam expanded rapidly.',
      'During Umar’s caliphate, 634–644 CE, large parts of the Persian and Byzantine empires came under Islamic rule. Administrative structures, the Hijri calendar, judiciary, night patrols and a welfare state took shape.',
      'Under Uthman (RA), 644–656 CE, authoritative copies of the Qur’an were prepared and dispatched to major regions; an Islamic navy was formed and administration expanded.',
      'Ali’s caliphate, 656–661 CE, preserved scholarship and justice despite internal strife. Sunni tradition regards the Rashidun era as the model of just governance.',
      'Lesson: when governance rests on Shariah, consultation and trust, justice and public welfare follow.',
    ],
  },
  'umayyad-era': {
    bn: [
      'মুয়াবিয়া (রা.)-এর হাতে ৬৬১ খ্রিস্টাব্দে উমাইয়া খিলাফত প্রতিষ্ঠিত হয়, রাজধানী হয় দামেস্ক। প্রশাসনিক ধারাবাহিকতা, ডাকব্যবস্থা ও রাষ্ট্রীয় মুদ্রার প্রাতিষ্ঠানিক রূপ এ যুগে সম্পন্ন হয়।',
      'আবদুল মালিক ইবনে মারওয়ানের সময় আরবি ভাষাকে রাষ্ট্রীয় ভাষা করা হয় এবং ইসলামি মুদ্রা (দিনার-দিরহাম) প্রবর্তিত হয়। রাষ্ট্রীয় দপ্তরগুলোতে আরবি ব্যবহার বাধ্যতামূলক হয়।',
      'উমর ইবনে আবদুল আজিজের সংক্ষিপ্ত শাসনকাল (৭১৭–৭২০) ন্যায়বিচার ও জুলুম বন্ধের জন্য ইতিহাসে “পঞ্চম খলিফা” হিসেবে স্মরণীয়।',
      'পশ্চিমে আন্দালুস থেকে পূর্বে সিন্ধু পর্যন্ত বিস্তৃত হয় মুসলিম ভূখণ্ড; ৭১১ খ্রিস্টাব্দে মুহাম্মদ বিন কাসিমের সিন্ধু অভিযান এবং তারিক বিন জিয়াদের স্পেন বিজয় এ যুগের ঘটনা।',
      'সতর্কতা: উমাইয়া যুগে রাজনৈতিক বিতর্ক ও কিছু বিতর্কিত ঘটনা রয়েছে; ইতিহাস অধ্যয়নে দলীয় আবেগ পরিহার করে প্রামাণ্য সূত্র ও সনদ যাচাই করা জরুরি।',
    ],
    en: [
      'The Umayyad caliphate was established in 661 CE with Damascus as its capital. Administrative continuity, postal systems and state coinage were institutionalised.',
      'Abd al-Malik ibn Marwan made Arabic the state language and introduced Islamic dinars and dirhams; Arabic became mandatory in government offices.',
      'The brief rule of Umar ibn Abd al-Aziz (717–720) is remembered as the “fifth caliph” for justice and the removal of oppression.',
      'Muslim lands stretched from Andalusia in the west to Sindh in the east; Muhammad bin Qasim’s Sindh campaign (711 CE) and Tariq bin Ziyad’s Spain campaign belong to this era.',
      'Caution: the Umayyad era contains political controversy; study it with evidence, avoiding partisan emotion.',
    ],
  },
  'abbasid-era': {
    bn: [
      '৭৫০ খ্রিস্টাব্দে আব্বাসীয় খিলাফত প্রতিষ্ঠিত হয়, রাজধানী হয় বাগদাদ। ৮০০-এর দশকে বাইতুল হিকমা প্রতিষ্ঠার মাধ্যমে গ্রিক, পারসিক ও ভারতীয় জ্ঞান আরবিতে অনূদিত হয়।',
      'খলিফা হারুনুর রশিদ ও মামুনের যুগে জ্ঞানচর্চা শীর্ষে পৌঁছায়; আল-খাওয়ারিজমি, আল-কিন্দি, আল-ফারাবি, ইবনে সিনা ও আল-বিরুনির মতো পণ্ডিতেরা গণিত, চিকিৎসা, জ্যোতির্বিদ্যা ও দর্শনে যুগান্তকারী অবদান রাখেন।',
      'কাগজের প্রযুক্তি সমরকন্দ থেকে বাগদাদে ছড়িয়ে পড়ে, ফলে গ্রন্থ উৎপাদন সহজ হয়; বাগদাদ, কর্ডোবা, কায়রো ও দামেস্কে বিশাল গ্রন্থাগার গড়ে ওঠে।',
      'হাদিস ও ফিকহের চার মাযহাবের সংকলন, বুখারি-মুসলিমের সহিহ গ্রন্থসমূহ, তাফসির ও ইতিহাস রচনার মূল ভিত্তি এই যুগেই স্থাপিত হয়।',
      '১৩শ শতকে মঙ্গোল আক্রমণে বাগদাদ ধ্বংস হয় (১২৫৮), তবে মুসলিম জ্ঞানঐতিহ্য কায়রো, দিল্লি, সমরকন্দ ও আন্দালুসে বেঁচে থাকে এবং পরবর্তী সভ্যতাকে প্রভাবিত করে।',
    ],
    en: [
      'The Abbasid caliphate arose in 750 CE with Baghdad as its capital. The House of Wisdom (Bayt al-Hikmah) translated Greek, Persian and Indian knowledge into Arabic.',
      'Under Harun al-Rashid and al-Ma’mun scholarship peaked: al-Khwarizmi, al-Kindi, al-Farabi, Ibn Sina and al-Biruni made landmark contributions in mathematics, medicine, astronomy and philosophy.',
      'Paper technology spread from Samarkand to Baghdad, easing book production; vast libraries emerged in Baghdad, Cordoba, Cairo and Damascus.',
      'The four schools of fiqh, the Sahih collections of Bukhari and Muslim, and the great works of tafsir and history were compiled in this era.',
      'The Mongol sack of Baghdad in 1258 destroyed the city, yet the scholarly tradition survived in Cairo, Delhi, Samarkand and Andalusia, shaping later civilisations.',
    ],
  },
};

/** Three additional eras that continue the story to the modern age. */
export const EXTRA_HISTORY_ERAS: HistoryEraItem[] = [
  {
    id: 'andalus-era',
    order: 6,
    periodBn: '৭১১–১৪৯২ খ্রিস্টাব্দ',
    periodEn: '711–1492 CE',
    titleBn: 'আন্দালুস ও মাগরিবের সভ্যতা',
    titleEn: 'Andalusia & the Maghrib',
    summaryBn:
      'প্রায় আটশো বছর ধরে স্পেন ও পর্তুগালে মুসলিম শাসন, যেখানে কর্ডোবা, সেভিল ও গ্রানাডায় জ্ঞান, স্থাপত্য ও ধর্মীয় সহাবস্থানের অনন্য নিদর্শন গড়ে ওঠে।',
    summaryEn:
      'Nearly eight centuries of Muslim rule in Iberia, where Cordoba, Seville and Granada produced remarkable scholarship, architecture and coexistence.',
    keyEventsBn: [
      '৭১১: তারিক বিন জিয়াদ জিব্রাল্টার পার হয়ে স্পেনে প্রবেশ করেন।',
      '৭৫৬: আবদুর রহমান প্রথম কর্ডোবায় উমাইয়া আমিরাত প্রতিষ্ঠা করেন।',
      '১০ম শতক: কর্ডোবার মসজিদ ও মদিনাতুজ জাহরা নির্মাণ; ইউরোপের বৃহত্তম গ্রন্থাগার।',
      '১০৮৫: তুর্কি-বারবার আন্দালুস যুগ; আলমোরাভিদ ও আলমোহাদ শাসন।',
      '১৪৯২: গ্রানাডার পতন; মুসলিম শাসনের সমাপ্তি ও আলহামব্রার বিদায়।',
    ],
    keyEventsEn: [
      '711: Tariq bin Ziyad crosses Gibraltar into Iberia.',
      '756: Abd al-Rahman I establishes the Umayyad emirate in Cordoba.',
      '10th century: The Great Mosque of Cordoba and Madinat al-Zahra; Europe’s largest library.',
      '1085: The Almoravid and Almohad periods reshape Andalusia.',
      '1492: The fall of Granada ends Muslim rule in Iberia.',
    ],
    citations: ['তারিখুল আন্দালুস', 'আল-হুলাল আল-মাওশিয়্যা', 'Al-Andalus: The Art of Islamic Spain'],
    routeLink: '/library',
    routeLabelBn: 'লাইব্রেরিতে সংশ্লিষ্ট গ্রন্থ দেখুন',
    routeLabelEn: 'Related library material',
    disputeNoteBn:
      'আন্দালুসের শিক্ষা ও সহাবস্থানের প্রশংসা করতে গিয়ে মুসলিম-অমুসলিম সম্পর্কের জটিল দিকগুলো এড়িয়ে যাওয়া ঠিক নয়; প্রামাণ্য ইতিহাসে দুটোই স্বীকার করা হয়।',
    sectionsBn: [
      '৭১১ খ্রিস্টাব্দে তারিক বিন জিয়াদের নেতৃত্বে মুসলিম বাহিনী জিব্রাল্টার পার হয়ে স্পেনে প্রবেশ করে এবং দ্রুত উপদ্বীপের বড় অংশে শাসন প্রতিষ্ঠা করে। উমাইয়া আমিরাতের রাজধানী কর্ডোবা পরিণত হয় ইউরোপের জ্ঞানচর্চার কেন্দ্রে।',
      'দশম শতকে কর্ডোবার জামে মসজিদ, মদিনাতুজ জাহরা প্রাসাদ ও বিশাল গ্রন্থাগার নির্মিত হয়। ইবনে রুশদ (অ্যাভারোস), ইবনে হাযাম, আল-জাহরাউই (চিকিৎসা) প্রমুখ পণ্ডিতের রচনা ল্যাটিন অনুবাদে ইউরোপের বিশ্ববিদ্যালয়গুলোতে পড়ানো হয়।',
      'আন্দালুসে মুসলিম, ইহুদি ও খ্রিস্টানের দীর্ঘ সহাবস্থান ছিল; তবে রাজনৈতিক উত্থান-পতন, গোত্রীয় কোন্দল ও কঠোরতা সময়ভেদে ভিন্ন চিত্রও তৈরি করে। ইতিহাসকে একপাক্ষিক গল্পে পরিণত না করাই প্রামাণ্য পদ্ধতি।',
      '১৪৯২ সালে গ্রানাডার পতনের পর আলহামব্রার সৌন্দর্য রয়ে যায়, কিন্তু মুসলিম জনগোষ্ঠীর ওপর কঠোর ধর্মীয় চাপ শুরু হয়। এ সময় বহু মুসলিম উত্তর আফ্রিকা ও উসমানীয় ভূখণ্ডে হিজরত করেন।',
      'শিক্ষা: জ্ঞান ও সহাবস্থান তখনই টেকে, যখন ন্যায়বিচার ও চুক্তির প্রতি সম্মান থাকে; শক্তির অহংকার ও অভ্যন্তরীণ বিভেদ সভ্যতাকে দুর্বল করে দেয়।',
    ],
    sectionsEn: [
      'In 711 CE, Muslim forces under Tariq bin Ziyad crossed Gibraltar and quickly established rule across much of the Iberian Peninsula. Cordoba became a centre of European learning.',
      'The tenth century saw the Great Mosque of Cordoba, Madinat al-Zahra and vast libraries. Works by Ibn Rushd, Ibn Hazm and al-Zahrawi were studied across Europe in Latin translation.',
      'Muslims, Jews and Christians coexisted for long periods, though political turbulence and periodic strictness produced a mixed record. Honest history avoids one-sided narratives.',
      'After the fall of Granada in 1492, the beauty of the Alhambra remained but religious pressure on Muslims intensified; many migrated to North Africa and Ottoman lands.',
      'Lesson: knowledge and coexistence endure where justice and treaties are honoured; arrogance of power and internal division weaken civilisation.',
    ],
  },
  {
    id: 'ottoman-era',
    order: 7,
    periodBn: '১২৯৯–১৯২৪ খ্রিস্টাব্দ',
    periodEn: '1299–1924 CE',
    titleBn: 'উসমানীয় খিলাফত ও শেষ খিলাফত',
    titleEn: 'The Ottoman Caliphate',
    summaryBn:
      'তিন মহাদেশে বিস্তৃত উসমানীয় রাষ্ট্র, কনস্টান্টিনোপলের বিজয়, বিচার ও প্রশাসনের প্রাতিষ্ঠানিক রূপ এবং খিলাফতের সমাপ্তির ইতিহাস।',
    summaryEn:
      'A transcontinental state spanning three continents, the conquest of Constantinople, institutional justice and administration, and the end of the caliphate.',
    keyEventsBn: [
      '১২৯৯: উসমান গাজী কর্তৃক উসমানীয় রাষ্ট্রের সূচনা।',
      '১৪৫৩: সুলতান মুহাম্মদ ফাতিহের কনস্টান্টিনোপল বিজয়।',
      '১৫১৭: সেলিম প্রথমের হাতে হিজাজ ও খিলাফতের দায়িত্ব।',
      '১৫২০–১৫৬৬: সুলাইমান القانونির যুগ — আইন ও প্রশাসনের শীর্ষস্থান।',
      '১৯২৪: মুস্তফা কামালের হাতে খিলাফত বিলুপ্তি।',
    ],
    keyEventsEn: [
      '1299: Osman Ghazi founds the Ottoman state.',
      '1453: Sultan Mehmed Fatih conquers Constantinople.',
      '1517: Selim I assumes the Hijaz and the caliphate.',
      '1520–1566: The era of Suleiman the Lawgiver.',
      '1924: Mustafa Kemal abolishes the caliphate.',
    ],
    citations: ['উসমানীয় দিওয়ান-ই হুমায়ুন নথি', 'History of the Ottoman Empire', 'আল-বিদায়া ওয়ান-নিহায়া'],
    routeLink: '/library',
    routeLabelBn: 'লাইব্রেরিতে আরও পড়ুন',
    routeLabelEn: 'Read more in the library',
    disputeNoteBn:
      'উসমানীয় যুগে প্রশাসনিক শ্রেষ্ঠত্বের পাশাপাশি কেন্দ্রীয় দুর্বলতা, দুর্নীতি ও শেষ পর্যায়ের সংকটও ছিল; প্রশংসা ও সমালোচনা দুটোই প্রমাণসহ উপস্থাপন করা উচিত।',
    sectionsBn: [
      '১৩শ শতকের শেষে আনাতোলিয়ায় ছোট একটি গাজী রাষ্ট্র হিসেবে শুরু হয়ে উসমানীয় রাষ্ট্র তিন মহাদেশে বিস্তৃত হয়। ১৪৫৩ সালে সুলতান মুহাম্মদ ফাতিহ কনস্টান্টিনোপল জয় করেন এবং শহরটি ইস্তাম্বুল নামে নতুন রাজধানী হয়।',
      'উসমানীয় প্রশাসনে কাজি, মুফতি ও দিওয়ান ব্যবস্থার মাধ্যমে বিচার ও শাসন আলাদা রাখার চেষ্টা ছিল; অ-মুসলিম নাগরিকদের জন্য মিল্লেত ব্যবস্থায় নিজস্ব ধর্মীয় ও পারিবারিক আইন চালু ছিল।',
      'সুলাইমান القانونির যুগে (১৫২০–১৫৬৬) আইন সংকলন, স্থাপত্য (মিমার সিনান), শিক্ষা ও সামাজিক কল্যাণ প্রতিষ্ঠান বিস্তার লাভ করে। একই সময়ে রাজপ্রাসাদের প্রভাব ও কেন্দ্রীয় নিয়ন্ত্রণ প্রশ্নবিদ্ধ হতে থাকে।',
      '১৮শ-১৯শ শতকে সামরিক ও প্রযুক্তিগত পশ্চাৎপদতা, জাতীয়তাবাদী আন্দোলন ও ঔপনিবেশিক চাপে সাম্রাজ্য দুর্বল হয়। তানজিমাত সংস্কার, প্রথম সংবিধান ও পার্লামেন্ট গঠনের চেষ্টা হলেও সংকট কাটে না।',
      'প্রথম বিশ্বযুদ্ধের পর ১৯২৪ সালে খিলাফত বিলুপ্ত হয়। শিক্ষা: প্রাতিষ্ঠানিক ন্যায় ও জ্ঞানচর্চা যেখানে দুর্বল হয়, সেখানে বাহ্যিক শক্তির চাপ সভ্যতাকে ভেঙে দিতে পারে।',
    ],
    sectionsEn: [
      'Starting as a small ghazi state in Anatolia in the late thirteenth century, the Ottoman state grew across three continents. In 1453 Sultan Mehmed Fatih conquered Constantinople, renamed Istanbul, and made it the capital.',
      'Ottoman administration separated adjudication and governance through qadi, mufti and diwan institutions; the millet system allowed non-Muslim communities to run their own religious and family law.',
      'Under Suleiman the Lawgiver (1520–1566) legal codes, architecture (Mimar Sinan), education and welfare institutions flourished, even as palace influence and central control faced challenges.',
      'In the eighteenth and nineteenth centuries, military and technological lag, nationalism and colonial pressure weakened the empire. Tanzimat reforms, a first constitution and parliament were attempted, but crisis persisted.',
      'After the First World War the caliphate was abolished in 1924. Lesson: where institutional justice and scholarship weaken, external pressure can dismantle a civilisation.',
    ],
  },
  {
    id: 'modern-era',
    order: 8,
    periodBn: '১৮৫৭–বর্তমান',
    periodEn: '1857–Present',
    titleBn: 'উপমহাদেশ, ঔপনিবেশিক যুগ ও আধুনিক মুসলিম বিশ্ব',
    titleEn: 'South Asia, Colonialism & the Modern Muslim World',
    summaryBn:
      'উপমহাদেশে ইসলামি শিক্ষা ও সংস্কার আন্দোলন, স্বাধীনতা সংগ্রাম, শিক্ষাপ্রতিষ্ঠান এবং আধুনিক মুসলিম বিশ্বের চ্যালেঞ্জ ও অবদান।',
    summaryEn:
      'Islamic education and reform movements in South Asia, independence struggles, institutions, and the challenges and contributions of the modern Muslim world.',
    keyEventsBn: [
      '১৮৫৭: সিপাহি বিপ্লব ও ব্রিটিশ শাসনের সুসংহত রূপ।',
      '১৮৬৬: দেওবন্দ মাদরাসা প্রতিষ্ঠা; আলিগড় আন্দোলন ও আধুনিক শিক্ষার সমন্বয়।',
      '১৯৪৭: ভারত বিভাগ ও পাকিস্তান-ভারত স্বাধীনতা; উপমহাদেশে বৃহৎ মুসলিম রাষ্ট্রের জন্ম।',
      '১৯৭১: বাংলাদেশের স্বাধীনতা; নতুন রাষ্ট্রে ইসলামি শিক্ষা ও প্রতিষ্ঠানের বিকাশ।',
      'বর্তমান: সংখ্যালঘু ও সংখ্যাগরিষ্ঠ মুসলিম সমাজে শিক্ষা, প্রযুক্তি ও নৈতিক পুনর্জাগরণের চ্যালেঞ্জ।',
    ],
    keyEventsEn: [
      '1857: The uprising and consolidation of British rule.',
      '1866: Darul Uloom Deoband founded; Aligarh movement blends modern education.',
      '1947: Partition and independence create a large Muslim state in South Asia.',
      '1971: Bangladesh gains independence; Islamic institutions develop.',
      'Today: challenges of education, technology and moral renewal across Muslim societies.',
    ],
    citations: ['History of Islamic South Asia', 'The Oxford History of Islam', 'বাংলাদেশে ইসলামি শিক্ষার ইতিহাস'],
    routeLink: '/biographies',
    routeLabelBn: 'সংস্কারক ও আলিমদের জীবনী',
    routeLabelEn: 'Biographies of reformers and scholars',
    disputeNoteBn:
      'আধুনিক রাজনৈতিক ঘটনাবলি নিয়ে মতভেদ রয়েছে; এখানে কেবল প্রামাণ্য ও ব্যাপকভাবে স্বীকৃত ঐতিহাসিক ধারা তুলে ধরা হয়েছে।',
    sectionsBn: [
      '১৮৫৭ সালের পর উপমহাদেশে মুসলিম সমাজ রাজনৈতিক ও শিক্ষাগতভাবে পিছিয়ে পড়ে। এর জবাবে দুটি প্রধান ধারা গড়ে ওঠে: দেওবন্দের ধর্মীয় শিক্ষা পুনর্গঠন এবং স্যার সৈয়দ আহমদের আধুনিক শিক্ষার সমন্বয়।',
      'শতাব্দীব্যাপী সংগ্রামের পর ১৯৪৭ সালে উপমহাদেশ বিভক্ত হয়ে পাকিস্তান ও ভারত স্বাধীন হয়; ১৯৭১ সালে বাংলাদেশ স্বাধীন রাষ্ট্র হিসেবে আত্মপ্রকাশ করে।',
      'বিংশ শতকে মুসলিম বিশ্বে বিশ্ববিদ্যালয়, মসজিদভিত্তিক শিক্ষা, দাওয়াহ প্রতিষ্ঠান ও মানবিক সংস্থাগুলো বিস্তার লাভ করে; একই সঙ্গে ঔপনিবেশিক কাঠামো, দারিদ্র্য ও রাজনৈতিক অস্থিরতা চ্যালেঞ্জ হিসেবে থাকে।',
      'আজকের মূল প্রশ্ন জ্ঞান ও নৈতিকতার সমন্বয়: প্রযুক্তি ও বিজ্ঞানে দক্ষতা অর্জন এবং একই সঙ্গে তাওহিদ, আমানত ও ইনসাফের মূল্যবোধ রক্ষা।',
      'শিক্ষা: ইতিহাস থেকে শিক্ষা নেওয়া মানে অতীতকে মহিমান্বিত করা নয়; বরং সফলতা ও ব্যর্থতার কারণ বিশ্লেষণ করে বর্তমানের সিদ্ধান্ত উন্নত করা।',
    ],
    sectionsEn: [
      'After 1857, Muslims in South Asia fell behind politically and educationally. Two main responses emerged: Deoband’s reconstruction of religious learning and Sir Syed Ahmad’s blend of modern education.',
      'After a century of struggle, the subcontinent was partitioned in 1947 into Pakistan and India; in 1971 Bangladesh emerged as an independent state.',
      'In the twentieth century, universities, mosque-based education, da’wah institutions and humanitarian organisations expanded across the Muslim world, while colonial-era structures, poverty and political instability remained challenges.',
      'The central question today is the union of knowledge and ethics: mastering technology and science while preserving Tawhid, trust and justice.',
      'Lesson: learning from history is not glorifying the past, but analysing the causes of success and failure to improve present decisions.',
    ],
  },
];
