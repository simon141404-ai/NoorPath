import { getBiographyBySlug } from './biographiesService';
import { DUA_CATEGORIES } from '../data/duaHadithData';
import { HADITH_COLLECTIONS } from '../data/duaHadithData';
import { QURAN_META } from '../data/quranData';
import type { RouteMatch } from './router';

const SITE_NAME_BN = 'নূরপথ';
const SITE_NAME_EN = 'NoorPath';
const DEFAULT_DESCRIPTION_BN =
  'কুরআন, সহিহ হাদিস, নবী-রাসূল ও সাহাবিদের জীবনী, দোয়া-যিকির, নামাজ শিক্ষা ও দৈনন্দিন ইসলামী জ্ঞানের নির্ভরযোগ্য বাংলা প্ল্যাটফর্ম।';
const DEFAULT_DESCRIPTION_EN =
  'A Bengali-first Islamic learning platform for the Quran, authentic hadith, biographies, duas, and daily practice.';

const STATIC_TITLES: Record<string, { bn: string; en: string; descriptionBn?: string }> = {
  '': { bn: '', en: '', descriptionBn: DEFAULT_DESCRIPTION_BN },
  biographies: { bn: 'জীবনী', en: 'Biographies', descriptionBn: 'কুরআনে উল্লেখিত ২৫ জন নবী, সাহাবা, সাহাবিয়াত ও তাবেঈন-ইমামদের তথ্যসূত্রসহ জীবনী।' },
  quran: { bn: 'কুরআন', en: 'Quran', descriptionBn: '১১৪টি সূরা আরবি টেক্সট, বাংলা অনুবাদ, তাফসির ও তিলাওয়াতসহ।' },
  hadith: { bn: 'হাদিস', en: 'Hadith', descriptionBn: 'সহিহ বুখারি, সহিহ মুসলিমসহ নির্ভরযোগ্য হাদিস সংকলন ও ব্যাখ্যা।' },
  dua: { bn: 'দোয়া ও যিকির', en: 'Dua & Zikr', descriptionBn: 'সকাল-সন্ধ্যা, ঘুম, খাবার, সফর ও দৈনন্দিন প্রয়ােজনের মাসনুন দোয়া ও যিকির।' },
  seerah: { bn: 'সীরাত', en: 'Seerah', descriptionBn: 'রাসূলুল্লাহ ﷺ-এর পূর্ণাঙ্গ জীবনচরিত ও চরিত্র।' },
  history: { bn: 'ইতিহাস', en: 'History', descriptionBn: 'ইসলামের সমৃদ্ধ ইতিহাস, সভ্যতা ও ঐতিহাসিক ঘটনাবলি।' },
  library: { bn: 'লাইব্রেরি', en: 'Library', descriptionBn: 'ইসলামিক প্রবন্ধ, বই ও গবেষণা সংকলন।' },
  namaz: { bn: 'নামাজ শিক্ষা', en: 'Salah Guide', descriptionBn: 'ফজর থেকে এশা পর্যন্ত নামাজ শিক্ষা, ওয়াক্ত ও নিয়ম।' },
  wudu: { bn: 'ওযু', en: 'Wudu', descriptionBn: 'ওযুর সঠিক নিয়ম, ফরজ ও মাসআলা।' },
  ghusl: { bn: 'গোসল', en: 'Ghusl', descriptionBn: 'গোসলের ফরজ ও সুন্নাহ পদ্ধতি।' },
  tayammum: { bn: 'তায়াম্মুম', en: 'Tayammum', descriptionBn: 'তায়াম্মুমের নিয়ম ও বৈধতার শর্ত।' },
  mosques: { bn: 'মসজিদ', en: 'Mosques', descriptionBn: 'আপনার কাছাকাছি মসজিদ খুঁজুন, দূরত্ব, দিকনির্দেশনা ও যোগাযোগের তথ্যসহ।' },
  'prayer-times': { bn: 'নামাজের সময়', en: 'Prayer Times', descriptionBn: 'আপনার শহরের নির্ভুল নামাজের সময়সূচি।' },
  qibla: { bn: 'কিবলা', en: 'Qibla', descriptionBn: 'কিবলার দিক নির্ণয়।' },
  calendar: { bn: 'হিজরি ক্যালেন্ডার', en: 'Hijri Calendar', descriptionBn: 'হিজরি ও ইংরেজি তারিখ, রমজান ও ঈদের সময়।' },
  ramadan: { bn: 'রমজান', en: 'Ramadan', descriptionBn: 'রমজানের ফজিলত, সেহরি-ইফতার ও ইবাদত।' },
  tasbih: { bn: 'তাসবিহ', en: 'Tasbih', descriptionBn: 'ডিজিটাল তাসবিহ কাউন্টার ও জিকির।' },
  zakat: { bn: 'যাকাত', en: 'Zakat', descriptionBn: 'যাকাত ক্যালকুলেটর ও নিসাবের বিধান।' },
  hajj: { bn: 'হজ', en: 'Hajj', descriptionBn: 'হজের ধাপ, নিয়ম ও দোয়া।' },
  umrah: { bn: 'ওমরা', en: 'Umrah', descriptionBn: 'ওমরাহ পালনের পদ্ধতি ও দোয়া।' },
  names: { bn: 'আল্লাহর ৯৯টি নাম', en: '99 Names of Allah', descriptionBn: 'আসমাউল হুসনা — আল্লাহর ৯৯টি নাম ও অর্থ।' },
  course: { bn: 'ইসলামিক কোর্স', en: 'Islamic Course', descriptionBn: 'ধাপে ধাপে ইসলাম শেখার পাঠ্যক্রম।' },
  basics: { bn: 'ইসলামের মৌলিক বিষয়', en: 'Islamic Basics', descriptionBn: 'ঈমান, আকিদা ও ইসলামের পাঁচ স্তম্ভ।' },
  janazah: { bn: 'জানাজা', en: 'Janazah', descriptionBn: 'জানাজার নামাজ ও দাফনের নিয়ম।' },
  qurbani: { bn: 'কুরবানি', en: 'Qurbani', descriptionBn: 'কুরবানির বিধান ও মাসআলা।' },
  'productive-life': { bn: '৩০ দিনের প্ল্যান', en: '30-Day Plan', descriptionBn: '৩০ দিনে ইসলামী জীবন গঠনের পরিকল্পনা।' },
  bookmarks: { bn: 'সংরক্ষিত', en: 'Bookmarks', descriptionBn: 'আপনার সংরক্ষিত কনটেন্ট।' },
  search: { bn: 'অনুসন্ধান', en: 'Search', descriptionBn: 'সাইটের সব কনটেন্টে অনুসন্ধান।' },
  settings: { bn: 'সেটিংস', en: 'Settings', descriptionBn: 'থিম, ফন্ট ও ব্যক্তিগত পছন্দ।' },
  about: { bn: 'আমাদের সম্পর্কে', en: 'About', descriptionBn: 'নূরপথ সম্পর্কে জানুন।' },
  sources: { bn: 'তথ্যসূত্র', en: 'Sources', descriptionBn: 'আমাদের কনটেন্টের উৎস ও পদ্ধতি।' },
  privacy: { bn: 'গোপনীয়তা নীতি', en: 'Privacy Policy' },
  terms: { bn: 'শর্তাবলী', en: 'Terms' },
  contact: { bn: 'যোগাযোগ', en: 'Contact', descriptionBn: 'আমাদের সাথে যোগাযোগ করুন।' },
  admin: { bn: 'এডিটোরিয়াল CMS', en: 'Editorial CMS' },
};

