import { TASBIH_PRESETS } from '../constants';
import type {
  AdminContentRecord,
  AppPreferences,
  AppState,
  BookmarkItem,
  ContentWorkflowStatus,
  CorrectionReport,
  CourseQuizScore,
  DailyWorshipLog,
  Day30CheckItem,
  EncyclopediaArticle,
  EncyclopediaCategory,
} from '../types';
import { setHour12Format, todayISO } from './calculations';
import { QURAN_META } from '../data/quranData';
import { buildThemeTokens, getPreset, prefersDarkScheme, resolvePresetId } from './themes';

const STORAGE_KEY = 'noorpath_app_state_v1';

export const DEFAULT_ADMIN_QUEUE: AdminContentRecord[] = [
  {
    id: 'adm-1',
    titleBn: 'ফজরের নামাজের পূর্ণাঙ্গ নিয়ম',
    titleEn: 'Complete Fajr Prayer Guide',
    contentType: 'namaz',
    sourceCitation: 'Sahih al-Bukhari & Classical Hanafi/Shafi’i Manuals (Pending local scholar sign-off)',
    status: 'published',
    updatedAt: '2026-12-20',
    reviewerNote: 'বর্ণিত রাকাত ও দোয়াসমূহ প্রাথমিক যাচাই সম্পন্ন।',
  },
  {
    id: 'adm-2',
    titleBn: 'সকাল ও সন্ধ্যার জিকির সংকলন',
    titleEn: 'Morning & Evening Adhkar Collection',
    contentType: 'dua',
    sourceCitation: 'Hisn al-Muslim — verified reference edition required',
    status: 'approved',
    updatedAt: '2026-12-22',
    reviewerNote: 'আরবি হরকত ও বাংলা উচ্চারণ সম্পাদনা সম্পন্ন।',
  },
  {
    id: 'adm-3',
    titleBn: 'তায়াম্মুমের বিস্তারিত মাসআলা',
    titleEn: 'Detailed Rulings of Tayammum',
    contentType: 'purification',
    sourceCitation: 'Surah Al-Ma’idah 5:6; classical fiqh references',
    status: 'religious_review',
    updatedAt: '2026-12-24',
    reviewerNote: 'মুফতি/আলেম পর্যালোচনার অপেক্ষায়।',
  },
  {
    id: 'adm-4',
    titleBn: 'সহিহ মুসলিম — ঈমান অধ্যায় (বাংলা অনুবাদ)',
    titleEn: 'Sahih Muslim — Book of Faith (Bengali Translation)',
    contentType: 'hadith',
    sourceCitation: 'Licensed Bengali translation pending import',
    status: 'editorial_review',
    updatedAt: '2026-12-25',
    reviewerNote: 'প্রুফরিডিং ও সোর্স এডিশন মিলিয়ে দেখা হচ্ছে।',
  },
  {
    id: 'adm-5',
    titleBn: 'সূরা আল-বাকারা পূর্ণ বাংলা তাফসীর',
    titleEn: 'Surah Al-Baqarah Bengali Tafsir Draft',
    contentType: 'quran',
    sourceCitation: 'Awaiting licensed Tafsir agreement',
    status: 'draft',
    updatedAt: '2026-12-27',
    reviewerNote: 'প্রকাশের পূর্বে লাইসেন্স ও আলেম অনুমোদন বাধ্যতামূলক।',
  },
];

export function createDefaultPrefs(): AppPreferences {
  return {
    language: 'bn',
    theme: 'light',
    themePreset: 'mint',
    autoTheme: false,
    readerFont: 'hind',
    readerScale: 100,
    readerLeading: 1.75,
    cityId: 'dhaka',
    asrMethod: 'hanafi',
    calcMethod: 'karachi',
    prayerOffsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    sehriMarginMinutes: 0,
    ramadanStartISO: '2027-02-08',
    arabicFontSize: 28,
    wordByWord: false,
    wbwLang: 'both',
    depthTier: 'basic',
    azanAlerts: {
      fajr: true,
      dhuhr: false,
      asr: false,
      maghrib: true,
      isha: false,
    },
    islamicReminders: {},
    tasbihTarget: 33,
    tasbihPresetId: 'subhanallah',
    lastReadSurah: 1,
    lastReadAyah: 1,
    quranReadAyahs: {},
    quranStarted: false,
    surahProgress: {},
    readingSeconds: 0,
    lastTafsirId: 'abu-bakr-zakaria',
    lastTafsirSurah: 1,
    lastTafsirAyah: 1,
    memorizeMode: false,
    printWithWbw: false,
    khatmStartISO: null,
    khatmJuzDone: [],
    timeFormat: '12h',
    sistersMode: false,
    excusedDays: [],
    adhanVoice: 'sample-1',
  };
}

