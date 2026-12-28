import { icons } from '../components/icons';
import { playAyah } from '../core/audioPlayer';
import { localizeNumber } from '../core/calculations';
import {
  getAllArticles,
  getAllCategories,
  getAllSalafNotes,
  getAllTafsirComparisons,
  getArticleBySlug,
  getCategoryStats,
  getFiqhLevelBadge,
  getHadithGradeBadge,
  getLibraryTotals,
  getThematicHadithEvidences,
  getThematicQuranEvidences,
} from '../core/encyclopediaService';
import { escapeHtml, t, WORKFLOW_LABELS } from '../core/i18n';
import {
  addCorrectionReport,
  getState,
  isBookmarked,
  recordVisit,
  toggleBookmark,
  updatePrefs,
} from '../core/store';
import type { DepthTier, EncyclopediaArticle, HadithGrade, Language } from '../types';

type LibraryTab = 'categories' | 'tafsir' | 'quran' | 'hadith' | 'salaf';
let activeTab: LibraryTab = 'categories';
let librarySearch = '';
let tafsirWorkFilter = '';
let hadithGradeFilter: HadithGrade | 'all' = 'all';

function renderDepthSwitcher(current: DepthTier, lang: Language): string {
  const tiers: Array<{ id: DepthTier; labelBn: string; labelEn: string; descBn: string; descEn: string }> = [
    {
      id: 'basic',
      labelBn: '১. সাধারণ শিক্ষা',
      labelEn: '1. General Guide',
      descBn: 'সহজ বাংলা ব্যাখ্যা ও আমল',
      descEn: 'Accessible overview & practice',
    },
    {
      id: 'evidence',
      labelBn: '২. দলিল ও তাফসির',
      labelEn: '2. Evidence & Tafsir',
      descBn: 'আয়াত, হাদিস, তাফসির ও বিধান',
      descEn: 'Quran, Hadith, Tafsir & Fiqh',
    },
    {
      id: 'comparative',
      labelBn: '৩. তুলনামূলক গবেষণা',
      labelEn: '3. Comparative Research',
      descBn: 'তাফসির ও চার মাজহাবের তুলনা',
      descEn: 'Multi-Tafsir & 4-Madhab matrix',
    },
  ];
  return `
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist" aria-label="${t(lang, 'আলোচনার গভীরতা স্তর', 'Content depth tier')}">
      ${tiers
        .map((tier) => {
          const active = current === tier.id;
          return `
            <button
              type="button"
              role="tab"
              aria-selected="${active ? 'true' : 'false'}"
              data-depth-tier="${tier.id}"
              class="text-left rounded-xl border p-3.5 transition-colors ${
                active
                  ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                  : 'bg-[var(--np-surface)] border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]/60'
              }"
            >
              <div class="text-sm font-bold">${t(lang, tier.labelBn, tier.labelEn)}</div>
              <div class="text-xs mt-0.5 ${active ? 'text-[var(--np-primary)]/85' : 'text-[var(--np-text-muted)]'}">${t(lang, tier.descBn, tier.descEn)}</div>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderCategoriesTab(lang: Language): string {
  const categories = getAllCategories();
  const q = librarySearch.trim().toLowerCase();
  const articles = getAllArticles();

  const filtered = categories.filter((c) => {
    if (!q) return true;
    return (
      c.titleBn.toLowerCase().includes(q) ||
      c.titleEn.toLowerCase().includes(q) ||
      c.summaryBn.toLowerCase().includes(q) ||
      c.subtopics.some((s) => s.titleBn.toLowerCase().includes(q) || s.titleEn.toLowerCase().includes(q))
    );
  });

  const statusPill = (status: 'monograph' | 'guide' | 'planned') => {
    if (status === 'monograph') {
      return `<span class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)] whitespace-nowrap">${t(lang, 'পূর্ণাঙ্গ গবেষণা', 'Full Monograph')}</span>`;
    }
    if (status === 'guide') {
      return `<span class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--np-gold-soft)] text-[#7A5110] dark:text-[#F0C87B] whitespace-nowrap">${t(lang, 'নির্দেশিকা ও টুল', 'Interactive Guide')}</span>`;
    }
    return `<span class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--np-surface-soft)] text-[var(--np-text-muted)] border border-[var(--np-border)] whitespace-nowrap">${t(lang, 'খসড়া তালিকায়', 'Planned')}</span>`;
  };

  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      ${filtered
        .map((cat) => {
          const stats = getCategoryStats(cat);
          const customForCat = articles.filter((a) => a.categoryId === cat.id && a.isCustom);
          return `
            <article class="np-surface rounded-2xl p-6 flex flex-col gap-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <span class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'বিভাগ', 'Pillar')} ${localizeNumber(cat.number, lang)}</span>
                  <h2 class="text-lg font-bold text-[var(--np-text)] mt-0.5">${escapeHtml(lang === 'bn' ? cat.titleBn : cat.titleEn)}</h2>
                  <p class="text-sm text-[var(--np-text-secondary)] mt-1 leading-relaxed">${escapeHtml(lang === 'bn' ? cat.summaryBn : cat.summaryEn)}</p>
                </div>
                <a href="${cat.primaryRoute}" class="shrink-0 text-xs font-semibold text-[var(--np-primary)] hover:underline whitespace-nowrap">${t(lang, 'খুলুন →', 'Open →')}</a>
              </div>

              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs text-[var(--np-text-muted)]">
                  <span>${localizeNumber(stats.monographs, lang)} ${t(lang, 'গবেষণা মনোগ্রাফ', 'monographs')} · ${localizeNumber(stats.guides, lang)} ${t(lang, 'গাইড', 'guides')} · ${localizeNumber(stats.planned, lang)} ${t(lang, 'প্রস্তুতাধীন', 'planned')}</span>
                  <span class="tabular-nums font-medium">${localizeNumber(stats.percentPublished, lang)}%</span>
                </div>
                <div class="h-1.5 w-full rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
                  <div class="h-full bg-[var(--np-primary)] rounded-full" style="width:${stats.percentPublished}%"></div>
                </div>
              </div>

              <ul class="divide-y divide-[var(--np-border)] border-t border-[var(--np-border)] pt-1">
                ${cat.subtopics
                  .map(
                    (s) => `
                      <li class="py-2.5 flex items-center justify-between gap-3">
                        <a href="${s.route}" class="text-sm font-medium text-[var(--np-text)] hover:text-[var(--np-primary)] transition-colors">${escapeHtml(lang === 'bn' ? s.titleBn : s.titleEn)}</a>
                        ${statusPill(s.status)}
                      </li>
                    `
                  )
                  .join('')}
                ${customForCat
                  .map(
                    (ca) => `
                      <li class="py-2.5 flex items-center justify-between gap-3">
                        <a href="/library/${encodeURIComponent(ca.slug)}" class="text-sm font-medium text-[var(--np-primary)] hover:underline">${escapeHtml(lang === 'bn' ? ca.titleBn : ca.titleEn)}</a>
                        <span class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${t(lang, 'CMS সংযুক্ত', 'CMS Entry')}</span>
                      </li>
                    `
                  )
                  .join('')}
              </ul>
            </article>
          `;
        })
        .join('')}
    </div>
    ${
      filtered.length === 0
        ? `<div class="np-surface rounded-2xl p-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো বিভাগ পাওয়া যায়নি।', 'No matching categories found.')}</div>`
        : ''
    }
  `;
}

function renderTafsirTab(lang: Language): string {
  const workChips = [
    '',
    'আত-তাবারি',
    'ইবনে কাসির',
    'আল-কুরতুবি',
    'আল-বাগাভি',
    'আল-জালালাইন',
    'আস-সাদি',
    'মা’আরিফুল কুরআন',
  ];
  const rows = getAllTafsirComparisons(tafsirWorkFilter || librarySearch);
  return `
    <div class="space-y-4">
      <div class="flex flex-wrap gap-2">
        ${workChips
          .map((w) => {
            const active = tafsirWorkFilter === w;
            return `<button type="button" data-tafsir-chip="${escapeHtml(w)}" class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              active
                ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                : 'border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
            }">${w || t(lang, 'সব তাফসির', 'All Tafsirs')}</button>`;
          })
          .join('')}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${rows
          .map(
            (row) => `
              <article class="np-surface rounded-2xl p-5 space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h3 class="text-sm font-bold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? row.workBn : row.workEn)}</h3>
                    <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? row.authorBn : row.authorEn)} · ${t(lang, 'আয়াত', 'Ayah')} ${escapeHtml(row.verseRef)}</p>
                  </div>
                  <a href="/library/${encodeURIComponent(row.articleSlug)}" class="text-xs font-medium text-[var(--np-gold)] hover:underline whitespace-nowrap">${escapeHtml(lang === 'bn' ? 'পূর্ণ পাঠ →' : 'Read →')}</a>
                </div>
                <p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? row.summaryBn : row.summaryEn)}</p>
                ${
                  row.divergenceNoteBn
                    ? `<p class="text-xs rounded-lg bg-[var(--np-gold-soft)] text-[#7A5110] dark:text-[#F0C87B] px-3 py-2">${escapeHtml(lang === 'bn' ? row.divergenceNoteBn : (row.divergenceNoteEn ?? row.divergenceNoteBn))}</p>`
                    : ''
                }
                <p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(row.referenceNote)} · ${escapeHtml(lang === 'bn' ? row.articleTitleBn : row.articleTitleEn)}</p>
              </article>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderQuranTab(lang: Language): string {
  const rows = getThematicQuranEvidences(librarySearch);
  return `
    <div class="space-y-4">
      ${rows
        .map(
          (qe) => `
            <article class="np-surface rounded-2xl p-5 sm:p-6 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-semibold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? qe.surahNameBn : qe.surahNameEn)} (${escapeHtml(qe.ref)})</span>
                <div class="flex items-center gap-2">
                  <a href="/quran/${qe.surahNumber}" class="text-xs font-medium text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">${t(lang, 'সূরা পাঠ →', 'Open Surah →')}</a>
                  <a href="/library/${encodeURIComponent(qe.articleSlug)}" class="text-xs font-medium text-[var(--np-gold)] hover:underline">${escapeHtml(lang === 'bn' ? qe.articleTitleBn : qe.articleTitleEn)}</a>
                </div>
              </div>
              <p class="font-arabic text-2xl text-right leading-[2]" dir="rtl" lang="ar">${escapeHtml(qe.arabic)}</p>
              <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(qe.transliterationBn)}</p>
              <p class="text-sm font-medium text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? qe.translationBn : qe.translationEn)}</p>
              <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? qe.explanationBn : qe.explanationEn)}</p>
            </article>
          `
        )
        .join('')}
    </div>
  `;
}

function renderHadithTab(lang: Language): string {
  const grades: Array<{ id: HadithGrade | 'all'; bn: string; en: string }> = [
    { id: 'all', bn: 'সব মান', en: 'All Grades' },
    { id: 'muttafaqun', bn: 'মুত্তাফাকুন আলাইহি', en: 'Agreed Upon' },
    { id: 'sahih', bn: 'সহিহ', en: 'Sahih' },
    { id: 'hasan', bn: 'হাসান', en: 'Hasan' },
    { id: 'daif', bn: 'জয়িফ (চিহ্নিত)', en: 'Da’if (Labeled)' },
  ];
  const rows = getThematicHadithEvidences(librarySearch, hadithGradeFilter);
  return `
    <div class="space-y-4">
      <div class="flex flex-wrap gap-2">
        ${grades
          .map((g) => {
            const active = hadithGradeFilter === g.id;
            return `<button type="button" data-hgrade="${g.id}" class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              active
                ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
                : 'border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
            }">${t(lang, g.bn, g.en)}</button>`;
          })
          .join('')}
      </div>
      <div class="space-y-4">
        ${rows
          .map((he) => {
            const badge = getHadithGradeBadge(he.grade);
            return `
              <article class="np-surface rounded-2xl p-5 sm:p-6 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? he.bookBn : he.bookEn)}</span>
                    <span class="text-xs text-[var(--np-text-muted)]">${escapeHtml(he.reference)}</span>
                    <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}">${lang === 'bn' ? badge.bn : badge.en}</span>
                  </div>
                  <a href="/library/${encodeURIComponent(he.articleSlug)}" class="text-xs font-medium text-[var(--np-gold)] hover:underline">${escapeHtml(lang === 'bn' ? he.articleTitleBn : he.articleTitleEn)}</a>
                </div>
                <p class="font-arabic text-xl text-right leading-[2]" dir="rtl" lang="ar">${escapeHtml(he.arabic)}</p>
                <p class="text-sm font-medium text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? he.translationBn : he.translationEn)}</p>
                <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? he.explanationBn : he.explanationEn)}</p>
              </article>
            `;
          })
          .join('')}
        ${
          rows.length === 0
            ? `<div class="np-surface rounded-2xl p-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এই ফিল্টারে কোনো হাদিস পাওয়া যায়নি।', 'No Hadiths match this grade/search filter.')}</div>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderSalafTab(lang: Language): string {
  const rows = getAllSalafNotes();
  return `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      ${rows
        .map(
          (row) => `
            <article class="np-surface rounded-2xl p-5 space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-sm font-bold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? row.sourceBn : row.sourceEn)}</h3>
                <a href="/library/${encodeURIComponent(row.articleSlug)}" class="text-xs font-medium text-[var(--np-gold)] hover:underline whitespace-nowrap">${t(lang, 'প্রসঙ্গ →', 'Topic →')}</a>
              </div>
              <p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? row.summaryBn : row.summaryEn)}</p>
              <p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(row.reference)} · ${escapeHtml(lang === 'bn' ? row.articleTitleBn : row.articleTitleEn)}</p>
            </article>
          `
        )
        .join('')}
    </div>
  `;
}

export function renderLibraryHubPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const totals = getLibraryTotals();
  recordVisit('/library', 'গবেষণা লাইব্রেরি', 'Research Library');

  const tabs: Array<{ id: LibraryTab; bn: string; en: string }> = [
    { id: 'categories', bn: '১২টি বিভাগ', en: '12 Pillars' },
    { id: 'tafsir', bn: 'তাফসির তুলনা', en: 'Tafsir Matrix' },
    { id: 'quran', bn: 'বিষয়ভিত্তিক আয়াত', en: 'Thematic Quran' },
    { id: 'hadith', bn: 'বিষয়ভিত্তিক হাদিস', en: 'Thematic Hadith' },
    { id: 'salaf', bn: 'সালাফ ও রেফারেন্স', en: 'Salaf & References' },
  ];

  const renderTabBody = () => {
    if (activeTab === 'tafsir') return renderTafsirTab(lang);
    if (activeTab === 'quran') return renderQuranTab(lang);
    if (activeTab === 'hadith') return renderHadithTab(lang);
    if (activeTab === 'salaf') return renderSalafTab(lang);
    return renderCategoriesTab(lang);
  };

  const html = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="np-surface rounded-2xl p-6 sm:p-8 space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div class="space-y-1.5 max-w-3xl">
            <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'ইসলামিক ডিজিটাল বিশ্বকোষ ও গবেষণা লাইব্রেরি', 'Islamic Digital Encyclopedia & Research Library')}</p>
            <h1 class="text-2xl sm:text-4xl font-bold text-[var(--np-text)]">${t(lang, 'দলিল, তাফসির ও ফিকহভিত্তিক পূর্ণাঙ্গ পাঠাগার', 'Evidence, Tafsir & Comparative Fiqh Library')}</h1>
            <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">
              ${t(
                lang,
                'প্রতিটি গবেষণা প্রবন্ধ তিনটি স্তরে সাজানো: সাধারণ শিক্ষা, দলিল ও তাফসির এবং তুলনামূলক গবেষণা (বিভিন্ন তাফসির ও চার মাজহাব)। কপিরাইট সুরক্ষায় সকল তাফসির নিজস্ব ভাষায় প্রামাণ্য সারাংশ ও উৎসসহ উপস্থাপিত।',
                'Every research monograph adapts across three depths: General Guide, Evidence & Tafsir, and Comparative Research (Tafsir & four Madhabs). All copyrighted exegetical works are presented as original attributed summaries.'
              )}
            </p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <a href="/quran" class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold">${t(lang, '১১৪ সূরা ও শব্দে শব্দে', '114 Surahs & WBW')}</a>
            <a href="/admin" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">${t(lang, 'সম্পাদনা / CMS', 'Editorial CMS')}</a>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-[var(--np-border)]">
          ${[
            { n: totals.categories, bn: 'বিভাগ', en: 'Pillars' },
            { n: totals.monographs, bn: 'পূর্ণাঙ্গ মনোগ্রাফ', en: 'Monographs' },
            { n: totals.quranCount, bn: 'কুরআনি দলিল', en: 'Quran Verses' },
            { n: totals.hadithCount, bn: 'হাদিস দলিল', en: 'Hadith Entries' },
            { n: totals.tafsirCount, bn: 'তাফসির সারাংশ', en: 'Tafsir Notes' },
            { n: totals.salafCount, bn: 'সালাফ ও ফতোয়া', en: 'Scholarly Notes' },
          ]
            .map(
              (s) => `<div class="rounded-xl bg-[var(--np-surface-soft)] px-3.5 py-2.5 border border-[var(--np-border)]">
                <div class="text-xl font-bold tabular-nums text-[var(--np-primary)]">${localizeNumber(s.n, lang)}</div>
                <div class="text-[11px] text-[var(--np-text-muted)]">${t(lang, s.bn, s.en)}</div>
              </div>`
            )
            .join('')}
        </div>
      </header>

      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)]" role="tablist">
          ${tabs
            .map((tab) => {
              const active = activeTab === tab.id;
              return `<button type="button" role="tab" aria-selected="${active}" data-lib-tab="${tab.id}" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm'
                  : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'
              }">${t(lang, tab.bn, tab.en)}</button>`;
            })
            .join('')}
        </div>
        <div class="relative w-full md:w-72">
          <input
            id="lib-search-input"
            type="search"
            value="${escapeHtml(librarySearch)}"
            placeholder="${t(lang, 'বিষয়, আয়াত, তাফসির খুঁজুন...', 'Search topics, verses, Tafsir...')}"
            class="w-full h-10 pl-3.5 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)] focus:border-[var(--np-primary)] focus:outline-none"
          />
        </div>
      </div>

      <div id="lib-tab-body">${renderTabBody()}</div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const updateBody = () => {
        const body = el.querySelector('#lib-tab-body');
        if (body) body.innerHTML = renderTabBody();
      };

      const onInput = (e: Event) => {
        const input = e.target as HTMLInputElement | null;
        if (input?.id === 'lib-search-input') {
          librarySearch = input.value;
          updateBody();
        }
      };

      const onClick = (e: Event) => {
        const target = e.target as HTMLElement | null;
        const tabBtn = target?.closest('[data-lib-tab]') as HTMLElement | null;
        if (tabBtn) {
          activeTab = tabBtn.dataset.libTab as LibraryTab;
          el.querySelectorAll('[data-lib-tab]').forEach((b) => {
            const act = (b as HTMLElement).dataset.libTab === activeTab;
            b.setAttribute('aria-selected', act ? 'true' : 'false');
            b.className = `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              act ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'
            }`;
          });
          updateBody();
          return;
        }

        const chip = target?.closest('[data-tafsir-chip]') as HTMLElement | null;
        if (chip) {
          tafsirWorkFilter = chip.dataset.tafsirChip ?? '';
          updateBody();
          return;
        }

        const gBtn = target?.closest('[data-hgrade]') as HTMLElement | null;
        if (gBtn) {
          hadithGradeFilter = (gBtn.dataset.hgrade as HadithGrade | 'all') ?? 'all';
          updateBody();
        }
      };

      el.addEventListener('input', onInput);
      el.addEventListener('click', onClick);
      return () => {
        el.removeEventListener('input', onInput);
        el.removeEventListener('click', onClick);
      };
    },
  };
}

