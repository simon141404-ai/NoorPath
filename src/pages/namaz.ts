import { icons } from '../components/icons';
import { renderSalahPostureSvg, renderWuduFlowSvg } from '../components/salahSvg';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t, WORKFLOW_LABELS } from '../core/i18n';
import { getState, isBookmarked, recordVisit, toggleBookmark, toggleLessonCompleted } from '../core/store';
import { getNamazLesson, NAMAZ_LESSONS, PURIFICATION_LESSONS } from '../data/namazData';
import { MEN_WOMEN_SALAH_DIFFS, SALAH_ILLUSTRATED_STEPS, SPECIAL_PRAYERS } from '../data/namazExtendedData';
import type { Language, NamazLesson } from '../types';

function renderLessonDetail(lesson: NamazLesson, lang: Language, backHref: string, backLabel: string, prevLesson?: NamazLesson, nextLesson?: NamazLesson): { html: string; mount: (el: HTMLElement) => () => void } {
  const state = getState();
  const completed = state.completedLessons.includes(lesson.slug);
  const bookmarked = isBookmarked('lesson', lesson.slug);
  const statusInfo = WORKFLOW_LABELS[lesson.reviewStatus] ?? WORKFLOW_LABELS.published;

  recordVisit(
    lesson.category === 'purification' ? `/${lesson.slug}` : `/namaz/${lesson.slug}`,
    lesson.titleBn,
    lesson.titleEn
  );

  const html = `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <a href="${backHref}" class="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] transition-colors">
          ${icons.chevronLeft} <span>${backLabel}</span>
        </a>
        <div class="flex items-center gap-2">
          <button type="button" data-lesson-bookmark class="min-h-[40px] px-3.5 rounded-lg border text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${bookmarked ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
            ${icons.bookmark(bookmarked)} <span>${bookmarked ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'বুকমার্ক', 'Bookmark')}</span>
          </button>
          <button type="button" data-lesson-complete class="min-h-[40px] px-3.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${completed ? 'bg-[var(--np-success-soft)] text-[var(--np-success)] border border-[var(--np-success)]/30' : 'np-btn-primary'}">
            ${icons.check} <span>${completed ? t(lang, 'সম্পন্ন হয়েছে', 'Completed') : t(lang, 'সম্পন্ন চিহ্নিত করুন', 'Mark Complete')}</span>
          </button>
        </div>
      </div>

      <article class="np-surface rounded-2xl p-6 sm:p-8">
        <div class="text-xs text-[var(--np-text-muted)]">
          <span class="${statusInfo.tone} font-semibold">${lang === 'bn' ? statusInfo.bn : statusInfo.en}</span>
          ${lesson.rakatSummaryBn ? ` <span aria-hidden="true">·</span> <span>${lang === 'bn' ? lesson.rakatSummaryBn : lesson.rakatSummaryEn}</span>` : ''}
        </div>
        <h1 class="mt-2 text-2xl sm:text-3xl font-bold text-[var(--np-text)]">${lang === 'bn' ? lesson.titleBn : lesson.titleEn}</h1>
        <p class="mt-2 text-base text-[var(--np-text-secondary)]">${lang === 'bn' ? lesson.summaryBn : lesson.summaryEn}</p>
        ${lesson.slug === 'wudu' ? `<div class="mt-6">${renderWuduFlowSvg()}</div>` : ''}

        <div class="mt-8 space-y-5">
          ${lesson.steps
            .map(
              (step) => `
              <section class="pb-5 border-b border-[var(--np-border)] last:border-b-0 last:pb-0">
                <h2 class="text-lg font-bold text-[var(--np-text)]">${lang === 'bn' ? step.titleBn : step.titleEn}</h2>
                <p class="mt-1.5 text-sm sm:text-base text-[var(--np-text-secondary)] leading-relaxed">${lang === 'bn' ? step.instructionBn : step.instructionEn}</p>
                ${
                  step.arabic
                    ? `<div class="mt-4 rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-4 sm:p-5">
                        <p class="font-arabic text-2xl sm:text-3xl text-right text-[var(--np-text)]" dir="rtl" lang="ar">${step.arabic}</p>
                        ${step.transliterationBn && lang === 'bn' ? `<p class="mt-3 text-xs sm:text-sm text-[var(--np-text-muted)]">${step.transliterationBn}</p>` : ''}
                        ${step.meaningBn ? `<p class="mt-1.5 text-sm text-[var(--np-text)]"><strong>${t(lang, 'অর্থ', 'Meaning')}:</strong> ${lang === 'bn' ? step.meaningBn : step.meaningEn ?? step.meaningBn}</p>` : ''}
                      </div>`
                    : ''
                }
              </section>
            `
            )
            .join('')}
        </div>

        ${
          lesson.invalidatorsBn?.length
            ? `<div class="mt-8 rounded-xl bg-[var(--np-danger-soft)] border border-[var(--np-danger)]/20 p-5">
                <h2 class="text-base font-bold text-[var(--np-danger)]">${t(lang, 'ওযু ভঙ্গের কারণসমূহ', 'Things that Invalidate Wudu')}</h2>
                <ul class="mt-3 space-y-1.5 text-sm text-[var(--np-text)] list-disc list-inside">
                  ${(lang === 'bn' ? lesson.invalidatorsBn : lesson.invalidatorsEn ?? lesson.invalidatorsBn).map((item) => `<li>${item}</li>`).join('')}
                </ul>
              </div>`
            : ''
        }

        <footer class="mt-8 pt-4 border-t border-[var(--np-border)] text-xs text-[var(--np-text-muted)]">
          ${lang === 'bn' ? lesson.sourceNoteBn : lesson.sourceNoteEn}
        </footer>
      </article>

      ${
        prevLesson || nextLesson
          ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              ${
                prevLesson
                  ? `<a href="${prevLesson.category === 'purification' ? `/${prevLesson.slug}` : `/namaz/${prevLesson.slug}`}" class="np-surface rounded-xl p-4 flex items-center gap-3 hover:border-[var(--np-primary)] transition-colors">
                      ${icons.chevronLeft}
                      <div>
                        <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'পূর্ববর্তী পাঠ', 'Previous lesson')}</div>
                        <div class="font-semibold text-sm">${lang === 'bn' ? prevLesson.titleBn : prevLesson.titleEn}</div>
                      </div>
                    </a>`
                  : '<div></div>'
              }
              ${
                nextLesson
                  ? `<a href="${nextLesson.category === 'purification' ? `/${nextLesson.slug}` : `/namaz/${nextLesson.slug}`}" class="np-surface rounded-xl p-4 flex items-center justify-end gap-3 text-right hover:border-[var(--np-primary)] transition-colors">
                      <div>
                        <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'পরবর্তী পাঠ', 'Next lesson')}</div>
                        <div class="font-semibold text-sm">${lang === 'bn' ? nextLesson.titleBn : nextLesson.titleEn}</div>
                      </div>
                      ${icons.chevronRight}
                    </a>`
                  : ''
              }
            </div>`
          : ''
      }
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const onClick = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest('[data-lesson-complete]')) {
          toggleLessonCompleted(lesson.slug);
          return;
        }
        if (target?.closest('[data-lesson-bookmark]')) {
          toggleBookmark({
            type: 'lesson',
            key: lesson.slug,
            titleBn: lesson.titleBn,
            titleEn: lesson.titleEn,
            route: lesson.category === 'purification' ? `/${lesson.slug}` : `/namaz/${lesson.slug}`,
          });
        }
      };
      el.addEventListener('click', onClick);
      return () => el.removeEventListener('click', onClick);
    },
  };
}

