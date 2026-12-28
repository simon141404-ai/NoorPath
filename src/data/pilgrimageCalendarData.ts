export interface PilgrimageStep {
  titleBn: string;
  titleEn: string;
  detailBn: string;
  detailEn: string;
  arabic?: string;
  transliterationBn?: string;
}

export const UMRAH_STEPS: PilgrimageStep[] = [
  {
    titleBn: '১. ইহরাম ও তালবিয়াহ',
    titleEn: '1. Ihram & Talbiyah',
    detailBn: 'মিকাত অতিক্রমের পূর্বে গোসল, ইহরামের কাপড় পরিধান ও উমরাহর নিয়ত করে তালবিয়াহ পাঠ করুন।',
    detailEn: 'Perform ghusl before the Miqat, wear Ihram garments, make intention for Umrah, and recite the Talbiyah.',
    arabic: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ',
    transliterationBn: 'লাব্বাইক আল্লাহুম্মা লাব্বাইক, লাব্বাইকা লা শারীকা লাকা লাব্বাইক',
  },
  {
    titleBn: '২. তাওয়াফ (৭ চক্কর)',
    titleEn: '2. Tawaf (7 Circuits)',
    detailBn: 'হাজরে আসওয়াদ বরাবর থেকে শুরু করে কাবাকে বাম দিকে রেখে ৭ বার প্রদক্ষিণ করুন এবং এরপর মাকামে ইবরাহীমের কাছে সম্ভব হলে ২ রাকাত নামাজ পড়ুন।',
    detailEn: 'Circle the Kaaba seven times counter-clockwise beginning at the Black Stone, then pray 2 rakats behind Maqam Ibrahim if space permits.',
  },
  {
    titleBn: '৩. সাফা ও মারওয়ায় সাঈ (৭ বার)',
    titleEn: '3. Sa’i Between Safa & Marwah',
    detailBn: 'সাফা পাহাড় থেকে শুরু করে মারওয়া পর্যন্ত ৭ বার হাঁটুন।',
    detailEn: 'Walk seven laps between the hills of Safa and Marwah starting at Safa.',
  },
  {
    titleBn: '৪. হলক বা কসর (চুল মুণ্ডানো বা ছাঁটা)',
    titleEn: '4. Halq or Taqsir',
    detailBn: 'পুরুষরা মাথা মুণ্ডাবেন বা ছোট করবেন; নারীরা আঙুলের এক কড়া পরিমাণ চুল ছাঁটবেন। এর মাধ্যমে উমরাহর ইহরাম থেকে হালাল হওয়া যায়।',
    detailEn: 'Men shave or trim hair; women trim a fingertip length. This concludes the state of Ihram for Umrah.',
  },
];

export const HAJJ_STEPS: PilgrimageStep[] = [
  {
    titleBn: '৮ জিলহজ: মিনায় অবস্থান (ইয়াওমুত তারউইয়াহ)',
    titleEn: '8th Dhul Hijjah: Stay in Mina',
    detailBn: 'হজের নিয়ত করে ইহরাম বাঁধুন এবং মিনায় অবস্থান করে যোহর, আসর, মাগরিব, এশা ও পরের দিনের ফজর আদায় করুন।',
    detailEn: 'Enter Ihram for Hajj and remain in Mina praying Dhuhr, Asr, Maghrib, Isha, and Fajr.',
  },
  {
    titleBn: '৯ জিলহজ: আরাফায় অবস্থান (হজের প্রধান রুকন)',
    titleEn: '9th Dhul Hijjah: Day of Arafah',
    detailBn: 'দুপুরের পর থেকে সূর্যাস্ত পর্যন্ত আরাফার ময়দানে দোয়া, জিকির ও ইস্তেগফারে মশগুল থাকুন। সূর্যাস্তের পর মুযদালিফায় রওনা দিন।',
    detailEn: 'Stand at Arafah in sincere supplication and remembrance until sunset, then proceed to Muzdalifah.',
  },
  {
    titleBn: '১০ জিলহজ: কঙ্কর নিক্ষেপ, কুরবানি, হলক ও তাওয়াফে যিয়ারাহ',
    titleEn: '10th Dhul Hijjah: Rami, Sacrifice, Haircut & Tawaf al-Ifadah',
    detailBn: 'বড় জামারায় ৭টি কঙ্কর নিক্ষেপ, প্রযোজ্য ক্ষেত্রে কুরবানি, চুল মুণ্ডন/ছাঁটা এবং মক্কায় তাওয়াফে যিয়ারাহ ও সাঈ আদায় করুন।',
    detailEn: 'Cast 7 pebbles at Jamrat al-Aqabah, offer sacrifice as applicable, shave/trim hair, and perform Tawaf al-Ifadah and Sa’i.',
  },
  {
    titleBn: '১১–১৩ জিলহজ: আইয়ামে তাশরীক ও বিদায়ী তাওয়াফ',
    titleEn: '11th–13th Dhul Hijjah: Days of Tashriq & Farewell Tawaf',
    detailBn: 'মিনায় রাত যাপন, প্রতিদিন তিনটি জামারায় কঙ্কর নিক্ষেপ এবং মক্কা ত্যাগের পূর্বে বিদায়ী তাওয়াফ সম্পন্ন করুন।',
    detailEn: 'Stay in Mina, stone the three Jamarat each day, and perform the Farewell Tawaf before departing Makkah.',
  },
];

