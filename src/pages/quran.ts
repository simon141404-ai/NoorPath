import { openAyahCardModal } from '../components/ayahCardModal';
import { icons } from '../components/icons';
import { setJuzExplorerFilterHandler } from '../components/juzModal';
import { openTafsirModal } from '../components/tafsirModal';
import { getAyahFazilat } from '../data/ayahFazilatData';
import { copyToClipboard, showToast } from '../components/toast';
import { getAudioState, playAyah, RECITERS, setReciter, subscribeAudio, togglePlayPause } from '../core/audioPlayer';
import { mountReaderChrome, renderAudioPanel, renderReaderToolbar, type ReaderConfig } from '../components/readerChrome';
import {
  getChapterTranslation,
  getTranslationLang,
  getTranslationOption,
  isTranslationLoading,
  loadChapterTranslation,
  setTranslationLang,
  subscribeTranslations,
  TRANSLATION_OPTIONS,
} from '../core/quranTranslations';
import { localizeNumber } from '../core/calculations';
import { navigate } from '../core/router';
import { escapeHtml, t } from '../core/i18n';
import { getCachedSurahNumbers, loadSurahData, readCachedSurah } from '../core/quranAdapter';
import { getBundledWbw, loadSurahWbw, readCachedWbw } from '../core/quranWbwAdapter';
import { isSajdaAyah, KHATM_TOTAL_JUZ, khatmDayIndex, quranAyahHref, SAJDA_DUA_BN, SAJDA_DUA_EN, surahProgressPercent } from '../core/quranExtras';
import { BUNDLED_WBW } from '../data/quranWbwData';
import {
  ENRICHED_SURAHS,
  filterAndSortSurahs,
  filterJuzBreakdowns,
  getQuranCorpusStats,
  JUZ_BREAKDOWNS,
  matchSurahsByQuery,
  normalizeDigits,
  type EnrichedSurah,
  type JuzBreakdown,
  type RevelationFilter,
  type SurahSortMode,
} from '../core/quranExplorer';
import { addReadingSeconds, getAyahNote, markSurahComplete, getQuranOverallPercent, getReadAyahCount, getState, getSurahProgress, hasStartedQuran, isBookmarked, QURAN_TOTAL_AYAHS, recordLastRead, recordVisit, saveAyahNote, toggleBookmark, toggleWorshipItem, updatePrefs } from '../core/store';
import { getBundledSurah, JUZ_INDEX, QURAN_META } from '../data/quranData';
import type { AyahWord, BundledSurah, Language, SurahWbwMap, WbwDisplayLang } from '../types';

let quranSearch = '';
let quranView: 'surah' | 'juz' = 'surah';
let quranFilter: RevelationFilter = 'all';
let quranJuzFilter = 0; // 0 = all 30 Juz
let quranSort: SurahSortMode = 'number_asc';
const expandedJuz = new Set<number>([1, 30]);

setJuzExplorerFilterHandler((juzNum, view) => {
  quranJuzFilter = Math.max(0, Math.min(30, juzNum));
  quranView = view;
  quranFilter = 'all';
  quranSearch = '';
  if (quranJuzFilter > 0) expandedJuz.add(quranJuzFilter);
});

const SURAH_LOOKUP = new Map<number, EnrichedSurah>(ENRICHED_SURAHS.map((s) => [s.number, s]));

function formatJuzSpan(rangeLabel: string, lang: Language): string {
  return rangeLabel
    .split('–')
    .map((p) => localizeNumber(p, lang))
    .join('–');
}

function renderSurahCard(s: EnrichedSurah, cachedNums: Set<number>, lang: Language): string {
  const prefs = getState().prefs;
  const audio = getAudioState();
  const isLastRead = prefs.lastReadSurah === s.number;
  const hasWbw = Boolean(getBundledWbw(s.number)) || Boolean(readCachedWbw(s.number));
  const isCurrent = audio.surahNumber === s.number;
  const isPlaying = isCurrent && audio.playing;
  const isCached = !s.hasBundledText && cachedNums.has(s.number);
  const revLabel = s.revelationType === 'meccan' ? t(lang, 'মাক্কী', 'Meccan') : t(lang, 'মাদানী', 'Medinan');
  const revTone =
    s.revelationType === 'meccan'
      ? 'text-[var(--np-gold)]'
      : 'text-[var(--np-primary)]';
  const offlineLabel = s.hasBundledText
    ? t(lang, 'অফলাইন', 'Offline')
    : isCached
      ? t(lang, 'ক্যাশকৃত', 'Cached')
      : '';
  const juzText = `${t(lang, 'পারা', 'Juz')} ${formatJuzSpan(s.juzRangeLabel, lang)}`;
  const surahTitle = lang === 'bn' ? `সূরা ${s.nameBn}` : `Surah ${s.nameEn}`;
  const progress = getSurahProgress(s.number);

  return `
    <article data-surah-card="${s.number}" class="np-surface rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors ${isCurrent ? 'border-[var(--np-primary)] ring-1 ring-[var(--np-primary)]/20' : 'hover:border-[var(--np-primary)]/70'}">
      <a href="/quran/${s.number}" class="flex items-start justify-between gap-3 group min-w-0">
        <div class="flex items-start gap-3 min-w-0">
          <div class="h-10 w-10 rounded-lg ${s.hasBundledText || isCached ? 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]' : 'bg-[var(--np-surface-soft)] text-[var(--np-text-secondary)]'} font-bold text-sm flex items-center justify-center shrink-0 tabular-nums mt-0.5">
            ${localizeNumber(s.number, lang)}
          </div>
          <div class="min-w-0">
            <h2 class="font-semibold text-[var(--np-text)] group-hover:text-[var(--np-primary)] transition-colors truncate">${lang === 'bn' ? s.nameBn : s.nameEn}</h2>
            <p class="text-xs text-[var(--np-text-muted)] truncate">${lang === 'bn' ? s.meaningBn : s.meaningEn}</p>
            ${
              isLastRead
                ? `<span class="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-[var(--np-primary-soft)] text-[10px] font-semibold text-[var(--np-primary)] tabular-nums">${t(lang, 'শেষ পড়া', 'Last read')} · ${localizeNumber(Math.max(1, prefs.lastReadAyah), lang)}</span>`
                : ''
            }
            ${
              progress > 0
                ? `<span class="inline-flex items-center gap-1.5 mt-1 ml-1" title="${t(lang, 'পাঠ অগ্রগতি', 'Reading progress')}">
                    <span class="h-1 w-12 rounded-full bg-[var(--np-surface-soft)] overflow-hidden"><span class="block h-full bg-[var(--np-gold)]" style="width:${progress}%"></span></span>
                    <span class="text-[10px] font-semibold text-[var(--np-gold)] tabular-nums">${progress >= 100 ? t(lang, 'পাঠ সম্পন্ন', 'Completed') : `${localizeNumber(progress, lang)}% ${t(lang, 'পঠিত', 'read')}`}</span>
                  </span>`
                : ''
            }
          </div>
        </div>
        <div class="font-arabic text-xl text-[var(--np-primary)] shrink-0 leading-tight" dir="rtl" lang="ar">${s.nameArabic}</div>
      </a>

      <div class="pt-2.5 border-t border-[var(--np-border)] flex items-center justify-between gap-2 text-xs">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[var(--np-text-muted)] min-w-0">
          <span class="font-semibold ${revTone}">${revLabel}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular-nums">${localizeNumber(s.ayahCount, lang)} ${t(lang, 'আয়াত', 'Ayahs')}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular-nums">${juzText}</span>
          ${offlineLabel ? `<span aria-hidden="true">·</span><span class="text-[var(--np-primary)] font-medium">${offlineLabel}</span>` : ''}
          ${hasWbw ? `<span aria-hidden="true">·</span><span class="text-[var(--np-gold)] font-medium">${t(lang, 'শব্দে শব্দে', 'WBW')}</span>` : ''}
        </div>
        <button
          type="button"
          data-quick-play="${s.number}:1"
          data-surah-title="${escapeHtml(surahTitle)}"
          data-surah-total="${s.ayahCount}"
          class="min-h-[32px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors ${isPlaying ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'}"
          aria-label="${isPlaying ? t(lang, 'বিরতি দিন', 'Pause') : t(lang, 'তেলাওয়াত শুনুন', 'Play recitation')} ${escapeHtml(surahTitle)}"
        >
          ${isPlaying ? icons.pause : icons.play}
          <span>${isPlaying ? t(lang, 'বিরতি', 'Pause') : t(lang, 'শুনুন', 'Play')}</span>
        </button>
      </div>
    </article>
  `;
}

