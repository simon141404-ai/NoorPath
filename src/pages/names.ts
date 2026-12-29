import { icons } from '../components/icons';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import { speak, stopTts, getTtsState } from '../core/tts';
import { ASMA_AMAL_BN, ASMA_FAZILAT_BN, ASMA_FAZILAT_EN, ASMA_FAZILAT_SOURCE_BN, ASMA_FAZILAT_SOURCE_EN } from '../data/asmaAmalData';
import { ASMAUL_HUSNA, type AsmaulHusnaItem } from '../data/asmaulHusnaData';
import type { Language } from '../types';

type NameGroup = 'all' | AsmaulHusnaItem['group'];

let activeGroup: NameGroup = 'all';
let query = '';
let expandedNum: number | null = null;

function normalizeDigits(s: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return s.replace(/[০-৯]/g, (c) => String(bn.indexOf(c)));
}

export function renderNamesPage(lang: Language): {
  html: string;
  mount: (container: HTMLElement) => (() => void) | void;
} {
  recordVisit('/names', 'আল্লাহর ৯৯টি নাম', '99 Names of Allah');

  const groups: Array<{ id: NameGroup; labelBn: string; labelEn: string }> = [
    { id: 'all', labelBn: 'সব ৯৯টি নাম', labelEn: 'All 99' },
    { id: 'mercy', labelBn: 'রহমত ও ক্ষমা', labelEn: 'Mercy' },
    { id: 'sovereignty', labelBn: 'সার্বভৌমত্ব ও শক্তি', labelEn: 'Sovereignty' },
    { id: 'knowledge', labelBn: 'জ্ঞান ও প্রজ্ঞা', labelEn: 'Knowledge' },
    { id: 'creation', labelBn: 'সৃষ্টি ও রিযিক', labelEn: 'Creation' },
    { id: 'attributes', labelBn: 'মহিমা ও গুণাবলি', labelEn: 'Attributes' },
  ];

  const html = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'আসমাউল হুসনা', 'Asma ul-Husna')}</p>
          <h1 class="text-3xl font-bold mt-1 text-[var(--np-text)]">${t(lang, 'আল্লাহর ৯৯টি সুন্দর নাম', 'The 99 Beautiful Names of Allah')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">
            ${t(
              lang,
              'আরবি, বাংলা উচ্চারণ, অর্থ ও সংক্ষিপ্ত তাৎপর্যসহ। যেকোনো নামে ক্লিক করে বিস্তারিত পড়ুন ও বুকমার্ক করুন।',
              'Explore all 99 Names with Arabic script, Bengali pronunciation, meanings, and concise reflections.'
            )}
          </p>
        </div>
        <div class="np-surface rounded-xl px-4 py-2.5 text-sm shrink-0">
          <span class="text-[var(--np-text-muted)]">${t(lang, 'মোট নাম', 'Total')}:</span>
          <strong id="names-count" class="ml-1.5 text-[var(--np-primary)] tabular-nums">${localizeNumber(ASMAUL_HUSNA.length, lang)}</strong>
        </div>
      </header>

      <section class="rounded-2xl border border-[var(--np-gold)]/45 bg-[var(--np-gold-soft)]/25 p-4 sm:p-5 space-y-1.5">
        <h2 class="text-sm font-bold text-[var(--np-gold)] inline-flex items-center gap-1.5">${icons.star} ${t(lang, 'নামগুলোর ফজিলত', 'Virtue of the names')}</h2>
        <p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? ASMA_FAZILAT_BN : ASMA_FAZILAT_EN)}</p>
        <p class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'সূত্র', 'Source')}: ${escapeHtml(lang === 'bn' ? ASMA_FAZILAT_SOURCE_BN : ASMA_FAZILAT_SOURCE_EN)}</p>
      </section>

      <div class="flex flex-col lg:flex-row lg:items-center gap-3">
        <div class="flex flex-wrap gap-2">
          ${groups
            .map(
              (g) => `<button type="button" data-name-group="${g.id}" class="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                g.id === activeGroup
                  ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]'
                  : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
              }">${lang === 'bn' ? g.labelBn : g.labelEn}</button>`
            )
            .join('')}
        </div>
        <div class="relative lg:ml-auto lg:w-72">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="names-search" type="search" value="${escapeHtml(query)}" placeholder="${t(lang, 'নাম, অর্থ বা নম্বর খুঁজুন...', 'Search name, meaning, #...')}"
            class="w-full h-10 pl-10 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)]" />
        </div>
      </div>

      <div id="names-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>
    </div>
  `;

  function renderGrid(container: HTMLElement) {
    const grid = container.querySelector('#names-grid');
    const countEl = container.querySelector('#names-count');
    if (!grid) return;
    const q = normalizeDigits(query.trim().toLowerCase());

    const list = ASMAUL_HUSNA.filter((item) => {
      if (activeGroup !== 'all' && item.group !== activeGroup) return false;
      if (!q) return true;
      return [String(item.number), item.arabic, item.bn, item.en, item.meaningBn, item.meaningEn, item.descBn]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    if (countEl) countEl.textContent = localizeNumber(list.length, lang);

    if (list.length === 0) {
      grid.innerHTML = `<div class="col-span-full np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো নাম খুঁজে পাওয়া যায়নি।', 'No matching names found.')}</div>`;
      return;
    }

    grid.innerHTML = list
      .map((item) => {
        const key = `name-${item.number}`;
        const saved = isBookmarked('name', key);
        const isExpanded = expandedNum === item.number;
        return `
          <article class="np-surface np-card-lift rounded-2xl p-4 sm:p-5 transition-colors ${isExpanded ? 'border-[var(--np-primary)] ring-1 ring-[var(--np-primary)]/20' : 'hover:border-[var(--np-primary)]/60'}">
            <div class="flex items-start justify-between gap-2 mb-1">
              <span class="text-xs font-bold px-2 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)] tabular-nums">
                ${localizeNumber(item.number, lang)}
              </span>
              <button type="button" data-bm-name="${item.number}" class="p-1.5 rounded-lg border transition-colors ${saved ? 'border-[var(--np-gold)] bg-[var(--np-gold-soft)] text-[var(--np-gold)]' : 'border-transparent text-[var(--np-text-muted)] hover:text-[var(--np-primary)]'}" aria-label="${t(lang, 'সংরক্ষণ করুন', 'Bookmark')}">
                ${icons.bookmark(saved)}
              </button>
            </div>
            <button type="button" data-expand-name="${item.number}" class="w-full text-left">
              <p class="font-arabic text-center text-3xl text-[var(--np-primary)] py-2" dir="rtl" lang="ar">${escapeHtml(item.arabic)}</p>
              <div class="text-center">
                <h2 class="text-base font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? item.bn : item.en)}</h2>
                <p class="text-sm text-[var(--np-gold)] font-medium mt-0.5">${escapeHtml(lang === 'bn' ? item.meaningBn : item.meaningEn)}</p>
              </div>
              <p class="text-xs text-[var(--np-text-secondary)] mt-3 leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}">${escapeHtml(item.descBn)}</p>
              ${isExpanded ? `<p class="text-xs text-[var(--np-primary)] mt-2 leading-relaxed"><strong>${t(lang, 'আমল', 'Practice')}:</strong> ${escapeHtml(ASMA_AMAL_BN[item.number] ?? '')}</p>` : ''}
            </button>
            <div class="flex justify-end mt-2">
              <button type="button" data-speak-name="${item.number}" class="min-h-[30px] px-2.5 rounded-lg border border-[var(--np-border)] text-[11px] font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] inline-flex items-center gap-1">
                ${icons.volume} ${t(lang, 'শুনুন', 'Listen')}
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll<HTMLButtonElement>('[data-expand-name]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const num = Number(btn.dataset.expandName);
        expandedNum = expandedNum === num ? null : num;
        renderGrid(container);
      });
    });

    grid.querySelectorAll<HTMLButtonElement>('[data-speak-name]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (getTtsState().speaking) {
          stopTts();
          return;
        }
        const item = ASMAUL_HUSNA.find((n) => n.number === Number(btn.dataset.speakName));
        if (!item) return;
        const text = [item.arabic, lang === 'bn' ? item.bn : item.en, lang === 'bn' ? item.meaningBn : item.meaningEn, item.descBn, ASMA_AMAL_BN[item.number] ?? '']
          .filter(Boolean)
          .join('. ');
        speak(lang === 'bn' ? item.bn : item.en, text, lang);
      });
    });

    grid.querySelectorAll<HTMLButtonElement>('[data-bm-name]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const num = Number(btn.dataset.bmName);
        const item = ASMAUL_HUSNA.find((n) => n.number === num);
        if (!item) return;
        toggleBookmark({
          type: 'name',
          key: `name-${item.number}`,
          titleBn: `${item.bn} — ${item.meaningBn}`,
          titleEn: `${item.en} — ${item.meaningEn}`,
          subtitle: item.arabic,
          route: '/names',
        });
        renderGrid(container);
      });
    });
  }

  return {
    html,
    mount(container) {
      const search = container.querySelector<HTMLInputElement>('#names-search');
      const btns = container.querySelectorAll<HTMLButtonElement>('[data-name-group]');

      const onGroup = (e: Event) => {
        const btn = e.currentTarget as HTMLButtonElement;
        activeGroup = (btn.dataset.nameGroup as NameGroup) || 'all';
        btns.forEach((b) => {
          const active = b.dataset.nameGroup === activeGroup;
          b.className = `px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
            active
              ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]'
              : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
          }`;
        });
        renderGrid(container);
      };
      const onSearch = () => {
        query = search?.value ?? '';
        renderGrid(container);
      };

      btns.forEach((btn) => btn.addEventListener('click', onGroup));
      search?.addEventListener('input', onSearch);
      renderGrid(container);

      return () => {
        btns.forEach((btn) => btn.removeEventListener('click', onGroup));
        search?.removeEventListener('input', onSearch);
      };
    },
  };
}
