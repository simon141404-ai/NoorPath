import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { localizeNumber } from '../core/calculations';
import {
  fetchSectionHadiths,
  fetchSections,
  FULL_COLLECTIONS,
  HADITH_LANGS,
  type ApiHadith,
  type ApiSection,
  type HadithLangCode,
} from '../core/hadithApi';
import { escapeHtml, t } from '../core/i18n';
import type { Language } from '../types';

const PAGE_SIZE = 20;
const sectionCache = new Map<string, ApiSection[]>();
const hadithCache = new Map<string, ApiHadith[]>();

let activeLang: HadithLangCode = 'ben';
let activeSection = 1;

function cacheKey(slug: string, lang: HadithLangCode, section: number): string {
  return `${slug}:${lang}:${section}`;
}

/** Filters the loaded book by narration number or by any keyword in the text. */
function filterHadiths(list: ApiHadith[], query: string): ApiHadith[] {
  const raw = query.trim();
  if (!raw) return list;
  const digits = raw.replace(/[^\d০-৯]/g, '').replace(/[০-৯]/g, (digit) => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)));
  const number = Number(digits);
  const lower = raw.toLowerCase();
  return list.filter((h) => {
    if (digits && Number.isFinite(number) && h.number === number) return true;
    if (digits && String(h.number).includes(digits)) return true;
    return String(h.text ?? '').toLowerCase().includes(lower);
  });
}

