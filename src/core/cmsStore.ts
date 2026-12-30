import { APP_IMAGES, BRAND } from '../constants';
import { DAILY_HADITH, DUAS } from '../data/duaHadithData';
import { DAILY_VERSE } from '../data/quranData';
import { requireAdminSession } from './auth';
import { todayISO } from './calculations';

export type CmsPostCategory = 'কুরআন' | 'হাদিস' | 'জীবনী' | 'ইতিহাস' | 'লাইব্রেরি';
export type CmsPostStatus = 'published' | 'draft' | 'scheduled' | 'review' | 'archived' | 'trash';

export type CmsContentType = 'quran' | 'hadith' | 'biography' | 'history' | 'library' | 'dua';

export interface CmsQuranFields {
  surahNumber?: number;
  surahNameAr?: string;
  surahNameBn?: string;
  revelationType?: 'মাক্কী' | 'মাদানী';
  juz?: number;
  ayahNumber?: number;
  arabic?: string;
  transliterationBn?: string;
  translationBn?: string;
  words?: Array<{ arabic: string; bn: string }>;
  tafsirBn?: string;
  tafsirSource?: string;
  audioUrl?: string;
}

export interface CmsHadithFields {
  book?: string;
  chapter?: string;
  hadithNumber?: string;
  grade?: string;
  arabic?: string;
  sanad?: string;
  translationBn?: string;
  explanationBn?: string;
}

export interface CmsPost {
  id: string;
  title: string;
  slug: string;
  category: CmsPostCategory;
  coverUrl: string;
  summary: string;
  contentHtml: string;
  author: string;
  status: CmsPostStatus;
  updatedAt: string;
  contentType?: CmsContentType;
  publishAt?: string;
  tags?: string[];
  quran?: CmsQuranFields;
  hadith?: CmsHadithFields;
  views?: number;
  seoTitle?: string;
  seoDescription?: string;
  featured?: boolean;
}

export interface CmsCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  accent?: string;
}

export interface CmsAuthor {
  id: string;
  name: string;
  role: string;
  bio: string;
  email?: string;
  initials: string;
  accent: string;
  cmsRole: 'admin' | 'editor' | 'contributor' | 'author';
}

export interface CmsEpisode {
  id: string;
  title: string;
  durationSec: number;
  audioUrl?: string;
  notes?: string;
}

export interface CmsSeries {
  id: string;
  title: string;
  description: string;
  category: string;
  accent: string;
  episodes: CmsEpisode[];
}

export type CmsEditorialStatus = 'draft' | 'published' | 'archived';

export interface CmsPoem {
  id: string;
  title: string;
  poet: string;
  body: string;
  status: CmsEditorialStatus;
  updatedAt: string;
}

export interface CmsPearl {
  id: string;
  text: string;
  source: string;
  status: CmsEditorialStatus;
  updatedAt: string;
}

export type CmsCommentStatus = 'pending' | 'approved' | 'flagged';

export interface CmsComment {
  id: string;
  postId: string;
  postTitle: string;
  authorName: string;
  body: string;
  status: CmsCommentStatus;
  createdAt: string;
}

export type CmsMessageStatus = 'new' | 'read' | 'replied';

export interface CmsMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: CmsMessageStatus;
  createdAt: string;
}

export interface CmsSettings {
  defaultTimezone: string;
  maxUploadSizeMb: number;
  defaultImportStatus: 'draft' | 'review';
  autosaveSeconds: number;
  editorialNote: string;
}

export interface CmsDailyCard {
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
  title?: string;
}

export interface CmsNavItem {
  id: string;
  label: string;
  href: string;
  match?: string;
}

export interface CmsFooterLink {
  id: string;
  label: string;
  href: string;
  group: 'row1' | 'row2' | 'row3';
  external?: boolean;
  rss?: boolean;
}

export interface CmsMediaItem {
  id: string;
  label: string;
  url: string;
  addedAt: string;
}

export interface CmsUserEntry {
  email: string;
  displayName: string;
  provider: 'Google' | 'Gmail OTP';
  /** Public registrations are recorded as plain users and never gain CMS rights. */
  role: 'user';
  joinedAt: string;
}

export interface CmsActivityEntry {
  id: string;
  text: string;
  at: string;
}

export interface CmsSidebarVisibility {
  qibla: boolean;
  prayerTimes: boolean;
  tasbih: boolean;
  zakat: boolean;
  calendar: boolean;
  dua: boolean;
  ramadan: boolean;
  qurbani: boolean;
  names: boolean;
  plan30: boolean;
}

export interface CmsConfig {
  posts: CmsPost[];
  dailyCards: {
    verse: CmsDailyCard;
    hadith: CmsDailyCard;
    dua: CmsDailyCard;
  };
  layout: {
    brandName: string;
    logoUrl: string;
    navItems: CmsNavItem[];
    showSearch: boolean;
    showLang: boolean;
    showQibla: boolean;
    heroGreeting: string;
    heroTitle: string;
    heroSubtitle: string;
    heroBgStyle: 'photo' | 'emerald' | 'midnight';
    heroPrimaryText: string;
    heroPrimaryHref: string;
    heroSecondaryText: string;
    heroSecondaryHref: string;
    sidebarToolsVisible: CmsSidebarVisibility;
    footerLinks: CmsFooterLink[];
    copyrightText: string;
  };
  media: CmsMediaItem[];
  categories: CmsCategory[];
  tags: string[];
  authors: CmsAuthor[];
  series: CmsSeries[];
  poems: CmsPoem[];
  pearls: CmsPearl[];
  comments: CmsComment[];
  messages: CmsMessage[];
  cmsSettings: CmsSettings;
  users: CmsUserEntry[];
  seo: {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string;
  };
  tafsirOverrides: CmsTafsirOverride[];
  activityLog: CmsActivityEntry[];
}

export interface CmsTafsirOverride {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  tafsirId: string;
  contentHtml: string;
  updatedAt: string;
}

export const CMS_POST_CATEGORIES: CmsPostCategory[] = ['কুরআন', 'হাদিস', 'জীবনী', 'ইতিহাস', 'লাইব্রেরি'];
const CMS_STORAGE_KEY = 'noorpath_cms_config_v1';

