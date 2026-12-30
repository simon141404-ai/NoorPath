import { getBiographiesByFilter } from '../core/biographiesService';
import { searchCourseLessons } from '../core/courseService';
import { escapeHtml, t } from '../core/i18n';
import { navigate } from '../core/router';
import { addRecentSearch, getState } from '../core/store';
import { ASMAUL_HUSNA } from '../data/asmaulHusnaData';
import { SIX_KALIMAS } from '../data/basicsData';
import { DUAS, HADITH_ITEMS } from '../data/duaHadithData';
import { HISTORY_ERAS } from '../data/islamicHistoryData';
import { JANAZAH_SECTIONS } from '../data/janazahData';
import { NAMAZ_LESSONS, PURIFICATION_LESSONS } from '../data/namazData';
import { QURAN_META } from '../data/quranData';
import type { Language } from '../types';
import { icons } from './icons';

interface SearchResultItem {
  title: string;
  subtitle: string;
  category: string;
  href: string;
}

let overlayEl: HTMLElement | null = null;
let prevFocusEl: HTMLElement | null = null;
let prevOverflow = '';

function getQuickTools(lang: Language): SearchResultItem[] {
  return [
    { title: t(lang, 'নামাজের সময়সূচি', 'Prayer Times'), subtitle: t(lang, 'শহরভিত্তিক আজান ও ওয়াক্ত', 'City-based daily schedule'), category: t(lang, 'টুলস', 'Tool'), href: '/prayer-times' },
    { title: t(lang, 'ডিজিটাল তাসবিহ', 'Digital Tasbih'), subtitle: t(lang, 'ইন্টারেক্টিভ জিকির গণনা', 'Interactive dhikr counter'), category: t(lang, 'টুলস', 'Tool'), href: '/tasbih' },
    { title: t(lang, 'যাকাত ক্যালকুলেটর', 'Zakat Calculator'), subtitle: t(lang, 'নিসাব ও যাকাত হিসাব', 'Nisab & Zakat calculation'), category: t(lang, 'টুলস', 'Tool'), href: '/zakat' },
    { title: t(lang, 'কিবলা কম্পাস', 'Qibla Compass'), subtitle: t(lang, 'কাবা শরীফের সঠিক দিক', 'Direction toward Makkah'), category: t(lang, 'টুলস', 'Tool'), href: '/qibla' },
    { title: t(lang, '৭-মডিউল হানাফি ফিকহ কোর্স', '7-Module Hanafi Fiqh Course'), subtitle: t(lang, 'কালেমা, পবিত্রতা ও চিত্রসহ নামাজ', 'Complete course & quizzes'), category: t(lang, 'কোর্স', 'Course'), href: '/course' },
    { title: t(lang, 'পুরুষ ও নারীর নামাজের পোস্টার', 'Men vs Women Salah Poster'), subtitle: t(lang, '৮ ধাপের তুলনামূলক চিত্র', '8-step printable comparison'), category: t(lang, 'কোর্স', 'Course'), href: '/course/poster' },
    { title: t(lang, 'হিজরি ও বাংলা ক্যালেন্ডার', 'Hijri & Bangla Calendar'), subtitle: t(lang, 'রমজান, ঈদ ও গুরুত্বপূর্ণ দিন', 'Islamic months & dates'), category: t(lang, 'টুলস', 'Tool'), href: '/calendar' },
    { title: t(lang, '৩০ দিনের প্রোডাক্টিভ প্ল্যান', '30-Day Productive Plan'), subtitle: t(lang, 'দৈনন্দিন আমল ও রুটিন', 'Daily worship checklist'), category: t(lang, 'প্ল্যান', 'Plan'), href: '/productive-life' },
  ];
}

