import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import { HISTORY_ERAS, SACRED_CITIES, SCIENCE_CONTRIBUTIONS } from '../data/islamicHistoryData';
import { icons } from '../components/icons';
import type { Language } from '../types';

let activeHistTab: 'eras' | 'science' | 'cities' = 'eras';

export function renderHistoryPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  recordVisit('/history', 'ইসলামের ইতিহাস ও মুসলিম সভ্যতা', 'Islamic History & Civilization');
  const saved = isBookmarked('history', 'islamic-history-hub');

  const tabs: Array<{ id: typeof activeHistTab; bn: string; en: string }> = [
    { id: 'eras', bn: 'ঐতিহাসিক যুগ ও সময়রেখা', en: 'Eras & Timeline' },
    { id: 'science', bn: 'জ্ঞান-বিজ্ঞান ও শিক্ষাব্যবস্থা', en: 'Science & Education' },
    { id: 'cities', bn: 'পবিত্র ও ঐতিহাসিক নগরী', en: 'Sacred & Historic Cities' },
  ];

  const bodyHtml =
    activeHistTab === 'science'
      ? `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${SCIENCE_CONTRIBUTIONS.map(
            (item) => `<article class="np-surface rounded-2xl p-5 space-y-2">
              <div class="text-xs font-semibold text-[var(--np-gold)]">${escapeHtml(lang === 'bn' ? item.fieldBn : item.fieldEn)}</div>
              <h3 class="text-base font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? item.scholarBn : item.scholarEn)}</h3>
              <div class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(item.eraBn)}</div>
              <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? item.summaryBn : item.summaryEn)}</p>
            </article>`
          ).join('')}
        </div>`
      : activeHistTab === 'cities'
        ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${SACRED_CITIES.map(
              (c) => `<article class="np-surface rounded-2xl p-6 space-y-3">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-lg font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? c.nameBn : c.nameEn)}</h3>
                  <span class="font-arabic text-lg text-[var(--np-primary)]" dir="rtl" lang="ar">${escapeHtml(c.arabicName)}</span>
                </div>
                <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? c.significanceBn : c.significanceEn)}</p>
                <ul class="space-y-1 text-xs text-[var(--np-text-secondary)] list-disc pl-5">
                  ${c.highlightsBn.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                </ul>
                <div class="text-[11px] text-[var(--np-text-muted)] pt-2 border-t border-[var(--np-border)]">${escapeHtml(c.sourceRef)}</div>
              </article>`
            ).join('')}
          </div>`
        : `<div class="space-y-5">
            ${HISTORY_ERAS.map(
              (era) => `<article class="np-surface rounded-2xl p-6 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-[var(--np-gold)]">${t(lang, 'যুগ', 'Era')} ${localizeNumber(era.order, lang)} · ${escapeHtml(lang === 'bn' ? era.periodBn : era.periodEn)}</span>
                  ${era.routeLink ? `<a href="${era.routeLink}" class="text-xs font-semibold text-[var(--np-primary)] hover:underline">${t(lang, era.routeLabelBn ?? 'বিস্তারিত', era.routeLabelEn ?? 'Explore')} →</a>` : ''}
                </div>
                <h2 class="text-xl font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? era.titleBn : era.titleEn)}</h2>
                <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? era.summaryBn : era.summaryEn)}</p>
                <ul class="space-y-1.5 text-sm text-[var(--np-text-secondary)] list-disc pl-5">
                  ${(lang === 'bn' ? era.keyEventsBn : era.keyEventsEn).map((ev) => `<li>${escapeHtml(ev)}</li>`).join('')}
                </ul>
                ${
                  (lang === 'bn' ? era.sectionsBn : era.sectionsEn)?.length
                    ? `<details class="group rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)]/60">
                        <summary class="cursor-pointer list-none px-4 py-2.5 text-xs font-bold text-[var(--np-primary)] flex items-center justify-between">
                          <span>${t(lang, 'বিস্তারিত ইতিহাস পড়ুন', 'Read the full narrative')}</span>
                          <span class="text-[var(--np-text-muted)] group-open:rotate-180 transition-transform" aria-hidden="true">▾</span>
                        </summary>
                        <div class="px-4 pb-4 space-y-3 text-sm leading-relaxed text-[var(--np-text-secondary)]">
                          ${(lang === 'bn' ? era.sectionsBn! : era.sectionsEn!).map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
                        </div>
                      </details>`
                    : ''
                }
                ${
                  era.disputeNoteBn
                    ? `<div class="rounded-lg border border-[#D97706]/35 bg-[#FEF3C7]/45 dark:bg-[#78350F]/25 px-3.5 py-2 text-xs text-[var(--np-text)]">
                        <strong class="text-[#B45309] dark:text-[#FBBF24]">${t(lang, 'ঐতিহাসিক সতর্কতা ও আদব:', 'Historical Note:')}</strong> ${escapeHtml(era.disputeNoteBn)}
                      </div>`
                    : ''
                }
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${era.citations.map((c) => `<span class="text-[11px] px-2 py-0.5 rounded bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-[var(--np-text-muted)]">${escapeHtml(c)}</span>`).join('')}
                </div>
              </article>`
            ).join('')}
          </div>`;

  const html = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div class="max-w-3xl">
          <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'উৎসভিত্তিক ঐতিহাসিক বিশ্বকোষ', 'Source-Cited Historical Encyclopedia')}</p>
          <h1 class="text-2xl sm:text-4xl font-bold mt-1 text-[var(--np-text)]">${t(lang, 'ইসলামের ইতিহাস ও মুসলিম সভ্যতা', 'Islamic History & Muslim Civilization')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 leading-relaxed">
            ${t(lang, 'নবীযুগ থেকে খুলাফায়ে রাশেদিন, উমাইয়া-আব্বাসীয় স্বর্ণযুগ, মুসলিম বিজ্ঞানী, শিক্ষাপ্রতিষ্ঠান ও পবিত্র নগরীসমূহের প্রামাণ্য বিবরণ।', 'From the prophetic eras and Rashidun Caliphate to the Abbasid golden age of science, education, and sacred cities.')}
          </p>
        </div>
        <button type="button" id="hist-bm-btn" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--np-border)] text-xs font-semibold self-start md:self-auto ${saved ? 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]' : 'text-[var(--np-text-secondary)]'}">
          ${icons.bookmark(saved)}
          <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'বুকমার্ক', 'Bookmark')}</span>
        </button>
      </header>

      <div class="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)]" role="tablist">
        ${tabs
          .map((tab) => {
            const active = activeHistTab === tab.id;
            return `<button type="button" role="tab" aria-selected="${active}" data-hist-tab="${tab.id}" class="px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${active ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">${t(lang, tab.bn, tab.en)}</button>`;
          })
          .join('')}
      </div>

      ${bodyHtml}
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      el.querySelector('#hist-bm-btn')?.addEventListener('click', () => {
        toggleBookmark({
          type: 'history',
          key: 'islamic-history-hub',
          titleBn: 'ইসলামের ইতিহাস ও মুসলিম সভ্যতা',
          titleEn: 'Islamic History & Muslim Civilization',
          route: '/history',
        });
      });
      el.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement | null)?.closest('[data-hist-tab]') as HTMLElement | null;
        if (btn?.dataset.histTab) {
          activeHistTab = btn.dataset.histTab as typeof activeHistTab;
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
      });
      return () => {};
    },
  };
}