export function createDefaultCmsConfig(): CmsConfig {
  const defaultDua = DUAS[0];
  return {
    posts: [
      {
        id: 'post-salah-khushu',
        title: 'নামাজে খুশু ও একাগ্রতা অর্জনের ৭টি বাস্তব উপায়',
        slug: 'khushu-in-salah-guide',
        category: 'কুরআন',
        coverUrl: APP_IMAGES.namazArch,
        summary: 'আল্লাহর সামনে দাঁড়ানোর অনুভূতি, আয়াতের অর্থ জানা এবং নামাজের আগে মানসিক প্রস্তুতির মাধ্যমে কীভাবে সালাতে মনোযোগ স্থির রাখা যায়।',
        contentHtml:
          '<h2>নামাজে একাগ্রতার গুরুত্ব</h2><p>সূরা আল-মুমিনুনের শুরুতেই সফল মুমিনদের প্রথম গুণ হিসেবে উল্লেখ করা হয়েছে—তাঁরা তাঁদের নামাজে বিনয়ী ও মনোযোগী হন।</p><blockquote>“নিশ্চয়ই সেই মুমিনগণ সফলকাম হয়েছে, যারা তাদের নামাজে বিনয়ী ও মনোযোগী।” — সূরা আল-মুমিনুন ২৩:১–২</blockquote><h3>বাস্তব ৭টি পদক্ষেপ</h3><ul><li>নামাজের আগে ওযু ধীরস্থিরভাবে সম্পন্ন করা।</li><li>প্রতিটি রাকাতে আল্লাহর সামনে দাঁড়িয়ে থাকার অনুভূতি জাগ্রত রাখা।</li><li>সূরা ফাতিহা ও তাসবিহসমূহের বাংলা অর্থ জানা।</li><li>সিজদার স্থানের দিকে দৃষ্টি নিবদ্ধ রাখা।</li><li>তাড়াহুড়ো না করে রুকু ও সিজদায় স্থির থাকা।</li><li>ফজরের মতো নীরব সময়ে কুরআন তিলাওয়াতের অভ্যাস করা।</li><li>নামাজ শেষে ইস্তিগফার ও মাসনুন জিকির পড়া।</li></ul>',
        author: 'নূরপথ সম্পাদনা পর্ষদ',
        status: 'published',
        updatedAt: '2026-12-20',
      },
      {
        id: 'post-niyyah-hadith',
        title: 'নিয়তের শুদ্ধতা: প্রতিটি আমল কবুলের প্রথম শর্ত',
        slug: 'importance-of-niyyah',
        category: 'হাদিস',
        coverUrl: APP_IMAGES.quranDesk,
        summary: 'সহিহ বুখারির প্রথম হাদিস ‘ইন্নামাল আ‘মালু বিন-নিয়্যাত’-এর আলোকে দৈনন্দিন ইবাদত ও ভালো কাজের লক্ষ্য ঠিক করার দিকনির্দেশনা।',
        contentHtml:
          '<h2>হাদিসের মূল পাঠ</h2><blockquote>“নিশ্চয়ই সমস্ত কাজের ফলাফল নিয়তের ওপর নির্ভরশীল, এবং প্রত্যেক ব্যক্তি তা-ই পাবে যা সে নিয়ত করবে।” — সহিহ বুখারি</blockquote><p>ইমামগণ এই হাদিসটিকে ইসলামের এক-তৃতীয়াংশ জ্ঞানের সমতুল্য বলে অভিহিত করেছেন। যেকোনো সাধারণ দৈনন্দিন কাজও সুন্দর ও খাঁটি নিয়তের মাধ্যমে ইবাদতে পরিণত হয়।</p><ul><li>কাজ শুরু করার আগে মনে মনে আল্লাহর সন্তুষ্টির লক্ষ্য স্থির করুন।</li><li>লোকদেখানো বা প্রশংসার আকাঙ্ক্ষা থেকে নিজেকে বিরত রাখুন।</li><li>ইবাদতের পাশাপাশি হালাল উপার্জন ও পরিবারের সেবায় সওয়াবের আশা করুন।</li></ul>',
        author: 'মাওলানা সম্পাদকীয় ডেস্ক',
        status: 'published',
        updatedAt: '2026-12-22',
      },
      {
        id: 'post-seerah-mercy',
        title: 'রাসূলুল্লাহ ﷺ-এর চরিত্রে দয়া, নম্রতা ও ক্ষমাশীলতা',
        slug: 'prophetic-mercy-and-character',
        category: 'জীবনী',
        coverUrl: APP_IMAGES.heroMosque,
        summary: 'মক্কার কঠিন সময়ে ও মদিনার রাষ্ট্রপরিচালনায় নবীজী ﷺ কীভাবে দয়া, ধৈর্য ও ক্ষমার অনন্য দৃষ্টান্ত স্থাপন করেছিলেন।',
        contentHtml:
          '<h2>সমগ্র সৃষ্টির জন্য রহমত</h2><p>কুরআনে আল্লাহ তাআলা আমাদের প্রিয় নবী ﷺ-কে ‘রাহমাতুল্লিল আলামিন’ বা সমগ্র জগতের জন্য রহমত হিসেবে পরিচয় করিয়ে দিয়েছেন।</p><ul><li>শিশু, বৃদ্ধ ও দুর্বলদের প্রতি বিশেষ কোমলতা।</li><li>তায়েফের কঠিন আঘাতের পরও ক্ষমা ও হেদায়াতের দোয়া।</li><li>পরিবার ও প্রতিবেশীদের সাথে সদ্ব্যবহার।</li></ul>',
        author: 'সীরাত গবেষণা বিভাগ',
        status: 'published',
        updatedAt: '2026-12-24',
      },
      {
        id: 'post-islamic-golden-age',
        title: 'বাইতুল হিকমাহ ও মুসলিম জ্ঞানচর্চার সোনালি অধ্যায়',
        slug: 'house-of-wisdom-history',
        category: 'ইতিহাস',
        coverUrl: APP_IMAGES.kaabaDusk,
        summary: 'বাগদাদ থেকে কর্ডোভা—কীভাবে মুসলিম মনীষীগণ হাদিস সংকলন, ফিকহ, চিকিৎসা ও জ্যোতির্বিজ্ঞানে বিশ্বমানবতার কল্যাণ সাধন করেছিলেন।',
        contentHtml:
          '<h2>জ্ঞান অন্বেষণের ঐতিহ্য</h2><p>প্রথম ওহিই শুরু হয়েছিল ‘ইকরা’—পড়ো নির্দেশ দিয়ে। এই অনুপ্রেরণায় মুসলিম সভ্যতা গড়ে তুলেছিল বিশাল গ্রন্থাগার, মাদরাসা ও মানমন্দির।</p><ul><li>হাদিস ও ফিকহ শাস্ত্রের সুশৃঙ্খল সংকলন।</li><li>গণিত, আলোকবিজ্ঞান ও চিকিৎসাবিদ্যায় মৌলিক অবদান।</li><li>নিরাপদ বাণিজ্য ও জনকল্যাণমূলক ওয়াকফ ব্যবস্থা।</li></ul>',
        author: 'ইতিহাস গবেষণা বিভাগ',
        status: 'published',
        updatedAt: '2026-12-25',
      },
      {
        id: 'post-tawbah-reflection',
        title: 'তাওবা ও আত্মশুদ্ধির মাসনুন পথ (খসড়া)',
        slug: 'tawbah-and-self-purification',
        category: 'লাইব্রেরি',
        coverUrl: APP_IMAGES.quranDesk,
        summary: 'আল্লাহর রহমত থেকে নিরাশ না হয়ে খাঁটি তাওবার তিনটি শর্ত ও দৈনন্দিন ইস্তিগফারের ফজিলত।',
        contentHtml:
          '<h2>খাঁটি তাওবার শর্তাবলি</h2><ul><li>গুনাহটি তৎক্ষণাৎ ছেড়ে দেওয়া।</li><li>অতীতের ভুলের জন্য আন্তরিক অনুতপ্ত হওয়া।</li><li>ভবিষ্যতে পুনরায় না করার দৃঢ় সংকল্প করা।</li></ul><p><em>মানুষের হক নষ্ট হয়ে থাকলে তার অধিকার ফিরিয়ে দেওয়া বা ক্ষমা চাওয়া আবশ্যক।</em></p>',
        author: 'নূরপথ সম্পাদনা পর্ষদ',
        status: 'draft',
        updatedAt: '2026-12-27',
      },
    ],
    dailyCards: {
      verse: {
        arabic: DAILY_VERSE.arabic,
        transliteration: DAILY_VERSE.transliterationBn,
        translation: DAILY_VERSE.translationBn,
        reference: DAILY_VERSE.ayahLabelBn,
      },
      hadith: {
        arabic: DAILY_HADITH.arabic,
        transliteration: 'ইন্নামাল আ‘মালু বিন-নিয়্যাত',
        translation: DAILY_HADITH.translationBn,
        reference: DAILY_HADITH.verifiedReference,
      },
      dua: {
        title: defaultDua.titleBn,
        arabic: defaultDua.arabic,
        transliteration: defaultDua.transliterationBn,
        translation: defaultDua.meaningBn,
        reference: defaultDua.reference,
      },
    },
    layout: {
      brandName: BRAND.nameBn,
      logoUrl: '',
      navItems: [
        { id: 'nav-home', label: 'হোম', href: '/', match: '/' },
        { id: 'nav-quran', label: 'কুরআন', href: '/quran', match: '/quran' },
        { id: 'nav-hadith', label: 'হাদিস', href: '/hadith/bukhari', match: '/hadith' },
        { id: 'nav-bio', label: 'জীবনী', href: '/biographies', match: '/biographies' },
        { id: 'nav-history', label: 'ইতিহাস', href: '/history', match: '/history' },
        { id: 'nav-library', label: 'লাইব্রেরি', href: '/library', match: '/library' },
        { id: 'nav-contact', label: 'যোগাযোগ', href: '/contact', match: '/contact' },
      ],
      showSearch: true,
      showLang: true,
      showQibla: true,
      heroGreeting: 'আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ',
      heroTitle: 'নূরপথ — প্রতিদিনের ইসলামিক শিক্ষা ও ইবাদতের শান্ত সঙ্গী',
      heroSubtitle: '',
      heroBgStyle: 'photo',
      heroPrimaryText: 'কুরআন পাঠ চালিয়ে যান',
      heroPrimaryHref: '/quran/1',
      heroSecondaryText: 'নামাজ শিখুন',
      heroSecondaryHref: '/namaz',
      sidebarToolsVisible: {
        qibla: true,
        prayerTimes: true,
        tasbih: true,
        zakat: true,
        calendar: true,
        dua: true,
        ramadan: true,
        qurbani: true,
        names: true,
        plan30: true,
      },
      footerLinks: [
        { id: 'fl-contact', label: 'Contact Us', href: '/contact', group: 'row1' },
        { id: 'fl-terms', label: 'Terms & Conditions', href: '/terms', group: 'row1' },
        { id: 'fl-privacy', label: 'Privacy Policy', href: '/privacy', group: 'row1' },
        { id: 'fl-ruqyah', label: 'Ruqyah', href: '/ruqyah', group: 'row2' },
        { id: 'fl-fb', label: 'Facebook', href: 'https://facebook.com', group: 'row2', external: true },
        { id: 'fl-rss-art', label: 'Articles RSS', href: '/rss/articles.xml', group: 'row3', external: true, rss: true },
        { id: 'fl-rss-aud', label: 'Audio RSS', href: '/rss/audio.xml', group: 'row3', external: true, rss: true },
      ],
      copyrightText: '© 2026 নূরপথ',
    },
    media: [
      { id: 'm-hero', label: 'ভোরের মসজিদ প্রাঙ্গণ', url: APP_IMAGES.heroMosque, addedAt: '2026-12-01' },
      { id: 'm-quran', label: 'কুরআন ও রেহাল ডেস্ক', url: APP_IMAGES.quranDesk, addedAt: '2026-12-01' },
      { id: 'm-namaz', label: 'নামাজের ঘর ও খিলান', url: APP_IMAGES.namazArch, addedAt: '2026-12-01' },
      { id: 'm-kaaba', label: 'পবিত্র কাবা শরীফ', url: APP_IMAGES.kaabaDusk, addedAt: '2026-12-01' },
    ],
    categories: CMS_POST_CATEGORIES.map((name, i) => ({
      id: `cat-${i + 1}`,
      name,
      slug: ['quran', 'hadith', 'biography', 'history', 'library'][i] ?? `cat-${i + 1}`,
      description: '',
      accent: ['#1A4D2E', '#8A6A2F', '#2F6F8A', '#6B4E8A', '#8A4E4E'][i] ?? '#1A4D2E',
    })),
    tags: ['নামাজ', 'দোয়া', 'হাদিস', 'তাফসির', 'সিরাত', 'আখলাক'],
    authors: [
      {
        id: 'author-editorial',
        name: 'নূরপথ সম্পাদনা পর্ষদ',
        role: 'প্রধান সম্পাদক',
        bio: 'কুরআন ও সুন্নাহভিত্তিক বাংলা কনটেন্ট সম্পাদনা ও যাচাই করে নূরপথ সম্পাদনা পর্ষদ।',
        initials: 'নূ',
        accent: '#1A4D2E',
        cmsRole: 'admin',
      },
      {
        id: 'author-hadith-desk',
        name: 'মাওলানা সম্পাদকীয় ডেস্ক',
        role: 'হাদিস ও ফিকহ ডেস্ক',
        bio: 'সহিহ সনদ যাচাই ও ফিকহি তথ্যসূত্র সংযোজন করেন এই ডেস্কের সম্পাদকগণ।',
        initials: 'হা',
        accent: '#8A6A2F',
        cmsRole: 'editor',
      },
      {
        id: 'author-research',
        name: 'সীরাত গবেষণা বিভাগ',
        role: 'গবেষণা সহকারী',
        bio: 'সীরাত ও ইসলামের ইতিহাসের প্রামাণ্য তথ্য সংগ্রহ ও অনুবাদ করে।',
        initials: 'সী',
        accent: '#2F6F8A',
        cmsRole: 'contributor',
      },
    ],
    series: [
      {
        id: 'series-namaz-masterclass',
        title: 'নামাজ মাস্টারক্লাস',
        description: 'শুদ্ধ নামাজ শেখার ধারাবাহিক অডিও ও পাঠ সিরিজ।',
        category: 'কুরআন',
        accent: 'forest',
        episodes: [
          { id: 'ep-1', title: 'তাকবিরে তাহরিমা থেকে সালাম', durationSec: 720, notes: 'প্রথম পর্ব — ফরজ নামাজের ধাপ।' },
          { id: 'ep-2', title: 'সিজদার সাত অঙ্গ', durationSec: 540, notes: 'দ্বিতীয় পর্ব — সিজদার বিশুদ্ধতা।' },
        ],
      },
      {
        id: 'series-seerah',
        title: 'সীরাতের আলো',
        description: 'মক্কী ও মাদানী জীবনের গুরুত্বপূর্ণ ঘটনাবলির ধারাবাহিক আলোচনা।',
        category: 'জীবনী',
        accent: 'gold',
        episodes: [{ id: 'ep-1', title: 'ওহির সূচনা', durationSec: 900 }],
      },
    ],
    poems: [
      {
        id: 'poem-1',
        title: 'রহমতের ছায়ায়',
        poet: 'নূরপথ কবি',
        body: 'রহমতের ছায়ায় দোয়া করি প্রভুর কাছে,\nযেন প্রতিটি সিজদা কবুল হয় নিষ্ঠার সাথে।',
        status: 'published',
        updatedAt: '2026-12-20',
      },
    ],
    pearls: [
      { id: 'pearl-1', text: 'যে ব্যক্তি আল্লাহকে ভয় করে, আল্লাহ তার জন্য উত্তরণের পথ করে দেন।', source: 'সূরা আত-তালাক ৬৫:২', status: 'published', updatedAt: '2026-12-21' },
      { id: 'pearl-2', text: 'নিশ্চয়ই কষ্টের সাথে স্বস্তি রয়েছে।', source: 'সূরা আল-ইনশিরাহ ৯৪:৫', status: 'published', updatedAt: '2026-12-22' },
    ],
    comments: [
      { id: 'cmt-1', postId: 'post-niyyah-hadith', postTitle: 'নিয়তের শুদ্ধতা: প্রতিটি আমল কবুলের প্রথম শর্ত', authorName: 'আব্দুল্লাহ', body: 'অনেক সুন্দর ব্যাখ্যা। নিয়ত সংশোধনের তাগিদ পেলাম।', status: 'approved', createdAt: '2026-12-28' },
      { id: 'cmt-2', postId: 'post-salah-khushu', postTitle: 'নামাজে খুশু ও একাগ্রতা অর্জনের ৭টি বাস্তব উপায়', authorName: 'রুমানা', body: 'আলহামদুলিল্লাহ, উপকারী লেখা।', status: 'pending', createdAt: '2026-12-28' },
      { id: 'cmt-3', postId: 'post-seerah-mercy', postTitle: 'রাসূলুল্লাহ ﷺ-এর চরিত্রে দয়া, নম্রতা ও ক্ষমাশীলতা', authorName: 'guest_1042', body: 'এই লেখায় একটি তথ্য ভুল মনে হচ্ছে, অনুগ্রহ করে যাচাই করুন।', status: 'flagged', createdAt: '2026-12-29' },
    ],
    messages: [
      { id: 'msg-1', name: 'মাহমুদ হাসান', email: 'mahmud@example.com', subject: 'নামাজের সময়সূচি সংশোধন', body: 'আমাদের এলাকার মাগরিবের সময় ২ মিনিট পরে আসে। সমন্বয়ের অনুরোধ।', status: 'new', createdAt: '2026-12-29' },
      { id: 'msg-2', name: 'সাদিয়া আফরিন', email: 'sadia@example.com', subject: 'কুরআন তাফসিরের অনুরোধ', body: 'সূরা কাহফের তাফসির যুক্ত করার অনুরোধ রইল।', status: 'read', createdAt: '2026-12-27' },
    ],
    cmsSettings: {
      defaultTimezone: 'Asia/Dhaka',
      maxUploadSizeMb: 5,
      defaultImportStatus: 'draft',
      autosaveSeconds: 20,
      editorialNote: '',
    },
    users: [],
    seo: {
      metaTitle: 'নূরপথ (NoorPath) — ইসলামিক শিক্ষা ও দৈনন্দিন ইবাদত সঙ্গী',
      metaDescription: 'বাংলায় সহিহ ইসলামিক শিক্ষা, নামাজ ও ওযু গাইড, আল-কুরআন পাঠক, হাদিস, দৈনন্দিন দোয়া, নামাজের সময়সূচি, কিবলা ও যাকাত ক্যালকুলেটর।',
      metaKeywords: 'নূরপথ, ইসলামিক শিক্ষা, নামাজ শিক্ষা, কুরআন বাংলা, হাদিস, নামাজের সময়সূচি, যাকাত ক্যালকুলেটর, কিবলা',
    },
    tafsirOverrides: [],
    activityLog: [
      { id: 'act-init', text: 'নূরপথ CMS ডিফল্ট কনফিগারেশন লোড হয়েছে', at: todayISO() },
    ],
  };
}