export function createDefaultWorshipLog(date = todayISO()): DailyWorshipLog {
  return {
    dateISO: date,
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
    quranRead: false,
    dhikrDone: false,
  };
}

export function createDefaultState(): AppState {
  return {
    prefs: createDefaultPrefs(),
    bookmarks: [],
    completedLessons: [],
    completedHajjChecks: [],
    courseCompletedIds: [],
    courseLastLesson: undefined,
    courseQuizScores: {},
    recentVisits: [],
    recentSearches: [],
    tasbihCounts: {},
    worshipLog: createDefaultWorshipLog(),
    worshipHistory: {},
    day30Plan: {},
    adminQueue: DEFAULT_ADMIN_QUEUE.map((r) => ({ ...r })),
    customArticles: [],
    articleOverrides: {},
    customCategories: [],
    correctionReports: [],
    ayahNotes: {},
  };
}

export const WORKFLOW_ORDER: ContentWorkflowStatus[] = [
  'draft',
  'editorial_review',
  'religious_review',
  'approved',
  'published',
];

export function getNextWorkflowStatus(current: ContentWorkflowStatus): ContentWorkflowStatus | null {
  const idx = WORKFLOW_ORDER.indexOf(current);
  if (idx === -1 || idx >= WORKFLOW_ORDER.length - 1) return null;
  return WORKFLOW_ORDER[idx + 1];
}

export function getPrevWorkflowStatus(current: ContentWorkflowStatus): ContentWorkflowStatus | null {
  const idx = WORKFLOW_ORDER.indexOf(current);
  if (idx <= 0) return null;
  return WORKFLOW_ORDER[idx - 1];
}

export function countWorshipProgress(log: DailyWorshipLog): { completed: number; total: number; percent: number } {
  const flags = [log.fajr, log.dhuhr, log.asr, log.maghrib, log.isha, log.quranRead, log.dhikrDone];
  const completed = flags.filter(Boolean).length;
  return { completed, total: flags.length, percent: Math.round((completed / flags.length) * 100) };
}

export function toggleBookmarkInList(list: BookmarkItem[], item: Omit<BookmarkItem, 'savedAt'>): { list: BookmarkItem[]; added: boolean } {
  const exists = list.some((b) => b.type === item.type && b.key === item.key);
  if (exists) {
    return {
      list: list.filter((b) => !(b.type === item.type && b.key === item.key)),
      added: false,
    };
  }
  return {
    list: [{ ...item, savedAt: new Date().toISOString() }, ...list],
    added: true,
  };
}

let state: AppState = createDefaultState();
const listeners = new Set<() => void>();

export function loadState(): AppState {
  if (typeof localStorage === 'undefined') return state;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return state;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createDefaultState();
    const today = todayISO();
    state = {
      prefs: {
        ...defaults.prefs,
        ...(parsed.prefs ?? {}),
        prayerOffsets: {
          ...defaults.prefs.prayerOffsets,
          ...(parsed.prefs?.prayerOffsets ?? {}),
        },
        azanAlerts: {
          ...defaults.prefs.azanAlerts,
          ...(parsed.prefs?.azanAlerts ?? {}),
        },
        islamicReminders:
          parsed.prefs?.islamicReminders && typeof parsed.prefs.islamicReminders === 'object'
            ? parsed.prefs.islamicReminders
            : {},
      },
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      completedHajjChecks: Array.isArray(parsed.completedHajjChecks) ? parsed.completedHajjChecks : [],
      courseCompletedIds: Array.isArray(parsed.courseCompletedIds) ? parsed.courseCompletedIds : [],
      courseLastLesson:
        parsed.courseLastLesson &&
        typeof parsed.courseLastLesson === 'object' &&
        typeof parsed.courseLastLesson.moduleSlug === 'string' &&
        typeof parsed.courseLastLesson.lessonSlug === 'string'
          ? parsed.courseLastLesson
          : undefined,
      courseQuizScores:
        parsed.courseQuizScores && typeof parsed.courseQuizScores === 'object' ? parsed.courseQuizScores : {},
      recentVisits: Array.isArray(parsed.recentVisits) ? parsed.recentVisits.slice(0, 8) : [],
      recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches.slice(0, 8) : [],
      tasbihCounts: parsed.tasbihCounts && typeof parsed.tasbihCounts === 'object' ? parsed.tasbihCounts : {},
      worshipLog:
        parsed.worshipLog && parsed.worshipLog.dateISO === today
          ? { ...createDefaultWorshipLog(today), ...parsed.worshipLog }
          : createDefaultWorshipLog(today),
      worshipHistory:
        parsed.worshipHistory && typeof parsed.worshipHistory === 'object' ? parsed.worshipHistory : {},
      day30Plan: parsed.day30Plan && typeof parsed.day30Plan === 'object' ? parsed.day30Plan : {},
      adminQueue: Array.isArray(parsed.adminQueue) && parsed.adminQueue.length > 0 ? parsed.adminQueue : defaults.adminQueue,
      customArticles: Array.isArray(parsed.customArticles) ? parsed.customArticles : [],
      articleOverrides:
        parsed.articleOverrides && typeof parsed.articleOverrides === 'object' ? parsed.articleOverrides : {},
      customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
      correctionReports: Array.isArray(parsed.correctionReports) ? parsed.correctionReports : [],
      ayahNotes: parsed.ayahNotes && typeof parsed.ayahNotes === 'object' ? parsed.ayahNotes : {},
    };
    migrateLegacyTasbih();
    normalizeSurahProgress();
    if (typeof parsed.prefs?.themePreset !== 'string') {
      const mode = parsed.prefs?.theme ?? 'light';
      state = {
        ...state,
        prefs: {
          ...state.prefs,
          autoTheme: mode === 'system',
          themePreset: mode === 'dark' ? 'forest' : 'mint',
        },
      };
    }
  } catch {
    state = createDefaultState();
  }
  return state;
}

