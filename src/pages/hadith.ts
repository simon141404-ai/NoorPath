import { icons } from '../components/icons';
import { escapeHtml, t } from '../core/i18n';
import { getState, isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import { DAILY_SUNNAHS, HADITH_META_EXT, HADITH_TOPICS } from '../data/duaExtendedData';
import { HADITH_COLLECTIONS, HADITH_ITEMS } from '../data/duaHadithData';
import { HADITH_TOPIC_GUIDE } from '../data/hadithTopicsGuide';
import { FULL_COLLECTIONS } from '../core/hadithApi';
import { renderFullHadithBrowser } from './hadithFull';
import type { Language } from '../types';

let hadithQuery = '';
let hadithTopic = 'all';
let hadithTab: 'hadith' | 'sunnah' = 'hadith';

export function renderHadithPage(collectionSlug: string | undefined, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const activeCol = collectionSlug ? HADITH_COLLECTIONS.find((c) => c.slug === collectionSlug) : undefined;
  const fullCol = collectionSlug ? FULL_COLLECTIONS.find((c) => c.slug === collectionSlug) : undefined;
  const colTitleBn = activeCol?.titleBn ?? fullCol?.titleBn ?? '';
  const colTitleEn = activeCol?.titleEn ?? fullCol?.titleEn ?? '';
  const colDescBn = activeCol?.descriptionBn ?? fullCol?.descriptionBn ?? '';
  const colDescEn = activeCol?.descriptionEn ?? fullCol?.descriptionEn ?? '';
  if (collectionSlug) {
    recordVisit(`/hadith/${collectionSlug}`, colTitleBn, colTitleEn);
  }

  const list = HADITH_ITEMS.filter((h) => {
    if (collectionSlug && h.collection !== collectionSlug) return false;
    const ext = HADITH_META_EXT[h.id];
    if (hadithTopic !== 'all' && ext?.topic !== hadithTopic) return false;
    if (!hadithQuery.trim()) return true;
    const q = hadithQuery.trim().toLowerCase();
    return (
      h.arabic.includes(q) ||
      h.translationBn.includes(q) ||
      h.translationEn.toLowerCase().includes(q) ||
      h.bookBn.includes(q) ||
      h.bookEn.toLowerCase().includes(q) ||
      (ext?.explanationBn ?? '').includes(q)
    );
  });

  const html = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          ${collectionSlug ? `<a href="/hadith" class="inline-flex items-center gap-1 text-sm text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] mb-3">${icons.chevronLeft} ${t(lang, 'সব হাদিস গ্রন্থ', 'All collections')}</a>` : ''}
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'যাচাইকৃত সূত্র, ব্যাখ্যা ও দৈনন্দিন সুন্নাহ', 'Verified Sources, Explanations & Daily Sunnahs')}</p>
          <h1 class="text-3xl font-bold mt-1">${collectionSlug ? (lang === 'bn' ? colTitleBn : colTitleEn) : t(lang, 'হাদিস শিক্ষা ও সুন্নাহ', 'Hadith Library & Sunnah')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">
            ${collectionSlug ? (lang === 'bn' ? colDescBn : colDescEn) : t(lang, 'বিষয়ভিত্তিক নির্বাচিত হাদিস, সহজ বাংলা ব্যাখ্যা, গ্রন্থ ও সূত্র এবং দৈনন্দিন জীবনের প্রসিদ্ধ সুন্নাহসমূহ।', 'Topic-filtered authentic Hadith with concise Bengali explanations, source references, and everyday Prophetic Sunnahs.')}
          </p>
        </div>
        <div class="inline-flex p-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] self-start shrink-0">
          <button type="button" data-hadith-tab="hadith" class="px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${hadithTab === 'hadith' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">${t(lang, 'হাদিস সংকলন', 'Hadith')}</button>
          <button type="button" data-hadith-tab="sunnah" class="px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors ${hadithTab === 'sunnah' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">${t(lang, 'দৈনন্দিন সুন্নাহ', 'Daily Sunnahs')}</button>
        </div>
      </header>

      ${
        hadithTab === 'sunnah'
          ? `<section class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${DAILY_SUNNAHS.map(
                (s) => `
                  <article class="np-surface rounded-2xl p-5 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-semibold px-2 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${escapeHtml(s.timeGroupBn)}</span>
                      <span class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(s.reference)}</span>
                    </div>
                    <h2 class="text-base font-bold text-[var(--np-text)]">${escapeHtml(s.titleBn)}</h2>
                    <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(s.detailBn)}</p>
                  </article>
                `
              ).join('')}
            </section>`
          : `
            ${
              !collectionSlug
                ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${FULL_COLLECTIONS.map(
                      (c) => `
                      <a href="/hadith/${c.slug}" class="np-surface rounded-xl p-5 hover:border-[var(--np-primary)] transition-colors block">
                        <div class="flex items-start justify-between gap-2">
                          <h2 class="text-lg font-bold">${lang === 'bn' ? c.titleBn : c.titleEn}</h2>
                          ${HADITH_COLLECTIONS.some((h) => h.slug === c.slug) ? `<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)] shrink-0">${t(lang, 'নির্বাচিত+পূর্ণ', 'Curated+Full')}</span>` : ''}
                        </div>
                        <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${lang === 'bn' ? c.authorBn : c.authorEn}</p>
                        <p class="text-sm text-[var(--np-text-secondary)] mt-3">${lang === 'bn' ? c.descriptionBn : c.descriptionEn}</p>
                        <p class="mt-3 text-[11px] text-[var(--np-text-muted)]">${t(lang, `${c.languages.length}টি ভাষায়`, `In ${c.languages.length} languages`)}</p>
                      </a>
                    `
                    ).join('')}
                  </div>`
                : ''
            }

            ${fullCol ? renderFullHadithBrowser(fullCol.slug, lang).html : ''}

            ${
              fullCol
                ? `<div class="pt-2">
                    <h2 class="text-lg font-bold">${t(lang, 'নির্বাচিত হাদিস ও সহজ ব্যাখ্যা', 'Curated narrations with explanations')}</h2>
                    <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'বিষয়ভিত্তিক বাছাই করা হাদিস, বাংলা ব্যাখ্যা ও মান উল্লেখসহ।', 'Topic-filtered selections with Bengali explanations and gradings.')}</p>
                  </div>`
                : ''
            }

            ${
              !collectionSlug
                ? `<section class="space-y-3">
                    <div>
                      <h2 class="text-lg font-bold">${t(lang, 'হাদিসের বিষয়ভিত্তিক পরিচিতি', 'Hadith by subject')}</h2>
                      <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, `${HADITH_TOPIC_GUIDE.length}টি প্রধান বিষয় — প্রতিটি বিষয়ে কী আলোচিত হয়, কী শিখবেন এবং কোন গ্রন্থে পড়বেন।`, `${HADITH_TOPIC_GUIDE.length} major subjects — what each covers, what you will learn and where to read it.`)}</p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      ${HADITH_TOPIC_GUIDE.map(
                        (tp) => `<details class="np-surface rounded-xl px-4 py-3 group">
                          <summary class="cursor-pointer list-none flex items-center justify-between gap-2">
                            <span class="text-sm font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? tp.titleBn : tp.titleEn)}</span>
                            <span class="text-[var(--np-text-muted)] group-open:rotate-90 transition-transform">${icons.chevronRight}</span>
                          </summary>
                          <div class="mt-2.5 space-y-2">
                            <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? tp.introBn : tp.introEn)}</p>
                            <ul class="text-xs text-[var(--np-text-secondary)] space-y-1 list-disc pl-5">
                              ${(lang === 'bn' ? tp.pointsBn : tp.pointsEn).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
                            </ul>
                            <p class="text-[11px] text-[var(--np-primary)] font-medium">${t(lang, 'কোথায় পড়বেন', 'Where to read')}: ${escapeHtml(lang === 'bn' ? tp.whereBn : tp.whereEn)}</p>
                          </div>
                        </details>`
                      ).join('')}
                    </div>
                  </section>`
                : ''
            }

            <div class="flex flex-col md:flex-row md:items-center gap-3 justify-between">
              <div class="flex flex-wrap gap-2">
                ${HADITH_TOPICS.map(
                  (tp) => `<button type="button" data-hadith-topic="${tp.id}" class="px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${hadithTopic === tp.id ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">${lang === 'bn' ? tp.labelBn : tp.labelEn}</button>`
                ).join('')}
              </div>
              <div class="relative md:w-72">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
                <input
                  id="hadith-search-input"
                  type="search"
                  value="${escapeHtml(hadithQuery)}"
                  placeholder="${t(lang, 'হাদিস বা ব্যাখ্যা খুঁজুন...', 'Search curated Hadith...')}"
                  aria-label="${t(lang, 'হাদিস অনুসন্ধান', 'Search Hadith')}"
                  class="w-full h-10 pl-10 pr-4 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm"
                />
              </div>
            </div>

            <div class="space-y-4">
              ${
                list.length === 0
                  ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো হাদিস পাওয়া যায়নি।', 'No matching narrations found.')}</div>`
                  : list
                      .map((h) => {
                        const saved = isBookmarked('hadith', h.id);
                        const ext = HADITH_META_EXT[h.id];
                        return `
                          <article class="np-surface rounded-2xl p-6 space-y-4">
                            <div class="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--np-text-muted)]">
                              <div>
                                <span class="font-semibold text-[var(--np-primary)]">${lang === 'bn' ? h.bookBn : h.bookEn}</span>
                                <span aria-hidden="true"> · </span>
                                <span>${h.verifiedReference}</span>
                              </div>
                              <button type="button" data-bm-hadith="${h.id}" class="min-h-[34px] px-3 rounded-lg border inline-flex items-center gap-1.5 font-medium transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                                ${icons.bookmark(saved)} <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span>
                              </button>
                            </div>
                            <p class="font-arabic text-2xl sm:text-3xl text-right text-[var(--np-text)]" dir="rtl" lang="ar">${h.arabic}</p>
                            <p class="text-base text-[var(--np-text)] leading-relaxed">${lang === 'bn' ? h.translationBn : h.translationEn}</p>
                            ${
                              ext?.explanationBn
                                ? `<div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-3.5 text-sm text-[var(--np-text-secondary)] leading-relaxed">
                                    <strong class="text-[var(--np-primary)]">${t(lang, 'সহজ ব্যাখ্যা', 'Brief Explanation')}:</strong> ${escapeHtml(ext.explanationBn)}
                                  </div>`
                                : ''
                            }
                            <div class="pt-3 border-t border-[var(--np-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-[var(--np-text-muted)]">
                              <span><strong>${t(lang, 'মান', 'Grading')}:</strong> ${lang === 'bn' ? h.gradingBn : h.gradingEn}</span>
                              <span>${h.editionNote}</span>
                            </div>
                          </article>
                        `;
                      })
                      .join('')
              }
            </div>
          `
      }
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const fullPage = fullCol ? renderFullHadithBrowser(fullCol.slug, getState().prefs.language) : null;
      const cleanupFull = fullPage ? fullPage.mount(el) : undefined;
      const rerender = (focusSearch = false) => {
        const next = renderHadithPage(collectionSlug, getState().prefs.language);
        el.innerHTML = next.html;
        next.mount(el);
        if (focusSearch) {
          const ref = el.querySelector('#hadith-search-input') as HTMLInputElement | null;
          if (ref) {
            ref.focus();
            ref.setSelectionRange(ref.value.length, ref.value.length);
          }
        }
      };

      const inp = el.querySelector('#hadith-search-input') as HTMLInputElement | null;
      const onInput = () => {
        hadithQuery = inp?.value ?? '';
        rerender(true);
      };
      inp?.addEventListener('input', onInput);

      const onClick = (e: Event) => {
        const target = e.target as HTMLElement | null;
        const tabBtn = target?.closest('[data-hadith-tab]') as HTMLElement | null;
        if (tabBtn) {
          hadithTab = (tabBtn.dataset.hadithTab as 'hadith' | 'sunnah') || 'hadith';
          rerender();
          return;
        }
        const topicBtn = target?.closest('[data-hadith-topic]') as HTMLElement | null;
        if (topicBtn) {
          hadithTopic = topicBtn.dataset.hadithTopic ?? 'all';
          rerender();
          return;
        }
        const btn = target?.closest('[data-bm-hadith]') as HTMLElement | null;
        if (!btn) return;
        const item = HADITH_ITEMS.find((h) => h.id === btn.dataset.bmHadith);
        if (item) {
          toggleBookmark({
            type: 'hadith',
            key: item.id,
            titleBn: item.bookBn,
            titleEn: item.bookEn,
            subtitle: item.translationBn,
            route: `/hadith/${item.collection}`,
          });
          rerender();
        }
      };
      el.addEventListener('click', onClick);
      return () => {
        inp?.removeEventListener('input', onInput);
        el.removeEventListener('click', onClick);
        cleanupFull?.();
      };
    },
  };
}