/** CMS writes require a live super admin session; everything else is a no-op. */
function cmsWriteAllowed(): boolean {
  return requireAdminSession();
}

let cmsConfig: CmsConfig = createDefaultCmsConfig();
const cmsListeners = new Set<() => void>();

export function loadCmsConfig(): CmsConfig {
  if (typeof localStorage === 'undefined') return cmsConfig;
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return cmsConfig;
    const parsed = JSON.parse(raw) as Partial<CmsConfig>;
    const defaults = createDefaultCmsConfig();
    cmsConfig = {
      posts: Array.isArray(parsed.posts) ? parsed.posts : defaults.posts,
      dailyCards: {
        verse: { ...defaults.dailyCards.verse, ...(parsed.dailyCards?.verse ?? {}) },
        hadith: { ...defaults.dailyCards.hadith, ...(parsed.dailyCards?.hadith ?? {}) },
        dua: { ...defaults.dailyCards.dua, ...(parsed.dailyCards?.dua ?? {}) },
      },
      layout: {
        ...defaults.layout,
        ...(parsed.layout ?? {}),
        navItems: Array.isArray(parsed.layout?.navItems) ? parsed.layout.navItems : defaults.layout.navItems,
        sidebarToolsVisible: {
          ...defaults.layout.sidebarToolsVisible,
          ...(parsed.layout?.sidebarToolsVisible ?? {}),
        },
        footerLinks: Array.isArray(parsed.layout?.footerLinks)
          ? parsed.layout.footerLinks
          : defaults.layout.footerLinks,
      },
      media: Array.isArray(parsed.media) ? parsed.media : defaults.media,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      tags: Array.isArray(parsed.tags) ? parsed.tags : defaults.tags,
      authors: Array.isArray(parsed.authors) ? parsed.authors : defaults.authors,
      series: Array.isArray(parsed.series) ? parsed.series : defaults.series,
      poems: Array.isArray(parsed.poems) ? parsed.poems : defaults.poems,
      pearls: Array.isArray(parsed.pearls) ? parsed.pearls : defaults.pearls,
      comments: Array.isArray(parsed.comments) ? parsed.comments : defaults.comments,
      messages: Array.isArray(parsed.messages) ? parsed.messages : defaults.messages,
      cmsSettings: { ...defaults.cmsSettings, ...(parsed.cmsSettings ?? {}) },
      users: Array.isArray(parsed.users) ? parsed.users : defaults.users,
      seo: { ...defaults.seo, ...(parsed.seo ?? {}) },
      tafsirOverrides: Array.isArray(parsed.tafsirOverrides) ? parsed.tafsirOverrides : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(0, 30) : defaults.activityLog,
    };
  } catch {
    cmsConfig = createDefaultCmsConfig();
  }
  applySeoMeta();
  return cmsConfig;
}