/**
 * The sidebar widget once kept its own counter under a separate key, which drifted from
 * /tasbih. Fold any leftover value into the shared state and drop the old key.
 */
function migrateLegacyTasbih() {
  const LEGACY_KEY = 'noorpath_sidebar_tasbih_v1';
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(LEGACY_KEY);
  } catch {
    return;
  }
  if (!raw) return;
  try {
    const legacy = JSON.parse(raw) as { active?: string; counts?: Record<string, number> };
    const counts = { ...state.tasbihCounts };
    for (const [id, value] of Object.entries(legacy.counts ?? {})) {
      const numeric = Number(value);
      if (Number.isFinite(numeric) && numeric > (counts[id] ?? 0)) counts[id] = Math.floor(numeric);
    }
    const activeId = TASBIH_PRESETS.some((p) => p.id === legacy.active) ? legacy.active : undefined;
    state = {
      ...state,
      tasbihCounts: counts,
      prefs: activeId ? { ...state.prefs, tasbihPresetId: activeId } : state.prefs,
    };
  } catch {
    // Corrupt legacy value: nothing to migrate.
  }
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Ignore storage failures.
  }
}

/**
 * Drops surah percentages that no reading backs up, so the 114-surah list cannot show a badge
 * for a surah the reader never opened.
 *
 * Two sources of noise: older builds scored "on ayah 1" as 1/total (Al-Fatiha showed 14% for
 * everyone), and account merges can import a percentage without its ayah counts.
 */
function normalizeSurahProgress() {
  const progress = state.prefs.surahProgress;
  if (!progress) return;
  const read = state.prefs.quranReadAyahs ?? {};
  let changed = false;
  const next: Record<string, number> = {};
  for (const [key, value] of Object.entries(progress)) {
    const meta = QURAN_META.find((m) => m.number === Number(key));
    const total = meta?.ayahCount ?? 0;
    const readAyahs = read[key] ?? 0;
    const placeholder = total > 0 && value === Math.round(100 / total) && readAyahs <= 1;
    const orphaned = readAyahs === 0 && value < 100;
    if (placeholder || orphaned) {
      changed = true;
      continue;
    }
    next[key] = value;
  }
  if (!changed) return;
  state = { ...state, prefs: { ...state.prefs, surahProgress: next } };
}

function saveAndNotify() {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }
  listeners.forEach((fn) => fn());
}

