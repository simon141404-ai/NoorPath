import { APP_IMAGES } from '../constants';
import { icons } from '../components/icons';
import { renderHajjFlowSvg } from '../components/salahSvg';
import { t } from '../core/i18n';
import { getState, recordVisit, toggleHajjCheck } from '../core/store';
import { HAJJ_STEPS, PILGRIMAGE_CHECKLIST, UMRAH_STEPS } from '../data/pilgrimageCalendarData';
import type { Language } from '../types';

export function renderPilgrimagePage(mode: 'hajj' | 'umrah', lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const isHajj = mode === 'hajj';
  const steps = isHajj ? HAJJ_STEPS : UMRAH_STEPS;
  const state = getState();
  recordVisit(isHajj ? '/hajj' : '/umrah', isHajj ? 'হজ গাইড' : 'উমরাহ গাইড', isHajj ? 'Hajj Guide' : 'Umrah Guide');

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <section class="relative overflow-hidden rounded-2xl border border-[var(--np-border)] min-h-[210px] flex items-end bg-[#081C18]">
        <img src="${APP_IMAGES.kaabaDusk}" alt="${t(lang, 'পবিত্র কাবা প্রাঙ্গণের শান্ত পরিবেশ', 'Peaceful sanctuary view at dusk')}" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#061A15]/92 via-[#061A15]/48 to-transparent"></div>
        <div class="relative z-10 p-6 sm:p-8 text-[#FAF8F4]">
          <div class="flex flex-wrap gap-2 mb-3">
            <a href="/hajj" class="px-3 py-1 rounded text-xs font-semibold ${isHajj ? 'bg-[#D9B166] text-[#11201B]' : 'border border-white/30 text-white'}">${t(lang, 'হজ গাইড', 'Hajj')}</a>
            <a href="/umrah" class="px-3 py-1 rounded text-xs font-semibold ${!isHajj ? 'bg-[#D9B166] text-[#11201B]' : 'border border-white/30 text-white'}">${t(lang, 'উমরাহ গাইড', 'Umrah')}</a>
            <a href="/qurbani" class="px-3 py-1 rounded text-xs font-semibold border border-white/30 text-white hover:bg-white/10">${t(lang, 'কুরবানি ও আকিকা', 'Qurbani & Aqiqah')}</a>
          </div>
          <h1 class="text-3xl font-bold">${isHajj ? t(lang, 'পবিত্র হজ শিক্ষা গাইড', 'Hajj Learning Guide') : t(lang, 'পবিত্র উমরাহ শিক্ষা গাইড', 'Umrah Learning Guide')}</h1>
        </div>
      </section>

      ${isHajj ? renderHajjFlowSvg() : ''}

      <section class="np-surface rounded-2xl p-6 sm:p-8 space-y-5">
        <h2 class="text-xl font-bold">${isHajj ? t(lang, 'হজের ধারাবাহিক কার্যাবলি', 'Sequential Steps of Hajj') : t(lang, 'উমরাহর ধারাবাহিক ধাপসমূহ', 'Sequential Steps of Umrah')}</h2>
        <div class="space-y-5">
          ${steps
            .map(
              (s) => `
              <div class="pb-5 border-b border-[var(--np-border)] last:border-b-0 last:pb-0">
                <h3 class="text-lg font-bold">${lang === 'bn' ? s.titleBn : s.titleEn}</h3>
                <p class="mt-1.5 text-sm sm:text-base text-[var(--np-text-secondary)] leading-relaxed">${lang === 'bn' ? s.detailBn : s.detailEn}</p>
                ${
                  s.arabic
                    ? `<div class="mt-3 p-4 rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)]">
                        <p class="font-arabic text-2xl text-right" dir="rtl" lang="ar">${s.arabic}</p>
                        ${lang === 'bn' && s.transliterationBn ? `<p class="mt-2 text-xs text-[var(--np-text-muted)]">${s.transliterationBn}</p>` : ''}
                      </div>`
                    : ''
                }
              </div>
            `
            )
            .join('')}
        </div>
      </section>

      <section class="np-surface rounded-2xl p-6">
        <h2 class="text-lg font-bold mb-1">${t(lang, 'প্রস্তুতি চেকলিস্ট', 'Preparation Checklist')}</h2>
        <p class="text-xs text-[var(--np-text-muted)] mb-4">${t(lang, 'আপনার টিক দেওয়া তথ্য এই ব্রাউজারে সংরক্ষিত থাকবে।', 'Checked items are stored locally in your browser.')}</p>
        <div class="space-y-2.5">
          ${PILGRIMAGE_CHECKLIST.map((item) => {
            const done = state.completedHajjChecks.includes(item.id);
            return `<button type="button" data-check="${item.id}" aria-pressed="${done}" class="w-full min-h-[44px] px-4 py-2.5 rounded-lg border flex items-center gap-3 text-left text-sm transition-colors ${done ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text)] hover:bg-[var(--np-surface-soft)]'}">
              <span class="h-4 w-4 rounded border flex items-center justify-center shrink-0 ${done ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border-strong)]'}">${done ? icons.check : ''}</span>
              <span>${lang === 'bn' ? item.labelBn : item.labelEn}</span>
            </button>`;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const onClick = (e: Event) => {
        const btn = (e.target as HTMLElement | null)?.closest('[data-check]') as HTMLElement | null;
        if (btn?.dataset.check) toggleHajjCheck(btn.dataset.check);
      };
      el.addEventListener('click', onClick);
      return () => el.removeEventListener('click', onClick);
    },
  };
}
