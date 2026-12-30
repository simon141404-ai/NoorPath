import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { escapeHtml, t } from '../core/i18n';
import { isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import {
  duaNumber,
  getCategoryCounts,
  getDuaById,
  getDuasByCategory,
  relatedDuas,
  resolveDuaAudio,
  searchDuas,
} from '../core/duaService';
import { printAsPdf } from '../core/readerTools';
import { renderHisnBrowser } from './duaHisn';
import { getTtsState, speak, stopTts } from '../core/tts';
import { DUA_CATEGORY_FAZILAT } from '../data/duaFazilatData';
import { DUROOD_COLLECTION, SAYYIDUL_ISTIGHFAR, VERIFIED_QURAN_AMAL } from '../data/duaExtendedData';
import { DUA_CATEGORIES, DUAS } from '../data/duaHadithData';
import type { DuaItem, Language } from '../types';

let duaQuery = '';
let duaFontScale = 1;

const SUGGESTIONS_BN = ['আল্লাহুম্মা', 'রব্বানা', 'ঘুমানোর দোয়া', 'ঋণ', 'বদনজর', '৩৫'];

function duaBookmarkButton(dua: DuaItem, lang: Language, compact = false): string {
  const saved = isBookmarked('dua', dua.id);
  return `<button type="button" data-bm-dua="${dua.id}" class="min-h-[36px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
    ${icons.bookmark(saved)} <span class="${compact ? 'hidden sm:inline' : ''}">${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span>
  </button>`;
}

/** Everything a listener needs to hear: title, pronunciation, meaning and occasion. */
function duaSpeakText(dua: DuaItem, lang: Language): string {
  return [lang === 'bn' ? dua.titleBn : dua.titleEn, dua.transliterationBn, lang === 'bn' ? dua.meaningBn : dua.meaningEn, dua.whenBn ?? '']
    .filter((part) => part && part.trim().length > 0)
    .join('. ');
}

function duaListenButton(dua: DuaItem, lang: Language, withLabel = false): string {
  return `<button type="button" data-speak-dua="${escapeHtml(dua.id)}" class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors" aria-label="${t(lang, 'দোয়াটি শুনুন', 'Listen to this dua')}">
    ${icons.volume}${withLabel ? `<span>${t(lang, 'শুনুন', 'Listen')}</span>` : ''}
  </button>`;
}

function duaCard(dua: DuaItem, lang: Language): string {
  const audio = resolveDuaAudio(dua);
  return `
    <article class="np-surface np-card-lift rounded-2xl p-5 sm:p-6 space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">#${duaNumber(dua)}</span>
            <h2 class="text-base sm:text-lg font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? dua.titleBn : dua.titleEn)}</h2>
          </div>
          <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${escapeHtml(dua.reference)}${dua.gradeBn ? ` · ${escapeHtml(dua.gradeBn)}` : ''}</p>
        </div>
        <div class="flex items-center gap-1.5">
          ${audio ? `<a href="${audio}" target="_blank" rel="noopener" class="h-9 w-9 rounded-lg border border-[var(--np-border)] inline-flex items-center justify-center text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]" aria-label="${t(lang, 'অডিও শুনুন', 'Play audio')}">${icons.play}</a>` : ''}
          ${duaListenButton(dua, lang)}
          ${duaBookmarkButton(dua, lang, true)}
        </div>
      </div>
      <p class="font-arabic text-xl sm:text-2xl text-right leading-[2.2] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(dua.arabic)}</p>
      <div class="space-y-1">
        <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(dua.transliterationBn)}</p>
        <p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? dua.meaningBn : dua.meaningEn)}</p>
      </div>
      <a href="/dua/${dua.category}/${dua.id}" class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--np-primary)] hover:underline">
        ${t(lang, 'বিস্তারিত দেখুন', 'View details')} ${icons.chevronRight}
      </a>
    </article>`;
}

export function renderDuaPage(
  categorySlug: string | undefined,
  duaId: string | undefined,
  lang: Language
): { html: string; mount: (el: HTMLElement) => () => void } {
  if (duaId) return renderDuaDetailPage(duaId, lang);
  return renderDuaHubPage(categorySlug, lang);
}

function renderDuaHubPage(categorySlug: string | undefined, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const activeCat = categorySlug ? DUA_CATEGORIES.find((c) => c.slug === categorySlug) : undefined;
  if (activeCat) recordVisit(`/dua/${activeCat.slug}`, activeCat.titleBn, activeCat.titleEn);
  else recordVisit('/dua', lang === 'bn' ? 'দোয়া ও যিকির' : 'Dua & Zikr', 'Dua & Zikr');

  const results = searchDuas(duaQuery, activeCat?.slug);
  const counts = getCategoryCounts();

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="space-y-3">
        ${activeCat ? `<a href="/dua" class="inline-flex items-center gap-1 text-sm text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">${icons.chevronLeft} ${t(lang, 'সব দোয়ার বিভাগ', 'All Dua categories')}</a>` : ''}
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'আরবি, বাংলা উচ্চারণ, অর্থ ও সূত্রসহ', 'Arabic, pronunciation, meaning & source')}</p>
          <h1 class="text-3xl font-bold mt-1">${activeCat ? escapeHtml(lang === 'bn' ? activeCat.titleBn : activeCat.titleEn) : t(lang, 'দোয়া ও যিকির সংকলন', 'Dua & Zikr Library')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">
            ${activeCat ? escapeHtml(lang === 'bn' ? activeCat.descriptionBn : activeCat.descriptionEn) : t(lang, `মোট ${DUAS.length}টি যাচাইকৃত মাসনুন দোয়া ও যিকির—বাংলা উচ্চারণ, অর্থ, ব্যবহারের সময় ও হাদিসের সূত্রসহ। নিচে হিসনুল মুসলিমের সম্পূর্ণ ${267}টি দোয়াও আছে।`, `${DUAS.length} verified masnun supplications with Bengali pronunciation, meaning, occasion and hadith source, plus all ${267} supplications of Hisnul Muslim below.`)}
          </p>
        </div>

        <div class="relative max-w-xl">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="dua-search" type="search" value="${escapeHtml(duaQuery)}" placeholder="${t(lang, 'বাংলা, বাংলিশ, আরবি বা নম্বর দিয়ে খুঁজুন…', 'Search in Bangla, Banglish, Arabic or by number…')}"
            class="w-full h-11 pl-10 pr-3 rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)] text-sm focus:outline-none focus:border-[var(--np-primary)]" />
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${SUGGESTIONS_BN.map(
            (sug) => `<button type="button" data-dua-sug="${escapeHtml(sug)}" class="text-[11px] px-2.5 py-1 rounded-full border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]">${escapeHtml(sug)}</button>`
          ).join('')}
        </div>
      </header>

      ${
        !activeCat && !duaQuery.trim()
          ? `<a href="#np-hisn" class="np-surface rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 hover:border-[var(--np-primary)] transition-colors">
              <span class="flex items-start gap-3 min-w-0">
                <span class="mt-0.5 text-[var(--np-gold)] shrink-0">${icons.book}</span>
                <span class="min-w-0">
                  <span class="block text-sm font-bold text-[var(--np-text)]">${t(lang, 'হিসনুল মুসলিম — সম্পূর্ণ ২৬৭টি দোয়া', 'Hisnul Muslim — all 267 supplications')}</span>
                  <span class="block text-xs text-[var(--np-text-secondary)] mt-0.5">${t(lang, '১৩২ অধ্যায়ে সাজানো পূর্ণ সংকলন — অধ্যায়ভিত্তিক ব্রাউজ ও সার্চসহ।', 'The complete 132-chapter collection, browsable and searchable.')}</span>
                </span>
              </span>
              <span class="text-[var(--np-primary)] shrink-0">${icons.chevronRight}</span>
            </a>`
          : ''
      }

      ${
        activeCat && DUA_CATEGORY_FAZILAT[activeCat.slug]
          ? (() => {
              const fz = DUA_CATEGORY_FAZILAT[activeCat.slug];
              return `<section class="rounded-2xl border border-[var(--np-gold)]/40 bg-[var(--np-primary-soft)]/40 p-4 sm:p-5 space-y-1.5">
                <h2 class="text-sm font-bold text-[var(--np-primary)] inline-flex items-center gap-1.5">${icons.star} ${t(lang, 'এই দোয়াগুলোর ফজিলত', 'Virtue of these supplications')}</h2>
                <p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? fz.bn : fz.en)}</p>
                <p class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'সূত্র', 'Source')}: ${escapeHtml(lang === 'bn' ? fz.sourceBn : fz.sourceEn)}</p>
              </section>`;
            })()
          : ''
      }

      ${
        !activeCat
          ? `<section class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              ${counts
                .filter((c) => c.count > 0)
                .map(
                  (c) => `<a href="/dua/${c.category.slug}" class="np-surface rounded-xl p-3 flex items-center justify-between gap-2 hover:border-[var(--np-primary)] transition-colors">
                    <span class="text-xs font-semibold text-[var(--np-text)] leading-snug">${escapeHtml(lang === 'bn' ? c.category.titleBn : c.category.titleEn)}</span>
                    <span class="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${c.count}</span>
                  </a>`
                )
                .join('')}
            </section>`
          : `<div class="flex flex-wrap gap-2">
              <a href="/dua" class="px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]">${t(lang, 'সবগুলো', 'All')}</a>
              ${DUA_CATEGORIES.filter((c) => counts.find((x) => x.category.slug === c.slug)?.count)
                .map(
                  (c) => `<a href="/dua/${c.slug}" class="px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${activeCat?.slug === c.slug ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">${escapeHtml(lang === 'bn' ? c.titleBn : c.titleEn)}</a>`
                )
                .join('')}
            </div>`
      }

      ${
        !activeCat && !duaQuery.trim()
          ? `<section class="np-surface rounded-2xl p-6 border border-[var(--np-gold)]/40 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'শ্রেষ্ঠ ইস্তিগফার', 'Featured Supplication')}</p>
                  <h2 class="text-xl font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? SAYYIDUL_ISTIGHFAR.titleBn : SAYYIDUL_ISTIGHFAR.titleEn)}</h2>
                </div>
                <span class="text-xs px-2.5 py-1 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)] font-semibold">${escapeHtml(SAYYIDUL_ISTIGHFAR.reference)}</span>
              </div>
              <p class="font-arabic text-2xl sm:text-3xl text-right leading-[2.2] text-[var(--np-text)] bg-[var(--np-surface-soft)] border border-[var(--np-border)] rounded-xl p-4" dir="rtl" lang="ar">${escapeHtml(SAYYIDUL_ISTIGHFAR.arabic)}</p>
              <p class="text-sm text-[var(--np-text-muted)]"><strong>${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(SAYYIDUL_ISTIGHFAR.pronunciationBn)}</p>
              <p class="text-sm sm:text-base text-[var(--np-text)] leading-relaxed"><strong>${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(lang === 'bn' ? SAYYIDUL_ISTIGHFAR.meaningBn : SAYYIDUL_ISTIGHFAR.meaningEn)}</p>
              <p class="text-xs text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-2">${escapeHtml(SAYYIDUL_ISTIGHFAR.noteBn)}</p>
            </section>

            <section class="space-y-3">
              <h2 class="text-lg font-bold text-[var(--np-text)]">${t(lang, 'দরুদ শরিফ সংকলন', 'Durood Sharif Collection')}</h2>
              <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
                ${DUROOD_COLLECTION.map(
                  (dr) => `
                    <article class="np-surface rounded-2xl p-5 flex flex-col justify-between gap-3">
                      <div class="space-y-2.5">
                        <h3 class="text-base font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? dr.titleBn : dr.titleEn)}</h3>
                        <p class="font-arabic text-xl text-right leading-[2.1] text-[var(--np-primary)]" dir="rtl" lang="ar">${escapeHtml(dr.arabic)}</p>
                        <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(dr.pronunciationBn)}</p>
                        <p class="text-xs sm:text-sm text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? dr.meaningBn : dr.meaningEn)}</p>
                      </div>
                      <p class="text-[11px] text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-2">${escapeHtml(dr.reference)}</p>
                    </article>`
                ).join('')}
              </div>
            </section>

            <section class="space-y-3">
              <h2 class="text-lg font-bold text-[var(--np-text)]">${t(lang, 'কুরআনের নির্বাচিত ও যাচাইকৃত আমলসমূহ', 'Verified Quranic Recitation Amal')}</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                ${VERIFIED_QURAN_AMAL.map(
                  (am) => `
                    <a href="/quran/${am.surahNumber}" class="np-surface rounded-xl p-4 hover:border-[var(--np-primary)] transition-colors block space-y-1.5">
                      <h3 class="font-bold text-sm text-[var(--np-text)]">${escapeHtml(am.titleBn)}</h3>
                      <p class="text-xs font-medium text-[var(--np-gold)]">${escapeHtml(am.whenBn)}</p>
                      <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(am.benefitBn)}</p>
                      <p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(am.reference)}</p>
                    </a>`
                ).join('')}
              </div>
            </section>`
          : ''
      }

      <div class="flex items-center justify-between text-xs text-[var(--np-text-muted)]">
        <span id="dua-result-count">${t(lang, `${results.length}টি দোয়া পাওয়া গেছে`, `${results.length} duas found`)}</span>
        ${duaQuery.trim() ? `<button type="button" id="dua-clear" class="text-[var(--np-primary)] font-semibold">${t(lang, 'সার্চ মুছুন', 'Clear search')}</button>` : ''}
      </div>

      <div id="dua-list" class="grid grid-cols-1 gap-4">
        ${
          results.length === 0
            ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এই অনুসন্ধানে কোনো দোয়া পাওয়া যায়নি। অন্য শব্দ বা বিভাগ চেষ্টা করুন।', 'No dua matched this search. Try another word or category.')}</div>`
            : results.map((d) => duaCard(d, lang)).join('')
        }
      </div>

      ${!activeCat && !duaQuery.trim() ? `<div id="dua-hisn-slot"></div>` : ''}
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const input = el.querySelector('#dua-search') as HTMLInputElement | null;
      let timer: number | null = null;

      const rerenderList = () => {
        const list = el.querySelector('#dua-list');
        const count = el.querySelector('#dua-result-count');
        if (!list) return;
        const items = searchDuas(duaQuery, activeCat?.slug);
        list.innerHTML =
          items.length === 0
            ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এই অনুসন্ধানে কোনো দোয়া পাওয়া যায়নি। অন্য শব্দ বা বিভাগ চেষ্টা করুন।', 'No dua matched this search. Try another word or category.')}</div>`
            : items.map((d) => duaCard(d, lang)).join('');
        if (count) count.textContent = t(lang, `${items.length}টি দোয়া পাওয়া গেছে`, `${items.length} duas found`);
      };

      const onInput = () => {
        duaQuery = input?.value ?? '';
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(rerenderList, 180);
      };

      const onClick = (e: Event) => {
        const target = e.target as HTMLElement | null;
        const sug = target?.closest('[data-dua-sug]') as HTMLElement | null;
        if (sug) {
          duaQuery = sug.dataset.duaSug ?? '';
          if (input) input.value = duaQuery;
          rerenderList();
          return;
        }
        if (target?.closest('#dua-clear')) {
          duaQuery = '';
          if (input) input.value = '';
          rerenderList();
          return;
        }
        const speakBtn = target?.closest('[data-speak-dua]') as HTMLElement | null;
        if (speakBtn) {
          if (getTtsState().speaking) {
            stopTts();
            return;
          }
          const dua = getDuaById(speakBtn.dataset.speakDua ?? '');
          if (!dua) return;
          speak(lang === 'bn' ? dua.titleBn : dua.titleEn, duaSpeakText(dua, lang), lang);
          return;
        }
        const bm = target?.closest('[data-bm-dua]') as HTMLElement | null;
        if (bm) {
          const dua = getDuaById(bm.dataset.bmDua ?? '');
          if (!dua) return;
          const added = toggleBookmark({
            type: 'dua',
            key: dua.id,
            titleBn: dua.titleBn,
            titleEn: dua.titleEn,
            subtitle: dua.meaningBn,
            route: `/dua/${dua.category}/${dua.id}`,
          });
          showToast(added ? t(lang, 'সংরক্ষণ করা হয়েছে।', 'Saved to bookmarks.') : t(lang, 'সংরক্ষণ থেকে সরানো হয়েছে.', 'Removed from bookmarks.'));
        }
      };

      input?.addEventListener('input', onInput);
      el.addEventListener('click', onClick);

      const hisnSlot = el.querySelector('#dua-hisn-slot') as HTMLElement | null;
      let cleanupHisn: (() => void) | null = null;
      if (hisnSlot) {
        const hisn = renderHisnBrowser(lang);
        hisnSlot.innerHTML = hisn.html;
        cleanupHisn = hisn.mount(hisnSlot);
      }

      return () => {
        if (timer) window.clearTimeout(timer);
        input?.removeEventListener('input', onInput);
        el.removeEventListener('click', onClick);
        cleanupHisn?.();
      };
    },
  };
}