function searchAll(rawQuery: string, lang: Language): SearchResultItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return getQuickTools(lang);

  const results: SearchResultItem[] = [];

  for (const tool of getQuickTools(lang)) {
    if (tool.title.toLowerCase().includes(q) || tool.subtitle.toLowerCase().includes(q)) {
      results.push(tool);
    }
  }

  for (const s of QURAN_META) {
    if (
      s.nameBn.toLowerCase().includes(q) ||
      s.nameEn.toLowerCase().includes(q) ||
      s.meaningBn.toLowerCase().includes(q) ||
      s.meaningEn.toLowerCase().includes(q) ||
      s.nameArabic.includes(rawQuery.trim()) ||
      String(s.number) === q
    ) {
      results.push({
        title: lang === 'bn' ? `সূরা ${s.nameBn} (${s.number})` : `Surah ${s.nameEn} (${s.number})`,
        subtitle: `${lang === 'bn' ? s.meaningBn : s.meaningEn} · ${s.nameArabic}`,
        category: t(lang, 'কুরআন', 'Quran'),
        href: `/quran/${s.number}`,
      });
      if (results.length >= 24) break;
    }
  }

  if (results.length < 24) {
    for (const c of searchCourseLessons(rawQuery)) {
      results.push({
        title: lang === 'bn' ? c.lesson.titleBn : c.lesson.titleEn,
        subtitle: lang === 'bn' ? c.module.titleBn : c.module.titleEn,
        category: t(lang, 'ফিকহ কোর্স', 'Course'),
        href: `/course/${c.module.slug}/${c.lesson.slug}`,
      });
      if (results.length >= 24) break;
    }
  }

  if (results.length < 24) {
    for (const h of HADITH_ITEMS) {
      if (
        h.translationBn.toLowerCase().includes(q) ||
        h.translationEn.toLowerCase().includes(q) ||
        h.bookBn.toLowerCase().includes(q) ||
        h.bookEn.toLowerCase().includes(q)
      ) {
        results.push({
          title: lang === 'bn' ? h.bookBn : h.bookEn,
          subtitle: lang === 'bn' ? h.translationBn : h.translationEn,
          category: t(lang, 'হাদিস', 'Hadith'),
          href: `/hadith/${h.collection}`,
        });
        if (results.length >= 24) break;
      }
    }
  }

  if (results.length < 24) {
    for (const d of DUAS) {
      if (
        d.titleBn.toLowerCase().includes(q) ||
        d.titleEn.toLowerCase().includes(q) ||
        d.meaningBn.toLowerCase().includes(q) ||
        d.meaningEn.toLowerCase().includes(q)
      ) {
        results.push({
          title: lang === 'bn' ? d.titleBn : d.titleEn,
          subtitle: lang === 'bn' ? d.meaningBn : d.meaningEn,
          category: t(lang, 'দোয়া', 'Dua'),
          href: `/dua/${d.category}`,
        });
        if (results.length >= 24) break;
      }
    }
  }

  if (results.length < 24) {
    for (const n of ASMAUL_HUSNA) {
      if (
        n.bn.toLowerCase().includes(q) ||
        n.en.toLowerCase().includes(q) ||
        n.meaningBn.toLowerCase().includes(q) ||
        n.meaningEn.toLowerCase().includes(q) ||
        n.arabic.includes(rawQuery.trim())
      ) {
        results.push({
          title: lang === 'bn' ? `${n.bn} — ${n.meaningBn}` : `${n.en} — ${n.meaningEn}`,
          subtitle: n.arabic,
          category: t(lang, '৯৯ নাম', '99 Names'),
          href: '/names',
        });
        if (results.length >= 24) break;
      }
    }
  }

  if (results.length < 24) {
    for (const b of getBiographiesByFilter('all')) {
      if (
        b.nameBn.toLowerCase().includes(q) ||
        b.nameEn.toLowerCase().includes(q) ||
        b.shortSummaryBn.toLowerCase().includes(q) ||
        b.shortSummaryEn.toLowerCase().includes(q)
      ) {
        results.push({
          title: lang === 'bn' ? b.nameBn : b.nameEn,
          subtitle: lang === 'bn' ? b.titleBn : b.titleEn,
          category: t(lang, 'জীবনী', 'Biography'),
          href: `/biography/${b.slug}`,
        });
        if (results.length >= 24) break;
      }
    }
  }

  if (results.length < 24) {
    for (const l of [...NAMAZ_LESSONS, ...Object.values(PURIFICATION_LESSONS)]) {
      if (
        l.titleBn.toLowerCase().includes(q) ||
        l.titleEn.toLowerCase().includes(q) ||
        l.summaryBn.toLowerCase().includes(q) ||
        l.summaryEn.toLowerCase().includes(q)
      ) {
        results.push({
          title: lang === 'bn' ? l.titleBn : l.titleEn,
          subtitle: lang === 'bn' ? l.summaryBn : l.summaryEn,
          category: t(lang, 'নামাজ ও পবিত্রতা', 'Salah'),
          href: l.category === 'purification' ? `/${l.slug}` : `/namaz/${l.slug}`,
        });
        if (results.length >= 24) break;
      }
    }
  }

  if (results.length < 24) {
    for (const k of SIX_KALIMAS) {
      if (
        k.titleBn.toLowerCase().includes(q) ||
        k.titleEn.toLowerCase().includes(q) ||
        k.meaningBn.toLowerCase().includes(q) ||
        k.transliterationBn.toLowerCase().includes(q)
      ) {
        results.push({
          title: lang === 'bn' ? k.titleBn : k.titleEn,
          subtitle: lang === 'bn' ? k.meaningBn : k.meaningEn,
          category: t(lang, 'কালেমা ও ঈমান', 'Kalima'),
          href: '/basics',
        });
        if (results.length >= 24) break;
      }
    }
  }

  if (results.length < 24) {
    for (const j of JANAZAH_SECTIONS) {
      if (
        j.titleBn.toLowerCase().includes(q) ||
        j.titleEn.toLowerCase().includes(q) ||
        j.summaryBn.toLowerCase().includes(q)
      ) {
        results.push({
          title: lang === 'bn' ? j.titleBn : j.titleEn,
          subtitle: j.summaryBn,
          category: t(lang, 'জানাজা ও দাফন', 'Janazah'),
          href: '/janazah',
        });
        if (results.length >= 24) break;
      }
    }
  }

  if (results.length < 24) {
    for (const era of HISTORY_ERAS) {
      if (
        era.titleBn.toLowerCase().includes(q) ||
        era.titleEn.toLowerCase().includes(q) ||
        era.summaryBn.toLowerCase().includes(q)
      ) {
        results.push({
          title: lang === 'bn' ? era.titleBn : era.titleEn,
          subtitle: lang === 'bn' ? era.periodBn : era.periodEn,
          category: t(lang, 'ইতিহাস', 'History'),
          href: '/history',
        });
        if (results.length >= 24) break;
      }
    }
  }

  return results.slice(0, 16);
}