export function renderNamazHubPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const state = getState();
  const doneCount = NAMAZ_LESSONS.filter((l) => state.completedLessons.includes(l.slug)).length;

  const html = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-8 np-page-enter">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'ধাপে ধাপে সালাত ও পবিত্রতা শিক্ষা', 'Structured Salah & Purification Guide')}</p>
          <h1 class="text-3xl font-bold mt-1">${t(lang, 'নামাজ শিক্ষা', 'Learn Salah')}</h1>
          <p class="text-sm sm:text-base text-[var(--np-text-secondary)] mt-2 max-w-2xl">
            ${t(lang, 'পাঁচ ওয়াক্ত ফরজ, সুন্নত, বিতর ও নফল নামাজের নিয়ম, আরবি দোয়া, বাংলা উচ্চারণ ও অর্থসহ।', 'Step-by-step guides for the five daily prayers, Witr, Sunnah, Nafl, and ritual purification.')}
          </p>
        </div>
        <div class="np-surface rounded-xl px-4 py-3 text-sm tabular-nums shrink-0">
          <span class="text-[var(--np-text-muted)]">${t(lang, 'সম্পন্ন পাঠ', 'Lessons completed')}:</span>
          <strong class="ml-1.5 text-[var(--np-primary)]">${doneCount}/${NAMAZ_LESSONS.length}</strong>
        </div>
      </header>

      <div class="np-surface rounded-2xl p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--np-primary-soft)]/50">
        <div class="space-y-1">
          <p class="text-xs font-semibold text-[var(--np-primary)]">${t(lang, 'পূর্ণাঙ্গ পাঠ্যক্রম · ৭টি মডিউল · কুইজ ও পোস্টারসহ', 'Complete Curriculum · 7 Modules · Quizzes & Poster')}</p>
          <h2 class="text-lg font-bold text-[var(--np-text)]">${t(lang, 'হানাফি ফিকহ, নারী-পুরুষের পার্থক্য ও চিত্রসহ নামাজ কোর্স', 'Hanafi Fiqh, Men vs. Women Differences & Visual Salah Course')}</h2>
          <p class="text-sm text-[var(--np-text-secondary)]">${t(lang, 'মাসবুক, সিজদায়ে সাহু, জুমা, দুই ঈদ (৬ তাকবির), তারাবীহ, কসর, দোয়া, ছোট সূরা ও মডিউল কুইজসহ পূর্ণাঙ্গ অফলাইন বই।', 'Includes Masbuq, Sajdah Sahw, Jummah, Eid 6-Takbeer, Tarawih, Qasr, Duas, quizzes, and side-by-side SVG poster.')}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-center">
          <a href="/course/poster" class="np-btn-secondary px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap">
            ${t(lang, 'তুলনামূলক পোস্টার', 'Visual Poster')}
          </a>
          <a href="/course" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
            ${t(lang, 'কোর্স খুলুন →', 'Open Course →')}
          </a>
        </div>
      </div>

      <section>
        <h2 class="text-lg font-bold mb-4">${t(lang, 'সালাত পাঠসমূহ', 'Salah Lessons')}</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${NAMAZ_LESSONS.map((l) => {
            const done = state.completedLessons.includes(l.slug);
            return `
              <a href="/namaz/${l.slug}" class="np-surface rounded-xl p-5 flex flex-col justify-between hover:border-[var(--np-primary)] transition-colors">
                <div>
                  <div class="flex items-center justify-between gap-2 text-xs text-[var(--np-text-muted)]">
                    <span>${l.category === 'fard' ? t(lang, 'ফরজ সালাত', 'Daily Fard') : l.category === 'intro' ? t(lang, 'ভূমিকা', 'Introduction') : l.category === 'witr' ? t(lang, 'বিতর', 'Witr') : l.category === 'sunnah' ? t(lang, 'সুন্নত', 'Sunnah') : t(lang, 'নফল', 'Nafl')}</span>
                    ${done ? `<span class="text-[var(--np-success)] font-semibold">${t(lang, 'সম্পন্ন', 'Done')}</span>` : ''}
                  </div>
                  <h3 class="mt-2 text-lg font-bold text-[var(--np-text)]">${lang === 'bn' ? l.titleBn : l.titleEn}</h3>
                  <p class="mt-1.5 text-sm text-[var(--np-text-secondary)] line-clamp-2">${lang === 'bn' ? l.summaryBn : l.summaryEn}</p>
                </div>
                <div class="mt-4 pt-3 border-t border-[var(--np-border)] flex items-center justify-between text-xs text-[var(--np-primary)] font-medium">
                  <span>${t(lang, 'পাঠ শুরু করুন', 'Open lesson')}</span>
                  ${icons.chevronRight}
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </section>

      <section>
        <h2 class="text-lg font-bold mb-4">${t(lang, 'পবিত্রতা (ওযু, গোসল ও তায়াম্মুম)', 'Purification (Wudu, Ghusl & Tayammum)')}</h2>
        <div class="mb-4">${renderWuduFlowSvg()}</div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${(['wudu', 'ghusl', 'tayammum'] as const)
            .map((key) => {
              const p = PURIFICATION_LESSONS[key];
              return `
                <a href="/${key}" class="np-surface rounded-xl p-5 hover:border-[var(--np-primary)] transition-colors block">
                  <h3 class="text-lg font-bold">${lang === 'bn' ? p.titleBn : p.titleEn}</h3>
                  <p class="mt-1.5 text-sm text-[var(--np-text-secondary)]">${lang === 'bn' ? p.summaryBn : p.summaryEn}</p>
                  <div class="mt-4 text-xs text-[var(--np-primary)] font-medium inline-flex items-center gap-1">${t(lang, 'বিস্তারিত পড়ুন', 'Read guide')} ${icons.chevronRight}</div>
                </a>
              `;
            })
            .join('')}
        </div>
      </section>

      <section>
        <div class="mb-4">
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'চিত্রসহ ধাপে ধাপে', 'Illustrated Visual Guide')}</p>
          <h2 class="text-xl font-bold mt-0.5">${t(lang, 'কিয়াম থেকে সালাম পর্যন্ত নামাজের ভঙ্গি ও দোয়া', 'Step-by-Step Salah Postures (Qiyam to Salam)')}</h2>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${SALAH_ILLUSTRATED_STEPS.map(
            (st) => `
              <article class="np-surface rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start">
                <div class="self-center sm:self-start">${renderSalahPostureSvg(st.posture)}</div>
                <div class="min-w-0 space-y-2 flex-1">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-6 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)] text-xs font-bold flex items-center justify-center tabular-nums shrink-0">${localizeNumber(st.number, lang)}</span>
                    <h3 class="text-base font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? st.titleBn : st.titleEn)}</h3>
                  </div>
                  <p class="text-xs sm:text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(st.actionBn)}</p>
                  ${
                    st.recitationArabic
                      ? `<div class="rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-2.5">
                          <p class="font-arabic text-lg text-right text-[var(--np-text)] leading-[1.9]" dir="rtl" lang="ar">${escapeHtml(st.recitationArabic)}</p>
                          ${st.pronunciationBn ? `<p class="text-[11px] text-[var(--np-text-muted)] mt-1">${escapeHtml(st.pronunciationBn)}</p>` : ''}
                          ${st.meaningBn ? `<p class="text-[11px] text-[var(--np-text)] mt-0.5"><strong>${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(st.meaningBn)}</p>` : ''}
                        </div>`
                      : ''
                  }
                </div>
              </article>
            `
          ).join('')}
        </div>
      </section>

      <section class="np-surface rounded-2xl p-5 sm:p-6">
        <h2 class="text-xl font-bold mb-1">${t(lang, 'নারী ও পুরুষের নামাজের পার্থক্য', 'Differences Between Men’s & Women’s Salah')}</h2>
        <p class="text-xs text-[var(--np-text-muted)] mb-4">${t(lang, 'হানাফি ফিকহের প্রচলিত নিয়ম ও প্রসিদ্ধ মাজহাবের মতভেদ নোটসহ উপস্থাপিত।', 'Presented with classical Hanafi practice and respectful notes on scholarly differences.')}</p>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left border-collapse">
            <thead>
              <tr class="border-b border-[var(--np-border)] text-[var(--np-text-muted)]">
                <th class="py-2.5 pr-4">${t(lang, 'বিষয়', 'Aspect')}</th>
                <th class="py-2.5 pr-4">${t(lang, 'পুরুষ', 'Men')}</th>
                <th class="py-2.5">${t(lang, 'নারী', 'Women')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--np-border)]">
              ${MEN_WOMEN_SALAH_DIFFS.map(
                (row) => `<tr>
                  <td class="py-3 pr-4 font-semibold text-[var(--np-text)]">${escapeHtml(row.aspectBn)}</td>
                  <td class="py-3 pr-4 text-[var(--np-text-secondary)]">${escapeHtml(row.menBn)}</td>
                  <td class="py-3 text-[var(--np-text-secondary)]">${escapeHtml(row.womenBn)}</td>
                </tr>`
              ).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div class="mb-4">
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'বিশেষ ও নফল নামাজ', 'Special & Voluntary Prayers')}</p>
          <h2 class="text-xl font-bold mt-0.5">${t(lang, 'কাজা, জামাত, জুমা, ঈদ ও নফল নামাজের নিয়ম', 'Qaza, Jamaat, Jumuah, Eid & Nafl Prayers')}</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${SPECIAL_PRAYERS.map(
            (sp) => `
              <article class="np-surface rounded-2xl p-5 space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-base font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? sp.titleBn : sp.titleEn)}</h3>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)] shrink-0">${escapeHtml(sp.rakatBn.split('(')[0].trim())}</span>
                </div>
                <p class="text-xs text-[var(--np-text-muted)]"><strong>${t(lang, 'রাকাত', 'Rakats')}:</strong> ${escapeHtml(sp.rakatBn)} · <strong>${t(lang, 'সময়', 'Time')}:</strong> ${escapeHtml(sp.timeBn)}</p>
                <p class="text-xs text-[var(--np-gold)] font-medium">${escapeHtml(sp.rulingBn)}</p>
                <ul class="space-y-1.5 text-sm text-[var(--np-text-secondary)] pt-1">
                  ${sp.howToBn.map((h) => `<li class="flex gap-2"><span class="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--np-gold)] shrink-0"></span><span>${escapeHtml(h)}</span></li>`).join('')}
                </ul>
                ${sp.noteBn ? `<p class="text-xs text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-2">${escapeHtml(sp.noteBn)}</p>` : ''}
              </article>
            `
          ).join('')}
        </div>
      </section>
    </div>
  `;
  return { html, mount: () => () => {} };
}