function persistAndNotify(activityText?: string) {
  if (activityText) {
    cmsConfig = {
      ...cmsConfig,
      activityLog: [
        { id: `act-${Date.now()}`, text: activityText, at: new Date().toISOString().slice(0, 10) },
        ...cmsConfig.activityLog,
      ].slice(0, 30),
    };
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cmsConfig));
    } catch {
      // Ignore quota errors gracefully
    }
  }
  applySeoMeta();
  cmsListeners.forEach((fn) => fn());
}

export function getCmsConfig(): CmsConfig {
  return cmsConfig;
}

export function subscribeCms(listener: () => void): () => void {
  cmsListeners.add(listener);
  return () => cmsListeners.delete(listener);
}

export function applySeoMeta() {
  if (typeof document === 'undefined') return;
  const { metaTitle, metaDescription, metaKeywords } = cmsConfig.seo;
  if (metaTitle) document.title = metaTitle;
  const ensureMeta = (name: string, content: string) => {
    let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.name = name;
      document.head.appendChild(el);
    }
    el.content = content;
  };
  if (metaDescription) ensureMeta('description', metaDescription);
  if (metaKeywords) ensureMeta('keywords', metaKeywords);
}

export const CMS_STATUS_LABELS: Record<CmsPostStatus, string> = {
  published: 'প্রকাশিত',
  draft: 'খসড়া',
  scheduled: 'শিডিউলড',
  review: 'পর্যালোচনা',
  archived: 'আর্কাইভ',
  trash: 'ট্র্যাশ',
};

