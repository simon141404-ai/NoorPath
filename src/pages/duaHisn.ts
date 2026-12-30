import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { escapeHtml, t } from '../core/i18n';
import { localizeNumber } from '../core/calculations';
import {
  filterHisnDuas,
  hisnTotal,
  loadHisnBook,
  resetHisnCache,
} from '../core/hisnService';
import type { HisnBook, HisnChapter, HisnDua } from '../core/hisnService';
import type { Language } from '../types';

const PAGE = 20;
const SAVED_KEY = 'noorpath_hisn_saved_v1';

function readSaved(): number[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
  } catch {
    return [];
  }
}

function toggleSaved(id: number): boolean {
  const saved = readSaved();
  const next = saved.includes(id) ? saved.filter((entry) => entry !== id) : [...saved, id];
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  return next.includes(id);
}

function duaCard(chapter: HisnChapter, dua: HisnDua, lang: Language): string {
  const saved = readSaved().includes(dua.id);
  const transliteration = dua.noteEn && /[a-z]/i.test(dua.noteEn) ? dua.noteEn : '';
  return `
    <article class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)] p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">#${localizeNumber(dua.id, lang)}</span>
            <span class="text-xs font-semibold text-[var(--np-text-secondary)]">${escapeHtml(lang === 'bn' ? chapter.titleBn : chapter.titleEn || chapter.titleBn)}</span>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
          ${
            dua.repeat > 1
              ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--np-surface-soft)] text-[var(--np-text-secondary)]">${icons.repeat} ${localizeNumber(dua.repeat, lang)}×</span>`
              : ''
          }
          <button type="button" data-hisn-save="${dua.id}" aria-pressed="${saved}" class="min-h-[32px] px-2.5 rounded-lg border inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors ${
            saved
              ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
              : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
          }">${icons.bookmark(saved)}<span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span></button>
          <button type="button" data-hisn-copy="${dua.id}" class="min-h-[32px] px-2.5 rounded-lg border border-[var(--np-border)] text-[11px] font-medium text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'কপি', 'Copy')}</button>
        </div>
      </div>

      <p class="font-arabic text-xl sm:text-2xl leading-[2.2] text-right text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(dua.arabic)}</p>

      <div class="space-y-1.5 border-t border-[var(--np-border)] pt-2.5">
        ${transliteration ? `<p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(transliteration)}</p>` : ''}
        <p class="text-sm leading-relaxed text-[var(--np-text)]">${escapeHtml(dua.bn)}</p>
        ${dua.en && lang !== 'bn' ? `<p class="text-sm leading-relaxed text-[var(--np-text-secondary)]">${escapeHtml(dua.en)}</p>` : ''}
        ${dua.noteBn && lang === 'bn' ? `<p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(dua.noteBn)}</p>` : ''}
      </div>
    </article>`;
}

export function renderHisnBrowser(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const html = `
    <section id="np-hisn" class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
      <header class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div class="min-w-0">
          <p class="text-[11px] font-semibold text-[var(--np-gold)]">${t(lang, 'সম্পূর্ণ সংকলন', 'Complete collection')}</p>
          <h2 class="text-lg font-bold mt-0.5">${t(lang, 'হিসনুল মুসলিম — ২৬৭টি দোয়া', 'Hisnul Muslim — 267 supplications')}</h2>
          <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(
            lang,
            'সাইদ ইবনে আলী ইবনে ওয়াহফ আল-কাহতানির “হিসনুল মুসলিম” — ১৩২ অধ্যায়, প্রতিটি দোয়ার আরবি, বাংলা ও ইংরেজি অর্থসহ।',
            'Sa‘id ibn Ali ibn Wahf al-Qahtani’s “Fortress of the Muslim” — 132 chapters with Arabic, Bengali and English.'
          )}</p>
        </div>
      </header>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <select id="np-hisn-chapter" class="flex-1 h-10 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm" disabled>
          <option value="">${t(lang, 'অধ্যায় তালিকা লোড হচ্ছে…', 'Loading chapters…')}</option>
        </select>
        <div class="relative flex-1">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="np-hisn-search" type="search" autocomplete="off"
            placeholder="${t(lang, 'দোয়া খুঁজুন — শব্দ, আরবি বা নম্বর…', 'Search duas — keyword, Arabic or number…')}"
            class="w-full h-10 pl-9 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)] placeholder:text-[var(--np-text-muted)] focus:outline-none focus:border-[var(--np-primary)]" />
        </div>
        <button type="button" data-hisn-saved-only aria-pressed="false" class="h-10 px-3 rounded-lg text-xs font-semibold border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'সংরক্ষিত', 'Saved')}</button>
      </div>

      <div id="np-hisn-body" class="space-y-3" aria-live="polite">
        <div class="py-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'দোয়াগুলো লোড হচ্ছে…', 'Loading supplications…')}</div>
      </div>
    </section>`;

  return {
    html,
    mount: (el) => {
      const root = el.querySelector('#np-hisn') as HTMLElement | null;
      if (!root) return () => {};
      const bodyRef = () => root.querySelector('#np-hisn-body') as HTMLElement | null;
      const selectRef = () => root.querySelector('#np-hisn-chapter') as HTMLSelectElement | null;

      let book: HisnBook | null = null;
      let chapterNumber: number | undefined;
      let query = '';
      let savedOnly = false;
      let visible = PAGE;

      const render = () => {
        const body = bodyRef();
        if (!body || !book) return;
        let results = filterHisnDuas(book, query, chapterNumber);
        if (savedOnly) {
          const saved = readSaved();
          results = results.filter((entry) => saved.includes(entry.dua.id));
        }
        if (results.length === 0) {
          body.innerHTML = `<div class="py-8 text-center text-sm text-[var(--np-text-muted)]">${t(
            lang,
            'কোনো দোয়া পাওয়া যায়নি। অন্য শব্দ বা অধ্যায় চেষ্টা করুন।',
            'No dua matched. Try another word or chapter.'
          )}</div>`;
          return;
        }
        const shown = results.slice(0, visible);
        body.innerHTML = `
          <div class="flex items-center justify-between text-xs text-[var(--np-text-muted)]">
            <span>${t(lang, 'মোট', 'Total')} ${localizeNumber(results.length, lang)} ${t(lang, 'টি দোয়া', 'duas')}</span>
            <span>${t(lang, 'দেখানো হচ্ছে', 'Showing')} ${localizeNumber(shown.length, lang)}</span>
          </div>
          ${shown.map((entry) => duaCard(entry.chapter, entry.dua, lang)).join('')}
          ${
            results.length > visible
              ? `<button type="button" data-hisn-more class="w-full np-btn-secondary h-11 rounded-xl text-sm font-semibold">${t(
                  lang,
                  `আরও ${Math.min(PAGE, results.length - visible)}টি দেখুন`,
                  `Show ${Math.min(PAGE, results.length - visible)} more`
                )}</button>`
              : ''
          }`;
      };

      const fillChapters = () => {
        const selectEl = selectRef();
        if (!selectEl || !book) return;
        selectEl.disabled = false;
        selectEl.innerHTML = [
          `<option value="">${t(lang, `সব অধ্যায় (${hisnTotal(book)} দোয়া)`, `All chapters (${hisnTotal(book)} duas)`)}</option>`,
          ...book.chapters.map(
            (chapter) =>
              `<option value="${chapter.n}" ${chapter.n === chapterNumber ? 'selected' : ''}>${localizeNumber(chapter.n, lang)}. ${escapeHtml(
                lang === 'bn' ? chapter.titleBn : chapter.titleEn || chapter.titleBn
              )}</option>`
          ),
        ].join('');
      };

      void loadHisnBook().then((data) => {
        if (!root.isConnected) return;
        if (!data) {
          const body = bodyRef();
          if (body) {
            body.innerHTML = `<div class="py-8 text-center text-sm text-[var(--np-text-muted)]">${t(
              lang,
              'দোয়ার তালিকা লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
              'Could not load the dua list. Check your connection and try again.'
            )} <button type="button" data-hisn-retry class="text-[var(--np-primary)] font-semibold underline">${t(lang, 'আবার চেষ্টা', 'Retry')}</button></div>`;
          }
          return;
        }
        book = data;
        fillChapters();
        render();
      });

      const onClick = (event: Event) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;

        const saveBtn = target.closest('[data-hisn-save]') as HTMLElement | null;
        if (saveBtn) {
          const id = Number(saveBtn.dataset.hisnSave);
          const saved = toggleSaved(id);
          saveBtn.setAttribute('aria-pressed', String(saved));
          saveBtn.classList.toggle('bg-[var(--np-primary-soft)]', saved);
          saveBtn.classList.toggle('border-[var(--np-primary)]', saved);
          saveBtn.classList.toggle('text-[var(--np-primary)]', saved);
          saveBtn.classList.toggle('border-[var(--np-border)]', !saved);
          saveBtn.classList.toggle('text-[var(--np-text-secondary)]', !saved);
          const label = saveBtn.querySelector('span');
          if (label) label.textContent = saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save');
          showToast(saved ? t(lang, 'দোয়া সংরক্ষণ করা হয়েছে।', 'Dua saved.') : t(lang, 'সংরক্ষণ থেকে সরানো হয়েছে।', 'Removed from saved.'));
          if (savedOnly) render();
          return;
        }

        const copyBtn = target.closest('[data-hisn-copy]') as HTMLElement | null;
        if (copyBtn && book) {
          const id = Number(copyBtn.dataset.hisnCopy);
          const entry = book.chapters.flatMap((chapter) => chapter.duas).find((dua) => dua.id === id);
          if (entry) {
            const text = `${entry.arabic}\n\n${lang === 'bn' ? entry.bn : entry.en}`;
            void navigator.clipboard
              ?.writeText(text)
              .then(() => showToast(t(lang, 'কপি হয়েছে।', 'Copied.')))
              .catch(() => showToast(t(lang, 'কপি করা যায়নি।', 'Could not copy.')));
          }
          return;
        }

        if (target.closest('[data-hisn-saved-only]')) {
          const btn = target.closest('[data-hisn-saved-only]') as HTMLElement;
          savedOnly = !savedOnly;
          btn.setAttribute('aria-pressed', String(savedOnly));
          btn.classList.toggle('bg-[var(--np-primary)]', savedOnly);
          btn.classList.toggle('text-[var(--np-primary-text)]', savedOnly);
          btn.classList.toggle('border-[var(--np-primary)]', savedOnly);
          visible = PAGE;
          render();
          return;
        }

        if (target.closest('[data-hisn-more]')) {
          visible += PAGE;
          render();
          return;
        }

        if (target.closest('[data-hisn-retry]')) {
          resetHisnCache();
          const body = bodyRef();
          if (body) body.innerHTML = `<div class="py-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'দোয়াগুলো লোড হচ্ছে…', 'Loading supplications…')}</div>`;
          void loadHisnBook().then((data) => {
            if (!data) return;
            book = data;
            fillChapters();
            render();
          });
        }
      };

      const onInput = (event: Event) => {
        const input = event.target as HTMLInputElement | null;
        if (!input || input.id !== 'np-hisn-search') return;
        query = input.value;
        visible = PAGE;
        render();
      };

      const onChange = (event: Event) => {
        const selectEl = selectRef();
        if (selectEl && event.target === selectEl) {
          const value = Number(selectEl.value);
          chapterNumber = value > 0 ? value : undefined;
          visible = PAGE;
          render();
        }
      };

      root.addEventListener('click', onClick);
      root.addEventListener('input', onInput);
      root.addEventListener('change', onChange);
      return () => {
        root.removeEventListener('click', onClick);
        root.removeEventListener('input', onInput);
        root.removeEventListener('change', onChange);
      };
    },
  };
}
