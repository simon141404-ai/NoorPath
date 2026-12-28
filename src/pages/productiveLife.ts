import { icons } from '../components/icons';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { createEmptyDay30Item, getState, recordVisit, resetDay30Plan, toggleDay30Check } from '../core/store';
import { DAY30_CHECK_KEYS, DAY30_DAILY_PROMPTS, PRODUCTIVE_PILLARS } from '../data/productiveLifeData';
import type { Day30CheckItem, Language } from '../types';

let activeProdTab = 'planner30';
let selectedDay = 1;

export function renderProductiveLifePage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  recordVisit('/productive-life', 'ইসলামিক প্রোডাক্টিভ লাইফ ও ৩০ দিনের প্ল্যান', 'Islamic Productive Life & 30-Day Plan');
  const { day30Plan } = getState();

  const totalPossible = 30 * DAY30_CHECK_KEYS.length;
  let totalDone = 0;
  for (let d = 1; d <= 30; d++) {
    const row = day30Plan[d];
    if (!row) continue;
    for (const ck of DAY30_CHECK_KEYS) {
      if (row[ck.key]) totalDone++;
    }
  }
  const overallPercent = Math.round((totalDone / totalPossible) * 100);

  const weekSummary = [1, 2, 3, 4].map((w) => {
    const start = (w - 1) * 7 + 1;
    const end = w === 4 ? 30 : w * 7;
    const daysCount = end - start + 1;
    let done = 0;
    for (let d = start; d <= end; d++) {
      const row = day30Plan[d];
      if (!row) continue;
      for (const ck of DAY30_CHECK_KEYS) {
        if (row[ck.key]) done++;
      }
    }
    return { week: w, start, end, done, max: daysCount * DAY30_CHECK_KEYS.length, pct: Math.round((done / (daysCount * DAY30_CHECK_KEYS.length)) * 100) };
  });

  const activeDayRow: Day30CheckItem = day30Plan[selectedDay] ?? createEmptyDay30Item();
  const dayDoneCount = DAY30_CHECK_KEYS.filter((ck) => activeDayRow[ck.key]).length;
  const dayPct = Math.round((dayDoneCount / DAY30_CHECK_KEYS.length) * 100);

  const renderPlannerBody = () => `
    <div class="space-y-6">
      <!-- Overall & Weekly Progress -->
      <section class="np-surface rounded-2xl p-6 space-y-4">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="text-lg font-bold">${t(lang, '৩০ দিনের আত্মউন্নয়ন অগ্রগতি', '30-Day Transformation Progress')}</h2>
            <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'প্রতিদিনের আমল টিক চিহ্ন দিয়ে সম্পন্ন করুন; সব তথ্য এই ডিভাইসেই নিরাপদে সংরক্ষিত থাকে।', 'Check off daily practices — saved privately on your device.')}</p>
          </div>
          <div class="text-right tabular-nums">
            <div class="text-3xl font-bold text-[var(--np-primary)]">${localizeNumber(overallPercent, lang)}%</div>
            <div class="text-xs text-[var(--np-text-muted)]">${localizeNumber(totalDone, lang)} / ${localizeNumber(totalPossible, lang)}</div>
          </div>
        </div>
        <div class="h-2.5 w-full rounded-full bg-[var(--np-surface-muted)] overflow-hidden">
          <div class="h-full bg-[var(--np-primary)] transition-all duration-300" style="width:${overallPercent}%"></div>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          ${weekSummary
            .map(
              (wk) => `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-3">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold">${t(lang, `সপ্তাহ ${localizeNumber(wk.week, lang)}`, `Week ${wk.week}`)}</span>
                  <span class="text-[var(--np-primary)] font-bold tabular-nums">${localizeNumber(wk.pct, lang)}%</span>
                </div>
                <div class="text-[11px] text-[var(--np-text-muted)] mt-0.5">${t(lang, `দিন ${localizeNumber(wk.start, lang)}-${localizeNumber(wk.end, lang)}`, `Days ${wk.start}-${wk.end}`)}</div>
                <div class="mt-2 h-1.5 w-full rounded-full bg-[var(--np-surface)] overflow-hidden">
                  <div class="h-full bg-[var(--np-gold)]" style="width:${wk.pct}%"></div>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </section>

      <!-- Day Selector Grid -->
      <section class="np-surface rounded-2xl p-5 space-y-4">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold">${t(lang, 'দিন নির্বাচন করুন (১ — ৩০)', 'Select Day (1–30)')}</h3>
          <button type="button" id="btn-reset-30d" class="text-xs text-[var(--np-danger)] hover:underline">${t(lang, 'প্ল্যান রিসেট', 'Reset Plan')}</button>
        </div>
        <div class="grid grid-cols-6 sm:grid-cols-10 gap-2">
          ${Array.from({ length: 30 }, (_, i) => i + 1)
            .map((d) => {
              const row = day30Plan[d];
              const doneCnt = row ? DAY30_CHECK_KEYS.filter((c) => row[c.key]).length : 0;
              const isSelected = d === selectedDay;
              const isComplete = doneCnt === DAY30_CHECK_KEYS.length;
              return `<button type="button" data-select-day="${d}" class="h-10 rounded-lg text-xs font-bold border transition-colors tabular-nums ${
                isSelected
                  ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]'
                  : isComplete
                    ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                    : doneCnt > 0
                      ? 'bg-[var(--np-gold-soft)] border-[var(--np-gold)]/50 text-[var(--np-gold)]'
                      : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
              }">${localizeNumber(d, lang)}</button>`;
            })
            .join('')}
        </div>
      </section>

      <!-- Active Day Checklist -->
      <section class="np-surface rounded-2xl p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--np-border)] pb-3">
          <div>
            <div class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, `দিন ${localizeNumber(selectedDay, lang)} / ৩০`, `Day ${selectedDay} of 30`)}</div>
            <h3 class="text-lg font-bold text-[var(--np-text)] mt-0.5">${escapeHtml(DAY30_DAILY_PROMPTS[selectedDay - 1] ?? '')}</h3>
          </div>
          <span class="text-sm font-bold text-[var(--np-primary)] tabular-nums">${localizeNumber(dayDoneCount, lang)}/${localizeNumber(DAY30_CHECK_KEYS.length, lang)} (${localizeNumber(dayPct, lang)}%)</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          ${DAY30_CHECK_KEYS.map((item) => {
            const checked = activeDayRow[item.key];
            return `<button type="button" data-d30-toggle="${selectedDay}::${item.key}" aria-pressed="${checked}" class="min-h-[46px] px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center gap-2.5 text-left transition-colors ${
              checked
                ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
            }">
              <span class="h-4 w-4 rounded border flex items-center justify-center shrink-0 ${checked ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border-strong)]'}">${checked ? icons.check : ''}</span>
              <span>${t(lang, item.bn, item.en)}</span>
            </button>`;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  const activePillar = PRODUCTIVE_PILLARS.find((p) => p.id === activeProdTab);
  const bodyHtml =
    activeProdTab === 'planner30' || !activePillar
      ? renderPlannerBody()
      : `<article class="np-surface rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? activePillar.titleBn : activePillar.titleEn)}</h2>
            <p class="text-sm text-[var(--np-text-secondary)] mt-2 leading-relaxed">${escapeHtml(lang === 'bn' ? activePillar.introBn : activePillar.introEn)}</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${activePillar.items
              .map(
                (it) => `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-5 space-y-1.5">
                  <h3 class="text-sm font-bold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? it.headingBn : it.headingEn)}</h3>
                  <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? it.detailBn : it.detailEn)}</p>
                  ${it.ref ? `<p class="text-[11px] text-[var(--np-text-muted)] pt-1">${escapeHtml(it.ref)}</p>` : ''}
                </div>`
              )
              .join('')}
          </div>
        </article>`;

  const html = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="space-y-2 max-w-3xl">
        <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'ইসলামিক প্রোডাক্টিভ লাইফ · ব্যক্তিগত, পারিবারিক ও পেশাগত গাইড', 'Islamic Productive Life · Holistic Guide')}</p>
        <h1 class="text-2xl sm:text-4xl font-bold text-[var(--np-text)]">${t(lang, 'একজন আদর্শ মুসলিমের পূর্ণাঙ্গ জীবনব্যবস্থা', 'Complete Islamic Productive Life System')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">
          ${t(lang, 'দৈনন্দিন রুটিন, সময়ের সঠিক ব্যবহার, জ্ঞান অর্জন, হালাল উপার্জন, পরিবার, আত্মশুদ্ধি, স্বাস্থ্য ও ইন্টারঅ্যাক্টিভ ৩০ দিনের আত্মউন্নয়ন পরিকল্পনা।', 'Daily Sunnah routines, time mastery, lifelong learning, halal career, family harmony, character growth, health, and interactive 30-day planner.')}
        </p>
      </header>

      <div class="flex flex-wrap gap-1.5" role="tablist">
        <button type="button" role="tab" aria-selected="${activeProdTab === 'planner30'}" data-prod-tab="planner30" class="px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap ${activeProdTab === 'planner30' ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)]'}">
          ${t(lang, '৩০ দিনের প্ল্যান', '30-Day Plan')} (${localizeNumber(overallPercent, lang)}%)
        </button>
        ${PRODUCTIVE_PILLARS.map(
          (p) => `<button type="button" role="tab" aria-selected="${activeProdTab === p.id}" data-prod-tab="${p.id}" class="px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap ${activeProdTab === p.id ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)]'}">
            ${t(lang, p.labelBn, p.labelEn)}
          </button>`
        ).join('')}
      </div>

      ${bodyHtml}
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      let confirmReset = false;
      el.addEventListener('click', (e) => {
        const target = e.target as HTMLElement | null;
        const tabBtn = target?.closest('[data-prod-tab]') as HTMLElement | null;
        if (tabBtn?.dataset.prodTab) {
          activeProdTab = tabBtn.dataset.prodTab;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }
        const dayBtn = target?.closest('[data-select-day]') as HTMLElement | null;
        if (dayBtn?.dataset.selectDay) {
          selectedDay = Number(dayBtn.dataset.selectDay) || 1;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }
        const chkBtn = target?.closest('[data-d30-toggle]') as HTMLElement | null;
        if (chkBtn?.dataset.d30Toggle) {
          const [dStr, key] = chkBtn.dataset.d30Toggle.split('::');
          toggleDay30Check(Number(dStr), key as keyof Day30CheckItem);
          return;
        }
        if (target?.closest('#btn-reset-30d')) {
          const btn = target.closest('#btn-reset-30d') as HTMLButtonElement;
          if (!confirmReset) {
            confirmReset = true;
            btn.textContent = t(lang, 'নিশ্চিত করতে আবার ক্লিক করুন', 'Click again to reset');
            return;
          }
          resetDay30Plan();
        }
      });
      return () => {};
    },
  };
}
