import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getState, isBookmarked, recordTafsirPosition, toggleBookmark } from '../core/store';
import { isRtlEdition, loadTafsir, type TafsirLoadResult } from '../core/tafsirService';
import {
  getEditions,
  groupEditions,
  groupOf,
  languageLabel,
  loadEditionCatalog,
  type TafsirEdition,
  type LanguageGroup,
} from '../core/tafsirRegistry';
import { TAFSIR_REFERENCE_CATALOG } from '../data/tafsirReferenceCatalog';
import { getBundledWbw } from '../data/quranWbwData';
import type { AyahItem, BundledSurah } from '../types';
import { icons } from './icons';
import { copyToClipboard } from './toast';

const MODAL_ID = 'np-tafsir-drawer';
const EASY_FALLBACK_TAFSIR = 'ahsanul-bayaan';
let activeTafsirId = getEditions()[0]?.id ?? 'abu-bakr-zakaria';
let activeGroup: LanguageGroup['code'] | 'all' = 'all';
let drawerFontSize = 16;
let currentEscHandler: ((e: KeyboardEvent) => void) | null = null;

export function closeTafsirModal() {
  const existing = document.getElementById(MODAL_ID);
  if (existing) existing.remove();
  if (currentEscHandler) {
    document.removeEventListener('keydown', currentEscHandler);
    currentEscHandler = null;
  }
  document.body.style.overflow = '';
}

function renderSkeleton(): string {
  return `
    <div class="space-y-4 animate-pulse py-2" aria-busy="true" aria-label="Loading Tafsir">
      <div class="h-5 w-2/5 rounded bg-[var(--np-surface-muted)]"></div>
      <div class="space-y-2.5">
        <div class="h-4 w-full rounded bg-[var(--np-surface-muted)]"></div>
        <div class="h-4 w-11/12 rounded bg-[var(--np-surface-muted)]"></div>
        <div class="h-4 w-10/12 rounded bg-[var(--np-surface-muted)]"></div>
        <div class="h-4 w-full rounded bg-[var(--np-surface-muted)]"></div>
      </div>
      <div class="space-y-2.5 pt-2">
        <div class="h-4 w-9/12 rounded bg-[var(--np-surface-muted)]"></div>
        <div class="h-4 w-full rounded bg-[var(--np-surface-muted)]"></div>
        <div class="h-4 w-4/5 rounded bg-[var(--np-surface-muted)]"></div>
      </div>
    </div>
  `;
}