export function getState(): AppState {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function mergePrefs(patch: Partial<AppPreferences>) {
  state = {
    ...state,
    prefs: {
      ...state.prefs,
      ...patch,
      prayerOffsets: patch.prayerOffsets ? { ...state.prefs.prayerOffsets, ...patch.prayerOffsets } : state.prefs.prayerOffsets,
      azanAlerts: patch.azanAlerts ? { ...state.prefs.azanAlerts, ...patch.azanAlerts } : state.prefs.azanAlerts,
      islamicReminders: patch.islamicReminders
        ? { ...state.prefs.islamicReminders, ...patch.islamicReminders }
        : state.prefs.islamicReminders,
    },
  };
}

/** Keeps the legacy light/dark mode, the preset and the auto flag consistent. */
function syncThemeMode(patch: Partial<AppPreferences>) {
  const prefs = state.prefs;
  if ('themePreset' in patch || 'autoTheme' in patch) {
    const preset = getPreset(prefs.themePreset);
    state = {
      ...state,
      prefs: { ...prefs, theme: prefs.autoTheme ? 'system' : preset.isDark ? 'dark' : 'light' },
    };
    return;
  }
  if ('theme' in patch) {
    const preset = getPreset(prefs.themePreset);
    const nextPreset =
      prefs.theme === 'dark'
        ? preset.isDark
          ? preset.id
          : 'forest'
        : prefs.theme === 'light'
          ? preset.isDark
            ? 'mint'
            : preset.id
          : prefs.themePreset;
    state = {
      ...state,
      prefs: { ...prefs, autoTheme: prefs.theme === 'system', themePreset: nextPreset },
    };
  }
}

export function updatePrefs(patch: Partial<AppPreferences>) {
  mergePrefs(patch);
  syncThemeMode(patch);
  applyThemeAndLang();
  saveAndNotify();
}

/** Applies a preference immediately without re-rendering the app (used while dragging sliders). */
export function updatePrefsQuietly(patch: Partial<AppPreferences>) {
  mergePrefs(patch);
  syncThemeMode(patch);
  applyThemeAndLang();
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }
}

export function toggleIslamicReminder(id: string): boolean {
  const next = !state.prefs.islamicReminders[id];
  updatePrefs({ islamicReminders: { [id]: next } });
  return next;
}

export function applyThemeAndLang() {
  if (typeof document === 'undefined') return;
  applyReaderVisuals(state.prefs);
}

/** Applies the reader theme, font, text scale and line spacing to the document. */
export function applyReaderVisuals(prefs: AppPreferences) {
  const { language, themePreset, autoTheme, readerFont, readerScale, readerLeading } = prefs;
  const html = document.documentElement;
  html.lang = language;

  const preset = getPreset(resolvePresetId(themePreset, autoTheme, prefersDarkScheme()));
  const isDark = preset.isDark;
  const changed =
    html.classList.contains('dark') !== isDark || html.dataset.themePreset !== preset.id;

  if (changed) {
    html.classList.add('np-theme-transition');
    window.setTimeout(() => html.classList.remove('np-theme-transition'), 320);
  }

  const tokens = buildThemeTokens(preset);
  for (const [name, value] of Object.entries(tokens)) {
    html.style.setProperty(name, value);
  }

  html.dataset.themePreset = preset.id;
  html.dataset.readerFont = readerFont;
  setHour12Format(prefs.timeFormat !== '24h');
  html.style.setProperty('--np-reader-scale', String(readerScale / 100));
  html.style.setProperty('--np-reading-leading', String(readerLeading));
  html.style.fontSize = `${((16 * readerScale) / 100).toFixed(2)}px`;
  html.classList.toggle('dark', isDark);
  html.classList.toggle('np-auto-theme', Boolean(autoTheme));

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', preset.bg);
  }

  // Snapshot for the inline boot script in index.html (prevents a default-theme flash).
  try {
    localStorage.setItem(
      'noorpath_reader_boot_v1',
      JSON.stringify({ tokens, isDark, font: readerFont, scale: readerScale, leading: readerLeading })
    );
  } catch {
    // storage disabled
  }
}

export function toggleBookmark(item: Omit<BookmarkItem, 'savedAt'>): boolean {
  const { list, added } = toggleBookmarkInList(state.bookmarks, item);
  state = { ...state, bookmarks: list };
  saveAndNotify();
  return added;
}

export function isBookmarked(type: BookmarkItem['type'], key: string): boolean {
  return state.bookmarks.some((b) => b.type === type && b.key === key);
}

export function toggleLessonCompleted(slug: string): boolean {
  const exists = state.completedLessons.includes(slug);
  state = {
    ...state,
    completedLessons: exists
      ? state.completedLessons.filter((s) => s !== slug)
      : [...state.completedLessons, slug],
  };
  saveAndNotify();
  return !exists;
}

export function toggleHajjCheck(id: string): boolean {
  const exists = state.completedHajjChecks.includes(id);
  state = {
    ...state,
    completedHajjChecks: exists
      ? state.completedHajjChecks.filter((s) => s !== id)
      : [...state.completedHajjChecks, id],
  };
  saveAndNotify();
  return !exists;
}

