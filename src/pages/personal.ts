import { BANGLADESH_CITIES, CALC_METHODS } from '../constants';
import { icons } from '../components/icons';
import { THEME_PRESETS } from '../core/themes';
import { escapeHtml, t } from '../core/i18n';
import { localizeNumber } from '../core/calculations';
import {
  addRecentSearch,
  clearRecentSearches,
  exportUserDataJSON,
  getState,
  resetAllLocalData,
  toggleBookmark,
  updatePrefs,
} from '../core/store';
import { ASMAUL_HUSNA } from '../data/asmaulHusnaData';
import { SIX_KALIMAS } from '../data/basicsData';
import { DUAS, HADITH_ITEMS } from '../data/duaHadithData';
import { HISTORY_ERAS } from '../data/islamicHistoryData';
import { JANAZAH_SECTIONS } from '../data/janazahData';
import { NAMAZ_LESSONS, PURIFICATION_LESSONS } from '../data/namazData';
import { clearQuranOfflineCache, getCachedSurahNumbers } from '../core/quranAdapter';
import { getBiographiesByFilter } from '../core/biographiesService';
import { searchCourseLessons } from '../core/courseService';
import { searchBundledAyahs } from '../core/quranAyahSearch';
import { quranAyahHref } from '../core/quranExtras';
import { QURAN_META } from '../data/quranData';
import { FAMOUS_AYAHS } from '../data/quranGuideData';
import type { AsrMethod, CalcMethodId, Language, ThemeMode } from '../types';

export interface PWAInstallController {
  isInstallable: () => boolean;
  isIOS: () => boolean;
  isStandalone: () => boolean;
  triggerInstall: () => Promise<boolean>;
}

let activeSearch = '';
let searchCat: 'all' | 'course' | 'quran' | 'namaz' | 'hadith' | 'dua' | 'bio' = 'all';