export function openTafsirModal(surah: BundledSurah, initialAyahNum: number, preferredTafsirId?: string) {
  closeTafsirModal();

  const prefs = getState().prefs;
  const remembered = prefs.lastTafsirSurah === surah.meta.number ? prefs.lastTafsirId : '';
  const startId =
    (preferredTafsirId && getEditions().some((s) => s.id === preferredTafsirId) && preferredTafsirId) ||
    (remembered && getEditions().some((s) => s.id === remembered) && remembered) ||
    activeTafsirId;
  activeTafsirId = startId || getEditions()[0].id;

  let currentAyahNum = initialAyahNum;
  let lastResult: TafsirLoadResult | null = null;
  let requestSeq = 0;
  let easyMode = false;
  let editionQuery = '';

  const lang = getState().prefs.language;

  const editionById = (id: string): TafsirEdition => getEditions().find((e) => e.id === id) ?? getEditions()[0];

  const getAyah = (num: number): AyahItem | undefined => surah.ayahs.find((a) => a.numberInSurah === num);

  const wrapper = document.createElement('div');
  wrapper.id = MODAL_ID;
  wrapper.className = 'fixed inset-0 z-[80] flex items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-[2px]';
  wrapper.setAttribute('role', 'dialog');
  wrapper.setAttribute('aria-modal', 'true');
  wrapper.setAttribute('aria-labelledby', 'np-tafsir-title');

  wrapper.innerHTML = `
    <div data-tafsir-backdrop class="absolute inset-0"></div>
    <div class="relative w-full max-w-full sm:max-w-[min(1720px,97vw)] h-full sm:h-[94vh] bg-[var(--np-surface)] sm:border border-[var(--np-border)] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      <!-- Drawer Header -->
      <div class="px-5 pt-4 pb-2 border-b border-[var(--np-border)] shrink-0">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="text-[11px] font-semibold text-[var(--np-gold)]">
              ${t(lang, 'তাফসির পাঠক — বিশ্বের সব তাফসির এক জায়গায়', 'Tafsir Reader — every tafsir in one place')}
            </p>
            <h2 id="np-tafsir-title" class="text-base sm:text-lg font-bold text-[var(--np-text)] truncate">
              ${lang === 'bn' ? `সূরা ${surah.meta.nameBn}` : `Surah ${surah.meta.nameEn}`} ·
              <span id="tafsir-ayah-label">${t(lang, 'আয়াত', 'Ayah')} ${localizeNumber(currentAyahNum, lang)}</span>
            </h2>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-tf-font="-1" class="h-8 px-2 rounded-lg border border-[var(--np-border)] text-xs font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="Decrease Tafsir font size">A-</button>
            <button type="button" data-tf-font="1" class="h-8 px-2 rounded-lg border border-[var(--np-border)] text-xs font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="Increase Tafsir font size">A+</button>
            <button type="button" data-tafsir-close class="h-9 w-9 rounded-lg inline-flex items-center justify-center text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)]" aria-label="${t(lang, 'বন্ধ করুন', 'Close')}">
              ${icons.close}
            </button>
          </div>
        </div>
        <div class="mt-2 flex items-center gap-2">
          <div class="h-1 flex-1 rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
            <div id="tafsir-read-bar" class="h-full bg-[var(--np-gold)] transition-[width] duration-150" style="width:0%"></div>
          </div>
          <span id="tafsir-read-pct" class="text-[10px] font-semibold text-[var(--np-text-muted)] tabular-nums">০%</span>
        </div>
      </div>

      <div class="flex-1 min-h-0 flex flex-col lg:flex-row">
      <!-- Tafsir picker (left column on wide screens) -->
      <aside class="shrink-0 lg:w-[340px] xl:w-[380px] border-b lg:border-b-0 lg:border-r border-[var(--np-border)] bg-[var(--np-surface-soft)]/50 px-4 py-3 space-y-2 overflow-y-auto max-h-[45vh] lg:max-h-none">
        <div class="flex items-center gap-2">
          <button
            type="button"
            data-tafsir-easy
            aria-pressed="false"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--np-gold)] bg-[var(--np-gold-soft)] text-[var(--np-gold)] hover:bg-[var(--np-gold)] hover:text-white transition-colors shrink-0"
          >${icons.star} ${t(lang, 'সহজ তাফসির', 'Simple Tafsir')}</button>
          <div class="relative flex-1 min-w-0">
            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
            <input
              id="tafsir-edition-search"
              type="search"
              placeholder="${t(lang, 'তাফসির বা লেখকের নাম লিখে খুঁজুন…', 'Search tafsir or author…')}"
              aria-label="${t(lang, 'তাফসির তালিকায় অনুসন্ধান', 'Search tafsir list')}"
              class="w-full h-9 pl-8 pr-2 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs sm:text-sm text-[var(--np-text)] outline-none focus:border-[var(--np-primary)]"
            />
          </div>
        </div>
        <div id="tafsir-group-chips" class="flex flex-wrap items-center gap-1.5" role="group" aria-label="${t(lang, 'ভাষা অনুযায়ী ফিল্টার', 'Filter by language')}"></div>
        <div id="tafsir-edition-list" class="max-h-[45vh] lg:max-h-[calc(94vh-360px)] overflow-y-auto rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)] divide-y divide-[var(--np-border)]" role="listbox" aria-label="${t(lang, 'তাফসির তালিকা', 'Tafsir list')}"></div>
        <p id="tafsir-edition-note" class="text-[11px] text-[var(--np-text-muted)]"></p>
        <details class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)]">
          <summary class="cursor-pointer px-3 py-2 text-[11px] font-semibold text-[var(--np-text-secondary)]">
            ${t(lang, `ধ্রুপদী ও প্রখ্যাত তাফসিরের গ্রন্থপরিচিতি (${localizeNumber(TAFSIR_REFERENCE_CATALOG.length, lang)}টি)`, `Classical & famous tafsir bibliography (${TAFSIR_REFERENCE_CATALOG.length})`)}
          </summary>
          <div class="max-h-[38vh] overflow-y-auto divide-y divide-[var(--np-border)] border-t border-[var(--np-border)]">
            ${TAFSIR_REFERENCE_CATALOG.map(
              (ref) => `<div class="px-3 py-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="text-xs font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? ref.nameBn : ref.nameEn)}</span>
                  <span class="text-[9px] px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? ref.languageBn : ref.languageEn)}</span>
                  <span class="text-[9px] px-1.5 py-0.5 rounded bg-[var(--np-gold-soft)] text-[var(--np-gold)]">${t(lang, 'গ্রন্থপরিচিতি', 'Reference only')}</span>
                </div>
                <p class="text-[11px] text-[var(--np-text-muted)] mt-0.5">${escapeHtml(lang === 'bn' ? ref.authorBn : ref.authorEn)} · ${escapeHtml(lang === 'bn' ? ref.eraBn : ref.eraEn)}</p>
                <p class="text-[11px] text-[var(--np-text-secondary)] mt-1 leading-relaxed">${escapeHtml(lang === 'bn' ? ref.aboutBn : ref.aboutEn)}</p>
              </div>`
            ).join('')}
            <p class="px-3 py-2 text-[10px] text-[var(--np-text-muted)]">
              ${t(lang, 'এই গ্রন্থগুলোর সম্পূর্ণ ডিজিটাল টেক্সট কোনো উন্মুক্ত API-তে নেই, তাই এখানে শুধু পরিচিতি দেওয়া হলো — ভুল লিংক বা খালি পৃষ্ঠা দেখানো হয় না।', 'Full digital text for these works is not available through any open API, so only the bibliographic entry is shown — no broken links.')}
            </p>
          </div>
        </details>
      </aside>

      <!-- Reader column -->
      <div class="flex-1 min-w-0 flex flex-col min-h-0">
      <!-- Scrollable Reader Area -->
      <div id="tafsir-scroll" class="flex-1 min-h-0 overflow-y-auto px-5 lg:px-8 py-5 space-y-5">
        <div id="tafsir-ayah-preview" class="rounded-xl p-4 bg-[var(--np-bg)] border border-[var(--np-border)] space-y-2.5"></div>

        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p id="tafsir-source-badge" class="text-xs font-medium text-[var(--np-text-muted)]"></p>
            <div class="flex flex-wrap items-center gap-1.5">
              <div class="relative">
                <input
                  id="tafsir-search-input"
                  type="search"
                  placeholder="${t(lang, 'তাফসিরে খুঁজুন…', 'Search in tafsir…')}"
                  aria-label="${t(lang, 'তাফসির টেক্সটে অনুসন্ধান', 'Search inside tafsir text')}"
                  class="h-8 w-36 sm:w-48 pl-2.5 pr-2 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs text-[var(--np-text)] outline-none focus:border-[var(--np-primary)]"
                />
              </div>
              <button type="button" id="btn-bm-tafsir" aria-pressed="false" class="min-h-[30px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]">
                ${icons.bookmark(false)} <span>${t(lang, 'তাফসির সংরক্ষণ', 'Save tafsir')}</span>
              </button>
              <button type="button" id="btn-share-tafsir" class="min-h-[30px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]">
                ${icons.share} <span>${t(lang, 'শেয়ার', 'Share')}</span>
              </button>
              <button type="button" id="btn-copy-tafsir" class="min-h-[30px] px-2.5 rounded-lg border border-[var(--np-border)] text-xs font-medium inline-flex items-center gap-1 text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]">
                ${icons.copy} <span>${t(lang, 'তাফসির কপি', 'Copy')}</span>
              </button>
            </div>
          </div>
          <div id="tafsir-content-body" class="prose-tafsir text-[var(--np-text)] leading-8 space-y-3" style="font-size:${drawerFontSize}px">
            ${renderSkeleton()}
          </div>
        </div>
      </div>

      <!-- Drawer Footer: Prev / Next Ayah -->
      <div class="px-5 py-3 border-t border-[var(--np-border)] bg-[var(--np-surface)] flex items-center justify-between gap-3 shrink-0">
        <button type="button" id="tafsir-prev-ayah" class="np-btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1">
          ${icons.chevronLeft} <span>${t(lang, 'পূর্ববর্তী আয়াত', 'Previous Ayah')}</span>
        </button>
        <span id="tafsir-footer-pos" class="text-xs text-[var(--np-text-muted)] tabular-nums"></span>
        <button type="button" id="tafsir-next-ayah" class="np-btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1">
          <span>${t(lang, 'পরবর্তী আয়াত', 'Next Ayah')}</span> ${icons.chevronRight}
        </button>
      </div>
      </div>
      </div>
    </div>
  `;

  document.body.appendChild(wrapper);
  document.body.style.overflow = 'hidden';

  const ayahLabelEl = wrapper.querySelector('#tafsir-ayah-label') as HTMLElement;
  const previewEl = wrapper.querySelector('#tafsir-ayah-preview') as HTMLElement;
  const badgeEl = wrapper.querySelector('#tafsir-source-badge') as HTMLElement;
  const bodyEl = wrapper.querySelector('#tafsir-content-body') as HTMLElement;
  const listEl = wrapper.querySelector('#tafsir-edition-list') as HTMLElement;
  const noteEl = wrapper.querySelector('#tafsir-edition-note') as HTMLElement;
  const chipsEl = wrapper.querySelector('#tafsir-group-chips') as HTMLElement;
  const scrollEl = wrapper.querySelector('#tafsir-scroll') as HTMLElement;
  const readBar = wrapper.querySelector('#tafsir-read-bar') as HTMLElement;
  const readPct = wrapper.querySelector('#tafsir-read-pct') as HTMLElement;
  const prevBtn = wrapper.querySelector('#tafsir-prev-ayah') as HTMLButtonElement;
  const nextBtn = wrapper.querySelector('#tafsir-next-ayah') as HTMLButtonElement;
  const posEl = wrapper.querySelector('#tafsir-footer-pos') as HTMLElement;

  const editionBadge = (edition: TafsirEdition): string =>
    edition.source === 'local'
      ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${t(lang, 'স্থানীয়', 'Local')}</span>`
      : `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--np-gold-soft)] text-[var(--np-gold)]">${t(lang, 'অনলাইন', 'Online')}</span>`;

  const renderEditionList = () => {
    const editions = getEditions();
    const { featured, groups } = groupEditions(editions, editionQuery);
    const filteredGroups = activeGroup === 'all' ? groups : groups.filter((g) => g.code === activeGroup);
    const filteredFeatured = activeGroup === 'all' || activeGroup === 'bn' ? featured : featured.filter((e) => groupOf(e.language) === activeGroup);
    const total = filteredFeatured.length + filteredGroups.reduce((sum, g) => sum + g.editions.length, 0);

    const row = (edition: TafsirEdition) => {
      const active = edition.id === activeTafsirId;
      return `<button
        type="button"
        role="option"
        aria-selected="${active ? 'true' : 'false'}"
        data-tafsir-pick="${escapeHtml(edition.id)}"
        class="w-full text-left px-3 py-2 flex items-start gap-2 transition-colors ${active ? 'bg-[var(--np-primary-soft)]' : 'hover:bg-[var(--np-surface-soft)]'}"
      >
        <span class="mt-1 h-2 w-2 rounded-full shrink-0 ${active ? 'bg-[var(--np-primary)]' : 'bg-[var(--np-border-strong)]'}"></span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xs sm:text-sm font-semibold ${active ? 'text-[var(--np-primary)]' : 'text-[var(--np-text)]'}">${escapeHtml(lang === 'bn' ? edition.nameBn : edition.nameEn)}</span>
            ${editionBadge(edition)}
            <span class="text-[9px] font-medium px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">${escapeHtml(languageLabel(edition.language, lang))}</span>
          </span>
          <span class="block text-[11px] text-[var(--np-text-muted)] truncate">${escapeHtml(lang === 'bn' ? edition.authorBn : edition.authorEn)}</span>
        </span>
      </button>`;
    };

    const section = (title: string, editions: TafsirEdition[]) =>
      editions.length === 0
        ? ''
        : `<div>
            <p class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[var(--np-gold)] bg-[var(--np-surface-soft)] sticky top-0 z-[1]">${escapeHtml(title)} · ${localizeNumber(editions.length, lang)}</p>
            ${editions.map(row).join('')}
          </div>`;

    listEl.innerHTML =
      total === 0
        ? `<p class="px-3 py-4 text-xs text-[var(--np-text-muted)] text-center">${t(lang, 'কোনো তাফসির পাওয়া যায়নি — অন্য নাম দিয়ে খুঁজুন।', 'No tafsir matched — try another name.')}</p>`
        : `${section(t(lang, 'বিশেষ / ডিফল্ট তাফসির', 'Featured / default'), filteredFeatured)}
           ${filteredGroups.map((g) => section(lang === 'bn' ? g.labelBn : g.labelEn, g.editions)).join('')}`;

    noteEl.innerHTML = t(
      lang,
      `${localizeNumber(editions.length, lang)}টি তাফসির তালিকাভুক্ত · আরও ${localizeNumber(TAFSIR_REFERENCE_CATALOG.length, lang)}টি ধ্রুপদী তাফসিরের গ্রন্থপরিচিতি নিচে`,
      `${editions.length} tafsirs listed · ${TAFSIR_REFERENCE_CATALOG.length} classical works referenced below`
    );
  };

  const renderGroupChips = () => {
    const editions = getEditions();
    const present = new Set(editions.map((e) => groupOf(e.language)));
    const chipLabels: Record<LanguageGroup['code'], { bn: string; en: string }> = {
      bn: { bn: 'বাংলা', en: 'Bengali' },
      ar: { bn: 'আরবি', en: 'Arabic' },
      en: { bn: 'ইংরেজি', en: 'English' },
      ur: { bn: 'উর্দু', en: 'Urdu' },
      other: { bn: 'অন্যান্য', en: 'Others' },
    };
    const chips: Array<{ code: LanguageGroup['code'] | 'all'; label: string }> = [
      { code: 'all', label: t(lang, 'সব ভাষা', 'All') },
      ...(Object.keys(chipLabels) as LanguageGroup['code'][])
        .filter((code) => present.has(code))
        .map((code) => ({ code, label: lang === 'bn' ? chipLabels[code].bn : chipLabels[code].en })),
    ];
    chipsEl.innerHTML = chips
      .map(({ code, label }) => {
        const active = activeGroup === code;
        return `<button type="button" data-tafsir-group="${code}" aria-pressed="${active ? 'true' : 'false'}"
          class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
            active
              ? 'bg-[var(--np-gold)] text-white border-[var(--np-gold)]'
              : 'bg-[var(--np-surface)] text-[var(--np-text-secondary)] border-[var(--np-border)] hover:border-[var(--np-gold)]'
          }">${escapeHtml(label)}</button>`;
      })
      .join('');
  };

  const renderPreview = () => {
    const ayah = getAyah(currentAyahNum);
    ayahLabelEl.textContent = `${t(lang, 'আয়াত', 'Ayah')} ${localizeNumber(currentAyahNum, lang)}`;
    posEl.textContent = `${localizeNumber(currentAyahNum, lang)} / ${localizeNumber(surah.ayahs.length, lang)}`;
    prevBtn.disabled = currentAyahNum <= 1;
    nextBtn.disabled = currentAyahNum >= surah.ayahs.length;
    prevBtn.classList.toggle('opacity-40', prevBtn.disabled);
    nextBtn.classList.toggle('opacity-40', nextBtn.disabled);

    if (!ayah) {
      previewEl.innerHTML = '';
      return;
    }
    previewEl.innerHTML = `
      <p class="font-arabic text-2xl sm:text-[26px] text-right text-[var(--np-text)] leading-[2]" dir="rtl" lang="ar">${escapeHtml(ayah.arabic)}</p>
      ${ayah.translationBn ? `<p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(ayah.translationBn)}</p>` : ''}
      ${!ayah.translationBn && ayah.translationEn ? `<p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(ayah.translationEn)}</p>` : ''}
    `;
  };

  const renderEasyView = () => {
    const ayah = getAyah(currentAyahNum);
    const wbw = getBundledWbw(surah.meta.number)?.[currentAyahNum] ?? [];
    badgeEl.className = 'text-xs font-medium text-[var(--np-gold)]';
    badgeEl.textContent = t(lang, 'সহজ তাফসির — শব্দার্থ ও সরল অনুবাদ', 'Simple tafsir — word meanings and plain translation');
    bodyEl.dir = 'ltr';
    bodyEl.classList.remove('text-right', 'np-rtl-script');
    if (!ayah) {
      bodyEl.innerHTML = '';
      return;
    }
    const translation = lang === 'bn' ? ayah.translationBn ?? ayah.translationEn : ayah.translationEn ?? ayah.translationBn;
    bodyEl.innerHTML = `
      <div class="space-y-4">
        <p class="font-arabic text-2xl sm:text-[26px] text-right leading-[2.1]" dir="rtl" lang="ar">${escapeHtml(ayah.arabic)}</p>
        ${
          wbw.length > 0
            ? `<div>
                <h3 class="text-sm font-bold text-[var(--np-primary)] mb-2">${t(lang, 'শব্দে শব্দে অর্থ', 'Word by word')}</h3>
                <div class="flex flex-wrap gap-1.5" dir="rtl">
                  ${wbw
                    .map(
                      (w) => `<span class="rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-soft)] px-2 py-1.5 text-center">
                        <span class="block font-arabic text-base leading-tight" lang="ar">${escapeHtml(w.arabic)}</span>
                        <span class="block text-[11px] text-[var(--np-text-secondary)] mt-0.5" dir="ltr">${escapeHtml(lang === 'bn' ? w.bn : w.en)}</span>
                      </span>`
                    )
                    .join('')}
                </div>
              </div>`
            : `<p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'এই সূরার শব্দার্থ এখনো বান্ডল করা হয়নি — নিচের সহজ অনুবাদ পড়ুন।', 'Word meanings for this surah are not bundled yet — read the plain translation below.')}</p>`
        }
        <div>
          <h3 class="text-sm font-bold text-[var(--np-primary)] mb-1.5">${t(lang, 'সহজ অনুবাদ', 'Plain translation')}</h3>
          <p class="text-[15px] leading-8 text-[var(--np-text)]">${escapeHtml(translation ?? '')}</p>
        </div>
        <button type="button" data-tafsir-easy-more class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--np-primary)] hover:underline">
          ${t(lang, 'আরও বিস্তারিত তাফসির পড়ুন', 'Read the full tafsir')} ${icons.chevronRight}
        </button>
      </div>
    `;
    const bmBtn = wrapper.querySelector('#btn-bm-tafsir') as HTMLButtonElement | null;
    if (bmBtn) bmBtn.style.display = 'none';
    applyTafsirSearch();
  };

  const syncBookmark = () => {
    const btn = wrapper.querySelector('#btn-bm-tafsir') as HTMLButtonElement | null;
    if (!btn) return;
    const key = `${surah.meta.number}:${currentAyahNum}:${activeTafsirId}`;
    const saved = isBookmarked('tafsir', key);
    btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    btn.className = `min-h-[30px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors ${
      saved
        ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
        : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
    }`;
    const label = btn.querySelector('span');
    if (label) label.textContent = saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'তাফসির সংরক্ষণ', 'Save tafsir');
  };

  const applyTafsirSearch = () => {
    const input = wrapper.querySelector('#tafsir-search-input') as HTMLInputElement | null;
    if (!input) return;
    const q = input.value.trim().toLowerCase();
    const blocks = Array.from(bodyEl.children) as HTMLElement[];
    if (!q) {
      blocks.forEach((b) => b.classList.remove('hidden'));
      return;
    }
    let hits = 0;
    blocks.forEach((block) => {
      const match = (block.textContent ?? '').toLowerCase().includes(q);
      block.classList.toggle('hidden', !match);
      if (match) hits += 1;
    });
    badgeEl.textContent = t(lang, `“${q}” — ${localizeNumber(hits, lang)}টি অনুচ্ছেদে পাওয়া গেছে`, `“${q}” — found in ${hits} passage(s)`);
  };

  const fetchAndShow = async () => {
    const seq = ++requestSeq;
    renderPreview();
    renderEditionList();
    const bmBtn = wrapper.querySelector('#btn-bm-tafsir') as HTMLButtonElement | null;
    if (bmBtn) bmBtn.style.display = '';
    recordTafsirPosition(activeTafsirId, surah.meta.number, currentAyahNum);
    if (easyMode) {
      renderEasyView();
      return;
    }
    const edition = editionById(activeTafsirId);
    badgeEl.className = 'text-xs font-medium text-[var(--np-text-muted)]';
    badgeEl.textContent = t(lang, `${edition.nameBn} লোড হচ্ছে...`, `Loading ${edition.nameEn}...`);
    bodyEl.innerHTML = renderSkeleton();
    bodyEl.style.fontSize = `${drawerFontSize}px`;
    scrollEl.scrollTop = 0;

    const res = await loadTafsir(surah.meta.number, currentAyahNum, activeTafsirId);
    if (seq !== requestSeq || !document.getElementById(MODAL_ID)) return;

    lastResult = res;
    badgeEl.textContent = lang === 'bn' ? res.sourceNoteBn : res.sourceNoteEn;
    badgeEl.className =
      res.source === 'admin_override'
        ? 'text-xs font-semibold text-[var(--np-primary)]'
        : res.source === 'fallback'
          ? 'text-xs font-medium text-[var(--np-gold)]'
          : 'text-xs font-medium text-[var(--np-text-muted)]';

    const rtl = isRtlEdition(edition.language);
    bodyEl.dir = rtl ? 'rtl' : 'ltr';
    bodyEl.classList.toggle('text-right', rtl);
    bodyEl.classList.toggle('np-rtl-script', rtl);
    bodyEl.innerHTML = res.html;
    bodyEl.querySelectorAll('h2, h3, h4').forEach((h) => {
      h.className = 'text-base sm:text-lg font-bold text-[var(--np-primary)] pt-2';
    });
    bodyEl.querySelectorAll('blockquote').forEach((q) => {
      q.className = 'border-l-4 border-[var(--np-gold)] bg-[var(--np-gold-soft)]/50 px-4 py-3 rounded-r-lg text-[var(--np-text)] my-3';
    });
    bodyEl.querySelectorAll('p').forEach((p) => {
      p.className = 'leading-8';
    });
    bodyEl.querySelectorAll('ul, ol').forEach((u) => {
      u.className = 'list-disc pl-5 space-y-1.5';
    });
    syncBookmark();
    applyTafsirSearch();
    updateReadProgress();
  };

  const updateReadProgress = () => {
    const max = scrollEl.scrollHeight - scrollEl.clientHeight;
    const pct = max <= 0 ? 100 : Math.min(100, Math.max(0, Math.round((scrollEl.scrollTop / max) * 100)));
    readBar.style.width = `${pct}%`;
    readPct.textContent = `${localizeNumber(pct, lang)}%`;
  };

  scrollEl.addEventListener('scroll', () => {
    if (scrollEl.dataset.raf) return;
    scrollEl.dataset.raf = '1';
    requestAnimationFrame(() => {
      delete scrollEl.dataset.raf;
      updateReadProgress();
    });
  });

  wrapper.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('[data-tafsir-close]') || target.hasAttribute('data-tafsir-backdrop')) {
      closeTafsirModal();
      return;
    }

    const pick = target.closest('[data-tafsir-pick]') as HTMLElement | null;
    if (pick?.dataset.tafsirPick) {
      const id = pick.dataset.tafsirPick;
      if (id !== activeTafsirId) {
        activeTafsirId = id;
        easyMode = false;
        wrapper.querySelector('[data-tafsir-easy]')?.setAttribute('aria-pressed', 'false');
        void fetchAndShow();
      }
      return;
    }

    const groupChip = target.closest('[data-tafsir-group]') as HTMLElement | null;
    if (groupChip?.dataset.tafsirGroup) {
      activeGroup = groupChip.dataset.tafsirGroup as LanguageGroup['code'] | 'all';
      renderGroupChips();
      renderEditionList();
      return;
    }

    if (target.closest('[data-tafsir-easy]')) {
      easyMode = !easyMode;
      const chip = wrapper.querySelector('[data-tafsir-easy]') as HTMLElement | null;
      chip?.setAttribute('aria-pressed', easyMode ? 'true' : 'false');
      chip?.classList.toggle('bg-[var(--np-gold)]', easyMode);
      chip?.classList.toggle('text-white', easyMode);
      void fetchAndShow();
      return;
    }

    if (target.closest('[data-tafsir-easy-more]')) {
      easyMode = false;
      wrapper.querySelector('[data-tafsir-easy]')?.setAttribute('aria-pressed', 'false');
      activeTafsirId = EASY_FALLBACK_TAFSIR;
      void fetchAndShow();
      return;
    }

    const fontBtn = target.closest('[data-tf-font]') as HTMLElement | null;
    if (fontBtn) {
      const delta = Number(fontBtn.dataset.tfFont) || 0;
      drawerFontSize = Math.max(13, Math.min(24, drawerFontSize + delta));
      bodyEl.style.fontSize = `${drawerFontSize}px`;
      return;
    }

    if (target.closest('#tafsir-prev-ayah') && currentAyahNum > 1) {
      currentAyahNum -= 1;
      void fetchAndShow();
      return;
    }

    if (target.closest('#tafsir-next-ayah') && currentAyahNum < surah.ayahs.length) {
      currentAyahNum += 1;
      void fetchAndShow();
      return;
    }

    if (target.closest('#btn-bm-tafsir')) {
      const edition = editionById(activeTafsirId);
      toggleBookmark({
        type: 'tafsir',
        key: `${surah.meta.number}:${currentAyahNum}:${activeTafsirId}`,
        titleBn: `তাফসির — সূরা ${surah.meta.nameBn} (${surah.meta.number}:${currentAyahNum})`,
        titleEn: `Tafsir — Surah ${surah.meta.nameEn} (${surah.meta.number}:${currentAyahNum})`,
        subtitle: edition.nameBn,
        route: `/quran/${surah.meta.number}#ayah-${currentAyahNum}`,
      });
      syncBookmark();
      return;
    }

    if (target.closest('#btn-share-tafsir')) {
      const url = `${window.location.origin}/quran/${surah.meta.number}#ayah-${currentAyahNum}`;
      const title = `সূরা ${surah.meta.nameBn} — আয়াত ${currentAyahNum}`;
      if (navigator.share) {
        void navigator.share({ title, url }).catch(() => undefined);
      } else {
        void copyToClipboard(url, t(lang, 'লিংক কপি হয়েছে', 'Link copied'), t(lang, 'কপি করা যায়নি', 'Copy failed'));
      }
      return;
    }

    if (target.closest('#btn-copy-tafsir') && lastResult) {
      const edition = editionById(activeTafsirId);
      const text = `সূরা ${surah.meta.nameBn} (${surah.meta.number}:${currentAyahNum}) — ${edition.nameBn}\n\n${lastResult.plainText}\n\n— নূরপথ (NoorPath)`;
      void copyToClipboard(text, t(lang, 'তাফসির কপি হয়েছে', 'Tafsir copied'), t(lang, 'কপি করা যায়নি', 'Copy failed'));
    }
  });

  const editionSearch = wrapper.querySelector('#tafsir-edition-search') as HTMLInputElement | null;
  editionSearch?.addEventListener('input', () => {
    editionQuery = editionSearch.value;
    renderEditionList();
  });

  const searchEl = wrapper.querySelector('#tafsir-search-input') as HTMLInputElement | null;
  searchEl?.addEventListener('input', applyTafsirSearch);

  currentEscHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeTafsirModal();
  };
  document.addEventListener('keydown', currentEscHandler);

  renderGroupChips();
  renderEditionList();
  void fetchAndShow();
  updateReadProgress();

  // Pull the worldwide catalogue in the background, then re-render the list once it lands.
  void loadEditionCatalog().then(() => {
    if (!document.getElementById(MODAL_ID)) return;
    renderGroupChips();
    renderEditionList();
  });
}
