export type Language = 'bn' | 'en';
export type TimeFormat = '12h' | '24h';
export type AdhanVoiceId = 'sample-1' | 'sample-2' | 'sample-3';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ReaderFontId = 'hind' | 'noto-sans' | 'noto-serif' | 'tiro';
export type ReaderLeading = 1.5 | 1.75 | 2.1;
export type AsrMethod = 'hanafi' | 'standard';
export type CalcMethodId = 'karachi' | 'mwl' | 'umm_al_qura' | 'isna' | 'egypt';
export type ContentWorkflowStatus =
  | 'draft'
  | 'editorial_review'
  | 'religious_review'
  | 'approved'
  | 'published';

export interface CityPreset {
  id: string;
  nameBn: string;
  nameEn: string;
  countryBn: string;
  countryEn: string;
  lat: number;
  lng: number;
  timezoneOffsetHours: number;
}

export interface PrayerSchedule {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  fajrMinutes: number;
  sunriseMinutes: number;
  dhuhrMinutes: number;
  asrMinutes: number;
  maghribMinutes: number;
  ishaMinutes: number;
  methodId: CalcMethodId;
  asrMethod: AsrMethod;
  dateISO: string;
}

export interface NextPrayerInfo {
  id: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  nameBn: string;
  nameEn: string;
  time: string;
  remainingSeconds: number;
  isTomorrow: boolean;
}

export interface HijriDate {
  day: number;
  month: number;
  year: number;
  monthNameBn: string;
  monthNameEn: string;
  monthNameAr: string;
  isCalculated: true;
}

export interface ZakatInput {
  cash: number;
  bankBalance: number;
  goldGrams: number;
  goldPricePerGram: number;
  silverGrams: number;
  silverPricePerGram: number;
  businessAssets: number;
  investments: number;
  otherReceivables: number;
  liabilities: number;
  nisabStandard: 'gold' | 'silver';
}

export interface ZakatResult {
  grossAssets: number;
  totalLiabilities: number;
  netZakatableWealth: number;
  nisabThreshold: number;
  isEligible: boolean;
  zakatDue: number;
}

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameBn: string;
  nameEn: string;
  meaningBn: string;
  meaningEn: string;
  revelationType: 'meccan' | 'medinan';
  ayahCount: number;
  juzStart: number;
  hasBundledText: boolean;
}

export interface AyahItem {
  numberInSurah: number;
  arabic: string;
  transliterationBn: string;
  translationBn: string;
  translationEn: string;
  juz: number;
}

export interface BundledSurah {
  meta: SurahMeta;
  bismillahBefore: boolean;
  sourceNoteBn: string;
  sourceNoteEn: string;
  ayahs: AyahItem[];
}

export type WbwDisplayLang = 'both' | 'bn' | 'en';

export interface AyahWord {
  position: number;
  arabic: string;
  bn: string;
  en: string;
  transliteration?: string;
}

export type SurahWbwMap = Record<number, AyahWord[]>;

export interface PrayerStep {
  titleBn: string;
  titleEn: string;
  instructionBn: string;
  instructionEn: string;
  arabic?: string;
  transliterationBn?: string;
  meaningBn?: string;
  meaningEn?: string;
}

export interface NamazLesson {
  slug: string;
  category: 'intro' | 'fard' | 'witr' | 'sunnah' | 'nafl' | 'purification';
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  rakatSummaryBn?: string;
  rakatSummaryEn?: string;
  sourceNoteBn: string;
  sourceNoteEn: string;
  reviewStatus: ContentWorkflowStatus;
  steps: PrayerStep[];
  invalidatorsBn?: string[];
  invalidatorsEn?: string[];
}

export interface DuaWord {
  arabic: string;
  bn: string;
}

export interface DuaItem {
  id: string;
  category: string;
  titleBn: string;
  titleEn: string;
  arabic: string;
  transliterationBn: string;
  meaningBn: string;
  meaningEn: string;
  reference: string;
  sourceStatus: string;
  /** Secondary categories the same supplication also belongs to. */
  categories?: string[];
  tags?: string[];
  words?: DuaWord[];
  explanationBn?: string;
  whenBn?: string;
  repeatBn?: string;
  virtueBn?: string;
  gradeBn?: string;
  gradeEn?: string;
  /** Quranic reference used to resolve licensed recitation audio. */
  quran?: { surah: number; ayah: number };
  audioUrl?: string;
}

export interface DuaCategory {
  slug: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
}

export interface HadithItem {
  id: string;
  collection: 'bukhari' | 'muslim' | 'riyad';
  bookBn: string;
  bookEn: string;
  hadithNumber: string;
  arabic: string;
  translationBn: string;
  translationEn: string;
  gradingBn: string;
  gradingEn: string;
  editionNote: string;
  verifiedReference: string;
}

