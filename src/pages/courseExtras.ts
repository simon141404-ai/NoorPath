import { renderSalahPostureSvg } from '../components/salahPostureSvg';
import { localizeNumber } from '../core/calculations';
import { COURSE_MODULES, getCourseLesson, getCourseModule } from '../core/courseService';
import { escapeHtml, t } from '../core/i18n';
import { getState, recordCourseQuizScore, recordVisit } from '../core/store';
import { getModuleQuizQuestions } from '../data/course/courseQuizzes';
import type { CourseQuizQuestion, Language } from '../types';

export interface RenderedPage {
  html: string;
  mount: (el: HTMLElement) => (() => void) | void;
}

function fmt(n: number, lang: Language): string {
  return lang === 'bn' ? localizeNumber(n, 'bn') : String(n);
}

interface QuizSession {
  moduleSlug: string;
  answers: Record<number, number>;
  submitted: boolean;
}

const activeSessions = new Map<string, QuizSession>();

function getSession(moduleSlug: string): QuizSession {
  const existing = activeSessions.get(moduleSlug);
  if (existing && existing.moduleSlug === moduleSlug) return existing;
  const fresh: QuizSession = { moduleSlug, answers: {}, submitted: false };
  activeSessions.set(moduleSlug, fresh);
  return fresh;
}

function renderQuestionCard(
  q: CourseQuizQuestion,
  idx: number,
  selected: number | undefined,
  submitted: boolean,
  lang: Language
): string {
  const answered = selected !== undefined;
  const isCorrect = selected === q.correctIndex;

  return `
    <article class="np-surface rounded-2xl p-5 md:p-6 space-y-4" data-quiz-question="${idx}">
      <div class="flex items-start justify-between gap-4">
        <div class="space-y-1">
          <p class="text-xs font-semibold text-[var(--np-gold)] tabular-nums">
            ${t(lang, `প্রশ্ন ${fmt(idx + 1, lang)}`, `Question ${idx + 1}`)}
          </p>
          <h2 class="text-base md:text-lg font-bold text-[var(--np-text)] leading-snug">
            ${escapeHtml(lang === 'bn' ? q.questionBn : q.questionEn)}
          </h2>
          ${lang === 'en' ? `<p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(q.questionBn)}</p>` : ''}
        </div>
        ${
          answered
            ? `<span class="text-xs font-semibold shrink-0 whitespace-nowrap ${isCorrect ? 'text-[var(--np-success)]' : 'text-[var(--np-danger)]'}">
                ${isCorrect ? t(lang, '✓ সঠিক', '✓ Correct') : t(lang, '✕ ভুল', '✕ Incorrect')}
              </span>`
            : ''
        }
      </div>

      <div class="space-y-2.5" role="radiogroup" aria-label="${escapeHtml(q.questionBn)}">
        ${q.optionsBn
          .map((opt, optIdx) => {
            const isPicked = selected === optIdx;
            const isRightOpt = optIdx === q.correctIndex;
            let cls =
              'border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text)] hover:border-[var(--np-primary)]';
            if (answered) {
              if (isRightOpt) {
                cls =
                  'border-[var(--np-success)] bg-[var(--np-success-soft)] text-[var(--np-text)] font-semibold';
              } else if (isPicked && !isRightOpt) {
                cls =
                  'border-[var(--np-danger)] bg-[var(--np-danger-soft)] text-[var(--np-text)]';
              } else {
                cls =
                  'border-[var(--np-border)] bg-[var(--np-surface-soft)] text-[var(--np-text-muted)] opacity-80';
              }
            }
            const letter = ['ক', 'খ', 'গ', 'ঘ'][optIdx] ?? String(optIdx + 1);
            return `
              <button
                type="button"
                data-quiz-pick="${idx}:${optIdx}"
                aria-pressed="${isPicked}"
                ${answered || submitted ? 'disabled' : ''}
                class="w-full text-left px-4 py-3 rounded-xl border text-sm md:text-[15px] leading-relaxed flex items-start gap-3 transition-colors disabled:cursor-default ${cls}"
              >
                <span class="w-6 h-6 rounded-md border border-current/25 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 tabular-nums">${letter}</span>
                <span class="flex-1">${escapeHtml(opt)}</span>
                ${
                  answered && isRightOpt
                    ? `<span class="text-xs font-bold text-[var(--np-success)] shrink-0">✓</span>`
                    : answered && isPicked && !isRightOpt
                      ? `<span class="text-xs font-bold text-[var(--np-danger)] shrink-0">✕</span>`
                      : ''
                }
              </button>`;
          })
          .join('')}
      </div>

      ${
        answered
          ? `<div class="rounded-xl p-4 border ${isCorrect ? 'border-[var(--np-success)]/40 bg-[var(--np-success-soft)]' : 'border-[var(--np-gold)]/40 bg-[var(--np-gold-soft)]'} space-y-1.5">
              <p class="text-xs font-semibold ${isCorrect ? 'text-[var(--np-success)]' : 'text-[var(--np-gold)]'}">
                ${isCorrect ? t(lang, 'সঠিক উত্তর! ফিকহি ব্যাখ্যা:', 'Correct! Fiqh Explanation:') : t(lang, 'সঠিক উত্তর ও ফিকহি ব্যাখ্যা:', 'Correct Answer & Fiqh Feedback:')}
              </p>
              <p class="text-sm text-[var(--np-text)] leading-[1.75]">${escapeHtml(q.explanationBn)}</p>
              <p class="text-xs text-[var(--np-text-muted)] pt-0.5">${t(lang, 'তথ্যসূত্র:', 'Reference:')} ${escapeHtml(q.reference)}</p>
            </div>`
          : ''
      }
    </article>
  `;
}

