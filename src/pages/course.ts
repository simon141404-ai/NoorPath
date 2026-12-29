import { icons } from '../components/icons';
import { renderSalahPostureSvg } from '../components/salahPostureSvg';
import {
  COURSE_MODULES,
  getAdjacentCourseLessons,
  getCourseLesson,
  getModuleProgress,
  getOverallCourseProgress,
  makeCourseLessonKey,
} from '../core/courseService';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import {
  getState,
  isBookmarked,
  recordCourseLastLesson,
  recordVisit,
  resetCourseProgress,
  toggleBookmark,
  toggleCourseLessonCompleted,
} from '../core/store';
import { getModuleQuizQuestions, getOverallQuizStats } from '../data/course/courseQuizzes';
import type { CourseLesson, CourseModule, CoursePostureStep, Language } from '../types';

export interface RenderedPage {
  html: string;
  mount: (el: HTMLElement) => (() => void) | void;
}

let postureGender: 'male' | 'female' = 'male';
let activePostureIndex = 0;

function formatNum(n: number, lang: Language): string {
  return lang === 'bn' ? localizeNumber(n, 'bn') : String(n);
}

function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => false);
  }
  return Promise.resolve(false);
}

function renderRuleToneLabel(tone: string | undefined, lang: Language): string {
  switch (tone) {
    case 'fard':
      return `<span class="text-xs font-semibold text-[var(--np-primary)]">${t(lang, 'ফরজ / আবশ্যিক', 'Obligatory')}</span>`;
    case 'wajib':
      return `<span class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'ওয়াজিব বিধান', 'Wajib Ruling')}</span>`;
    case 'sunnah':
      return `<span class="text-xs font-semibold text-[var(--np-secondary)]">${t(lang, 'সুন্নত ও ফজিলত', 'Sunnah & Virtues')}</span>`;
    case 'warning':
      return `<span class="text-xs font-semibold text-[var(--np-danger)]">${t(lang, 'সতর্কতা ও নিষেধাজ্ঞা', 'Warnings & Prohibitions')}</span>`;
    default:
      return '';
  }
}

function renderPostureViewer(steps: CoursePostureStep[], lang: Language): string {
  const safeIdx = Math.max(0, Math.min(steps.length - 1, activePostureIndex));
  const step = steps[safeIdx];
  const isFemale = postureGender === 'female';
  const instruction = isFemale ? step.femaleInstructionBn : step.maleInstructionBn;
  const illustratorNote = isFemale ? step.illustratorNoteFemaleBn : step.illustratorNoteMaleBn;

  return `
    <section id="posture-stepper" class="np-surface rounded-2xl p-5 md:p-7 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--np-border)] pb-4">
        <div>
          <p class="text-xs text-[var(--np-text-muted)] font-medium">
            ${t(lang, `ধাপ ${formatNum(step.stepNumber, lang)} / ${formatNum(steps.length, lang)} · হানাফি ভিজ্যুয়াল গাইড`, `Step ${step.stepNumber} of ${steps.length} · Hanafi Visual Guide`)}
          </p>
          <h3 class="text-lg md:text-xl font-bold text-[var(--np-text)] mt-1">
            ${escapeHtml(lang === 'bn' ? step.titleBn : `${step.titleEn} — ${step.titleBn}`)}
          </h3>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 self-start">
          <div role="group" aria-label="${t(lang, 'পদ্ধতি নির্বাচন', 'Select posture guide')}" class="inline-flex items-center p-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)]">
            <button type="button" data-posture-gender="male" aria-pressed="${!isFemale}" class="px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${!isFemale ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'}">
              ${t(lang, 'পুরুষ পদ্ধতি', 'Men (Hanafi)')}
            </button>
            <button type="button" data-posture-gender="female" aria-pressed="${isFemale}" class="px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${isFemale ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'}">
              ${t(lang, 'নারী পদ্ধতি', 'Women (Hanafi)')}
            </button>
          </div>
          <a href="/course/poster" class="px-3 py-2 rounded-lg border border-[var(--np-border)] text-xs font-semibold text-[var(--np-primary)] hover:border-[var(--np-primary)] whitespace-nowrap">
            ${t(lang, 'পাশাপাশি পোস্টার →', 'Side-by-Side Poster →')}
          </a>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div class="md:col-span-5 bg-[var(--np-surface-soft)] rounded-xl p-4 border border-[var(--np-border)]">
          ${renderSalahPostureSvg(step.key, postureGender)}
        </div>
        <div class="md:col-span-7 space-y-4">
          <div>
            <p class="text-xs font-semibold text-[var(--np-text-muted)] mb-1.5">${t(lang, 'সঠিক নিয়ম', 'How to Perform')}</p>
            <p class="text-[15px] leading-[1.75] text-[var(--np-text)]">${escapeHtml(instruction)}</p>
          </div>
          ${
            step.dua
              ? `<div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-4 space-y-1.5">
                  <p class="font-arabic text-xl md:text-2xl text-right text-[var(--np-primary)] leading-[2]">${escapeHtml(step.dua.arabic)}</p>
                  <p class="text-sm font-semibold text-[var(--np-text)]">${escapeHtml(step.dua.transliterationBn)}${step.dua.countBn ? ` <span class="text-xs font-normal text-[var(--np-text-muted)]">· ${escapeHtml(step.dua.countBn)}</span>` : ''}</p>
                  <p class="text-xs text-[var(--np-text-secondary)]">${escapeHtml(step.dua.meaningBn)}</p>
                </div>`
              : ''
          }
          <div class="rounded-xl bg-[var(--np-gold-soft)] border border-[var(--np-border)] p-4 space-y-1">
            <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'চিত্রের জন্য ভিজ্যুয়াল বর্ণনা (ইলাস্ট্রেটর নোট)', 'Illustrator Specification Note')}</p>
            <p class="text-xs md:text-[13px] leading-relaxed text-[var(--np-text-secondary)]">${escapeHtml(illustratorNote)}</p>
          </div>
          ${step.reference ? `<p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'তথ্যসূত্র:', 'Source:')} ${escapeHtml(step.reference)}</p>` : ''}
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--np-border)] pt-4">
        <button type="button" id="posture-prev-btn" ${safeIdx === 0 ? 'disabled' : ''} class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-40 whitespace-nowrap">
          ← ${t(lang, 'পূর্ববর্তী ধাপ', 'Previous')}
        </button>
        <div class="flex items-center gap-1.5 flex-wrap justify-center">
          ${steps
            .map(
              (s, i) => `
              <button type="button" data-posture-step="${i}" aria-label="${escapeHtml(s.titleBn)}" class="w-8 h-8 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${i === safeIdx ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'bg-[var(--np-surface)] border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'}">
                ${formatNum(s.stepNumber, lang)}
              </button>`
            )
            .join('')}
        </div>
        <button type="button" id="posture-next-btn" ${safeIdx === steps.length - 1 ? 'disabled' : ''} class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-40 whitespace-nowrap">
          ${t(lang, 'পরবর্তী ধাপ', 'Next Step')} →
        </button>
      </div>
    </section>
  `;
}

