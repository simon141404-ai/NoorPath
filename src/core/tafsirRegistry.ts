/**
 * Global Tafsir registry.
 *
 * Local (featured) editions are always available and are listed first. Everything else is
 * discovered at runtime from Quran.com API v4 and Al-Quran Cloud, deduplicated against the
 * local set and cached in localStorage so the picker opens instantly on later visits.
 */

export type TafsirLanguage = 'bn' | 'en' | 'ar' | 'ur' | 'ru' | 'ku' | 'id' | 'tr' | 'other';
export type TafsirProvider = 'quran_com' | 'alquran_cloud' | 'jalalayn_cdn';

export interface TafsirEdition {
  id: string;
  nameBn: string;
  nameEn: string;
  authorBn: string;
  authorEn: string;
  language: TafsirLanguage;
  provider: TafsirProvider;
  /** Quran.com resource id. */
  resourceId?: number;
  /** Al-Quran Cloud edition identifier, e.g. `ar.jalalayn`. */
  editionId?: string;
  featured: boolean;
  /** `local` = shipped with the app (still fetched remotely when needed), `online` = discovered. */
  source: 'local' | 'online';
}

export interface LanguageGroup {
  code: 'bn' | 'ar' | 'en' | 'ur' | 'other';
  labelBn: string;
  labelEn: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_GROUPS: LanguageGroup[] = [
  { code: 'bn', labelBn: 'বাংলা', labelEn: 'Bengali', nativeLabel: 'বাংলা', dir: 'ltr' },
  { code: 'ar', labelBn: 'আরবি', labelEn: 'Arabic', nativeLabel: 'العربية', dir: 'rtl' },
  { code: 'en', labelBn: 'ইংরেজি', labelEn: 'English', nativeLabel: 'English', dir: 'ltr' },
  { code: 'ur', labelBn: 'উর্দু', labelEn: 'Urdu', nativeLabel: 'اردو', dir: 'rtl' },
  { code: 'other', labelBn: 'অন্যান্য ভাষা', labelEn: 'Other languages', nativeLabel: 'Others', dir: 'ltr' },
];

export function groupOf(language: TafsirLanguage): LanguageGroup['code'] {
  return language === 'bn' || language === 'ar' || language === 'en' || language === 'ur' ? language : 'other';
}

export function groupDir(group: LanguageGroup['code']): 'ltr' | 'rtl' {
  return LANGUAGE_GROUPS.find((g) => g.code === group)?.dir ?? 'ltr';
}

export function languageLabel(language: TafsirLanguage, lang: 'bn' | 'en'): string {
  const group = groupOf(language);
  const meta = LANGUAGE_GROUPS.find((g) => g.code === group)!;
  const base = lang === 'bn' ? meta.labelBn : meta.labelEn;
  const specific: Record<string, { bn: string; en: string }> = {
    ru: { bn: 'রুশ', en: 'Russian' },
    ku: { bn: 'কুর্দি', en: 'Kurdish' },
    id: { bn: 'ইন্দোনেশীয়', en: 'Indonesian' },
    tr: { bn: 'তুর্কি', en: 'Turkish' },
  };
  return specific[language] ? specific[language][lang] : base;
}

/** Editions that ship with NoorPath — always listed first, never removed by discovery. */
export const FEATURED_EDITIONS: TafsirEdition[] = [
  {
    id: 'abu-bakr-zakaria',
    nameBn: 'তাফসির আবুবকর জাকারিয়া',
    nameEn: 'Tafsir Abu Bakr Zakaria',
    authorBn: 'ড. আবু বকর মুহাম্মাদ যাকারিয়া (কিং ফাহাদ কমপ্লেক্স)',
    authorEn: 'Dr. Abu Bakr Muhammad Zakaria (King Fahd Complex)',
    language: 'bn',
    provider: 'quran_com',
    resourceId: 166,
    featured: true,
    source: 'local',
  },
  {
    id: 'ibn-kathir',
    nameBn: 'তাফসির ইবনে কাসির',
    nameEn: 'Tafsir Ibn Kathir (Bengali)',
    authorBn: 'হাফেজ ইবনে কাসির (রহ.) — তাওহীদ পাবলিকেশন',
    authorEn: 'Hafiz Ibn Kathir — Tawheed Publication',
    language: 'bn',
    provider: 'quran_com',
    resourceId: 164,
    featured: true,
    source: 'local',
  },
  {
    id: 'ahsanul-bayaan',
    nameBn: 'তাফসিরে আহসানুল বায়ান',
    nameEn: 'Tafsir Ahsanul Bayan',
    authorBn: 'বায়ান ফাউন্ডেশন',
    authorEn: 'Bayaan Foundation',
    language: 'bn',
    provider: 'quran_com',
    resourceId: 165,
    featured: true,
    source: 'local',
  },
  {
    id: 'fathul-majid',
    nameBn: 'তাফসির ফাতহুল মাজিদ',
    nameEn: 'Tafsir Fathul Majid',
    authorBn: 'শায়খ আব্দুর রহমান ইবনে হাসান আলুশ শায়খ',
    authorEn: 'AbdulRahman bin Hasan Al Alshaikh',
    language: 'bn',
    provider: 'quran_com',
    resourceId: 381,
    featured: true,
    source: 'local',
  },
  {
    id: 'maarif-ul-quran',
    nameBn: "তাফসির মা'আরিফুল কুরআন",
    nameEn: "Ma'ariful Quran",
    authorBn: 'মুফতি মুহাম্মাদ শফি (রহ.)',
    authorEn: 'Mufti Muhammad Shafi',
    language: 'en',
    provider: 'quran_com',
    resourceId: 168,
    featured: true,
    source: 'local',
  },
  {
    id: 'al-jalalayn',
    nameBn: 'তাফসিরে জালালাইন',
    nameEn: 'Tafsir Al-Jalalayn',
    authorBn: 'ইমাম জালালুদ্দীন মাহাল্লী ও সুয়ূতী (রহ.)',
    authorEn: 'Imam Jalal al-Din al-Mahalli & al-Suyuti',
    language: 'en',
    provider: 'jalalayn_cdn',
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-jalalayn',
    nameBn: 'তাফসিরে জালালাইন (আরবি)',
    nameEn: 'Tafsir al-Jalalayn (Arabic)',
    authorBn: 'ইমাম জালালুদ্দীন মাহাল্লী ও সুয়ূতী (রহ.)',
    authorEn: 'Imam al-Mahalli & al-Suyuti',
    language: 'ar',
    provider: 'alquran_cloud',
    editionId: 'ar.jalalayn',
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-ibn-abbas',
    nameBn: 'তানভীরুল মিকবাস (ইবনে আব্বাস)',
    nameEn: 'Tanwir al-Miqbas (Ibn Abbas)',
    authorBn: 'ইবনে আব্বাস (রা.)-এর প্রতি সম্পৃক্ত',
    authorEn: 'Attributed to Ibn Abbas',
    language: 'ar',
    provider: 'alquran_cloud',
    editionId: 'ar.miqbas',
    featured: true,
    source: 'local',
  },
  {
    id: 'en-ibn-kathir',
    nameBn: 'তাফসির ইবনে কাসির (সংক্ষিপ্ত, ইংরেজি)',
    nameEn: 'Ibn Kathir (Abridged)',
    authorBn: 'হাফেজ ইবনে কাসির (রহ.)',
    authorEn: 'Hafiz Ibn Kathir',
    language: 'en',
    provider: 'quran_com',
    resourceId: 169,
    featured: true,
    source: 'local',
  },
  {
    id: 'tazkirul-quran',
    nameBn: 'তাযকিরুল কুরআন (ইংরেজি)',
    nameEn: 'Tazkirul Quran',
    authorBn: 'মাওলানা ওয়াহিদুদ্দিন খান',
    authorEn: 'Maulana Wahiduddin Khan',
    language: 'en',
    provider: 'quran_com',
    resourceId: 817,
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-tabari',
    nameBn: 'তাফসির আত-তাবারী (জামিউল বায়ান)',
    nameEn: 'Tafsir al-Tabari',
    authorBn: 'ইমাম ইবনে জারীর আত-তাবারী (রহ.)',
    authorEn: 'Imam Ibn Jarir al-Tabari',
    language: 'ar',
    provider: 'quran_com',
    resourceId: 15,
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-qurtubi',
    nameBn: 'তাফসির আল-কুরতুবী',
    nameEn: 'Tafsir al-Qurtubi',
    authorBn: 'ইমাম আল-কুরতুবী (রহ.)',
    authorEn: 'Imam al-Qurtubi',
    language: 'ar',
    provider: 'quran_com',
    resourceId: 90,
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-baghawi',
    nameBn: 'তাফসির আল-বাগাবী (মাআলিমুত তানযীল)',
    nameEn: "Tafsir al-Baghawi (Ma'alim at-Tanzil)",
    authorBn: 'ইমাম আল-বাগাবী (রহ.)',
    authorEn: 'Imam al-Baghawi',
    language: 'ar',
    provider: 'quran_com',
    resourceId: 94,
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-muyassar',
    nameBn: 'তাফসির মুয়াসসার',
    nameEn: 'Tafsir al-Muyassar',
    authorBn: 'কিং ফাহাদ কুরআন কমপ্লেক্সের সংকলন',
    authorEn: 'King Fahd Quran Complex',
    language: 'ar',
    provider: 'quran_com',
    resourceId: 16,
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-saddi',
    nameBn: 'তাফসির আস-সাদী (তাইসীরুল কারীম)',
    nameEn: "Tafsir al-Sa'di",
    authorBn: 'শায়খ আব্দুর রহমান আস-সাদী (রহ.)',
    authorEn: "Shaykh Abd al-Rahman al-Sa'di",
    language: 'ar',
    provider: 'quran_com',
    resourceId: 91,
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-ibn-kathir',
    nameBn: 'তাফসির ইবনে কাসির (আরবি)',
    nameEn: 'Tafsir Ibn Kathir (Arabic)',
    authorBn: 'হাফেজ ইবনে কাসির (রহ.)',
    authorEn: 'Hafiz Ibn Kathir',
    language: 'ar',
    provider: 'quran_com',
    resourceId: 14,
    featured: true,
    source: 'local',
  },
  {
    id: 'ar-wasit',
    nameBn: 'তাফসির আল-ওয়াসীত (তানতাবী)',
    nameEn: 'Al-Tafsir al-Wasit (Tantawi)',
    authorBn: 'শায়খ মুহাম্মাদ সাইয়িদ তানতাবী (রহ.)',
    authorEn: 'Shaykh Muhammad Sayyid Tantawi',
    language: 'ar',
    provider: 'quran_com',
    resourceId: 93,
    featured: true,
    source: 'local',
  },
  {
    id: 'ur-bayan-ul-quran',
    nameBn: 'বয়ানুল কুরআন (উর্দু)',
    nameEn: 'Bayan ul Quran',
    authorBn: 'ড. ইসরার আহমদ (রহ.)',
    authorEn: 'Dr. Israr Ahmad',
    language: 'ur',
    provider: 'quran_com',
    resourceId: 159,
    featured: true,
    source: 'local',
  },
  {
    id: 'ur-ibn-kathir',
    nameBn: 'তাফসির ইবনে কাসির (উর্দু)',
    nameEn: 'Tafsir Ibn Kathir (Urdu)',
    authorBn: 'হাফেজ ইবনে কাসির (রহ.)',
    authorEn: 'Hafiz Ibn Kathir',
    language: 'ur',
    provider: 'quran_com',
    resourceId: 160,
    featured: true,
    source: 'local',
  },
  {
    id: 'ru-saddi',
    nameBn: 'তাফসির আস-সাদি (রুশ)',
    nameEn: "Al-Sa'di Tafsir (Russian)",
    authorBn: 'শায়খ আব্দুর রহমান আস-সাদী (রহ.)',
    authorEn: "Shaykh Abd al-Rahman al-Sa'di",
    language: 'ru',
    provider: 'quran_com',
    resourceId: 170,
    featured: true,
    source: 'local',
  },
  {
    id: 'ku-rebar',
    nameBn: 'রেবার কুর্দি তাফসির',
    nameEn: 'Rebar Kurdish Tafsir',
    authorBn: 'রেবার পাবলিকেশন',
    authorEn: 'Rebar Publication',
    language: 'ku',
    provider: 'quran_com',
    resourceId: 804,
    featured: true,
    source: 'local',
  },
];

const REGISTRY_KEY = 'noorpath_tafsir_registry_v2';
const REGISTRY_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface RegistryCache {
  savedAt: number;
  editions: TafsirEdition[];
}

const memory: { editions: TafsirEdition[] | null; loadedAt: number; inflight: Promise<TafsirEdition[]> | null } = {
  editions: null,
  loadedAt: 0,
  inflight: null,
};

function readCache(): RegistryCache | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RegistryCache;
    if (!Array.isArray(parsed?.editions)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(editions: TafsirEdition[]) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify({ savedAt: Date.now(), editions }));
  } catch {
    // storage full — the in-memory copy still works for this session
  }
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/tafsir|tafseer|tafsīr|tajsir|tafseer|commentary|quran|qur'an|qur’an/g, '')
    .replace(/[^a-z0-9\u0600-\u06FF\u0980-\u09FF]+/g, '')
    .trim();
}