export function renderCourseQuizPage(moduleSlug: string, lang: Language): RenderedPage {
  const mod = getCourseModule(moduleSlug);
  const questions = getModuleQuizQuestions(moduleSlug);

  if (!mod || questions.length === 0) {
    return {
      html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 class="text-2xl font-bold">${t(lang, 'কুইজ পাওয়া যায়নি', 'Quiz Not Found')}</h1>
        <a href="/course" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'কোর্সে ফিরে যান', 'Back to Course')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  const state = getState();
  const prevScore = state.courseQuizScores[mod.slug];
  const modIdx = COURSE_MODULES.findIndex((m) => m.slug === mod.slug);
  const nextMod = modIdx >= 0 && modIdx < COURSE_MODULES.length - 1 ? COURSE_MODULES[modIdx + 1] : null;
  const session = getSession(mod.slug);

  const buildBody = (): string => {
    const answeredCount = Object.keys(session.answers).length;
    const score = questions.reduce(
      (sum, q, i) => sum + (session.answers[i] === q.correctIndex ? 1 : 0),
      0
    );
    const allAnswered = answeredCount === questions.length;
    const pct = Math.round((score / questions.length) * 100);
    const passed = score >= Math.ceil(questions.length * 0.6);

    return `
      <div class="space-y-6">
        <div class="np-surface rounded-2xl p-4 md:p-5 flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-0.5">
            <p class="text-xs text-[var(--np-text-muted)] tabular-nums">
              ${t(lang, `উত্তর দেওয়া হয়েছে: ${fmt(answeredCount, lang)} / ${fmt(questions.length, lang)}`, `Answered: ${answeredCount} / ${questions.length}`)}
              ${prevScore ? ` · ${t(lang, `সেরা স্কোর: ${fmt(prevScore.best, lang)}/${fmt(prevScore.total, lang)}`, `Best: ${prevScore.best}/${prevScore.total}`)}` : ''}
            </p>
            <div class="w-48 sm:w-64 h-1.5 rounded-full bg-[var(--np-surface-muted)] overflow-hidden mt-1.5">
              <div class="h-full bg-[var(--np-primary)] transition-all duration-200" style="width:${Math.round((answeredCount / questions.length) * 100)}%"></div>
            </div>
          </div>
          <div class="flex items-center gap-3">
            ${
              answeredCount > 0
                ? `<span class="text-sm font-bold text-[var(--np-primary)] tabular-nums">${t(lang, `স্কোর: ${fmt(score, lang)}/${fmt(questions.length, lang)}`, `Score: ${score}/${questions.length}`)}</span>`
                : ''
            }
            ${
              answeredCount > 0
                ? `<button type="button" id="quiz-retake-btn" class="np-btn-secondary px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap">
                    ${t(lang, 'পুনরায় চেষ্টা', 'Retake')}
                  </button>`
                : ''
            }
          </div>
        </div>

        <div class="space-y-5">
          ${questions
            .map((q, i) => renderQuestionCard(q, i, session.answers[i], session.submitted, lang))
            .join('')}
        </div>

        ${
          allAnswered
            ? `<section id="quiz-summary" class="np-surface rounded-2xl p-6 md:p-7 space-y-4 border ${passed ? 'border-[var(--np-success)]/50' : 'border-[var(--np-gold)]/50'}">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="space-y-1">
                    <p class="text-xs font-semibold ${passed ? 'text-[var(--np-success)]' : 'text-[var(--np-gold)]'}">
                      ${passed ? t(lang, 'মাশাআল্লাহ! কুইজ সম্পন্ন হয়েছে', 'MashaAllah! Module Quiz Passed') : t(lang, 'কুইজ সম্পন্ন — আবার অনুশীলন করুন', 'Quiz Complete — Review & Try Again')}
                    </p>
                    <h2 class="text-2xl font-bold text-[var(--np-text)] tabular-nums">
                      ${fmt(score, lang)} / ${fmt(questions.length, lang)} (${fmt(pct, lang)}%)
                    </h2>
                    <p class="text-sm text-[var(--np-text-secondary)]">
                      ${
                        passed
                          ? t(lang, 'আপনার ফলাফল অফলাইনে সংরক্ষিত হয়েছে। চাইলে পরবর্তী মডিউলে এগিয়ে যেতে পারেন।', 'Your score is saved privately on this device. You are ready for the next module.')
                          : t(lang, 'উপরের ফিকহি ব্যাখ্যা ও রেফারেন্সগুলো পড়ে পুনরায় চেষ্টা করুন।', 'Review the Hadith and Fiqh notes above and retake to strengthen recall.')
                      }
                    </p>
                  </div>
                  <div class="flex flex-wrap items-center gap-3 shrink-0">
                    <button type="button" id="quiz-retake-bottom" class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
                      ${t(lang, 'আবার দিন', 'Retake Quiz')}
                    </button>
                    ${
                      nextMod
                        ? `<a href="/course/${nextMod.slug}/${nextMod.lessons[0].slug}" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
                            ${t(lang, `মডিউল ${fmt(nextMod.number, lang)} শুরু →`, `Start Module ${nextMod.number} →`)}
                          </a>`
                        : `<a href="/course" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
                            ${t(lang, 'কোর্স হোমে ফিরুন →', 'Back to Course →')}
                          </a>`
                    }
                  </div>
                </div>
              </section>`
            : ''
        }
      </div>
    `;
  };

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 py-8 md:py-12 space-y-8 np-page-enter">
      <header class="space-y-3 border-b border-[var(--np-border)] pb-6">
        <p class="text-xs text-[var(--np-text-muted)]">
          <a href="/course" class="hover:text-[var(--np-primary)]">${t(lang, 'ফিকহ কোর্স', 'Fiqh Course')}</a>
          <span aria-hidden="true"> · </span>
          <a href="/course/${mod.slug}/${mod.lessons[0].slug}" class="hover:text-[var(--np-primary)]">${t(lang, `মডিউল ${fmt(mod.number, lang)}`, `Module ${mod.number}`)}</a>
          <span aria-hidden="true"> · </span>
          <span class="text-[var(--np-gold)] font-semibold">${t(lang, 'মডিউল কুইজ', 'Module Quiz')}</span>
        </p>
        <h1 class="text-2xl md:text-[2rem] font-bold leading-snug text-[var(--np-text)]" style="text-wrap: balance;">
          ${t(lang, `মডিউল ${fmt(mod.number, lang)} কুইজ: ${escapeHtml(mod.titleBn)}`, `Module ${mod.number} Quiz: ${escapeHtml(mod.titleEn)}`)}
        </h1>
        <p class="text-sm md:text-[15px] text-[var(--np-text-secondary)] leading-relaxed">
          ${t(
            lang,
            'প্রতিটি প্রশ্নের উত্তর দিলে তাৎক্ষণিকভাবে সহিহ হাদিস ও হানাফি ফিকহ ভিত্তিক ব্যাখ্যা ও তথ্যসূত্র দেখতে পাবেন।',
            'Select an option to receive immediate Hadith and Hanafi Fiqh feedback with classical references.'
          )}
        </p>
      </header>

      <div id="quiz-body-root">${buildBody()}</div>

      <footer class="pt-4 border-t border-[var(--np-border)] flex flex-wrap items-center justify-between gap-3 text-xs">
        <a href="/course/${mod.slug}/${mod.lessons[mod.lessons.length - 1].slug}" class="font-semibold text-[var(--np-primary)] hover:underline">
          ← ${t(lang, 'মডিউলের শেষ পাঠে ফিরুন', 'Back to Last Lesson')}
        </a>
        <a href="/course" class="text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">
          ${t(lang, 'সকল মডিউল দেখুন', 'View All Modules')} →
        </a>
      </footer>
    </div>
  `;

  return {
    html,
    mount(el) {
      recordVisit(`/course/${mod.slug}/quiz`, `কুইজ: ${mod.titleBn}`, `Quiz: ${mod.titleEn}`);

      const bind = () => {
        const root = el.querySelector('#quiz-body-root');
        if (!root) return;

        root.querySelectorAll('[data-quiz-pick]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const raw = btn.getAttribute('data-quiz-pick') ?? '';
            const [qStr, oStr] = raw.split(':');
            const qIdx = Number(qStr);
            const oIdx = Number(oStr);
            if (Number.isNaN(qIdx) || Number.isNaN(oIdx)) return;
            if (session.answers[qIdx] !== undefined) return;
            session.answers[qIdx] = oIdx;

            if (Object.keys(session.answers).length === questions.length && !session.submitted) {
              session.submitted = true;
              const finalScore = questions.reduce(
                (sum, q, i) => sum + (session.answers[i] === q.correctIndex ? 1 : 0),
                0
              );
              recordCourseQuizScore(mod.slug, finalScore, questions.length);
              return;
            }
            root.innerHTML = buildBody();
            bind();
          });
        });

        const handleRetake = () => {
          session.answers = {};
          session.submitted = false;
          root.innerHTML = buildBody();
          bind();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        root.querySelector('#quiz-retake-btn')?.addEventListener('click', handleRetake);
        root.querySelector('#quiz-retake-bottom')?.addEventListener('click', handleRetake);
      };

      bind();
    },
  };
}

export function renderSalahPosterPage(lang: Language): RenderedPage {
  const postureLesson = getCourseLesson('practical-salah', 'step-by-step-postures')?.lesson;
  const steps = postureLesson?.postureSteps ?? [];

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 py-8 md:py-12 space-y-8 np-page-enter">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[var(--np-border)] pb-6">
        <div class="space-y-2.5 max-w-3xl">
          <p class="text-xs text-[var(--np-gold)] font-semibold print:hidden">
            <a href="/course" class="hover:underline">${t(lang, 'ফিকহ কোর্স', 'Fiqh Course')}</a>
            <span aria-hidden="true"> · </span>
            <span>${t(lang, 'তুলনামূলক ভিজ্যুয়াল পোস্টার (হানাফি মাজহাব)', 'Side-by-Side Visual Poster (Hanafi)')}</span>
          </p>
          <h1 class="text-2xl md:text-[2.25rem] font-bold leading-[1.2] text-[var(--np-text)]" style="text-wrap: balance;">
            ${t(lang, 'পুরুষ ও নারীর নামাজের তুলনামূলক চিত্র (৮ ধাপ)', 'Men vs. Women Salah Posture Poster (8 Steps)')}
          </h1>
          <p class="text-sm md:text-[15px] text-[var(--np-text-secondary)] leading-[1.75]">
            ${t(
              lang,
              'হানাফি ফিকহ ও প্রামাণ্য হাদিস দলিল অনুযায়ী তাকবিরে তাহরিমা থেকে সালাম পর্যন্ত প্রতিটি ধাপে পুরুষ ও নারীর ভঙ্গি, সঠিক নিয়ম ও চিত্রশিল্পীর ভিজ্যুয়াল বর্ণনা পাশাপাশি প্রদর্শিত।',
              'Side-by-side Hanafi posture comparison from Takbir-e-Tahrimah to Salam with authentic citations, clear instructions, and illustrator notes.'
            )}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3 shrink-0 print:hidden">
          <a href="/course/practical-salah/step-by-step-postures" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap">
            ${t(lang, 'স্টেপার ভিউ', 'Stepper View')}
          </a>
          <button type="button" id="poster-print-btn" class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap">
            ${t(lang, 'প্রিন্ট / PDF সংরক্ষণ', 'Print / Save PDF')}
          </button>
        </div>
      </header>

      <div class="space-y-6">
        ${steps
          .map(
            (step) => `
            <article class="np-surface rounded-2xl p-5 md:p-6 space-y-5 break-inside-avoid">
              <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--np-border)] pb-3">
                <h2 class="text-lg md:text-xl font-bold text-[var(--np-text)]">
                  <span class="text-[var(--np-gold)] tabular-nums mr-1.5">${fmt(step.stepNumber, lang)}.</span>
                  ${escapeHtml(lang === 'bn' ? step.titleBn : `${step.titleEn} — ${step.titleBn}`)}
                </h2>
                ${step.reference ? `<span class="text-xs text-[var(--np-text-muted)]">${escapeHtml(step.reference)}</span>` : ''}
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                <!-- Male Column -->
                <div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-4 flex flex-col gap-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-[var(--np-primary)]">${t(lang, 'পুরুষ পদ্ধতি (হানাফি)', 'Men (Hanafi)')}</span>
                    <span class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'প্রশস্ত ও সমান্তরাল', 'Expansive & level')}</span>
                  </div>
                  <div class="bg-[var(--np-surface)] rounded-lg p-3 border border-[var(--np-border)]">
                    ${renderSalahPostureSvg(step.key, 'male')}
                  </div>
                  <p class="text-sm leading-[1.7] text-[var(--np-text)]">${escapeHtml(step.maleInstructionBn)}</p>
                  <details class="mt-auto text-xs text-[var(--np-text-secondary)]">
                    <summary class="cursor-pointer font-semibold text-[var(--np-gold)] select-none">${t(lang, 'ইলাস্ট্রেটর বর্ণনা', 'Illustrator note')}</summary>
                    <p class="mt-1.5 leading-relaxed">${escapeHtml(step.illustratorNoteMaleBn)}</p>
                  </details>
                </div>

                <!-- Female Column -->
                <div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-4 flex flex-col gap-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-[var(--np-primary)]">${t(lang, 'নারী পদ্ধতি (হানাফি)', 'Women (Hanafi)')}</span>
                    <span class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'সতর ও শালীনতা', 'Compact & modest')}</span>
                  </div>
                  <div class="bg-[var(--np-surface)] rounded-lg p-3 border border-[var(--np-border)]">
                    ${renderSalahPostureSvg(step.key, 'female')}
                  </div>
                  <p class="text-sm leading-[1.7] text-[var(--np-text)]">${escapeHtml(step.femaleInstructionBn)}</p>
                  <details class="mt-auto text-xs text-[var(--np-text-secondary)]">
                    <summary class="cursor-pointer font-semibold text-[var(--np-gold)] select-none">${t(lang, 'ইলাস্ট্রেটর বর্ণনা', 'Illustrator note')}</summary>
                    <p class="mt-1.5 leading-relaxed">${escapeHtml(step.illustratorNoteFemaleBn)}</p>
                  </details>
                </div>
              </div>

              ${
                step.dua
                  ? `<div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div class="text-xs md:text-sm space-y-0.5">
                        <span class="font-semibold text-[var(--np-text)]">${escapeHtml(step.dua.transliterationBn)}</span>
                        ${step.dua.countBn ? `<span class="text-xs text-[var(--np-text-muted)]"> · ${escapeHtml(step.dua.countBn)}</span>` : ''}
                        <span class="block text-xs text-[var(--np-text-secondary)]">${escapeHtml(step.dua.meaningBn)}</span>
                      </div>
                      <p class="font-arabic text-xl text-[var(--np-primary)] text-right shrink-0" dir="rtl">${escapeHtml(step.dua.arabic)}</p>
                    </div>`
                  : ''
              }
            </article>`
          )
          .join('')}
      </div>

      <footer class="border-t border-[var(--np-border)] pt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--np-text-muted)] print:hidden">
        <span>${t(lang, 'তথ্যসূত্র: সহিহ বুখারি · সহিহ মুসলিম · মুসান্নাফ ইবনে আবি শাইবা · সুনানে বাইহাকি · ফাতাওয়া আলমগিরি · রদ্দুল মুহতার', 'Sources: Sahih Bukhari · Sahih Muslim · Ibn Abi Shaybah · Bayhaqi · Fatawa Alamgiri · Raddul Muhtar')}</span>
        <a href="/course/salah-fiqh/quiz" class="font-semibold text-[var(--np-primary)] hover:underline">
          ${t(lang, 'মডিউল ৫ কুইজ দিন →', 'Take Module 5 Quiz →')}
        </a>
      </footer>
    </div>
  `;

  return {
    html,
    mount(el) {
      recordVisit('/course/poster', 'পুরুষ ও নারীর নামাজের তুলনামূলক চিত্র', 'Men vs Women Salah Visual Poster');
      const printBtn = el.querySelector('#poster-print-btn');
      const onPrint = () => window.print();
      printBtn?.addEventListener('click', onPrint);
      return () => printBtn?.removeEventListener('click', onPrint);
    },
  };
}
