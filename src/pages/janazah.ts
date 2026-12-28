import { icons } from '../components/icons';
import { escapeHtml, t } from '../core/i18n';
import { isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import { JANAZAH_SECTIONS } from '../data/janazahData';
import type { Language } from '../types';

let query = '';

export function renderJanazahPage(lang: Language): {
  html: string;
  mount: (container: HTMLElement) => (() => void) | void;
} {
  recordVisit('/janazah', 'মৃত্যু, জানাজা ও কবর', 'Death, Janazah & Burial');

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'আখিরাত ও জানাজা বিধান', 'Funeral & Afterlife')}</p>
          <h1 class="text-3xl font-bold mt-1 text-[var(--np-text)]">${t(lang, 'মৃত্যু, জানাজা, কাফন-দাফন ও কবর', 'Death, Janazah, Kafan & Burial')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">
            ${t(
              lang,
              'মুমূর্ষু অবস্থায় করণীয়, মৃতের গোসল, কাফন, ৪ তাকবীরের জানাজা নামাজ, দাফন, কবর জিয়ারত ও আখিরাতের বিধান।',
              'Practical step-by-step guidance for end-of-life care, Ghusl, Kafan, Janazah prayer, burial, and grave visitation.'
            )}
          </p>
        </div>
        <div class="relative sm:w-64 shrink-0">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="janazah-search" type="search" value="${escapeHtml(query)}" placeholder="${t(lang, 'বিষয় খুঁজুন...', 'Search...')}"
            class="w-full h-10 pl-10 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)]" />
        </div>
      </header>

      <div class="flex flex-wrap gap-2">
        ${JANAZAH_SECTIONS.map(
          (s) => `<button type="button" data-jump-sec="${s.id}" class="text-xs px-3 py-1.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors">${escapeHtml(s.titleBn.split('.')[0])}. ${escapeHtml(s.titleBn.split('.')[1]?.trim().split(' ').slice(0, 2).join(' ') ?? '')}</button>`
        ).join('')}
      </div>

      <div id="janazah-list" class="space-y-5"></div>
    </div>
  `;

  function renderList(container: HTMLElement) {
    const out = container.querySelector('#janazah-list');
    if (!out) return;
    const q = query.trim().toLowerCase();

    const filtered = JANAZAH_SECTIONS.filter((sec) => {
      if (!q) return true;
      return [sec.titleBn, sec.titleEn, sec.summaryBn, ...sec.stepsBn, sec.dua?.arabic ?? '', sec.dua?.meaningBn ?? '', sec.noteBn ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    out.innerHTML =
      filtered.length === 0
        ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো তথ্য পাওয়া যায়নি।', 'No sections found.')}</div>`
        : filtered
            .map((sec) => {
              const key = `janazah-${sec.id}`;
              const saved = isBookmarked('lesson', key);
              return `
                <article id="sec-${sec.id}" class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
                  <div class="flex items-start justify-between gap-3">
                    <div>
                      <h2 class="text-lg sm:text-xl font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? sec.titleBn : sec.titleEn)}</h2>
                      <p class="text-sm text-[var(--np-text-secondary)] mt-1">${escapeHtml(sec.summaryBn)}</p>
                    </div>
                    <button type="button" data-bm-janazah="${sec.id}" class="min-h-[36px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium shrink-0 transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                      ${icons.bookmark(saved)} <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span>
                    </button>
                  </div>
                  <ol class="space-y-2.5 text-sm text-[var(--np-text)]">
                    ${sec.stepsBn
                      .map(
                        (st, idx) => `<li class="flex gap-3 leading-relaxed"><span class="w-5 h-5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">${idx + 1}</span><span>${escapeHtml(st)}</span></li>`
                      )
                      .join('')}
                  </ol>
                  ${
                    sec.dua
                      ? `<div class="rounded-xl border border-[var(--np-gold)]/35 bg-[var(--np-surface-soft)] p-4 space-y-2">
                          <p class="text-xs font-semibold text-[var(--np-gold)]">${escapeHtml(sec.dua.labelBn)}</p>
                          <p class="font-arabic text-right text-xl sm:text-2xl leading-[2.1] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(sec.dua.arabic)}</p>
                          <p class="text-sm text-[var(--np-text-muted)]"><strong>${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(sec.dua.transliterationBn)}</p>
                          <p class="text-sm text-[var(--np-text)]"><strong>${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(sec.dua.meaningBn)}</p>
                          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'সূত্র', 'Source')}: ${escapeHtml(sec.dua.reference)}</p>
                        </div>`
                      : ''
                  }
                  ${
                    sec.noteBn
                      ? `<div class="p-3.5 rounded-xl bg-[var(--np-gold-soft)] border border-[var(--np-gold)]/30 text-xs text-[var(--np-text)]">${escapeHtml(sec.noteBn)}</div>`
                      : ''
                  }
                </article>
              `;
            })
            .join('');

    out.querySelectorAll<HTMLButtonElement>('[data-bm-janazah]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = JANAZAH_SECTIONS.find((s) => s.id === btn.dataset.bmJanazah);
        if (!sec) return;
        toggleBookmark({
          type: 'lesson',
          key: `janazah-${sec.id}`,
          titleBn: sec.titleBn,
          titleEn: sec.titleEn,
          route: '/janazah',
        });
        renderList(container);
      });
    });
  }

  return {
    html,
    mount(container) {
      const inp = container.querySelector<HTMLInputElement>('#janazah-search');
      const onInput = () => {
        query = inp?.value ?? '';
        renderList(container);
      };
      const jumpBtns = container.querySelectorAll<HTMLButtonElement>('[data-jump-sec]');
      const onJump = (e: Event) => {
        const btn = e.currentTarget as HTMLButtonElement;
        container.querySelector(`#sec-${btn.dataset.jumpSec}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      inp?.addEventListener('input', onInput);
      jumpBtns.forEach((b) => b.addEventListener('click', onJump));
      renderList(container);

      return () => {
        inp?.removeEventListener('input', onInput);
        jumpBtns.forEach((b) => b.removeEventListener('click', onJump));
      };
    },
  };
}