export function buildPageTitle(route: RouteMatch, lang: 'bn' | 'en' = 'bn'): string {
  const site = lang === 'bn' ? SITE_NAME_BN : SITE_NAME_EN;
  const [first, second] = route.segments;
  if (!first) return site;

  let label = '';
  if (first === 'biography' && second) {
    const bio = getBiographyBySlug(second);
    label = bio ? (lang === 'bn' ? bio.nameBn : bio.nameEn) : STATIC_TITLES.biographies[lang];
  } else if (first === 'biographies' && second) {
    const sub: Record<string, string> = {
      prophets: lang === 'bn' ? 'নবী ও রাসূল' : 'Prophets',
      sahaba: lang === 'bn' ? 'সাহাবা' : 'Sahaba',
      sahabiyat: lang === 'bn' ? 'সাহাবিয়াত' : 'Sahabiyat',
      scholars: lang === 'bn' ? 'তাবেঈন ও ইমাম' : 'Scholars',
    };
    label = sub[second] ?? STATIC_TITLES.biographies[lang];
  } else if (first === 'quran' && second && second !== 'guide') {
    const meta = QURAN_META.find((s) => s.number === Number(second));
    label = meta ? (lang === 'bn' ? meta.nameBn : meta.nameEn) : STATIC_TITLES.quran[lang];
  } else if (first === 'hadith' && second) {
    const col = HADITH_COLLECTIONS.find((c) => c.slug === second);
    label = col ? (lang === 'bn' ? col.titleBn : col.titleEn) : STATIC_TITLES.hadith[lang];
  } else if (first === 'dua' && second) {
    const cat = DUA_CATEGORIES.find((c) => c.slug === second);
    label = cat ? (lang === 'bn' ? cat.titleBn : cat.titleEn) : STATIC_TITLES.dua[lang];
  } else {
    label = STATIC_TITLES[first]?.[lang] ?? '';
  }

  return label ? `${site} • ${label}` : site;
}

