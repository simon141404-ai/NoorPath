import { icons } from '../components/icons';
import { escapeHtml, t } from '../core/i18n';
import { recordVisit } from '../core/store';
import { AQIQAH_GUIDE, QURBANI_GUIDE } from '../data/qurbaniData';
import type { Language } from '../types';

export function renderQurbaniPage(lang: Language): {
  html: string;
  mount: (container: HTMLElement) => (() => void) | void;
} {
  recordVisit('/qurbani', 'কুরবানি ও আকিকা', 'Qurbani & Aqiqah');

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'হজ, ঈদুল আজহা ও সুন্নাহ বিধান', 'Hajj, Eid al-Adha & Sunnah')}</p>
          <h1 class="text-3xl font-bold mt-1 text-[var(--np-text)]">${t(lang, 'কুরবানি ও আকিকার বিস্তারিত নিয়ম', 'Qurbani & Aqiqah Rules')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">${escapeHtml(QURBANI_GUIDE.introBn)}</p>
        </div>
        <a href="/hajj" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 self-start shrink-0">
          ${icons.compass}
          <span>${t(lang, 'হজ ও উমরা গাইড', 'Hajj & Umrah Guide')}</span>
        </a>
      </header>

      <section class="np-surface rounded-2xl p-5 sm:p-6 space-y-3">
        <h2 class="text-lg sm:text-xl font-bold text-[var(--np-text)]">${t(lang, 'কুরবানির হুকুম ও সময়', 'Ruling & Days of Qurbani')}</h2>
        <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(QURBANI_GUIDE.rulingBn)}</p>
        <div class="rounded-xl bg-[var(--np-primary-soft)] border border-[var(--np-primary)]/20 p-3.5 text-sm text-[var(--np-text)]">
          <strong class="text-[var(--np-primary)]">${t(lang, 'সময়সীমা', 'Time')}:</strong> ${escapeHtml(QURBANI_GUIDE.daysBn)}
        </div>
      </section>

      <section class="np-surface rounded-2xl p-5 sm:p-6">
        <h2 class="text-lg sm:text-xl font-bold text-[var(--np-text)] mb-4">${t(lang, 'কুরবানির পশুর বয়স ও অংশীদারিত্ব', 'Eligible Animals, Age & Shares')}</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left border-collapse">
            <thead>
              <tr class="border-b border-[var(--np-border)] text-[var(--np-text-muted)]">
                <th class="py-2.5 pr-4">${t(lang, 'পশু', 'Animal')}</th>
                <th class="py-2.5 pr-4">${t(lang, 'ন্যূনতম বয়স', 'Minimum Age')}</th>
                <th class="py-2.5">${t(lang, 'সর্বোচ্চ অংশ', 'Max Shares')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--np-border)]">
              ${QURBANI_GUIDE.animals
                .map(
                  (a) => `<tr>
                    <td class="py-3 pr-4 font-semibold text-[var(--np-text)]">${escapeHtml(a.nameBn)}</td>
                    <td class="py-3 pr-4 text-[var(--np-text-secondary)]">${escapeHtml(a.minAgeBn)}</td>
                    <td class="py-3 text-[var(--np-primary)] font-semibold">${escapeHtml(a.maxSharesBn)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="np-surface rounded-2xl p-5 sm:p-6 space-y-5">
        <h2 class="text-lg sm:text-xl font-bold text-[var(--np-text)]">${t(lang, 'জরুরি শর্তাবলি ও গোশত বণ্টন', 'Essential Conditions & Distribution')}</h2>
        <ul class="space-y-2.5 text-sm text-[var(--np-text)]">
          ${QURBANI_GUIDE.conditionsBn
            .map((c) => `<li class="flex gap-2.5 leading-relaxed"><span class="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--np-gold)] shrink-0"></span><span>${escapeHtml(c)}</span></li>`)
            .join('')}
        </ul>
        <div class="rounded-xl border border-[var(--np-gold)]/35 bg-[var(--np-surface-soft)] p-4 space-y-2">
          <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'জবাইয়ের সময় পাঠের দোয়া', 'Dua at Sacrifice')}</p>
          <p class="font-arabic text-right text-2xl leading-[2.1] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(QURBANI_GUIDE.duaArabic)}</p>
          <p class="text-sm text-[var(--np-text-muted)]"><strong>${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(QURBANI_GUIDE.duaPronunciationBn)}</p>
          <p class="text-sm text-[var(--np-text)]"><strong>${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(QURBANI_GUIDE.duaMeaningBn)}</p>
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'সূত্র', 'Source')}: ${escapeHtml(QURBANI_GUIDE.duaSource)}</p>
        </div>
      </section>

      <section class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 class="text-lg sm:text-xl font-bold text-[var(--np-text)]">${t(lang, 'আকিকার বিধান ও সময়', 'Aqiqah Rules & Timing')}</h2>
        <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(AQIQAH_GUIDE.introBn)}</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rounded-xl bg-[var(--np-surface-soft)] p-4 border border-[var(--np-border)]">
            <h3 class="font-bold text-sm text-[var(--np-primary)] mb-2">${t(lang, 'পশুর সংখ্যা', 'Number of Animals')}</h3>
            <ul class="space-y-1.5 text-sm text-[var(--np-text)]">
              ${AQIQAH_GUIDE.countsBn.map((c) => `<li>• ${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
          <div class="rounded-xl bg-[var(--np-surface-soft)] p-4 border border-[var(--np-border)]">
            <h3 class="font-bold text-sm text-[var(--np-primary)] mb-2">${t(lang, 'সময় ও অন্যান্য সুন্নাহ', 'Timing & Sunnah Acts')}</h3>
            <ul class="space-y-1.5 text-sm text-[var(--np-text)]">
              ${AQIQAH_GUIDE.timingBn.map((c) => `<li>• ${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
        </div>
        <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(AQIQAH_GUIDE.meatNoteBn)}</p>
      </section>
    </div>
  `;

  return { html, mount: () => () => {} };
}