export function renderSearchPage(lang: Language, initialQuery = ''): { html: string; mount: (el: HTMLElement) => () => void } {
  if (initialQuery) activeSearch = initialQuery;
  const state = getState();
  const q = activeSearch.trim().toLowerCase();

  type Hit = { type: 'course' | 'quran' | 'namaz' | 'hadith' | 'dua' | 'bio'; title: string; snippet: string; href: string; label: string };
  const hits: Hit[] = [];

  if (q) {
    QURAN_META.forEach((s) => {
      if (s.nameBn.includes(q) || s.nameEn.toLowerCase().includes(q) || s.meaningBn.includes(q) || s.meaningEn.toLowerCase().includes(q) || String(s.number) === q) {
        hits.push({
          type: 'quran',
          title: lang === 'bn' ? `সূরা ${s.nameBn}` : `Surah ${s.nameEn}`,
          snippet: `${lang === 'bn' ? s.meaningBn : s.meaningEn} · ${s.nameArabic}`,
          href: `/quran/${s.number}`,
          label: t(lang, 'কুরআন', 'Quran'),
        });
      }
    });
    searchBundledAyahs(activeSearch).forEach((hit) => {
      hits.push({
        type: 'quran',
        title: lang === 'bn'
          ? `সূরা ${hit.nameBn} — আয়াত ${localizeNumber(hit.ayahNumber, 'bn')}`
          : `Surah ${hit.nameEn} — Ayah ${hit.ayahNumber}`,
        snippet: lang === 'bn' ? hit.snippetBn : hit.snippetEn,
        href: quranAyahHref(hit.surahNumber, hit.ayahNumber),
        label: t(lang, 'কুরআন · আয়াত', 'Quran · Ayah'),
      });
    });
    [...NAMAZ_LESSONS, ...Object.values(PURIFICATION_LESSONS)].forEach((l) => {
      if (l.titleBn.includes(q) || l.titleEn.toLowerCase().includes(q) || l.summaryBn.includes(q) || l.summaryEn.toLowerCase().includes(q)) {
        hits.push({
          type: 'namaz',
          title: lang === 'bn' ? l.titleBn : l.titleEn,
          snippet: lang === 'bn' ? l.summaryBn : l.summaryEn,
          href: l.category === 'purification' ? `/${l.slug}` : `/namaz/${l.slug}`,
          label: t(lang, 'নামাজ ও পবিত্রতা', 'Salah'),
        });
      }
    });
    HADITH_ITEMS.forEach((h) => {
      if (h.translationBn.includes(q) || h.translationEn.toLowerCase().includes(q) || h.bookBn.includes(q) || h.bookEn.toLowerCase().includes(q)) {
        hits.push({
          type: 'hadith',
          title: lang === 'bn' ? h.bookBn : h.bookEn,
          snippet: lang === 'bn' ? h.translationBn : h.translationEn,
          href: `/hadith/${h.collection}`,
          label: t(lang, 'হাদিস', 'Hadith'),
        });
      }
    });
    DUAS.forEach((d) => {
      if (d.titleBn.includes(q) || d.titleEn.toLowerCase().includes(q) || d.meaningBn.includes(q) || d.meaningEn.toLowerCase().includes(q)) {
        hits.push({
          type: 'dua',
          title: lang === 'bn' ? d.titleBn : d.titleEn,
          snippet: lang === 'bn' ? d.meaningBn : d.meaningEn,
          href: `/dua/${d.category}`,
          label: t(lang, 'দোয়া', 'Dua'),
        });
      }
    });
    SIX_KALIMAS.forEach((k) => {
      if (k.titleBn.includes(q) || k.titleEn.toLowerCase().includes(q) || k.meaningBn.includes(q) || k.transliterationBn.includes(q)) {
        hits.push({
          type: 'namaz',
          title: lang === 'bn' ? k.titleBn : k.titleEn,
          snippet: lang === 'bn' ? k.meaningBn : k.meaningEn,
          href: '/basics',
          label: t(lang, 'কালেমা ও ঈমান', 'Kalima'),
        });
      }
    });
    ASMAUL_HUSNA.forEach((n) => {
      if (n.bn.includes(q) || n.en.toLowerCase().includes(q) || n.meaningBn.includes(q) || n.meaningEn.toLowerCase().includes(q) || n.arabic.includes(q)) {
        hits.push({
          type: 'dua',
          title: lang === 'bn' ? `${n.bn} — ${n.meaningBn}` : `${n.en} — ${n.meaningEn}`,
          snippet: `${n.arabic} · ${n.descBn}`,
          href: '/names',
          label: t(lang, 'আল্লাহর ৯৯টি নাম', '99 Names'),
        });
      }
    });
    JANAZAH_SECTIONS.forEach((j) => {
      if (j.titleBn.includes(q) || j.titleEn.toLowerCase().includes(q) || j.summaryBn.includes(q)) {
        hits.push({
          type: 'namaz',
          title: lang === 'bn' ? j.titleBn : j.titleEn,
          snippet: j.summaryBn,
          href: '/janazah',
          label: t(lang, 'জানাজা ও দাফন', 'Janazah'),
        });
      }
    });
    FAMOUS_AYAHS.forEach((a) => {
      if (a.titleBn.includes(q) || a.titleEn.toLowerCase().includes(q) || a.translationBn.includes(q)) {
        hits.push({
          type: 'quran',
          title: lang === 'bn' ? a.titleBn : a.titleEn,
          snippet: lang === 'bn' ? a.translationBn : a.translationEn,
          href: '/quran/guide',
          label: t(lang, 'তাফসির ও গাইড', 'Quran Guide'),
        });
      }
    });
    getBiographiesByFilter('all', q).forEach((p) => {
      hits.push({
        type: 'bio',
        title: lang === 'bn' ? p.nameBn : p.nameEn,
        snippet: lang === 'bn' ? p.shortSummaryBn : p.shortSummaryEn,
        href: p.seerahLink ? '/seerah' : `/biography/${p.slug}`,
        label: t(lang, 'জীবনী ও সীরাত', 'Biography'),
      });
    });
    HISTORY_ERAS.forEach((h) => {
      if (h.titleBn.includes(q) || h.titleEn.toLowerCase().includes(q) || h.summaryBn.includes(q)) {
        hits.push({
          type: 'bio',
          title: lang === 'bn' ? h.titleBn : h.titleEn,
          snippet: lang === 'bn' ? h.summaryBn : h.summaryEn,
          href: '/history',
          label: t(lang, 'ইসলামের ইতিহাস', 'History'),
        });
      }
    });
    searchCourseLessons(q).forEach((hit) => {
      hits.push({
        type: 'course',
        title: lang === 'bn' ? hit.lesson.titleBn : hit.lesson.titleEn,
        snippet: hit.lesson.summaryBn,
        href: hit.route,
        label: t(lang, `ফিকহ কোর্স · মডিউল ${hit.module.number}`, `Course · Module ${hit.module.number}`),
      });
    });
  }

  const visible = searchCat === 'all' ? hits : hits.filter((h) => h.type === searchCat);

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header>
        <h1 class="text-3xl font-bold">${t(lang, 'অনুসন্ধান', 'Global Search')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] mt-1">${t(lang, 'কুরআনের সূরা, নামাজের পাঠ, হাদিস ও দোয়া খুঁজুন।', 'Search across Surahs, Salah lessons, Hadith, and Duas.')}</p>
      </header>

      <form id="global-search-form" class="flex gap-2">
        <div class="relative flex-1">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="global-search-input" type="search" value="${escapeHtml(activeSearch)}" placeholder="${t(lang, 'যেমন: ফাতিহা, ফজর, ওযু, ক্ষমা...', 'e.g. Fatihah, Fajr, Wudu, forgiveness...')}" aria-label="${t(lang, 'অনুসন্ধান শব্দ', 'Search query')}" class="w-full h-12 pl-11 pr-4 rounded-xl bg-[var(--np-surface)] border border-[var(--np-border)] text-sm" />
        </div>
        <button type="submit" class="np-btn-primary px-5 rounded-xl text-sm font-semibold whitespace-nowrap">${t(lang, 'খুঁজুন', 'Search')}</button>
      </form>

      <div class="flex flex-wrap gap-1.5">
        ${([
          ['all', t(lang, 'সবগুলো', 'All')],
          ['course', t(lang, 'ফিকহ কোর্স', 'Fiqh Course')],
          ['bio', t(lang, 'জীবনী ও ইতিহাস', 'Biographies')],
          ['quran', t(lang, 'কুরআন', 'Quran')],
          ['namaz', t(lang, 'নামাজ', 'Salah')],
          ['hadith', t(lang, 'হাদিস', 'Hadith')],
          ['dua', t(lang, 'দোয়া', 'Duas')],
        ] as const)
          .map(
            ([id, label]) => `<button type="button" data-scat="${id}" class="px-3 py-1.5 rounded-lg text-xs font-medium border ${searchCat === id ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">${label}</button>`
          )
          .join('')}
      </div>

      ${
        !q
          ? `<section class="np-surface rounded-2xl p-6 space-y-4">
              <div>
                <h2 class="text-sm font-semibold text-[var(--np-text-secondary)] mb-2">${t(lang, 'জনপ্রিয় অনুসন্ধান', 'Suggestions')}</h2>
                <div class="flex flex-wrap gap-2">
                  ${(lang === 'bn' ? ['ফাতিহা', 'ফজর', 'ওযু', 'ইখলাস', 'সফর', 'ক্ষমা'] : ['Fatihah', 'Fajr', 'Wudu', 'Ikhlas', 'Travel', 'Forgiveness'])
                    .map((s) => `<button type="button" data-suggest="${s}" class="px-3 py-1.5 rounded-lg border border-[var(--np-border)] text-xs hover:border-[var(--np-primary)]">${s}</button>`)
                    .join('')}
                </div>
              </div>
              ${
                state.recentSearches.length > 0
                  ? `<div class="pt-4 border-t border-[var(--np-border)]">
                      <div class="flex items-center justify-between mb-2">
                        <h2 class="text-sm font-semibold text-[var(--np-text-secondary)]">${t(lang, 'সাম্প্রতিক অনুসন্ধান', 'Recent Searches')}</h2>
                        <button type="button" id="btn-clear-searches" class="text-xs text-[var(--np-danger)] hover:underline">${t(lang, 'ইতিহাস মুছুন', 'Clear history')}</button>
                      </div>
                      <div class="flex flex-wrap gap-2">
                        ${state.recentSearches.map((s) => `<button type="button" data-suggest="${escapeHtml(s)}" class="px-3 py-1 rounded-lg bg-[var(--np-surface-soft)] text-xs">${escapeHtml(s)}</button>`).join('')}
                      </div>
                    </div>`
                  : ''
              }
            </section>`
          : visible.length === 0
            ? `<div class="np-surface rounded-2xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কোনো ফলাফল পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।', 'No results found. Try another keyword.')}</div>`
            : `<div class="space-y-3">
                ${visible
                  .map(
                    (hit) => `<a href="${hit.href}" class="np-surface rounded-xl p-5 block hover:border-[var(--np-primary)] transition-colors">
                      <div class="text-xs text-[var(--np-gold)] font-medium">${hit.label}</div>
                      <div class="text-base font-bold mt-1 text-[var(--np-text)]">${hit.title}</div>
                      <div class="text-sm text-[var(--np-text-secondary)] mt-1 line-clamp-2">${hit.snippet}</div>
                    </a>`
                  )
                  .join('')}
              </div>`
      }
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const rerender = () => {
        const next = renderSearchPage(getState().prefs.language);
        el.innerHTML = next.html;
        next.mount(el);
      };
      const form = el.querySelector('#global-search-form');
      const input = el.querySelector('#global-search-input') as HTMLInputElement | null;
      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        activeSearch = input?.value ?? '';
        addRecentSearch(activeSearch);
        rerender();
      });
      input?.addEventListener('input', () => {
        activeSearch = input.value;
        rerender();
        const ref = el.querySelector('#global-search-input') as HTMLInputElement | null;
        if (ref) {
          ref.focus();
          ref.setSelectionRange(ref.value.length, ref.value.length);
        }
      });
      el.addEventListener('click', (e) => {
        const target = e.target as HTMLElement | null;
        const cat = target?.closest('[data-scat]') as HTMLElement | null;
        if (cat) {
          searchCat = cat.dataset.scat as typeof searchCat;
          rerender();
          return;
        }
        const sug = target?.closest('[data-suggest]') as HTMLElement | null;
        if (sug) {
          activeSearch = sug.dataset.suggest ?? '';
          addRecentSearch(activeSearch);
          rerender();
          return;
        }
        if (target?.closest('#btn-clear-searches')) {
          clearRecentSearches();
          rerender();
        }
      });
      return () => {};
    },
  };
}