function renderJuzCard(jb: JuzBreakdown, cachedNums: Set<number>, lang: Language): string {
  const prefs = getState().prefs;
  const audio = getAudioState();
  const lastReadEnriched = SURAH_LOOKUP.get(prefs.lastReadSurah);
  const juzHoldsLastRead = Boolean(lastReadEnriched?.juzList.includes(jb.meta.number));
  const isExpanded = expandedJuz.has(jb.meta.number) || quranJuzFilter === jb.meta.number || Boolean(quranSearch.trim());
  const startSurah = SURAH_LOOKUP.get(jb.meta.startSurah);
  const endSurah = SURAH_LOOKUP.get(jb.endSurah);
  const isStartPlaying = audio.surahNumber === jb.meta.startSurah && audio.ayahNumber === jb.meta.startAyah && audio.playing;
  const startTitle = startSurah ? (lang === 'bn' ? `সূরা ${startSurah.nameBn}` : `Surah ${startSurah.nameEn}`) : '';
  const juzRangeText = `${localizeNumber(jb.meta.startSurah, lang)}:${localizeNumber(jb.meta.startAyah, lang)} – ${localizeNumber(jb.endSurah, lang)}:${localizeNumber(jb.endAyah, lang)}`;

  return `
    <article class="np-surface rounded-xl overflow-hidden">
      <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          data-toggle-juz="${jb.meta.number}"
          aria-expanded="${isExpanded ? 'true' : 'false'}"
          class="flex items-center gap-3.5 text-left min-w-0 flex-1 group"
        >
          <div class="h-11 w-11 rounded-lg bg-[var(--np-gold-soft)] text-[var(--np-gold)] font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
            ${localizeNumber(jb.meta.number, lang)}
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 class="font-bold text-[var(--np-text)] group-hover:text-[var(--np-primary)] transition-colors">
                ${t(lang, `পারা ${localizeNumber(jb.meta.number, 'bn')}: ${jb.meta.nameBn}`, `Juz ${jb.meta.number}: ${jb.meta.nameEn}`)}
              </h2>
              <span class="font-arabic text-lg text-[var(--np-primary)]" dir="rtl" lang="ar">${jb.meta.nameArabic}</span>
            </div>
            <p class="text-xs text-[var(--np-text-muted)] mt-0.5 tabular-nums">
              ${juzRangeText} · ${localizeNumber(jb.segments.length, lang)} ${t(lang, 'সূরা', 'Surahs')} · ${localizeNumber(jb.totalAyahs, lang)} ${t(lang, 'আয়াত', 'Ayahs')}
              ${startSurah && endSurah ? ` · ${lang === 'bn' ? startSurah.nameBn : startSurah.nameEn}${startSurah.number !== endSurah.number ? ` – ${lang === 'bn' ? endSurah.nameBn : endSurah.nameEn}` : ''}` : ''}
            </p>
            ${
              juzHoldsLastRead
                ? `<a href="${quranAyahHref(prefs.lastReadSurah, Math.max(1, prefs.lastReadAyah))}" class="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-[var(--np-primary)] hover:underline tabular-nums">
                    ${t(lang, 'শেষ পড়া:', 'Last read:')} ${localizeNumber(prefs.lastReadSurah, lang)}:${localizeNumber(Math.max(1, prefs.lastReadAyah), lang)}
                  </a>`
                : ''
            }
          </div>
        </button>

        <div class="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            data-quick-play="${jb.meta.startSurah}:${jb.meta.startAyah}"
            data-surah-title="${escapeHtml(startTitle)}"
            data-surah-total="${startSurah?.ayahCount ?? 7}"
            class="min-h-[34px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${isStartPlaying ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'}"
            aria-label="${t(lang, `পারা ${localizeNumber(jb.meta.number, 'bn')} তেলাওয়াত শুনুন`, `Play Juz ${jb.meta.number}`)}"
          >
            ${isStartPlaying ? icons.pause : icons.play}
            <span>${t(lang, 'শুনুন', 'Listen')}</span>
          </button>
          <button
            type="button"
            data-toggle-juz="${jb.meta.number}"
            aria-expanded="${isExpanded ? 'true' : 'false'}"
            aria-label="${isExpanded ? t(lang, 'সংকুচিত করুন', 'Collapse Juz breakdown') : t(lang, 'বিস্তারিত দেখুন', 'Expand Juz breakdown')}"
            class="min-h-[34px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)] transition-transform ${isExpanded ? 'text-[var(--np-primary)] border-[var(--np-primary)]/40' : ''}"
          >
            ${isExpanded ? t(lang, 'বন্ধ', 'Hide') : t(lang, 'বিস্তারিত', 'Surahs')}
          </button>
        </div>
      </div>

      ${
        isExpanded
          ? `<div class="border-t border-[var(--np-border)] bg-[var(--np-surface-soft)]/50 divide-y divide-[var(--np-border)]">
              ${jb.segments
                .map((seg) => {
                  const s = SURAH_LOOKUP.get(seg.surahNumber);
                  if (!s) return '';
                  const isOffline = s.hasBundledText || cachedNums.has(s.number);
                  const isSegPlaying = audio.surahNumber === s.number && audio.ayahNumber >= seg.startAyah && audio.ayahNumber <= seg.endAyah && audio.playing;
                  const sTitle = lang === 'bn' ? `সূরা ${s.nameBn}` : `Surah ${s.nameEn}`;
                  const rangeLabel =
                    seg.startAyah === 1 && seg.endAyah === s.ayahCount
                      ? `${t(lang, 'সম্পূর্ণ সূরা', 'Full Surah')} (${localizeNumber(seg.ayahCount, lang)} ${t(lang, 'আয়াত', 'ayahs')})`
                      : `${t(lang, 'আয়াত', 'Ayah')} ${localizeNumber(seg.startAyah, lang)}–${localizeNumber(seg.endAyah, lang)} (${localizeNumber(seg.ayahCount, lang)})`;
                  return `
                    <div class="px-4 py-3 flex items-center justify-between gap-3">
                      <a href="${quranAyahHref(s.number, seg.startAyah)}" class="flex items-center gap-3 min-w-0 flex-1 group">
                        <span class="w-8 text-xs font-bold text-[var(--np-text-muted)] tabular-nums shrink-0">${localizeNumber(s.number, lang)}</span>
                        <div class="min-w-0">
                          <div class="text-sm font-semibold text-[var(--np-text)] group-hover:text-[var(--np-primary)] truncate">
                            ${lang === 'bn' ? s.nameBn : s.nameEn}
                            <span class="font-arabic font-normal text-base text-[var(--np-primary)] ml-2" dir="rtl" lang="ar">${s.nameArabic}</span>
                          </div>
                          <div class="text-xs text-[var(--np-text-muted)] truncate tabular-nums">
                            ${s.revelationType === 'meccan' ? t(lang, 'মাক্কী', 'Meccan') : t(lang, 'মাদানী', 'Medinan')} · ${rangeLabel}${isOffline ? ` · ${t(lang, 'অফলাইন', 'Offline')}` : ''}
                          </div>
                        </div>
                      </a>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          data-quick-play="${s.number}:${seg.startAyah}"
                          data-surah-title="${escapeHtml(sTitle)}"
                          data-surah-total="${s.ayahCount}"
                          class="min-h-[30px] min-w-[30px] rounded-lg border inline-flex items-center justify-center transition-colors ${isSegPlaying ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'}"
                          aria-label="${t(lang, 'শুনুন', 'Play')} ${escapeHtml(sTitle)}"
                        >
                          ${isSegPlaying ? icons.pause : icons.play}
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : ''
      }
    </article>
  `;
}

function getWbwSurahSet(): Set<number> {
  return new Set<number>([
    ...Object.keys(BUNDLED_WBW).map(Number),
    ...ENRICHED_SURAHS.filter((s) => readCachedWbw(s.number)).map((s) => s.number),
  ]);
}

function buildResultsContent(lang: Language): { summaryHtml: string; resultsHtml: string } {
  const cachedNums = new Set(getCachedSurahNumbers());
  const wbwNums = getWbwSurahSet();
  const hasFilters = Boolean(quranSearch.trim() || quranFilter !== 'all' || quranJuzFilter > 0 || quranSort !== 'number_asc');

  if (quranView === 'juz') {
    const juzList = filterJuzBreakdowns(quranSearch, quranJuzFilter);
    const totalAyahs = juzList.reduce((acc, j) => acc + j.totalAyahs, 0);
    const summaryHtml = `
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--np-text-muted)]">
        <span class="tabular-nums">
          ${t(
            lang,
            `${localizeNumber(juzList.length, 'bn')}টি পারা প্রদর্শিত · মোট ${localizeNumber(totalAyahs.toLocaleString(), 'bn')} আয়াত`,
            `Showing ${juzList.length} Juz · ${totalAyahs.toLocaleString()} total Ayahs`
          )}
        </span>
        <div class="flex items-center gap-3">
          ${
            hasFilters
              ? `<button type="button" id="btn-reset-quran-filters" class="font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'ফিল্টার রিসেট করুন', 'Reset filters')}</button>`
              : `<button type="button" id="btn-toggle-all-juz" class="font-semibold text-[var(--np-primary)] hover:underline">${expandedJuz.size >= 30 ? t(lang, 'সব বন্ধ করুন', 'Collapse all') : t(lang, 'সব পারা খুলুন', 'Expand all')}</button>`
          }
        </div>
      </div>
    `;
    const resultsHtml =
      juzList.length === 0
        ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো পারা পাওয়া যায়নি।', 'No matching Juz found.')}</div>`
        : `<div class="space-y-3">${juzList.map((jb) => renderJuzCard(jb, cachedNums, lang)).join('')}</div>`;
    return { summaryHtml, resultsHtml };
  }

  const surahs = filterAndSortSurahs({
    search: quranSearch,
    revelation: quranFilter,
    juzFilter: quranJuzFilter,
    sort: quranSort,
    cachedSet: cachedNums,
    wbwSet: wbwNums,
  });
  const totalAyahs = surahs.reduce((sum, s) => sum + s.ayahCount, 0);
  const mec = surahs.filter((s) => s.revelationType === 'meccan').length;
  const med = surahs.length - mec;

  const summaryHtml = `
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--np-text-muted)]">
      <span class="tabular-nums">
        ${t(
          lang,
          `${localizeNumber(surahs.length, 'bn')}টি সূরা · ${localizeNumber(totalAyahs.toLocaleString(), 'bn')} আয়াত (${localizeNumber(mec, 'bn')} মাক্কী, ${localizeNumber(med, 'bn')} মাদানী)`,
          `Showing ${surahs.length} Surahs · ${totalAyahs.toLocaleString()} Ayahs (${mec} Meccan, ${med} Medinan)`
        )}
      </span>
      ${
        hasFilters
          ? `<button type="button" id="btn-reset-quran-filters" class="font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'ফিল্টার রিসেট করুন', 'Reset filters')}</button>`
          : ''
      }
    </div>
  `;

  const resultsHtml =
    surahs.length === 0
      ? `<div class="np-surface rounded-xl p-10 text-center space-y-2">
          <p class="text-sm font-medium text-[var(--np-text)]">${t(lang, 'আপনার অনুসন্ধানে কোনো সূরা পাওয়া যায়নি।', 'No matching Surahs found.')}</p>
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'নাম, অর্থ, নম্বর (যেমন ৩৬ বা 36) বা পারা ফিল্টার পরিবর্তন করে চেষ্টা করুন।', 'Try searching by name, meaning, number, Arabic title, or clearing filters.')}</p>
        </div>`
      : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${surahs.map((s) => renderSurahCard(s, cachedNums, lang)).join('')}
        </div>`;
  return { summaryHtml, resultsHtml };
}