function isLive(post: CmsPost): boolean {
  if (post.status === 'published') return true;
  if (post.status === 'scheduled' && post.publishAt) {
    const when = new Date(post.publishAt).getTime();
    return Number.isFinite(when) && when <= Date.now();
  }
  return false;
}

export function getPublishedCmsPosts(): CmsPost[] {
  return cmsConfig.posts.filter(isLive).sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
}

export function getCmsPostBySlug(slug: string): CmsPost | undefined {
  return getPublishedCmsPosts().find((p) => p.slug === slug);
}

export function setCmsPostStatus(id: string, status: CmsPostStatus) {
  if (!cmsWriteAllowed()) return;
  const found = cmsConfig.posts.find((p) => p.id === id);
  cmsConfig = {
    ...cmsConfig,
    posts: cmsConfig.posts.map((p) => (p.id === id ? { ...p, status, updatedAt: todayISO() } : p)),
  };
  persistAndNotify(`${CMS_STATUS_LABELS[status]}: ${found?.title ?? id}`);
}

export interface CmsImportResult {
  ok: boolean;
  imported: number;
  skipped: number;
  error?: string;
}

/** Bulk import for editor-authored posts (Quran/Hadith/Article entries). */
export function importCmsPostsJson(raw: string): CmsImportResult {
  if (!cmsWriteAllowed()) return { ok: false, imported: 0, skipped: 0, error: 'unauthorized' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, imported: 0, skipped: 0, error: 'invalid-json' };
  }
  const rows = Array.isArray(parsed)
    ? parsed
    : Array.isArray((parsed as { posts?: unknown[] }).posts)
      ? ((parsed as { posts: unknown[] }).posts)
      : null;
  if (!rows) return { ok: false, imported: 0, skipped: 0, error: 'expected-array' };

  let imported = 0;
  let skipped = 0;
  const next = [...cmsConfig.posts];
  for (const row of rows as Array<Record<string, unknown>>) {
    const title = typeof row.title === 'string' ? row.title.trim() : '';
    if (!title) {
      skipped += 1;
      continue;
    }
    const status = typeof row.status === 'string' && row.status in CMS_STATUS_LABELS ? (row.status as CmsPostStatus) : 'draft';
    const post: CmsPost = {
      id: typeof row.id === 'string' && row.id ? row.id : `post-${Date.now()}-${imported}`,
      title,
      slug: typeof row.slug === 'string' && row.slug ? row.slug : title.toLowerCase().replace(/\s+/g, '-'),
      category: (typeof row.category === 'string' ? row.category : 'লাইব্রেরি') as CmsPostCategory,
      coverUrl: typeof row.coverUrl === 'string' ? row.coverUrl : '',
      summary: typeof row.summary === 'string' ? row.summary : '',
      contentHtml: typeof row.contentHtml === 'string' ? row.contentHtml : '',
      author: typeof row.author === 'string' && row.author ? row.author : 'নূরপথ সম্পাদনা পর্ষদ',
      status,
      updatedAt: todayISO(),
      contentType: typeof row.contentType === 'string' ? (row.contentType as CmsContentType) : undefined,
      publishAt: typeof row.publishAt === 'string' ? row.publishAt : undefined,
      tags: Array.isArray(row.tags) ? (row.tags as string[]).filter((t) => typeof t === 'string') : undefined,
      quran: typeof row.quran === 'object' && row.quran ? (row.quran as CmsQuranFields) : undefined,
      hadith: typeof row.hadith === 'object' && row.hadith ? (row.hadith as CmsHadithFields) : undefined,
    };
    const existing = next.findIndex((p) => p.id === post.id || p.slug === post.slug);
    if (existing >= 0) next[existing] = post;
    else next.unshift(post);
    imported += 1;
  }
  cmsConfig = { ...cmsConfig, posts: next };
  persistAndNotify(`বাল্ক ইমপোর্ট: ${imported}টি কনটেন্ট`);
  return { ok: true, imported, skipped };
}