export const PILGRIMAGE_CHECKLIST = [
  { id: 'doc-passport', labelBn: 'পাসপোর্ট, ভিসা ও হজ/উমরাহ অনুমোদন কপি', labelEn: 'Passport, visa & approved pilgrimage permits' },
  { id: 'doc-health', labelBn: 'চিকিৎসা সনদ ও নিয়মিত প্রয়োজনীয় ওষুধ', labelEn: 'Medical certificates & prescribed medicines' },
  { id: 'ihram-wear', labelBn: 'ইহরামের ২ সেট সেলাইবিহীন কাপড় (পুরুষ) / শালীন আরামদায়ক পোশাক (নারী)', labelEn: 'Two sets of Ihram sheets (men) / modest breathable attire (women)' },
  { id: 'footwear', labelBn: 'হালকা আরামদায়ক স্যান্ডেল ও জুতা রাখার ব্যাগ', labelEn: 'Comfortable walking sandals & shoe pouch' },
  { id: 'prayer-gear', labelBn: 'পকেট জায়নামাজ, তাসবিহ ও দোয়ার বই', labelEn: 'Pocket prayer mat, tasbih & dua guide' },
  { id: 'hygiene', labelBn: 'সুগন্ধিমুক্ত সাবান ও ব্যক্তিগত পরিচ্ছন্নতা সামগ্রী', labelEn: 'Unscented soap & Ihram-safe hygiene items' },
];

export const ISLAMIC_EVENTS = [
  {
    month: 1,
    day: 1,
    titleBn: 'ইসলামী নববর্ষ (১ মুহাররম)',
    titleEn: 'Islamic New Year (1 Muharram)',
    noteBn: 'চাঁদ দেখার ওপর নির্ভরশীল',
    noteEn: 'Subject to local moon sighting',
  },
  {
    month: 1,
    day: 10,
    titleBn: 'আশুরা (১০ মুহাররম)',
    titleEn: 'Day of Ashura (10 Muharram)',
    noteBn: 'নফল রোজার বিশেষ দিন',
    noteEn: 'Recommended day of voluntary fasting',
  },
  {
    month: 9,
    day: 1,
    titleBn: 'পবিত্র রমজান শুরু',
    titleEn: 'Beginning of Ramadan',
    noteBn: 'চাঁদ দেখার ওপর নির্ভরশীল (আনুমানিক হিসাব)',
    noteEn: 'Calculated estimate; confirm via moon sighting',
  },
  {
    month: 9,
    day: 27,
    titleBn: 'সম্ভাব্য শবে কদর (শেষ দশকের বিজোড় রাত)',
    titleEn: 'Night of Power (Odd nights of last ten)',
    noteBn: '২১, ২৩, ২৫, ২৭, ২৯ রমজানে অনুসন্ধানযোগ্য',
    noteEn: 'Seek in the odd nights (21, 23, 25, 27, 29)',
  },
  {
    month: 10,
    day: 1,
    titleBn: 'ঈদুল ফিতর (১ শাওয়াল)',
    titleEn: 'Eid-ul-Fitr (1 Shawwal)',
    noteBn: 'চাঁদ দেখার ওপর নির্ভরশীল',
    noteEn: 'Subject to local moon sighting',
  },
  {
    month: 12,
    day: 10,
    titleBn: 'ঈদুল আজহা (১০ জিলহজ)',
    titleEn: 'Eid-ul-Adha (10 Dhul Hijjah)',
    noteBn: 'চাঁদ দেখার ওপর নির্ভরশীল',
    noteEn: 'Subject to local moon sighting',
  },
];