export function renderQuranHubPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const state = getState();
  const stats = getQuranCorpusStats();
  const lastMeta = QURAN_META.find((s) => s.number === state.prefs.lastReadSurah) ?? QURAN_META[0];
  const resumeAyah = state.prefs.lastReadSurah === lastMeta.number ? Math.max(1, state.prefs.lastReadAyah) : 1;
  const resumeHref = `/quran/${lastMeta.number}${resumeAyah > 1 ? `#ayah-${resumeAyah}` : ''}`;
  const cachedNums = new Set(getCachedSurahNumbers());
  const offlineCount = QURAN_META.filter((s) => s.hasBundledText || cachedNums.has(s.number)).length;
  const wbwNums = getWbwSurahSet();
  const lastPercent = Math.max(getSurahProgress(lastMeta.number), surahProgressPercent(lastMeta.number, resumeAyah));
  const quranOverallPercent = getQuranOverallPercent();
  const quranReadAyahs = getReadAyahCount();
  const quranStarted = hasStartedQuran();
  const khatmDone = state.prefs.khatmJuzDone ?? [];
  const khatmPercent = Math.round((khatmDone.length / KHATM_TOTAL_JUZ) * 100);
  const khatmDay = khatmDayIndex(state.prefs.khatmStartISO);
  const recentSurahNums = state.recentVisits
    .map((v) => /^\/quran\/(\d{1,3})$/.exec(v.route)?.[1])
    .filter((n): n is string => Boolean(n))
    .map(Number)
    .filter((n, i, arr) => n >= 1 && n <= 114 && arr.indexOf(n) === i)
    .slice(0, 6);
  const activeReciterId = getAudioState().reciterId;
  const { summaryHtml, resultsHtml } = buildResultsContent(lang);

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-6 md:pt-8 space-y-5 np-page-enter">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">
            ${t(lang, 'সম্পূর্ণ সূরা এক্সপ্লোরার · অডিও তেলাওয়াত · অফলাইন ক্যাশিং', 'Complete Surah Explorer · Quick Recitation · Offline Caching')}
          </p>
          <h1 class="text-3xl font-bold mt-1">${t(lang, 'আল-কুরআন সূরা এক্সপ্লোরার', 'Quran Surah Explorer')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-1.5 max-w-2xl">
            ${t(
              lang,
              'সব ১১৪টি সূরা অনুসন্ধান করুন, মাক্কী ও মাদানী বিভাজন দেখুন, ৩০ পারার আয়াত-ভিত্তিক বিন্যাস জানুন এবং সরাসরি প্রতিটি সূরা বা পারার তেলাওয়াত শুনুন।',
              'Explore all 114 Surahs with revelation place, Ayah counts, exact 30-Juz breakdowns, and instant audio recitation right from the index.'
            )}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-auto">
          <a
            href="/quran/guide"
            class="np-btn-secondary px-3.5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2"
          >
            <span>${t(lang, 'নির্বাচিত আয়াত ও আদব', 'Selected Verses & Adab')}</span>
          </a>
          <button
            type="button"
            data-open-juz-modal
            data-juz-initial="${quranJuzFilter > 0 ? quranJuzFilter : lastMeta.juzStart}"
            class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2"
          >
            ${icons.book}
            <span>${t(lang, 'পারা ন্যাভিগেটর (৩০)', 'Juz Navigator (30)')}</span>
          </button>
          <a href="${resumeHref}" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
            ${t(lang, 'পড়া চালিয়ে যান', 'Continue')}: ${lang === 'bn' ? lastMeta.nameBn : lastMeta.nameEn}${
              resumeAyah > 1 ? ` · ${t(lang, 'আয়াত', 'Ayah')} ${localizeNumber(resumeAyah, lang)}` : ''
            }
          </a>
        </div>
      </header>

      <!-- Real reading progress, read straight from localStorage -->
      <section class="np-surface rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3" aria-label="${t(lang, 'আপনার পাঠ অগ্রগতি', 'Your reading progress')}">
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-xs font-bold text-[var(--np-text)]">${t(lang, 'পাঠ অগ্রগতি', 'Reading progress')}</span>
          <span class="text-[11px] font-semibold text-[var(--np-primary)] tabular-nums">${localizeNumber(quranOverallPercent, lang)}% ${t(lang, 'সম্পূর্ণ', 'complete')}</span>
        </div>
        <div class="flex-1 h-2 rounded-full bg-[var(--np-surface-muted)] overflow-hidden" role="progressbar" aria-valuenow="${quranOverallPercent}" aria-valuemin="0" aria-valuemax="100">
          <div class="h-full bg-[var(--np-primary)] transition-all duration-300" style="width:${quranOverallPercent}%"></div>
        </div>
        <span class="text-[11px] text-[var(--np-text-muted)] tabular-nums shrink-0">
          ${
            quranStarted
              ? t(
                  lang,
                  `${localizeNumber(quranReadAyahs, lang)} / ${localizeNumber(QURAN_TOTAL_AYAHS, lang)} আয়াত পড়া হয়েছে`,
                  `${quranReadAyahs} of ${QURAN_TOTAL_AYAHS} ayahs read`
                )
              : t(lang, 'এখনো শুরু করা হয়নি — সূরা আল-ফাতিহা দিয়ে শুরু করুন', 'Not started yet — begin with Surah Al-Fatihah')
          }
        </span>
      </section>

      <!-- Clean Corpus Summary Row -->
      <section class="np-surface rounded-xl px-4 py-3 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center sm:text-left" aria-label="${t(lang, 'কুরআন পরিসংখ্যান', 'Quran corpus summary')}">
        <div>
          <div class="text-lg font-bold text-[var(--np-primary)] tabular-nums">${localizeNumber(stats.totalSurahs, lang)}</div>
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'মোট সূরা', 'Total Surahs')}</div>
        </div>
        <div>
          <div class="text-lg font-bold text-[var(--np-text)] tabular-nums">${localizeNumber(stats.totalAyahs.toLocaleString(), lang)}</div>
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'মোট আয়াত', 'Total Ayahs')}</div>
        </div>
        <div>
          <div class="text-lg font-bold text-[var(--np-text)] tabular-nums">${localizeNumber(stats.totalJuz, lang)}</div>
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'মোট পারা (জুজ)', 'Juz / Para')}</div>
        </div>
        <div>
          <div class="text-lg font-bold text-[var(--np-gold)] tabular-nums">${localizeNumber(stats.meccan, lang)} / ${localizeNumber(stats.medinan, lang)}</div>
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'মাক্কী / মাদানী', 'Meccan / Medinan')}</div>
        </div>
        <div class="col-span-2 sm:col-span-1">
          <div class="text-lg font-bold text-[var(--np-primary)] tabular-nums">${localizeNumber(offlineCount, lang)}</div>
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'অফলাইনে প্রস্তুত', 'Ready Offline')}</div>
        </div>
      </section>

      <!-- Resume · Khatm plan · Recently read -->
      <section class="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        <div class="np-surface rounded-xl p-4 sm:p-5 space-y-3 lg:col-span-2">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="text-[11px] font-semibold uppercase tracking-wide text-[var(--np-gold)]">${t(lang, 'শেষ পড়া', 'Last read')}</p>
              <h2 class="text-lg font-bold text-[var(--np-text)] truncate mt-0.5">
                ${lang === 'bn' ? `সূরা ${lastMeta.nameBn}` : `Surah ${lastMeta.nameEn}`}
                <span class="font-arabic font-normal text-base text-[var(--np-primary)] ml-2" dir="rtl" lang="ar">${lastMeta.nameArabic}</span>
              </h2>
              <p class="text-xs text-[var(--np-text-muted)] tabular-nums mt-0.5">
                ${t(lang, 'আয়াত', 'Ayah')} ${localizeNumber(resumeAyah, lang)} / ${localizeNumber(lastMeta.ayahCount, lang)} · ${localizeNumber(lastPercent, lang)}%
              </p>
            </div>
            <a href="${resumeHref}" class="np-btn-primary px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5">
              ${icons.play} <span>${t(lang, 'পড়া চালিয়ে যান', 'Continue reading')}</span>
            </a>
          </div>
          <div class="h-1.5 rounded-full bg-[var(--np-surface-soft)] overflow-hidden" role="progressbar" aria-valuenow="${lastPercent}" aria-valuemin="0" aria-valuemax="100">
            <div class="h-full bg-[var(--np-primary)]" style="width:${lastPercent}%"></div>
          </div>
          ${
            recentSurahNums.length > 0
              ? `<div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span class="text-[11px] font-medium text-[var(--np-text-muted)]">${t(lang, 'সাম্প্রতিক:', 'Recent:')}</span>
                  ${recentSurahNums
                    .map((n) => {
                      const meta = QURAN_META.find((x) => x.number === n);
                      if (!meta) return '';
                      return `<a href="/quran/${n}" class="px-2 py-0.5 rounded-md border border-[var(--np-border)] text-[11px] font-medium text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] tabular-nums">${localizeNumber(n, lang)}. ${escapeHtml(lang === 'bn' ? meta.nameBn : meta.nameEn)}</a>`;
                    })
                    .join('')}
                </div>`
              : ''
          }
        </div>

        <div class="np-surface rounded-xl p-4 sm:p-5 space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wide text-[var(--np-gold)]">${t(lang, 'খতম প্ল্যান', 'Khatm plan')}</p>
              <h2 class="text-sm font-bold text-[var(--np-text)] mt-0.5">${t(lang, '৩০ দিনে ৩০ পারা', '30 Juz in 30 days')}</h2>
            </div>
            <span class="text-xs font-bold text-[var(--np-primary)] tabular-nums shrink-0">${localizeNumber(khatmDone.length, lang)}/${localizeNumber(KHATM_TOTAL_JUZ, lang)}</span>
          </div>
          <div class="h-1.5 rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
            <div class="h-full bg-[var(--np-gold)]" style="width:${khatmPercent}%"></div>
          </div>
          <p class="text-[11px] text-[var(--np-text-muted)] tabular-nums">
            ${
              khatmDay
                ? t(lang, `দিন ${localizeNumber(khatmDay, 'bn')} চলছে · আজকের লক্ষ্য পারা ${localizeNumber(Math.min(30, khatmDone.length + 1), 'bn')}`, `Day ${khatmDay} · today's target: Juz ${Math.min(30, khatmDone.length + 1)}`)
                : t(lang, 'শুরু করলে প্রতিদিন একটি পারা পড়ার ট্র্যাকিং থাকবে।', 'Start to track one Juz per day.')
            }
          </p>
          <div class="flex flex-wrap gap-1" role="group" aria-label="${t(lang, 'পারা সম্পন্ন চিহ্নিত করুন', 'Mark completed Juz')}">
            ${Array.from({ length: KHATM_TOTAL_JUZ }, (_, i) => i + 1)
              .map((n) => {
                const done = khatmDone.includes(n);
                return `<button type="button" data-khatm-juz="${n}" aria-pressed="${done}" title="${t(lang, `পারা ${localizeNumber(n, 'bn')}`, `Juz ${n}`)}" class="h-6 w-6 rounded-md text-[10px] font-bold tabular-nums border transition-colors ${done ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-muted)] hover:border-[var(--np-primary)]'}">${localizeNumber(n, lang)}</button>`;
              })
              .join('')}
          </div>
          <div class="flex items-center gap-2 pt-0.5">
            ${
              state.prefs.khatmStartISO
                ? `<button type="button" data-khatm-reset class="text-[11px] font-semibold text-[var(--np-text-muted)] hover:text-[var(--np-gold)]">${t(lang, 'রিসেট', 'Reset')}</button>`
                : `<button type="button" data-khatm-start class="np-btn-secondary px-3 py-1.5 rounded-lg text-[11px] font-semibold">${t(lang, 'খতম শুরু করুন', 'Start Khatm')}</button>`
            }
            <a href="/quran/guide" class="text-[11px] font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'বিষয়ভিত্তিক আয়াত', 'Topic verses')}</a>
          </div>
        </div>
      </section>

      <!-- Unified Explorer Controls -->
      <section class="space-y-3">
        <div class="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div class="flex flex-col sm:flex-row gap-3 flex-1">
            <div class="inline-flex p-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] self-start shrink-0">
              <button type="button" data-qview="surah" class="px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${quranView === 'surah' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">
                ${t(lang, 'সূরা তালিকা (১১৪)', 'Surahs (114)')}
              </button>
              <button type="button" data-qview="juz" class="px-4 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${quranView === 'juz' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">
                ${t(lang, 'পারা বিন্যাস (৩০)', 'Juz Breakdown (30)')}
              </button>
            </div>
            <div class="relative flex-1 max-w-md">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
              <input
                id="quran-search-input"
                type="search"
                value="${escapeHtml(quranSearch)}"
                placeholder="${quranView === 'surah' ? t(lang, 'সূরার নাম, অর্থ, আরবি বা নম্বর (৩৬)...', 'Search name, meaning, Arabic, or number...') : t(lang, 'পারা বা সূরার নাম খুঁজুন...', 'Search Juz or Surah name...')}"
                aria-label="${t(lang, 'কুরআন অনুসন্ধান', 'Search Quran')}"
                class="w-full h-11 pl-10 pr-4 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)] placeholder:text-[var(--np-text-muted)]"
              />
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <label class="sr-only" for="quran-juz-select">${t(lang, 'পারা ফিল্টার', 'Filter by Juz')}</label>
            <select id="quran-juz-select" class="h-10 w-full sm:w-auto px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs font-medium text-[var(--np-text)]">
              <option value="0" ${quranJuzFilter === 0 ? 'selected' : ''}>${t(lang, 'সব পারা (৩০)', 'All Juz (30)')}</option>
              ${JUZ_INDEX.map(
                (j) => `<option value="${j.number}" ${quranJuzFilter === j.number ? 'selected' : ''}>${t(lang, `পারা ${localizeNumber(j.number, 'bn')} — ${j.nameBn}`, `Juz ${j.number} — ${j.nameEn}`)}</option>`
              ).join('')}
            </select>

            ${
              quranView === 'surah'
                ? `<label class="sr-only" for="quran-sort-select">${t(lang, 'সাজানোর ক্রম', 'Sort Surahs')}</label>
                  <select id="quran-sort-select" class="h-10 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs font-medium text-[var(--np-text)]">
                    <option value="number_asc" ${quranSort === 'number_asc' ? 'selected' : ''}>${t(lang, 'ক্রম: ১ → ১১৪', 'Order: 1 → 114')}</option>
                    <option value="number_desc" ${quranSort === 'number_desc' ? 'selected' : ''}>${t(lang, 'ক্রম: ১১৪ → ১', 'Order: 114 → 1')}</option>
                    <option value="ayah_asc" ${quranSort === 'ayah_asc' ? 'selected' : ''}>${t(lang, 'কম আয়াত আগে', 'Shortest First')}</option>
                    <option value="ayah_desc" ${quranSort === 'ayah_desc' ? 'selected' : ''}>${t(lang, 'বেশি আয়াত আগে', 'Longest First')}</option>
                    <option value="alpha" ${quranSort === 'alpha' ? 'selected' : ''}>${t(lang, 'নাম (A–Z)', 'Name (A–Z)')}</option>
                  </select>`
                : ''
            }

            <label class="sr-only" for="quran-reciter-select">${t(lang, 'ক্বারী নির্বাচন', 'Select reciter')}</label>
            <select id="quran-reciter-select" class="h-10 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs font-medium text-[var(--np-text)]">
              ${RECITERS.map(
                (r) => `<option value="${r.id}" ${activeReciterId === r.id ? 'selected' : ''}>${lang === 'bn' ? r.nameBn : r.nameEn}</option>`
              ).join('')}
            </select>
          </div>
        </div>

        ${
          quranView === 'surah'
            ? `<div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)]">
                  ${([
                    ['all', t(lang, `সব (${localizeNumber(stats.totalSurahs, 'bn')})`, `All (${stats.totalSurahs})`)],
                    ['meccan', t(lang, `মাক্কী (${localizeNumber(stats.meccan, 'bn')})`, `Meccan (${stats.meccan})`)],
                    ['medinan', t(lang, `মাদানী (${localizeNumber(stats.medinan, 'bn')})`, `Medinan (${stats.medinan})`)],
                    ['offline', t(lang, `অফলাইন (${localizeNumber(offlineCount, 'bn')})`, `Offline (${offlineCount})`)],
                    ['wbw', t(lang, `শব্দে শব্দে (${localizeNumber(wbwNums.size, 'bn')})`, `Word-by-word (${wbwNums.size})`)],
                  ] as const)
                    .map(
                      ([id, label]) => `<button type="button" data-qfilter="${id}" class="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${quranFilter === id ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'}">${label}</button>`
                    )
                    .join('')}
                </div>
                <div id="quran-summary-bar">${summaryHtml}</div>
              </div>`
            : `<div id="quran-summary-bar">${summaryHtml}</div>`
        }
      </section>

      <div id="quran-results-area">${resultsHtml}</div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const updateResultsOnly = () => {
        const currentLang = getState().prefs.language;
        const { summaryHtml: nextSummary, resultsHtml: nextResults } = buildResultsContent(currentLang);
        const summaryEl = el.querySelector('#quran-summary-bar');
        const resultsEl = el.querySelector('#quran-results-area');
        if (summaryEl) summaryEl.innerHTML = nextSummary;
        if (resultsEl) resultsEl.innerHTML = nextResults;
      };

      const rerenderAll = () => {
        const next = renderQuranHubPage(getState().prefs.language);
        el.innerHTML = next.html;
        cleanupPrev();
        cleanupPrev = next.mount(el);
      };

      const onInput = (e: Event) => {
        const target = e.target as HTMLInputElement | null;
        if (target?.id === 'quran-search-input') {
          quranSearch = target.value;
          updateResultsOnly();
        }
      };

      const onChange = (e: Event) => {
        const target = e.target as HTMLSelectElement | null;
        if (!target) return;
        if (target.id === 'quran-juz-select') {
          quranJuzFilter = Number(target.value) || 0;
          if (quranJuzFilter > 0) expandedJuz.add(quranJuzFilter);
          updateResultsOnly();
        } else if (target.id === 'quran-sort-select') {
          quranSort = target.value as SurahSortMode;
          updateResultsOnly();
        } else if (target.id === 'quran-reciter-select') {
          setReciter(target.value);
        }
      };

      const onClick = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        const playBtn = target.closest('[data-quick-play]') as HTMLElement | null;
        if (playBtn) {
          e.preventDefault();
          e.stopPropagation();
          const [surahStr, ayahStr] = (playBtn.dataset.quickPlay ?? '1:1').split(':');
          const surahNum = Number(surahStr);
          const ayahNum = Number(ayahStr) || 1;
          const total = Number(playBtn.dataset.surahTotal) || 7;
          const title = playBtn.dataset.surahTitle ?? '';
          const audio = getAudioState();
          if (audio.surahNumber === surahNum && audio.ayahNumber === ayahNum) {
            togglePlayPause();
          } else {
            playAyah(surahNum, ayahNum, total, title);
          }
          if (!getState().worshipLog.quranRead) {
            toggleWorshipItem('quranRead');
          }
          return;
        }

        const viewBtn = target.closest('[data-qview]') as HTMLElement | null;
        if (viewBtn) {
          quranView = viewBtn.dataset.qview as typeof quranView;
          rerenderAll();
          return;
        }

        const filterBtn = target.closest('[data-qfilter]') as HTMLElement | null;
        if (filterBtn) {
          quranFilter = filterBtn.dataset.qfilter as RevelationFilter;
          el.querySelectorAll('[data-qfilter]').forEach((b) => {
            const active = (b as HTMLElement).dataset.qfilter === quranFilter;
            b.className = `px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${active ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'}`;
          });
          updateResultsOnly();
          return;
        }

        const juzToggle = target.closest('[data-toggle-juz]') as HTMLElement | null;
        if (juzToggle) {
          const jn = Number(juzToggle.dataset.toggleJuz);
          if (expandedJuz.has(jn)) expandedJuz.delete(jn);
          else expandedJuz.add(jn);
          updateResultsOnly();
          return;
        }

        if (target.closest('#btn-toggle-all-juz')) {
          if (expandedJuz.size >= 30) expandedJuz.clear();
          else JUZ_BREAKDOWNS.forEach((jb) => expandedJuz.add(jb.meta.number));
          updateResultsOnly();
          return;
        }

        const khatmBtn = target.closest('[data-khatm-juz]') as HTMLElement | null;
        if (khatmBtn) {
          const juzNum = Number(khatmBtn.dataset.khatmJuz);
          const prefs = getState().prefs;
          const done = new Set(prefs.khatmJuzDone ?? []);
          if (done.has(juzNum)) done.delete(juzNum);
          else done.add(juzNum);
          updatePrefs({
            khatmJuzDone: [...done].sort((a, b) => a - b),
            khatmStartISO: prefs.khatmStartISO ?? new Date().toISOString().slice(0, 10),
          });
          return;
        }

        if (target.closest('[data-khatm-start]')) {
          updatePrefs({ khatmStartISO: new Date().toISOString().slice(0, 10), khatmJuzDone: [] });
          showToast(t(lang, 'খতম প্ল্যান শুরু হয়েছে — প্রতিদিন একটি পারা।', 'Khatm plan started — one Juz a day.'));
          return;
        }

        if (target.closest('[data-khatm-reset]')) {
          updatePrefs({ khatmStartISO: null, khatmJuzDone: [] });
          return;
        }

        if (target.closest('#btn-reset-quran-filters')) {
          quranSearch = '';
          quranFilter = 'all';
          quranJuzFilter = 0;
          quranSort = 'number_asc';
          rerenderAll();
        }
      };

      const unsubAudio = subscribeAudio(() => {
        updateResultsOnly();
      });

      el.addEventListener('input', onInput);
      el.addEventListener('change', onChange);
      el.addEventListener('click', onClick);

      let cleanupPrev = () => {
        unsubAudio();
        el.removeEventListener('input', onInput);
        el.removeEventListener('change', onChange);
        el.removeEventListener('click', onClick);
      };

      return () => cleanupPrev();
    },
  };
}

