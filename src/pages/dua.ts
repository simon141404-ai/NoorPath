import { icons } from '../components/icons';
import { escapeHtml, t } from '../core/i18n';
import { isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import { DUROOD_COLLECTION, SAYYIDUL_ISTIGHFAR, VERIFIED_QURAN_AMAL } from '../data/duaExtendedData';
import { DUA_CATEGORIES, DUAS } from '../data/duaHadithData';
import type { Language } from '../types';

export function renderDuaPage(categorySlug: string | undefined, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const activeCat = categorySlug ? DUA_CATEGORIES.find((c) => c.slug === categorySlug) : undefined;
  if (activeCat) {
    recordVisit(`/dua/${activeCat.slug}`, activeCat.titleBn, activeCat.titleEn);
  }
  const list = activeCat ? DUAS.filter((d) => d.category === activeCat.slug) : DUAS;

  const html = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header>
        ${activeCat ? `<a href="/dua" class="inline-flex items-center gap-1 text-sm text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] mb-3">${icons.chevronLeft} ${t(lang, 'সব দোয়ার বিভাগ', 'All Dua categories')}</a>` : ''}
        <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'আরবি, বাংলা উচ্চারণ ও অর্থসহ', 'Arabic, Pronunciation & Meaning')}</p>
        <h1 class="text-3xl font-bold mt-1">${activeCat ? (lang === 'bn' ? activeCat.titleBn : activeCat.titleEn) : t(lang, 'দৈনন্দিন দোয়া সংকলন', 'Daily Duas')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">
          ${activeCat ? (lang === 'bn' ? activeCat.descriptionBn : activeCat.descriptionEn) : t(lang, 'সকাল-সন্ধ্যা, ঘুম, খাবার, সফর, নামাজ ও ক্ষমা প্রার্থনার নির্বাচিত দোয়াসমূহ।', 'Categorized supplications for morning, evening, sleep, meals, travel, prayer, and forgiveness.')}
        </p>
      </header>

      <div class="flex flex-wrap gap-2">
        <a href="/dua" class="px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${!activeCat ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">${t(lang, 'সবগুলো', 'All')}</a>
        ${DUA_CATEGORIES.map(
          (c) => `<a href="/dua/${c.slug}" class="px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${activeCat?.slug === c.slug ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">${lang === 'bn' ? c.titleBn : c.titleEn}</a>`
        ).join('')}
      </div>

      ${
        !activeCat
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
                    </article>
                  `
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
                    </a>
                  `
                ).join('')}
              </div>
            </section>`
          : ''
      }

      <div class="grid grid-cols-1 gap-4">
        ${
          list.length === 0
            ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এই বিভাগে এখনো দোয়া যুক্ত হয়নি।', 'No Duas in this category yet.')}</div>`
            : list
                .map((d) => {
                  const saved = isBookmarked('dua', d.id);
                  return `
                    <article class="np-surface rounded-2xl p-6 space-y-4">
                      <div class="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 class="text-lg font-bold text-[var(--np-text)]">${lang === 'bn' ? d.titleBn : d.titleEn}</h2>
                          <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${d.reference} · ${d.sourceStatus}</p>
                        </div>
                        <button type="button" data-bm-dua="${d.id}" class="min-h-[36px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                          ${icons.bookmark(saved)} <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span>
                        </button>
                      </div>
                      <p class="font-arabic text-2xl sm:text-3xl text-right text-[var(--np-text)]" dir="rtl" lang="ar">${d.arabic}</p>
                      <div class="space-y-1.5 pt-3 border-t border-[var(--np-border)]">
                        ${lang === 'bn' ? `<p class="text-sm text-[var(--np-text-muted)]">${d.transliterationBn}</p>` : ''}
                        <p class="text-base text-[var(--np-text)]">${lang === 'bn' ? d.meaningBn : d.meaningEn}</p>
                      </div>
                    </article>
                  `;
                })
                .join('')
        }
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const onClick = (e: Event) => {
        const btn = (e.target as HTMLElement | null)?.closest('[data-bm-dua]') as HTMLElement | null;
        if (!btn) return;
        const dua = DUAS.find((d) => d.id === btn.dataset.bmDua);
        if (dua) {
          toggleBookmark({
            type: 'dua',
            key: dua.id,
            titleBn: dua.titleBn,
            titleEn: dua.titleEn,
            subtitle: dua.meaningBn,
            route: `/dua/${dua.category}`,
          });
        }
      };
      el.addEventListener('click', onClick);
      return () => el.removeEventListener('click', onClick);
    },
  };
}