export function saveCmsPost(post: CmsPost) {
  if (!cmsWriteAllowed()) return;
  const exists = cmsConfig.posts.some((p) => p.id === post.id);
  cmsConfig = {
    ...cmsConfig,
    posts: exists
      ? cmsConfig.posts.map((p) => (p.id === post.id ? post : p))
      : [post, ...cmsConfig.posts],
  };
  persistAndNotify(exists ? `প্রবন্ধ হালনাগাদ: ${post.title}` : `নতুন প্রবন্ধ যুক্ত: ${post.title}`);
}

export function deleteCmsPost(id: string) {
  if (!cmsWriteAllowed()) return;
  const found = cmsConfig.posts.find((p) => p.id === id);
  cmsConfig = {
    ...cmsConfig,
    posts: cmsConfig.posts.filter((p) => p.id !== id),
  };
  persistAndNotify(`প্রবন্ধ মুছে ফেলা হয়েছে: ${found?.title ?? id}`);
}


export interface CmsBulkPatch {
  status?: CmsPostStatus;
  category?: CmsPostCategory;
  author?: string;
  deletedAt?: string;
}

export function bulkUpdateCmsPosts(ids: string[], patch: CmsBulkPatch, addTag?: string) {
  if (!cmsWriteAllowed() || ids.length === 0) return;
  const set = new Set(ids);
  cmsConfig = {
    ...cmsConfig,
    posts: cmsConfig.posts.map((p) => {
      if (!set.has(p.id)) return p;
      const tags = addTag ? Array.from(new Set([...(p.tags ?? []), addTag])) : p.tags;
      return { ...p, ...patch, tags, updatedAt: todayISO() };
    }),
  };
  persistAndNotify(`${ids.length}টি প্রবন্ধে বাল্ক আপডেট প্রয়োগ হয়েছে`);
}

export function permanentlyDeleteCmsPost(id: string) {
  if (!cmsWriteAllowed()) return;
  const found = cmsConfig.posts.find((p) => p.id === id);
  cmsConfig = { ...cmsConfig, posts: cmsConfig.posts.filter((p) => p.id !== id) };
  persistAndNotify(`স্থায়ীভাবে মুছে ফেলা হয়েছে: ${found?.title ?? id}`);
}

export function duplicateCmsPost(id: string): CmsPost | null {
  if (!cmsWriteAllowed()) return null;
  const source = cmsConfig.posts.find((p) => p.id === id);
  if (!source) return null;
  const copy: CmsPost = {
    ...source,
    id: `post-${Date.now()}`,
    slug: `${source.slug}-copy`,
    title: `${source.title} (কপি)`,
    status: 'draft',
    views: 0,
    updatedAt: todayISO(),
  };
  cmsConfig = { ...cmsConfig, posts: [copy, ...cmsConfig.posts] };
  persistAndNotify(`প্রবন্ধ কপি হয়েছে: ${copy.title}`);
  return copy;
}

export function saveCmsCategory(category: CmsCategory) {
  if (!cmsWriteAllowed()) return;
  const exists = cmsConfig.categories.some((c) => c.id === category.id);
  cmsConfig = {
    ...cmsConfig,
    categories: exists
      ? cmsConfig.categories.map((c) => (c.id === category.id ? category : c))
      : [...cmsConfig.categories, category],
  };
  persistAndNotify(`ক্যাটাগরি সংরক্ষিত: ${category.name}`);
}

export function deleteCmsCategory(id: string) {
  if (!cmsWriteAllowed()) return;
  const found = cmsConfig.categories.find((c) => c.id === id);
  cmsConfig = { ...cmsConfig, categories: cmsConfig.categories.filter((c) => c.id !== id) };
  persistAndNotify(`ক্যাটাগরি মুছে ফেলা হয়েছে: ${found?.name ?? id}`);
}

export function addCmsTag(tag: string) {
  const clean = tag.trim();
  if (!cmsWriteAllowed() || !clean) return;
  if (cmsConfig.tags.includes(clean)) return;
  cmsConfig = { ...cmsConfig, tags: [...cmsConfig.tags, clean] };
  persistAndNotify(`ট্যাগ যুক্ত: ${clean}`);
}

export function deleteCmsTag(tag: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    tags: cmsConfig.tags.filter((t) => t !== tag),
    posts: cmsConfig.posts.map((p) => (p.tags?.includes(tag) ? { ...p, tags: p.tags.filter((t) => t !== tag) } : p)),
  };
  persistAndNotify(`ট্যাগ মুছে ফেলা হয়েছে: ${tag}`);
}

export function saveCmsAuthor(author: CmsAuthor) {
  if (!cmsWriteAllowed()) return;
  const exists = cmsConfig.authors.some((a) => a.id === author.id);
  cmsConfig = {
    ...cmsConfig,
    authors: exists
      ? cmsConfig.authors.map((a) => (a.id === author.id ? author : a))
      : [...cmsConfig.authors, author],
  };
  persistAndNotify(`লেখক সংরক্ষিত: ${author.name}`);
}