const perAyahWbwExpanded = new Map<number, Set<number>>();

function getExpandedSet(surahNumber: number): Set<number> {
  let set = perAyahWbwExpanded.get(surahNumber);
  if (!set) {
    set = new Set<number>();
    perAyahWbwExpanded.set(surahNumber, set);
  }
  return set;
}

function renderWbwTiles(words: AyahWord[], wbwLang: WbwDisplayLang, fontSize: number, memorize = false, lang: Language = 'bn'): string {
  const wordFontSize = Math.max(20, Math.min(34, fontSize - 2));
  const showBn = wbwLang === 'both' || wbwLang === 'bn';
  const showEn = wbwLang === 'both' || wbwLang === 'en';
  return `
    <div class="flex flex-wrap gap-2.5 pt-1" dir="rtl" role="list" aria-label="Word-by-word breakdown">
      ${words
        .map(
          (w, i) => `
          <div role="listitem" class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] min-w-[78px] max-w-[196px] hover:border-[var(--np-primary)] transition-colors flex flex-col items-stretch">
            <button type="button" data-wbw-word="${i}" aria-expanded="false" class="px-3 py-2.5 text-center flex flex-col items-center justify-start gap-1 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--np-primary)]">
              <span class="font-arabic text-[var(--np-text)] leading-[1.85] ${memorize ? 'np-memorize-hidden' : ''}" style="font-size:${wordFontSize}px" lang="ar">${escapeHtml(w.arabic)}</span>
              ${w.transliteration ? `<span class="text-[11px] text-[var(--np-text-muted)] leading-tight" dir="ltr">${escapeHtml(w.transliteration)}</span>` : ''}
              ${showBn && w.bn ? `<span class="text-xs font-medium text-[var(--np-primary)] leading-snug" dir="ltr">${escapeHtml(w.bn)}</span>` : ''}
              ${showEn && w.en ? `<span class="text-[11px] text-[var(--np-text-secondary)] leading-snug" dir="ltr">${escapeHtml(w.en)}</span>` : ''}
            </button>
            <div data-wbw-detail hidden class="px-3 pb-2.5 pt-0 text-[10px] leading-snug text-[var(--np-text-muted)] border-t border-[var(--np-border)] space-y-0.5" dir="ltr">
              <p class="font-semibold text-[var(--np-text-secondary)]">${t(lang, 'শব্দ', 'Word')} ${i + 1}${w.transliteration ? ` · ${escapeHtml(w.transliteration)}` : ''}</p>
              ${w.bn ? `<p>${escapeHtml(w.bn)}</p>` : ''}
              ${w.en ? `<p>${escapeHtml(w.en)}</p>` : ''}
            </div>
          </div>`
        )
        .join('')}
    </div>
  `;
}

interface ReaderRenderOptions {
  surah: BundledSurah;
  lang: Language;
  fontSize: number;
  wordByWord: boolean;
  wbwLang: WbwDisplayLang;
  wbwMap: SurahWbwMap | null;
  wbwLoading?: boolean;
  wbwError?: boolean;
  notice?: string;
}

const openNoteKeys = new Set<string>();
let readerSurahFilter = '';
let mobileSurahPickerOpen = false;

function renderSurahListItems(activeNum: number, query: string, lang: Language): string {
  const list = matchSurahsByQuery(ENRICHED_SURAHS, query);
  if (list.length === 0) {
    return `<p class="px-3 py-6 text-center text-xs text-[var(--np-text-muted)]">${t(lang, 'কোনো সূরা পাওয়া যায়নি।', 'No matching Surah.')}</p>`;
  }
  return list
    .map((s) => {
      const active = s.number === activeNum;
      const revLabel = s.revelationType === 'meccan' ? t(lang, 'মাক্কী', 'Meccan') : t(lang, 'মাদানী', 'Medinan');
      const progress = getSurahProgress(s.number);
      return `
        <a
          href="/quran/${s.number}"
          data-surah-nav="${s.number}"
          class="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border transition-colors ${
            active
              ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
              : 'border-transparent hover:bg-[var(--np-surface-soft)] text-[var(--np-text)]'
          }"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="h-7 w-7 rounded-lg text-[11px] font-bold tabular-nums inline-flex items-center justify-center shrink-0 ${
              active
                ? 'bg-white/15 text-[var(--np-primary-text)]'
                : 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]'
            }">${localizeNumber(s.number, lang)}</span>
            <div class="min-w-0">
              <div class="text-xs font-semibold truncate">${escapeHtml(lang === 'bn' ? s.nameBn : s.nameEn)}</div>
              <div class="text-[10px] truncate ${active ? 'opacity-85' : 'text-[var(--np-text-muted)]'}">
                ${revLabel} · ${localizeNumber(s.ayahCount, lang)} ${t(lang, 'আয়াত', 'Ayahs')}<span data-surah-nav-percent="${s.number}" class="font-semibold ${active ? 'text-[#EED9A4]' : 'text-[var(--np-gold)]'} ${progress > 0 ? '' : 'hidden'}">${
                  progress > 0 ? ` · ${localizeNumber(progress, lang)}%` : ''
                }</span>
              </div>
            </div>
          </div>
          <span class="font-arabic text-base shrink-0 ${active ? 'text-[#EED9A4]' : 'text-[var(--np-primary)]'}" dir="rtl" lang="ar">${s.nameArabic}</span>
        </a>
      `;
    })
    .join('');
}

function renderSurahSkeleton(meta: EnrichedSurah | undefined, lang: Language): string {
  return `
    <div class="np-surface rounded-2xl p-5 sm:p-8 space-y-6" aria-busy="true">
      <div class="text-center pb-6 border-b border-[var(--np-border)] space-y-2">
        ${
          meta
            ? `<p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'সূরা', 'Surah')} ${localizeNumber(meta.number, lang)} · ${meta.revelationType === 'meccan' ? t(lang, 'মাক্কী', 'Meccan') : t(lang, 'মাদানী', 'Medinan')} · ${localizeNumber(meta.ayahCount, lang)} ${t(lang, 'আয়াত', 'Ayahs')}</p>
               <h1 class="font-arabic text-4xl text-[var(--np-primary)]" dir="rtl" lang="ar">${meta.nameArabic}</h1>
               <p class="text-xl font-bold">${escapeHtml(lang === 'bn' ? meta.nameBn : meta.nameEn)}</p>`
            : ''
        }
        <p class="text-xs text-[var(--np-gold)] font-medium pt-1">${t(lang, 'আয়াতসমূহ লোড হচ্ছে...', 'Loading Surah ayahs...')}</p>
      </div>
      <div class="space-y-6 animate-pulse">
        ${[1, 2, 3, 4]
          .map(
            () => `
          <div class="space-y-3 pb-5 border-b border-[var(--np-border)]">
            <div class="flex items-center justify-between">
              <div class="h-4 w-20 rounded bg-[var(--np-surface-muted)]"></div>
              <div class="h-7 w-48 rounded-lg bg-[var(--np-surface-muted)]"></div>
            </div>
            <div class="h-8 w-full rounded bg-[var(--np-surface-muted)]"></div>
            <div class="h-4 w-3/4 rounded bg-[var(--np-surface-muted)]"></div>
            <div class="h-4 w-11/12 rounded bg-[var(--np-surface-muted)]"></div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

/** End-of-surah card: the explicit way to record that a surah has been read through. */
function renderSurahCompleteCard(surah: number, totalAyahs: number, lang: Language): string {
  const done = getSurahProgress(surah) >= 100;
  return `
    <div data-surah-complete-card data-complete="${done ? 'true' : 'false'}"
      class="mt-6 rounded-xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
        done
          ? 'border-[var(--np-primary)]/35 bg-[var(--np-primary-soft)]'
          : 'border-[var(--np-border)] bg-[var(--np-surface-soft)]'
      }">
      <div class="min-w-0">
        <p data-surah-complete-label class="text-sm font-semibold text-[var(--np-text)]">${
          done
            ? `✓ ${t(lang, 'এই সূরা পাঠ সম্পন্ন', 'This surah is marked as read')}`
            : t(lang, 'সূরা শেষ পর্যন্ত পড়েছেন?', 'Finished this surah?')
        }</p>
        <p data-surah-complete-hint class="text-xs text-[var(--np-text-muted)] mt-0.5">${
          done
            ? t(lang, `মোট ${localizeNumber(totalAyahs, lang)} আয়াত — অগ্রগতিতে ১০০% যুক্ত আছে।`, `${totalAyahs} ayahs — counted as 100% in your progress.`)
            : t(lang, `মোট ${localizeNumber(totalAyahs, lang)} আয়াত — অগ্রগতিতে ১০০% যোগ হবে।`, `${totalAyahs} ayahs — adds 100% to your progress.`)
        }</p>
      </div>
      <button type="button" data-mark-surah-read
        class="np-btn-primary px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 ${done ? 'hidden' : ''}">
        ${t(lang, 'পাঠ সম্পন্ন হিসেবে চিহ্নিত করুন', 'Mark as read')}
      </button>
    </div>
  `;
}

