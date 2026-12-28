import { icons } from '../components/icons';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { isBookmarked, recordVisit, toggleBookmark } from '../core/store';
import { AZAN_DUA, AZAN_LINES, IMAN_ISLAM_TOPICS, NAJASA_RULES, SIX_KALIMAS } from '../data/basicsData';
import type { Language } from '../types';

type BasicsTab = 'kalima' | 'iman' | 'najasa' | 'azan';

let activeTab: BasicsTab = 'kalima';
let query = '';

function normalizeDigits(s: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return s.replace(/[০-৯]/g, (c) => String(bn.indexOf(c)));
}

export function renderBasicsPage(lang: Language): {
  html: string;
  mount: (container: HTMLElement) => (() => void) | void;
} {
  recordVisit('/basics', 'ঈমান ও মৌলিক শিক্ষা', 'Iman & Basics');

  const tabs: Array<{ id: BasicsTab; labelBn: string; labelEn: string }> = [
    { id: 'kalima', labelBn: 'ছয় কালেমা', labelEn: '6 Kalimas' },
    { id: 'iman', labelBn: 'ঈমান ও আকিদা', labelEn: 'Iman & Aqidah' },
    { id: 'najasa', labelBn: 'নাপাকি ও পবিত্রতা', labelEn: 'Purity & Najasa' },
    { id: 'azan', labelBn: 'আজান ও ইকামত', labelEn: 'Azan & Iqamat' },
  ];

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">
            ${t(lang, 'মৌলিক ইসলামিক শিক্ষা', 'Foundational Learning')}
          </p>
          <h1 class="text-3xl font-bold mt-1 text-[var(--np-text)]">
            ${t(lang, 'ঈমান, কালেমা, পবিত্রতা ও আজান', 'Iman, Kalimas, Purity & Azan')}
          </h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 max-w-2xl">
            ${t(
              lang,
              'নতুন মুসলিম ও সাধারণ শিক্ষার্থীদের জন্য সহজ বাংলায় ইসলামের ভিত্তিমূলক শিক্ষা, আরবি উচ্চারণ, অর্থ ও নির্ভরযোগ্য সূত্রসহ।',
              'Accessible foundational Islamic teachings with Arabic text, Bengali pronunciation, meanings, and authentic references.'
            )}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
          <a href="/course/kalima-iman/five-kalimas" class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap">
            ${t(lang, 'পূর্ণাঙ্গ ফিকহ কোর্স (মডিউল ১)', 'Full Fiqh Course (Mod 1)')}
          </a>
          <a href="/wudu" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap">
            ${icons.book}
            <span>${t(lang, 'অজু, গোসল ও তায়াম্মুম', 'Wudu, Ghusl & Tayammum')}</span>
          </a>
        </div>
      </header>

      <div class="flex flex-col md:flex-row md:items-center gap-3">
        <div class="flex flex-wrap gap-2" role="tablist">
          ${tabs
            .map(
              (tab) => `<button type="button" data-basics-tab="${tab.id}" class="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                tab.id === activeTab
                  ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]'
                  : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
              }">${lang === 'bn' ? tab.labelBn : tab.labelEn}</button>`
            )
            .join('')}
        </div>
        <div class="relative md:ml-auto md:w-72">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="basics-search" type="search" value="${escapeHtml(query)}" placeholder="${t(lang, 'বিষয় খুঁজুন...', 'Search topics...')}"
            class="w-full h-10 pl-10 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)]" />
        </div>
      </div>

      <div id="basics-content" class="space-y-4"></div>
    </div>
  `;

  function renderContent(container: HTMLElement) {
    const out = container.querySelector('#basics-content');
    if (!out) return;
    const q = normalizeDigits(query.trim().toLowerCase());

    if (activeTab === 'kalima') {
      const filtered = SIX_KALIMAS.filter((k) => {
        if (!q) return true;
        return [String(k.number), k.titleBn, k.titleEn, k.arabic, k.transliterationBn, k.meaningBn, k.meaningEn]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
      out.innerHTML =
        filtered.length === 0
          ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো কালেমা পাওয়া যায়নি।', 'No matching Kalima found.')}</div>`
          : filtered
              .map((k) => {
                const saved = isBookmarked('kalima', k.id);
                return `
                  <article class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
                    <div class="flex items-start justify-between gap-3">
                      <div class="flex items-center gap-3">
                        <span class="w-9 h-9 rounded-lg bg-[var(--np-primary-soft)] text-[var(--np-primary)] flex items-center justify-center font-bold text-sm tabular-nums shrink-0">
                          ${localizeNumber(k.number, lang)}
                        </span>
                        <h2 class="text-base sm:text-lg font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? k.titleBn : k.titleEn)}</h2>
                      </div>
                      <button type="button" data-bm-kalima="${k.id}" class="min-h-[36px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                        ${icons.bookmark(saved)} <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span>
                      </button>
                    </div>
                    <p class="font-arabic text-right text-2xl sm:text-3xl leading-[2.2] text-[var(--np-text)] bg-[var(--np-surface-soft)] border border-[var(--np-border)] rounded-xl px-4 py-4" dir="rtl" lang="ar">${escapeHtml(k.arabic)}</p>
                    <div class="space-y-1.5">
                      <p class="text-sm text-[var(--np-text-muted)]"><strong class="text-[var(--np-primary)]">${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(k.transliterationBn)}</p>
                      <p class="text-sm sm:text-base text-[var(--np-text)] leading-relaxed"><strong class="text-[var(--np-primary)]">${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(lang === 'bn' ? k.meaningBn : k.meaningEn)}</p>
                    </div>
                    <p class="text-xs text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-2.5">${escapeHtml(lang === 'bn' ? k.noteBn : k.noteEn)}</p>
                  </article>
                `;
              })
              .join('');
    } else if (activeTab === 'iman' || activeTab === 'najasa') {
      const list = activeTab === 'iman' ? IMAN_ISLAM_TOPICS : NAJASA_RULES;
      const filtered = list.filter((item) => {
        if (!q) return true;
        return [item.titleBn, item.titleEn, item.summaryBn, item.summaryEn, ...item.pointsBn, ...item.pointsEn]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
      out.innerHTML =
        filtered.length === 0
          ? `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো তথ্য পাওয়া যায়নি।', 'No matching topics found.')}</div>`
          : filtered
              .map((item) => {
                const saved = isBookmarked('lesson', `basics-${item.id}`);
                const points = lang === 'bn' ? item.pointsBn : item.pointsEn;
                return `
                  <article class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <h2 class="text-lg font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? item.titleBn : item.titleEn)}</h2>
                        <p class="text-sm text-[var(--np-text-secondary)] mt-1">${escapeHtml(lang === 'bn' ? item.summaryBn : item.summaryEn)}</p>
                      </div>
                      <button type="button" data-bm-topic="${item.id}" class="min-h-[36px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium shrink-0 transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                        ${icons.bookmark(saved)} <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span>
                      </button>
                    </div>
                    <ul class="space-y-2.5 text-sm text-[var(--np-text)]">
                      ${points.map((p) => `<li class="flex gap-2.5 leading-relaxed"><span class="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--np-gold)] shrink-0"></span><span>${escapeHtml(p)}</span></li>`).join('')}
                    </ul>
                    ${
                      item.noteBn || item.noteEn
                        ? `<div class="p-3.5 rounded-xl bg-[var(--np-gold-soft)] border border-[var(--np-gold)]/30 text-xs text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? item.noteBn ?? '' : item.noteEn ?? item.noteBn ?? '')}</div>`
                        : ''
                    }
                  </article>
                `;
              })
              .join('');
    } else {
      const filtered = AZAN_LINES.filter((line) => {
        if (!q) return true;
        return [line.arabic, line.transliterationBn, line.meaningBn, line.replyBn, line.countLabel]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
      out.innerHTML = `
        <div class="np-surface rounded-2xl overflow-hidden">
          <div class="px-5 py-4 border-b border-[var(--np-border)]">
            <h2 class="text-base sm:text-lg font-bold text-[var(--np-text)]">${t(lang, 'আজান ও ইকামতের বাক্য, অর্থ ও জবাব', 'Azan & Iqamat Lines, Meaning & Replies')}</h2>
            <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'আজান শুনে মুয়াজ্জিনের সাথে সাথে জবাব দেওয়া সুন্নাহ (সহিহ মুসলিম ৩৮৩)।', 'Responding to the call of Azan is a Prophetic Sunnah (Sahih Muslim 383).')}</p>
          </div>
          <div class="divide-y divide-[var(--np-border)]">
            ${filtered
              .map(
                (line) => `
                  <div class="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                    <div class="md:col-span-5">
                      <span class="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)] mb-1.5">${escapeHtml(line.countLabel)}</span>
                      <p class="font-arabic text-right md:text-left text-xl leading-[2] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(line.arabic)}</p>
                    </div>
                    <div class="md:col-span-4 text-sm">
                      <p class="font-semibold text-[var(--np-text)]">${escapeHtml(line.transliterationBn)}</p>
                      <p class="text-[var(--np-text-secondary)] mt-0.5">${escapeHtml(line.meaningBn)}</p>
                    </div>
                    <div class="md:col-span-3 rounded-xl bg-[var(--np-surface-soft)] p-3 text-xs border border-[var(--np-border)]">
                      <p class="font-semibold text-[var(--np-primary)] mb-1">${t(lang, 'জবাব', 'Reply')}:</p>
                      <p class="font-arabic text-base text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(line.replyArabic)}</p>
                      <p class="text-[var(--np-text-secondary)] mt-1">${escapeHtml(line.replyBn)}</p>
                    </div>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>
        <article class="np-surface rounded-2xl p-5 sm:p-6 border border-[var(--np-gold)]/40 space-y-3">
          <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'আজান শেষের মাসনূন দোয়া', 'Supplication After Azan')}</p>
          <p class="font-arabic text-right text-2xl leading-[2.2] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(AZAN_DUA.arabic)}</p>
          <p class="text-sm text-[var(--np-text-muted)]"><strong>${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(AZAN_DUA.transliterationBn)}</p>
          <p class="text-sm text-[var(--np-text)]"><strong>${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(lang === 'bn' ? AZAN_DUA.meaningBn : AZAN_DUA.meaningEn)}</p>
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'সূত্র', 'Source')}: ${escapeHtml(AZAN_DUA.reference)}</p>
        </article>
      `;
    }

    out.querySelectorAll<HTMLButtonElement>('[data-bm-kalima]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = SIX_KALIMAS.find((k) => k.id === btn.dataset.bmKalima);
        if (!item) return;
        toggleBookmark({
          type: 'kalima',
          key: item.id,
          titleBn: item.titleBn,
          titleEn: item.titleEn,
          subtitle: item.transliterationBn.slice(0, 60),
          route: '/basics',
        });
        renderContent(container);
      });
    });

    out.querySelectorAll<HTMLButtonElement>('[data-bm-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = [...IMAN_ISLAM_TOPICS, ...NAJASA_RULES].find((x) => x.id === btn.dataset.bmTopic);
        if (!item) return;
        toggleBookmark({
          type: 'lesson',
          key: `basics-${item.id}`,
          titleBn: item.titleBn,
          titleEn: item.titleEn,
          route: '/basics',
        });
        renderContent(container);
      });
    });
  }

  return {
    html,
    mount(container) {
      const searchInput = container.querySelector<HTMLInputElement>('#basics-search');
      const tabBtns = container.querySelectorAll<HTMLButtonElement>('[data-basics-tab]');

      const updateTabStyles = () => {
        tabBtns.forEach((b) => {
          const isActive = b.dataset.basicsTab === activeTab;
          b.className = `px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
            isActive
              ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]'
              : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
          }`;
        });
      };

      const onTab = (e: Event) => {
        const b = e.currentTarget as HTMLButtonElement;
        activeTab = (b.dataset.basicsTab as BasicsTab) || 'kalima';
        updateTabStyles();
        renderContent(container);
      };
      const onSearch = () => {
        query = searchInput?.value ?? '';
        renderContent(container);
      };

      tabBtns.forEach((btn) => btn.addEventListener('click', onTab));
      searchInput?.addEventListener('input', onSearch);
      renderContent(container);

      return () => {
        tabBtns.forEach((btn) => btn.removeEventListener('click', onTab));
        searchInput?.removeEventListener('input', onSearch);
      };
    },
  };
}