export function renderCourseHubPage(lang: Language): RenderedPage {
  const state = getState();
  const overall = getOverallCourseProgress(state.courseCompletedIds);
  const quizStats = getOverallQuizStats(state.courseQuizScores);
  const last = state.courseLastLesson ? getCourseLesson(state.courseLastLesson.moduleSlug, state.courseLastLesson.lessonSlug) : undefined;

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 py-8 md:py-12 space-y-10 np-page-enter">
      <header class="space-y-4">
        <p class="text-xs text-[var(--np-gold)] font-semibold">
          ${t(lang, 'নূরপথ পাঠ্যক্রম · ৭টি পূর্ণাঙ্গ মডিউল · হানাফি ফিকহ ও সহিহ হাদিস ভিত্তিক', 'NoorPath Curriculum · 7 Complete Modules · Classical Hanafi Fiqh')}
        </p>
        <h1 class="text-3xl md:text-[2.5rem] leading-[1.2] font-bold tracking-tight text-[var(--np-text)]" style="text-wrap: balance;">
          ${t(lang, 'পূর্ণাঙ্গ হানাফি ফিকহ ও নামাজ শিক্ষা কোর্স', 'Complete Hanafi Fiqh & Salah Course')}
        </h1>
        <p class="text-[15px] md:text-base text-[var(--np-text-secondary)] max-w-2xl leading-[1.75]">
          ${t(
            lang,
            'কালেমা ও ঈমান থেকে শুরু করে পবিত্রতা, ওযূ-গোসল-তায়াম্মুম, আযান, নামাজের পূর্ণাঙ্গ মাসায়েল, চিত্রসহ রাকাত-পদ্ধতি, ছোট সূরা, দোয়া এবং রোজা-যাকাত ও শিষ্টাচার—কুরআন, সহিহ হাদিস, বেহেশতি জেওর, ফাতাওয়া আলমগিরি ও রদ্দুল মুহতারের আলোকে।',
            'A self-contained 7-module study book covering Creed, Taharat, Ablution, Azan, complete Salah jurisprudence (with Men vs. Women differences), interactive SVG postures, Duas, Surahs, and daily ethics.'
          )}
        </p>
      </header>

      <section class="np-surface rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="space-y-2.5 flex-1">
          <div class="flex flex-wrap items-baseline justify-between gap-3">
            <span class="text-sm font-semibold text-[var(--np-text)]">${t(lang, 'আপনার অধ্যয়ন অগ্রগতি (অফলাইন সংরক্ষিত)', 'Your Offline Course Progress')}</span>
            <span class="text-sm font-bold text-[var(--np-primary)] tabular-nums">
              ${formatNum(overall.completed, lang)} / ${formatNum(overall.total, lang)} (${formatNum(overall.percent, lang)}%)
            </span>
          </div>
          <div class="w-full h-2 rounded-full bg-[var(--np-surface-muted)] overflow-hidden">
            <div class="h-full bg-[var(--np-primary)] transition-all duration-200" style="width: ${overall.percent}%"></div>
          </div>
          <p class="text-xs text-[var(--np-text-muted)] tabular-nums">
            ${t(
              lang,
              `কুইজ উত্তীর্ণ: ${formatNum(quizStats.modulesPassed, lang)}/${formatNum(quizStats.totalModules, lang)} মডিউল · সেরা স্কোর: ${formatNum(quizStats.totalBest, lang)}/${formatNum(quizStats.totalQuestions, lang)}`,
              `Quizzes passed: ${quizStats.modulesPassed}/${quizStats.totalModules} modules · Best total: ${quizStats.totalBest}/${quizStats.totalQuestions}`
            )}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3 shrink-0">
          ${
            last
              ? `<a href="/course/${last.module.slug}/${last.lesson.slug}" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
                  ${t(lang, 'পড়া চালিয়ে যান', 'Continue Reading')} →
                </a>`
              : `<a href="/course/${COURSE_MODULES[0].slug}/${COURSE_MODULES[0].lessons[0].slug}" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
                  ${t(lang, 'মডিউল ১ শুরু করুন', 'Start Module 1')} →
                </a>`
          }
          <a href="/course/poster" class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
            ${t(lang, 'নামাজের তুলনামূলক পোস্টার', 'Salah Visual Poster')}
          </a>
          ${
            overall.completed > 0 || quizStats.totalBest > 0
              ? `<button type="button" id="course-reset-progress" class="text-xs font-medium text-[var(--np-danger)] hover:underline px-2 py-2 whitespace-nowrap">
                  ${t(lang, 'রিসেট', 'Reset')}
                </button>`
              : ''
          }
        </div>
      </section>

      <div class="divide-y divide-[var(--np-border)] border-t border-b border-[var(--np-border)]">
        ${COURSE_MODULES.map((mod) => {
          const prog = getModuleProgress(mod, state.courseCompletedIds);
          const firstSlug = mod.lessons[0]?.slug ?? '';
          return `
            <article class="py-7 md:py-8 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div class="md:col-span-4 space-y-1.5">
                <p class="text-xs text-[var(--np-text-muted)] tabular-nums">
                  ${t(lang, `মডিউল ${formatNum(mod.number, lang)} · ${formatNum(prog.completed, lang)}/${formatNum(prog.total, lang)} সম্পন্ন`, `Module ${mod.number} · ${prog.completed}/${prog.total} done`)}
                </p>
                <h2 class="text-xl font-bold text-[var(--np-text)] leading-snug">
                  <a href="/course/${mod.slug}/${firstSlug}" class="hover:text-[var(--np-primary)] transition-colors">
                    ${escapeHtml(lang === 'bn' ? mod.titleBn : mod.titleEn)}
                  </a>
                </h2>
                ${mod.arabicTitle ? `<p class="font-arabic text-base text-[var(--np-gold)] text-right md:text-left" dir="rtl">${escapeHtml(mod.arabicTitle)}</p>` : ''}
              </div>
              <div class="md:col-span-8 space-y-4">
                <p class="text-[15px] text-[var(--np-text-secondary)] leading-[1.75]">
                  ${escapeHtml(lang === 'bn' ? mod.summaryBn : mod.summaryEn)}
                </p>
                <ul class="space-y-2">
                  ${mod.lessons
                    .map((lesson) => {
                      const key = makeCourseLessonKey(mod.slug, lesson.slug);
                      const done = state.courseCompletedIds.includes(key);
                      return `
                        <li>
                          <a href="/course/${mod.slug}/${lesson.slug}" class="group flex items-baseline justify-between gap-4 py-1.5 text-sm hover:text-[var(--np-primary)] transition-colors">
                            <span class="flex items-baseline gap-2.5">
                              <span class="text-xs tabular-nums ${done ? 'text-[var(--np-success)] font-bold' : 'text-[var(--np-text-muted)]'}">
                                ${done ? '✓' : `${formatNum(mod.number, lang)}.${formatNum(lesson.number, lang)}`}
                              </span>
                              <span class="font-medium text-[var(--np-text)] group-hover:text-[var(--np-primary)]">
                                ${escapeHtml(lang === 'bn' ? lesson.titleBn : lesson.titleEn)}
                              </span>
                            </span>
                            <span class="text-xs text-[var(--np-text-muted)] whitespace-nowrap shrink-0 group-hover:text-[var(--np-primary)]">${t(lang, 'পড়ুন →', 'Read →')}</span>
                          </a>
                        </li>
                      `;
                    })
                    .join('')}
                </ul>
                <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--np-border)]/70">
                  <p class="text-xs text-[var(--np-text-muted)]">
                    ${escapeHtml(mod.primarySourcesBn.join(' · '))}
                  </p>
                  ${(() => {
                    const qScore = state.courseQuizScores[mod.slug];
                    const qCount = getModuleQuizQuestions(mod.slug).length;
                    return qCount > 0
                      ? `<a href="/course/${mod.slug}/quiz" class="text-xs font-semibold text-[var(--np-primary)] hover:underline whitespace-nowrap tabular-nums">
                          ${
                            qScore
                              ? t(
                                  lang,
                                  `কুইজ (সেরা ${formatNum(qScore.best, lang)}/${formatNum(qScore.total, lang)}) →`,
                                  `Quiz (Best ${qScore.best}/${qScore.total}) →`
                                )
                              : t(lang, `মডিউল কুইজ দিন (${formatNum(qCount, lang)} প্রশ্ন) →`, `Take Quiz (${qCount} Qs) →`)
                          }
                        </a>`
                      : '';
                  })()}
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;

  return {
    html,
    mount(el) {
      recordVisit('/course', 'পূর্ণাঙ্গ হানাফি ফিকহ কোর্স', 'Complete Hanafi Fiqh Course');
      const resetBtn = el.querySelector('#course-reset-progress');
      const onReset = () => {
        resetCourseProgress();
      };
      resetBtn?.addEventListener('click', onReset);
      return () => {
        resetBtn?.removeEventListener('click', onReset);
      };
    },
  };
}

function renderSyllabusList(currentMod: CourseModule, currentLesson: CourseLesson, completedIds: string[], lang: Language): string {
  return COURSE_MODULES.map((mod) => {
    const isModOpen = mod.slug === currentMod.slug;
    return `
      <div class="space-y-1.5">
        <a href="/course/${mod.slug}/${mod.lessons[0].slug}" class="block text-xs font-bold py-1 ${isModOpen ? 'text-[var(--np-primary)]' : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'}">
          ${formatNum(mod.number, lang)}. ${escapeHtml(lang === 'bn' ? mod.titleBn : mod.titleEn)}
        </a>
        <ul class="space-y-1 pl-3 border-l border-[var(--np-border)]">
          ${mod.lessons
            .map((l) => {
              const active = mod.slug === currentMod.slug && l.slug === currentLesson.slug;
              const done = completedIds.includes(makeCourseLessonKey(mod.slug, l.slug));
              return `
                <li>
                  <a href="/course/${mod.slug}/${l.slug}" class="flex items-start gap-1.5 text-xs py-1 leading-snug transition-colors ${active ? 'text-[var(--np-primary)] font-semibold' : 'text-[var(--np-text-muted)] hover:text-[var(--np-text)]'}">
                    <span class="shrink-0 tabular-nums ${done ? 'text-[var(--np-success)]' : ''}">${done ? '✓' : '·'}</span>
                    <span>${escapeHtml(lang === 'bn' ? l.titleBn : l.titleEn)}</span>
                  </a>
                </li>
              `;
            })
            .join('')}
          <li>
            <a href="/course/${mod.slug}/quiz" class="flex items-start gap-1.5 text-xs py-1 leading-snug text-[var(--np-gold)] font-semibold hover:underline">
              <span class="shrink-0">?</span>
              <span>${t(lang, 'মডিউল কুইজ (৫ প্রশ্ন)', 'Module Quiz (5 Qs)')}</span>
            </a>
          </li>
          ${
            mod.slug === 'practical-salah'
              ? `<li>
                  <a href="/course/poster" class="flex items-start gap-1.5 text-xs py-1 leading-snug text-[var(--np-primary)] font-semibold hover:underline">
                    <span class="shrink-0">◫</span>
                    <span>${t(lang, 'তুলনামূলক নামাজ পোস্টার', 'Men vs Women Poster')}</span>
                  </a>
                </li>`
              : ''
          }
        </ul>
      </div>
    `;
  }).join('');
}

export function renderCourseLessonPage(moduleSlug: string, lessonSlug: string | undefined, lang: Language): RenderedPage {
  const found = getCourseLesson(moduleSlug, lessonSlug);
  if (!found) {
    return {
      html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 class="text-2xl font-bold">${t(lang, 'পাঠটি পাওয়া যায়নি', 'Lesson Not Found')}</h1>
        <a href="/course" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'কোর্স সূচিপত্রে ফিরুন', 'Back to Course Index')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  const { module: mod, lesson } = found;
  const state = getState();
  const key = makeCourseLessonKey(mod.slug, lesson.slug);
  const completed = state.courseCompletedIds.includes(key);
  const saved = isBookmarked('course', key);
  const adj = getAdjacentCourseLessons(mod.slug, lesson.slug);
  const overall = getOverallCourseProgress(state.courseCompletedIds);

  const html = `
    <div class="w-full h-1 bg-[var(--np-surface-muted)]">
      <div class="h-full bg-[var(--np-primary)] transition-all duration-200" style="width: ${overall.percent}%"></div>
    </div>

    <div class="w-full max-w-full px-4 md:px-6 py-8 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 np-page-enter">
      <!-- Desktop Sticky Syllabus Rail -->
      <aside class="hidden lg:block lg:col-span-3">
        <div class="sticky top-24 space-y-5 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
          <a href="/course" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--np-primary)] hover:underline">
            ← ${t(lang, 'সকল মডিউল (৭)', 'All Modules (7)')}
          </a>
          <div class="text-xs text-[var(--np-text-muted)] tabular-nums border-b border-[var(--np-border)] pb-3">
            ${t(lang, `মোট অগ্রগতি: ${formatNum(overall.completed, lang)}/${formatNum(overall.total, lang)} (${formatNum(overall.percent, lang)}%)`, `Progress: ${overall.completed}/${overall.total} (${overall.percent}%)`)}
          </div>
          <nav aria-label="${t(lang, 'কোর্স সূচিপত্র', 'Course syllabus')}" class="space-y-4">
            ${renderSyllabusList(mod, lesson, state.courseCompletedIds, lang)}
          </nav>
        </div>
      </aside>

      <!-- Main Editorial Reading Column -->
      <article class="lg:col-span-9 w-full max-w-full space-y-9">
        <!-- Mobile Syllabus Collapsible -->
        <details class="lg:hidden np-surface rounded-xl p-4">
          <summary class="text-xs font-semibold text-[var(--np-primary)] cursor-pointer select-none">
            ${t(lang, `সূচিপত্র দেখুন · মডিউল ${formatNum(mod.number, lang)} (${formatNum(overall.percent, lang)}% সম্পন্ন)`, `Show Syllabus · Module ${mod.number} (${overall.percent}% done)`)}
          </summary>
          <div class="mt-4 pt-3 border-t border-[var(--np-border)] space-y-4">
            <a href="/course" class="inline-block text-xs font-semibold text-[var(--np-primary)] hover:underline">← ${t(lang, 'কোর্স হোমে ফিরুন', 'Course Overview')}</a>
            ${renderSyllabusList(mod, lesson, state.courseCompletedIds, lang)}
          </div>
        </details>

        <header class="space-y-4 border-b border-[var(--np-border)] pb-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="text-xs text-[var(--np-text-muted)] tabular-nums">
              <a href="/course" class="hover:text-[var(--np-primary)]">${t(lang, 'ফিকহ কোর্স', 'Fiqh Course')}</a>
              <span aria-hidden="true"> · </span>
              <span>${t(lang, `মডিউল ${formatNum(mod.number, lang)}: ${escapeHtml(mod.titleBn)}`, `Module ${mod.number}: ${escapeHtml(mod.titleEn)}`)}</span>
              <span aria-hidden="true"> · </span>
              <span>${t(lang, `পাঠ ${formatNum(lesson.number, lang)}`, `Lesson ${lesson.number}`)}</span>
            </p>
            <div class="flex items-center gap-2">
              <button type="button" id="course-bookmark-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--np-border)] text-xs font-semibold hover:border-[var(--np-primary)] whitespace-nowrap ${saved ? 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]' : 'text-[var(--np-text-secondary)]'}">
                ${icons.bookmark(saved)}
                <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'বুকমার্ক', 'Bookmark')}</span>
              </button>
              <button type="button" id="course-complete-btn" aria-pressed="${completed}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${completed ? 'bg-[var(--np-success-soft)] border-[var(--np-success)] text-[var(--np-success)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'}">
                <span>${completed ? '✓' : '○'}</span>
                <span>${completed ? t(lang, 'সম্পন্ন হয়েছে', 'Completed') : t(lang, 'সম্পন্ন চিহ্ন দিন', 'Mark Complete')}</span>
              </button>
            </div>
          </div>

          <h1 class="text-2xl md:text-[2rem] leading-[1.28] font-bold tracking-tight text-[var(--np-text)]" style="text-wrap: balance;">
            ${escapeHtml(lang === 'bn' ? lesson.titleBn : lesson.titleEn)}
          </h1>
          <p class="text-[15px] text-[var(--np-text-secondary)] leading-[1.75]">
            ${escapeHtml(lesson.summaryBn)}
          </p>
        </header>

        <!-- Intro Narrative -->
        <section class="space-y-4">
          ${lesson.introParagraphsBn
            .map((p) => `<p class="text-[15.5px] leading-[1.85] text-[var(--np-text)]">${escapeHtml(p)}</p>`)
            .join('')}
        </section>

        <!-- Interactive SVG Salah Posture Viewer -->
        ${lesson.postureSteps?.length ? `<div id="posture-viewer-root">${renderPostureViewer(lesson.postureSteps, lang)}</div>` : ''}

        <!-- Arabic Scripture Blocks (Kalimas, Duas, Surahs) -->
        ${
          lesson.scriptureBlocks?.length
            ? `<section class="space-y-6">
                ${lesson.scriptureBlocks
                  .map(
                    (blk, i) => `
                    <div class="np-surface rounded-2xl p-5 md:p-6 space-y-4">
                      <div class="flex items-start justify-between gap-4">
                        <div>
                          <h2 class="text-base md:text-lg font-bold text-[var(--np-text)]">${escapeHtml(blk.titleBn)}</h2>
                          ${blk.titleEn && lang === 'en' ? `<p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(blk.titleEn)}</p>` : ''}
                        </div>
                        <button type="button" data-copy-scripture="${i}" class="px-3 py-1.5 rounded-lg border border-[var(--np-border)] text-xs font-medium text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] whitespace-nowrap shrink-0">
                          ${t(lang, 'কপি করুন', 'Copy')}
                        </button>
                      </div>
                      <p class="font-arabic text-2xl md:text-[1.7rem] text-right leading-[2.15] text-[var(--np-primary)] pt-1" dir="rtl">
                        ${escapeHtml(blk.arabic)}
                      </p>
                      <div class="space-y-2 border-t border-[var(--np-border)] pt-3.5 text-[14.5px] leading-[1.75]">
                        <p><strong class="text-[var(--np-text)]">${t(lang, 'উচ্চারণ:', 'Transliteration:')}</strong> <span class="text-[var(--np-text-secondary)]">${escapeHtml(blk.transliterationBn)}</span></p>
                        <p><strong class="text-[var(--np-text)]">${t(lang, 'অর্থ:', 'Meaning:')}</strong> <span class="text-[var(--np-text)]">${escapeHtml(blk.meaningBn)}</span></p>
                        <p class="text-[14px] text-[var(--np-text-secondary)] pt-1"><strong class="text-[var(--np-gold)]">${t(lang, 'তাৎপর্য ও ফজিলত:', 'Virtue & Significance:')}</strong> ${escapeHtml(blk.virtueBn)}</p>
                      </div>
                      <div class="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[var(--np-text-muted)]">
                        <span>${blk.reference ? `${t(lang, 'দলিল:', 'Ref:')} ${escapeHtml(blk.reference)}` : ''}</span>
                        ${blk.linkRoute ? `<a href="${blk.linkRoute}" class="font-semibold text-[var(--np-primary)] hover:underline">${escapeHtml(blk.linkLabelBn ?? t(lang, 'সম্পূর্ণ দেখুন →', 'Open →'))}</a>` : ''}
                      </div>
                    </div>`
                  )
                  .join('')}
              </section>`
            : ''
        }

        <!-- Comparison Tables -->
        ${
          lesson.tables?.length
            ? `<section class="space-y-6">
                ${lesson.tables
                  .map(
                    (tbl) => `
                    <div class="space-y-3">
                      <h2 class="text-lg font-bold text-[var(--np-text)]">${escapeHtml(tbl.titleBn)}</h2>
                      <div class="overflow-x-auto np-surface rounded-2xl">
                        <table class="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr class="border-b border-[var(--np-border)] bg-[var(--np-surface-soft)] text-xs text-[var(--np-text-secondary)]">
                              <th class="p-3.5 font-semibold whitespace-nowrap">${escapeHtml(tbl.col1HeaderBn)}</th>
                              <th class="p-3.5 font-semibold">${escapeHtml(tbl.col2HeaderBn)}</th>
                              <th class="p-3.5 font-semibold">${escapeHtml(tbl.col3HeaderBn)}</th>
                              ${tbl.evidenceHeaderBn ? `<th class="p-3.5 font-semibold whitespace-nowrap">${escapeHtml(tbl.evidenceHeaderBn)}</th>` : ''}
                            </tr>
                          </thead>
                          <tbody class="divide-y divide-[var(--np-border)]">
                            ${tbl.rows
                              .map(
                                (r) => `
                                <tr class="align-top">
                                  <td class="p-3.5 font-semibold text-[var(--np-text)] min-w-[130px]">${escapeHtml(r.aspectBn)}</td>
                                  <td class="p-3.5 text-[var(--np-text-secondary)] leading-relaxed min-w-[180px]">${escapeHtml(r.firstBn)}</td>
                                  <td class="p-3.5 text-[var(--np-text-secondary)] leading-relaxed min-w-[180px]">${escapeHtml(r.secondBn)}</td>
                                  ${tbl.evidenceHeaderBn ? `<td class="p-3.5 text-xs text-[var(--np-text-muted)] min-w-[130px]">${escapeHtml(r.evidenceBn ?? '')}</td>` : ''}
                                </tr>`
                              )
                              .join('')}
                          </tbody>
                        </table>
                      </div>
                    </div>`
                  )
                  .join('')}
              </section>`
            : ''
        }

        <!-- Structured Fiqh Rule Groups -->
        ${
          lesson.ruleGroups?.length
            ? `<section class="space-y-7">
                ${lesson.ruleGroups
                  .map(
                    (grp) => `
                    <div class="space-y-3 border-t border-[var(--np-border)] pt-6">
                      <div class="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 class="text-lg md:text-xl font-bold text-[var(--np-text)]">${escapeHtml(grp.headingBn)}</h2>
                        ${renderRuleToneLabel(grp.tone, lang)}
                      </div>
                      <ul class="space-y-2.5 text-[15px] leading-[1.8] text-[var(--np-text-secondary)] list-disc pl-5 marker:text-[var(--np-gold)]">
                        ${grp.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
                      </ul>
                    </div>`
                  )
                  .join('')}
              </section>`
            : ''
        }

        <!-- Related App Links -->
        ${
          lesson.relatedLinks?.length
            ? `<section class="np-surface-soft rounded-xl p-5 space-y-2.5">
                <p class="text-xs font-semibold text-[var(--np-text-muted)]">${t(lang, 'নূরপথে সম্পর্কিত অংশ', 'Related in NoorPath')}</p>
                <div class="flex flex-wrap gap-x-5 gap-y-2">
                  ${lesson.relatedLinks
                    .map((lnk) => `<a href="${lnk.route}" class="text-sm font-semibold text-[var(--np-primary)] hover:underline">${escapeHtml(lnk.labelBn)} →</a>`)
                    .join('')}
                </div>
              </section>`
            : ''
        }

        <!-- Citations Footer -->
        <footer class="border-t border-[var(--np-border)] pt-5 space-y-2">
          <p class="text-xs font-semibold text-[var(--np-text-muted)]">${t(lang, 'প্রধান তথ্যসূত্র ও ফিকহি গ্রন্থাবলি', 'Primary References & Classical Sources')}</p>
          <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lesson.references.join(' · '))}</p>
          <div id="course-toast" role="status" class="text-xs font-semibold text-[var(--np-primary)] min-h-[18px] pt-1"></div>
        </footer>

        <!-- Prev / Next Lesson Nav -->
        <nav class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-[var(--np-border)] pt-6">
          ${
            adj.prev
              ? `<a href="/course/${adj.prev.module.slug}/${adj.prev.lesson.slug}" class="np-surface rounded-xl px-4 py-3.5 hover:border-[var(--np-primary)] transition-colors flex-1">
                  <span class="block text-xs text-[var(--np-text-muted)]">← ${t(lang, 'পূর্ববর্তী পাঠ', 'Previous Lesson')}</span>
                  <span class="block text-sm font-semibold text-[var(--np-text)] mt-0.5">${escapeHtml(lang === 'bn' ? adj.prev.lesson.titleBn : adj.prev.lesson.titleEn)}</span>
                </a>`
              : `<div class="flex-1"></div>`
          }
          ${
            lesson.number === mod.lessons.length
              ? `<a href="/course/${mod.slug}/quiz" class="np-btn-primary rounded-xl px-4 py-3.5 text-center sm:text-right flex-1 flex flex-col justify-center">
                  <span class="block text-xs opacity-90">${t(lang, 'মডিউল সমাপ্তি', 'End of Module')}</span>
                  <span class="block text-sm font-semibold mt-0.5">${t(lang, `মডিউল ${formatNum(mod.number, lang)} কুইজ দিন →`, `Take Module ${mod.number} Quiz →`)}</span>
                </a>`
              : adj.next
                ? `<a href="/course/${adj.next.module.slug}/${adj.next.lesson.slug}" class="np-surface rounded-xl px-4 py-3.5 hover:border-[var(--np-primary)] transition-colors text-right flex-1">
                    <span class="block text-xs text-[var(--np-text-muted)]">${t(lang, 'পরবর্তী পাঠ', 'Next Lesson')} →</span>
                    <span class="block text-sm font-semibold text-[var(--np-text)] mt-0.5">${escapeHtml(lang === 'bn' ? adj.next.lesson.titleBn : adj.next.lesson.titleEn)}</span>
                  </a>`
                : `<a href="/course" class="np-surface rounded-xl px-4 py-3.5 hover:border-[var(--np-primary)] transition-colors text-right flex-1">
                    <span class="block text-xs text-[var(--np-text-muted)]">${t(lang, 'কোর্স সমাপ্তি', 'End of Course')}</span>
                    <span class="block text-sm font-semibold text-[var(--np-primary)] mt-0.5">${t(lang, 'সকল মডিউলে ফিরুন →', 'Back to Overview →')}</span>
                  </a>`
          }
        </nav>
      </article>
    </div>
  `;

  return {
    html,
    mount(el) {
      recordCourseLastLesson(mod.slug, lesson.slug);
      recordVisit(`/course/${mod.slug}/${lesson.slug}`, lesson.titleBn, lesson.titleEn);

      const toastEl = el.querySelector('#course-toast');
      const showToast = (msg: string) => {
        if (!toastEl) return;
        toastEl.textContent = msg;
        window.setTimeout(() => {
          if (toastEl.textContent === msg) toastEl.textContent = '';
        }, 2500);
      };

      const bmBtn = el.querySelector('#course-bookmark-btn');
      const onBm = () => {
        const added = toggleBookmark({
          type: 'course',
          key,
          titleBn: lesson.titleBn,
          titleEn: lesson.titleEn,
          subtitle: mod.titleBn,
          route: `/course/${mod.slug}/${lesson.slug}`,
        });
        showToast(added ? t(lang, 'বুকমার্কে সংরক্ষিত হয়েছে।', 'Added to bookmarks.') : t(lang, 'বুকমার্ক থেকে সরানো হয়েছে।', 'Removed from bookmarks.'));
      };
      bmBtn?.addEventListener('click', onBm);

      const completeBtn = el.querySelector('#course-complete-btn');
      const onComplete = () => {
        const nowDone = toggleCourseLessonCompleted(key);
        showToast(nowDone ? t(lang, 'পাঠটি সম্পন্ন হিসেবে চিহ্নিত হয়েছে।', 'Marked as completed.') : t(lang, 'সম্পন্ন চিহ্ন সরানো হয়েছে।', 'Completion cleared.'));
      };
      completeBtn?.addEventListener('click', onComplete);

      const bindPostureEvents = () => {
        const root = el.querySelector('#posture-viewer-root');
        if (!root || !lesson.postureSteps) return;
        const rerender = () => {
          root.innerHTML = renderPostureViewer(lesson.postureSteps!, lang);
          bindPostureEvents();
        };
        root.querySelectorAll('[data-posture-gender]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const g = btn.getAttribute('data-posture-gender');
            if (g === 'male' || g === 'female') {
              postureGender = g;
              rerender();
            }
          });
        });
        root.querySelectorAll('[data-posture-step]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-posture-step'));
            if (!Number.isNaN(idx)) {
              activePostureIndex = idx;
              rerender();
            }
          });
        });
        root.querySelector('#posture-prev-btn')?.addEventListener('click', () => {
          if (activePostureIndex > 0) {
            activePostureIndex -= 1;
            rerender();
          }
        });
        root.querySelector('#posture-next-btn')?.addEventListener('click', () => {
          if (lesson.postureSteps && activePostureIndex < lesson.postureSteps.length - 1) {
            activePostureIndex += 1;
            rerender();
          }
        });
      };
      bindPostureEvents();

      const onCopy = (e: Event) => {
        const btn = (e.target as HTMLElement | null)?.closest('[data-copy-scripture]');
        if (!btn || !lesson.scriptureBlocks) return;
        const idx = Number(btn.getAttribute('data-copy-scripture'));
        const blk = lesson.scriptureBlocks[idx];
        if (!blk) return;
        const payload = `${blk.titleBn}\n${blk.arabic}\n${blk.transliterationBn}\nঅর্থ: ${blk.meaningBn}${blk.reference ? `\nসূত্র: ${blk.reference}` : ''}`;
        copyText(payload).then((ok) => {
          showToast(ok ? t(lang, 'আরবি, উচ্চারণ ও অর্থ কপি হয়েছে।', 'Copied to clipboard.') : t(lang, 'কপি করা যায়নি।', 'Copy unavailable.'));
        });
      };
      el.addEventListener('click', onCopy);

      return () => {
        bmBtn?.removeEventListener('click', onBm);
        completeBtn?.removeEventListener('click', onComplete);
        el.removeEventListener('click', onCopy);
      };
    },
  };
}