export function renderBookmarksPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const { bookmarks } = getState();
  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header>
        <h1 class="text-3xl font-bold">${t(lang, 'সংরক্ষিত বুকমার্ক', 'Saved Bookmarks')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] mt-1">${t(lang, 'আপনার সংরক্ষিত আয়াত, হাদিস, দোয়া ও নামাজ পাঠসমূহ।', 'Your saved Quran verses, Hadith, Duas, and Salah lessons.')}</p>
      </header>
      ${
        bookmarks.length === 0
          ? `<div class="np-surface rounded-2xl p-10 text-center space-y-3">
              <p class="text-sm text-[var(--np-text-muted)]">${t(lang, 'এখনো কোনো বুকমার্ক সংরক্ষণ করা হয়নি।', 'No bookmarks saved yet.')}</p>
              <div class="flex justify-center gap-3">
                <a href="/quran/1" class="np-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">${t(lang, 'কুরআন পড়ুন', 'Read Quran')}</a>
                <a href="/dua" class="np-btn-secondary px-4 py-2 rounded-lg text-sm font-semibold">${t(lang, 'দোয়া দেখুন', 'Browse Duas')}</a>
              </div>
            </div>`
          : `<div class="space-y-3">
              ${bookmarks
                .map(
                  (b) => `
                  <div class="np-surface rounded-xl p-5 flex items-start justify-between gap-4">
                    <a href="${b.route}" class="min-w-0 flex-1 group">
                      <div class="text-xs text-[var(--np-gold)] font-medium">${b.type.toUpperCase()}</div>
                      <div class="font-bold text-[var(--np-text)] group-hover:text-[var(--np-primary)] mt-0.5">${lang === 'bn' ? b.titleBn : b.titleEn}</div>
                      ${b.subtitle ? `<p class="text-sm text-[var(--np-text-secondary)] mt-1 line-clamp-2">${escapeHtml(b.subtitle)}</p>` : ''}
                    </a>
                    <button type="button" data-rm-bm="${b.type}::${b.key}" class="min-h-[36px] px-3 rounded-lg border border-[var(--np-border)] text-xs text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)] shrink-0">${t(lang, 'সরান', 'Remove')}</button>
                  </div>
                `
                )
                .join('')}
            </div>`
      }
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      el.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement | null)?.closest('[data-rm-bm]') as HTMLElement | null;
        if (!btn?.dataset.rmBm) return;
        const [type, key] = btn.dataset.rmBm.split('::');
        const match = getState().bookmarks.find((b) => b.type === type && b.key === key);
        if (match) toggleBookmark(match);
      });
      return () => {};
    },
  };
}

export { renderSettingsPage } from './settings';