function renderResultsHtml(query: string, lang: Language): string {
  const hits = searchAll(query, lang);
  const recent = getState().recentSearches;

  if (hits.length === 0) {
    return `
      <div class="py-10 px-4 text-center space-y-2">
        <p class="text-sm font-medium text-[var(--np-text)]">${t(lang, 'কোনো ফলাফল পাওয়া যায়নি', 'No matching results found')}</p>
        <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'অন্য শব্দ দিয়ে খুঁজুন — যেমন: ফাতিহা, ওযু, যাকাত, দোয়া।', 'Try another term like Fatiha, Wudu, Zakat, or Dua.')}</p>
      </div>
    `;
  }

  const recentBlock =
    !query.trim() && recent.length > 0
      ? `
        <div class="px-4 pt-3 pb-2 border-b border-[var(--np-border)]">
          <p class="text-[11px] font-semibold text-[var(--np-text-muted)] mb-2">${t(lang, 'সাম্প্রতিক অনুসন্ধান', 'Recent Searches')}</p>
          <div class="flex flex-wrap gap-1.5">
            ${recent
              .slice(0, 5)
              .map(
                (r) => `<button type="button" data-search-suggest="${escapeHtml(r)}" class="px-2.5 py-1 rounded-md bg-[var(--np-surface-soft)] text-xs text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] transition-colors">${escapeHtml(r)}</button>`
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  return `
    ${recentBlock}
    <div class="px-4 pt-3 pb-1 text-[11px] font-semibold text-[var(--np-text-muted)]">
      ${query.trim() ? t(lang, `ফলাফল (${hits.length})`, `Results (${hits.length})`) : t(lang, 'দ্রুত টুলস ও কোর্স', 'Quick Tools & Guides')}
    </div>
    <ul class="divide-y divide-[var(--np-border)] px-2 pb-2">
      ${hits
        .map(
          (item) => `
          <li>
            <button
              type="button"
              data-search-go="${escapeHtml(item.href)}"
              class="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[var(--np-surface-soft)] transition-colors flex items-center justify-between gap-3 group"
            >
              <div class="min-w-0">
                <div class="text-sm font-semibold text-[var(--np-text)] group-hover:text-[var(--np-primary)] truncate">${escapeHtml(item.title)}</div>
                <div class="text-xs text-[var(--np-text-muted)] truncate mt-0.5">${escapeHtml(item.subtitle)}</div>
              </div>
              <span class="text-[11px] font-medium text-[var(--np-text-muted)] shrink-0 whitespace-nowrap">${escapeHtml(item.category)}</span>
            </button>
          </li>`
        )
        .join('')}
    </ul>
  `;
}

function onModalKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeSearchModal();
  }
}

export function closeSearchModal() {
  if (!overlayEl) return;
  document.removeEventListener('keydown', onModalKeyDown);
  overlayEl.remove();
  overlayEl = null;
  document.body.style.overflow = prevOverflow;
  prevFocusEl?.focus?.();
  prevFocusEl = null;
}

export function openSearchModal(initialQuery = '') {
  if (overlayEl) {
    const input = overlayEl.querySelector('#np-global-search-input') as HTMLInputElement | null;
    const results = overlayEl.querySelector('#np-global-search-results') as HTMLElement | null;
    if (input && initialQuery) {
      input.value = initialQuery;
      if (results) results.innerHTML = renderResultsHtml(initialQuery, getState().prefs.language);
    }
    input?.focus();
    return;
  }

  const lang = getState().prefs.language;
  prevFocusEl = document.activeElement as HTMLElement | null;
  prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  const overlay = document.createElement('div');
  overlay.id = 'np-search-modal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', t(lang, 'অনুসন্ধান', 'Global Search'));
  overlay.className = 'fixed inset-0 z-[80] flex items-start justify-center pt-[8vh] px-4 pb-6 bg-black/50 backdrop-blur-[2px] np-page-enter';

  overlay.innerHTML = `
    <div class="np-modal-in w-full max-w-xl bg-[var(--np-surface)] border border-[var(--np-border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
      <form id="np-global-search-form" class="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--np-border)] shrink-0">
        <span class="text-[var(--np-text-muted)] shrink-0">${icons.search}</span>
        <input
          id="np-global-search-input"
          type="text"
          inputmode="search"
          autocomplete="off"
          placeholder="${t(lang, 'কুরআন, হাদিস, দোয়া, নামাজ বা টুলস খুঁজুন...', 'Search Quran, Hadith, Duas, Salah or tools...')}"
          class="flex-1 min-w-0 bg-transparent text-sm text-[var(--np-text)] placeholder:text-[var(--np-text-muted)] focus:outline-none"
        />
        <button
          type="button"
          data-close-search
          aria-label="${t(lang, 'বন্ধ করুন', 'Close search')}"
          class="h-10 w-10 rounded-lg text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)] inline-flex items-center justify-center shrink-0"
        >
          ${icons.close}
        </button>
      </form>
      <div id="np-global-search-results" class="overflow-y-auto flex-1">
        ${renderResultsHtml('', lang)}
      </div>
      <div class="px-4 py-2.5 border-t border-[var(--np-border)] bg-[var(--np-surface-soft)]/50 flex items-center justify-between gap-2 text-[11px] text-[var(--np-text-muted)] shrink-0">
        <span>${t(lang, 'Enter চাপলে পূর্ণ অনুসন্ধান পাতা খুলবে', 'Press Enter for full search page')}</span>
        <span>${t(lang, 'Esc = বন্ধ', 'Esc to close')}</span>
      </div>
    </div>
  `;

  const input = overlay.querySelector('#np-global-search-input') as HTMLInputElement;
  const resultsEl = overlay.querySelector('#np-global-search-results') as HTMLElement;
  const form = overlay.querySelector('#np-global-search-form') as HTMLFormElement;

  input.addEventListener('input', () => {
    resultsEl.innerHTML = renderResultsHtml(input.value, getState().prefs.language);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (val) addRecentSearch(val);
    closeSearchModal();
    navigate(val ? `/search?q=${encodeURIComponent(val)}` : '/search');
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeSearchModal();
      return;
    }
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('[data-close-search]')) {
      closeSearchModal();
      return;
    }
    const suggest = target.closest('[data-search-suggest]') as HTMLElement | null;
    if (suggest) {
      const q = suggest.dataset.searchSuggest ?? '';
      input.value = q;
      resultsEl.innerHTML = renderResultsHtml(q, getState().prefs.language);
      input.focus();
      return;
    }
    const go = target.closest('[data-search-go]') as HTMLElement | null;
    if (go) {
      const href = go.dataset.searchGo ?? '/';
      if (input.value.trim()) addRecentSearch(input.value.trim());
      closeSearchModal();
      navigate(href);
    }
  });

  document.body.appendChild(overlay);
  overlayEl = overlay;
  document.addEventListener('keydown', onModalKeyDown);
  if (initialQuery) {
    input.value = initialQuery;
    resultsEl.innerHTML = renderResultsHtml(initialQuery, getState().prefs.language);
  }
  requestAnimationFrame(() => input.focus());
}
