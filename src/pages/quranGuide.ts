import { icons } from '../components/icons';
import { escapeHtml, t } from '../core/i18n';
import { isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import { quranAyahHref } from '../core/quranExtras';
import { FAMOUS_AYAHS, QURAN_RECITATION_ADAB, QURAN_VIRTUE_POINTS } from '../data/quranGuideData';
import type { Language } from '../types';

const QURAN_TOPICS: Array<{ bn: string; en: string; refs: Array<{ surah: number; ayah: number }> }> = [
  { bn: 'ধৈর্য ও কষ্ট', en: 'Patience & Hardship', refs: [{ surah: 2, ayah: 155 }, { surah: 94, ayah: 5 }, { surah: 3, ayah: 200 }] },
  { bn: 'তাওবা ও ক্ষমা', en: 'Repentance & Forgiveness', refs: [{ surah: 39, ayah: 53 }, { surah: 2, ayah: 222 }] },
  { bn: 'দোয়া ও নৈকট্য', en: 'Dua & Closeness', refs: [{ surah: 2, ayah: 186 }, { surah: 40, ayah: 60 }] },
  { bn: 'পিতা-মাতার হক', en: 'Rights of Parents', refs: [{ surah: 17, ayah: 23 }, { surah: 31, ayah: 14 }] },
  { bn: 'জ্ঞান ও চিন্তা', en: 'Knowledge & Reflection', refs: [{ surah: 20, ayah: 114 }, { surah: 39, ayah: 9 }] },
  { bn: 'রিজিক ও তাওয়াক্কুল', en: 'Provision & Trust', refs: [{ surah: 65, ayah: 3 }, { surah: 11, ayah: 6 }] },
  { bn: 'ইনসাফ ও সত্য', en: 'Justice & Truth', refs: [{ surah: 4, ayah: 58 }, { surah: 5, ayah: 8 }] },
  { bn: 'জুমার দিন', en: 'Friday', refs: [{ surah: 62, ayah: 9 }] },
];

export function renderQuranGuidePage(lang: Language): {
  html: string;
  mount: (container: HTMLElement) => (() => void) | void;
} {
  recordVisit('/quran/guide', 'কুরআন গাইড ও তাফসির', 'Quran Guide & Tafsir');

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-8 np-page-enter">
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'পবিত্র আল-কুরআন গাইড', 'Quran Study Guide')}</p>
          <h1 class="text-3xl font-bold mt-1 text-[var(--np-text)]">${t(lang, 'নির্বাচিত আয়াত, তাফসির ও তিলাওয়াতের আদব', 'Selected Verses, Tafsir & Recitation Adab')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">
            ${t(
              lang,
              'কুরআনের ফজিলত, তিলাওয়াতের শিষ্টাচার এবং প্রসিদ্ধ আয়াতসমূহের আরবি, বাংলা উচ্চারণ, অর্থ ও সংক্ষিপ্ত তাফসির।',
              'Virtues of the Quran, etiquette of recitation, and famous verses with Arabic, Bengali pronunciation, translation, and tafsir.'
            )}
          </p>
        </div>
        <a href="/quran" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 self-start shrink-0">
          ${icons.book}
          <span>${t(lang, '১১৪ সূরা এক্সপ্লোরার', '114 Surah Explorer')}</span>
        </a>
      </header>

      <section>
        <h2 class="text-lg font-bold text-[var(--np-text)] mb-3">${t(lang, 'কুরআন তিলাওয়াতের গুরুত্ব ও ফজিলত', 'Virtues of Reciting the Quran')}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${QURAN_VIRTUE_POINTS.map(
            (v) => `<div class="np-surface rounded-2xl p-4 sm:p-5">
              <h3 class="font-bold text-[var(--np-primary)] text-sm mb-1">${escapeHtml(lang === 'bn' ? v.titleBn : v.titleEn)}</h3>
              <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed mb-1.5">${escapeHtml(v.detailBn)}</p>
              <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(v.reference)}</p>
            </div>`
          ).join('')}
        </div>
      </section>

      <section>
        <h2 class="text-lg font-bold text-[var(--np-text)] mb-3">${t(lang, 'কুরআন তিলাওয়াতের আদব (শিষ্টাচার)', 'Etiquette (Adab) of Recitation')}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${QURAN_RECITATION_ADAB.map(
            (a) => `<div class="rounded-2xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4">
              <h3 class="font-bold text-sm text-[var(--np-text)] mb-1">${escapeHtml(lang === 'bn' ? a.titleBn : a.titleEn)}</h3>
              <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed mb-1.5">${escapeHtml(a.detailBn)}</p>
              <span class="text-[11px] font-semibold text-[var(--np-gold)]">${escapeHtml(a.reference)}</span>
            </div>`
          ).join('')}
        </div>
      </section>

      <section>
        <h2 class="text-lg font-bold text-[var(--np-text)] mb-1">${t(lang, 'বিষয়ভিত্তিক আয়াত', 'Verses by Topic')}</h2>
        <p class="text-xs text-[var(--np-text-muted)] mb-3">${t(lang, 'যেকোনো বিষয়ে চাইলে সরাসরি সেই আয়াতে যান।', 'Jump straight to a verse for the theme you need.')}</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${QURAN_TOPICS.map(
            (topic) => `<div class="np-surface rounded-xl p-4 space-y-2">
              <h3 class="text-sm font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? topic.bn : topic.en)}</h3>
              <div class="flex flex-wrap gap-1.5">
                ${topic.refs
                  .map(
                    (ref) => `<a href="${quranAyahHref(ref.surah, ref.ayah)}" class="px-2 py-1 rounded-md border border-[var(--np-border)] text-[11px] font-semibold text-[var(--np-text-secondary)] tabular-nums hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]">${ref.surah}:${ref.ayah}</a>`
                  )
                  .join('')}
              </div>
            </div>`
          ).join('')}
        </div>
      </section>

      <section>
        <h2 class="text-lg font-bold text-[var(--np-text)] mb-3">${t(lang, 'নির্বাচিত প্রসিদ্ধ আয়াত ও তাফসির', 'Famous Verses & Concise Tafsir')}</h2>
        <div id="famous-ayahs-list" class="space-y-5"></div>
      </section>
    </div>
  `;

  function renderAyahs(container: HTMLElement) {
    const target = container.querySelector('#famous-ayahs-list');
    if (!target) return;
    target.innerHTML = FAMOUS_AYAHS.map((a) => {
      const key = `guide-${a.id}`;
      const saved = isBookmarked('ayah', key);
      return `
        <article class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold text-[var(--np-gold)]">${escapeHtml(lang === 'bn' ? a.ayahLabelBn : a.ayahLabelEn)}</p>
              <h3 class="text-lg font-bold text-[var(--np-text)] mt-0.5">${escapeHtml(lang === 'bn' ? a.titleBn : a.titleEn)}</h3>
            </div>
            <div class="flex items-center gap-2">
              <a href="/quran/${a.surahNumber}" class="np-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold">
                ${t(lang, 'সম্পূর্ণ সূরা পড়ুন', 'Open Surah')}
              </a>
              <button type="button" data-bm-guide="${a.id}" class="min-h-[34px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                ${icons.bookmark(saved)} <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span>
              </button>
            </div>
          </div>
          <p class="font-arabic text-right text-2xl sm:text-[26px] leading-[2.3] text-[var(--np-text)] bg-[var(--np-surface-soft)] border border-[var(--np-border)] rounded-xl px-4 py-4" dir="rtl" lang="ar">${escapeHtml(a.arabic)}</p>
          <p class="text-sm text-[var(--np-text-muted)]"><strong class="text-[var(--np-primary)]">${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(a.pronunciationBn)}</p>
          <p class="text-sm sm:text-base text-[var(--np-text)] leading-relaxed"><strong class="text-[var(--np-primary)]">${t(lang, 'অনুবাদ', 'Translation')}:</strong> ${escapeHtml(lang === 'bn' ? a.translationBn : a.translationEn)}</p>
          <div class="rounded-xl bg-[var(--np-primary-soft)] border border-[var(--np-primary)]/20 p-3.5 text-sm text-[var(--np-text)]">
            <strong class="text-[var(--np-primary)]">${t(lang, 'সংক্ষিপ্ত তাফসির', 'Tafsir')}:</strong> ${escapeHtml(a.tafsirBn)}
          </div>
          <p class="text-xs text-[var(--np-text-muted)]"><strong>${t(lang, 'ফজিলত ও সূত্র', 'Virtue & Ref')}:</strong> ${escapeHtml(a.virtueRefBn)}</p>
        </article>
      `;
    }).join('');

    target.querySelectorAll<HTMLButtonElement>('[data-bm-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = FAMOUS_AYAHS.find((x) => x.id === btn.dataset.bmGuide);
        if (!item) return;
        toggleBookmark({
          type: 'ayah',
          key: `guide-${item.id}`,
          titleBn: item.titleBn,
          titleEn: item.titleEn,
          subtitle: item.ayahLabelBn,
          route: '/quran/guide',
        });
        renderAyahs(container);
      });
    });
  }

  return {
    html,
    mount(container) {
      renderAyahs(container);
    },
  };
}