export function recordVisit(route: string, titleBn: string, titleEn: string) {
  if (route === '/' || route === '/search' || route === '/admin') return;
  const filtered = state.recentVisits.filter((v) => v.route !== route);
  state = {
    ...state,
    recentVisits: [{ route, titleBn, titleEn, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 6),
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }
}

/**
 * Saves the reader's exact position. `totalAyahs` lets us store a per-surah percentage so the
 * surah index can show "৫১% পঠিত" badges without re-reading every surah.
 */
export function recordLastRead(surah: number, ayah = 1, totalAyahs = 0) {
  const rawPct = totalAyahs > 0 ? Math.round((ayah / totalAyahs) * 100) : null;
  // Ayah 1 is 0%, not 1/total: opening a surah must not look like progress to a new reader.
  const pct = rawPct === null || ayah <= 1 ? 0 : rawPct >= 98 ? 100 : Math.min(99, rawPct);
  const key = String(surah);
  const prevPct = state.prefs.surahProgress?.[key] ?? 0;
  const sameAyah = state.prefs.lastReadSurah === surah && state.prefs.lastReadAyah === ayah;
  const readAyahs = { ...(state.prefs.quranReadAyahs ?? {}) };
  readAyahs[key] = Math.max(readAyahs[key] ?? 0, ayah);
  // Readers upgrading from the older progress format still need quranStarted / quranReadAyahs.
  const needsBackfill = !state.prefs.quranStarted || readAyahs[key] !== state.prefs.quranReadAyahs?.[key];
  if (sameAyah && (pct === null || prevPct === pct) && !needsBackfill) return;
  // Reading progress never goes backwards: scrolling back to ayah 1 keeps a finished surah at 100%.
  const nextProgress =
    pct === null ? state.prefs.surahProgress ?? {} : { ...(state.prefs.surahProgress ?? {}), [key]: Math.max(prevPct, pct) };
  state = {
    ...state,
    prefs: {
      ...state.prefs,
      lastReadSurah: surah,
      lastReadAyah: ayah,
      surahProgress: nextProgress,
      quranReadAyahs: readAyahs,
      quranStarted: true,
    },
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }
}

/** Reading percentage (1–100) recorded for a surah, or 0 when never opened. */
export function getSurahProgress(surah: number): number {
  return state.prefs.surahProgress?.[String(surah)] ?? 0;
}

/** Total ayahs in the Quran — the denominator of the overall completion figure. */
export const QURAN_TOTAL_AYAHS = 6236;

/** True once the reader has opened the Quran at least once on this device. */
export function hasStartedQuran(): boolean {
  return (
    Boolean(state.prefs.quranStarted) ||
    Object.keys(state.prefs.quranReadAyahs ?? {}).length > 0 ||
    Object.keys(state.prefs.surahProgress ?? {}).length > 0 ||
    state.prefs.lastReadAyah > 1
  );
}

/** Unique ayahs read so far, counted per surah up to the furthest ayah reached. */
export function getReadAyahCount(): number {
  const read = state.prefs.quranReadAyahs ?? {};
  let total = 0;
  for (const meta of QURAN_META) {
    const reached = Math.min(read[String(meta.number)] ?? 0, meta.ayahCount);
    if (reached > 0) total += reached;
  }
  return Math.min(total, QURAN_TOTAL_AYAHS);
}

/** Overall Quran completion, 0–100. Never rounds real progress down to a flat 0%. */
export function getQuranOverallPercent(): number {
  const count = getReadAyahCount();
  if (count <= 0) return 0;
  const pct = Math.round((count / QURAN_TOTAL_AYAHS) * 100);
  return Math.min(100, Math.max(1, pct));
}

/** Reading snapshot that travels to the signed-in account and back to other devices. */
export interface ReadingProgressSnapshot {
  lastReadSurah: number;
  lastReadAyah: number;
  surahProgress: Record<string, number>;
  quranReadAyahs: Record<string, number>;
  quranStarted: boolean;
  readingSeconds: number;
}

export function getReadingProgressSnapshot(): ReadingProgressSnapshot {
  const prefs = state.prefs;
  return {
    lastReadSurah: prefs.lastReadSurah,
    lastReadAyah: prefs.lastReadAyah,
    surahProgress: { ...(prefs.surahProgress ?? {}) },
    quranReadAyahs: { ...(prefs.quranReadAyahs ?? {}) },
    quranStarted: Boolean(prefs.quranStarted),
    readingSeconds: prefs.readingSeconds ?? 0,
  };
}

/** Marks a surah read to its last ayah so the index and the dashboard show 100%. */
export function markSurahComplete(surah: number, totalAyahs: number) {
  if (!Number.isFinite(surah) || surah < 1 || surah > 114) return;
  const total = Number.isFinite(totalAyahs) && totalAyahs > 0 ? totalAyahs : 1;
  recordLastRead(surah, total, total);
}

/**
 * Folds progress from another device into this one. Values only move forward, so a stale
 * device that syncs late can never roll back what the reader already finished elsewhere.
 */
export function mergeReadingProgress(remote: Partial<ReadingProgressSnapshot> | null | undefined): boolean {
  if (!remote || typeof remote !== 'object') return false;
  const local = state.prefs;
  const surahProgress: Record<string, number> = { ...(local.surahProgress ?? {}) };
  for (const [key, value] of Object.entries(remote.surahProgress ?? {})) {
    const num = Number(key);
    if (!Number.isFinite(num) || num < 1 || num > 114) continue;
    if (!Number.isFinite(value)) continue;
    surahProgress[key] = Math.max(surahProgress[key] ?? 0, Math.min(100, Math.max(0, Math.round(value))));
  }
  const quranReadAyahs: Record<string, number> = { ...(local.quranReadAyahs ?? {}) };
  for (const [key, value] of Object.entries(remote.quranReadAyahs ?? {})) {
    const num = Number(key);
    if (!Number.isFinite(num) || num < 1 || num > 114) continue;
    if (!Number.isFinite(value)) continue;
    quranReadAyahs[key] = Math.max(quranReadAyahs[key] ?? 0, Math.max(0, Math.round(value)));
  }

  const remoteSurah = Number(remote.lastReadSurah);
  const remoteAyah = Number(remote.lastReadAyah);
  const remoteIsDeeper =
    Number.isFinite(remoteSurah) &&
    remoteSurah >= 1 &&
    remoteSurah <= 114 &&
    Number.isFinite(remoteAyah) &&
    (remoteSurah > local.lastReadSurah ||
      (remoteSurah === local.lastReadSurah && remoteAyah > local.lastReadAyah));

  const readingSeconds = Math.max(local.readingSeconds ?? 0, Math.round(Number(remote.readingSeconds) || 0));
  const quranStarted = Boolean(local.quranStarted) || Boolean(remote.quranStarted) || Object.keys(quranReadAyahs).length > 0;

  const next: AppState = {
    ...state,
    prefs: {
      ...local,
      surahProgress,
      quranReadAyahs,
      quranStarted,
      readingSeconds,
      ...(remoteIsDeeper
        ? { lastReadSurah: Math.round(remoteSurah), lastReadAyah: Math.max(1, Math.round(remoteAyah)) }
        : {}),
    },
  };
  state = next;
  normalizeSurahProgress();

  const changed =
    remoteIsDeeper ||
    readingSeconds !== (local.readingSeconds ?? 0) ||
    quranStarted !== Boolean(local.quranStarted) ||
    JSON.stringify(surahProgress) !== JSON.stringify(local.surahProgress ?? {}) ||
    JSON.stringify(quranReadAyahs) !== JSON.stringify(local.quranReadAyahs ?? {});
  if (!changed) return false;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }
  listeners.forEach((fn) => fn());
  return true;
}

