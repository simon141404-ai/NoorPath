import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { escapeHtml, t } from '../core/i18n';
import { localizeNumber } from '../core/calculations';
import {
  categoryTitle,
  getRuqyahById,
  getRuqyahByCategory,
  getRuqyahCategory,
  getRuqyahCategoryCounts,
  isRuqyahSaved,
  ruqyahNumber,
  RUQYAH_ITEMS,
  searchRuqyah,
  toggleRuqyahSaved,
} from '../core/ruqyahService';
import type { RuqyahItem } from '../core/ruqyahService';
import type { Language } from '../types';

const HUB = '/ruqyah';

function saveButton(item: RuqyahItem, lang: Language): string {
  const saved = isRuqyahSaved(item.id);
  return `<button type="button" data-ruqyah-save="${item.id}" aria-pressed="${saved}" class="min-h-[36px] px-3 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
    saved
      ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]'
      : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
  }">${icons.bookmark(saved)}<span>${saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save')}</span></button>`;
}

function itemCard(item: RuqyahItem, lang: Language): string {
  const category = getRuqyahCategory(item.category);
  return `
    <article class="np-surface rounded-2xl p-5 sm:p-6 space-y-3.5" data-ruqyah-item="${item.id}">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">#${localizeNumber(ruqyahNumber(item), lang)}</span>
            <h3 class="text-base sm:text-lg font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? item.titleBn : item.titleEn)}</h3>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? item.gradeBn : item.gradeEn)}</span>
          </div>
          <p class="text-xs text-[var(--np-text-muted)] mt-1">${escapeHtml(item.reference)}${
            category ? ` · ${escapeHtml(lang === 'bn' ? category.titleBn : category.titleEn)}` : ''
          }</p>
        </div>
        <div class="flex items-center gap-1.5">
          ${saveButton(item, lang)}
        </div>
      </div>

      <p class="font-arabic text-2xl sm:text-[28px] leading-[2.2] text-right text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(item.arabic)}</p>

      <div class="border-t border-[var(--np-border)] pt-3 space-y-2">
        <p class="text-sm text-[var(--np-text-muted)]"><strong class="text-[var(--np-text-secondary)]">${t(lang, 'উচ্চারণ', 'Pronunciation')}:</strong> ${escapeHtml(item.transliterationBn)}</p>
        <p class="text-[15px] leading-relaxed text-[var(--np-text)]"><strong class="text-[var(--np-text-secondary)]">${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(lang === 'bn' ? item.meaningBn : item.meaningEn)}</p>
        <p class="text-sm leading-relaxed text-[var(--np-text-secondary)]"><strong class="text-[var(--np-text)]">${t(lang, 'পদ্ধতি', 'How to recite')}:</strong> ${escapeHtml(lang === 'bn' ? item.instructionsBn : item.instructionsEn)}</p>
        ${
          item.benefitBn
            ? `<p class="text-sm leading-relaxed text-[var(--np-text-secondary)]"><strong class="text-[var(--np-text)]">${t(lang, 'ফজিলত', 'Virtue')}:</strong> ${escapeHtml(lang === 'bn' ? item.benefitBn : item.benefitEn ?? item.benefitBn)}</p>`
            : ''
        }
        <div class="flex flex-wrap items-center gap-1.5 pt-1">
          ${
            item.repeatBn
              ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--np-surface-soft)] text-[var(--np-text-secondary)]">${icons.repeat} ${escapeHtml(lang === 'bn' ? item.repeatBn : item.repeatEn ?? item.repeatBn)}</span>`
              : ''
          }
          <button type="button" data-ruqyah-copy="${item.id}:arabic" class="h-8 px-2.5 rounded-lg border border-[var(--np-border)] text-[11px] font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'আরবি কপি', 'Copy Arabic')}</button>
          <button type="button" data-ruqyah-copy="${item.id}:meaning" class="h-8 px-2.5 rounded-lg border border-[var(--np-border)] text-[11px] font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'অর্থ কপি', 'Copy meaning')}</button>
          ${
            item.quran
              ? `<a href="/quran/${item.quran.surah}" class="h-8 px-2.5 rounded-lg border border-[var(--np-border)] inline-flex items-center text-[11px] font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]">${t(lang, 'কুরআনে দেখুন', 'Open in Quran')}</a>`
              : ''
          }
        </div>
      </div>
    </article>`;
}

function itemsList(items: RuqyahItem[], lang: Language): string {
  if (items.length === 0) {
    return `<div class="np-surface rounded-xl p-10 text-center text-sm text-[var(--np-text-muted)]">${t(
      lang,
      'এই অনুসন্ধানে কোনো রুকইয়াহ পাওয়া যায়নি। অন্য শব্দ বা বিভাগ চেষ্টা করুন।',
      'No ruqyah matched this search. Try another word or category.'
    )}</div>`;
  }
  return items.map((item) => itemCard(item, lang)).join('');
}

function methodCard(lang: Language): string {
  const steps = [
    {
      bn: 'কুরআনের আয়াত অথবা সহিহ হাদিসে বর্ণিত দোয়া দিয়ে রুকইয়াহ করুন — জাদু, শিরকি শব্দ বা বোধগম্য নয় এমন মন্ত্র পরিহার করুন।',
      en: 'Use Quranic verses or supplications proven in authentic hadith — avoid magic, shirk and unintelligible incantations.',
    },
    {
      bn: 'রোগীর ব্যথার স্থানে হাত রেখে বা নিজের হাতে পড়ে হালকা ফুঁ দিন, এরপর শরীরে মাসেহ করুন।',
      en: 'Place a hand on the site of pain, or recite into cupped hands, blow gently and wipe over the body.',
    },
    {
      bn: 'পানি বা জয়তুন তেলের উপর পড়ে ফুঁ দিয়ে পান করা, গোসল করা বা শরীরে লাগানো জায়েজ।',
      en: 'Reciting over water or olive oil, then drinking, bathing with it or applying it, is permitted.',
    },
    {
      bn: 'রুকইয়াহ শিফার একমাত্র উপায় নয় — চিকিৎসা করান, ধৈর্য ধরুন এবং শিফা কেবল আল্লাহর কাছে চান।',
      en: 'Ruqyah is not a substitute for medical care — seek treatment, be patient and ask Allah alone for cure.',
    },
  ];
  return `
    <section class="np-surface rounded-2xl p-5 sm:p-6">
      <h2 class="text-base font-bold text-[var(--np-text)]">${t(lang, 'রুকইয়াহ কীভাবে করবেন', 'How to perform ruqyah')}</h2>
      <ol class="mt-3 space-y-2.5">
        ${steps
          .map(
            (step, index) => `<li class="flex gap-2.5 text-sm leading-relaxed text-[var(--np-text-secondary)]">
              <span class="h-5 w-5 shrink-0 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)] text-[11px] font-bold inline-flex items-center justify-center tabular-nums">${localizeNumber(index + 1, lang)}</span>
              <span>${escapeHtml(lang === 'bn' ? step.bn : step.en)}</span>
            </li>`
          )
          .join('')}
      </ol>
      <p class="mt-3 text-xs text-[var(--np-text-muted)]">${t(
        lang,
        'সতর্কতা: রুকইয়াহর নামে কাউকে টাকা, কবরস্থানের মাটি, তাবিজ বা অজানা বস্তু দেওয়া যাবে না।',
        'Caution: never accept amulets, grave soil or unknown items from anyone in the name of ruqyah.'
      )}</p>
    </section>`;
}

export function renderRuqyahPage(slug: string | undefined, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const detailItem = slug ? getRuqyahById(slug) : undefined;
  const activeCategory = slug && !detailItem ? getRuqyahCategory(slug) : undefined;

  if (slug && !detailItem && !activeCategory) {
    return {
      html: `<div class="w-full max-w-3xl mx-auto px-4 py-16 text-center space-y-3 np-page-enter">
        <h1 class="text-2xl font-bold">${t(lang, 'রুকইয়াহ বিভাগটি পাওয়া যায়নি', 'Ruqyah category not found')}</h1>
        <a href="${HUB}" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'সব রুকইয়াহ দেখুন', 'View all ruqyah')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  const initialItems = detailItem
    ? [detailItem]
    : activeCategory
      ? getRuqyahByCategory(activeCategory.slug)
      : RUQYAH_ITEMS;

  const breadcrumb = `
    <nav aria-label="${t(lang, 'ব্রেডক্রাম্ব', 'Breadcrumb')}" class="flex flex-wrap items-center gap-1.5 text-xs text-[var(--np-text-muted)]">
      <a href="/" class="hover:text-[var(--np-primary)]">${t(lang, 'হোম', 'Home')}</a>
      <span aria-hidden="true">/</span>
      <a href="${HUB}" class="hover:text-[var(--np-primary)]">${t(lang, 'রুকইয়াহ', 'Ruqyah')}</a>
      ${
        activeCategory
          ? `<span aria-hidden="true">/</span><span class="text-[var(--np-text)] font-medium">${escapeHtml(lang === 'bn' ? activeCategory.titleBn : activeCategory.titleEn)}</span>`
          : ''
      }
      ${
        detailItem
          ? `<span aria-hidden="true">/</span><a href="${HUB}/${detailItem.category}" class="hover:text-[var(--np-primary)]">${escapeHtml(categoryTitle(detailItem.category, lang))}</a>
             <span aria-hidden="true">/</span><span class="truncate max-w-[200px] text-[var(--np-text)] font-medium">${escapeHtml(lang === 'bn' ? detailItem.titleBn : detailItem.titleEn)}</span>`
          : ''
      }
    </nav>`;

  const header = detailItem
    ? `<header class="space-y-1.5">
        <h1 class="text-3xl font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? detailItem.titleBn : detailItem.titleEn)}</h1>
        <p class="text-sm text-[var(--np-text-secondary)]">${escapeHtml(detailItem.reference)} · ${escapeHtml(lang === 'bn' ? detailItem.gradeBn : detailItem.gradeEn)}</p>
      </header>`
    : `<header class="space-y-1.5">
        <h1 class="text-3xl font-bold text-[var(--np-text)]">${t(lang, 'রুকইয়াহ শরীয়াহ', 'Ruqyah Shariah')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] max-w-3xl">${t(
          lang,
          'কুরআনের আয়াত ও সহিহ হাদিসে বর্ণিত দোয়া দিয়ে রুকইয়াহ — জিন, বদনজর, জাদু, ওয়াসওয়াসা ও রোগের জন্য যাচাইকৃত সংকলন।',
          'Ruqyah with Quranic verses and supplications proven in authentic hadith — a verified collection for jinn, the evil eye, magic, waswasah and illness.'
        )}</p>
      </header>`;

  const categoryGrid = activeCategory || detailItem
    ? ''
    : `<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        ${getRuqyahCategoryCounts()
          .map(
            (category) => `<a href="${HUB}/${category.slug}" class="np-surface np-card-lift rounded-2xl p-4 flex items-start gap-3 group">
              <span class="h-10 w-10 shrink-0 rounded-xl bg-[var(--np-primary-soft)] text-[var(--np-primary)] inline-flex items-center justify-center">${icons.hands}</span>
              <span class="min-w-0">
                <span class="flex items-center gap-2">
                  <span class="font-semibold text-[var(--np-text)] group-hover:text-[var(--np-primary)] transition-colors">${escapeHtml(lang === 'bn' ? category.titleBn : category.titleEn)}</span>
                  <span class="text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">${localizeNumber(category.count, lang)}</span>
                </span>
                <span class="block text-xs text-[var(--np-text-muted)] mt-1 leading-relaxed">${escapeHtml(
                  lang === 'bn' ? category.descriptionBn : category.descriptionEn
                )}</span>
              </span>
            </a>`
          )
          .join('')}
      </section>`;

  const searchBar = detailItem
    ? ''
    : `<div class="flex flex-col sm:flex-row sm:items-center gap-2">
        <div class="relative flex-1">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="ruqyah-search" type="search" autocomplete="off"
            placeholder="${t(lang, 'রুকইয়াহ খুঁজুন — শব্দ, আরবি বা নম্বর…', 'Search ruqyah — keyword, Arabic or number…')}"
            class="w-full h-11 pl-10 pr-3 rounded-xl bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)] placeholder:text-[var(--np-text-muted)] focus:outline-none focus:border-[var(--np-primary)]" />
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <a href="${HUB}" class="px-3 py-2 rounded-lg text-xs font-semibold border ${
            !activeCategory ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
          }">${t(lang, 'সব', 'All')}</a>
          ${getRuqyahCategoryCounts()
            .map(
              (category) => `<a href="${HUB}/${category.slug}" class="px-3 py-2 rounded-lg text-xs font-semibold border ${
                activeCategory?.slug === category.slug
                  ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
                  : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
              }">${escapeHtml(lang === 'bn' ? category.titleBn : category.titleEn)}</a>`
            )
            .join('')}
          <button type="button" data-ruqyah-saved-only aria-pressed="false" class="px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'সংরক্ষিত', 'Saved')}</button>
        </div>
      </div>`;

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-6 md:pt-8 space-y-5 np-page-enter">
      ${breadcrumb}
      ${header}
      ${searchBar}
      ${categoryGrid}
      ${activeCategory
        ? `<p class="text-sm text-[var(--np-text-secondary)] max-w-3xl">${escapeHtml(
            lang === 'bn' ? activeCategory.descriptionBn : activeCategory.descriptionEn
          )}</p>`
        : ''}
      <div id="ruqyah-list" class="space-y-4">${itemsList(initialItems, lang)}</div>
      ${detailItem ? '' : methodCard(lang)}
      <p class="text-[11px] text-[var(--np-text-muted)] text-center pb-4">${t(
        lang,
        'সব রুকইয়াহ কুরআন ও সহিহ হাদিস থেকে নেওয়া। অসুস্থতায় চিকিৎসকের পরামর্শও নিন।',
        'Every ruqyah here is taken from the Quran and authentic hadith. Please consult a doctor for illness as well.'
      )}</p>
    </div>`;

  return {
    html,
    mount: (el) => {
      const listEl = el.querySelector('#ruqyah-list');
      const searchEl = el.querySelector('#ruqyah-search') as HTMLInputElement | null;
      let query = '';
      let savedOnly = false;

      const renderList = () => {
        if (!listEl) return;
        const results = searchRuqyah(query, activeCategory?.slug);
        const filtered = savedOnly ? results.filter((item) => isRuqyahSaved(item.id)) : results;
        listEl.innerHTML = itemsList(filtered, lang);
      };

      const onInput = () => {
        query = searchEl?.value ?? '';
        renderList();
      };
      searchEl?.addEventListener('input', onInput);

      const onClick = (event: Event) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;

        const saveBtn = target.closest('[data-ruqyah-save]') as HTMLElement | null;
        if (saveBtn) {
          const id = saveBtn.dataset.ruqyahSave ?? '';
          const saved = toggleRuqyahSaved(id);
          saveBtn.setAttribute('aria-pressed', String(saved));
          saveBtn.className = saveBtn.className
            .replace(/bg-\[var\(--np-primary-soft\)\]|border-\[var\(--np-primary\)\]|text-\[var\(--np-primary\)\]/g, '')
            .trim();
          saveBtn.classList.toggle('bg-[var(--np-primary-soft)]', saved);
          saveBtn.classList.toggle('border-[var(--np-primary)]', saved);
          saveBtn.classList.toggle('text-[var(--np-primary)]', saved);
          saveBtn.classList.toggle('border-[var(--np-border)]', !saved);
          saveBtn.classList.toggle('text-[var(--np-text-secondary)]', !saved);
          const label = saveBtn.querySelector('span');
          if (label) label.textContent = saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save');
          showToast(
            saved
              ? t(lang, 'রুকইয়াহ সংরক্ষণ করা হয়েছে।', 'Ruqyah saved.')
              : t(lang, 'সংরক্ষণ থেকে সরানো হয়েছে।', 'Removed from saved.')
          );
          if (savedOnly) renderList();
          return;
        }

        const savedOnlyBtn = target.closest('[data-ruqyah-saved-only]') as HTMLElement | null;
        if (savedOnlyBtn) {
          savedOnly = !savedOnly;
          savedOnlyBtn.setAttribute('aria-pressed', String(savedOnly));
          savedOnlyBtn.classList.toggle('bg-[var(--np-primary)]', savedOnly);
          savedOnlyBtn.classList.toggle('text-[var(--np-primary-text)]', savedOnly);
          savedOnlyBtn.classList.toggle('border-[var(--np-primary)]', savedOnly);
          renderList();
          return;
        }

        const copyBtn = target.closest('[data-ruqyah-copy]') as HTMLElement | null;
        if (copyBtn) {
          const [id, kind] = (copyBtn.dataset.ruqyahCopy ?? '').split(':');
          const item = getRuqyahById(id);
          if (!item) return;
          const text = kind === 'arabic' ? item.arabic : lang === 'bn' ? item.meaningBn : item.meaningEn;
          void navigator.clipboard
            ?.writeText(text)
            .then(() => showToast(t(lang, 'কপি হয়েছে।', 'Copied.')))
            .catch(() => showToast(t(lang, 'কপি করা যায়নি।', 'Could not copy.')));
        }
      };

      el.addEventListener('click', onClick);

      return () => {
        searchEl?.removeEventListener('input', onInput);
        el.removeEventListener('click', onClick);
      };
    },
  };
}
