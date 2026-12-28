import { getAudioState, playAyah, subscribeAudio, togglePlayPause } from '../core/audioPlayer';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getCachedSurahNumbers } from '../core/quranAdapter';
import { ENRICHED_SURAHS, filterJuzBreakdowns, JUZ_BREAKDOWNS, type EnrichedSurah } from '../core/quranExplorer';
import { navigate } from '../core/router';
import { getState, toggleWorshipItem } from '../core/store';
import type { Language } from '../types';
import { icons } from './icons';

const SURAH_LOOKUP = new Map<number, EnrichedSurah>(ENRICHED_SURAHS.map((s) => [s.number, s]));

let activeOverlay: HTMLElement | null = null;
let selectedJuzNum = 1;
let modalSearch = '';
let unsubAudio: (() => void) | null = null;
let onNavigateFilter: ((juzNum: number, view: 'surah' | 'juz') => void) | null = null;
let prevFocusedEl: HTMLElement | null = null;
let prevBodyOverflow = '';

export function setJuzExplorerFilterHandler(fn: (juzNum: number, view: 'surah' | 'juz') => void) {
  onNavigateFilter = fn;
}

function renderJuzGrid(lang: Language, cachedNums: Set<number>): string {
  const matched = new Set(filterJuzBreakdowns(modalSearch, 0).map((jb) => jb.meta.number));
  const hasQuery = Boolean(modalSearch.trim());

  return JUZ_BREAKDOWNS.map((jb) => {
    const num = jb.meta.number;
    const isSelected = num === selectedJuzNum;
    const isMatch = !hasQuery || matched.has(num);
    const startSurah = SURAH_LOOKUP.get(jb.meta.startSurah);
    const isReadyOffline = Boolean(startSurah && (startSurah.hasBundledText || cachedNums.has(startSurah.number)));
    const tileLabel = t(lang, `পারা ${localizeNumber(num, 'bn')}: ${jb.meta.nameBn}`, `Juz ${num}: ${jb.meta.nameEn}`);

    return `
      <button
        type="button"
        data-juz-pick="${num}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
        title="${escapeHtml(tileLabel)}"
        class="relative h-11 rounded-lg border text-sm font-semibold tabular-nums transition-colors flex flex-col items-center justify-center ${
          isSelected
            ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)] shadow-sm'
            : isMatch
              ? 'bg-[var(--np-surface)] border-[var(--np-border)] text-[var(--np-text)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
              : 'bg-[var(--np-surface-soft)]/50 border-[var(--np-border)]/60 text-[var(--np-text-muted)]/50 opacity-45'
        }"
      >
        <span>${localizeNumber(num, lang)}</span>
        ${
          isReadyOffline
            ? `<span class="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-[var(--np-primary-text)]/85' : 'bg-[var(--np-primary)]'}" aria-hidden="true"></span>`
            : ''
        }
      </button>
    `;
  }).join('');
}