function mapQuranComLanguage(name: string): TafsirLanguage {
  const n = name.toLowerCase();
  if (n.includes('bengali')) return 'bn';
  if (n.includes('arabic')) return 'ar';
  if (n.includes('english')) return 'en';
  if (n.includes('urdu')) return 'ur';
  if (n.includes('russian')) return 'ru';
  if (n.includes('kurdish')) return 'ku';
  if (n.includes('indonesian')) return 'id';
  if (n.includes('turkish')) return 'tr';
  return 'other';
}

function mapCloudLanguage(code: string): TafsirLanguage {
  switch (code.toLowerCase()) {
    case 'ar':
      return 'ar';
    case 'en':
      return 'en';
    case 'bn':
      return 'bn';
    case 'ur':
      return 'ur';
    case 'ru':
      return 'ru';
    default:
      return 'other';
  }
}

interface QuranComResource {
  id: number;
  name: string;
  author_name?: string;
  slug?: string;
  language_name?: string;
  translated_name?: { name?: string; language_name?: string };
}

interface CloudEdition {
  identifier: string;
  language: string;
  englishName: string;
  name: string;
  type?: string;
  format?: string;
}

async function fetchJson<T>(url: string, timeoutMs = 9000): Promise<T | null> {
  if (typeof fetch === 'undefined') return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function toEditionFromQuranCom(t: QuranComResource): TafsirEdition {
  const translated = t.translated_name?.name?.trim();
  const isBengaliTranslated = t.translated_name?.language_name === 'bengali';
  const nameEn = t.name.trim();
  const nameBn = isBengaliTranslated && translated ? translated : nameEn;
  return {
    id: `quran-com-${t.id}`,
    nameBn,
    nameEn,
    authorBn: (t.author_name ?? 'অজ্ঞাত').trim(),
    authorEn: (t.author_name ?? 'Unknown').trim(),
    language: mapQuranComLanguage(t.language_name ?? ''),
    provider: 'quran_com',
    resourceId: t.id,
    featured: false,
    source: 'online',
  };
}

function toEditionFromCloud(e: CloudEdition): TafsirEdition {
  return {
    id: `alquran-cloud-${e.identifier}`,
    nameBn: e.name || e.englishName,
    nameEn: e.englishName || e.name,
    authorBn: e.englishName || e.name,
    authorEn: e.englishName || e.name,
    language: mapCloudLanguage(e.language),
    provider: 'alquran_cloud',
    editionId: e.identifier,
    featured: false,
    source: 'online',
  };
}

function dedupe(editions: TafsirEdition[]): TafsirEdition[] {
  const seenProviderKeys = new Set<string>();
  const seenNames = new Set<string>();
  const out: TafsirEdition[] = [];
  for (const edition of editions) {
    const providerKey = `${edition.provider}:${edition.resourceId ?? edition.editionId ?? edition.id}`;
    const nameKey = `${edition.language}:${normalizeName(edition.nameEn)}`;
    if (seenProviderKeys.has(providerKey)) continue;
    if (normalizeName(edition.nameEn) && seenNames.has(nameKey)) continue;
    seenProviderKeys.add(providerKey);
    if (normalizeName(edition.nameEn)) seenNames.add(nameKey);
    out.push(edition);
  }
  return out;
}

export function getFeaturedEditions(): TafsirEdition[] {
  return FEATURED_EDITIONS;
}

/** Featured editions plus whatever discovery has cached so far (never throws). */
export function getEditions(): TafsirEdition[] {
  if (memory.editions) return memory.editions;
  const cached = readCache();
  if (cached) {
    memory.editions = dedupe([...FEATURED_EDITIONS, ...cached.editions.filter((e) => !e.featured)]);
    memory.loadedAt = cached.savedAt;
    return memory.editions;
  }
  return FEATURED_EDITIONS;
}

export function findEdition(id: string): TafsirEdition {
  return getEditions().find((e) => e.id === id) ?? FEATURED_EDITIONS[0];
}

export function isRegistryStale(): boolean {
  return Date.now() - memory.loadedAt > REGISTRY_TTL_MS;
}

/** Fetch the worldwide catalogue. Network failures keep the current list untouched. */
export async function loadEditionCatalog(force = false): Promise<TafsirEdition[]> {
  if (!force && memory.editions && !isRegistryStale()) return memory.editions;
  if (memory.inflight) return memory.inflight;

  memory.inflight = (async () => {
    const [quranCom, cloud] = await Promise.all([
      fetchJson<{ tafsirs: QuranComResource[] }>('https://api.quran.com/api/v4/resources/tafsirs'),
      fetchJson<{ data: CloudEdition[] }>('https://api.alquran.cloud/v1/edition?format=text&type=tafsir'),
    ]);

    const discovered: TafsirEdition[] = [];
    for (const t of quranCom?.tafsirs ?? []) discovered.push(toEditionFromQuranCom(t));
    for (const e of cloud?.data ?? []) discovered.push(toEditionFromCloud(e));

    if (discovered.length === 0) {
      memory.editions = getEditions();
      return memory.editions;
    }

    const merged = dedupe([...FEATURED_EDITIONS, ...discovered]);
    memory.editions = merged;
    memory.loadedAt = Date.now();
    writeCache(merged.filter((e) => !e.featured));
    return merged;
  })();

  try {
    return await memory.inflight;
  } finally {
    memory.inflight = null;
  }
}

/** Clear the cached catalogue (used by tests and the admin refresh action). */
export function resetEditionCatalog() {
  memory.editions = null;
  memory.loadedAt = 0;
  memory.inflight = null;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(REGISTRY_KEY);
    } catch {
      // ignore
    }
  }
}

export interface EditionGroup {
  code: LanguageGroup['code'];
  labelBn: string;
  labelEn: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  editions: TafsirEdition[];
}

/** Group editions by language, featured block first, preserving a stable order. */
export function groupEditions(editions: TafsirEdition[], query = ''): { featured: TafsirEdition[]; groups: EditionGroup[] } {
  const q = query.trim().toLowerCase();
  const matches = (e: TafsirEdition) =>
    !q ||
    e.nameBn.toLowerCase().includes(q) ||
    e.nameEn.toLowerCase().includes(q) ||
    e.authorBn.toLowerCase().includes(q) ||
    e.authorEn.toLowerCase().includes(q);

  const filtered = editions.filter(matches);
  const featured = filtered.filter((e) => e.featured);
  const groups = LANGUAGE_GROUPS.map((group) => ({
    code: group.code,
    labelBn: group.labelBn,
    labelEn: group.labelEn,
    nativeLabel: group.nativeLabel,
    dir: group.dir,
    editions: filtered.filter((e) => !e.featured && groupOf(e.language) === group.code),
  })).filter((g) => g.editions.length > 0);
  return { featured, groups };
}