function renderSurahContent(opts: ReaderRenderOptions): string {
  const { surah, lang, fontSize, wordByWord, wbwLang, wbwMap, wbwLoading, wbwError, notice } = opts;
  const enriched = SURAH_LOOKUP.get(surah.meta.number);
  const juzSpanText = enriched ? formatJuzSpan(enriched.juzRangeLabel, lang) : localizeNumber(surah.meta.juzStart, lang);
  const surahTitle = lang === 'bn' ? `সূরা ${surah.meta.nameBn}` : `Surah ${surah.meta.nameEn}`;
  const expandedSet = getExpandedSet(surah.meta.number);
  const anyWbwActive = wordByWord || expandedSet.size > 0;
  const isBundledWbw = Boolean(getBundledWbw(surah.meta.number));
  const memorize = getState().prefs.memorizeMode;
  const audio = getAudioState();
  const trLang = getTranslationLang();
  const trOption = getTranslationOption(trLang);
  const trMap = trLang === 'bn' || trLang === 'en' ? null : getChapterTranslation(surah.meta.number, trLang);
  const trLoading = trLang !== 'bn' && trLang !== 'en' && isTranslationLoading(surah.meta.number, trLang);

  const renderAyahTranslation = (a: (typeof surah.ayahs)[number]): string => {
    if (trLang === 'bn' || trLang === 'en') {
      const primary = lang === 'en' ? a.translationEn : a.translationBn;
      const secondary = lang === 'en' ? a.translationBn : a.translationEn;
      return `
        ${primary ? `<p class="text-base text-[var(--np-text)] leading-relaxed">${escapeHtml(primary)}</p>` : ''}
        ${secondary ? `<p class="text-xs text-[var(--np-text-muted)] leading-relaxed">${escapeHtml(secondary)}</p>` : ''}`;
    }
    const translated = trMap?.[a.numberInSurah];
    if (translated) {
      return `<p dir="${trOption.rtl ? 'rtl' : 'ltr'}" class="text-base text-[var(--np-text)] leading-relaxed ${
        trOption.rtl ? 'text-right np-rtl-script' : ''
      }">${escapeHtml(translated)}</p>
        <p class="text-[10px] font-semibold uppercase tracking-wide text-[var(--np-text-muted)]">${escapeHtml(
          lang === 'bn' ? trOption.labelBn : trOption.labelEn
        )} · ${escapeHtml(trOption.nativeLabel)}</p>`;
    }
    return `<p class="text-xs text-[var(--np-gold)]">${
      trLoading
        ? t(lang, `${trOption.labelBn} অনুবাদ লোড হচ্ছে…`, `Loading ${trOption.labelEn} translation…`)
        : t(lang, `${trOption.labelBn} অনুবাদ এখনো ডাউনলোড হয়নি — ইন্টারনেট সংযোগসহ আবার চেষ্টা করুন।`, `${trOption.labelEn} translation is not available offline yet.`)
    }</p>`;
  };

  const langChip = (mode: WbwDisplayLang, labelBn: string, labelEn: string) => {
    const active = wbwLang === mode;
    return `<button type="button" data-wbw-lang="${mode}" class="px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
      active
        ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm'
        : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'
    }">${t(lang, labelBn, labelEn)}</button>`;
  };

  return `
    <article class="np-surface rounded-2xl p-4 sm:p-7">
      <div class="text-center pb-6 border-b border-[var(--np-border)]">
        <p class="text-xs text-[var(--np-text-muted)]">
          ${t(lang, 'সূরা', 'Surah')} ${localizeNumber(surah.meta.number, lang)} · ${surah.meta.revelationType === 'meccan' ? t(lang, 'মাক্কী', 'Meccan') : t(lang, 'মাদানী', 'Medinan')} · ${localizeNumber(surah.meta.ayahCount, lang)} ${t(lang, 'আয়াত', 'Ayahs')} · ${t(lang, 'পারা', 'Juz')} ${juzSpanText}
        </p>
        <h1 class="mt-2 font-arabic text-4xl text-[var(--np-primary)]" dir="rtl" lang="ar">${surah.meta.nameArabic}</h1>
        <p class="mt-1 text-xl font-bold">${lang === 'bn' ? surah.meta.nameBn : surah.meta.nameEn} <span class="font-normal text-[var(--np-text-muted)] text-base">(${lang === 'bn' ? surah.meta.meaningBn : surah.meta.meaningEn})</span></p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button type="button" data-play-ayah="1" class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5" aria-label="${t(lang, 'সম্পূর্ণ সূরা শুনুন', 'Play Surah')} ${escapeHtml(surahTitle)}">
            ${icons.play} <span>${t(lang, 'শুরু থেকে তেলাওয়াত শুনুন', 'Play from Ayah 1')}</span>
          </button>
          <button
            type="button"
            data-toggle-wbw
            aria-pressed="${wordByWord ? 'true' : 'false'}"
            class="px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
              wordByWord
                ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                : 'border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
            }"
          >
            ${icons.book} <span>${t(lang, 'শব্দে শব্দে অর্থ', 'Word-by-Word')}</span>
          </button>
          <button
            type="button"
            data-open-tafsir="1"
            class="px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-gold)] hover:text-[var(--np-gold)] transition-colors"
          >
            ${icons.scroll} <span>${t(lang, 'তাফসির খুলুন', 'Open Tafsir')}</span>
          </button>
        </div>
        ${
          anyWbwActive
            ? `<div class="mt-3 flex flex-wrap items-center justify-center gap-2">
                <div class="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)]" role="group" aria-label="${t(lang, 'শব্দ অর্থের ভাষা', 'Word meaning language')}">
                  ${langChip('both', 'উভয় (বাংলা + EN)', 'Both (BN + EN)')}
                  ${langChip('bn', 'বাংলা', 'Bengali')}
                  ${langChip('en', 'English', 'English')}
                </div>
                ${
                  isBundledWbw
                    ? `<span class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'অফলাইনে প্রস্তুত', 'Available offline')}</span>`
                    : wbwLoading
                      ? `<span class="text-[11px] text-[var(--np-gold)]">${t(lang, 'শব্দে শব্দে অর্থ লোড হচ্ছে...', 'Loading word-by-word meanings...')}</span>`
                      : wbwError
                        ? `<span class="text-[11px] text-[var(--np-gold)]">${t(lang, 'অফলাইনে শব্দে শব্দে ডেটা পাওয়া যায়নি — ইন্টারনেট সংযোগ পরীক্ষা করুন।', 'Word-by-word data unavailable offline — check connectivity.')}</span>`
                        : wbwMap
                          ? `<span class="text-[11px] text-[var(--np-primary)]">${t(lang, 'অফলাইন ক্যাশে সংরক্ষিত', 'Cached offline')}</span>`
                          : ''
                }
              </div>`
            : ''
        }
        ${notice ? `<p class="mt-3 text-xs text-[var(--np-gold)]">${notice}</p>` : ''}
      </div>

      ${
        surah.bismillahBefore
          ? `<p class="font-arabic text-2xl sm:text-3xl text-center py-6 text-[var(--np-text)] border-b border-[var(--np-border)]" dir="rtl" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>`
          : ''
      }

      <div class="divide-y divide-[var(--np-border)]">
        ${surah.ayahs
          .map((a, ayahIndex) => {
            const prevJuz = ayahIndex > 0 ? surah.ayahs[ayahIndex - 1].juz : a.juz;
            const juzDivider =
              a.juz !== prevJuz
                ? `<div class="flex items-center gap-3 py-3" role="separator" aria-label="${t(lang, `পারা ${localizeNumber(a.juz, 'bn')} শুরু`, `Juz ${a.juz} begins`)}">
                    <span class="h-px flex-1 bg-[var(--np-gold)]/40"></span>
                    <span class="px-2.5 py-1 rounded-full bg-[var(--np-gold-soft)] text-[11px] font-bold text-[var(--np-gold)] tabular-nums">${t(lang, 'পারা', 'Juz')} ${localizeNumber(a.juz, lang)}</span>
                    <span class="h-px flex-1 bg-[var(--np-gold)]/40"></span>
                  </div>`
                : '';
            const sajda = isSajdaAyah(surah.meta.number, a.numberInSurah);
            const bmKey = `${surah.meta.number}:${a.numberInSurah}`;
            const saved = isBookmarked('ayah', bmKey);
            const ayahExpanded = wordByWord || expandedSet.has(a.numberInSurah);
            const words = wbwMap?.[a.numberInSurah] ?? [];
            const showWbw = ayahExpanded && words.length > 0;
            const noteText = getAyahNote(surah.meta.number, a.numberInSurah);
            const hasNote = Boolean(noteText);
            const noteOpen = openNoteKeys.has(bmKey);
            const isPlayingThis = audio.surahNumber === surah.meta.number && audio.ayahNumber === a.numberInSurah && audio.playing;

            return `
              ${juzDivider}
              <section id="ayah-${a.numberInSurah}" class="py-6 space-y-4 scroll-mt-40" data-ayah-section="${a.numberInSurah}">
                <!-- Header & Enhanced 7-Action Bar -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span class="text-xs font-semibold text-[var(--np-text-muted)] tabular-nums shrink-0 inline-flex items-center gap-1.5">
                    ${localizeNumber(surah.meta.number, lang)}:${localizeNumber(a.numberInSurah, lang)} · ${t(lang, 'পারা', 'Juz')} ${localizeNumber(a.juz, lang)}
                    ${sajda ? `<span class="px-1.5 py-0.5 rounded bg-[var(--np-gold-soft)] text-[10px] font-bold text-[var(--np-gold)]">${t(lang, 'সিজদা', 'Sajda')}</span>` : ''}
                  </span>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-play-ayah="${a.numberInSurah}"
                      class="min-h-[32px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        isPlayingThis
                          ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]'
                          : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
                      }"
                      aria-label="${t(lang, 'আয়াত শুনুন', 'Play Ayah')} ${a.numberInSurah}"
                    >
                      ${isPlayingThis ? icons.pause : icons.play}
                      <span>${isPlayingThis ? t(lang, 'বিরতি', 'Pause') : t(lang, 'শুনুন', 'Play')}</span>
                    </button>
                    <button
                      type="button"
                      data-toggle-ayah-wbw="${a.numberInSurah}"
                      aria-pressed="${ayahExpanded ? 'true' : 'false'}"
                      class="min-h-[32px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        ayahExpanded
                          ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                          : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
                      }"
                      aria-label="${t(lang, 'শব্দে শব্দে অর্থ', 'Word-by-word')} ${a.numberInSurah}"
                    >
                      <span>${t(lang, 'শব্দে শব্দে', 'WBW')}</span>
                    </button>
                    <button
                      type="button"
                      data-open-tafsir="${a.numberInSurah}"
                      class="min-h-[32px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-gold)] hover:border-[var(--np-gold)] hover:bg-[var(--np-gold-soft)]/40 transition-colors whitespace-nowrap"
                      aria-label="${t(lang, 'তাফসির দেখুন', 'Open Tafsir for Ayah')} ${a.numberInSurah}"
                    >
                      <span>${t(lang, 'তাফসির', 'Tafsir')}</span>
                    </button>
                    <button
                      type="button"
                      data-copy-ayah="${a.numberInSurah}"
                      class="min-h-[32px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors whitespace-nowrap"
                      aria-label="${t(lang, 'আয়াত কপি করুন', 'Copy Ayah')} ${a.numberInSurah}"
                    >
                      ${icons.copy}
                      <span>${t(lang, 'কপি', 'Copy')}</span>
                    </button>
                    <button
                      type="button"
                      data-copy-ayah-link="${a.numberInSurah}"
                      class="min-h-[32px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors whitespace-nowrap"
                      aria-label="${t(lang, 'আয়াতের লিংক কপি করুন', 'Copy Ayah link')} ${a.numberInSurah}"
                    >
                      ${icons.link}
                      <span>${t(lang, 'লিংক', 'Link')}</span>
                    </button>
                    <button
                      type="button"
                      data-card-ayah="${a.numberInSurah}"
                      class="min-h-[32px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors whitespace-nowrap"
                      aria-label="${t(lang, 'আয়াত কার্ড তৈরি করুন', 'Generate PNG Card for Ayah')} ${a.numberInSurah}"
                    >
                      ${icons.imageCard}
                      <span>${t(lang, 'কার্ড', 'Card')}</span>
                    </button>
                    <button
                      type="button"
                      data-note-ayah="${a.numberInSurah}"
                      aria-expanded="${noteOpen ? 'true' : 'false'}"
                      class="min-h-[32px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        hasNote || noteOpen
                          ? 'bg-[var(--np-gold-soft)]/60 border-[var(--np-gold)] text-[var(--np-gold)]'
                          : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
                      }"
                      aria-label="${t(lang, 'ব্যক্তিগত নোট', 'Personal Note for Ayah')} ${a.numberInSurah}"
                    >
                      ${icons.note}
                      <span>${t(lang, 'নোট', 'Note')}${hasNote ? ' •' : ''}</span>
                    </button>
                    <button
                      type="button"
                      data-bm-ayah="${a.numberInSurah}"
                      class="min-h-[32px] min-w-[32px] rounded-lg border inline-flex items-center justify-center transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}"
                      aria-label="${t(lang, 'আয়াত বুকমার্ক করুন', 'Bookmark Ayah')} ${a.numberInSurah}"
                    >
                      ${icons.bookmark(saved)}
                    </button>
                  </div>
                </div>

                ${
                  showWbw
                    ? renderWbwTiles(words, wbwLang, fontSize, memorize, lang)
                    : `<p class="font-arabic text-right text-[var(--np-text)] leading-[2.05] ${memorize ? 'np-memorize-hidden' : ''}" style="font-size:${fontSize}px" dir="rtl" lang="ar">${escapeHtml(a.arabic)}</p>
                       ${
                         ayahExpanded && wbwLoading
                           ? `<p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'শব্দে শব্দে অর্থ লোড হচ্ছে...', 'Loading word-by-word meanings...')}</p>`
                           : ''
                       }`
                }
                ${
                  memorize
                    ? `<div class="flex justify-end">
                        <button type="button" data-reveal-ayah="${a.numberInSurah}" class="min-h-[30px] px-3 rounded-lg border border-[var(--np-primary)]/40 bg-[var(--np-primary-soft)] text-[11px] font-semibold text-[var(--np-primary)]">${t(lang, 'আয়াত দেখুন', 'Reveal ayah')}</button>
                      </div>`
                    : ''
                }
                ${
                  sajda
                    ? `<div class="rounded-lg border border-[var(--np-gold)]/40 bg-[var(--np-gold-soft)]/30 px-3.5 py-2.5 text-xs text-[var(--np-text-secondary)] leading-relaxed">
                        <span class="font-bold text-[var(--np-gold)]">${t(lang, 'সিজদা আয়াত', 'Sajda verse')}</span> · ${escapeHtml(lang === 'bn' ? SAJDA_DUA_BN : SAJDA_DUA_EN)}
                      </div>`
                    : ''
                }
                ${a.transliterationBn ? `<p class="text-sm text-[var(--np-text-muted)] italic">${escapeHtml(a.transliterationBn)}</p>` : ''}
                ${renderAyahTranslation(a)}
                ${(() => {
                  const faz = getAyahFazilat(surah.meta.number, a.numberInSurah);
                  if (!faz) return '';
                  return `<details class="rounded-xl border border-[var(--np-gold)]/45 bg-[var(--np-gold-soft)]/25 px-3.5 py-2.5">
                    <summary class="cursor-pointer text-xs font-bold text-[var(--np-gold)] inline-flex items-center gap-1.5">${icons.star} ${t(lang, 'এই আয়াতের ফজিলত', 'Virtue of this verse')}</summary>
                    <p class="mt-2 text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? faz.textBn : faz.textEn)}</p>
                    <p class="mt-1 text-[11px] text-[var(--np-text-muted)]">${t(lang, 'সূত্র', 'Source')}: ${escapeHtml(lang === 'bn' ? faz.sourceBn : faz.sourceEn)}</p>
                  </details>`;
                })()}

                <!-- Inline Personal Note Panel -->
                ${
                  noteOpen
                    ? `<div class="rounded-xl p-3.5 bg-[var(--np-bg)] border border-[var(--np-gold)]/40 space-y-2.5" data-note-panel="${a.numberInSurah}">
                        <label for="ayah-note-input-${a.numberInSurah}" class="block text-xs font-semibold text-[var(--np-gold)]">
                          ${t(lang, `ব্যক্তিগত নোট — আয়াত ${localizeNumber(surah.meta.number, 'bn')}:${localizeNumber(a.numberInSurah, 'bn')}`, `Personal Note — Ayah ${surah.meta.number}:${a.numberInSurah}`)}
                        </label>
                        <textarea
                          id="ayah-note-input-${a.numberInSurah}"
                          rows="3"
                          placeholder="${t(lang, 'এই আয়াত থেকে আপনার উপলব্ধি বা শিক্ষণীয় নোট লিখুন...', 'Write your reflection or study note here...')}"
                          class="w-full p-2.5 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border-strong)] text-sm text-[var(--np-text)] outline-none focus:border-[var(--np-primary)]"
                        >${escapeHtml(noteText)}</textarea>
                        <div class="flex flex-wrap items-center justify-end gap-2">
                          <button type="button" data-close-note="${a.numberInSurah}" class="np-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium">${t(lang, 'বন্ধ', 'Close')}</button>
                          <button type="button" data-save-note="${a.numberInSurah}" class="np-btn-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold">${t(lang, 'নোট সংরক্ষণ করুন', 'Save Note')}</button>
                        </div>
                      </div>`
                    : hasNote
                      ? `<div class="rounded-lg px-3.5 py-2.5 bg-[var(--np-gold-soft)]/35 border border-[var(--np-gold)]/25 text-xs text-[var(--np-text-secondary)]">
                          <span class="font-semibold text-[var(--np-gold)]">${t(lang, 'আপনার নোট:', 'Your note:')}</span> ${escapeHtml(noteText)}
                        </div>`
                      : ''
                }
              </section>
            `;
          })
          .join('')}
      </div>

      ${renderSurahCompleteCard(surah.meta.number, surah.meta.ayahCount, lang)}

      <footer class="mt-6 pt-4 border-t border-[var(--np-border)] text-xs text-[var(--np-text-muted)] space-y-1">
        <p>${lang === 'bn' ? surah.sourceNoteBn : surah.sourceNoteEn}</p>
        ${
          anyWbwActive
            ? `<p>${t(lang, 'শব্দে শব্দে অর্থ উৎস: Quran.com API v4 (বাংলা ও ইংরেজি করপাস)।', 'Word-by-word gloss source: Quran.com API v4 (Bengali & English corpus).')}</p>`
            : ''
        }
      </footer>
    </article>
  `;
}