function renderJuzDetail(lang: Language, cachedNums: Set<number>): string {
  const jb = JUZ_BREAKDOWNS.find((x) => x.meta.number === selectedJuzNum) ?? JUZ_BREAKDOWNS[0];
  const audio = getAudioState();
  const startSurah = SURAH_LOOKUP.get(jb.meta.startSurah);
  const endSurah = SURAH_LOOKUP.get(jb.endSurah);
  const isJuzPlaying = audio.surahNumber === jb.meta.startSurah && audio.ayahNumber === jb.meta.startAyah && audio.playing;
  const startTitle = startSurah ? (lang === 'bn' ? `সূরা ${startSurah.nameBn}` : `Surah ${startSurah.nameEn}`) : '';
  const rangeText = `${localizeNumber(jb.meta.startSurah, lang)}:${localizeNumber(jb.meta.startAyah, lang)} – ${localizeNumber(jb.endSurah, lang)}:${localizeNumber(jb.endAyah, lang)}`;
  const offlineCount = jb.segments.filter((seg) => {
    const s = SURAH_LOOKUP.get(seg.surahNumber);
    return s && (s.hasBundledText || cachedNums.has(s.number));
  }).length;

  return `
    <div class="space-y-4">
      <!-- Selected Juz Header -->
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--np-border)]">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2 text-xs text-[var(--np-gold)] font-medium">
            <span>${t(lang, `পারা ${localizeNumber(jb.meta.number, 'bn')} / ৩০`, `Juz ${jb.meta.number} of 30`)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${rangeText}</span>
          </div>
          <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-1">
            <h3 class="text-xl sm:text-2xl font-bold text-[var(--np-text)]">
              ${lang === 'bn' ? jb.meta.nameBn : jb.meta.nameEn}
            </h3>
            <span class="font-arabic text-2xl text-[var(--np-primary)] inline-block" dir="rtl" lang="ar">${jb.meta.nameArabic}</span>
          </div>
          <p class="text-xs text-[var(--np-text-muted)] mt-1">
            ${
              startSurah && endSurah
                ? startSurah.number === endSurah.number
                  ? lang === 'bn'
                    ? `${startSurah.nameBn} সূরার অংশ`
                    : `Section of ${startSurah.nameEn}`
                  : lang === 'bn'
                    ? `${startSurah.nameBn} থেকে ${endSurah.nameBn}`
                    : `${startSurah.nameEn} to ${endSurah.nameEn}`
                : ''
            }
          </p>
        </div>

        <button
          type="button"
          data-modal-play="${jb.meta.startSurah}:${jb.meta.startAyah}"
          data-surah-title="${escapeHtml(startTitle)}"
          data-surah-total="${startSurah?.ayahCount ?? 7}"
          class="min-h-[38px] px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 self-start transition-colors ${isJuzPlaying ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)]' : 'np-btn-primary'}"
        >
          ${isJuzPlaying ? icons.pause : icons.play}
          <span>${isJuzPlaying ? t(lang, 'বিরতি দিন', 'Pause Recitation') : t(lang, 'পারা তেলাওয়াত শুনুন', 'Play Juz Start')}</span>
        </button>
      </div>

      <!-- Compact Metrics Row -->
      <div class="grid grid-cols-3 gap-2.5 text-center">
        <div class="rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] py-2 px-3">
          <div class="text-base font-bold text-[var(--np-text)] tabular-nums">${localizeNumber(jb.segments.length, lang)}</div>
          <div class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'সূরা সংখ্যা', 'Surahs')}</div>
        </div>
        <div class="rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] py-2 px-3">
          <div class="text-base font-bold text-[var(--np-text)] tabular-nums">${localizeNumber(jb.totalAyahs, lang)}</div>
          <div class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'মোট আয়াত', 'Total Ayahs')}</div>
        </div>
        <div class="rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] py-2 px-3">
          <div class="text-base font-bold text-[var(--np-primary)] tabular-nums">${localizeNumber(offlineCount, lang)} / ${localizeNumber(jb.segments.length, lang)}</div>
          <div class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'অফলাইনে প্রস্তুত', 'Offline Ready')}</div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-modal-open-surah="${jb.meta.startSurah}"
          class="np-btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <span>${t(lang, `${startSurah?.nameBn ?? ''} খুলুন`, `Open ${startSurah?.nameEn ?? 'Surah'}`)}</span>
          ${icons.chevronRight}
        </button>
        <button
          type="button"
          data-modal-filter-explorer="${jb.meta.number}"
          class="px-3.5 py-2 rounded-lg border border-[var(--np-border)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors"
        >
          ${t(lang, 'এক্সপ্লোরারে এই পারা ফিল্টার করুন', 'Filter in Explorer')}
        </button>
      </div>

      <!-- Surah Breakdown List with Proportion Bars -->
      <div>
        <h4 class="text-xs font-semibold text-[var(--np-text-secondary)] mb-2">
          ${t(lang, `পারা ${localizeNumber(jb.meta.number, 'bn')}-এর সূরা ও আয়াত বিন্যাস`, `Surah & Ayah Breakdown for Juz ${jb.meta.number}`)}
        </h4>
        <div class="rounded-xl border border-[var(--np-border)] divide-y divide-[var(--np-border)] overflow-hidden">
          ${jb.segments
            .map((seg) => {
              const s = SURAH_LOOKUP.get(seg.surahNumber);
              if (!s) return '';
              const isOffline = s.hasBundledText || cachedNums.has(s.number);
              const pct = Math.max(4, Math.round((seg.ayahCount / Math.max(1, jb.totalAyahs)) * 100));
              const shareLabel = `${localizeNumber(Math.round((seg.ayahCount / Math.max(1, jb.totalAyahs)) * 100), lang)}%`;
              const isSegPlaying =
                audio.surahNumber === s.number && audio.ayahNumber >= seg.startAyah && audio.ayahNumber <= seg.endAyah && audio.playing;
              const sTitle = lang === 'bn' ? `সূরা ${s.nameBn}` : `Surah ${s.nameEn}`;
              const rangeLabel =
                seg.startAyah === 1 && seg.endAyah === s.ayahCount
                  ? `${t(lang, 'সম্পূর্ণ সূরা', 'Full Surah')} (${localizeNumber(seg.ayahCount, lang)})`
                  : `${t(lang, 'আয়াত', 'Ayah')} ${localizeNumber(seg.startAyah, lang)}–${localizeNumber(seg.endAyah, lang)} (${localizeNumber(seg.ayahCount, lang)})`;

              return `
                <div class="p-3 bg-[var(--np-surface)] hover:bg-[var(--np-surface-soft)]/50 transition-colors flex items-center justify-between gap-3">
                  <button
                    type="button"
                    data-modal-open-surah="${s.number}"
                    class="flex-1 min-w-0 text-left space-y-1.5 group"
                  >
                    <div class="flex items-center justify-between gap-2 min-w-0">
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="h-7 w-7 rounded-md bg-[var(--np-surface-soft)] text-[var(--np-text-secondary)] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          ${localizeNumber(s.number, lang)}
                        </span>
                        <span class="text-sm font-semibold text-[var(--np-text)] group-hover:text-[var(--np-primary)] truncate">
                          ${lang === 'bn' ? s.nameBn : s.nameEn}
                        </span>
                        <span class="font-arabic text-base text-[var(--np-primary)] hidden sm:inline shrink-0" dir="rtl" lang="ar">${s.nameArabic}</span>
                      </div>
                      <span class="text-[11px] font-medium text-[var(--np-text-muted)] tabular-nums shrink-0">${shareLabel}</span>
                    </div>

                    <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--np-text-muted)] tabular-nums pl-9">
                      <span class="${s.revelationType === 'meccan' ? 'text-[var(--np-gold)]' : 'text-[var(--np-primary)]'} font-semibold">
                        ${s.revelationType === 'meccan' ? t(lang, 'মাক্কী', 'Meccan') : t(lang, 'মাদানী', 'Medinan')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>${rangeLabel}</span>
                      ${isOffline ? `<span aria-hidden="true">·</span><span class="text-[var(--np-primary)] font-medium">${t(lang, 'অফলাইন', 'Offline')}</span>` : ''}
                    </div>

                    <div class="pl-9">
                      <div class="h-1.5 w-full rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
                        <div class="h-full rounded-full ${s.revelationType === 'meccan' ? 'bg-[var(--np-gold)]' : 'bg-[var(--np-primary)]'}" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-modal-play="${s.number}:${seg.startAyah}"
                    data-surah-title="${escapeHtml(sTitle)}"
                    data-surah-total="${s.ayahCount}"
                    aria-label="${t(lang, 'শুনুন', 'Play')} ${escapeHtml(sTitle)}"
                    class="h-8 w-8 rounded-lg border inline-flex items-center justify-center shrink-0 transition-colors ${isSegPlaying ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'}"
                  >
                    ${isSegPlaying ? icons.pause : icons.play}
                  </button>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function updateModalContent(overlay: HTMLElement) {
  const lang = getState().prefs.language;
  const cachedNums = new Set(getCachedSurahNumbers());
  const grid = overlay.querySelector('#juz-modal-grid');
  const detail = overlay.querySelector('#juz-modal-detail');
  const prevBtn = overlay.querySelector('#juz-modal-prev') as HTMLButtonElement | null;
  const nextBtn = overlay.querySelector('#juz-modal-next') as HTMLButtonElement | null;

  if (grid) grid.innerHTML = renderJuzGrid(lang, cachedNums);
  if (detail) detail.innerHTML = renderJuzDetail(lang, cachedNums);

  if (prevBtn) {
    const hasPrev = selectedJuzNum > 1;
    prevBtn.disabled = !hasPrev;
    const prevSpan = prevBtn.querySelector('span');
    if (prevSpan) {
      prevSpan.textContent = hasPrev
        ? t(lang, `পারা ${localizeNumber(selectedJuzNum - 1, 'bn')}`, `Juz ${selectedJuzNum - 1}`)
        : t(lang, 'প্রথম পারা', 'First Juz');
    }
  }
  if (nextBtn) {
    const hasNext = selectedJuzNum < 30;
    nextBtn.disabled = !hasNext;
    const nextSpan = nextBtn.querySelector('span');
    if (nextSpan) {
      nextSpan.textContent = hasNext
        ? t(lang, `পারা ${localizeNumber(selectedJuzNum + 1, 'bn')}`, `Juz ${selectedJuzNum + 1}`)
        : t(lang, 'শেষ পারা', 'Last Juz');
    }
  }
}

export function closeJuzModal() {
  if (!activeOverlay) return;
  document.removeEventListener('keydown', onKeyDown);
  unsubAudio?.();
  unsubAudio = null;
  activeOverlay.remove();
  activeOverlay = null;
  document.body.style.overflow = prevBodyOverflow;
  prevFocusedEl?.focus?.();
  prevFocusedEl = null;
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeJuzModal();
  }
}