export function renderFullHadithBrowser(slug: string, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const meta = FULL_COLLECTIONS.find((c) => c.slug === slug)!;
  const language = meta.languages.includes(activeLang) ? activeLang : meta.languages[0];

  const html = `
    <section id="np-full-hadith" class="np-surface rounded-2xl p-5 sm:p-6 space-y-4" data-hadith-full="${slug}" data-lang="${language}">
      <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="min-w-0">
          <p class="text-[11px] font-semibold text-[var(--np-gold)]">${t(lang, 'সম্পূর্ণ গ্রন্থ · অধ্যায়ভিত্তিক', 'Complete collection · by book')}</p>
          <h2 class="text-lg font-bold mt-0.5">${escapeHtml(lang === 'bn' ? meta.titleBn : meta.titleEn)}</h2>
          <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${escapeHtml(lang === 'bn' ? meta.authorBn : meta.authorEn)}</p>
        </div>
        <div class="flex flex-wrap gap-1" role="group" aria-label="${t(lang, 'হাদিসের ভাষা', 'Hadith language')}">
          ${meta.languages
            .map((code) => {
              const option = HADITH_LANGS.find((l) => l.code === code)!;
              const active = code === language;
              return `<button type="button" data-hadith-lang="${code}" aria-pressed="${active ? 'true' : 'false'}" class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                active
                  ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
                  : 'bg-[var(--np-surface)] text-[var(--np-text-secondary)] border-[var(--np-border)] hover:border-[var(--np-primary)]'
              }">${escapeHtml(lang === 'bn' ? option.labelBn : option.labelEn)}</button>`;
            })
            .join('')}
        </div>
      </header>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label for="np-hadith-section" class="text-xs font-semibold text-[var(--np-text-secondary)] shrink-0">${t(lang, 'অধ্যায়', 'Book')}</label>
        <select id="np-hadith-section" class="flex-1 h-10 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm" ${language ? '' : 'disabled'}>
          <option value="">${t(lang, 'অধ্যায় তালিকা লোড হচ্ছে…', 'Loading books…')}</option>
        </select>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-hadith-section-step="-1" class="h-9 w-9 rounded-lg border border-[var(--np-border)] inline-flex items-center justify-center text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]" aria-label="${t(lang, 'আগের অধ্যায়', 'Previous book')}">${icons.chevronLeft}</button>
          <button type="button" data-hadith-section-step="1" class="h-9 w-9 rounded-lg border border-[var(--np-border)] inline-flex items-center justify-center text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]" aria-label="${t(lang, 'পরের অধ্যায়', 'Next book')}">${icons.chevronRight}</button>
        </div>
      </div>

      <div class="relative">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
        <input
          id="np-hadith-search"
          type="search"
          autocomplete="off"
          placeholder="${t(lang, 'এই অধ্যায়ে হাদিস নম্বর বা শব্দ দিয়ে খুঁজুন…', 'Search this book by number or keyword…')}"
          class="w-full h-10 pl-9 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)] placeholder:text-[var(--np-text-muted)] focus:outline-none focus:border-[var(--np-primary)]"
        />
      </div>

      <div id="np-full-hadith-body" class="space-y-4" aria-live="polite">
        <div class="py-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'হাদিস লোড হচ্ছে…', 'Loading narrations…')}</div>
      </div>

      <p class="text-[11px] text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-3 leading-relaxed">
        ${t(
          lang,
          'সূত্র: ওপেন হাদিস ডেটাসেট (fawazahmed0/hadith-api)। অনুবাদ ও সংখ্যায়ন প্রকাশকের সংস্করণ অনুসারে; প্রয়োজনীয় ক্ষেত্রে মূল গ্রন্থের সঙ্গে মিলিয়ে দেখুন।',
          'Source: open hadith dataset (fawazahmed0/hadith-api). Numbering follows the publisher edition; verify against the printed original where needed.'
        )}
      </p>
    </section>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const root = el.querySelector('#np-full-hadith') as HTMLElement | null;
      if (!root) return () => {};
      // Re-query on every use: the surrounding page can re-render its innerHTML.
      const bodyRef = () => root.querySelector('#np-full-hadith-body') as HTMLElement | null;
      const selectRef = () => root.querySelector('#np-hadith-section') as HTMLSelectElement | null;
      let sections: ApiSection[] = sectionCache.get(cacheKey(slug, language, 0)) ?? [];
      let hadiths: ApiHadith[] = [];
      let visible = PAGE_SIZE;
      let query = '';
      let requestSeq = 0;

      const hadithText = (h: ApiHadith) =>
        h.text
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

      const renderList = () => {
        const bodyEl = bodyRef();
        if (!bodyEl || !root.isConnected) return;
        if (hadiths.length === 0) {
          bodyEl.innerHTML = `<div class="py-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এই অধ্যায়ে এই ভাষায় কোনো হাদিস পাওয়া যায়নি। অন্য ভাষা চেষ্টা করুন।', 'No narrations in this language for this book. Try another language.')}</div>`;
          return;
        }
        const source = filterHadiths(hadiths, query);
        if (source.length === 0) {
          bodyEl.innerHTML = `<div class="py-10 text-center text-sm text-[var(--np-text-muted)]">${t(
            lang,
            'এই অনুসন্ধানে কোনো হাদিস পাওয়া যায়নি।',
            'No narration matched this search.'
          )}</div>`;
          return;
        }
        const shown = source.slice(0, visible);
        bodyEl.innerHTML = `
          <div class="flex items-center justify-between text-xs text-[var(--np-text-muted)]">
            <span>${t(lang, 'মোট', 'Total')} ${localizeNumber(source.length, lang)} ${t(lang, 'টি হাদিস', 'narrations')}</span>
            <span>${t(lang, 'দেখানো হচ্ছে', 'Showing')} ${localizeNumber(shown.length, lang)}</span>
          </div>
          ${shown
            .map(
              (h) => `
              <article class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)] p-4 space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--np-primary-soft)] text-[var(--np-primary)]">#${localizeNumber(h.number, lang)}</span>
                  <button type="button" data-copy-full-hadith="${h.number}" class="min-h-[30px] px-2 rounded-lg border border-[var(--np-border)] text-[11px] font-medium text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] inline-flex items-center gap-1">${icons.copy}<span>${t(lang, 'কপি', 'Copy')}</span></button>
                </div>
                <div class="np-hadith-text text-sm leading-relaxed text-[var(--np-text)] space-y-2 ${language === 'ara' || language === 'urd' ? 'text-right' : ''}" dir="${language === 'ara' || language === 'urd' ? 'rtl' : 'ltr'}">
                  ${hadithText(h)
                    .map((p) => `<p>${escapeHtml(p)}</p>`)
                    .join('')}
                </div>
              </article>`
            )
            .join('')}
          ${
            source.length > visible
              ? `<button type="button" data-hadith-more class="w-full np-btn-secondary h-11 rounded-xl text-sm font-semibold">${t(lang, `আরও ${Math.min(PAGE_SIZE, source.length - visible)}টি দেখুন`, `Show ${Math.min(PAGE_SIZE, source.length - visible)} more`)}</button>`
              : ''
          }
        `;
      };

      const loadSection = async (sectionNumber: number) => {
        activeSection = sectionNumber;
        visible = PAGE_SIZE;
        const seq = ++requestSeq;
        const key = cacheKey(slug, language, sectionNumber);
        const cached = hadithCache.get(key);
        if (cached) {
          hadiths = cached;
          renderList();
          return;
        }
        const loadingEl = bodyRef();
        if (loadingEl) {
          loadingEl.innerHTML = `<div class="py-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'হাদিস লোড হচ্ছে…', 'Loading narrations…')}</div>`;
        }
        const list = await fetchSectionHadiths(slug, language, sectionNumber);
        if (seq !== requestSeq || !root.isConnected) return;
        hadiths = list;
        if (list.length > 0) hadithCache.set(key, list);
        renderList();
      };

      const fillSections = () => {
        const selectEl = selectRef();
        if (!selectEl || sections.length === 0) return;
        const current = sections.some((s) => s.number === activeSection) ? activeSection : sections[0].number;
        selectEl.innerHTML = sections
          .map(
            (s) =>
              `<option value="${s.number}" ${s.number === current ? 'selected' : ''}>${localizeNumber(s.number, lang)}. ${escapeHtml(s.name)}</option>`
          )
          .join('');
        activeSection = current;
      };

      void (async () => {
        const cachedSections = sectionCache.get(cacheKey(slug, language, 0));
        if (cachedSections) {
          sections = cachedSections;
          fillSections();
          await loadSection(activeSection);
          return;
        }
        sections = await fetchSections(slug, language);
        sectionCache.set(cacheKey(slug, language, 0), sections);
        fillSections();
        if (sections.length === 0) {
          const failedEl = bodyRef();
          if (failedEl) {
            failedEl.innerHTML = `<div class="py-10 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'অধ্যায় তালিকা লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।', 'Could not load the book list. Check your connection.')}</div>`;
          }
          return;
        }
        await loadSection(activeSection);
      })();

      const onClick = async (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        const langBtn = target.closest('[data-hadith-lang]') as HTMLElement | null;
        if (langBtn?.dataset.hadithLang) {
          const next = langBtn.dataset.hadithLang as HadithLangCode;
          if (next !== language) {
            activeLang = next;
            const nextPage = renderFullHadithBrowser(slug, lang);
            el.innerHTML = nextPage.html;
            nextPage.mount(el);
          }
          return;
        }

        const step = target.closest('[data-hadith-section-step]') as HTMLElement | null;
        if (step) {
          const dir = Number(step.dataset.hadithSectionStep) || 0;
          const idx = sections.findIndex((s) => s.number === activeSection);
          const nextIdx = Math.max(0, Math.min(sections.length - 1, idx + dir));
          if (nextIdx !== idx) {
            const selectEl = selectRef();
            if (selectEl) selectEl.value = String(sections[nextIdx].number);
            await loadSection(sections[nextIdx].number);
          }
          return;
        }

        if (target.closest('[data-hadith-more]')) {
          visible += PAGE_SIZE;
          renderList();
          return;
        }

        const copyBtn = target.closest('[data-copy-full-hadith]') as HTMLElement | null;
        if (copyBtn) {
          const num = Number(copyBtn.dataset.copyFullHadith);
          const item = hadiths.find((h) => h.number === num);
          if (item) {
            try {
              await navigator.clipboard.writeText(`#${item.number}\n${item.text}`);
              showToast(t(lang, 'হাদিস কপি হয়েছে।', 'Hadith copied.'));
            } catch {
              showToast(t(lang, 'কপি করা যায়নি।', 'Copy failed.'));
            }
          }
        }
      };

      const onChange = (e: Event) => {
        const selectEl = selectRef();
        if (selectEl && e.target === selectEl) {
          const num = Number(selectEl.value);
          if (num > 0) void loadSection(num);
        }
      };

      const onSearch = (e: Event) => {
        const input = e.target as HTMLInputElement | null;
        if (!input || input.id !== 'np-hadith-search') return;
        query = input.value;
        visible = PAGE_SIZE;
        renderList();
      };

      root.addEventListener('click', onClick);
      root.addEventListener('change', onChange);
      root.addEventListener('input', onSearch);
      return () => {
        requestSeq += 1;
        root.removeEventListener('click', onClick);
        root.removeEventListener('change', onChange);
        root.removeEventListener('input', onSearch);
      };
    },
  };
}