export function renderQuranReaderPage(surahNum: number, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const safeNum = Math.max(1, Math.min(114, Number.isFinite(surahNum) ? surahNum : 1));
  const state = getState();
  const meta = QURAN_META.find((s) => s.number === safeNum) ?? QURAN_META[0];
  const enriched = SURAH_LOOKUP.get(safeNum);
  const juzSpanText = enriched ? formatJuzSpan(enriched.juzRangeLabel, lang) : localizeNumber(meta.juzStart, lang);
  const prevMeta = safeNum > 1 ? QURAN_META.find((s) => s.number === safeNum - 1) : null;
  const nextMeta = safeNum < 114 ? QURAN_META.find((s) => s.number === safeNum + 1) : null;
  let currentSurah: BundledSurah | null = getBundledSurah(safeNum) ?? readCachedSurah(safeNum);
  let currentWbw: SurahWbwMap | null = getBundledWbw(safeNum) ?? readCachedWbw(safeNum);
  let wbwLoading = false;
  let wbwError = false;
  let surahFetchFailed = false;
  const initialNotice =
    !getBundledSurah(safeNum) && currentSurah
      ? t(lang, 'এই ডিভাইসে অফলাইন ক্যাশ থেকে লোডকৃত।', 'Loaded from persistent offline device cache.')
      : undefined;
  let currentNotice = initialNotice;
  const fontSize = state.prefs.arabicFontSize;
  const wordByWord = state.prefs.wordByWord;
  const wbwLang = state.prefs.wbwLang;

  recordVisit(`/quran/${safeNum}`, `সূরা ${meta.nameBn}`, `Surah ${meta.nameEn}`);
  const savedAyah = state.prefs.lastReadSurah === safeNum ? Math.max(1, state.prefs.lastReadAyah) : 1;
  recordLastRead(safeNum, savedAyah, meta.ayahCount);

  const translationLang = getTranslationLang();
  const translationSelect = `
    <label class="inline-flex items-center gap-1.5 h-9 px-2 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] shrink-0">
      <span class="text-[11px] font-semibold text-[var(--np-text-muted)]">${t(lang, 'অনুবাদ', 'Translation')}</span>
      <select data-quran-tr-lang class="h-7 max-w-[130px] bg-transparent text-xs font-semibold text-[var(--np-text)] outline-none" aria-label="${t(lang, 'কুরআন অনুবাদের ভাষা', 'Quran translation language')}">
        ${TRANSLATION_OPTIONS.map(
          (opt) =>
            `<option value="${opt.code}" ${opt.code === translationLang ? 'selected' : ''}>${escapeHtml(
              (lang === 'bn' ? opt.labelBn : opt.labelEn) === opt.nativeLabel
                ? opt.nativeLabel
                : `${lang === 'bn' ? opt.labelBn : opt.labelEn} — ${opt.nativeLabel}`
            )}</option>`
        ).join('')}
      </select>
    </label>`;

  const readerConfig: ReaderConfig = {
    toolbarExtra: translationSelect,
    offlineKey: `surah-${safeNum}`,
    titleBn: `সূরা ${meta.nameBn}`,
    titleEn: `Surah ${meta.nameEn}`,
    subtitleBn: `পারা ${juzSpanText} · ${localizeNumber(meta.ayahCount, lang)} আয়াত`,
    subtitleEn: `Juz ${juzSpanText} · ${meta.ayahCount} ayahs`,
    route: `/quran/${safeNum}`,
    chapters: [],
    printHtml: () => {
      const body = document.querySelector('#quran-reader-body');
      if (!body) return '';
      const clone = body.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('[data-wbw-detail]').forEach((node) => node.remove());
      if (getState().prefs.printWithWbw && currentWbw) {
        clone.querySelectorAll<HTMLElement>('[data-ayah-section]').forEach((section) => {
          const ayahNum = Number(section.dataset.ayahSection);
          const words = currentWbw?.[ayahNum];
          if (!words || words.length === 0) return;
          const glosses = words
            .map((w) => `${escapeHtml(w.arabic)} — ${escapeHtml(w.bn ?? w.en ?? '')}`)
            .filter(Boolean)
            .join(' · ');
          section.insertAdjacentHTML(
            'beforeend',
            `<div style="margin-top:6px;font-size:11px;line-height:1.7;color:#444" dir="rtl">${glosses}</div>`
          );
        });
      }
      return clone.innerHTML;
    },
    bookmark: { type: 'surah', key: String(safeNum), subtitle: lang === 'bn' ? meta.nameBn : meta.nameEn },
    prev: prevMeta ? { href: `/quran/${prevMeta.number}`, labelBn: prevMeta.nameBn, labelEn: prevMeta.nameEn } : undefined,
    next: nextMeta ? { href: `/quran/${nextMeta.number}`, labelBn: nextMeta.nameBn, labelEn: nextMeta.nameEn } : undefined,
  };

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-5 md:pt-7 np-page-enter">
      <div class="np-reader-shell np-quran-shell flex flex-col xl:flex-row gap-6 items-start">
        <!-- Sticky 114-Surah Searchable Sidebar (Desktop) -->
        <aside class="np-hide-on-focus hidden xl:flex flex-col w-72 shrink-0 sticky top-20 h-[calc(100vh-6rem)] np-surface rounded-2xl overflow-hidden" aria-label="${t(lang, '১১৪ সূরা তালিকা', '114 Surahs list')}">
          <div class="p-3.5 border-b border-[var(--np-border)] space-y-2.5">
            <div class="flex items-center justify-between">
              <h2 class="text-xs font-bold text-[var(--np-text)]">${t(lang, 'সকল ১১৪টি সূরা', 'All 114 Surahs')}</h2>
              <a href="/quran" class="text-[11px] font-medium text-[var(--np-primary)] hover:underline">${t(lang, 'গ্রিড ভিউ', 'Explorer')}</a>
            </div>
            <div class="relative">
              <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
              <input
                id="reader-surah-search"
                type="search"
                value="${escapeHtml(readerSurahFilter)}"
                placeholder="${t(lang, 'নাম, আরবি বা নম্বর (১–১১৪)...', 'Search name or number...')}"
                class="w-full h-9 pl-9 pr-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs text-[var(--np-text)] outline-none focus:border-[var(--np-primary)]"
              />
            </div>
          </div>
          <div id="reader-surah-list" class="flex-1 overflow-y-auto p-2 space-y-0.5">
            ${renderSurahListItems(safeNum, readerSurahFilter, lang)}
          </div>
        </aside>

        <!-- Main Surah Reader Column -->
        <div class="np-reader-main flex-1 min-w-0 w-full space-y-4">
          ${renderReaderToolbar(lang, readerConfig)}
          <!-- Top Reader Controls Bar -->
          <div id="reader-top-bar" class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex items-center gap-2 min-w-0">
              <a href="/quran" class="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] transition-colors whitespace-nowrap">
                ${icons.chevronLeft} <span>${t(lang, 'সব সূরা', 'All Surahs')}</span>
              </a>
              <!-- Mobile / Tablet 114-Surah Selector Trigger -->
              <button
                type="button"
                id="btn-mobile-surah-picker"
                class="xl:hidden min-h-[36px] px-3 rounded-lg border border-[var(--np-border-strong)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text)] inline-flex items-center gap-1.5 hover:border-[var(--np-primary)]"
              >
                <span>${localizeNumber(meta.number, lang)}. ${escapeHtml(lang === 'bn' ? meta.nameBn : meta.nameEn)}</span>
                <span aria-hidden="true">▾</span>
              </button>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex items-center rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] overflow-hidden">
                <label class="sr-only" for="ayah-jump-input">${t(lang, 'আয়াত নম্বরে যান', 'Jump to ayah')}</label>
                <input
                  id="ayah-jump-input"
                  type="text"
                  inputmode="numeric"
                  placeholder="${t(lang, 'আয়াত ১২', 'Ayah 12')}"
                  class="h-9 w-24 px-2.5 bg-transparent text-xs text-[var(--np-text)] outline-none"
                />
                <button type="button" id="btn-ayah-jump" class="h-9 px-2.5 text-xs font-bold text-[var(--np-primary)] border-l border-[var(--np-border)]" aria-label="${t(lang, 'যান', 'Go')}">→</button>
              </div>
              <button
                type="button"
                data-toggle-memorize
                aria-pressed="${state.prefs.memorizeMode ? 'true' : 'false'}"
                class="min-h-[36px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  state.prefs.memorizeMode
                    ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                    : 'border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
                }"
              >
                ${icons.eye}
                <span>${t(lang, 'মুখস্থ মোড', 'Memorize')}</span>
              </button>
              <button
                type="button"
                data-toggle-print-wbw
                aria-pressed="${state.prefs.printWithWbw ? 'true' : 'false'}"
                class="hidden sm:inline-flex min-h-[36px] px-3 rounded-lg border text-xs font-semibold items-center gap-1.5 transition-colors ${
                  state.prefs.printWithWbw
                    ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                    : 'border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
                }"
              >
                <span>${t(lang, 'প্রিন্টে শব্দার্থ', 'Print WBW')}</span>
              </button>
              <button
                type="button"
                data-open-juz-modal
                data-juz-initial="${meta.juzStart}"
                class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] inline-flex items-center gap-1.5"
              >
                ${icons.book}
                <span>${t(lang, `পারা ${juzSpanText}`, `Juz ${juzSpanText}`)}</span>
              </button>
              <button type="button" data-font-delta="-2" class="min-h-[36px] px-2.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'আরবি ফন্ট ছোট করুন', 'Decrease Arabic font size')}">A-</button>
              <span class="text-xs text-[var(--np-text-muted)] tabular-nums min-w-[34px] text-center">${fontSize}px</span>
              <button type="button" data-font-delta="2" class="min-h-[36px] px-2.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'আরবি ফন্ট বড় করুন', 'Increase Arabic font size')}">A+</button>
            </div>
          </div>

          <!-- Mobile / Tablet Collapsible 114-Surah Selector Panel -->
          <div id="mobile-surah-picker-panel" class="${mobileSurahPickerOpen ? '' : 'hidden'} xl:hidden np-surface rounded-2xl p-3 space-y-2.5">
            <input
              id="mobile-surah-search"
              type="search"
              value="${escapeHtml(readerSurahFilter)}"
              placeholder="${t(lang, '১১৪ সূরার মধ্যে খুঁজুন (নাম বা নম্বর)...', 'Search 114 Surahs...')}"
              class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm text-[var(--np-text)] outline-none focus:border-[var(--np-primary)]"
            />
            <div id="mobile-surah-list" class="max-h-72 overflow-y-auto space-y-0.5">
              ${renderSurahListItems(safeNum, readerSurahFilter, lang)}
            </div>
          </div>

          <div id="quran-reader-body" data-rdr-body>
            ${
              currentSurah
                ? renderSurahContent({
                    surah: currentSurah,
                    lang,
                    fontSize,
                    wordByWord,
                    wbwLang,
                    wbwMap: currentWbw,
                    wbwLoading,
                    wbwError,
                    notice: currentNotice,
                  })
                : renderSurahSkeleton(enriched, lang)
            }
          </div>

          <!-- Prev / Next Surah Navigation -->
          <nav class="flex items-center justify-between gap-3 pt-2" aria-label="${t(lang, 'সূরা পরিবর্তন', 'Surah navigation')}">
            ${
              prevMeta
                ? `<a href="/quran/${prevMeta.number}" class="np-surface rounded-xl px-4 py-3 text-sm font-medium inline-flex items-center gap-2 hover:border-[var(--np-primary)] transition-colors">
                    ${icons.chevronLeft}
                    <span>${localizeNumber(prevMeta.number, lang)}. ${lang === 'bn' ? prevMeta.nameBn : prevMeta.nameEn}</span>
                  </a>`
                : `<div></div>`
            }
            ${
              nextMeta
                ? `<a href="/quran/${nextMeta.number}" class="np-surface rounded-xl px-4 py-3 text-sm font-medium inline-flex items-center gap-2 hover:border-[var(--np-primary)] transition-colors">
                    <span>${localizeNumber(nextMeta.number, lang)}. ${lang === 'bn' ? nextMeta.nameBn : nextMeta.nameEn}</span>
                    ${icons.chevronRight}
                  </a>`
                : `<div></div>`
            }
          </nav>
        </div>

        <!-- Right column: reading progress + TTS recitation aid (becomes the focus-mode rail) -->
        <aside class="np-focus-rail hidden xl:block w-72 shrink-0 self-start sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <div class="space-y-3 pb-1">
            <div class="np-surface rounded-xl p-4 space-y-2">
              <div class="flex items-center justify-between text-[11px] font-semibold text-[var(--np-text-muted)]">
                <span>${t(lang, 'পাঠ অগ্রগতি', 'Reading progress')}</span>
                <span data-rdr-side-percent class="tabular-nums text-[var(--np-primary)]">০%</span>
              </div>
              <div class="h-1.5 rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
                <div data-rdr-side-bar class="h-full bg-[var(--np-primary)] transition-[width] duration-150" style="width:0%"></div>
              </div>
              <p data-rdr-side-remaining class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'গণনা চলছে…', 'Calculating…')}</p>
            </div>
            ${renderAudioPanel(lang, readerConfig, true)}
          </div>
        </aside>
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      let disposed = false;
      const cleanupReader = mountReaderChrome(el, readerConfig, lang);

      const renderFetchError = () => {
        const body = el.querySelector('#quran-reader-body');
        if (!body) return;
        body.innerHTML = `
          <div class="np-surface rounded-2xl p-8 text-center space-y-4">
            <h1 class="text-2xl font-bold">${lang === 'bn' ? meta.nameBn : meta.nameEn} <span class="font-arabic font-normal text-[var(--np-primary)] ml-2" dir="rtl" lang="ar">${meta.nameArabic}</span></h1>
            <p class="text-sm text-[var(--np-text-secondary)] max-w-lg mx-auto">
              ${t(
                lang,
                'এই মুহূর্তে সূরাটি লোড করা যায়নি। আপনার ইন্টারনেট সংযোগ পরীক্ষা করে পুনরায় চেষ্টা করুন, অথবা সরাসরি তেলাওয়াত শুনুন।',
                'Unable to fetch this Surah right now. Check connectivity and retry, or listen to audio recitation.'
              )}
            </p>
            <div class="flex flex-wrap items-center justify-center gap-2.5">
              <button type="button" id="btn-fetch-surah" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
                ${icons.download} <span>${t(lang, 'পুনরায় চেষ্টা করুন', 'Retry Loading')}</span>
              </button>
              <button type="button" id="btn-play-surah-online" class="np-btn-secondary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
                ${icons.play} <span>${t(lang, 'তেলাওয়াত শুনুন', 'Play Recitation')}</span>
              </button>
            </div>
          </div>
        `;
      };

      let restartAyahObserver: () => void = () => {};

      const rerenderBody = () => {
        if (disposed) return;
        const body = el.querySelector('#quran-reader-body');
        if (!body) return;
        if (!currentSurah) {
          if (surahFetchFailed) renderFetchError();
          return;
        }
        const prefs = getState().prefs;
        body.innerHTML = renderSurahContent({
          surah: currentSurah,
          lang,
          fontSize: prefs.arabicFontSize,
          wordByWord: prefs.wordByWord,
          wbwLang: prefs.wbwLang,
          wbwMap: currentWbw,
          wbwLoading,
          wbwError,
          notice: currentNotice,
        });
        applyDeepLink();
        restartAyahObserver();
        updateAyahProgress(visibleAyah);
      };

      const ensureWbwLoaded = async () => {
        if (currentWbw || wbwLoading || !currentSurah) return;
        wbwLoading = true;
        wbwError = false;
        rerenderBody();
        const res = await loadSurahWbw(safeNum, true);
        if (disposed) return;
        wbwLoading = false;
        if (res) {
          currentWbw = res.wbw;
          wbwError = false;
        } else {
          wbwError = true;
        }
        rerenderBody();
      };

      const fetchSurahNow = async () => {
        surahFetchFailed = false;
        const body = el.querySelector('#quran-reader-body');
        if (body) body.innerHTML = renderSurahSkeleton(enriched, lang);
        const res = await loadSurahData(safeNum, true);
        if (disposed) return;
        if (res) {
          currentSurah = res.surah;
          currentNotice = lang === 'bn' ? res.noticeBn : res.noticeEn;
          rerenderBody();
          if (getState().prefs.wordByWord && !currentWbw) {
            void ensureWbwLoaded();
          }
        } else {
          surahFetchFailed = true;
          renderFetchError();
        }
      };

      // Scroll active Surah into view inside desktop sidebar
      const activeLink = el.querySelector(`#reader-surah-list a[data-surah-nav="${safeNum}"]`) as HTMLElement | null;
      activeLink?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });

      // Deep link support: /quran/2#ayah-255 or /quran/2?ayah=255
      const deepLinkAyah = (): number => {
        const fromHash = /^#ayah-(\d+)$/.exec(window.location.hash)?.[1];
        const fromQuery = new URLSearchParams(window.location.search).get('ayah');
        const parsed = Number(fromHash ?? fromQuery ?? '');
        return Number.isFinite(parsed) && parsed > 0 ? parsed : NaN;
      };
      const stickyOffset = () => {
        const header = document.querySelector('header') as HTMLElement | null;
        const toolbar = el.querySelector('.np-reader-toolbar') as HTMLElement | null;
        const headerH = header && header.offsetParent !== null ? header.getBoundingClientRect().height : 0;
        const toolbarH = toolbar ? toolbar.getBoundingClientRect().height : 0;
        return Math.round(headerH + toolbarH + 12);
      };

      let deepLinkApplied = false;
      const applyDeepLink = () => {
        if (deepLinkApplied) return;
        const ayahNum = deepLinkAyah();
        if (!Number.isFinite(ayahNum)) {
          deepLinkApplied = true;
          resumeSavedAyah();
          return;
        }
        const target = el.querySelector(`[data-ayah-section="${ayahNum}"]`) as HTMLElement | null;
        if (!target) return;
        deepLinkApplied = true;
        const scrollToTarget = () => {
          const top = target.getBoundingClientRect().top + window.scrollY - stickyOffset();
          window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
        };
        requestAnimationFrame(() => {
          scrollToTarget();
          target.classList.add('np-ayah-flash');
          window.setTimeout(() => target.classList.remove('np-ayah-flash'), 2400);
          // Fonts/word-by-word tiles can shift layout right after mount.
          window.setTimeout(scrollToTarget, 350);
        });
      };

      const scrollToAyah = (ayahNum: number) => {
        const target = el.querySelector(`[data-ayah-section="${ayahNum}"]`) as HTMLElement | null;
        if (!target) return false;
        const top = target.getBoundingClientRect().top + window.scrollY - stickyOffset();
        window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
        target.classList.add('np-ayah-flash');
        window.setTimeout(() => target.classList.remove('np-ayah-flash'), 2400);
        updateAyahProgress(ayahNum);
        return true;
      };

      /** Reopens the surah where the reader stopped; without it a refresh drops them at ayah 1. */
      const resumeSavedAyah = () => {
        if (savedAyah <= 1) return;
        const target = el.querySelector(`[data-ayah-section="${savedAyah}"]`) as HTMLElement | null;
        if (!target) return;
        const scrollToTarget = () => {
          const top = target.getBoundingClientRect().top + window.scrollY - stickyOffset();
          window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
        };
        requestAnimationFrame(() => {
          scrollToTarget();
          // Fonts and word-by-word tiles can shift layout just after mount.
          window.setTimeout(scrollToTarget, 350);
        });
        updateAyahProgress(savedAyah);
        showToast(
          t(
            lang,
            `পড়া চালিয়ে যাওয়া হচ্ছে — আয়াত ${localizeNumber(savedAyah, lang)}`,
            `Resuming at ayah ${savedAyah}`
          )
        );
      };

      const jumpToAyahInput = () => {
        const input = el.querySelector('#ayah-jump-input') as HTMLInputElement | null;
        if (!input) return;
        const parts = normalizeDigits(input.value).split(':').map((part) => part.replace(/\D/g, ''));
        const first = Number(parts[0] ?? '');
        const second = parts.length > 1 ? Number(parts[1]) : NaN;
        input.value = '';
        if (!Number.isFinite(first) || first <= 0) return;
        if (Number.isFinite(second)) {
          if (first !== safeNum && first >= 1 && first <= 114) {
            navigate(`/quran/${first}${second > 1 ? `#ayah-${second}` : ''}`);
          } else {
            scrollToAyah(second);
          }
          return;
        }
        if (first <= meta.ayahCount) {
          markUserScroll();
          scrollToAyah(first);
        } else if (first <= 114) {
          navigate(`/quran/${first}`);
        }
      };

      const estimateMinutes = (ayahs: number): number => Math.max(1, Math.round((ayahs * 20) / 60));

      /** Mirrors the stored percent onto this surah's row in the 114-surah list. */
      const syncListBadge = (pct: number) => {
        const node =
          el.querySelector(`[data-surah-nav-percent="${safeNum}"]`) ??
          document.querySelector(`[data-surah-nav-percent="${safeNum}"]`);
        if (!node) return;
        node.classList.toggle('hidden', pct <= 0);
        node.textContent = pct > 0 ? ` · ${localizeNumber(pct, lang)}%` : '';
      };

      /**
       * Single source of truth for the sidebar পাঠ অগ্রগতি card. The stored value wins over the
       * scroll position so a finished surah never drops back to 0% and the list badge, which
       * renders from the same store, can never disagree with this card.
       */
      const updateAyahProgress = (ayahNum: number) => {
        const pct = Math.max(getSurahProgress(safeNum), surahProgressPercent(safeNum, ayahNum));
        const remaining = Math.max(0, meta.ayahCount - ayahNum);
        const done = pct >= 98;

        // In focus mode the progress card is docked into a rail that lives outside `el`.
        const find = (sel: string) => el.querySelector(sel) ?? document.querySelector(sel);
        const sidePct = find('[data-rdr-side-percent]');
        const sideBar = find('[data-rdr-side-bar]') as HTMLElement | null;
        const sideRemaining = find('[data-rdr-side-remaining]');
        if (sidePct) sidePct.textContent = `${localizeNumber(pct, lang)}%`;
        if (sideBar) sideBar.style.width = `${pct}%`;
        if (sideRemaining) {
          sideRemaining.textContent = done
            ? t(lang, `পাঠ সম্পন্ন — মোট প্রায় ${localizeNumber(estimateMinutes(meta.ayahCount), lang)} মিনিট`, `Completed — about ${estimateMinutes(meta.ayahCount)} minutes total`)
            : t(lang, `বাকি আছে প্রায় ${localizeNumber(estimateMinutes(remaining), lang)} মিনিট`, `About ${estimateMinutes(remaining)} minutes left`);
        }
        if (done) syncCompleteCard(true);
        syncListBadge(pct);
      };

      /** Keeps the end-of-surah card in step with the progress card without a full re-render. */
      const syncCompleteCard = (done: boolean) => {
        const card = el.querySelector('[data-surah-complete-card]') as HTMLElement | null;
        if (!card) return;
        card.dataset.complete = done ? 'true' : 'false';
        card.querySelector('[data-mark-surah-read]')?.classList.toggle('hidden', done);
        const label = card.querySelector('[data-surah-complete-label]') as HTMLElement | null;
        if (label) {
          label.textContent = done
            ? `✓ ${t(lang, 'এই সূরা পাঠ সম্পন্ন', 'This surah is marked as read')}`
            : t(lang, 'সূরা শেষ পর্যন্ত পড়েছেন?', 'Finished this surah?');
        }
        const hint = card.querySelector('[data-surah-complete-hint]') as HTMLElement | null;
        if (hint) {
          hint.textContent = done
            ? t(
                lang,
                `মোট ${localizeNumber(meta.ayahCount, lang)} আয়াত — অগ্রগতিতে ১০০% যুক্ত আছে।`,
                `${meta.ayahCount} ayahs — counted as 100% in your progress.`
              )
            : t(
                lang,
                `মোট ${localizeNumber(meta.ayahCount, lang)} আয়াত — অগ্রগতিতে ১০০% যোগ হবে।`,
                `${meta.ayahCount} ayahs — adds 100% to your progress.`
              );
        }
        card.classList.toggle('border-[var(--np-primary)]/35', done);
        card.classList.toggle('bg-[var(--np-primary-soft)]', done);
        card.classList.toggle('border-[var(--np-border)]', !done);
        card.classList.toggle('bg-[var(--np-surface-soft)]', !done);
      };

      const currentVisibleAyah = (): number => {
        const sections = el.querySelectorAll<HTMLElement>('[data-ayah-section]');
        let current = 1;
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= 140) current = Number(section.dataset.ayahSection) || current;
          else break;
        }
        return current;
      };

      const onKeyDown = (e: KeyboardEvent) => {
        const active = document.activeElement as HTMLElement | null;
        if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const key = e.key.toLowerCase();
        if (key === 'j' || key === 'k') {
          e.preventDefault();
          const target = currentVisibleAyah() + (key === 'j' ? 1 : -1);
          markUserScroll();
          scrollToAyah(Math.max(1, Math.min(meta.ayahCount, target)));
          return;
        }
        if (key === 'm') {
          e.preventDefault();
          updatePrefs({ memorizeMode: !getState().prefs.memorizeMode });
          return;
        }
        if (e.key === ' ' && !e.shiftKey) {
          e.preventDefault();
          const audio = getAudioState();
          if (audio.playing || audio.surahNumber === safeNum) togglePlayPause();
          else {
            playAyah(safeNum, currentVisibleAyah(), meta.ayahCount, lang === 'bn' ? `সূরা ${meta.nameBn}` : `Surah ${meta.nameEn}`);
            if (!getState().worshipLog.quranRead) toggleWorshipItem('quranRead');
          }
        }
      };
      document.addEventListener('keydown', onKeyDown);

      // Real-time ayah detection: IntersectionObserver keeps the progress card honest
      // while scrolling, with a rAF-throttled scroll fallback for browsers without IO.
      let visibleAyah = savedAyah;
      const mountedAt = Date.now();
      // Programmatic resume/deep-link scrolls must not count as reading; only the reader's own
      // scrolling (or an explicit ayah jump) does, so merely opening a surah stays at 0%.
      let userScrolled = false;
      const markUserScroll = () => {
        userScrolled = true;
      };

      const commitAyah = (ayahNum: number) => {
        if (!userScrolled) return;
        if (ayahNum === visibleAyah) return;
        // The resume scroll lands a frame or two after the observer starts; the top of the
        // surah is briefly on screen and must not be mistaken for the reader going back.
        if (ayahNum < savedAyah && Date.now() - mountedAt < 1200) return;
        visibleAyah = ayahNum;
        recordLastRead(safeNum, ayahNum, meta.ayahCount);
        if (ayahNum >= meta.ayahCount - Math.ceil(meta.ayahCount * 0.02)) {
          recordLastRead(safeNum, meta.ayahCount, meta.ayahCount);
        }
        updateAyahProgress(ayahNum);
      };

      let observer: IntersectionObserver | null = null;
      restartAyahObserver = () => {
        observer?.disconnect();
        observer = null;
        if (!('IntersectionObserver' in window)) return;
        const sections = el.querySelectorAll<HTMLElement>('[data-ayah-section]');
        if (sections.length === 0) return;
        observer = new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((entry) => entry.isIntersecting)
              .map((entry) => Number((entry.target as HTMLElement).dataset.ayahSection) || 0)
              .filter((n) => n > 0);
            if (visible.length > 0) commitAyah(Math.max(...visible));
          },
          { rootMargin: '-96px 0px -55% 0px', threshold: [0, 0.25, 0.6] }
        );
        sections.forEach((section) => observer?.observe(section));
      };

      let rafPending = false;
      const onScroll = () => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          if (!observer) {
            const all = el.querySelectorAll<HTMLElement>('[data-ayah-section]');
            if (all.length === 0) return;
            let current = Number(all[0].dataset.ayahSection) || 1;
            for (const section of all) {
              if (section.getBoundingClientRect().top <= 140) current = Number(section.dataset.ayahSection) || current;
              else break;
            }
            commitAyah(current);
          }
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      // Scroll events also fire for layout shifts (late font loading, image tiles), so only
      // genuine input marks the reader as scrolling.
      for (const type of ['wheel', 'touchstart', 'touchmove', 'pointerdown'] as const) {
        window.addEventListener(type, markUserScroll, { passive: true });
      }

      /**
       * A surah that fits on one screen never scrolls, so the observer has nothing to report.
       * Once its last ayah has been on screen for a few seconds, treat it as read through.
       */
      const autoCompleteIfFullyVisible = () => {
        if (getSurahProgress(safeNum) >= 100) return;
        const last = el.querySelector(`[data-ayah-section="${meta.ayahCount}"]`) as HTMLElement | null;
        if (!last) return;
        const rect = last.getBoundingClientRect();
        if (rect.top >= window.innerHeight || rect.bottom <= 0) return;
        markSurahComplete(safeNum, meta.ayahCount);
        syncCompleteCard(true);
        updateAyahProgress(meta.ayahCount);
      };
      const autoCompleteTimer = window.setTimeout(autoCompleteIfFullyVisible, 5000);

      // Accumulate reading time (20s per ayah is a reasonable steady pace).
      const readingStartedAt = Date.now();
      const flushReadingTime = () => {
        const seconds = Math.round((Date.now() - readingStartedAt) / 1000);
        if (seconds >= 20 && seconds < 60 * 60 * 3) addReadingSeconds(seconds);
      };

      // Automatically fetch uncached Surahs from the 114 list with smooth skeleton
      if (!currentSurah) {
        void fetchSurahNow();
      } else {
        // A #ayah-N link is explicit intent, so that jump counts as reading.
        if (/#ayah-\d+/.test(window.location.hash)) markUserScroll();
        applyDeepLink();
        restartAyahObserver();
        updateAyahProgress(savedAyah);
        if ((getState().prefs.wordByWord || getExpandedSet(safeNum).size > 0) && !currentWbw) {
          void ensureWbwLoaded();
        }
      }

      const updateSurahLists = () => {
        const listHtml = renderSurahListItems(safeNum, readerSurahFilter, lang);
        const desktopList = el.querySelector('#reader-surah-list');
        const mobileList = el.querySelector('#mobile-surah-list');
        if (desktopList) desktopList.innerHTML = listHtml;
        if (mobileList) mobileList.innerHTML = listHtml;
      };

      const onInput = (e: Event) => {
        const target = e.target as HTMLInputElement | null;
        if (target?.id === 'reader-surah-search' || target?.id === 'mobile-surah-search') {
          readerSurahFilter = target.value;
          updateSurahLists();
        }
      };

      const onClick = async (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        if (target.closest('#btn-mobile-surah-picker')) {
          mobileSurahPickerOpen = !mobileSurahPickerOpen;
          el.querySelector('#mobile-surah-picker-panel')?.classList.toggle('hidden', !mobileSurahPickerOpen);
          return;
        }

        if (target.closest('[data-surah-nav]')) {
          mobileSurahPickerOpen = false;
          return;
        }

        if (target.closest('[data-mark-surah-read]')) {
          markSurahComplete(safeNum, meta.ayahCount);
          syncCompleteCard(true);
          updateAyahProgress(meta.ayahCount);
          showToast(
            t(lang, `সূরা ${meta.nameBn} পাঠ সম্পন্ন হিসেবে সংরক্ষিত হয়েছে।`, `Surah ${meta.nameEn} marked as read.`)
          );
          return;
        }

        if (target.closest('[data-toggle-wbw]')) {
          updatePrefs({ wordByWord: !getState().prefs.wordByWord });
          return;
        }

        const wbwLangBtn = target.closest('[data-wbw-lang]') as HTMLElement | null;
        if (wbwLangBtn) {
          const mode = wbwLangBtn.dataset.wbwLang as WbwDisplayLang;
          if (mode === 'both' || mode === 'bn' || mode === 'en') {
            updatePrefs({ wbwLang: mode });
          }
          return;
        }

        const ayahWbwBtn = target.closest('[data-toggle-ayah-wbw]') as HTMLElement | null;
        if (ayahWbwBtn && currentSurah) {
          const ayahNum = Number(ayahWbwBtn.dataset.toggleAyahWbw);
          const expanded = getExpandedSet(safeNum);
          if (getState().prefs.wordByWord) {
            expanded.clear();
            currentSurah.ayahs.forEach((a) => {
              if (a.numberInSurah !== ayahNum) expanded.add(a.numberInSurah);
            });
            updatePrefs({ wordByWord: false });
          } else {
            if (expanded.has(ayahNum)) expanded.delete(ayahNum);
            else expanded.add(ayahNum);
            rerenderBody();
            if (expanded.has(ayahNum) && !currentWbw) {
              void ensureWbwLoaded();
            }
          }
          return;
        }

        const tafsirBtn = target.closest('[data-open-tafsir]') as HTMLElement | null;
        if (tafsirBtn && currentSurah) {
          const ayahNum = Number(tafsirBtn.dataset.openTafsir) || 1;
          openTafsirModal(currentSurah, ayahNum);
          return;
        }

        const wbwWord = target.closest('[data-wbw-word]') as HTMLElement | null;
        if (wbwWord) {
          const detail = wbwWord.parentElement?.querySelector('[data-wbw-detail]') as HTMLElement | null;
          if (detail) {
            const open = detail.hasAttribute('hidden');
            if (open) detail.removeAttribute('hidden');
            else detail.setAttribute('hidden', '');
            wbwWord.setAttribute('aria-expanded', open ? 'true' : 'false');
          }
          return;
        }

        const revealBtn = target.closest('[data-reveal-ayah]') as HTMLElement | null;
        if (revealBtn) {
          const section = revealBtn.closest('[data-ayah-section]') as HTMLElement | null;
          section?.classList.add('np-ayah-revealed');
          return;
        }

        if (target.closest('[data-toggle-memorize]')) {
          updatePrefs({ memorizeMode: !getState().prefs.memorizeMode });
          return;
        }

        if (target.closest('[data-toggle-print-wbw]')) {
          updatePrefs({ printWithWbw: !getState().prefs.printWithWbw });
          showToast(
            getState().prefs.printWithWbw
              ? t(lang, 'PDF/প্রিন্টে শব্দে শব্দে অর্থ যোগ হবে (ডেটা থাকলে)।', 'PDF/print will include word-by-word glosses when available.')
              : t(lang, 'প্রিন্টে শুধু অনুবাদ থাকবে।', 'Print will contain translation only.')
          );
          return;
        }

        if (target.closest('#btn-ayah-jump')) {
          jumpToAyahInput();
          return;
        }

        const copyLinkBtn = target.closest('[data-copy-ayah-link]') as HTMLElement | null;
        if (copyLinkBtn) {
          const ayahNum = Number(copyLinkBtn.dataset.copyAyahLink);
          const url = `${window.location.origin}${quranAyahHref(safeNum, ayahNum)}`;
          void copyToClipboard(url, t(lang, 'আয়াতের লিংক কপি হয়েছে', 'Ayah link copied'), t(lang, 'কপি করা যায়নি', 'Copy failed'));
          return;
        }

        const copyBtn = target.closest('[data-copy-ayah]') as HTMLElement | null;
        if (copyBtn && currentSurah) {
          const ayahNum = Number(copyBtn.dataset.copyAyah);
          const ayah = currentSurah.ayahs.find((a) => a.numberInSurah === ayahNum);
          if (ayah) {
            const payload = [
              `সূরা ${currentSurah.meta.nameBn} (${currentSurah.meta.number}:${ayahNum})`,
              '',
              ayah.arabic,
              ayah.transliterationBn ? `\nউচ্চারণ: ${ayah.transliterationBn}` : '',
              ayah.translationBn ? `\nঅর্থ: ${ayah.translationBn}` : '',
              '\n— নূরপথ (NoorPath)',
            ]
              .filter((line) => line !== undefined)
              .join('\n')
              .trim();
            void copyToClipboard(payload, t(lang, 'আয়াত কপি হয়েছে', 'Ayah copied'), t(lang, 'কপি করা যায়নি', 'Copy failed'));
          }
          return;
        }

        const cardBtn = target.closest('[data-card-ayah]') as HTMLElement | null;
        if (cardBtn && currentSurah) {
          const ayahNum = Number(cardBtn.dataset.cardAyah);
          const ayah = currentSurah.ayahs.find((a) => a.numberInSurah === ayahNum);
          if (ayah) openAyahCardModal(currentSurah.meta, ayah);
          return;
        }

        const noteBtn = target.closest('[data-note-ayah]') as HTMLElement | null;
        if (noteBtn && currentSurah) {
          const ayahNum = Number(noteBtn.dataset.noteAyah);
          const key = `${currentSurah.meta.number}:${ayahNum}`;
          if (openNoteKeys.has(key)) openNoteKeys.delete(key);
          else openNoteKeys.add(key);
          rerenderBody();
          return;
        }

        const closeNoteBtn = target.closest('[data-close-note]') as HTMLElement | null;
        if (closeNoteBtn && currentSurah) {
          const ayahNum = Number(closeNoteBtn.dataset.closeNote);
          openNoteKeys.delete(`${currentSurah.meta.number}:${ayahNum}`);
          rerenderBody();
          return;
        }

        const saveNoteBtn = target.closest('[data-save-note]') as HTMLElement | null;
        if (saveNoteBtn && currentSurah) {
          const ayahNum = Number(saveNoteBtn.dataset.saveNote);
          const ta = el.querySelector(`#ayah-note-input-${ayahNum}`) as HTMLTextAreaElement | null;
          if (ta) {
            openNoteKeys.delete(`${currentSurah.meta.number}:${ayahNum}`);
            saveAyahNote(currentSurah.meta.number, ayahNum, ta.value);
            showToast(t(lang, 'নোট সংরক্ষিত হয়েছে', 'Personal note saved'));
          }
          return;
        }

        const fontBtn = target.closest('[data-font-delta]') as HTMLElement | null;
        if (fontBtn) {
          const delta = Number(fontBtn.dataset.fontDelta);
          const nextSize = Math.max(20, Math.min(44, getState().prefs.arabicFontSize + delta));
          updatePrefs({ arabicFontSize: nextSize });
          return;
        }

        if (target.closest('#btn-play-surah-online')) {
          playAyah(meta.number, 1, meta.ayahCount, lang === 'bn' ? `সূরা ${meta.nameBn}` : `Surah ${meta.nameEn}`);
          if (!getState().worshipLog.quranRead) toggleWorshipItem('quranRead');
          return;
        }

        const playBtn = target.closest('[data-play-ayah]') as HTMLElement | null;
        if (playBtn && currentSurah) {
          const ayahNum = Number(playBtn.dataset.playAyah);
          const audio = getAudioState();
          if (audio.surahNumber === currentSurah.meta.number && audio.ayahNumber === ayahNum) {
            togglePlayPause();
          } else {
            playAyah(
              currentSurah.meta.number,
              ayahNum,
              currentSurah.meta.ayahCount,
              lang === 'bn' ? `সূরা ${currentSurah.meta.nameBn}` : `Surah ${currentSurah.meta.nameEn}`
            );
          }
          if (!getState().worshipLog.quranRead) toggleWorshipItem('quranRead');
          return;
        }

        const bmBtn = target.closest('[data-bm-ayah]') as HTMLElement | null;
        if (bmBtn && currentSurah) {
          const ayahNum = Number(bmBtn.dataset.bmAyah);
          const ayah = currentSurah.ayahs.find((a) => a.numberInSurah === ayahNum);
          toggleBookmark({
            type: 'ayah',
            key: `${currentSurah.meta.number}:${ayahNum}`,
            titleBn: `সূরা ${currentSurah.meta.nameBn} — আয়াত ${localizeNumber(ayahNum, 'bn')}`,
            titleEn: `Surah ${currentSurah.meta.nameEn} — Ayah ${ayahNum}`,
            subtitle: ayah?.translationBn ?? ayah?.translationEn,
            route: `/quran/${currentSurah.meta.number}`,
          });
          return;
        }

        if (target.closest('#btn-fetch-surah')) {
          void fetchSurahNow();
        }
      };

      let renderedAudioKey = '';
      const unsubAudio = subscribeAudio((state) => {
        if (disposed || !currentSurah) return;
        // timeupdate fires ~4x/second; re-rendering on it rebuilt the ayah list and
        // silently detached the progress observer and the TOC scroll-spy.
        const key = `${state.surahNumber}:${state.ayahNumber}:${state.playing}`;
        if (key === renderedAudioKey) return;
        renderedAudioKey = key;
        rerenderBody();
      });

      const ensureTranslation = async () => {
        const code = getTranslationLang();
        if (code === 'bn' || code === 'en') return;
        if (getChapterTranslation(safeNum, code)) return;
        await loadChapterTranslation(safeNum, code);
      };

      const unsubTranslations = subscribeTranslations(() => {
        if (!disposed && currentSurah) rerenderBody();
      });
      void ensureTranslation();

      const onChange = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (target?.matches('[data-quran-tr-lang]')) {
          setTranslationLang((target as HTMLSelectElement).value);
          void ensureTranslation();
          rerenderBody();
        }
      };

      const onReaderKeyDown = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (target?.id === 'ayah-jump-input' && e.key === 'Enter') {
          e.preventDefault();
          jumpToAyahInput();
        }
      };

      el.addEventListener('input', onInput);
      el.addEventListener('click', onClick);
      el.addEventListener('change', onChange);
      el.addEventListener('keydown', onReaderKeyDown);
      return () => {
        disposed = true;
        cleanupReader();
        unsubAudio();
        unsubTranslations();
        flushReadingTime();
        window.clearTimeout(autoCompleteTimer);
        observer?.disconnect();
        el.removeEventListener('change', onChange);
        window.removeEventListener('scroll', onScroll);
        for (const type of ['wheel', 'touchstart', 'touchmove', 'pointerdown'] as const) {
          window.removeEventListener(type, markUserScroll);
        }
        document.removeEventListener('keydown', onKeyDown);
        el.removeEventListener('input', onInput);
        el.removeEventListener('click', onClick);
        el.removeEventListener('keydown', onReaderKeyDown);
      };
    },
  };
}