export function openJuzModal(initialJuz = 1) {
  const lang = getState().prefs.language;
  selectedJuzNum = Math.max(1, Math.min(30, Number.isFinite(initialJuz) ? Math.floor(initialJuz) : 1));
  modalSearch = '';

  if (activeOverlay) {
    updateModalContent(activeOverlay);
    return;
  }

  prevFocusedEl = document.activeElement as HTMLElement | null;
  prevBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  const cachedNums = new Set(getCachedSurahNumbers());
  const overlay = document.createElement('div');
  overlay.id = 'np-juz-modal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'juz-modal-title');
  overlay.className = 'fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-[2px] np-page-enter';

  overlay.innerHTML = `
    <div class="w-full sm:max-w-5xl max-h-[92dvh] sm:max-h-[86dvh] bg-[var(--np-surface)] border border-[var(--np-border)] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      <!-- Modal Header -->
      <header class="px-5 py-3.5 border-b border-[var(--np-border)] flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="h-8 w-8 rounded-lg bg-[var(--np-gold-soft)] text-[var(--np-gold)] inline-flex items-center justify-center shrink-0">${icons.book}</span>
          <div class="min-w-0">
            <h2 id="juz-modal-title" class="text-base sm:text-lg font-bold text-[var(--np-text)] truncate">
              ${t(lang, 'পারা (জুজ) ন্যাভিগেটর ও বিন্যাস', 'Juz (Para) Navigator & Breakdown')}
            </h2>
            <p class="text-[11px] text-[var(--np-text-muted)] truncate">
              ${t(lang, 'যেকোনো ১–৩০ পারা বেছে নিন, সূরা বিন্যাস দেখুন ও সরাসরি শুরু করুন', 'Jump to any of the 30 Juz, inspect Surah shares, or listen immediately')}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-close-juz-modal
          aria-label="${t(lang, 'বন্ধ করুন', 'Close Juz navigator')}"
          class="h-9 w-9 rounded-lg border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)] inline-flex items-center justify-center shrink-0"
        >
          ${icons.close}
        </button>
      </header>

      <!-- Main Split Body -->
      <div class="flex-1 min-h-0 overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-[310px_1fr]">
        <!-- Left Pane: 1-30 Selector Grid -->
        <aside class="p-4 border-b md:border-b-0 md:border-r border-[var(--np-border)] bg-[var(--np-surface-soft)]/35 md:overflow-y-auto space-y-3">
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
            <input
              id="juz-modal-search"
              type="search"
              placeholder="${t(lang, 'পারা বা সূরা খুঁজুন (যেমন ৩০, ইয়াসীন)...', 'Search Juz or Surah (e.g. 30, Yasin)...')}"
              aria-label="${t(lang, 'পারা অনুসন্ধান', 'Search Juz')}"
              class="w-full h-10 pl-9 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs text-[var(--np-text)] placeholder:text-[var(--np-text-muted)]"
            />
          </div>

          <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
            ${([
              [1, t(lang, 'শুরু (১)', 'Start (1)')],
              [15, t(lang, 'অর্ধেক (১৫)', 'Half (15)')],
              [29, t(lang, 'তাবারাকা (২৯)', 'Juz 29')],
              [30, t(lang, 'আম্মা (৩০)', 'Juz 30')],
            ] as const)
              .map(
                ([jn, label]) => `<button type="button" data-juz-pick="${jn}" class="px-2 py-1 rounded-md border border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] font-medium transition-colors">${label}</button>`
              )
              .join('')}
          </div>

          <div id="juz-modal-grid" class="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-5 gap-1.5" role="group" aria-label="${t(lang, 'পারা ১ থেকে ৩০', 'Juz 1 to 30')}">
            ${renderJuzGrid(lang, cachedNums)}
          </div>

          <p class="text-[11px] text-[var(--np-text-muted)] flex items-center gap-1.5 pt-1">
            <span class="h-1.5 w-1.5 rounded-full bg-[var(--np-primary)] inline-block shrink-0"></span>
            <span>${t(lang, 'বিন্দু চিহ্নিত পারার শুরুর সূরা অফলাইনে উপলব্ধ', 'Dot indicates starting Surah is ready offline')}</span>
          </p>
        </aside>

        <!-- Right Pane: Breakdown Detail -->
        <section id="juz-modal-detail" class="p-4 sm:p-5 md:overflow-y-auto">
          ${renderJuzDetail(lang, cachedNums)}
        </section>
      </div>

      <!-- Footer Stepper -->
      <footer class="px-5 py-3 border-t border-[var(--np-border)] bg-[var(--np-surface-soft)]/30 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          id="juz-modal-prev"
          ${selectedJuzNum <= 1 ? 'disabled' : ''}
          class="min-h-[36px] px-3.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] inline-flex items-center gap-1.5 hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] disabled:opacity-40 disabled:pointer-events-none"
        >
          ${icons.chevronLeft}
          <span>${selectedJuzNum > 1 ? t(lang, `পারা ${localizeNumber(selectedJuzNum - 1, 'bn')}`, `Juz ${selectedJuzNum - 1}`) : t(lang, 'প্রথম পারা', 'First Juz')}</span>
        </button>

        <span class="text-xs font-medium text-[var(--np-text-muted)] hidden sm:inline">
          ${t(lang, 'Esc চেপে বন্ধ করুন', 'Press Esc to close')}
        </span>

        <button
          type="button"
          id="juz-modal-next"
          ${selectedJuzNum >= 30 ? 'disabled' : ''}
          class="min-h-[36px] px-3.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] inline-flex items-center gap-1.5 hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] disabled:opacity-40 disabled:pointer-events-none"
        >
          <span>${selectedJuzNum < 30 ? t(lang, `পারা ${localizeNumber(selectedJuzNum + 1, 'bn')}`, `Juz ${selectedJuzNum + 1}`) : t(lang, 'শেষ পারা', 'Last Juz')}</span>
          ${icons.chevronRight}
        </button>
      </footer>
    </div>
  `;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeJuzModal();
      return;
    }
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('[data-close-juz-modal]')) {
      closeJuzModal();
      return;
    }

    const pickBtn = target.closest('[data-juz-pick]') as HTMLElement | null;
    if (pickBtn) {
      selectedJuzNum = Number(pickBtn.dataset.juzPick) || 1;
      updateModalContent(overlay);
      return;
    }

    if (target.closest('#juz-modal-prev') && selectedJuzNum > 1) {
      selectedJuzNum--;
      updateModalContent(overlay);
      return;
    }

    if (target.closest('#juz-modal-next') && selectedJuzNum < 30) {
      selectedJuzNum++;
      updateModalContent(overlay);
      return;
    }

    const playBtn = target.closest('[data-modal-play]') as HTMLElement | null;
    if (playBtn) {
      const [sn, an] = (playBtn.dataset.modalPlay ?? '1:1').split(':');
      const surahNum = Number(sn);
      const ayahNum = Number(an) || 1;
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

    const openSurahBtn = target.closest('[data-modal-open-surah]') as HTMLElement | null;
    if (openSurahBtn) {
      const sn = Number(openSurahBtn.dataset.modalOpenSurah) || 1;
      closeJuzModal();
      navigate(`/quran/${sn}`);
      return;
    }

    const filterBtn = target.closest('[data-modal-filter-explorer]') as HTMLElement | null;
    if (filterBtn) {
      const jn = Number(filterBtn.dataset.modalFilterExplorer) || 0;
      closeJuzModal();
      onNavigateFilter?.(jn, 'surah');
      navigate('/quran');
    }
  });

  const searchInput = overlay.querySelector('#juz-modal-search') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    modalSearch = searchInput.value;
    const matched = filterJuzBreakdowns(modalSearch, 0);
    if (matched.length > 0 && !matched.some((m) => m.meta.number === selectedJuzNum)) {
      selectedJuzNum = matched[0].meta.number;
    }
    updateModalContent(overlay);
  });

  document.body.appendChild(overlay);
  activeOverlay = overlay;
  document.addEventListener('keydown', onKeyDown);
  unsubAudio = subscribeAudio(() => {
    if (activeOverlay) updateModalContent(activeOverlay);
  });

  requestAnimationFrame(() => searchInput?.focus());
}
