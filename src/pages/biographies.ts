import { icons } from '../components/icons';
import {
  ALL_BIOGRAPHIES,
  getBiographiesByFilter,
  getBiographyBySlug,
  getBiographyCounts,
  getRelatedBiographies,
  getRoleMeta,
  type BiographyFilter,
} from '../core/biographiesService';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { addCorrectionReport, recordVisit } from '../core/store';
import {
  mountReaderChrome,
  renderAudioPanel,
  renderReaderAside,
  renderReaderToolbar,
  type ReaderConfig,
} from '../components/readerChrome';
import { showToast } from '../components/toast';
import type { BiographyProfile, Language } from '../types';

let bioQuery = '';

export function renderBiographiesHubPage(
  initialFilter: BiographyFilter,
  lang: Language
): { html: string; mount: (el: HTMLElement) => () => void } {
  const counts = getBiographyCounts();
  let activeFilter: BiographyFilter = initialFilter;

  const filterTabs: Array<{ id: BiographyFilter; href: string; bn: string; en: string; count: number }> = [
    { id: 'all', href: '/biographies', bn: 'সকল জীবনী', en: 'All', count: counts.total },
    { id: 'prophets', href: '/biographies/prophets', bn: 'নবী ও রাসুল', en: 'Prophets', count: counts.quranProphets + counts.otherProphets },
    { id: 'sahaba', href: '/biographies/sahaba', bn: 'সাহাবা (পুরুষ)', en: 'Sahaba', count: counts.sahaba },
    { id: 'sahabiyat', href: '/biographies/sahabiyat', bn: 'সাহাবিয়াত (নারী)', en: 'Sahabiyat', count: counts.sahabiyat },
    { id: 'scholars', href: '/biographies/scholars', bn: 'তাবেঈন ও ইমাম', en: 'Scholars', count: counts.scholars },
  ];

  const renderCards = (filter: BiographyFilter, q: string) => {
    const list = getBiographiesByFilter(filter, q);
    if (list.length === 0) {
      return `<div class="np-surface rounded-2xl p-10 text-center text-sm text-[var(--np-text-muted)]">
        ${t(lang, 'কোনো জীবনী পাওয়া যায়নি। অন্য নাম, যুগ বা বিষয় দিয়ে খুঁজুন।', 'No biographies matched your search. Try another name, era, or topic.')}
      </div>`;
    }
    return `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      ${list
        .map((p) => {
          const meta = getRoleMeta(p.role);
          const href = p.seerahLink ? '/seerah' : `/biography/${encodeURIComponent(p.slug)}`;
          return `<a href="${href}" class="group np-surface rounded-2xl p-5 flex flex-col justify-between gap-3 hover:border-[var(--np-primary)] transition-colors">
            <div class="space-y-2">
              <div class="flex items-start justify-between gap-2">
                <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full border ${meta.badgeClass}">${t(lang, meta.bn, meta.en)}</span>
                <span class="text-xs text-[var(--np-text-muted)] font-arabic" dir="rtl" lang="ar">${escapeHtml(p.arabicName.split(' ')[0])}</span>
              </div>
              <div>
                <h3 class="text-base font-bold text-[var(--np-text)] group-hover:text-[var(--np-primary)] transition-colors">${escapeHtml(lang === 'bn' ? p.nameBn : p.nameEn)}</h3>
                <p class="text-xs text-[var(--np-gold)] font-medium mt-0.5">${escapeHtml(lang === 'bn' ? p.titleBn : p.titleEn)}</p>
              </div>
              <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed line-clamp-3">${escapeHtml(lang === 'bn' ? p.shortSummaryBn : p.shortSummaryEn)}</p>
            </div>
            <div class="pt-3 border-t border-[var(--np-border)] flex items-center justify-between gap-2 text-[11px] text-[var(--np-text-muted)]">
              <span class="truncate">${escapeHtml(lang === 'bn' ? p.eraBn : p.eraEn)}</span>
              <span class="text-[var(--np-primary)] font-semibold shrink-0">${p.seerahLink ? t(lang, 'সীরাত →', 'Seerah →') : t(lang, 'বিস্তারিত →', 'Read →')}</span>
            </div>
          </a>`;
        })
        .join('')}
    </div>`;
  };

  const html = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div class="max-w-3xl">
          <p class="text-xs font-semibold text-[var(--np-gold)]">${t(lang, 'ইসলামী জীবনী বিশ্বকোষ · কুরআন, সহিহ হাদিস ও নির্ভরযোগ্য ইতিহাস', 'Islamic Biography Encyclopedia · Verified Sources')}</p>
          <h1 class="text-2xl sm:text-4xl font-bold mt-1 text-[var(--np-text)]">${t(lang, 'নবী-রাসুল, সাহাবা ও মহান মনীষীদের জীবনী', 'Prophets, Sahaba & Great Scholars')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-2 leading-relaxed">
            ${t(
              lang,
              `কুরআনে উল্লেখিত ২৫ জন নবী, অন্যান্য বর্ণিত মনীষী (${localizeNumber(counts.otherProphets, lang)} জন), ${localizeNumber(counts.sahaba, lang)} জন বিশিষ্ট সাহাবি, ${localizeNumber(counts.sahabiyat, lang)} জন সাহাবিয়া এবং ${localizeNumber(counts.scholars, lang)} জন তাবেঈন ও ইমামের বিস্তারিত, তথ্যসূত্রসহ জীবনচরিত।`,
              `${counts.quranProphets} Quran-mentioned Prophets, ${counts.otherProphets} additional honored figures, ${counts.sahaba} Sahaba, ${counts.sahabiyat} Sahabiyat, and ${counts.scholars} Tabi’in & Imams.`
            )}
          </p>
        </div>
        <a href="/seerah" class="np-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap self-start lg:self-auto">
          ${t(lang, 'মহানবী (সা.)-এর পূর্ণাঙ্গ সীরাত →', 'Prophet Muhammad ﷺ Seerah →')}
        </a>
      </header>

      <!-- Seerah Featured Banner -->
      <section class="rounded-2xl border border-[var(--np-primary)]/25 bg-[var(--np-primary-soft)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="text-xs font-semibold text-[var(--np-primary)]">${t(lang, 'সর্বশেষ ও সর্বশ্রেষ্ঠ রাসুল', 'Final & Greatest Messenger')}</div>
          <h2 class="text-lg sm:text-xl font-bold text-[var(--np-text)] mt-0.5">${t(lang, 'হজরত মুহাম্মদ (সা.)-এর ২৮ বিষয়ের পূর্ণাঙ্গ জীবনচরিত', 'Complete Master Seerah of Prophet Muhammad ﷺ')}</h2>
          <p class="text-xs sm:text-sm text-[var(--np-text-secondary)] mt-1">${t(lang, 'জন্ম, প্রথম ওহি, হিজরত, মদিনা সনদ, যুদ্ধ, হুদায়বিয়া, মক্কা বিজয়, বিদায় ভাষণ ও আখলাক।', 'Birth, revelation, Hijrah, Charter of Madinah, battles, Conquest, Farewell Sermon & character.')}</p>
        </div>
        <a href="/seerah" class="px-4 py-2 rounded-lg bg-[var(--np-primary)] text-[var(--np-primary-text)] text-xs font-semibold whitespace-nowrap self-start sm:self-auto">${t(lang, 'সীরাত পড়ুন', 'Read Seerah')}</a>
      </section>

      <!-- Scholarly Authenticity Note -->
      <div class="rounded-xl border border-[var(--np-gold)]/30 bg-[var(--np-gold-soft)]/55 px-4 py-3 text-xs text-[var(--np-text-secondary)] leading-relaxed">
        <strong class="text-[var(--np-gold)]">${t(lang, 'গবেষণা ও বিশুদ্ধতা নীতি:', 'Authenticity Notice:')}</strong>
        ${t(
          lang,
          'নবীদের মোট সংখ্যা নিয়ে বর্ণনায় মতভেদ রয়েছে—তাই কুরআনে নাম উল্লেখিত ২৫ জনকে নিশ্চিতভাবে পৃথক অধ্যায়ে রাখা হয়েছে এবং অন্যান্য অনিশ্চিত/ইসরাইলি বর্ণনাকে স্পষ্ট সতর্কবার্তাসহ আলাদা করা হয়েছে। যাঁদের ব্যাপারে তথ্য সীমিত, তাঁদের জীবনীতে কোনো বানানো ঘটনা যোগ করা হয়নি।',
          'Exact totals of prophets vary across narrations; the 25 Quran-named prophets hold primary chapters while disputed/Isra’iliyat views carry explicit caveats. Where primary details are brief, no details are fabricated.'
        )}
      </div>

      <!-- Filter Tabs & Search -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap gap-1.5" role="tablist">
          ${filterTabs
            .map((tab) => {
              const active = activeFilter === tab.id;
              return `<a href="${tab.href}" role="tab" aria-selected="${active}" data-bio-tab="${tab.id}" class="px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]'
                  : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'
              }">
                <span>${t(lang, tab.bn, tab.en)}</span>
                <span class="opacity-80">(${localizeNumber(tab.count, lang)})</span>
              </a>`;
            })
            .join('')}
        </div>
        <div class="relative w-full md:w-72">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--np-text-muted)]">${icons.search}</span>
          <input id="bio-search-input" type="search" value="${escapeHtml(bioQuery)}" placeholder="${t(lang, 'নাম, যুগ বা ঘটনা খুঁজুন...', 'Search name, era or topic...')}" class="w-full h-10 pl-10 pr-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm" />
        </div>
      </div>

      <div id="bio-cards-container">${renderCards(activeFilter, bioQuery)}</div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const input = el.querySelector('#bio-search-input') as HTMLInputElement | null;
      const container = el.querySelector('#bio-cards-container');
      const onInput = () => {
        bioQuery = input?.value ?? '';
        if (container) container.innerHTML = renderCards(activeFilter, bioQuery);
      };
      input?.addEventListener('input', onInput);
      return () => {
        input?.removeEventListener('input', onInput);
      };
    },
  };
}