export function buildPageDescription(route: RouteMatch, lang: 'bn' | 'en' = 'bn'): string {
  const first = route.segments[0] ?? '';
  const custom = STATIC_TITLES[first]?.descriptionBn;
  if (lang === 'bn') return custom ?? DEFAULT_DESCRIPTION_BN;
  return DEFAULT_DESCRIPTION_EN;
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

/**
 * The CMS route must not announce itself to visitors: without a live admin session
 * it falls back to the plain site title and description.
 */
export function buildPageMeta(
  route: RouteMatch,
  lang: 'bn' | 'en' = 'bn',
  adminAuthorized = false,
): { title: string; description: string } {
  const anonymousAdmin = route.segments[0] === 'admin' && !adminAuthorized;
  if (anonymousAdmin) {
    const publicRoute: RouteMatch = { ...route, segments: [] };
    return { title: buildPageTitle(publicRoute, lang), description: buildPageDescription(publicRoute, lang) };
  }
  return { title: buildPageTitle(route, lang), description: buildPageDescription(route, lang) };
}

export function applyRouteMeta(route: RouteMatch, lang: 'bn' | 'en' = 'bn', adminAuthorized = false) {
  if (typeof document === 'undefined') return;
  const { title, description } = buildPageMeta(route, lang, adminAuthorized);
  document.title = title;
  document.documentElement.lang = lang;

  upsertMeta('meta[name="description"]', { name: 'description', content: description });
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });

  const path = route.path || '/';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const url = `${origin}${path}`;
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: url });

  const upsertAlternate = (hreflang: string, href: string) => {
    const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
    let link = document.head.querySelector(selector) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hreflang;
      document.head.appendChild(link);
    }
    link.href = href;
  };
  ['bn', 'en', 'x-default'].forEach((code) => upsertAlternate(code, url));

  upsertRouteJsonLd(route, url, title, description);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}

const JSONLD_ID = 'np-route-jsonld';

/** Structured data for search engines: breadcrumbs plus Article/CollectionPage. */
function upsertRouteJsonLd(route: RouteMatch, url: string, title: string, description: string) {
  const [first, second] = route.segments;
  const siteName = 'নূরপথ (NoorPath)';
  const crumbs: Array<{ name: string; item: string }> = [{ name: siteName, item: `${window.location.origin}/` }];
  if (first) {
    const firstLabel = STATIC_TITLES[first]?.bn ?? first;
    crumbs.push({ name: firstLabel, item: `${window.location.origin}/${first}` });
  }
  let pageType: Record<string, unknown> = { '@type': 'WebPage' };
  if (first === 'quran' && second) {
    const meta = QURAN_META.find((s) => s.number === Number(second));
    if (meta) {
      crumbs.push({ name: `সূরা ${meta.nameBn}`, item: url });
      pageType = {
        '@type': 'Article',
        headline: `সূরা ${meta.nameBn} — আরবি, বাংলা অনুবাদ ও তাফসির`,
        inLanguage: 'bn',
        about: {
          '@type': 'Book',
          name: 'আল-কুরআন',
          alternateName: 'The Holy Quran',
          bookEdition: 'উসমানি লিপি',
        },
        isPartOf: { '@type': 'Book', name: 'আল-কুরআন' },
        position: meta.number,
        numberOfPages: meta.ayahCount,
      };
    }
  } else if (first === 'quran') {
    pageType = { '@type': 'CollectionPage', about: { '@type': 'Book', name: 'আল-কুরআন' } };
  }

  const payload = {
    '@context': 'https://schema.org',
    '@graph': [
      { ...pageType, name: title, description, url, inLanguage: 'bn' },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          item: c.item,
        })),
      },
    ],
  };

  let script = document.getElementById(JSONLD_ID) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = JSONLD_ID;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}