export function deleteCmsAuthor(id: string) {
  if (!cmsWriteAllowed()) return;
  const found = cmsConfig.authors.find((a) => a.id === id);
  cmsConfig = { ...cmsConfig, authors: cmsConfig.authors.filter((a) => a.id !== id) };
  persistAndNotify(`লেখক মুছে ফেলা হয়েছে: ${found?.name ?? id}`);
}

export function saveCmsSeries(series: CmsSeries) {
  if (!cmsWriteAllowed()) return;
  const exists = cmsConfig.series.some((s) => s.id === series.id);
  cmsConfig = {
    ...cmsConfig,
    series: exists ? cmsConfig.series.map((s) => (s.id === series.id ? series : s)) : [...cmsConfig.series, series],
  };
  persistAndNotify(`সিরিজ সংরক্ষিত: ${series.title}`);
}

export function deleteCmsSeries(id: string) {
  if (!cmsWriteAllowed()) return;
  const found = cmsConfig.series.find((s) => s.id === id);
  cmsConfig = { ...cmsConfig, series: cmsConfig.series.filter((s) => s.id !== id) };
  persistAndNotify(`সিরিজ মুছে ফেলা হয়েছে: ${found?.title ?? id}`);
}

export function saveCmsEpisode(seriesId: string, episode: CmsEpisode) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    series: cmsConfig.series.map((s) => {
      if (s.id !== seriesId) return s;
      const exists = s.episodes.some((e) => e.id === episode.id);
      return {
        ...s,
        episodes: exists ? s.episodes.map((e) => (e.id === episode.id ? episode : e)) : [...s.episodes, episode],
      };
    }),
  };
  persistAndNotify(`অডিও পর্ব সংরক্ষিত: ${episode.title}`);
}

export function deleteCmsEpisode(seriesId: string, episodeId: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    series: cmsConfig.series.map((s) =>
      s.id === seriesId ? { ...s, episodes: s.episodes.filter((e) => e.id !== episodeId) } : s
    ),
  };
  persistAndNotify('অডিও পর্ব মুছে ফেলা হয়েছে');
}

export function saveCmsPoem(poem: CmsPoem) {
  if (!cmsWriteAllowed()) return;
  const exists = cmsConfig.poems.some((p) => p.id === poem.id);
  cmsConfig = {
    ...cmsConfig,
    poems: exists ? cmsConfig.poems.map((p) => (p.id === poem.id ? poem : p)) : [poem, ...cmsConfig.poems],
  };
  persistAndNotify(`কবিতা সংরক্ষিত: ${poem.title}`);
}

export function deleteCmsPoem(id: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = { ...cmsConfig, poems: cmsConfig.poems.filter((p) => p.id !== id) };
  persistAndNotify('কবিতা মুছে ফেলা হয়েছে');
}

export function saveCmsPearl(pearl: CmsPearl) {
  if (!cmsWriteAllowed()) return;
  const exists = cmsConfig.pearls.some((p) => p.id === pearl.id);
  cmsConfig = {
    ...cmsConfig,
    pearls: exists ? cmsConfig.pearls.map((p) => (p.id === pearl.id ? pearl : p)) : [pearl, ...cmsConfig.pearls],
  };
  persistAndNotify(`মুক্তা সংরক্ষিত: ${pearl.text.slice(0, 24)}…`);
}

export function deleteCmsPearl(id: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = { ...cmsConfig, pearls: cmsConfig.pearls.filter((p) => p.id !== id) };
  persistAndNotify('মুক্তা মুছে ফেলা হয়েছে');
}

export function moderateCmsComment(id: string, status: CmsCommentStatus) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    comments: cmsConfig.comments.map((c) => (c.id === id ? { ...c, status } : c)),
  };
  const label = status === 'approved' ? 'অনুমোদিত' : status === 'flagged' ? 'ফ্ল্যাগড' : 'অপেক্ষমাণ';
  persistAndNotify(`মন্তব্য ${label}: ${id}`);
}

export function deleteCmsComment(id: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = { ...cmsConfig, comments: cmsConfig.comments.filter((c) => c.id !== id) };
  persistAndNotify('মন্তব্য মুছে ফেলা হয়েছে');
}

export function setCmsMessageStatus(id: string, status: CmsMessageStatus) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    messages: cmsConfig.messages.map((m) => (m.id === id ? { ...m, status } : m)),
  };
  persistAndNotify(`বার্তার অবস্থা হালনাগাদ: ${id}`);
}

export function deleteCmsMessage(id: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = { ...cmsConfig, messages: cmsConfig.messages.filter((m) => m.id !== id) };
  persistAndNotify('বার্তা মুছে ফেলা হয়েছে');
}

export function updateCmsSettings(patch: Partial<CmsSettings>) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = { ...cmsConfig, cmsSettings: { ...cmsConfig.cmsSettings, ...patch } };
  persistAndNotify('CMS সেটিংস হালনাগাদ হয়েছে');
}

export function updateDailyCards(patch: Partial<CmsConfig['dailyCards']>) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    dailyCards: {
      verse: { ...cmsConfig.dailyCards.verse, ...(patch.verse ?? {}) },
      hadith: { ...cmsConfig.dailyCards.hadith, ...(patch.hadith ?? {}) },
      dua: { ...cmsConfig.dailyCards.dua, ...(patch.dua ?? {}) },
    },
  };
  persistAndNotify('দৈনিক আয়াত, হাদিস ও দোয়া কার্ড আপডেট করা হয়েছে');
}

export function updateCmsLayout(patch: Partial<CmsConfig['layout']>) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    layout: {
      ...cmsConfig.layout,
      ...patch,
      sidebarToolsVisible: patch.sidebarToolsVisible
        ? { ...cmsConfig.layout.sidebarToolsVisible, ...patch.sidebarToolsVisible }
        : cmsConfig.layout.sidebarToolsVisible,
    },
  };
  persistAndNotify('সাইট লেআউট ও সেকশন সেটিংস হালনাগাদ করা হয়েছে');
}

export function addCmsMedia(label: string, url: string) {
  if (!cmsWriteAllowed()) return;
  const item: CmsMediaItem = {
    id: `m-${Date.now()}`,
    label: label.trim() || 'মিডিয়া ছবি',
    url: url.trim(),
    addedAt: todayISO(),
  };
  cmsConfig = { ...cmsConfig, media: [item, ...cmsConfig.media] };
  persistAndNotify(`নতুন মিডিয়া যুক্ত: ${item.label}`);
}