function renderDuaDetailPage(duaId: string, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const dua = getDuaById(duaId);
  if (!dua) {
    return {
      html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 class="text-2xl font-bold">${t(lang, 'দোয়াটি পাওয়া যায়নি', 'Dua Not Found')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)]">${t(lang, 'লিংকটি ভুল হতে পারে বা দোয়াটি সরানো হয়েছে।', 'The link may be incorrect or the dua was moved.')}</p>
        <a href="/dua" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'দোয়া সংকলনে ফিরুন', 'Back to Dua Library')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  const category = DUA_CATEGORIES.find((c) => c.slug === dua.category);
  const siblings = getDuasByCategory(dua.category);
  const index = siblings.findIndex((d) => d.id === dua.id);
  const prev = index > 0 ? siblings[index - 1] : undefined;
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : undefined;
  const audio = resolveDuaAudio(dua);
  const related = relatedDuas(dua);
  recordVisit(`/dua/${dua.category}/${dua.id}`, dua.titleBn, dua.titleEn);

  const printBody = `
    <p class="arabic">${escapeHtml(dua.arabic)}</p>
    <p><strong>উচ্চারণ:</strong> ${escapeHtml(dua.transliterationBn)}</p>
    <p><strong>অর্থ:</strong> ${escapeHtml(dua.meaningBn)}</p>
    ${dua.whenBn ? `<p><strong>কখন পড়বেন:</strong> ${escapeHtml(dua.whenBn)}</p>` : ''}
    ${dua.repeatBn ? `<p><strong>কতবার:</strong> ${escapeHtml(dua.repeatBn)}</p>` : ''}
    ${dua.virtueBn ? `<p><strong>ফজিলত:</strong> ${escapeHtml(dua.virtueBn)}</p>` : ''}
    ${dua.explanationBn ? `<p><strong>ব্যাখ্যা:</strong> ${escapeHtml(dua.explanationBn)}</p>` : ''}
    <p class="ref">সূত্র: ${escapeHtml(dua.reference)}${dua.gradeBn ? ` (${escapeHtml(dua.gradeBn)})` : ''}</p>
  `;

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-5 md:pt-7 space-y-5 np-page-enter">
      <nav aria-label="${t(lang, 'ব্রেডক্রাম্ব', 'Breadcrumb')}" class="flex flex-wrap items-center gap-1.5 text-xs text-[var(--np-text-muted)]">
        <a href="/dua" class="hover:text-[var(--np-primary)]">${t(lang, 'দোয়া ও যিকির', 'Dua & Zikr')}</a>
        <span aria-hidden="true">/</span>
        <a href="/dua/${dua.category}" class="hover:text-[var(--np-primary)]">${escapeHtml(category ? (lang === 'bn' ? category.titleBn : category.titleEn) : dua.category)}</a>
        <span aria-hidden="true">/</span>
        <span class="truncate max-w-[200px] text-[var(--np-text)] font-medium">${escapeHtml(lang === 'bn' ? dua.titleBn : dua.titleEn)}</span>
      </nav>

      <div class="flex flex-wrap items-center gap-1.5">
        <div class="inline-flex items-center rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] overflow-hidden">
          <button type="button" data-dua-font="dec" class="h-9 w-8 text-sm font-bold text-[var(--np-text-secondary)]" aria-label="${t(lang, 'ফন্ট ছোট', 'Decrease font')}">A-</button>
          <span class="h-9 w-px bg-[var(--np-border)]"></span>
          <button type="button" data-dua-font="inc" class="h-9 w-8 text-base font-bold text-[var(--np-text-secondary)]" aria-label="${t(lang, 'ফন্ট বড়', 'Increase font')}">A+</button>
        </div>
        ${duaListenButton(dua, lang, true)}
        ${duaBookmarkButton(dua, lang)}
        <button type="button" data-dua-copy="arabic" class="h-9 px-3 rounded-lg border border-[var(--np-border)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'আরবি কপি', 'Copy Arabic')}</button>
        <button type="button" data-dua-copy="meaning" class="h-9 px-3 rounded-lg border border-[var(--np-border)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'অর্থ কপি', 'Copy meaning')}</button>
        <button type="button" data-dua-share class="h-9 px-3 rounded-lg border border-[var(--np-border)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'শেয়ার', 'Share')}</button>
        <button type="button" data-dua-print class="h-9 px-3 rounded-lg border border-[var(--np-border)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">PDF</button>
      </div>

      <div id="dua-body" style="font-size:${duaFontScale}rem">
        <header class="np-surface rounded-2xl p-6 space-y-2">
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">#${duaNumber(dua)}</span>
            ${dua.gradeBn ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${escapeHtml(dua.gradeBn)}</span>` : ''}
          </div>
          <h1 class="text-2xl font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? dua.titleBn : dua.titleEn)}</h1>
          <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(dua.reference)}</p>
        </header>

        <section class="np-surface rounded-2xl p-6 mt-4 space-y-4">
          <p class="font-arabic text-3xl sm:text-4xl text-right leading-[2.3] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(dua.arabic)}</p>
          <div class="border-t border-[var(--np-border)] pt-3 space-y-2">
            <p class="text-sm text-[var(--np-text-muted)]"><strong class="text-[var(--np-text-secondary)]">${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(dua.transliterationBn)}</p>
            <p class="text-base text-[var(--np-text)] leading-relaxed"><strong class="text-[var(--np-text-secondary)]">${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(lang === 'bn' ? dua.meaningBn : dua.meaningEn)}</p>
          </div>
          ${
            audio
              ? `<div class="rounded-xl bg-[var(--np-surface-soft)] p-3 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <p class="text-xs font-semibold text-[var(--np-text-secondary)]">${t(lang, 'তিলাওয়াত / অডিও', 'Recitation audio')}</p>
                    <a href="${audio}" download class="text-[11px] font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'ডাউনলোড', 'Download')}</a>
                  </div>
                  <audio controls preload="none" class="w-full" src="${audio}"></audio>
                  <p class="text-[10px] text-[var(--np-text-muted)]">${t(lang, 'কুরআনের আয়াতের তিলাওয়াত (মিশারী আল-আফাসি) — everyayah.com', 'Quran recitation (Mishary Alafasy) via everyayah.com')}</p>
                </div>`
              : ''
          }
        </section>

        ${
          dua.words && dua.words.length > 0
            ? `<section class="np-surface rounded-2xl p-6 mt-4 space-y-3">
                <h2 class="text-base font-bold">${t(lang, 'শব্দে শব্দে অর্থ', 'Word-by-word meaning')}</h2>
                <div class="flex flex-wrap gap-2">
                  ${dua.words.map((w) => `<div class="rounded-lg border border-[var(--np-border)] px-3 py-2 text-center"><p class="font-arabic text-lg" dir="rtl" lang="ar">${escapeHtml(w.arabic)}</p><p class="text-[11px] text-[var(--np-text-secondary)]">${escapeHtml(w.bn)}</p></div>`).join('')}
                </div>
              </section>`
            : ''
        }

        <section class="np-surface rounded-2xl p-6 mt-4 space-y-3">
          <h2 class="text-base font-bold">${t(lang, 'ব্যবহার ও ফজিলত', 'Usage & virtue')}</h2>
          <dl class="space-y-2 text-sm">
            ${dua.whenBn ? `<div class="flex gap-2"><dt class="font-semibold text-[var(--np-text-secondary)] shrink-0">${t(lang, 'কখন পড়বেন', 'When')}:</dt><dd class="text-[var(--np-text)]">${escapeHtml(dua.whenBn)}</dd></div>` : ''}
            ${dua.repeatBn ? `<div class="flex gap-2"><dt class="font-semibold text-[var(--np-text-secondary)] shrink-0">${t(lang, 'কতবার', 'Repetition')}:</dt><dd class="text-[var(--np-text)]">${escapeHtml(dua.repeatBn)}</dd></div>` : ''}
            ${dua.virtueBn ? `<div class="flex gap-2"><dt class="font-semibold text-[var(--np-text-secondary)] shrink-0">${t(lang, 'ফজিলত', 'Virtue')}:</dt><dd class="text-[var(--np-text)]">${escapeHtml(dua.virtueBn)}</dd></div>` : ''}
            <div class="flex gap-2"><dt class="font-semibold text-[var(--np-text-secondary)] shrink-0">${t(lang, 'সূত্র', 'Source')}:</dt><dd class="text-[var(--np-text)]">${escapeHtml(dua.reference)}</dd></div>
            ${dua.gradeBn ? `<div class="flex gap-2"><dt class="font-semibold text-[var(--np-text-secondary)] shrink-0">${t(lang, 'মান', 'Grade')}:</dt><dd class="text-[var(--np-text)]">${escapeHtml(dua.gradeBn)}</dd></div>` : ''}
          </dl>
          ${dua.explanationBn ? `<p class="text-sm text-[var(--np-text-secondary)] leading-relaxed border-t border-[var(--np-border)] pt-3">${escapeHtml(dua.explanationBn)}</p>` : ''}
          <p class="text-[11px] text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-2">
            ${t(lang, 'বাংলা উচ্চারণ কেবল সহায়ক; আরবি শুদ্ধ উচ্চারণ যোগ্য শিক্ষকের কাছ থেকে শেখা উত্তম।', 'Bengali transliteration is an aid only; learn correct Arabic recitation from a qualified teacher.')}
          </p>
        </section>
      </div>

      <section class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${prev ? `<a href="/dua/${prev.category}/${prev.id}" class="np-surface rounded-xl p-4 hover:border-[var(--np-primary)] transition-colors"><span class="text-[11px] text-[var(--np-text-muted)] block">${t(lang, '← পূর্ববর্তী', '← Previous')}</span><span class="text-sm font-bold">${escapeHtml(lang === 'bn' ? prev.titleBn : prev.titleEn)}</span></a>` : '<div></div>'}
        ${next ? `<a href="/dua/${next.category}/${next.id}" class="np-surface rounded-xl p-4 text-right hover:border-[var(--np-primary)] transition-colors"><span class="text-[11px] text-[var(--np-text-muted)] block">${t(lang, 'পরবর্তী →', 'Next →')}</span><span class="text-sm font-bold">${escapeHtml(lang === 'bn' ? next.titleBn : next.titleEn)}</span></a>` : '<div></div>'}
      </section>

      ${
        related.length > 0
          ? `<section class="space-y-2">
              <h2 class="text-base font-bold">${t(lang, 'সম্পর্কিত দোয়া', 'Related duas')}</h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${related.map((r) => `<a href="/dua/${r.category}/${r.id}" class="np-surface rounded-xl p-4 hover:border-[var(--np-primary)] transition-colors"><span class="text-sm font-semibold block">${escapeHtml(lang === 'bn' ? r.titleBn : r.titleEn)}</span><span class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(r.reference)}</span></a>`).join('')}
              </div>
            </section>`
          : ''
      }
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const body = el.querySelector('#dua-body') as HTMLElement | null;
      const onClick = async (e: Event) => {
        const target = e.target as HTMLElement | null;
        const fontBtn = target?.closest('[data-dua-font]') as HTMLElement | null;
        if (fontBtn && body) {
          duaFontScale = Math.max(0.85, Math.min(1.6, duaFontScale + (fontBtn.dataset.duaFont === 'inc' ? 0.1 : -0.1)));
          body.style.fontSize = `${duaFontScale}rem`;
          return;
        }
        const copyBtn = target?.closest('[data-dua-copy]') as HTMLElement | null;
        if (copyBtn) {
          const text = copyBtn.dataset.duaCopy === 'arabic' ? dua.arabic : dua.meaningBn;
          try {
            await navigator.clipboard.writeText(text);
            showToast(t(lang, 'কপি হয়েছে।', 'Copied.'));
          } catch {
            showToast(t(lang, 'কপি করা যায়নি।', 'Copy failed.'));
          }
          return;
        }
        if (target?.closest('[data-dua-share]')) {
          const url = window.location.href;
          if (navigator.share) {
            try {
              await navigator.share({ title: dua.titleBn, text: dua.meaningBn, url });
              return;
            } catch {
              /* user cancelled; fall back to clipboard */
            }
          }
          try {
            await navigator.clipboard.writeText(url);
            showToast(t(lang, 'লিংক কপি হয়েছে।', 'Link copied.'));
          } catch {
            showToast(t(lang, 'শেয়ার করা যায়নি।', 'Sharing failed.'));
          }
          return;
        }
        if (target?.closest('[data-dua-print]')) {
          printAsPdf(dua.titleBn, printBody, dua.reference);
          return;
        }
        if (target?.closest('[data-speak-dua]')) {
          if (getTtsState().speaking) {
            stopTts();
            return;
          }
          speak(lang === 'bn' ? dua.titleBn : dua.titleEn, duaSpeakText(dua, lang), lang);
          return;
        }
        const bm = target?.closest('[data-bm-dua]') as HTMLElement | null;
        if (bm) {
          const added = toggleBookmark({
            type: 'dua',
            key: dua.id,
            titleBn: dua.titleBn,
            titleEn: dua.titleEn,
            subtitle: dua.meaningBn,
            route: `/dua/${dua.category}/${dua.id}`,
          });
          showToast(added ? t(lang, 'সংরক্ষণ করা হয়েছে।', 'Saved to bookmarks.') : t(lang, 'সংরক্ষণ থেকে সরানো হয়েছে।', 'Removed from bookmarks.'));
        }
      };
      el.addEventListener('click', onClick);
      return () => el.removeEventListener('click', onClick);
    },
  };
}