/** Furthest ayah reached in a surah, used for "১৪% সম্পূর্ণ" style labels. */
export function getSurahReadAyahs(surah: number): number {
  return state.prefs.quranReadAyahs?.[String(surah)] ?? 0;
}

/** Marks an ISO date as an excused (ওজর) day so the worship streak skips it. */
export function toggleExcusedDay(iso: string) {
  const current = state.prefs.excusedDays ?? [];
  const next = current.includes(iso) ? current.filter((d) => d !== iso) : [...current, iso];
  updatePrefs({ excusedDays: next });
}

/** Adds elapsed reading time to the running total shown in progress cards. */
export function addReadingSeconds(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  state = {
    ...state,
    prefs: { ...state.prefs, readingSeconds: (state.prefs.readingSeconds ?? 0) + Math.round(seconds) },
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }
}

/** Remembers which tafsir edition/verse the reader last opened. */
export function recordTafsirPosition(tafsirId: string, surah: number, ayah: number) {
  if (
    state.prefs.lastTafsirId === tafsirId &&
    state.prefs.lastTafsirSurah === surah &&
    state.prefs.lastTafsirAyah === ayah
  ) {
    return;
  }
  state = {
    ...state,
    prefs: { ...state.prefs, lastTafsirId: tafsirId, lastTafsirSurah: surah, lastTafsirAyah: ayah },
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }
}