export interface HadithCollectionMeta {
  slug: 'bukhari' | 'muslim' | 'riyad';
  titleBn: string;
  titleEn: string;
  compilerBn: string;
  compilerEn: string;
  descriptionBn: string;
  descriptionEn: string;
}

export interface BookmarkItem {
  type: 'ayah' | 'tafsir' | 'surah' | 'hadith' | 'dua' | 'lesson' | 'name' | 'kalima' | 'biography' | 'seerah' | 'history' | 'course';
  key: string;
  titleBn: string;
  titleEn: string;
  subtitle?: string;
  route: string;
  savedAt: string;
}

export interface DailyWorshipLog {
  dateISO: string;
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  quranRead: boolean;
  dhikrDone: boolean;
}

export interface AdminContentRecord {
  id: string;
  titleBn: string;
  titleEn: string;
  contentType: 'namaz' | 'dua' | 'hadith' | 'purification' | 'quran';
  sourceCitation: string;
  status: ContentWorkflowStatus;
  updatedAt: string;
  reviewerNote: string;
}

export interface PrayerOffsets {
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface AppPreferences {
  language: Language;
  theme: ThemeMode;
  themePreset: string;
  autoTheme: boolean;
  readerFont: ReaderFontId;
  readerScale: number; // percent, 85-130
  readerLeading: number; // 1.5 | 1.75 | 2.1
  cityId: string;
  asrMethod: AsrMethod;
  calcMethod: CalcMethodId;
  prayerOffsets: PrayerOffsets;
  sehriMarginMinutes: number;
  ramadanStartISO: string;
  arabicFontSize: number; // px, 22-40
  wordByWord: boolean;
  wbwLang: WbwDisplayLang;
  depthTier: DepthTier;
  azanAlerts: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  islamicReminders: Record<string, boolean>;
  tasbihTarget: number;
  tasbihPresetId: string;
  lastReadSurah: number;
  lastReadAyah: number;
  /** Furthest ayah reached per surah (surah number as string key), used for real progress. */
  quranReadAyahs: Record<string, number>;
  /** False until the reader opens the Quran for the first time. */
  quranStarted: boolean;
  /** 12- or 24-hour clock for every prayer time and clock in the app. */
  timeFormat: TimeFormat;
  /** Shows the excused-day (ওজর) tracker in the worship card. */
  sistersMode: boolean;
  /** ISO dates the user marked as excused, skipped by the worship streak. */
  excusedDays: string[];
  /** Adhan notification sample id. */
  adhanVoice: AdhanVoiceId;
  /** Per-surah reading percentage (1–100) keyed by surah number as a string. */
  surahProgress: Record<string, number>;
  /** Total seconds spent reading Quran, accumulated across sessions. */
  readingSeconds: number;
  /** Last tafsir edition opened, so the drawer restores the same source. */
  lastTafsirId: string;
  lastTafsirSurah: number;
  lastTafsirAyah: number;
  memorizeMode: boolean;
  printWithWbw: boolean;
  khatmStartISO: string | null;
  khatmJuzDone: number[];
  customLat?: number;
  customLng?: number;
}

export type DepthTier = 'basic' | 'evidence' | 'comparative';

export type HadithGrade = 'muttafaqun' | 'sahih' | 'hasan' | 'daif' | 'unverified';

export type EncyclopediaCategoryId =
  | 'iman-purification'
  | 'salah'
  | 'quran'
  | 'sawm-ramadan'
  | 'hajj-qurbani'
  | 'zakat-charity'
  | 'dua-dhikr'
  | 'hadith-sunnah'
  | 'janazah-afterlife'
  | 'asmaul-husna'
  | 'calendar-days'
  | 'tools-worship';

export interface SubtopicPointer {
  slug: string;
  titleBn: string;
  titleEn: string;
  status: 'monograph' | 'guide' | 'planned';
  route: string;
}

export interface EncyclopediaCategory {
  id: string;
  number: number;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  primaryRoute: string;
  subtopics: SubtopicPointer[];
  isCustom?: boolean;
}

export interface QuranEvidence {
  ref: string; // e.g. "2:255"
  surahNumber: number;
  surahNameBn: string;
  surahNameEn: string;
  arabic: string;
  transliterationBn: string;
  translationBn: string;
  translationEn: string;
  shanENuzulBn?: string;
  shanENuzulEn?: string;
  explanationBn: string;
  explanationEn: string;
}

export interface HadithEvidence {
  bookBn: string;
  bookEn: string;
  reference: string;
  grade: HadithGrade;
  gradeNoteBn: string;
  gradeNoteEn: string;
  arabic: string;
  transliterationBn?: string;
  translationBn: string;
  translationEn: string;
  explanationBn: string;
  explanationEn: string;
}

export interface TafsirEntry {
  workBn: string;
  workEn: string;
  authorBn: string;
  authorEn: string;
  verseRef: string;
  summaryBn: string;
  summaryEn: string;
  referenceNote: string;
  divergenceNoteBn?: string;
  divergenceNoteEn?: string;
}

export interface MadhabOpinion {
  madhabBn: string;
  madhabEn: string;
  opinionBn: string;
  opinionEn: string;
  evidenceBn: string;
  evidenceEn: string;
}

export interface FiqhRulingItem {
  labelBn: string;
  labelEn: string;
  level: 'farz' | 'wajib' | 'sunnah' | 'mustahab' | 'mubah' | 'makruh' | 'haram';
  detailBn: string;
  detailEn: string;
}

export interface FiqhSection {
  shariRulingBn: string;
  shariRulingEn: string;
  classifications: FiqhRulingItem[];
  madhabOpinions: MadhabOpinion[];
  differenceReasonBn?: string;
  differenceReasonEn?: string;
  dosBn: string[];
  dosEn: string[];
  dontsBn: string[];
  dontsEn: string[];
}

export interface PracticeSection {
  howToBn: string;
  howToEn: string;
  stepsBn: string[];
  stepsEn: string[];
  duasBn: Array<{ title: string; arabic: string; transliteration?: string; meaning: string; ref: string }>;
  mistakesBn: Array<{ mistake: string; correction: string }>;
  mistakesEn: Array<{ mistake: string; correction: string }>;
  faqs: Array<{ qBn: string; aBn: string; qEn: string; aEn: string }>;
  masailBn: string[];
  masailEn: string[];
}

export interface SalafFatwaNote {
  sourceBn: string;
  sourceEn: string;
  summaryBn: string;
  summaryEn: string;
  reference: string;
}

export interface EncyclopediaArticle {
  slug: string;
  categoryId: string;
  titleBn: string;
  titleEn: string;
  arabicTitle?: string;
  subtitleBn: string;
  subtitleEn: string;
  reviewStatus: ContentWorkflowStatus;
  verifiedTagBn: string;
  verifiedTagEn: string;
  updatedAt: string;
  audioSurahRef?: number;
  mediaAudioUrl?: string;
  mediaImageUrl?: string;
  definitionBn: string;
  definitionEn: string;
  importanceBn: string;
  importanceEn: string;
  quranEvidences: QuranEvidence[];
  hadithEvidences: HadithEvidence[];
  tafsirViews: TafsirEntry[];
  fiqh: FiqhSection;
  practice: PracticeSection;
  salafNotes: SalafFatwaNote[];
  summaryBn: string;
  summaryEn: string;
  references: string[];
  relatedSlugs: string[];
  externalRoute?: string;
  isCustom?: boolean;
}

export interface CorrectionReport {
  id: string;
  articleSlug: string;
  articleTitle: string;
  section: string;
  issueText: string;
  sourceSuggestion?: string;
  reporterName?: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  createdAt: string;
}

export type BiographyRole = 'prophet' | 'other_prophet' | 'sahabi' | 'sahabiyah' | 'tabiin' | 'scholar';

export interface TimelineEvent {
  periodBn: string;
  periodEn: string;
  titleBn: string;
  titleEn: string;
  detailBn: string;
  detailEn: string;
}

export interface BioCitation {
  type: 'quran' | 'hadith' | 'tafsir' | 'history';
  ref: string;
  arabic?: string;
  textBn: string;
  textEn: string;
  gradeBn?: string;
  gradeEn?: string;
  noteBn?: string;
  noteEn?: string;
}

export interface BioSection {
  titleBn: string;
  titleEn: string;
  contentBn: string;
  contentEn: string;
  isDisputedOrIsrailiyat?: boolean;
  caveatBn?: string;
  caveatEn?: string;
}

export interface BiographyProfile {
  slug: string;
  role: BiographyRole;
  order: number;
  nameBn: string;
  nameEn: string;
  arabicName: string;
  honorificBn: string;
  honorificEn: string;
  titleBn: string;
  titleEn: string;
  eraBn: string;
  eraEn: string;
  birthPlaceBn?: string;
  birthPlaceEn?: string;
  deathPlaceBn?: string;
  deathPlaceEn?: string;
  hadithCountBn?: string;
  hadithCountEn?: string;
  lineageBn: string;
  lineageEn: string;
  shortSummaryBn: string;
  shortSummaryEn: string;
  tags: string[];
  hasLimitedInfo?: boolean;
  evidenceStatus: 'verified' | 'scholarly_consensus' | 'historical_disputed';
  reviewStatus?: 'verified' | 'needs_review' | 'draft';
  scriptureBn?: string;
  scriptureEn?: string;
  majorWorks?: Array<{ titleBn: string; titleEn: string; noteBn?: string }>;
  timeline: TimelineEvent[];
  sections: BioSection[];
  lessonsBn: string[];
  lessonsEn: string[];
  citations: BioCitation[];
  references: string[];
  relatedSlugs: string[];
  relatedPeopleLabels?: string[];
  caveatNoteBn?: string;
  caveatNoteEn?: string;
  seerahLink?: boolean;
}

export interface SeerahEventItem {
  id: string;
  periodBn: string;
  periodEn: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  detailsBn: string[];
  detailsEn: string[];
  lessonsBn: string;
  lessonsEn: string;
  citations: string[];
  hadithGradeBn?: string;
}

export interface SeerahChapter {
  id: string;
  number: number;
  titleBn: string;
  titleEn: string;
  spanBn: string;
  spanEn: string;
  introBn: string;
  introEn: string;
  events: SeerahEventItem[];
}

export interface Day30CheckItem {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  quran: boolean;
  dhikr: boolean;
  hadith: boolean;
  goodDeed: boolean;
  habitGuard: boolean;
  muhasaba: boolean;
}

export type SalahPostureKey =
  | 'takbir'
  | 'qiyam'
  | 'ruku'
  | 'qaumah'
  | 'sajdah'
  | 'jalsah'
  | 'tashahhud'
  | 'salam';

export interface CourseScriptureBlock {
  titleBn: string;
  titleEn?: string;
  arabic: string;
  transliterationBn: string;
  meaningBn: string;
  virtueBn: string;
  reference?: string;
  linkRoute?: string;
  linkLabelBn?: string;
}

export interface CourseRuleGroup {
  headingBn: string;
  headingEn?: string;
  tone?: 'neutral' | 'fard' | 'wajib' | 'sunnah' | 'warning';
  items: string[];
}

export interface CourseComparisonRow {
  aspectBn: string;
  firstBn: string;
  secondBn: string;
  evidenceBn?: string;
}

export interface CourseComparisonTable {
  titleBn: string;
  col1HeaderBn: string;
  col2HeaderBn: string;
  col3HeaderBn: string;
  evidenceHeaderBn?: string;
  rows: CourseComparisonRow[];
}

export interface CoursePostureStep {
  key: SalahPostureKey;
  stepNumber: number;
  titleBn: string;
  titleEn: string;
  maleInstructionBn: string;
  femaleInstructionBn: string;
  illustratorNoteMaleBn: string;
  illustratorNoteFemaleBn: string;
  dua?: {
    arabic: string;
    transliterationBn: string;
    meaningBn: string;
    countBn?: string;
  };
  reference?: string;
}

export interface CourseLesson {
  slug: string;
  moduleSlug: string;
  number: number;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  introParagraphsBn: string[];
  scriptureBlocks?: CourseScriptureBlock[];
  ruleGroups?: CourseRuleGroup[];
  tables?: CourseComparisonTable[];
  postureSteps?: CoursePostureStep[];
  visualNotesBn?: Array<{ titleBn: string; descriptionBn: string }>;
  references: string[];
  relatedLinks?: Array<{ labelBn: string; route: string }>;
}

export interface CourseModule {
  slug: string;
  number: number;
  titleBn: string;
  titleEn: string;
  arabicTitle?: string;
  summaryBn: string;
  summaryEn: string;
  primarySourcesBn: string[];
  lessons: CourseLesson[];
}

export interface CourseQuizQuestion {
  id: string;
  questionBn: string;
  questionEn: string;
  optionsBn: [string, string, string, string];
  correctIndex: number;
  explanationBn: string;
  reference: string;
}

export interface CourseQuizScore {
  best: number;
  total: number;
  lastScore: number;
  attempts: number;
  updatedAt: string;
}

export interface AppState {
  prefs: AppPreferences;
  bookmarks: BookmarkItem[];
  completedLessons: string[];
  completedHajjChecks: string[];
  courseCompletedIds: string[];
  courseLastLesson?: { moduleSlug: string; lessonSlug: string };
  courseQuizScores: Record<string, CourseQuizScore>;
  recentVisits: Array<{ route: string; titleBn: string; titleEn: string; visitedAt: string }>;
  recentSearches: string[];
  tasbihCounts: Record<string, number>;
  worshipLog: DailyWorshipLog;
  worshipHistory: Record<string, DailyWorshipLog>;
  day30Plan: Record<number, Day30CheckItem>;
  adminQueue: AdminContentRecord[];
  customArticles: EncyclopediaArticle[];
  articleOverrides: Record<string, Partial<EncyclopediaArticle>>;
  customCategories: EncyclopediaCategory[];
  correctionReports: CorrectionReport[];
  ayahNotes: Record<string, string>;
}
