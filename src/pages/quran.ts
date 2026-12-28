import { icons } from '../components/icons';
import { setJuzExplorerFilterHandler } from '../components/juzModal';
import { getAudioState, playAyah, RECITERS, setReciter, subscribeAudio, togglePlayPause } from '../core/audioPlayer';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getCachedSurahNumbers, loadSurahData, readCachedSurah } from '../core/quranAdapter';
import { getBundledWbw, loadSurahWbw, readCachedWbw } from '../core/quranWbwAdapter';
import {
  ENRICHED_SURAHS,
  filterAndSortSurahs,
  filterJuzBreakdowns,
  getQuranCorpusStats,
  JUZ_BREAKDOWNS,
  type EnrichedSurah,
  type JuzBreakdown,
  type RevelationFilter,
  type SurahSortMode,
} from '../core/quranExplorer';
import { getState, isBookmarked, recordLastRead, recordVisit, toggleBookmark, toggleWorshipItem, updatePrefs } from '../core/store';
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
  const audio = getAudioState();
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
  const audio = getAudioState();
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
                      <a href="/quran/${s.number}" class="flex items-center gap-3 min-w-0 flex-1 group">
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

function buildResultsContent(lang: Language): { summaryHtml: string; resultsHtml: string } {
  const cachedNums = new Set(getCachedSurahNumbers());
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
  const cachedNums = new Set(getCachedSurahNumbers());
  const offlineCount = QURAN_META.filter((s) => s.hasBundledText || cachedNums.has(s.number)).length;
  const activeReciterId = getAudioState().reciterId;
  const { summaryHtml, resultsHtml } = buildResultsContent(lang);

  const html = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-5 np-page-enter">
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
          <a href="/quran/${lastMeta.number}" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
            ${t(lang, 'পড়া চালিয়ে যান', 'Continue')}: ${lang === 'bn' ? lastMeta.nameBn : lastMeta.nameEn}
          </a>
        </div>
      </header>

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

function renderWbwTiles(words: AyahWord[], wbwLang: WbwDisplayLang, fontSize: number): string {
  const wordFontSize = Math.max(20, Math.min(34, fontSize - 2));
  const showBn = wbwLang === 'both' || wbwLang === 'bn';
  const showEn = wbwLang === 'both' || wbwLang === 'en';
  return `
    <div class="flex flex-wrap gap-2.5 pt-1" dir="rtl" role="list" aria-label="Word-by-word breakdown">
      ${words
        .map(
          (w) => `
          <div role="listitem" class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] px-3 py-2.5 text-center min-w-[78px] max-w-[196px] hover:border-[var(--np-primary)] transition-colors flex flex-col items-center justify-start gap-1">
            <span class="font-arabic text-[var(--np-text)] leading-[1.85]" style="font-size:${wordFontSize}px" lang="ar">${escapeHtml(w.arabic)}</span>
            ${w.transliteration ? `<span class="text-[11px] text-[var(--np-text-muted)] leading-tight" dir="ltr">${escapeHtml(w.transliteration)}</span>` : ''}
            ${showBn && w.bn ? `<span class="text-xs font-medium text-[var(--np-primary)] leading-snug" dir="ltr">${escapeHtml(w.bn)}</span>` : ''}
            ${showEn && w.en ? `<span class="text-[11px] text-[var(--np-text-secondary)] leading-snug" dir="ltr">${escapeHtml(w.en)}</span>` : ''}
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

function renderSurahContent(opts: ReaderRenderOptions): string {
  const { surah, lang, fontSize, wordByWord, wbwLang, wbwMap, wbwLoading, wbwError, notice } = opts;
  const enriched = SURAH_LOOKUP.get(surah.meta.number);
  const juzSpanText = enriched ? formatJuzSpan(enriched.juzRangeLabel, lang) : localizeNumber(surah.meta.juzStart, lang);
  const surahTitle = lang === 'bn' ? `সূরা ${surah.meta.nameBn}` : `Surah ${surah.meta.nameEn}`;
  const expandedSet = getExpandedSet(surah.meta.number);
  const anyWbwActive = wordByWord || expandedSet.size > 0;
  const isBundledWbw = Boolean(getBundledWbw(surah.meta.number));

  const langChip = (mode: WbwDisplayLang, labelBn: string, labelEn: string) => {
    const active = wbwLang === mode;
    return `<button type="button" data-wbw-lang="${mode}" class="px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
      active
        ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm'
        : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'
    }">${t(lang, labelBn, labelEn)}</button>`;
  };

  return `
    <article class="np-surface rounded-2xl p-5 sm:p-8">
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
          .map((a) => {
            const bmKey = `${surah.meta.number}:${a.numberInSurah}`;
            const saved = isBookmarked('ayah', bmKey);
            const ayahExpanded = wordByWord || expandedSet.has(a.numberInSurah);
            const words = wbwMap?.[a.numberInSurah] ?? [];
            const showWbw = ayahExpanded && words.length > 0;
            return `
              <section class="py-6 space-y-4" data-ayah-section="${a.numberInSurah}">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-[var(--np-text-muted)] tabular-nums">${localizeNumber(surah.meta.number, lang)}:${localizeNumber(a.numberInSurah, lang)} · ${t(lang, 'পারা', 'Juz')} ${localizeNumber(a.juz, lang)}</span>
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-toggle-ayah-wbw="${a.numberInSurah}"
                      aria-pressed="${ayahExpanded ? 'true' : 'false'}"
                      class="min-h-[34px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors ${
                        ayahExpanded
                          ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                          : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
                      }"
                      aria-label="${t(lang, 'আয়াতের শব্দে শব্দে অর্থ', 'Word-by-word for Ayah')} ${a.numberInSurah}"
                    >
                      <span>${t(lang, 'শব্দে শব্দে', 'WBW')}</span>
                    </button>
                    <button type="button" data-play-ayah="${a.numberInSurah}" class="min-h-[34px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors" aria-label="${t(lang, 'আয়াত শুনুন', 'Play Ayah')} ${a.numberInSurah}">
                      ${icons.play} <span>${t(lang, 'শুনুন', 'Play')}</span>
                    </button>
                    <button type="button" data-bm-ayah="${a.numberInSurah}" class="min-h-[34px] min-w-[34px] rounded-lg border inline-flex items-center justify-center transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}" aria-label="${t(lang, 'আয়াত বুকমার্ক করুন', 'Bookmark Ayah')} ${a.numberInSurah}">
                      ${icons.bookmark(saved)}
                    </button>
                  </div>
                </div>
                ${
                  showWbw
                    ? renderWbwTiles(words, wbwLang, fontSize)
                    : `<p class="font-arabic text-right text-[var(--np-text)]" style="font-size:${fontSize}px" dir="rtl" lang="ar">${a.arabic}</p>
                       ${
                         ayahExpanded && wbwLoading
                           ? `<p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'শব্দে শব্দে অর্থ লোড হচ্ছে...', 'Loading word-by-word meanings...')}</p>`
                           : ''
                       }`
                }
                ${a.transliterationBn && lang === 'bn' ? `<p class="text-sm text-[var(--np-text-muted)]">${a.transliterationBn}</p>` : ''}
                ${a.translationBn ? `<p class="text-base text-[var(--np-text)] leading-relaxed">${a.translationBn}</p>` : ''}
                ${a.translationEn ? `<p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${a.translationEn}</p>` : ''}
              </section>
            `;
          })
          .join('')}
      </div>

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
  const initialNotice =
    !getBundledSurah(safeNum) && currentSurah
      ? t(lang, 'এই ডিভাইসে অফলাইন ক্যাশ থেকে লোডকৃত (AlQuran Cloud সংস্করণ)।', 'Loaded from persistent offline device cache (AlQuran Cloud edition).')
      : undefined;
  let currentNotice = initialNotice;
  const fontSize = state.prefs.arabicFontSize;
  const wordByWord = state.prefs.wordByWord;
  const wbwLang = state.prefs.wbwLang;

  recordVisit(`/quran/${safeNum}`, `সূরা ${meta.nameBn}`, `Surah ${meta.nameEn}`);
  recordLastRead(safeNum, 1);

  const html = `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-5 np-page-enter">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <a href="/quran" class="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] transition-colors">
          ${icons.chevronLeft} <span>${t(lang, 'সব সূরা (১১৪)', 'All Surahs (114)')}</span>
        </a>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-open-juz-modal
            data-juz-initial="${meta.juzStart}"
            class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] inline-flex items-center gap-1.5"
          >
            ${icons.book}
            <span>${t(lang, `পারা ${juzSpanText}`, `Juz ${juzSpanText}`)}</span>
          </button>
          <button type="button" data-font-delta="-2" class="min-h-[36px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'আরবি ফন্ট ছোট করুন', 'Decrease Arabic font size')}">A-</button>
          <span class="text-xs text-[var(--np-text-muted)] tabular-nums min-w-[34px] text-center">${fontSize}px</span>
          <button type="button" data-font-delta="2" class="min-h-[36px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'আরবি ফন্ট বড় করুন', 'Increase Arabic font size')}">A+</button>
        </div>
      </div>

      <div id="quran-reader-body">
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
            : `<div class="np-surface rounded-2xl p-8 text-center space-y-4">
                <p class="text-xs text-[var(--np-gold)]">${t(lang, 'সূরা', 'Surah')} ${localizeNumber(meta.number, lang)} · ${meta.revelationType === 'meccan' ? t(lang, 'মাক্কী', 'Meccan') : t(lang, 'মাদানী', 'Medinan')} · ${t(lang, 'পারা', 'Juz')} ${juzSpanText} · ${localizeNumber(meta.ayahCount, lang)} ${t(lang, 'আয়াত', 'Ayahs')}</p>
                <h1 class="text-2xl font-bold">${lang === 'bn' ? meta.nameBn : meta.nameEn} <span class="font-arabic font-normal text-[var(--np-primary)] ml-2" dir="rtl" lang="ar">${meta.nameArabic}</span></h1>
                <p class="text-sm text-[var(--np-text-secondary)] max-w-lg mx-auto">
                  ${t(
                    lang,
                    'এই সূরাটি এখনো অফলাইনে সংরক্ষিত নেই। নিচের বাটনে ক্লিক করে AlQuran Cloud থেকে লোড করলে এটি আপনার ডিভাইসে স্থায়ীভাবে অফলাইন ক্যাশে সংরক্ষিত থাকবে, অথবা সরাসরি অডিও তেলাওয়াত শুনতে পারেন।',
                    'This Surah is not yet cached on this device. Load it once from AlQuran Cloud for offline reading, or start listening to audio recitation right away.'
                  )}
                </p>
                <div id="quran-fetch-status" class="text-xs text-[var(--np-text-muted)]"></div>
                <div class="flex flex-wrap items-center justify-center gap-2.5">
                  <button type="button" id="btn-fetch-surah" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
                    ${icons.download} <span>${t(lang, 'লোড ও অফলাইনে সংরক্ষণ করুন', 'Load & Cache Offline')}</span>
                  </button>
                  <button type="button" id="btn-play-surah-online" class="np-btn-secondary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
                    ${icons.play} <span>${t(lang, 'তেলাওয়াত শুনুন', 'Play Recitation')}</span>
                  </button>
                </div>
              </div>`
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
  `;

  return {
    html,
    mount(el: HTMLElement) {
      let disposed = false;

      const rerenderBody = () => {
        if (disposed || !currentSurah) return;
        const body = el.querySelector('#quran-reader-body');
        if (!body) return;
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

      if (currentSurah && (getState().prefs.wordByWord || getExpandedSet(safeNum).size > 0) && !currentWbw) {
        void ensureWbwLoaded();
      }

      const onClick = async (e: Event) => {
        const target = e.target as HTMLElement | null;

        if (target?.closest('[data-toggle-wbw]')) {
          const next = !getState().prefs.wordByWord;
          updatePrefs({ wordByWord: next });
          return;
        }

        const wbwLangBtn = target?.closest('[data-wbw-lang]') as HTMLElement | null;
        if (wbwLangBtn) {
          const mode = wbwLangBtn.dataset.wbwLang as WbwDisplayLang;
          if (mode === 'both' || mode === 'bn' || mode === 'en') {
            updatePrefs({ wbwLang: mode });
          }
          return;
        }

        const ayahWbwBtn = target?.closest('[data-toggle-ayah-wbw]') as HTMLElement | null;
        if (ayahWbwBtn && currentSurah) {
          const ayahNum = Number(ayahWbwBtn.dataset.toggleAyahWbw);
          const expanded = getExpandedSet(safeNum);
          if (getState().prefs.wordByWord) {
            // If global mode is on, switching to per-Ayah keeps all others off and closes this one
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

        const fontBtn = target?.closest('[data-font-delta]') as HTMLElement | null;
        if (fontBtn) {
          const delta = Number(fontBtn.dataset.fontDelta);
          const nextSize = Math.max(20, Math.min(44, getState().prefs.arabicFontSize + delta));
          updatePrefs({ arabicFontSize: nextSize });
          return;
        }

        if (target?.closest('#btn-play-surah-online')) {
          playAyah(
            meta.number,
            1,
            meta.ayahCount,
            lang === 'bn' ? `সূরা ${meta.nameBn}` : `Surah ${meta.nameEn}`
          );
          if (!getState().worshipLog.quranRead) {
            toggleWorshipItem('quranRead');
          }
          return;
        }

        const playBtn = target?.closest('[data-play-ayah]') as HTMLElement | null;
        if (playBtn && currentSurah) {
          const ayahNum = Number(playBtn.dataset.playAyah);
          playAyah(
            currentSurah.meta.number,
            ayahNum,
            currentSurah.meta.ayahCount,
            lang === 'bn' ? `সূরা ${currentSurah.meta.nameBn}` : `Surah ${currentSurah.meta.nameEn}`
          );
          if (!getState().worshipLog.quranRead) {
            toggleWorshipItem('quranRead');
          }
          return;
        }

        const bmBtn = target?.closest('[data-bm-ayah]') as HTMLElement | null;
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

        if (target?.closest('#btn-fetch-surah')) {
          const status = el.querySelector('#quran-fetch-status');
          if (status) status.textContent = t(lang, 'লোড হচ্ছে ও অফলাইনে সংরক্ষণ করা হচ্ছে...', 'Loading and caching offline...');
          const res = await loadSurahData(safeNum, true);
          if (disposed) return;
          if (res) {
            currentSurah = res.surah;
            currentNotice = lang === 'bn' ? res.noticeBn : res.noticeEn;
            rerenderBody();
            if (getState().prefs.wordByWord && !currentWbw) {
              void ensureWbwLoaded();
            }
          } else if (status) {
            status.textContent = t(
              lang,
              'লোড করা সম্ভব হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা অফলাইন ১৬টি সূরা পড়ুন।',
              'Unable to load live Surah. Check connectivity or read the 16 bundled offline Surahs.'
            );
          }
        }
      };
      el.addEventListener('click', onClick);
      return () => {
        disposed = true;
        el.removeEventListener('click', onClick);
      };
    },
  };
}