export function renderNamazDetailPage(slug: string, lang: Language) {
  const idx = NAMAZ_LESSONS.findIndex((l) => l.slug === slug);
  const lesson = idx >= 0 ? NAMAZ_LESSONS[idx] : getNamazLesson('fajr')!;
  return renderLessonDetail(
    lesson,
    lang,
    '/namaz',
    t(lang, 'সব নামাজ পাঠ', 'All Salah lessons'),
    idx > 0 ? NAMAZ_LESSONS[idx - 1] : undefined,
    idx >= 0 && idx < NAMAZ_LESSONS.length - 1 ? NAMAZ_LESSONS[idx + 1] : undefined
  );
}

export function renderPurificationPage(type: 'wudu' | 'ghusl' | 'tayammum', lang: Language) {
  const order: Array<'wudu' | 'ghusl' | 'tayammum'> = ['wudu', 'ghusl', 'tayammum'];
  const idx = order.indexOf(type);
  return renderLessonDetail(
    PURIFICATION_LESSONS[type],
    lang,
    '/namaz',
    t(lang, 'নামাজ ও পবিত্রতা', 'Salah & Purification'),
    idx > 0 ? PURIFICATION_LESSONS[order[idx - 1]] : undefined,
    idx < order.length - 1 ? PURIFICATION_LESSONS[order[idx + 1]] : undefined
  );
}
