import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getState, isBookmarked, toggleBookmark } from '../core/store';
import { loadTafsir, TAFSIR_LANGUAGES, TAFSIR_SOURCES, type TafsirLanguage, type TafsirLoadResult } from '../core/tafsirService';
import { getBundledWbw } from '../data/quranWbwData';
import type { AyahItem, BundledSurah } from '../types';
import { icons } from './icons';
import { copyToClipboard } from './toast';

const MODAL_ID = 'np-tafsir-drawer';
const EASY_MODE_ID = 'easy-simple';
const EASY_FALLBACK_TAFSIR = 'ahsanul-bayaan';
let activeTafsirId = TAFSIR_SOURCES[0].id;
let activeTafsirLang: TafsirLanguage = TAFSIR_SOURCES[0].language;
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
  if (preferredTafsirId && TAFSIR_SOURCES.some((s) => s.id === preferredTafsirId)) {
    activeTafsirId = preferredTafsirId;
  }

  let currentAyahNum = initialAyahNum;
  let lastResult: TafsirLoadResult | null = null;
  let requestSeq = 0;
  let easyMode = false;

  const lang = getState().prefs.language;

  const sourcesForLang = (code: TafsirLanguage) => TAFSIR_SOURCES.filter((src) => src.language === code);

  const renderSourceOptions = (): string =>
    sourcesForLang(activeTafsirLang)
      .map((src) => `<option value="${src.id}" ${src.id === activeTafsirId ? 'selected' : ''}>${escapeHtml(lang === 'bn' ? src.nameBn : src.nameEn)} (${escapeHtml(lang === 'bn' ? src.languageLabelBn : src.languageLabelEn)})</option>`)
      .join('');

  const renderTabs = (): string =>
    sourcesForLang(activeTafsirLang)
      .map(
        (src) => `<button
            type="button"
            role="tab"
            aria-selected="${src.id === activeTafsirId ? 'true' : 'false'}"
            data-tafsir-tab="${src.id}"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
              src.id === activeTafsirId
                ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
                : 'bg-[var(--np-surface)] text-[var(--np-text-secondary)] border-[var(--np-border)] hover:border-[var(--np-primary)]'
            }"
          >${escapeHtml(lang === 'bn' ? src.nameBn : src.nameEn)}</button>`
      )
      .join('');

  const getAyah = (num: number): AyahItem | undefined =>
    surah.ayahs.find((a) => a.numberInSurah === num);

  const wrapper = document.createElement('div');
  wrapper.id = MODAL_ID;
  wrapper.className = 'fixed inset-0 z-[80] flex items-center justify-center sm:p-6 bg-black/55 backdrop-blur-[2px]';
  wrapper.setAttribute('role', 'dialog');
  wrapper.setAttribute('aria-modal', 'true');
  wrapper.setAttribute('aria-labelledby', 'np-tafsir-title');

  wrapper.innerHTML = `
    <div data-tafsir-backdrop class="absolute inset-0"></div>
    <div class="relative w-full sm:max-w-3xl h-full sm:h-auto sm:max-h-[88vh] bg-[var(--np-surface)] sm:border border-[var(--np-border)] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      <!-- Drawer Header -->
      <div class="px-5 py-4 border-b border-[var(--np-border)] flex items-center justify-between gap-3 shrink-0">
        <div class="min-w-0">
          <p class="text-[11px] font-semibold text-[var(--np-gold)]">
            ${t(lang, 'তাফসির পাঠক (একাধিক ভাষা ও তাফসির)', 'Multi-Tafsir & Multi-Language Reader')}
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

      <!-- Tafsir Switcher Dropdown + Tabs -->
      <div class="px-5 py-3 border-b border-[var(--np-border)] bg-[var(--np-surface-soft)]/50 space-y-2.5 shrink-0">
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-tafsir-easy
            aria-pressed="false"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--np-gold)] bg-[var(--np-gold-soft)] text-[var(--np-gold)] hover:bg-[var(--np-gold)] hover:text-white transition-colors"
          >${icons.star} ${t(lang, 'সহজ তাফসির', 'Simple Tafsir')}</button>
          <span class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'শব্দে শব্দে অর্থ ও সহজ অনুবাদ — এক নজরে বুঝে নিন', 'Word-by-word meanings plus a plain translation')}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="${t(lang, 'তাফসিরের ভাষা', 'Tafsir language')}">
          <span class="text-xs font-semibold text-[var(--np-text-secondary)] mr-0.5">${t(lang, 'ভাষা:', 'Language:')}</span>
          ${TAFSIR_LANGUAGES.map((l) => {
            const active = l.code === activeTafsirLang;
            return `<button
              type="button"
              data-tafsir-lang="${l.code}"
              aria-pressed="${active ? 'true' : 'false'}"
              class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                active
                  ? 'bg-[var(--np-gold)] text-white border-[var(--np-gold)]'
                  : 'bg-[var(--np-surface)] text-[var(--np-text-secondary)] border-[var(--np-border)] hover:border-[var(--np-gold)]'
              }"
            >${escapeHtml(lang === 'bn' ? l.labelBn : l.labelEn)} <span class="opacity-70">${escapeHtml(l.nativeLabel)}</span></button>`;
          }).join('')}
        </div>
        <div class="flex items-center gap-2">
          <label for="tafsir-source-select" class="text-xs font-semibold text-[var(--np-text-secondary)] whitespace-nowrap">
            ${t(lang, 'তাফসির নির্বাচন:', 'Tafsir:')}
          </label>
          <select id="tafsir-source-select" class="flex-1 h-9 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border-strong)] text-xs sm:text-sm font-medium text-[var(--np-text)]">
            ${renderSourceOptions()}
          </select>
        </div>
        <div id="tafsir-tabs" class="flex flex-wrap gap-1.5" role="tablist" aria-label="Tafsir editions">
          ${renderTabs()}
        </div>
      </div>

      <!-- Scrollable Reader Area -->
      <div class="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        <!-- Referenced Ayah Banner -->
        <div id="tafsir-ayah-preview" class="rounded-xl p-4 bg-[var(--np-bg)] border border-[var(--np-border)] space-y-2.5"></div>

        <!-- Tafsir Body -->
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
  `;

  document.body.appendChild(wrapper);
  document.body.style.overflow = 'hidden';

  const ayahLabelEl = wrapper.querySelector('#tafsir-ayah-label') as HTMLElement;
  const previewEl = wrapper.querySelector('#tafsir-ayah-preview') as HTMLElement;
  const badgeEl = wrapper.querySelector('#tafsir-source-badge') as HTMLElement;
  const bodyEl = wrapper.querySelector('#tafsir-content-body') as HTMLElement;
  const selectEl = wrapper.querySelector('#tafsir-source-select') as HTMLSelectElement;
  const prevBtn = wrapper.querySelector('#tafsir-prev-ayah') as HTMLButtonElement;
  const nextBtn = wrapper.querySelector('#tafsir-next-ayah') as HTMLButtonElement;
  const posEl = wrapper.querySelector('#tafsir-footer-pos') as HTMLElement;

  const syncTabs = () => {
    selectEl.value = activeTafsirId;
    wrapper.querySelectorAll('[data-tafsir-tab]').forEach((btn) => {
      const elBtn = btn as HTMLElement;
      const active = elBtn.dataset.tafsirTab === activeTafsirId;
      elBtn.setAttribute('aria-selected', active ? 'true' : 'false');
      elBtn.className = `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
        active
          ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
          : 'bg-[var(--np-surface)] text-[var(--np-text-secondary)] border-[var(--np-border)] hover:border-[var(--np-primary)]'
      }`;
    });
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

  const fetchAndShow = async () => {
    const seq = ++requestSeq;
    renderPreview();
    syncTabs();
    const bmBtn = wrapper.querySelector('#btn-bm-tafsir') as HTMLButtonElement | null;
    if (bmBtn) bmBtn.style.display = '';
    if (easyMode) {
      renderEasyView();
      return;
    }
    const srcMeta = TAFSIR_SOURCES.find((s) => s.id === activeTafsirId) ?? TAFSIR_SOURCES[0];
    badgeEl.textContent = t(lang, `${srcMeta.nameBn} লোড হচ্ছে...`, `Loading ${srcMeta.nameEn}...`);
    bodyEl.innerHTML = renderSkeleton();
    bodyEl.style.fontSize = `${drawerFontSize}px`;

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

    const activeLangMeta = TAFSIR_LANGUAGES.find((l) => l.code === activeTafsirLang);
    bodyEl.dir = activeLangMeta?.dir === 'rtl' ? 'rtl' : 'ltr';
    if (bodyEl.dir === 'rtl') bodyEl.classList.add('text-right', 'np-rtl-script');
    else bodyEl.classList.remove('text-right', 'np-rtl-script');
    bodyEl.innerHTML = res.html;
    // Polish typography of sanitized HTML tags cleanly
    bodyEl.querySelectorAll('h2, h3, h4').forEach((h) => {
      h.className = 'text-base sm:text-lg font-bold text-[var(--np-primary)] pt-2';
    });
    bodyEl.querySelectorAll('blockquote').forEach((q) => {
      q.className = 'border-l-4 border-[var(--np-gold)] bg-[var(--np-gold-soft)]/50 px-4 py-3 rounded-r-lg text-[var(--np-text)] my-3';
    });
    bodyEl.querySelectorAll('p').forEach((p) => {
      p.className = 'leading-8';
    });
    bodyEl.querySelectorAll('ul').forEach((u) => {
      u.className = 'list-disc pl-5 space-y-1.5';
    });
    syncTafsirBookmark();
    applyTafsirSearch();
  };

  const tafsirBookmarkKey = () => `${surah.meta.number}:${currentAyahNum}:${activeTafsirId}`;

  const syncTafsirBookmark = () => {
    const btn = wrapper.querySelector('#btn-bm-tafsir') as HTMLButtonElement | null;
    if (!btn) return;
    const saved = isBookmarked('tafsir', tafsirBookmarkKey());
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
      badgeEl.dataset.searchHits = '';
      return;
    }
    let hits = 0;
    blocks.forEach((block) => {
      const match = (block.textContent ?? '').toLowerCase().includes(q);
      block.classList.toggle('hidden', !match);
      if (match) hits += 1;
    });
    badgeEl.textContent = t(lang, `“${q}” — ${hits}টি অনুচ্ছেদে পাওয়া গেছে`, `“${q}” — found in ${hits} passage(s)`);
  };

  wrapper.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('[data-tafsir-close]') || target.hasAttribute('data-tafsir-backdrop')) {
      closeTafsirModal();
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
      activeTafsirLang = 'bn';
      void fetchAndShow();
      return;
    }

    const langBtn = target.closest('[data-tafsir-lang]') as HTMLElement | null;
    if (langBtn?.dataset.tafsirLang) {
      const code = langBtn.dataset.tafsirLang as TafsirLanguage;
      if (code !== activeTafsirLang) {
        activeTafsirLang = code;
        const firstOfLang = TAFSIR_SOURCES.find((src) => src.language === code);
        if (firstOfLang) activeTafsirId = firstOfLang.id;
        wrapper.querySelectorAll('[data-tafsir-lang]').forEach((chip) => {
          const elChip = chip as HTMLElement;
          const isActive = elChip.dataset.tafsirLang === code;
          elChip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
          elChip.className = `px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
            isActive
              ? 'bg-[var(--np-gold)] text-white border-[var(--np-gold)]'
              : 'bg-[var(--np-surface)] text-[var(--np-text-secondary)] border-[var(--np-border)] hover:border-[var(--np-gold)]'
          }`;
        });
        selectEl.innerHTML = renderSourceOptions();
        const tabsEl = wrapper.querySelector('#tafsir-tabs');
        if (tabsEl) tabsEl.innerHTML = renderTabs();
        fetchAndShow();
      }
      return;
    }

    const tab = target.closest('[data-tafsir-tab]') as HTMLElement | null;
    if (tab?.dataset.tafsirTab && tab.dataset.tafsirTab !== activeTafsirId) {
      activeTafsirId = tab.dataset.tafsirTab;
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
      const srcMeta = TAFSIR_SOURCES.find((s) => s.id === activeTafsirId) ?? TAFSIR_SOURCES[0];
      toggleBookmark({
        type: 'tafsir',
        key: tafsirBookmarkKey(),
        titleBn: `তাফসির — সূরা ${surah.meta.nameBn} (${surah.meta.number}:${currentAyahNum})`,
        titleEn: `Tafsir — Surah ${surah.meta.nameEn} (${surah.meta.number}:${currentAyahNum})`,
        subtitle: srcMeta.nameBn,
        route: `/quran/${surah.meta.number}#ayah-${currentAyahNum}`,
      });
      syncTafsirBookmark();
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
      const srcMeta = TAFSIR_SOURCES.find((s) => s.id === activeTafsirId) ?? TAFSIR_SOURCES[0];
      const text = `সূরা ${surah.meta.nameBn} (${surah.meta.number}:${currentAyahNum}) — ${srcMeta.nameBn}\n\n${lastResult.plainText}\n\n— নূরপথ (NoorPath)`;
      void copyToClipboard(text, t(lang, 'তাফসির কপি হয়েছে', 'Tafsir copied'), t(lang, 'কপি করা যায়নি', 'Copy failed'));
    }
  });

  selectEl.addEventListener('change', () => {
    activeTafsirId = selectEl.value;
    void fetchAndShow();
  });

  const searchEl = wrapper.querySelector('#tafsir-search-input') as HTMLInputElement | null;
  searchEl?.addEventListener('input', applyTafsirSearch);

  currentEscHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeTafsirModal();
  };
  document.addEventListener('keydown', currentEscHandler);

  void fetchAndShow();
}