export function deleteCmsMedia(id: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = { ...cmsConfig, media: cmsConfig.media.filter((m) => m.id !== id) };
  persistAndNotify('মিডিয়া লাইব্রেরি থেকে ছবি মুছে ফেলা হয়েছে');
}

export function recordSignedInUser(email: string, displayName: string, provider: 'Google' | 'Gmail OTP') {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return;
  const exists = cmsConfig.users.some((u) => u.email.toLowerCase() === cleanEmail);
  if (exists) {
    cmsConfig = {
      ...cmsConfig,
      users: cmsConfig.users.map((u) =>
        u.email.toLowerCase() === cleanEmail ? { ...u, displayName: displayName || u.displayName, provider } : u
      ),
    };
  } else {
    cmsConfig = {
      ...cmsConfig,
      users: [
        {
          email: cleanEmail,
          displayName: displayName || cleanEmail.split('@')[0],
          provider,
          role: 'user',
          joinedAt: todayISO(),
        },
        ...cmsConfig.users,
      ],
    };
  }
  persistAndNotify(`ইউজার লগইন রেকর্ড: ${cleanEmail} (${provider})`);
}

export function removeCmsUser(email: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    users: cmsConfig.users.filter((u) => u.email.toLowerCase() !== email.trim().toLowerCase()),
  };
  persistAndNotify(`ইউজার তালিকা থেকে সরানো হয়েছে: ${email}`);
}

export function updateCmsSeo(patch: Partial<CmsConfig['seo']>) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = { ...cmsConfig, seo: { ...cmsConfig.seo, ...patch } };
  persistAndNotify('SEO মেটা সেটিংস আপডেট করা হয়েছে');
}

export function exportCmsJson(): string {
  return JSON.stringify(cmsConfig, null, 2);
}

export function importCmsJson(raw: string): boolean {
  if (!cmsWriteAllowed()) return false;
  try {
    const parsed = JSON.parse(raw) as Partial<CmsConfig>;
    if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.posts) && !parsed.layout)) {
      return false;
    }
    const defaults = createDefaultCmsConfig();
    cmsConfig = {
      posts: Array.isArray(parsed.posts) ? parsed.posts : defaults.posts,
      dailyCards: {
        verse: { ...defaults.dailyCards.verse, ...(parsed.dailyCards?.verse ?? {}) },
        hadith: { ...defaults.dailyCards.hadith, ...(parsed.dailyCards?.hadith ?? {}) },
        dua: { ...defaults.dailyCards.dua, ...(parsed.dailyCards?.dua ?? {}) },
      },
      layout: {
        ...defaults.layout,
        ...(parsed.layout ?? {}),
        navItems: Array.isArray(parsed.layout?.navItems) ? parsed.layout.navItems : defaults.layout.navItems,
        sidebarToolsVisible: {
          ...defaults.layout.sidebarToolsVisible,
          ...(parsed.layout?.sidebarToolsVisible ?? {}),
        },
        footerLinks: Array.isArray(parsed.layout?.footerLinks)
          ? parsed.layout.footerLinks
          : defaults.layout.footerLinks,
      },
      media: Array.isArray(parsed.media) ? parsed.media : defaults.media,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      tags: Array.isArray(parsed.tags) ? parsed.tags : defaults.tags,
      authors: Array.isArray(parsed.authors) ? parsed.authors : defaults.authors,
      series: Array.isArray(parsed.series) ? parsed.series : defaults.series,
      poems: Array.isArray(parsed.poems) ? parsed.poems : defaults.poems,
      pearls: Array.isArray(parsed.pearls) ? parsed.pearls : defaults.pearls,
      comments: Array.isArray(parsed.comments) ? parsed.comments : defaults.comments,
      messages: Array.isArray(parsed.messages) ? parsed.messages : defaults.messages,
      cmsSettings: { ...defaults.cmsSettings, ...(parsed.cmsSettings ?? {}) },
      users: Array.isArray(parsed.users) ? parsed.users : defaults.users,
      seo: { ...defaults.seo, ...(parsed.seo ?? {}) },
      tafsirOverrides: Array.isArray(parsed.tafsirOverrides) ? parsed.tafsirOverrides : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(0, 30) : defaults.activityLog,
    };
    persistAndNotify('JSON ব্যাকআপ থেকে CMS ডেটা পুনরুদ্ধার করা হয়েছে');
    return true;
  } catch {
    return false;
  }
}

export function getTafsirOverride(surahNumber: number, ayahNumber: number, tafsirId: string): CmsTafsirOverride | null {
  return (
    cmsConfig.tafsirOverrides.find(
      (o) => o.surahNumber === surahNumber && o.ayahNumber === ayahNumber && o.tafsirId === tafsirId
    ) ?? null
  );
}

export function saveTafsirOverride(entry: Omit<CmsTafsirOverride, 'id' | 'updatedAt'>): CmsTafsirOverride | null {
  if (!cmsWriteAllowed()) return null;
  const existing = cmsConfig.tafsirOverrides.find(
    (o) => o.surahNumber === entry.surahNumber && o.ayahNumber === entry.ayahNumber && o.tafsirId === entry.tafsirId
  );
  const record: CmsTafsirOverride = {
    id: existing?.id || `taf-${Date.now()}`,
    surahNumber: entry.surahNumber,
    ayahNumber: entry.ayahNumber,
    tafsirId: entry.tafsirId,
    contentHtml: entry.contentHtml,
    updatedAt: todayISO(),
  };
  cmsConfig = {
    ...cmsConfig,
    tafsirOverrides: existing
      ? cmsConfig.tafsirOverrides.map((o) => (o.id === existing.id ? record : o))
      : [record, ...cmsConfig.tafsirOverrides],
  };
  persistAndNotify(`তাফসির নোট সংরক্ষণ: সূরা ${entry.surahNumber}:${entry.ayahNumber}`);
  return record;
}

export function deleteTafsirOverride(id: string) {
  if (!cmsWriteAllowed()) return;
  cmsConfig = {
    ...cmsConfig,
    tafsirOverrides: cmsConfig.tafsirOverrides.filter((o) => o.id !== id),
  };
  persistAndNotify('কাস্টম তাফসির নোট মুছে ফেলা হয়েছে');
}

export function resetCmsConfig() {
  if (!cmsWriteAllowed()) return;
  cmsConfig = createDefaultCmsConfig();
  persistAndNotify('CMS ফ্যাক্টরি ডিফল্টে রিসেট করা হয়েছে');
}
