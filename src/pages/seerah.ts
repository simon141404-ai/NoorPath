import { icons } from '../components/icons';
import {
  mountReaderChrome,
  renderAudioPanel,
  renderReaderAside,
  renderReaderToolbar,
  type ReaderConfig,
} from '../components/readerChrome';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { recordVisit } from '../core/store';
import { SEERAH_CHAPTERS } from '../data/seerahData';
import type { Language } from '../types';

const chapterAnchor = (number: number) => `seerah-ch-${number}`;

export function renderSeerahPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  recordVisit('/seerah', 'মহানবী (সা.)-এর পূর্ণাঙ্গ সীরাত', 'Seerah of Prophet Muhammad ﷺ');

  const chapters = SEERAH_CHAPTERS.map((ch) => ({
    id: chapterAnchor(ch.number),
    titleBn: `${localizeNumber(ch.number, 'bn')}. ${ch.titleBn}`,
    titleEn: `${ch.number}. ${ch.titleEn}`,
  }));

  const readerConfig: ReaderConfig = {
    offlineKey: 'seerah:muhammad',
    titleBn: 'মহানবী (সা.)-এর পূর্ণাঙ্গ সীরাত',
    titleEn: 'Complete Seerah of Prophet Muhammad ﷺ',
    subtitleBn: `${localizeNumber(SEERAH_CHAPTERS.length, 'bn')} অধ্যায়`,
    subtitleEn: `${SEERAH_CHAPTERS.length} chapters`,
    route: '/seerah',
    chapters,
    printHtml: () =>
      SEERAH_CHAPTERS.map(
        (ch) => `<h2>${escapeHtml(lang === 'bn' ? ch.titleBn : ch.titleEn)}</h2>
          <p>${escapeHtml(lang === 'bn' ? ch.introBn : ch.introEn)}</p>
          ${ch.events
            .map(
              (ev) => `<h3>${escapeHtml(lang === 'bn' ? ev.titleBn : ev.titleEn)}</h3>
                <p>${escapeHtml(lang === 'bn' ? ev.summaryBn : ev.summaryEn)}</p>
                <ul>${(lang === 'bn' ? ev.detailsBn : ev.detailsEn).map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
                <p><strong>${escapeHtml(ev.citations.join(' · '))}</strong></p>`
            )
            .join('')}`
      ).join(''),
    bookmark: {
      type: 'seerah',
      key: 'muhammad-seerah',
      subtitle: 'মহানবী (সা.)-এর পূর্ণাঙ্গ সীরাত',
    },
  };

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-4 md:pt-6">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <nav aria-label="${t(lang, 'ব্রেডক্রাম্ব', 'Breadcrumb')}" class="flex items-center gap-1.5 text-xs text-[var(--np-text-muted)]">
          <a href="/" class="hover:text-[var(--np-primary)]">${t(lang, 'হোম', 'Home')}</a>
          <span aria-hidden="true">/</span>
          <a href="/biographies" class="hover:text-[var(--np-primary)]">${t(lang, 'জীবনী', 'Biographies')}</a>
          <span aria-hidden="true">/</span>
          <span class="text-[var(--np-text)] font-medium truncate max-w-[220px]">${t(lang, 'মহানবী (সা.)', 'Prophet Muhammad ﷺ')}</span>
        </nav>
        <a href="/biographies/prophets" class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--np-primary)] hover:underline">
          ${icons.chevronLeft} ${t(lang, 'নবী-রাসুলদের জীবনীতে ফিরুন', 'Back to Prophets')}
        </a>
      </div>

      ${renderReaderToolbar(lang, readerConfig)}

      <div class="flex gap-6 mt-4">
        ${renderReaderAside(lang, readerConfig)}
        <div class="flex-1 min-w-0 space-y-5 np-page-enter">

      <header class="np-surface np-subtle-lattice rounded-2xl p-6 sm:p-8 space-y-3">
        <p class="font-arabic text-3xl sm:text-4xl text-[var(--np-primary)]" dir="rtl" lang="ar">السيرة النبوية — محمد ﷺ</p>
        <h1 class="text-2xl sm:text-4xl font-bold text-[var(--np-text)]">${t(lang, 'মহানবী হজরত মুহাম্মদ (সা.)-এর পূর্ণাঙ্গ জীবনচরিত', 'Complete Seerah of Prophet Muhammad ﷺ')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed max-w-3xl">
          ${t(
            lang,
            '৫৭০ খ্রিস্টাব্দ থেকে ৬৩২ খ্রিস্টাব্দ (১১ হিজরি) পর্যন্ত—জন্ম, বংশপরিচয়, প্রথম ওহি, হাবশা ও মদিনায় হিজরত, মদিনা সনদ, বদর-উহুদ-খন্দক, হুদায়বিয়ার সন্ধি, মক্কা বিজয়, বিদায় ভাষণ, আখলাক ও ইন্তেকাল পর্যন্ত প্রামাণ্য সীরাত সংকলন।',
            'Chronological, source-cited biography from 570 CE to 632 CE covering birth, revelation, Hijrah, Charter of Madinah, battles, Treaty of Hudaybiyyah, Conquest of Makkah, Farewell Sermon, and enduring character.'
          )}
        </p>
      </header>

      <div class="space-y-8" data-rdr-body>
        ${SEERAH_CHAPTERS.map(
          (ch) => `<section id="${chapterAnchor(ch.number)}" class="space-y-4 scroll-mt-32">
              <div class="border-b border-[var(--np-border)] pb-3">
                <div class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'অধ্যায়', 'Chapter')} ${localizeNumber(ch.number, lang)} · ${escapeHtml(lang === 'bn' ? ch.spanBn : ch.spanEn)}</div>
                <h2 class="text-xl sm:text-2xl font-bold text-[var(--np-text)] mt-0.5">${escapeHtml(lang === 'bn' ? ch.titleBn : ch.titleEn)}</h2>
                <p class="text-sm text-[var(--np-text-secondary)] mt-1">${escapeHtml(lang === 'bn' ? ch.introBn : ch.introEn)}</p>
              </div>
              <div class="space-y-4">
                ${ch.events
                  .map(
                    (ev) => `<article class="np-surface rounded-2xl p-6 space-y-3">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="text-xs font-bold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? ev.periodBn : ev.periodEn)}</span>
                        ${ev.hadithGradeBn ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${escapeHtml(ev.hadithGradeBn)}</span>` : ''}
                      </div>
                      <h3 class="text-lg font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? ev.titleBn : ev.titleEn)}</h3>
                      <p class="text-sm font-medium text-[var(--np-text-secondary)]">${escapeHtml(lang === 'bn' ? ev.summaryBn : ev.summaryEn)}</p>
                      <ul class="space-y-1.5 text-sm text-[var(--np-text-secondary)] list-disc pl-5">
                        ${(lang === 'bn' ? ev.detailsBn : ev.detailsEn).map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
                      </ul>
                      <div class="rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] px-4 py-2.5 text-xs text-[var(--np-text)]">
                        <strong class="text-[var(--np-gold)]">${t(lang, 'শিক্ষণীয় ও প্রয়োগ:', 'Lesson:')}</strong> ${escapeHtml(lang === 'bn' ? ev.lessonsBn : ev.lessonsEn)}
                      </div>
                      <div class="flex flex-wrap gap-1.5 pt-1">
                        ${ev.citations.map((c) => `<span class="text-[11px] px-2 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)] border border-[var(--np-border)]">${escapeHtml(c)}</span>`).join('')}
                      </div>
                    </article>`
                  )
                  .join('')}
              </div>
            </section>`
        ).join('')}
      </div>
        </div>
        ${renderAudioPanel(lang, readerConfig)}
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const cleanupReader = mountReaderChrome(el, readerConfig, lang);
      return () => {
        cleanupReader();
      };
    },
  };
}