export function addRecentSearch(query: string) {
  const q = query.trim();
  if (!q) return;
  const filtered = state.recentSearches.filter((s) => s.toLowerCase() !== q.toLowerCase());
  state = { ...state, recentSearches: [q, ...filtered].slice(0, 8) };
  saveAndNotify();
}

export function clearRecentSearches() {
  state = { ...state, recentSearches: [] };
  saveAndNotify();
}

export function incrementTasbih(presetId: string, delta = 1): number {
  const next = Math.max(0, (state.tasbihCounts[presetId] ?? 0) + delta);
  const nextLog = next > 0 ? { ...state.worshipLog, dhikrDone: true } : state.worshipLog;
  state = {
    ...state,
    tasbihCounts: { ...state.tasbihCounts, [presetId]: next },
    worshipLog: nextLog,
    worshipHistory:
      next > 0
        ? { ...state.worshipHistory, [nextLog.dateISO]: nextLog }
        : state.worshipHistory,
  };
  saveAndNotify();
  return next;
}

export function resetTasbih(presetId: string) {
  state = {
    ...state,
    tasbihCounts: { ...state.tasbihCounts, [presetId]: 0 },
  };
  saveAndNotify();
}

export function toggleWorshipItem(key: Exclude<keyof DailyWorshipLog, 'dateISO'>) {
  const nextLog: DailyWorshipLog = {
    ...state.worshipLog,
    [key]: !state.worshipLog[key],
  };
  state = {
    ...state,
    worshipLog: nextLog,
    worshipHistory: {
      ...state.worshipHistory,
      [nextLog.dateISO]: nextLog,
    },
  };
  saveAndNotify();
}