export function renderBiographyProfilePage(
  slug: string,
  lang: Language
): { html: string; mount: (el: HTMLElement) => () => void } {
  const profile = getBiographyBySlug(slug);
  if (!profile) {
    return {
      html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 class="text-2xl font-bold">${t(lang, 'জীবনীটি পাওয়া যায়নি', 'Biography Not Found')}</h1>
        <a href="/biographies" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'সকল জীবনীতে ফিরে যান', 'Back to Biographies')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  recordVisit(`/biography/${profile.slug}`, profile.nameBn, profile.nameEn);
  const meta = getRoleMeta(profile.role);
  const related = getRelatedBiographies(profile);
  const backHref =
    profile.role === 'prophet' || profile.role === 'other_prophet'
      ? '/biographies/prophets'
      : profile.role === 'sahabi'
        ? '/biographies/sahaba'
        : profile.role === 'sahabiyah'
          ? '/biographies/sahabiyat'
          : '/biographies/scholars';

  const group = ALL_BIOGRAPHIES.filter((p) => p.role === profile.role).sort((a, b) => a.order - b.order);
  const groupIndex = group.findIndex((p) => p.slug === profile.slug);
  const prevBio = groupIndex > 0 ? group[groupIndex - 1] : undefined;
  const nextBio = groupIndex >= 0 && groupIndex < group.length - 1 ? group[groupIndex + 1] : undefined;

  const chapters = profile.sections.map((sec, i) => ({
    id: `bio-sec-${i + 1}`,
    titleBn: sec.titleBn,
    titleEn: sec.titleEn,
  }));
  if (profile.citations.length > 0) {
    chapters.push({ id: 'bio-citations', titleBn: 'কুরআন ও হাদিসের দলিল', titleEn: 'Quran & Hadith Proofs' });
  }
  chapters.push({ id: 'bio-lessons', titleBn: 'শিক্ষণীয় বিষয়', titleEn: 'Key Lessons' });
  chapters.push({ id: 'bio-references', titleBn: 'তথ্যসূত্র', titleEn: 'References' });

  const readerConfig: ReaderConfig = {
    offlineKey: `biography:${profile.slug}`,
    titleBn: profile.nameBn,
    titleEn: profile.nameEn,
    subtitleBn: profile.titleBn,
    subtitleEn: profile.titleEn,
    route: `/biography/${profile.slug}`,
    chapters,
    printHtml: () => buildBiographyPrintHtml(profile, lang),
    bookmark: { type: 'biography', key: profile.slug, subtitle: profile.titleBn },
    prev: prevBio ? { href: `/biography/${prevBio.slug}`, labelBn: prevBio.nameBn, labelEn: prevBio.nameEn } : undefined,
    next: nextBio ? { href: `/biography/${nextBio.slug}`, labelBn: nextBio.nameBn, labelEn: nextBio.nameEn } : undefined,
  };

  const summaryCards = [
    { labelBn: 'যুগ / জীবনকাল', labelEn: 'Era', value: lang === 'bn' ? profile.eraBn : profile.eraEn },
    ...(profile.birthPlaceBn
      ? [{ labelBn: 'জন্মস্থান', labelEn: 'Birthplace', value: lang === 'bn' ? profile.birthPlaceBn : profile.birthPlaceEn ?? '' }]
      : []),
    ...(profile.deathPlaceBn
      ? [{ labelBn: 'সমাধিস্থল', labelEn: 'Resting place', value: lang === 'bn' ? profile.deathPlaceBn : profile.deathPlaceEn ?? '' }]
      : []),
    ...(profile.hadithCountBn
      ? [{ labelBn: 'হাদিস বর্ণনা', labelEn: 'Hadith narrated', value: lang === 'bn' ? profile.hadithCountBn : profile.hadithCountEn ?? '' }]
      : []),
    { labelBn: 'বিভাগ', labelEn: 'Category', value: lang === 'bn' ? meta.bn : meta.en },
  ];

  const html = `
    <div class="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <nav aria-label="${t(lang, 'ব্রেডক্রাম্ব', 'Breadcrumb')}" class="flex items-center gap-1.5 text-xs text-[var(--np-text-muted)]">
          <a href="/" class="hover:text-[var(--np-primary)]">${t(lang, 'হোম', 'Home')}</a>
          <span aria-hidden="true">/</span>
          <a href="/biographies" class="hover:text-[var(--np-primary)]">${t(lang, 'জীবনী', 'Biographies')}</a>
          <span aria-hidden="true">/</span>
          <span class="text-[var(--np-text)] font-medium truncate max-w-[220px]">${escapeHtml(lang === 'bn' ? profile.nameBn : profile.nameEn)}</span>
        </nav>
        <a href="${backHref}" class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--np-primary)] hover:underline">
          ${icons.chevronLeft} ${t(lang, 'তালিকায় ফিরুন', 'Back to list')}
        </a>
      </div>

      ${renderReaderToolbar(lang, readerConfig)}

      <div class="flex gap-6 mt-4">
        ${renderReaderAside(lang, readerConfig)}
        <div class="flex-1 min-w-0 space-y-5 np-page-enter">

      <!-- Profile Hero Header -->
      <header class="np-surface np-subtle-lattice rounded-2xl p-6 sm:p-8 space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}">${t(lang, meta.bn, meta.en)}</span>
          <span class="text-xs text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? profile.eraBn : profile.eraEn)}</span>
          ${profile.hasLimitedInfo ? `<span class="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--np-gold-soft)] text-[var(--np-gold)]">${t(lang, 'সীমিত ঐতিহাসিক তথ্য', 'Concise Record')}</span>` : ''}
        </div>
        <p class="font-arabic text-2xl sm:text-3xl text-[var(--np-primary)]" dir="rtl" lang="ar">${escapeHtml(profile.arabicName)}</p>
        <h1 class="text-2xl sm:text-4xl font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? profile.nameBn : profile.nameEn)}</h1>
        <p class="text-sm sm:text-base font-medium text-[var(--np-gold)]">${escapeHtml(lang === 'bn' ? profile.titleBn : profile.titleEn)}</p>
        <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? profile.shortSummaryBn : profile.shortSummaryEn)}</p>
        ${profile.seerahLink ? `<div class="pt-2"><a href="/seerah" class="inline-flex np-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold">${t(lang, '২৮ বিষয়ের পূর্ণাঙ্গ সীরাত পেজ খুলুন →', 'Open Full 28-Topic Seerah Page →')}</a></div>` : ''}
      </header>

      <section class="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="${t(lang, 'গুরুত্বপূর্ণ তথ্য', 'Key facts')}">
        ${summaryCards
          .map(
            (card) => `<div class="np-surface rounded-xl p-3.5">
              <p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? card.labelBn : card.labelEn)}</p>
              <p class="text-xs sm:text-sm font-semibold text-[var(--np-text)] mt-0.5 leading-snug">${escapeHtml(card.value)}</p>
            </div>`
          )
          .join('')}
      </section>

      ${
        profile.caveatNoteBn
          ? `<div class="rounded-xl border border-[#D97706]/40 bg-[#FEF3C7]/45 dark:bg-[#78350F]/25 px-4 py-3 text-xs text-[var(--np-text)] leading-relaxed">
              <strong class="text-[#B45309] dark:text-[#FBBF24]">${t(lang, 'ঐতিহাসিক ও ইসরাইলি বর্ণনা সতর্কতা:', 'Scholarly Caveat:')}</strong>
              ${escapeHtml(lang === 'bn' ? profile.caveatNoteBn : profile.caveatNoteEn ?? profile.caveatNoteBn)}
            </div>`
          : ''
      }

      <!-- Timeline -->
      ${
        profile.timeline.length > 0
          ? `<section class="np-surface rounded-2xl p-6 space-y-4">
              <h2 class="text-lg font-bold">${t(lang, 'জীবনের সময়রেখা', 'Life Timeline')}</h2>
              <ol class="relative border-l-2 border-[var(--np-primary)]/30 ml-2 space-y-4">
                ${profile.timeline
                  .map(
                    (ev) => `<li class="pl-5 relative">
                      <span class="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-[var(--np-primary)]"></span>
                      <div class="text-xs font-semibold text-[var(--np-gold)]">${escapeHtml(lang === 'bn' ? ev.periodBn : ev.periodEn)}</div>
                      <div class="text-sm font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? ev.titleBn : ev.titleEn)}</div>
                      <p class="text-xs text-[var(--np-text-secondary)] mt-0.5 leading-relaxed">${escapeHtml(lang === 'bn' ? ev.detailBn : ev.detailEn)}</p>
                    </li>`
                  )
                  .join('')}
              </ol>
            </section>`
          : ''
      }

      <!-- Structured Sections -->
      <div class="space-y-4" data-rdr-body>
        ${profile.sections
          .map(
            (sec, i) => `<article class="np-surface rounded-2xl p-6 space-y-2">
              <h2 id="bio-sec-${i + 1}" class="text-base sm:text-lg font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? sec.titleBn : sec.titleEn)}</h2>
              <p class="text-sm text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(lang === 'bn' ? sec.contentBn : sec.contentEn)}</p>
              ${sec.caveatBn ? `<p class="text-xs text-[#B45309] dark:text-[#FBBF24] pt-1">⚠ ${escapeHtml(sec.caveatBn)}</p>` : ''}
            </article>`
          )
          .join('')}
      </div>

      <!-- Major Works (Scholars) -->
      ${
        profile.majorWorks && profile.majorWorks.length > 0
          ? `<section class="np-surface rounded-2xl p-6 space-y-3">
              <h2 class="text-lg font-bold">${t(lang, 'প্রধান গ্রন্থ ও রচনাবলি', 'Major Works')}</h2>
              <ul class="space-y-2">
                ${profile.majorWorks
                  .map(
                    (w) => `<li class="rounded-lg bg-[var(--np-surface-soft)] px-4 py-2.5 text-sm">
                      <strong class="text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? w.titleBn : w.titleEn)}</strong>
                      ${w.noteBn ? `<span class="text-xs text-[var(--np-text-muted)] ml-2">— ${escapeHtml(w.noteBn)}</span>` : ''}
                    </li>`
                  )
                  .join('')}
              </ul>
            </section>`
          : ''
      }

      <!-- Quran / Hadith / Source Citations -->
      ${
        profile.citations.length > 0
          ? `<section class="np-surface rounded-2xl p-6 space-y-4">
              <h2 id="bio-citations" class="text-lg font-bold">${t(lang, 'কুরআন, হাদিস ও প্রামাণ্য দলিল', 'Quran, Hadith & Verified Proofs')}</h2>
              ${profile.citations
                .map(
                  (c) => `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span class="font-bold text-[var(--np-primary)]">${escapeHtml(c.ref)}</span>
                      ${c.gradeBn ? `<span class="px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)] font-semibold">${escapeHtml(lang === 'bn' ? c.gradeBn : c.gradeEn ?? c.gradeBn)}</span>` : ''}
                    </div>
                    ${c.arabic ? `<p class="font-arabic text-2xl text-right leading-loose text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(c.arabic)}</p>` : ''}
                    <p class="text-sm text-[var(--np-text)] leading-relaxed">“${escapeHtml(lang === 'bn' ? c.textBn : c.textEn)}”</p>
                    ${c.noteBn ? `<p class="text-xs text-[var(--np-text-secondary)]">${escapeHtml(lang === 'bn' ? c.noteBn : c.noteEn ?? c.noteBn)}</p>` : ''}
                  </div>`
                )
                .join('')}
            </section>`
          : ''
      }

      <!-- Lessons & Modern Application -->
      <section class="np-surface rounded-2xl p-6 space-y-3">
        <h2 id="bio-lessons" class="text-lg font-bold">${t(lang, 'শিক্ষণীয় বিষয় ও বর্তমান জীবনে প্রয়োগ', 'Key Lessons & Daily Application')}</h2>
        <ul class="space-y-2 text-sm text-[var(--np-text-secondary)]">
          ${(lang === 'bn' ? profile.lessonsBn : profile.lessonsEn)
            .map((l) => `<li class="flex items-start gap-2"><span class="text-[var(--np-primary)] font-bold">✓</span><span>${escapeHtml(l)}</span></li>`)
            .join('')}
        </ul>
      </section>

      <!-- References -->
      <section class="np-surface rounded-2xl p-6 space-y-2">
        <h2 id="bio-references" class="text-base font-bold">${t(lang, 'নির্ভরযোগ্য তথ্যসূত্র ও গ্রন্থপঞ্জি', 'References')}</h2>
        <ul class="list-disc pl-5 text-xs text-[var(--np-text-secondary)] space-y-1">
          ${profile.references.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </section>

      <!-- Related People & Profiles -->
      ${
        related.length > 0 || (profile.relatedPeopleLabels && profile.relatedPeopleLabels.length > 0)
          ? `<section class="space-y-3">
              <h2 class="text-lg font-bold">${t(lang, 'সম্পর্কিত ব্যক্তিত্ব ও আরও জীবনী', 'Related People & Biographies')}</h2>
              ${
                profile.relatedPeopleLabels && profile.relatedPeopleLabels.length > 0
                  ? `<div class="flex flex-wrap gap-2">${profile.relatedPeopleLabels.map((lbl) => `<span class="text-xs px-2.5 py-1 rounded-full bg-[var(--np-surface-soft)] border border-[var(--np-border)]">${escapeHtml(lbl)}</span>`).join('')}</div>`
                  : ''
              }
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                ${related
                  .map(
                    (rel) => `<a href="${rel.seerahLink ? '/seerah' : `/biography/${encodeURIComponent(rel.slug)}`}" class="np-surface rounded-xl p-4 hover:border-[var(--np-primary)] transition-colors">
                      <div class="text-sm font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? rel.nameBn : rel.nameEn)}</div>
                      <div class="text-xs text-[var(--np-text-muted)] mt-0.5">${escapeHtml(lang === 'bn' ? rel.titleBn : rel.titleEn)}</div>
                    </a>`
                  )
                  .join('')}
              </div>
            </section>`
          : ''
      }
      <section class="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="${t(lang, 'পূর্ববর্তী ও পরবর্তী জীবনী', 'Previous and next biography')}">
        ${
          prevBio
            ? `<a href="/biography/${prevBio.slug}" class="np-surface rounded-xl p-4 hover:border-[var(--np-primary)] transition-colors">
                <span class="text-[11px] text-[var(--np-text-muted)] block">${t(lang, '← পূর্ববর্তী', '← Previous')}</span>
                <span class="text-sm font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? prevBio.nameBn : prevBio.nameEn)}</span>
              </a>`
            : '<div></div>'
        }
        ${
          nextBio
            ? `<a href="/biography/${nextBio.slug}" class="np-surface rounded-xl p-4 text-right hover:border-[var(--np-primary)] transition-colors">
                <span class="text-[11px] text-[var(--np-text-muted)] block">${t(lang, 'পরবর্তী →', 'Next →')}</span>
                <span class="text-sm font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? nextBio.nameBn : nextBio.nameEn)}</span>
              </a>`
            : '<div></div>'
        }
      </section>

      <section class="np-surface rounded-2xl p-5 space-y-3">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'ভুল বা সংশোধনী রিপোর্ট করুন', 'Report an error')}</h2>
            <p class="text-xs text-[var(--np-text-secondary)] mt-0.5">${t(lang, 'তথ্যগত ভুল পেলে জানান—আমরা উৎস যাচাই করে সংশোধন করব।', 'Found an inaccuracy? Tell us and we will verify the source and correct it.')}</p>
          </div>
          <button type="button" id="bio-report-toggle" class="shrink-0 h-8 px-3 rounded-lg border border-[var(--np-border)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]">${t(lang, 'রিপোর্ট', 'Report')}</button>
        </div>
        <form id="bio-report-form" class="hidden space-y-2" novalidate>
          <label class="block text-xs font-semibold text-[var(--np-text-secondary)]">${t(lang, 'সমস্যার বিবরণ', 'Describe the issue')}
            <textarea id="bio-report-issue" required rows="3" class="mt-1 w-full rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] p-2 text-sm" placeholder="${t(lang, 'যেমন: হাদিস নম্বরটি ভিন্ন গ্রন্থের...', 'e.g. the hadith number belongs to another collection...')}"></textarea>
          </label>
          <label class="block text-xs font-semibold text-[var(--np-text-secondary)]">${t(lang, 'প্রস্তাবিত সূত্র (ঐচ্ছিক)', 'Suggested source (optional)')}
            <input id="bio-report-source" type="text" class="mt-1 w-full h-9 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] px-2 text-sm" />
          </label>
          <button type="submit" class="np-btn-primary h-9 px-4 rounded-lg text-xs font-semibold">${t(lang, 'রিপোর্ট পাঠান', 'Submit report')}</button>
        </form>
        <p id="bio-report-status" role="status" class="text-xs text-[var(--np-primary)] h-4"></p>
      </section>
        </div>
        ${renderAudioPanel(lang, readerConfig)}
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const cleanupReader = mountReaderChrome(el, readerConfig, lang);

      const toggle = el.querySelector('#bio-report-toggle');
      const form = el.querySelector('#bio-report-form') as HTMLFormElement | null;
      const status = el.querySelector('#bio-report-status');
      toggle?.addEventListener('click', () => form?.classList.toggle('hidden'));

      const onSubmit = (e: Event) => {
        e.preventDefault();
        const issue = (el.querySelector('#bio-report-issue') as HTMLTextAreaElement | null)?.value.trim() ?? '';
        const source = (el.querySelector('#bio-report-source') as HTMLInputElement | null)?.value.trim() ?? '';
        if (issue.length < 8) {
          if (status) {
            status.textContent = t(
              lang,
              'অনুগ্রহ করে অন্তত একটি বাক্যে সমস্যাটি লিখুন।',
              'Please describe the issue in at least one sentence.'
            );
          }
          return;
        }
        addCorrectionReport({
          articleSlug: `biography/${profile.slug}`,
          articleTitle: profile.nameBn,
          section: 'জীবনী',
          issueText: issue,
          sourceSuggestion: source || undefined,
        });
        form?.reset();
        form?.classList.add('hidden');
        if (status) {
          status.textContent = t(lang, 'ধন্যবাদ! রিপোর্টটি পর্যালোচনার জন্য জমা হয়েছে।', 'Thank you — your report was submitted for review.');
        }
        showToast(t(lang, 'রিপোর্ট জমা হয়েছে।', 'Report submitted.'));
      };
      form?.addEventListener('submit', onSubmit);

      return () => {
        cleanupReader();
        form?.removeEventListener('submit', onSubmit);
      };
    },
  };
}