function renderArticleSections(article: EncyclopediaArticle, lang: Language, tier: DepthTier): string {
  const showEvidence = tier === 'evidence' || tier === 'comparative';
  const showComparative = tier === 'comparative';

  const sectionCard = (id: string, num: string, titleBn: string, titleEn: string, body: string) => `
    <section id="${id}" class="np-surface rounded-2xl p-5 sm:p-7 space-y-4 scroll-mt-24">
      <div class="flex items-center gap-2.5 border-b border-[var(--np-border)] pb-3">
        <span class="h-7 w-7 rounded-lg bg-[var(--np-primary-soft)] text-[var(--np-primary)] text-xs font-bold inline-flex items-center justify-center shrink-0">${num}</span>
        <h2 class="text-lg sm:text-xl font-bold text-[var(--np-text)]">${t(lang, titleBn, titleEn)}</h2>
      </div>
      ${body}
    </section>
  `;

  const sec1 = sectionCard(
    'sec-definition',
    localizeNumber(1, lang),
    'পরিচয় ও বিস্তারিত সংজ্ঞা',
    'Introduction & Full Definition',
    `<p class="text-[15px] text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? article.definitionBn : article.definitionEn)}</p>`
  );

  const sec2 = sectionCard(
    'sec-importance',
    localizeNumber(2, lang),
    'ইসলামী গুরুত্ব ও প্রয়োজনীয়তা',
    'Islamic Significance & Necessity',
    `<p class="text-[15px] text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? article.importanceBn : article.importanceEn)}</p>`
  );

  const sec3 = showEvidence
    ? sectionCard(
        'sec-quran',
        localizeNumber(3, lang),
        'পবিত্র কুরআনের সংশ্লিষ্ট আয়াতসমূহ',
        'Relevant Quranic Verses',
        article.quranEvidences
          .map(
            (qe) => `
              <div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 sm:p-5 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? qe.surahNameBn : qe.surahNameEn)} (${escapeHtml(qe.ref)})</span>
                  <a href="/quran/${qe.surahNumber}" class="text-xs font-medium text-[var(--np-gold)] hover:underline">${t(lang, 'কুরআন পাঠকে খুলুন →', 'Open in Reader →')}</a>
                </div>
                <p class="font-arabic text-2xl sm:text-3xl text-right leading-[2] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(qe.arabic)}</p>
                <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(qe.transliterationBn)}</p>
                <p class="text-sm font-medium text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? qe.translationBn : qe.translationEn)}</p>
                ${
                  qe.shanENuzulBn
                    ? `<div class="rounded-lg bg-[var(--np-gold-soft)]/70 px-3 py-2 text-xs text-[#7A5110] dark:text-[#F0C87B]">
                        <strong>${t(lang, 'শানে নুযুল / প্রেক্ষাপট:', 'Context / Asbab al-Nuzul:')}</strong> ${escapeHtml(lang === 'bn' ? qe.shanENuzulBn : (qe.shanENuzulEn ?? qe.shanENuzulBn))}
                      </div>`
                    : ''
                }
                <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed"><strong>${t(lang, 'ব্যাখ্যা:', 'Explanation:')}</strong> ${escapeHtml(lang === 'bn' ? qe.explanationBn : qe.explanationEn)}</p>
              </div>
            `
          )
          .join('')
      )
    : '';

  const sec4 = showEvidence
    ? sectionCard(
        'sec-hadith',
        localizeNumber(4, lang),
        'প্রাসঙ্গিক হাদিসসমূহ ও মান যাচাই',
        'Relevant Hadiths & Authenticity Grading',
        article.hadithEvidences
          .map((he) => {
            const badge = getHadithGradeBadge(he.grade);
            return `
              <div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 sm:p-5 space-y-3">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? he.bookBn : he.bookEn)}</span>
                  <span class="text-xs text-[var(--np-text-muted)]">${escapeHtml(he.reference)}</span>
                  <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.cls}">${lang === 'bn' ? badge.bn : badge.en}</span>
                </div>
                <p class="font-arabic text-xl sm:text-2xl text-right leading-[2] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(he.arabic)}</p>
                ${he.transliterationBn ? `<p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(he.transliterationBn)}</p>` : ''}
                <p class="text-sm font-medium text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? he.translationBn : he.translationEn)}</p>
                <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? he.gradeNoteBn : he.gradeNoteEn)}</p>
                <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed"><strong>${t(lang, 'ব্যাখ্যা:', 'Commentary:')}</strong> ${escapeHtml(lang === 'bn' ? he.explanationBn : he.explanationEn)}</p>
              </div>
            `;
          })
          .join('')
      )
    : '';

  const sec5 = showEvidence
    ? sectionCard(
        'sec-tafsir',
        localizeNumber(5, lang),
        showComparative ? 'বিভিন্ন তাফসিরের তুলনামূলক আলোচনা' : 'তাফসিরভিত্তিক আলোচনা',
        showComparative ? 'Comparative Tafsir Analysis' : 'Tafsir-Based Discussion',
        `<div class="grid grid-cols-1 ${showComparative ? 'md:grid-cols-2' : ''} gap-4">
          ${article.tafsirViews
            .map(
              (tv) => `
                <div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <h3 class="text-sm font-bold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? tv.workBn : tv.workEn)}</h3>
                      <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? tv.authorBn : tv.authorEn)} · ${escapeHtml(tv.verseRef)}</p>
                    </div>
                  </div>
                  <p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? tv.summaryBn : tv.summaryEn)}</p>
                  ${
                    showComparative && tv.divergenceNoteBn
                      ? `<p class="text-xs rounded-lg bg-[var(--np-gold-soft)] text-[#7A5110] dark:text-[#F0C87B] px-3 py-2">${escapeHtml(lang === 'bn' ? tv.divergenceNoteBn : (tv.divergenceNoteEn ?? tv.divergenceNoteBn))}</p>`
                      : ''
                  }
                  <p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(tv.referenceNote)}</p>
                </div>
              `
            )
            .join('')}
        </div>`
      )
    : '';

  const sec6 = showEvidence
    ? sectionCard(
        'sec-fiqh',
        localizeNumber(6, lang),
        showComparative ? 'ফিকহ, মাসআলা ও চার মাজহাবের তুলনা' : 'ফিকহ ও শরয়ি বিধান',
        showComparative ? 'Fiqh Rulings & 4-Madhab Comparison' : 'Fiqh & Shari’ah Rulings',
        `<div class="space-y-5">
          <p class="text-sm font-medium text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? article.fiqh.shariRulingBn : article.fiqh.shariRulingEn)}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${article.fiqh.classifications
              .map((cl) => {
                const badge = getFiqhLevelBadge(cl.level);
                return `
                  <div class="rounded-xl border border-[var(--np-border)] p-3.5 space-y-1">
                    <div class="flex items-center gap-2">
                      <span class="text-[11px] font-bold px-2 py-0.5 rounded-md ${badge.cls}">${lang === 'bn' ? badge.bn : badge.en}</span>
                      <span class="text-sm font-semibold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? cl.labelBn : cl.labelEn)}</span>
                    </div>
                    <p class="text-xs text-[var(--np-text-secondary)]">${escapeHtml(lang === 'bn' ? cl.detailBn : cl.detailEn)}</p>
                  </div>
                `;
              })
              .join('')}
          </div>

          ${
            showComparative && article.fiqh.madhabOpinions.length > 0
              ? `<div class="space-y-3 pt-2">
                  <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'চার মাজহাব ও আলেমদের মতামত', 'Opinions of the Four Madhabs & Scholars')}</h3>
                  <div class="overflow-x-auto">
                    <table class="w-full text-sm border border-[var(--np-border)] rounded-xl overflow-hidden min-w-[560px]">
                      <thead class="bg-[var(--np-surface-soft)] text-left text-xs text-[var(--np-text-muted)]">
                        <tr>
                          <th class="p-3 font-semibold">${t(lang, 'মাজহাব / ধারা', 'School')}</th>
                          <th class="p-3 font-semibold">${t(lang, 'মতামত', 'Ruling / Opinion')}</th>
                          <th class="p-3 font-semibold">${t(lang, 'দলিল', 'Evidence')}</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-[var(--np-border)]">
                        ${article.fiqh.madhabOpinions
                          .map(
                            (mo) => `
                              <tr>
                                <td class="p-3 font-semibold text-[var(--np-primary)] align-top whitespace-nowrap">${escapeHtml(lang === 'bn' ? mo.madhabBn : mo.madhabEn)}</td>
                                <td class="p-3 text-[var(--np-text)] align-top">${escapeHtml(lang === 'bn' ? mo.opinionBn : mo.opinionEn)}</td>
                                <td class="p-3 text-xs text-[var(--np-text-secondary)] align-top">${escapeHtml(lang === 'bn' ? mo.evidenceBn : mo.evidenceEn)}</td>
                              </tr>
                            `
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>
                  ${
                    article.fiqh.differenceReasonBn
                      ? `<p class="text-xs rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-3.5 text-[var(--np-text-secondary)]"><strong>${t(lang, 'মতপার্থক্যের কারণ:', 'Reason for Difference:')}</strong> ${escapeHtml(lang === 'bn' ? article.fiqh.differenceReasonBn : (article.fiqh.differenceReasonEn ?? article.fiqh.differenceReasonBn))}</p>`
                      : ''
                  }
                </div>`
              : ''
          }

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div class="rounded-xl bg-[var(--np-primary-soft)]/50 border border-[var(--np-primary)]/20 p-4 space-y-2">
              <h3 class="text-xs font-bold text-[var(--np-primary)]">${t(lang, 'করণীয়', 'Recommended Actions')}</h3>
              <ul class="list-disc pl-4 space-y-1 text-sm text-[var(--np-text)]">
                ${(lang === 'bn' ? article.fiqh.dosBn : article.fiqh.dosEn).map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
              </ul>
            </div>
            <div class="rounded-xl bg-[#FDECEC]/60 dark:bg-[#3A1515]/50 border border-[#9E2A2B]/20 p-4 space-y-2">
              <h3 class="text-xs font-bold text-[#9E2A2B] dark:text-[#F49797]">${t(lang, 'বর্জনীয়', 'What to Avoid')}</h3>
              <ul class="list-disc pl-4 space-y-1 text-sm text-[var(--np-text)]">
                ${(lang === 'bn' ? article.fiqh.dontsBn : article.fiqh.dontsEn).map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>`
      )
    : '';

  const sec7 = sectionCard(
    'sec-practice',
    localizeNumber(showEvidence ? 7 : 3, lang),
    'বাস্তব জীবনে প্রয়োগ, ভুল ও প্রশ্নোত্তর',
    'Practical Application, Common Mistakes & Q&A',
    `<div class="space-y-5">
      <p class="text-[15px] text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? article.practice.howToBn : article.practice.howToEn)}</p>
      <ol class="list-decimal pl-5 space-y-2 text-sm text-[var(--np-text)]">
        ${(lang === 'bn' ? article.practice.stepsBn : article.practice.stepsEn).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ol>

      ${
        article.practice.duasBn.length > 0
          ? `<div class="space-y-3">
              <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'প্রয়োজনীয় দোয়া ও জিকির', 'Essential Duas & Adhkar')}</h3>
              ${article.practice.duasBn
                .map(
                  (d) => `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-bold text-[var(--np-primary)]">${escapeHtml(d.title)}</span>
                      <span class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(d.ref)}</span>
                    </div>
                    <p class="font-arabic text-xl text-right leading-[2]" dir="rtl" lang="ar">${escapeHtml(d.arabic)}</p>
                    ${d.transliteration ? `<p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(d.transliteration)}</p>` : ''}
                    <p class="text-sm text-[var(--np-text)]">${escapeHtml(d.meaning)}</p>
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }

      ${
        article.practice.mistakesBn.length > 0
          ? `<div class="space-y-2">
              <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'সাধারণ ভুল ও সংশোধন', 'Common Mistakes & Corrections')}</h3>
              ${(lang === 'bn' ? article.practice.mistakesBn : article.practice.mistakesEn)
                .map(
                  (m) => `<div class="rounded-xl border border-[var(--np-border)] p-3.5 text-sm space-y-1">
                    <p class="text-[#9E2A2B] dark:text-[#F49797] font-medium">✕ ${escapeHtml(m.mistake)}</p>
                    <p class="text-[var(--np-primary)]">✓ ${escapeHtml(m.correction)}</p>
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }

      ${
        article.practice.faqs.length > 0
          ? `<div class="space-y-2">
              <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'গুরুত্বপূর্ণ প্রশ্নোত্তর', 'Frequently Asked Questions')}</h3>
              ${article.practice.faqs
                .map(
                  (faq) => `<details class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] px-4 py-3">
                    <summary class="text-sm font-semibold text-[var(--np-text)] cursor-pointer">${escapeHtml(lang === 'bn' ? faq.qBn : faq.qEn)}</summary>
                    <p class="text-sm text-[var(--np-text-secondary)] mt-2 leading-relaxed">${escapeHtml(lang === 'bn' ? faq.aBn : faq.aEn)}</p>
                  </details>`
                )
                .join('')}
            </div>`
          : ''
      }

      ${
        article.practice.masailBn.length > 0
          ? `<div class="space-y-1.5">
              <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'সংশ্লিষ্ট গুরুত্বপূর্ণ মাসআলা', 'Key Practical Rulings')}</h3>
              <ul class="list-disc pl-5 space-y-1 text-sm text-[var(--np-text-secondary)]">
                ${(lang === 'bn' ? article.practice.masailBn : article.practice.masailEn).map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
              </ul>
            </div>`
          : ''
      }
    </div>`
  );

  const salafBlock =
    showComparative && article.salafNotes.length > 0
      ? `<section class="np-surface rounded-2xl p-5 sm:p-7 space-y-4">
          <h2 class="text-lg font-bold text-[var(--np-text)]">${t(lang, 'সাহাবা, তাবেয়ি ও প্রামাণ্য আলেমদের ব্যাখ্যা', 'Companion, Tabi’un & Classical Scholar Insights')}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${article.salafNotes
              .map(
                (sn) => `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-1.5">
                  <div class="text-sm font-bold text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? sn.sourceBn : sn.sourceEn)}</div>
                  <p class="text-sm text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? sn.summaryBn : sn.summaryEn)}</p>
                  <p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(sn.reference)}</p>
                </div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const sec8 = sectionCard(
    'sec-summary',
    localizeNumber(showEvidence ? 8 : 4, lang),
    'সারসংক্ষেপ ও নির্ভরযোগ্য তথ্যসূত্র',
    'Summary & Verified References',
    `<div class="space-y-4">
      <p class="text-[15px] text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? article.summaryBn : article.summaryEn)}</p>
      <div class="border-t border-[var(--np-border)] pt-3">
        <h3 class="text-xs font-bold text-[var(--np-text-muted)] mb-2">${t(lang, 'তথ্যসূত্র ও গ্রন্থপঞ্জি', 'References & Bibliography')}</h3>
        <ul class="list-disc pl-5 space-y-1 text-xs text-[var(--np-text-secondary)]">
          ${article.references.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>
    </div>`
  );

  return [sec1, sec2, sec3, sec4, sec5, sec6, sec7, salafBlock, sec8].join('');
}

