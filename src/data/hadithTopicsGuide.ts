/**
 * Subject guide for the major hadith chapters (আবওয়াব). Each entry explains what the
 * subject covers and where to read it, so a reader can navigate the collections by topic
 * instead of by book number.
 */
export interface HadithTopicGuide {
  id: string;
  titleBn: string;
  titleEn: string;
  introBn: string;
  introEn: string;
  pointsBn: string[];
  pointsEn: string[];
  whereBn: string;
  whereEn: string;
}

export const HADITH_TOPIC_GUIDE: HadithTopicGuide[] = [
  {
    id: 'wahy',
    titleBn: 'ওহি, ঈমান ও তাওহিদ',
    titleEn: 'Revelation, Faith & Tawhid',
    introBn:
      'হাদিস সংকলনের প্রথম অধ্যায়গুলো ওহি নাজিলের সূচনা, ঈমানের স্তর, তাকদির ও তাওহিদ নিয়ে। এখানে শেখানো হয়—ঈমান শুধু মুখের স্বীকারোক্তি নয়, অন্তরের বিশ্বাস ও কাজের প্রতিফলন।',
    introEn:
      'The opening chapters cover the beginning of revelation, the levels of faith, divine decree and tawhid. Faith is shown to be more than verbal confession: it is belief in the heart expressed through action.',
    pointsBn: [
      'ওহির সূচনা ও প্রথম আয়াতের ঘটনা (বুখারি ১)',
      'ঈমানের ষাটোর্ধ্ব শাখা ও নিয়তের গুরুত্ব (বুখারি ৮, ৫২)',
      'তাকদিরে বিশ্বাস ও আল্লাহর ইচ্ছার প্রতি সন্তুষ্টি',
      'শিরক থেকে বেঁচে থাকা ও তাওহিদের পূর্ণতা',
    ],
    pointsEn: [
      'The start of revelation and the first verses (Bukhari 1)',
      'The sixty-odd branches of faith and the role of intention (Bukhari 8, 52)',
      'Belief in divine decree and contentment with Allah’s will',
      'Avoiding shirk and completing tawhid',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবু বাদ’ইল ওয়াহি ও কিতাবুল ঈমান; সহিহ মুসলিম — কিতাবুল ঈমান',
    whereEn: 'Sahih al-Bukhari — Book of Revelation & Book of Faith; Sahih Muslim — Book of Faith',
  },
  {
    id: 'taharah',
    titleBn: 'পবিত্রতা ও অজু-গোসল',
    titleEn: 'Purity, Wudu & Ghusl',
    introBn:
      'নামাজের আগে শরীর, পোশাক ও স্থানের পবিত্রতা শর্ত। এই অধ্যায়ে অজু, গোসল, তায়াম্মুম, মিসওয়াক, হায়েজ ও নাপাকি সম্পর্কিত বিধান ও নবী ﷺ-এর অভ্যাস বর্ণিত।',
    introEn:
      'Purity of body, clothes and place is a precondition of prayer. These chapters cover wudu, ghusl, tayammum, miswak, menstruation and ritual impurity, along with the Prophet’s ﷺ practice.',
    pointsBn: [
      'অজুর ফরজ ও সুন্নাহ, অঙ্গগুলো ধোয়ার ক্রম',
      'গোসল ফরজ হওয়ার কারণ ও পদ্ধতি',
      'পানি না পেলে তায়াম্মুমের বিধান',
      'মিসওয়াক ও পরিচ্ছন্নতার সুন্নাহ',
    ],
    pointsEn: [
      'Obligatory and sunnah acts of wudu, and the order of washing',
      'Causes and method of obligatory ghusl',
      'Tayammum when water is unavailable',
      'Miswak and the sunnah of cleanliness',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল উযূ ও কিতাবুল গুস্‌ল; সহিহ মুসলিম — কিতাবুত তাহারাহ',
    whereEn: 'Sahih al-Bukhari — Book of Wudu & Book of Ghusl; Sahih Muslim — Book of Purification',
  },
  {
    id: 'salah',
    titleBn: 'নামাজ ও সময়সূচি',
    titleEn: 'Prayer & Its Times',
    introBn:
      'ইসলামের দ্বিতীয় স্তম্ভ নামাজ। এখানে পাঁচ ওয়াক্তের সময়, আজান, জামাত, কিবলা, সিজদা সাহু, কাজা ও নফল নামাজের বিধান আলোচিত।',
    introEn:
      'Prayer is the second pillar of Islam. These chapters cover the five daily times, adhan, congregation, qibla, prostration of forgetfulness, making up missed prayers and voluntary prayers.',
    pointsBn: [
      'পাঁচ ওয়াক্তের ওয়াক্ত নির্ধারণ ও আজানের ফজিলত',
      'জামাতে নামাজের ২৭ গুণ সওয়াব (বুখারি ৬৪৫)',
      'ইমামতি, কাতার ও মসজিদের আদব',
      'ভয়, রোগ ও সফরে নামাজের সহজ বিধান',
    ],
    pointsEn: [
      'Fixing the five prayer times and the virtue of the adhan',
      'Congregational prayer carries twenty-seven times the reward (Bukhari 645)',
      'Leadership in prayer, rows and mosque etiquette',
      'Concessions in fear, illness and travel',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুস সালাত, কিতাবুল আযান; সহিহ মুসলিম — কিতাবুস সালাত',
    whereEn: 'Sahih al-Bukhari — Book of Prayer & Book of Adhan; Sahih Muslim — Book of Prayer',
  },
  {
    id: 'janazah',
    titleBn: 'জানাজা ও মৃত্যু',
    titleEn: 'Funerals & Death',
    introBn:
      'মৃত্যু সবার জন্য অনিবার্য। এই অধ্যায়ে রোগীর দেখাশোনা, মৃতের কাফন-দাফন, জানাজার নামাজ, কবর জিয়ারত ও শোক প্রকাশের সীমা শেখানো হয়েছে।',
    introEn:
      'Death is inevitable for all. These chapters cover visiting the sick, shrouding and burial, the funeral prayer, visiting graves and the limits of mourning.',
    pointsBn: [
      'মৃতকে গোসল দেওয়া ও কাফন পরানোর পদ্ধতি',
      'জানাজার নামাজের চার তাকবির ও দুআ',
      'কবরে লাশ রাখার নিয়ম ও কবর জিয়ারতের দুআ',
      'মৃতের জন্য সদকা ও দোয়ার উপকার',
    ],
    pointsEn: [
      'Washing and shrouding the deceased',
      'The four takbirs of the funeral prayer and its dua',
      'Placement in the grave and the dua for visiting graves',
      'How charity and dua benefit the deceased',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল জানাইয; সহিহ মুসলিম — কিতাবুল জানাইয',
    whereEn: 'Sahih al-Bukhari & Sahih Muslim — Book of Funerals',
  },
  {
    id: 'zakat',
    titleBn: 'যাকাত, সদকা ও দান',
    titleEn: 'Zakat, Sadaqah & Charity',
    introBn:
      'যাকাত সম্পদের পবিত্রতা ও সমাজের ভারসাম্যের ব্যবস্থা। এই অধ্যায়ে নিসাব, যাকাতযোগ্য সম্পদ, সদকায়ে ফিতর এবং স্বেচ্ছা দানের ফজিলত বর্ণিত।',
    introEn:
      'Zakat purifies wealth and balances society. These chapters cover the nisab, zakatable assets, sadaqat al-fitr and the virtue of voluntary charity.',
    pointsBn: [
      'স্বর্ণ-রুপা ও ব্যবসায়ী সম্পদের নিসাব',
      'সদকায়ে ফিতরের পরিমাণ ও সময়',
      'গোপনে দান ও দানের প্রতিদান',
      'যাকাতের ৮টি খাত ও বিতরণের নিয়ম',
    ],
    pointsEn: [
      'Nisab for gold, silver and trade goods',
      'Amount and timing of sadaqat al-fitr',
      'Giving in secret and the reward of charity',
      'The eight categories of zakat recipients',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুয যাকাত; সহিহ মুসলিম — কিতাবুয যাকাত',
    whereEn: 'Sahih al-Bukhari & Sahih Muslim — Book of Zakat',
  },
  {
    id: 'sawm',
    titleBn: 'রোজা ও রমজান',
    titleEn: 'Fasting & Ramadan',
    introBn:
      'রমজানের রোজা ফরজ; সাথে আছে নফল রোজা, ইতিকাফ, লাইলাতুল কদর ও ইফতার-সেহরির সুন্নাহ। এই অধ্যায়ে রোজা ভঙ্গ ও কাজার বিধানও রয়েছে।',
    introEn:
      'Ramadan fasting is obligatory; voluntary fasts, i’tikaf, Laylat al-Qadr and the sunnahs of iftar and suhur are also covered, along with what breaks a fast and how to make it up.',
    pointsBn: [
      'রোজার নিয়ত, সেহরি ও ইফতারের সময়',
      'রোজা ভঙ্গের কারণ ও কাজা-কাফফারা',
      'লাইলাতুল কদরের অনুসন্ধান ও দোয়া',
      'ইতিকাফ ও শেষ দশকের আমল',
    ],
    pointsEn: [
      'Intention, suhur and the time of iftar',
      'What invalidates a fast and the rules of make-up and expiation',
      'Seeking Laylat al-Qadr and its dua',
      'I’tikaf and the acts of the last ten days',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুস সাওম; সহিহ মুসলিম — কিতাবুস সিয়াম',
    whereEn: 'Sahih al-Bukhari — Book of Fasting; Sahih Muslim — Book of Fasting',
  },
  {
    id: 'hajj',
    titleBn: 'হজ ও উমরাহ',
    titleEn: 'Hajj & Umrah',
    introBn:
      'হজ জীবনে একবার ফরজ। এই অধ্যায়ে ইহরাম, তাওয়াফ, সাঈ, আরাফা, মিনা-মুজদালিফা, কুরবানি ও হজের বিধানাবলি বিস্তারিত বর্ণিত।',
    introEn:
      'Hajj is obligatory once in a lifetime. These chapters detail ihram, tawaf, sa’i, Arafah, Mina and Muzdalifah, sacrifice and the rulings of the pilgrimage.',
    pointsBn: [
      'ইহরামের নিষিদ্ধ কাজ ও পোশাকের বিধান',
      'তাওয়াফ ও সাঈয়ের ধাপ',
      'আরাফার দিনের গুরুত্ব ও দুআ',
      'হজের ত্রুটি ও দম-কাফফারা',
    ],
    pointsEn: [
      'Restrictions of ihram and its clothing',
      'Steps of tawaf and sa’i',
      'The importance and dua of the day of Arafah',
      'Errors in hajj and the required expiations',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল হজ; সহিহ মুসলিম — কিতাবুল হজ',
    whereEn: 'Sahih al-Bukhari & Sahih Muslim — Book of Hajj',
  },
  {
    id: 'buyu',
    titleBn: 'ব্যবসা, ঋণ ও লেনদেন',
    titleEn: 'Trade, Debt & Transactions',
    introBn:
      'হালাল রুজির জন্য ব্যবসা বৈধ, কিন্তু সুদ, প্রতারণা ও অজ্ঞাত শর্ত নিষিদ্ধ। এই অধ্যায়ে ক্রয়-বিক্রয়, ইজারা, অংশীদারত্ব ও ঋণের বিধান রয়েছে।',
    introEn:
      'Trade is lawful for halal earning, but interest, deception and unknown conditions are forbidden. These chapters cover sale, lease, partnership and debt.',
    pointsBn: [
      'সুদ (রিবা) নিষিদ্ধ হওয়ার দলিল',
      'মাপে ও ওজনে কম দেওয়ার পরিণতি',
      'ঋণ পরিশোধের তাগিদ ও দেনাদারের অধিকার',
      'বৈধ শর্ত ও নিষিদ্ধ শর্তের পার্থক্য',
    ],
    pointsEn: [
      'Evidence for the prohibition of riba',
      'The consequence of cheating in measure and weight',
      'Repaying debts and the rights of creditors',
      'Distinguishing lawful from unlawful conditions',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল বুয়ূ; সহিহ মুসলিম — কিতাবুল মুসাকাত',
    whereEn: 'Sahih al-Bukhari — Book of Sales; Sahih Muslim — Book of Musaqah',
  },
  {
    id: 'nikah',
    titleBn: 'বিবাহ ও পারিবারিক জীবন',
    titleEn: 'Marriage & Family',
    introBn:
      'বিবাহ অর্ধেক দ্বীন পূর্ণ করার মাধ্যম। এখানে পাত্র-পাত্রী নির্বাচন, মোহর, ওয়ালি, বিবাহবিচ্ছেদ, ইদ্দত ও সন্তানের অধিকার আলোচিত।',
    introEn:
      'Marriage completes half of one’s religion. These chapters cover choosing a spouse, mahr, guardianship, divorce, the waiting period and the rights of children.',
    pointsBn: [
      'দ্বীনদার পাত্র-পাত্রী নির্বাচনের নির্দেশনা',
      'মোহর, ওয়ালি ও বিবাহের শর্ত',
      'স্ত্রীর হক ও পারিবারিক সদাচরণ',
      'তালাক, খুলা ও ইদ্দতের বিধান',
    ],
    pointsEn: [
      'Guidance on choosing a spouse for their religion',
      'Mahr, guardianship and the conditions of marriage',
      'Rights of the wife and kind treatment within the home',
      'Rulings on divorce, khul’ and the waiting period',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুন নিকাহ; সহিহ মুসলিম — কিতাবুন নিকাহ',
    whereEn: 'Sahih al-Bukhari & Sahih Muslim — Book of Marriage',
  },
  {
    id: 'adab',
    titleBn: 'আখলাক, আদব ও সামাজিক সম্পর্ক',
    titleEn: 'Character, Manners & Society',
    introBn:
      'নবী ﷺ বলেছেন, তিনি প্রেরিত হয়েছেন উত্তম চরিত্র পূর্ণ করতে। এই অধ্যায়ে সত্যবাদিতা, লজ্জা, সালাম, প্রতিবেশীর হক ও আত্মীয়তার সম্পর্ক নিয়ে হাদিস রয়েছে।',
    introEn:
      'The Prophet ﷺ said he was sent to perfect good character. These chapters gather narrations on truthfulness, modesty, greeting, the rights of neighbours and kinship.',
    pointsBn: [
      'সালামের বিধান ও হাসিমুখে সাক্ষাতের সওয়াব',
      'প্রতিবেশী ও মেহমানের অধিকার',
      'গীবত, হিংসা ও কটু ভাষা থেকে বিরত থাকা',
      'পিতা-মাতার সেবা ও আত্মীয়তার সম্পর্ক রক্ষা',
    ],
    pointsEn: [
      'The rules of salam and the reward of a cheerful meeting',
      'Rights of neighbours and guests',
      'Refraining from backbiting, envy and harsh speech',
      'Serving parents and maintaining family ties',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল আদব; সহিহ মুসলিম — কিতাবুল বিরর ওয়াস সিলাহ',
    whereEn: 'Sahih al-Bukhari — Book of Manners; Sahih Muslim — Book of Virtue and Kinship',
  },
  {
    id: 'atima',
    titleBn: 'খাদ্য, পানীয় ও পোশাক',
    titleEn: 'Food, Drink & Clothing',
    introBn:
      'হালাল-হারামের সীমা জানা প্রতিটি মুসলিমের দায়িত্ব। এখানে খাবারের শুরু-শেষের দুআ, হালাল প্রাণী, নেশাজাতীয় দ্রব্য ও পোশাকের শিষ্টাচার আলোচিত।',
    introEn:
      'Knowing the limits of halal and haram is every Muslim’s duty. These chapters cover the duas of eating, lawful animals, intoxicants and the etiquette of clothing.',
    pointsBn: [
      'বিসমিল্লাহ ও আলহামদুলিল্লাহর সুন্নাহ',
      'নেশাজাতীয় দ্রব্য ও মাদক নিষিদ্ধের দলিল',
      'হালাল ও হারাম প্রাণীর পার্থক্য',
      'পোশাক, রেশম ও অলংকারের বিধান',
    ],
    pointsEn: [
      'The sunnah of bismillah and alhamdulillah',
      'Evidence for the prohibition of intoxicants',
      'Distinguishing lawful from unlawful animals',
      'Rulings on clothing, silk and adornment',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল আত্‌ইমা ও কিতাবুল লিবাস; সহিহ মুসলিম — কিতাবুল আশরিবাহ',
    whereEn: 'Sahih al-Bukhari — Books of Food and Clothing; Sahih Muslim — Book of Drinks',
  },
  {
    id: 'tibb',
    titleBn: 'চিকিৎসা, রোগ ও রুকইয়াহ',
    titleEn: 'Medicine, Illness & Ruqyah',
    introBn:
      'রাসূল ﷺ বলেছেন, আল্লাহ রোগ দিলে তার প্রতিকারও দিয়েছেন। এই অধ্যায়ে ওষুধ ব্যবহার, হিজামা, রোগীর জন্য দুআ ও শরীয়তসিদ্ধ রুকইয়াহ আলোচিত।',
    introEn:
      'The Prophet ﷺ said that whenever Allah sends a disease He also sends its cure. These chapters cover medication, cupping, dua for the sick and lawful ruqyah.',
    pointsBn: [
      'রোগীর দেখাশোনার ফজিলত ও রোগীর দুআ',
      'হিজামা ও চিকিৎসার বৈধতা',
      'ফাতিহা ও মুআওবিযাত দিয়ে রুকইয়াহ',
      'নিষিদ্ধ ও কুসংস্কারমূলক চিকিৎসা বর্জন',
    ],
    pointsEn: [
      'The virtue of visiting the sick and the sick person’s dua',
      'Cupping and the permissibility of treatment',
      'Ruqyah with al-Fatiha and the Mu’awwidhat',
      'Rejecting forbidden and superstitious cures',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুত তিব্ব; সহিহ মুসলিম — কিতাবুস সালাম',
    whereEn: 'Sahih al-Bukhari — Book of Medicine; Sahih Muslim — Book of Greetings',
  },
  {
    id: 'jihad',
    titleBn: 'জিহাদ ও রাষ্ট্র পরিচালনা',
    titleEn: 'Struggle & Governance',
    introBn:
      'জিহাদ শব্দের অর্থ চেষ্টা ও সংগ্রাম—নফসের বিরুদ্ধে সংগ্রাম থেকে প্রতিরক্ষামূলক যুদ্ধ পর্যন্ত। এই অধ্যায়ে যুদ্ধের নৈতিকতা, চুক্তি রক্ষা ও নেতৃত্বের দায়িত্ব বর্ণিত।',
    introEn:
      'Jihad means striving — from struggle against the self to defensive warfare. These chapters cover the ethics of war, honouring treaties and the duties of leadership.',
    pointsBn: [
      'যুদ্ধে নারী, শিশু ও বৃদ্ধ হত্যার নিষেধ',
      'চুক্তি ও আমানত রক্ষার নির্দেশ',
      'নেতার আনুগত্য ও ন্যায়বিচারের শর্ত',
      'শহীদদের মর্যাদা ও তাদের পরিবারের হক',
    ],
    pointsEn: [
      'Prohibition of killing women, children and the elderly in war',
      'The command to honour treaties and trusts',
      'Obedience to leaders and the condition of justice',
      'The rank of martyrs and the rights of their families',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল জিহাদ; সহিহ মুসলিম — কিতাবুল ইমারাহ',
    whereEn: 'Sahih al-Bukhari — Book of Jihad; Sahih Muslim — Book of Government',
  },
  {
    id: 'fitan',
    titleBn: 'ফিতনা ও কিয়ামতের আলামত',
    titleEn: 'Trials & Signs of the Hour',
    introBn:
      'কিয়ামতের পূর্বের বড় আলামত, দাজ্জাল, ইয়াজুজ-মাজুজ ও শেষ যুগের ফিতনা নিয়ে হাদিস রয়েছে। উদ্দেশ্য ভবিষ্যদ্বাণী নয়, ফিতনা থেকে বাঁচার প্রস্তুতি।',
    introEn:
      'Narrations describe the major signs of the Hour, Dajjal, Ya’juj and Ma’juj, and the trials of the end times. The aim is not prediction but preparation and steadfastness.',
    pointsBn: [
      'কিয়ামতের ছোট ও বড় আলামতের পার্থক্য',
      'দাজ্জালের ফিতনা থেকে সুরক্ষার দুআ',
      'ফিতনার সময় দ্বীন রক্ষার উপায়',
      'মহান ফিতনা থেকে হেফাজতের দোয়া ও সতর্কতা',
    ],
    pointsEn: [
      'Distinguishing minor and major signs of the Hour',
      'The dua for protection from the trial of Dajjal',
      'How to safeguard one’s religion during trials',
      'Duas and precautions against great tribulation',
    ],
    whereBn: 'সহিহ মুসলিম — কিতাবুল ফিতান; সহিহ বুখারি — কিতাবুল ফিতান',
    whereEn: 'Sahih Muslim — Book of Tribulations; Sahih al-Bukhari — Book of Trials',
  },
  {
    id: 'dua',
    titleBn: 'দুআ, যিকির ও কুরআনের ফজিলত',
    titleEn: 'Supplication, Remembrance & Quran',
    introBn:
      'দুআ ইবাদতের মূল। এই অধ্যায়ে নবী ﷺ-এর দৈনন্দিন দুআ, তাসবিহর ফজিলত, কুরআন তিলাওয়াত ও নির্দিষ্ট সূরার ফজিলত সংক্রান্ত সহিহ বর্ণনা রয়েছে।',
    introEn:
      'Supplication is the essence of worship. These chapters contain the Prophet’s ﷺ daily duas, the virtue of tasbih, Quran recitation and authentic reports on particular surahs.',
    pointsBn: [
      'দুআ কবুলের সময় ও শর্ত',
      'সকাল-সন্ধ্যার মাসনুন যিকির',
      'তাসবিহ, তাহলিল ও তাহমীদের প্রতিদান',
      'নির্দিষ্ট সূরা পাঠের সহিহ ফজিলত',
    ],
    pointsEn: [
      'Times and conditions when dua is answered',
      'The masnun remembrances of morning and evening',
      'The reward of tasbih, tahlil and tahmid',
      'Authentic virtues of reciting particular surahs',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুদ দাওয়াত; সহিহ মুসলিম — কিতাবুয যিকর ওয়াদ দুআ',
    whereEn: 'Sahih al-Bukhari — Book of Invocations; Sahih Muslim — Book of Remembrance and Dua',
  },
  {
    id: 'tafsir',
    titleBn: 'তাফসির ও কুরআনের ব্যাখ্যা',
    titleEn: 'Tafsir & Quranic Commentary',
    introBn:
      'সহিহ বুখারিতে «কিতাবুত তাফসির» নামে পুরো অধ্যায় রয়েছে, যেখানে নবী ﷺ ও সাহাবিরা আয়াতের অর্থ ব্যাখ্যা করেছেন। এটি কুরআন বোঝার প্রামাণ্য ভিত্তি।',
    introEn:
      'Sahih al-Bukhari contains a full Book of Tafsir where the Prophet ﷺ and Companions explain verses. It is the most reliable basis for understanding the Quran.',
    pointsBn: [
      'আয়াতের অর্থ ব্যাখ্যায় নবী ﷺ-এর বাণী',
      'সাহাবিদের ব্যাখ্যার প্রামাণ্যতা',
      'শানে নুযূল সংক্রান্ত বর্ণনা',
      'কুরআনের ব্যাখ্যায় নিজের মত বানানোর নিষেধ',
    ],
    pointsEn: [
      'The Prophet’s ﷺ own explanations of verses',
      'The authority of the Companions’ commentary',
      'Reports on the occasions of revelation',
      'The warning against interpreting the Quran by mere opinion',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুত তাফসির; সহিহ মুসলিম — কিতাবুত তাফসির',
    whereEn: 'Sahih al-Bukhari & Sahih Muslim — Book of Tafsir',
  },
  {
    id: 'ilm',
    titleBn: 'জ্ঞান, ফতোয়া ও বিচার',
    titleEn: 'Knowledge, Fatwa & Judgement',
    introBn:
      'দ্বীনি জ্ঞান অর্জন প্রতিটি মুসলিমের ওপর ফরজ। এই অধ্যায়ে ইলমের ফজিলত, প্রশ্ন করার আদব, ফতোয়ার দায়িত্ব ও বিচারে ইনসাফ নিয়ে হাদিস রয়েছে।',
    introEn:
      'Seeking religious knowledge is an obligation upon every Muslim. These chapters cover the virtue of knowledge, the etiquette of asking, the responsibility of fatwa and justice in judgement.',
    pointsBn: [
      'ইলম অর্জনের পথ জান্নাতের পথ',
      'জ্ঞান না নিয়ে কথা বলার বিপদ',
      'বিচারকের দায়িত্ব ও ঘুষের নিষেধ',
      'ফতোয়া দেওয়ার শর্ত ও ভুল ফতোয়ার জবাবদিহি',
    ],
    pointsEn: [
      'The path of knowledge leads to Paradise',
      'The danger of speaking without knowledge',
      'The judge’s duty and the prohibition of bribery',
      'Conditions for issuing fatwa and accountability for error',
    ],
    whereBn: 'সহিহ বুখারি — কিতাবুল ইলম ও কিতাবুল আহকাম; সহিহ মুসলিম — কিতাবুল ইলম',
    whereEn: 'Sahih al-Bukhari — Books of Knowledge and Judgements; Sahih Muslim — Book of Knowledge',
  },
];
