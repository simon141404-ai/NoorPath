import type { HistoryEraItem } from './islamicHistoryData';

/** Thematic eras that sit outside the dynastic timeline: region, scholarship and society. */
export const THEMATIC_HISTORY_ERAS: HistoryEraItem[] = [
  {
    id: 'bengal-era',
    order: 9,
    periodBn: '১২০৪–১৮৫৭ খ্রিস্টাব্দ',
    periodEn: '1204–1857 CE',
    titleBn: 'বাংলার মুসলিম ইতিহাস',
    titleEn: 'Muslim Bengal',
    summaryBn:
      'বখতিয়ার খলজির আগমন থেকে সুলতানি, মুঘল ও নবাবি আমল পর্যন্ত বাংলার ইসলামি শিক্ষা, সাহিত্য, স্থাপত্য ও কৃষি-অর্থনীতির বিকাশ।',
    summaryEn:
      'From Bakhtiyar Khalji’s arrival through the Sultanate, Mughal and Nawabi periods, Bengal developed its own Islamic scholarship, literature, architecture and agrarian economy.',
    keyEventsBn: [
      '১২০৪: বখতিয়ার খলজির নদিয়া বিজয়; বাংলায় মুসলিম শাসনের সূচনা।',
      '১৩৩৮–১৩৪২: শামসুদ্দিন ইলিয়াস শাহের অধীনে স্বাধীন বাংলা সুলতানাত প্রতিষ্ঠা।',
      '১৫৭৬: আকবরের সেনাপতি রাজা মানসিংহের অধীনে বাংলা মুঘল সাম্রাজ্যের অন্তর্ভুক্ত।',
      '১৬০৮–১৬১০: ইসলাম খান চিশতীর ঢাকায় রাজধানী স্থাপন; মুঘল বাংলার সমৃদ্ধি।',
      '১৭৫৭: পলাশীর যুদ্ধ; নবাবি স্বাধীনতার অবসান ও ব্রিটিশ আধিপত্যের সূচনা।',
    ],
    keyEventsEn: [
      '1204: Bakhtiyar Khalji takes Nadia, beginning Muslim rule in Bengal.',
      '1338–1342: The independent Bengal Sultanate under Shamsuddin Ilyas Shah.',
      '1576: Bengal is annexed to the Mughal Empire under Akbar’s commander Raja Man Singh.',
      '1608–1610: Islam Khan Chishti establishes Dhaka as the Mughal capital of Bengal.',
      '1757: The Battle of Plassey ends Nawabi independence and begins British dominance.',
    ],
    citations: ['রিয়াজুস সালাতিন — গোলাম হুসেন সলিম', 'বাংলাদেশের ইতিহাস — ড. মুহম্মদ এনামুল হক', 'The Rise of Islam and the Bengal Frontier — Richard Eaton'],
    routeLink: '/library',
    routeLabelBn: 'বাংলার ইতিহাসের গ্রন্থ দেখুন',
    routeLabelEn: 'Books on Bengal’s history',
    sectionsBn: [
      '১২০৪ সালে বখতিয়ার খলজির নদিয়া বিজয়ের পর বাংলায় মুসলিম শাসনের সূচনা হয়। তবে ইসলামের বিস্তার হয়েছিল মূলত সুফি, বণিক ও কৃষক সমাজের দীর্ঘ সংযোগে—সোনারগাঁ, পাণ্ডুয়া ও লখনৌতিতে গড়ে ওঠে মসজিদ, খানকা ও মাদরাসা।',
      'চতুর্দশ শতকে শামসুদ্দিন ইলিয়াস শাহ স্বাধীন বাংলা সুলতানাত প্রতিষ্ঠা করেন। এই যুগে বাংলা সাহিত্যে মুসলিম কাহিনির প্রবেশ ঘটে এবং অনুবাদ ও পদাবলি সাহিত্যের বিকাশ দেখা যায়।',
      'মুঘল আমলে ঢাকা (জাহাঙ্গীরনগর) রাজধানী হয় এবং মসলিন বস্ত্র, নদীবাণিজ্য ও কৃষি-প্রশাসনে বাংলা সমৃদ্ধ হয়। ষাট গম্বুজ মসজিদ, লালবাগ কেল্লা ও তারা মসজিদ এই যুগের স্থাপত্য নিদর্শন।',
      'আঠারো শতকে মুর্শিদকুলি খান ও তাঁর উত্তরসূরিদের আমলে বাংলার রাজস্ব ও বিচারব্যবস্থা পুনর্গঠিত হয়। ১৭৫৭ সালের পলাশীর যুদ্ধের পর বাংলার রাজনৈতিক স্বাধীনতা শেষ হয় এবং ঔপনিবেশিক অর্থনীতির যুগ শুরু হয়।',
      'শিক্ষা: বাংলার ইসলামি ঐতিহ্য স্থানীয় ভাষা ও সংস্কৃতির সঙ্গে মিশে গড়ে উঠেছিল; এই সমন্বয় বুঝলে উপমহাদেশের মুসলিম সমাজের স্বরূপ বোঝা সহজ হয়।',
    ],
    sectionsEn: [
      'After Bakhtiyar Khalji took Nadia in 1204, Muslim rule began in Bengal. Islam spread largely through long contact between Sufis, traders and rural society; mosques, khanqahs and madrasas arose in Sonargaon, Pandua and Lakhnauti.',
      'In the fourteenth century Shamsuddin Ilyas Shah founded an independent Bengal Sultanate. Muslim narrative themes entered Bengali literature and translation activity flourished.',
      'Under the Mughals, Dhaka (Jahangirnagar) became the capital; muslin textiles, river trade and agrarian administration made Bengal prosperous. The Sixty Dome Mosque, Lalbagh Fort and Tara Mosque belong to this era.',
      'In the eighteenth century Murshid Quli Khan and his successors reorganised revenue and justice. After the Battle of Plassey in 1757, Bengal’s political independence ended and the colonial economy began.',
      'Lesson: Bengal’s Islamic heritage grew in dialogue with local language and culture; understanding that synthesis explains much of South Asian Muslim society.',
    ],
  },
  {
    id: 'scholars-era',
    order: 10,
    periodBn: '৭ম–১৩শ শতক',
    periodEn: '7th–13th Century',
    titleBn: 'ইমাম, মুহাদ্দিস ও ফকিহদের যুগ',
    titleEn: 'The Age of Imams & Muhaddithin',
    summaryBn:
      'চার মাযহাবের ইমাম, ছয়টি সহিহ হাদিস গ্রন্থের সংকলক এবং তাসাউফের প্রাথমিক ইমামদের জীবন ও পদ্ধতি—যার ওপর আজও মুসলিম উম্মাহর ইবাদত-বিধান দাঁড়িয়ে আছে।',
    summaryEn:
      'The lives and methods of the four imams of fiqh, the compilers of the six canonical hadith books and the early Sufi masters on whom Muslim practice still rests.',
    keyEventsBn: [
      '৬৯৯–৭৬৭: ইমাম আবু হানিফা (রহ.) — কুফায় ফিকহের পদ্ধতি ও ইজতিহাদের ভিত্তি স্থাপন।',
      '৭১১–৭৯৫: ইমাম মালিক (রহ.) — মদিনার আমলভিত্তিক ফিকহ ও «আল-মুয়াত্তা» সংকলন।',
      '৭৬৭–৮২০: ইমাম শাফিঈ (রহ.) — «আর-রিসালা»-য় উসুলুল ফিকহের প্রথম পূর্ণ পদ্ধতি।',
      '৭৮০–৮৫৫: ইমাম আহমদ ইবনে হাম্বল (রহ.) — «মুসনাদ»-এ ২৭ হাজারের বেশি হাদিস সংকলন।',
      '৮১০–৮৭০: ইমাম বুখারি ও মুসলিম (রহ.) — সহিহাইন সংকলন ও হাদিস যাচাইয়ের বিজ্ঞান।',
    ],
    keyEventsEn: [
      '699–767: Imam Abu Hanifa lays the foundation of Kufan fiqh and juristic reasoning.',
      '711–795: Imam Malik compiles al-Muwatta, grounding law in Madinan practice.',
      '767–820: Imam al-Shafi’i writes al-Risala, the first systematic work of legal theory.',
      '780–855: Imam Ahmad ibn Hanbal compiles the Musnad with over 27,000 narrations.',
      '810–870: Imam al-Bukhari and Imam Muslim compile the Sahihayn and perfect hadith criticism.',
    ],
    citations: ['সিয়ারু আ’লামিন নুবালা — ইমাম আয-যাহাবি', 'তারিখু তাশরীইল ইসলামি — ড. মুহাম্মদ খাযরী বেক', 'উলুমুল হাদিস — ড. সুবহী আস-সালিহ'],
    routeLink: '/biographies',
    routeLabelBn: 'জীবনীতে ইমামদের বিবরণ',
    routeLabelEn: 'Read the biographies',
    disputeNoteBn:
      'চার মাযহাবের পার্থক্য মূলত ইজতিহাদগত ব্যাখ্যায়, মূল আকিদায় নয়; ইমামরা পরস্পরকে সম্মান করতেন এবং একে অন্যের হাদিস বর্ণনা করেছেন।',
    sectionsBn: [
      'হিজরি দ্বিতীয় শতকে ইসলামি জ্ঞানচর্চা দুটি ধারায় সংগঠিত হয়—একদিকে ফিকহ ও ইজতিহাদ, অন্যদিকে হাদিস ও তার যাচাই। ইমাম আবু হানিফা কুফায় যুক্তিনির্ভর ফিকহ গড়ে তোলেন, ইমাম মালিক মদিনার প্রামাণ্য আমলকে ভিত্তি করেন।',
      'ইমাম শাফিঈ প্রথমবার উসুলুল ফিকহকে পদ্ধতিগত রূপ দেন এবং ইমাম আহমদ ইবনে হাম্বল হাদিসের বিশাল সংকলন «মুসনাদ» রচনা করেন। এই চার পথ পরবর্তী শতাব্দীতে মুসলিম বিশ্বের প্রধান ফিকহি ধারায় পরিণত হয়।',
      'তৃতীয় শতকে হাদিস সংকলনের স্বর্ণযুগ শুরু হয়। ইমাম বুখারি প্রায় ছয় লক্ষ বর্ণনা যাচাই করে ৭,৫৬৩টি হাদিস «সহিহ»-এ স্থান দেন; ইমাম মুসলিম একই কঠোর পদ্ধতিতে সংকলন করেন। বর্ণনাকারীর জীবনী যাচাই (রিজাল-বিজ্ঞান) ইসলামি সভ্যতার অনন্য পদ্ধতিগত অবদান।',
      'একই যুগে হাসান বসরি ও জুনায়েদ বাগদাদির মাধ্যমে তাসাউফের প্রাথমিক ধারা গড়ে ওঠে, যেখানে ইখলাস, যুহদ ও আত্মশুদ্ধিকে শরীয়তের ভেতরেই রাখার ওপর জোর দেওয়া হয়।',
      'শিক্ষা: ইলমের মূল্য তখনই, যখন তা বিনয়, ইনসাফ ও আমলের সঙ্গে যুক্ত হয়; ইমামদের জীবনী দেখায় তাঁরা মতভেদ করেও পরস্পরকে গালি দেননি।',
    ],
    sectionsEn: [
      'In the second Hijri century Islamic learning organised into two streams: jurisprudence with reasoning, and hadith with verification. Imam Abu Hanifa built Kufan fiqh, while Imam Malik grounded law in Madinan practice.',
      'Imam al-Shafi’i gave legal theory its first systematic form, and Imam Ahmad ibn Hanbal compiled the vast Musnad. These four paths became the main schools of the Muslim world.',
      'The third century was the golden age of hadith compilation. Imam al-Bukhari examined some six hundred thousand reports and included 7,563 in his Sahih; Imam Muslim applied the same rigour. The science of rijal — verifying narrators — is a unique methodological contribution of Islamic civilisation.',
      'In the same era al-Hasan al-Basri and Junayd of Baghdad shaped early tasawwuf, emphasising sincerity, detachment and purification within the Sharia.',
      'Lesson: knowledge matters when joined to humility, fairness and practice; the imams differed without abusing one another.',
    ],
  },
  {
    id: 'women-era',
    order: 11,
    periodBn: '৭ম–২০শ শতক',
    periodEn: '7th–20th Century',
    titleBn: 'মুসলিম নারীদের অবদান',
    titleEn: 'Contributions of Muslim Women',
    summaryBn:
      'হাদিস বর্ণনা, ফিকহ শিক্ষা, চিকিৎসা, শিক্ষাপ্রতিষ্ঠান প্রতিষ্ঠা ও রাষ্ট্র পরিচালনায় মুসলিম নারীদের ঐতিহাসিক ভূমিকা।',
    summaryEn:
      'The historical role of Muslim women in narrating hadith, teaching law, medicine, founding institutions and governing states.',
    keyEventsBn: [
      'আয়েশা (রা.) — ২,০০০-এর বেশি হাদিস বর্ণনা; ফিকহ ও তাফসিরে সাহাবিদের প্রশ্নের উত্তরদাতা।',
      'খাদিজা (রা.) — প্রথম মুসলিম ও নবী ﷺ-এর ব্যবসায়িক সহযোগী; ইসলামের সূচনায় আর্থিক সহায়তা।',
      '৮৫৯ খ্রিস্টাব্দ: ফাতিমা আল-ফিহরি কর্তৃক ফেজে আল-কারাউইন বিশ্ববিদ্যালয় প্রতিষ্ঠা।',
      'রাবেয়া বসরি — তাসাউফে ইখলাস ও আল্লাহপ্রেমের শিক্ষা।',
      '১২৩৬–১২৪০: সুলতানা রাজিয়া দিল্লির সুলতান হিসেবে শাসন।',
    ],
    keyEventsEn: [
      'Aisha (RA) narrated over 2,000 hadith and taught law and tafsir to Companions.',
      'Khadija (RA) was the first Muslim and a business partner who supported the Prophet ﷺ.',
      '859 CE: Fatima al-Fihri founded al-Qarawiyyin University in Fez.',
      'Rabi’a al-Basri taught sincerity and love of God in early tasawwuf.',
      '1236–1240: Sultan Razia governed Delhi.',
    ],
    citations: ['সিয়ারু আ’লামিন নুবালা', 'আল-ইসাবা ফি তাময়িজিস সাহাবা — ইবনে হাজার', 'Al-Muhaddithat — Mohammad Akram Nadwi'],
    routeLink: '/biographies',
    routeLabelBn: 'নারী সাহাবিয়াদের জীবনী',
    routeLabelEn: 'Biographies of the female Companions',
    sectionsBn: [
      'ইসলামের সূচনাতেই নারীরা জ্ঞানচর্চার কেন্দ্রে ছিলেন। খাদিজা (রা.) নিজের সম্পদ দিয়ে নবী ﷺ-কে সহায়তা করেন; আয়েশা (রা.) পরবর্তীকালে হাদিস, ফিকহ ও তাফসিরের অন্যতম প্রধান উৎস হয়ে ওঠেন।',
      'হাদিসের সনদ-শৃঙ্খলে অসংখ্য নারীর নাম রয়েছে। ফাতিমা বিনতে মুনদির ও কারিমা মারওয়াযিয়ার মতো মুহাদ্দিসাদের কাছ থেকে বড় মুহাদ্দিসরা হাদিস শুনেছেন—এটি ইসলামি শিক্ষার সহশিক্ষার প্রাচীন প্রমাণ।',
      'শিক্ষা প্রতিষ্ঠান প্রতিষ্ঠায়ও নারীরা অগ্রণী ছিলেন। ফাতিমা আল-ফিহরি ৮৫৯ খ্রিস্টাব্দে ফেজে আল-কারাউইন মসজিদ ও বিশ্ববিদ্যালয় প্রতিষ্ঠা করেন, যা আজও চালু আছে।',
      'রাষ্ট্র পরিচালনায় সুলতানা রাজিয়া দিল্লিতে এবং বিভিন্ন অঞ্চলে নারী শাসক ও প্রশাসকেরা দায়িত্ব পালন করেছেন। চিকিৎসা, দানশীলতা ও হাদিস শিক্ষাদানে নারীর অংশগ্রহণ প্রায় প্রতিটি শতাব্দীতে পাওয়া যায়।',
      'শিক্ষা: নারীর অবদান ইসলামি সভ্যতার মূলধারার অংশ, প্রান্তিক নয়; ইতিহাসের এই দিকটি জানা থাকলে ভুল ধারণা দূর হয়।',
    ],
    sectionsEn: [
      'Women stood at the centre of learning from the beginning. Khadija (RA) supported the Prophet ﷺ with her wealth, and Aisha (RA) became a major source of hadith, law and tafsir.',
      'Countless women appear in hadith chains. Great muhaddithin heard narrations from teachers such as Fatima bint al-Mundhir and Karima al-Marwaziyya — early evidence of shared learning.',
      'Women also founded institutions: Fatima al-Fihri established the Qarawiyyin mosque and university in Fez in 859 CE, still operating today.',
      'In governance, Sultan Razia ruled Delhi, and women served as administrators, physicians and teachers across regions and centuries.',
      'Lesson: women’s contribution is part of the mainstream of Islamic civilisation, not its margin; knowing this corrects many misconceptions.',
    ],
  },
];