function buildBiographyPrintHtml(profile: BiographyProfile, lang: Language): string {
  const bn = lang === 'bn';
  const parts: string[] = [];
  parts.push(`<p class="np-print-sub">${escapeHtml(profile.titleBn)} · ${escapeHtml(profile.eraBn)}</p>`);
  parts.push(`<p class="arabic">${escapeHtml(profile.arabicName)}</p>`);
  parts.push(`<p>${escapeHtml(bn ? profile.shortSummaryBn : profile.shortSummaryEn)}</p>`);
  if (profile.timeline.length > 0) {
    parts.push('<h2>জীবনের সময়রেখা</h2><ul>');
    profile.timeline.forEach((ev) => {
      parts.push(`<li><strong>${escapeHtml(ev.periodBn)} — ${escapeHtml(ev.titleBn)}</strong><br/>${escapeHtml(ev.detailBn)}</li>`);
    });
    parts.push('</ul>');
  }
  profile.sections.forEach((sec) => {
    parts.push(`<h2>${escapeHtml(bn ? sec.titleBn : sec.titleEn)}</h2>`);
    parts.push(`<p>${escapeHtml(bn ? sec.contentBn : sec.contentEn)}</p>`);
  });
  if (profile.citations.length > 0) {
    parts.push('<h2>দলিল ও সূত্র</h2>');
    profile.citations.forEach((c) => {
      if (c.arabic) parts.push(`<p class="arabic">${escapeHtml(c.arabic)}</p>`);
      parts.push(`<blockquote>${escapeHtml(bn ? c.textBn : c.textEn)}<br/><span class="ref">${escapeHtml(c.ref)}</span></blockquote>`);
    });
  }
  parts.push('<h2>শিক্ষণীয় বিষয়</h2><ul>');
  (bn ? profile.lessonsBn : profile.lessonsEn).forEach((l) => parts.push(`<li>${escapeHtml(l)}</li>`));
  parts.push('</ul><h2>তথ্যসূত্র</h2><ul>');
  profile.references.forEach((r) => parts.push(`<li class="ref">${escapeHtml(r)}</li>`));
  parts.push('</ul>');
  return parts.join('\n');
}