export function getWorshipStreakDays(history: Record<string, DailyWorshipLog>, currentLog: DailyWorshipLog, referenceDate = new Date()): number {
  const combined: Record<string, DailyWorshipLog> = {
    ...history,
    [currentLog.dateISO]: currentLog,
  };
  let streak = 0;
  for (let offset = 0; offset < 365; offset += 1) {
    const d = new Date(referenceDate);
    d.setDate(d.getDate() - offset);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if ((state.prefs.excusedDays ?? []).includes(iso)) {
      // Excused (ওজর) days neither break nor extend the streak.
      continue;
    }
    const entry = combined[iso];
    const doneCount = entry ? countWorshipProgress(entry).completed : 0;
    if (doneCount >= 1) {
      streak += 1;
    } else if (offset === 0) {
      // Today hasn't started yet; allow checking yesterday to keep active streak visible.
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function updateAdminRecordStatus(id: string, nextStatus: ContentWorkflowStatus, note?: string) {
  state = {
    ...state,
    adminQueue: state.adminQueue.map((item) =>
      item.id === id
        ? {
            ...item,
            status: nextStatus,
            updatedAt: todayISO(),
            reviewerNote: note !== undefined ? note : item.reviewerNote,
          }
        : item
    ),
  };
  saveAndNotify();
}

export function addAdminDraft(record: Omit<AdminContentRecord, 'id' | 'updatedAt' | 'status'>) {
  const item: AdminContentRecord = {
    ...record,
    id: `adm-${Date.now()}`,
    status: 'draft',
    updatedAt: todayISO(),
  };
  state = { ...state, adminQueue: [item, ...state.adminQueue] };
  saveAndNotify();
}

export function exportUserDataJSON(): string {
  return JSON.stringify(state, null, 2);
}

export function saveCustomArticle(article: EncyclopediaArticle) {
  const existingIdx = state.customArticles.findIndex((a) => a.slug === article.slug);
  const nextList =
    existingIdx >= 0
      ? state.customArticles.map((a, i) => (i === existingIdx ? { ...article, isCustom: true } : a))
      : [{ ...article, isCustom: true }, ...state.customArticles];
  state = { ...state, customArticles: nextList };
  saveAndNotify();
}

export function deleteCustomArticle(slug: string) {
  state = {
    ...state,
    customArticles: state.customArticles.filter((a) => a.slug !== slug),
  };
  saveAndNotify();
}

export function saveArticleOverride(slug: string, patch: Partial<EncyclopediaArticle>) {
  state = {
    ...state,
    articleOverrides: {
      ...state.articleOverrides,
      [slug]: { ...(state.articleOverrides[slug] ?? {}), ...patch, updatedAt: todayISO() },
    },
  };
  saveAndNotify();
}

export function addCustomCategory(cat: Omit<EncyclopediaCategory, 'isCustom'>) {
  const next = { ...cat, isCustom: true };
  const exists = state.customCategories.some((c) => c.id === cat.id);
  state = {
    ...state,
    customCategories: exists
      ? state.customCategories.map((c) => (c.id === cat.id ? next : c))
      : [...state.customCategories, next],
  };
  saveAndNotify();
}

export function addCorrectionReport(
  report: Omit<CorrectionReport, 'id' | 'status' | 'createdAt'>
): CorrectionReport {
  const item: CorrectionReport = {
    ...report,
    id: `rpt-${Date.now()}`,
    status: 'open',
    createdAt: todayISO(),
  };
  state = {
    ...state,
    correctionReports: [item, ...state.correctionReports],
  };
  saveAndNotify();
  return item;
}

export function updateCorrectionReportStatus(id: string, status: CorrectionReport['status']) {
  state = {
    ...state,
    correctionReports: state.correctionReports.map((r) => (r.id === id ? { ...r, status } : r)),
  };
  saveAndNotify();
}

export function createEmptyDay30Item(): Day30CheckItem {
  return {
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
    quran: false,
    dhikr: false,
    hadith: false,
    goodDeed: false,
    habitGuard: false,
    muhasaba: false,
  };
}

export function toggleDay30Check(day: number, key: keyof Day30CheckItem) {
  const existing = state.day30Plan[day] ?? createEmptyDay30Item();
  state = {
    ...state,
    day30Plan: {
      ...state.day30Plan,
      [day]: { ...existing, [key]: !existing[key] },
    },
  };
  saveAndNotify();
}

export function resetDay30Plan() {
  state = { ...state, day30Plan: {} };
  saveAndNotify();
}

export function toggleCourseLessonCompleted(lessonKey: string): boolean {
  const exists = state.courseCompletedIds.includes(lessonKey);
  state = {
    ...state,
    courseCompletedIds: exists
      ? state.courseCompletedIds.filter((k) => k !== lessonKey)
      : [...state.courseCompletedIds, lessonKey],
  };
  saveAndNotify();
  return !exists;
}

export function recordCourseLastLesson(moduleSlug: string, lessonSlug: string) {
  if (
    state.courseLastLesson?.moduleSlug === moduleSlug &&
    state.courseLastLesson?.lessonSlug === lessonSlug
  ) {
    return;
  }
  state = {
    ...state,
    courseLastLesson: { moduleSlug, lessonSlug },
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }
}

export function recordCourseQuizScore(moduleSlug: string, score: number, total: number): CourseQuizScore {
  const prev = state.courseQuizScores[moduleSlug];
  const entry: CourseQuizScore = {
    best: Math.max(prev?.best ?? 0, score),
    total,
    lastScore: score,
    attempts: (prev?.attempts ?? 0) + 1,
    updatedAt: todayISO(),
  };
  state = {
    ...state,
    courseQuizScores: {
      ...state.courseQuizScores,
      [moduleSlug]: entry,
    },
  };
  saveAndNotify();
  return entry;
}

export function resetCourseProgress() {
  state = {
    ...state,
    courseCompletedIds: [],
    courseLastLesson: undefined,
    courseQuizScores: {},
  };
  saveAndNotify();
}

export function getAyahNote(surahNumber: number, ayahNumber: number): string {
  return state.ayahNotes[`${surahNumber}:${ayahNumber}`] ?? '';
}

export function saveAyahNote(surahNumber: number, ayahNumber: number, note: string) {
  const key = `${surahNumber}:${ayahNumber}`;
  const trimmed = note.trim();
  const next = { ...state.ayahNotes };
  if (!trimmed) {
    delete next[key];
  } else {
    next[key] = trimmed.slice(0, 2000);
  }
  state = { ...state, ayahNotes: next };
  saveAndNotify();
}

/** Clears Quran reading progress only; bookmarks, notes and worship logs are kept. */
export function resetQuranProgress() {
  state = {
    ...state,
    prefs: {
      ...state.prefs,
      lastReadSurah: 1,
      lastReadAyah: 1,
      surahProgress: {},
      quranReadAyahs: {},
      quranStarted: false,
      readingSeconds: 0,
    },
  };
  saveAndNotify();
}

export function resetAllLocalData() {
  state = createDefaultState();
  applyThemeAndLang();
  saveAndNotify();
}