export function renderLibraryArticlePage(slug: string, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const article = getArticleBySlug(slug);
  if (!article) {
    return {
      html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 class="text-2xl font-bold">${t(lang, 'গবেষণা প্রবন্ধটি পাওয়া যায়নি', 'Research Article Not Found')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)]">${t(lang, 'এই বিষয়টি এখনো তালিকায় যুক্ত হয়নি অথবা অন্য ঠিকানায় রয়েছে।', 'This article is not yet published or has moved.')}</p>
        <a href="/library" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'গবেষণা লাইব্রেরিতে ফিরুন', 'Back to Library')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  recordVisit(`/library/${article.slug}`, article.titleBn, article.titleEn);
  const tier = getState().prefs.depthTier ?? 'basic';
  const saved = isBookmarked('lesson', `lib:${article.slug}`);
  const wf = WORKFLOW_LABELS[article.reviewStatus] ?? WORKFLOW_LABELS.draft;
  const related = article.relatedSlugs.map((s) => getArticleBySlug(s)).filter((x): x is EncyclopediaArticle => Boolean(x));

  const html = `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <a href="/library" class="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] transition-colors">
          ${icons.chevronLeft} <span>${t(lang, 'গবেষণা লাইব্রেরি', 'Research Library')}</span>
        </a>
        <div class="flex flex-wrap items-center gap-2">
          ${
            article.audioSurahRef
              ? `<button type="button" id="btn-lib-audio" class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] inline-flex items-center gap-1.5">
                  ${icons.play} <span>${t(lang, 'তেলাওয়াত শুনুন', 'Play Audio')}</span>
                </button>`
              : `<button type="button" id="btn-lib-tts" class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] inline-flex items-center gap-1.5">
                  ${icons.play} <span>${t(lang, 'পাঠ শুনুন', 'Listen')}</span>
                </button>`
          }
          <button type="button" id="btn-lib-bookmark" class="min-h-[36px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${saved ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
            ${icons.bookmark(saved)} <span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'বুকমার্ক', 'Bookmark')}</span>
          </button>
          <button type="button" id="btn-lib-share" class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]">
            ${t(lang, 'শেয়ার', 'Share')}
          </button>
          <button type="button" id="btn-lib-report" class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-gold)] hover:border-[var(--np-gold)]">
            ${t(lang, 'ভুল রিপোর্ট', 'Report Issue')}
          </button>
        </div>
      </div>

      <header class="np-surface rounded-2xl p-6 sm:p-8 space-y-4">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="font-semibold ${wf.tone}">${lang === 'bn' ? wf.bn : wf.en}</span>
          <span class="text-[var(--np-text-muted)]">·</span>
          <span class="text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? article.verifiedTagBn : article.verifiedTagEn)}</span>
        </div>
        ${article.arabicTitle ? `<p class="font-arabic text-2xl sm:text-3xl text-[var(--np-primary)]" dir="rtl" lang="ar">${escapeHtml(article.arabicTitle)}</p>` : ''}
        <h1 class="text-2xl sm:text-4xl font-bold text-[var(--np-text)] leading-tight">${escapeHtml(lang === 'bn' ? article.titleBn : article.titleEn)}</h1>
        <p class="text-sm sm:text-base text-[var(--np-text-secondary)]">${escapeHtml(lang === 'bn' ? article.subtitleBn : article.subtitleEn)}</p>
        ${
          article.mediaImageUrl
            ? `<img src="${escapeHtml(article.mediaImageUrl)}" alt="${escapeHtml(lang === 'bn' ? article.titleBn : article.titleEn)}" referrerpolicy="no-referrer" class="w-full max-h-72 object-cover rounded-xl border border-[var(--np-border)]" />`
            : ''
        }
        ${
          article.mediaAudioUrl
            ? `<audio controls class="w-full" src="${escapeHtml(article.mediaAudioUrl)}"></audio>`
            : ''
        }
        ${
          article.externalRoute
            ? `<div><a href="${article.externalRoute}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'ইন্টারেক্টিভ টুল / পূর্ণাঙ্গ গাইড খুলুন →', 'Open interactive tool / guide →')}</a></div>`
            : ''
        }
      </header>

      <div id="lib-feedback-banner" class="hidden rounded-xl bg-[var(--np-primary-soft)] text-[var(--np-primary)] text-xs font-medium px-4 py-2.5"></div>

      <!-- 3-Tier Depth Switcher -->
      <div class="space-y-2">
        <p class="text-xs font-semibold text-[var(--np-text-muted)]">${t(lang, 'পড়ার গভীরতা নির্বাচন করুন (তিনটি স্তর):', 'Choose reading depth tier:')}</p>
        ${renderDepthSwitcher(tier, lang)}
      </div>

      <!-- Inline Correction Report Drawer -->
      <form id="lib-report-form" class="hidden np-surface rounded-2xl p-5 space-y-3 border-[var(--np-gold)]/50">
        <h2 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'তথ্য সংশোধন বা ভুল রিপোর্ট করুন', 'Submit a Correction or Citation Issue')}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input id="rpt-section" type="text" placeholder="${t(lang, 'কোন অংশ (যেমন: হাদিস নং ৪ / তাফসির)', 'Section (e.g., Hadith #4 / Tafsir)')}" required class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          <input id="rpt-name" type="text" placeholder="${t(lang, 'আপনার নাম (ঐচ্ছিক)', 'Your name (optional)')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
        </div>
        <textarea id="rpt-issue" rows="3" required placeholder="${t(lang, 'ভুলের বিবরণ লিখুন...', 'Describe the issue or suggested correction...')}" class="w-full p-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm"></textarea>
        <input id="rpt-source" type="text" placeholder="${t(lang, 'নির্ভরযোগ্য উৎস / রেফারেন্স (ঐচ্ছিক)', 'Reliable source citation (optional)')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
        <div class="flex items-center gap-2">
          <button type="submit" class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold">${t(lang, 'রিপোর্ট জমা দিন', 'Submit Report')}</button>
          <button type="button" id="btn-cancel-report" class="px-4 py-2 rounded-lg border border-[var(--np-border)] text-xs font-medium">${t(lang, 'বাতিল', 'Cancel')}</button>
        </div>
      </form>

      <div id="lib-article-sections" class="space-y-5">
        ${renderArticleSections(article, lang, tier)}
      </div>

      ${
        related.length > 0
          ? `<section class="np-surface rounded-2xl p-6 space-y-3">
              <h2 class="text-base font-bold text-[var(--np-text)]">${t(lang, 'প্রাসঙ্গিক বিষয়সমূহ', 'Related Research Topics')}</h2>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                ${related
                  .map(
                    (rel) => `<a href="/library/${encodeURIComponent(rel.slug)}" class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-3.5 hover:border-[var(--np-primary)] transition-colors">
                      <div class="text-sm font-semibold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? rel.titleBn : rel.titleEn)}</div>
                      <div class="text-xs text-[var(--np-text-muted)] mt-1 line-clamp-2">${escapeHtml(lang === 'bn' ? rel.subtitleBn : rel.subtitleEn)}</div>
                    </a>`
                  )
                  .join('')}
              </div>
            </section>`
          : ''
      }
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const showToast = (msg: string) => {
        const banner = el.querySelector('#lib-feedback-banner') as HTMLElement | null;
        if (!banner) return;
        banner.textContent = msg;
        banner.classList.remove('hidden');
      };

      const onClick = async (e: Event) => {
        const target = e.target as HTMLElement | null;
        const depthBtn = target?.closest('[data-depth-tier]') as HTMLElement | null;
        if (depthBtn) {
          const next = depthBtn.dataset.depthTier as DepthTier;
          if (next === 'basic' || next === 'evidence' || next === 'comparative') {
            updatePrefs({ depthTier: next });
          }
          return;
        }

        if (target?.closest('#btn-lib-audio') && article.audioSurahRef) {
          playAyah(article.audioSurahRef, 1, 7, lang === 'bn' ? article.titleBn : article.titleEn);
          return;
        }

        if (target?.closest('#btn-lib-tts')) {
          if (typeof speechSynthesis !== 'undefined') {
            speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(
              `${lang === 'bn' ? article.titleBn : article.titleEn}. ${lang === 'bn' ? article.definitionBn : article.definitionEn}`
            );
            utter.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
            speechSynthesis.speak(utter);
            showToast(t(lang, 'ব্রাউজার পাঠ্য-পাঠ (TTS) চালু হয়েছে।', 'Browser speech reading started.'));
          } else {
            showToast(t(lang, 'এই ব্রাউজারে অডিও পাঠ উপলব্ধ নয়।', 'Speech playback unavailable in this browser.'));
          }
          return;
        }

        if (target?.closest('#btn-lib-bookmark')) {
          const added = toggleBookmark({
            type: 'lesson',
            key: `lib:${article.slug}`,
            titleBn: article.titleBn,
            titleEn: article.titleEn,
            subtitle: lang === 'bn' ? article.subtitleBn : article.subtitleEn,
            route: `/library/${article.slug}`,
          });
          showToast(added ? t(lang, 'বুকমার্কে সংরক্ষিত হয়েছে।', 'Added to bookmarks.') : t(lang, 'বুকমার্ক থেকে সরানো হয়েছে।', 'Removed from bookmarks.'));
          return;
        }

        if (target?.closest('#btn-lib-share')) {
          const url = window.location.href;
          try {
            if (navigator.share) {
              await navigator.share({ title: lang === 'bn' ? article.titleBn : article.titleEn, url });
            } else if (navigator.clipboard) {
              await navigator.clipboard.writeText(url);
              showToast(t(lang, 'লিংক কপি করা হয়েছে।', 'Article link copied to clipboard.'));
            }
          } catch {
            showToast(t(lang, 'শেয়ার বাতিল হয়েছে।', 'Share cancelled.'));
          }
          return;
        }

        if (target?.closest('#btn-lib-report')) {
          el.querySelector('#lib-report-form')?.classList.toggle('hidden');
          return;
        }

        if (target?.closest('#btn-cancel-report')) {
          el.querySelector('#lib-report-form')?.classList.add('hidden');
        }
      };

      const onSubmit = (e: Event) => {
        const form = e.target as HTMLFormElement | null;
        if (form?.id !== 'lib-report-form') return;
        e.preventDefault();
        const section = (el.querySelector('#rpt-section') as HTMLInputElement).value.trim();
        const issueText = (el.querySelector('#rpt-issue') as HTMLTextAreaElement).value.trim();
        const sourceSuggestion = (el.querySelector('#rpt-source') as HTMLInputElement).value.trim();
        const reporterName = (el.querySelector('#rpt-name') as HTMLInputElement).value.trim();
        if (!section || !issueText) return;
        addCorrectionReport({
          articleSlug: article.slug,
          articleTitle: lang === 'bn' ? article.titleBn : article.titleEn,
          section,
          issueText,
          sourceSuggestion: sourceSuggestion || undefined,
          reporterName: reporterName || undefined,
        });
        form.reset();
        form.classList.add('hidden');
        showToast(t(lang, 'ধন্যবাদ! আপনার সংশোধন রিপোর্ট সম্পাদনা প্যানেলে জমা হয়েছে।', 'Thank you! Your correction report has been logged for editorial review.'));
      };

      el.addEventListener('click', onClick);
      el.addEventListener('submit', onSubmit);
      return () => {
        el.removeEventListener('click', onClick);
        el.removeEventListener('submit', onSubmit);
      };
    },
  };
}
