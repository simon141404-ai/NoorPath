import { BANGLADESH_CITIES, CALC_METHODS } from '../constants';
import { getAdminAuthState, isAdminSessionActive, logoutSingleAdmin } from '../core/auth';
import { localizeNumber, todayISO } from '../core/calculations';
import {
  addCmsMedia,
  CMS_STATUS_LABELS,
  deleteCmsMedia,
  deleteCmsPost,
  deleteTafsirOverride,
  exportCmsJson,
  getCmsConfig,
  importCmsJson,
  removeCmsUser,
  resetCmsConfig,
  setCmsPostStatus,
  saveTafsirOverride,
  updateCmsLayout,
  updateCmsSeo,
  updateCmsSettings,
  updateDailyCards,
  type CmsContentType,
  type CmsPostCategory,
  type CmsPostStatus,
} from '../core/cmsStore';
import { getAllCategories } from '../core/encyclopediaService';
import { escapeHtml, t } from '../core/i18n';
import { isSafeUrl, sanitizeRichHtml } from '../core/sanitize';
import { getState, updatePrefs } from '../core/store';
import { TAFSIR_SOURCES } from '../core/tafsirService';
import { QURAN_META } from '../data/quranData';
import { brandEmblem } from '../components/icons';
import { adminState, type AdminSection } from '../admin/state';
import { mountContent, renderContentList, renderEditor, startEditing } from '../admin/content';
import { mountLibrary, renderAuthors, renderCategories, renderImport, renderPoems, renderSeries, renderTags } from '../admin/library';
import { mountInsights, renderAnalytics, renderCalendar, renderComments, renderMessages, renderOverview } from '../admin/insights';
import { adminIcon, sectionIcon } from '../admin/icons';
import { copyToClipboard, showToast } from '../components/toast';
import { navigate } from '../core/router';
import type { CalcMethodId, Language } from '../types';

let loginError = '';
let tfSurah = 1;
let tfAyah = 1;
let tfEdition = TAFSIR_SOURCES[0].id;
let tfContent = '';
let tfEditingId: string | null = null;

function downloadJsonBackup(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function renderAdminPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  if (!isAdminSessionActive()) {
    // Typing /admin must not reveal a sign-in form; the hidden triggers own that.
    return {
      html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 class="text-3xl font-bold">${t(lang, 'পাতাটি পাওয়া যায়নি', 'Page Not Found')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)]">${t(lang, 'আপনি যে ঠিকানাটি খুঁজছেন তা উপলব্ধ নয়।', 'The page you requested does not exist.')}</p>
        <a href="/" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'হোমপেজে ফিরে যান', 'Return Home')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  const cms = getCmsConfig();
  const appState = getState();
  const categories = getAllCategories();
  const publishedCount = cms.posts.filter((p) => p.status === 'published').length;
  const draftCount = cms.posts.filter((p) => p.status === 'draft').length;

  const navGroups: Array<{ group: string; items: Array<{ id: AdminSection; label: string; count?: number }> }> = [
    {
      group: t(lang, 'প্রধান', 'Main'),
      items: [
        { id: 'overview', label: t(lang, 'ওভারভিউ', 'Overview') },
        { id: 'editor', label: t(lang, 'নতুন কনটেন্ট', 'New content') },
        { id: 'all', label: t(lang, 'সব কনটেন্ট', 'All content'), count: cms.posts.filter((p) => p.status !== 'trash').length },
      ],
    },
    {
      group: t(lang, 'প্রকাশনা ওয়ার্কফ্লো', 'Publishing workflow'),
      items: [
        { id: 'published', label: t(lang, 'প্রকাশিত', 'Published'), count: cms.posts.filter((p) => p.status === 'published').length },
        { id: 'drafts', label: t(lang, 'খসড়া (Drafts)', 'Drafts'), count: cms.posts.filter((p) => p.status === 'draft').length },
        { id: 'scheduled', label: t(lang, 'শিডিউলড', 'Scheduled'), count: cms.posts.filter((p) => p.status === 'scheduled').length },
        { id: 'pending', label: t(lang, 'পর্যালোচনা', 'In review'), count: cms.posts.filter((p) => p.status === 'review').length },
        { id: 'archived', label: t(lang, 'আর্কাইভ', 'Archived'), count: cms.posts.filter((p) => p.status === 'archived').length },
        { id: 'trash', label: t(lang, 'ট্র্যাশ', 'Trash'), count: cms.posts.filter((p) => p.status === 'trash').length },
      ],
    },
    {
      group: t(lang, 'বিভাগ ও লাইব্রেরি', 'Sections & library'),
      items: [
        { id: 'media', label: t(lang, 'মিডিয়া লাইব্রেরি', 'Media library'), count: cms.media.length },
        { id: 'import', label: t(lang, 'বাল্ক ইমপোর্ট', 'Bulk import') },
        { id: 'categories', label: t(lang, 'ক্যাটাগরি', 'Categories'), count: cms.categories.length },
        { id: 'tags', label: t(lang, 'ট্যাগ', 'Tags'), count: cms.tags.length },
        { id: 'authors', label: t(lang, 'লেখক', 'Authors'), count: cms.authors.length },
        { id: 'series', label: t(lang, 'সিরিজ ও অডিও', 'Series & audio'), count: cms.series.length },
        { id: 'poems', label: t(lang, 'কবিতা ও মুক্তা', 'Poems & pearls'), count: cms.poems.length + cms.pearls.length },
        { id: 'daily', label: t(lang, 'দৈনিক কার্ড', 'Daily cards') },
        { id: 'layout', label: t(lang, 'সাইট লেআউট', 'Site layout') },
        { id: 'tafsir', label: t(lang, 'তাফসির নোট', 'Tafsir overrides') },
      ],
    },
    {
      group: t(lang, 'পর্যবেক্ষণ ও সেটিংস', 'Insights & settings'),
      items: [
        { id: 'calendar', label: t(lang, 'ক্যালেন্ডার', 'Calendar') },
        { id: 'analytics', label: t(lang, 'অ্যানালিটিক্স', 'Analytics') },
        { id: 'comments', label: t(lang, 'মন্তব্য', 'Comments'), count: cms.comments.filter((c) => c.status !== 'approved').length || undefined },
        { id: 'messages', label: t(lang, 'বার্তা', 'Messages'), count: cms.messages.length || undefined },
        { id: 'users', label: t(lang, 'পাঠক তালিকা', 'Readers') },
        { id: 'settings', label: t(lang, 'CMS সেটিংস', 'CMS settings') },
      ],
    },
  ];

  // 1. Overview
  // 3. Daily Islamic Cards Editor
  const renderDaily = () => `
    <form id="cms-daily-form" class="space-y-6">
      ${(['verse', 'hadith', 'dua'] as const)
        .map((key) => {
          const card = cms.dailyCards[key];
          const label =
            key === 'verse'
              ? t(lang, 'আজকের কুরআনের আয়াত', 'Daily Quran Verse')
              : key === 'hadith'
                ? t(lang, 'আজকের হাদিস', 'Daily Hadith')
                : t(lang, 'আজকের দোয়া', 'Daily Dua');
          return `
            <section class="np-surface rounded-2xl p-6 space-y-4">
              <h2 class="text-base font-bold text-[var(--np-primary)]">${label}</h2>
              ${
                key === 'dua'
                  ? `<div>
                      <label class="block text-xs font-semibold mb-1" for="dc-${key}-title">${t(lang, 'দোয়ার শিরোনাম', 'Dua Title')}</label>
                      <input id="dc-${key}-title" value="${escapeHtml(card.title ?? '')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                    </div>`
                  : ''
              }
              <div>
                <label class="block text-xs font-semibold mb-1" for="dc-${key}-ar">${t(lang, 'আরবি পাঠ (RTL)', 'Arabic Text (RTL)')}</label>
                <textarea id="dc-${key}-ar" rows="2" dir="rtl" lang="ar" class="w-full p-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] font-arabic text-xl">${escapeHtml(card.arabic)}</textarea>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold mb-1" for="dc-${key}-tr">${t(lang, 'বাংলা উচ্চারণ', 'Bengali Pronunciation')}</label>
                  <input id="dc-${key}-tr" value="${escapeHtml(card.transliteration)}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1" for="dc-${key}-ref">${t(lang, 'রেফারেন্স / সূত্র', 'Reference')}</label>
                  <input id="dc-${key}-ref" value="${escapeHtml(card.reference)}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1" for="dc-${key}-bn">${t(lang, 'বাংলা অর্থ', 'Bengali Translation')}</label>
                <textarea id="dc-${key}-bn" rows="2" class="w-full p-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(card.translation)}</textarea>
              </div>
            </section>
          `;
        })
        .join('')}
      <button type="submit" class="np-btn-primary px-6 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'সকল দৈনিক কার্ড আপডেট করুন', 'Save Daily Cards')}</button>
    </form>
  `;

  // 4. Visual Section & Layout Customizer
  const renderLayout = () => {
    const l = cms.layout;
    return `
      <form id="cms-layout-form" class="space-y-6">
        <!-- Header & Navbar -->
        <section class="np-surface rounded-2xl p-6 space-y-4">
          <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'হেডার ও টপ নেভবার', 'Header & Top Navbar')}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold mb-1" for="ly-brand">${t(lang, 'ব্র্যান্ড নাম', 'Brand Name')}</label>
              <input id="ly-brand" value="${escapeHtml(l.brandName)}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1" for="ly-logo">${t(lang, 'লোগো ইমেজ URL (ঐচ্ছিক)', 'Logo URL (optional)')}</label>
              <input id="ly-logo" value="${escapeHtml(l.logoUrl)}" placeholder="/images/..." class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
            </div>
          </div>
          <div class="flex flex-wrap gap-4 text-sm">
            <label class="inline-flex items-center gap-2 cursor-pointer"><input id="ly-show-search" type="checkbox" ${l.showSearch ? 'checked' : ''} class="h-4 w-4 accent-[var(--np-primary)]" /> Search</label>
            <label class="inline-flex items-center gap-2 cursor-pointer"><input id="ly-show-lang" type="checkbox" ${l.showLang ? 'checked' : ''} class="h-4 w-4 accent-[var(--np-primary)]" /> Language</label>
            <label class="inline-flex items-center gap-2 cursor-pointer"><input id="ly-show-qibla" type="checkbox" ${l.showQibla ? 'checked' : ''} class="h-4 w-4 accent-[var(--np-primary)]" /> Qibla CTA</label>
          </div>
          <div class="space-y-2 pt-2 border-t border-[var(--np-border)]">
            <div class="flex items-center justify-between">
              <p class="text-xs font-semibold text-[var(--np-text-secondary)]">${t(lang, 'নেভবার মেনু আইটেম', 'Navbar Menu Items')}</p>
              <button type="button" data-nav-add class="text-xs font-semibold text-[var(--np-primary)] hover:underline">+ ${t(lang, 'মেনু যোগ করুন', 'Add Item')}</button>
            </div>
            <div class="space-y-2">
              ${l.navItems
                .map(
                  (item, idx) => `
                  <div class="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <input data-nav-label="${idx}" value="${escapeHtml(item.label)}" class="h-9 px-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs w-32 sm:w-40" />
                    <input data-nav-href="${idx}" value="${escapeHtml(item.href)}" class="h-9 px-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs flex-1 min-w-[120px]" />
                    <button type="button" data-nav-up="${idx}" class="h-9 px-2 rounded border border-[var(--np-border)] text-xs" ${idx === 0 ? 'disabled' : ''}>↑</button>
                    <button type="button" data-nav-down="${idx}" class="h-9 px-2 rounded border border-[var(--np-border)] text-xs" ${idx === l.navItems.length - 1 ? 'disabled' : ''}>↓</button>
                    <button type="button" data-nav-del="${idx}" class="h-9 px-2.5 rounded border border-[var(--np-danger)]/40 text-xs text-[var(--np-danger)]">×</button>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- Hero Section -->
        <section class="np-surface rounded-2xl p-6 space-y-4">
          <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'হিরো সেকশন', 'Hero Section')}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input id="ly-hero-greeting" value="${escapeHtml(l.heroGreeting)}" placeholder="Greeting" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
            <select id="ly-hero-bg" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
              <option value="photo" ${l.heroBgStyle === 'photo' ? 'selected' : ''}>Mosque Photo</option>
              <option value="emerald" ${l.heroBgStyle === 'emerald' ? 'selected' : ''}>Deep Emerald Gradient</option>
              <option value="midnight" ${l.heroBgStyle === 'midnight' ? 'selected' : ''}>Midnight Green Gradient</option>
            </select>
          </div>
          <input id="ly-hero-title" value="${escapeHtml(l.heroTitle)}" placeholder="Hero Title" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
          <input id="ly-hero-sub" value="${escapeHtml(l.heroSubtitle)}" placeholder="${t(lang, 'অতিরিক্ত সাবটাইটেল (ঐচ্ছিক)', 'Optional subtitle')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input id="ly-cta1-text" value="${escapeHtml(l.heroPrimaryText)}" placeholder="Primary CTA" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
            <input id="ly-cta1-href" value="${escapeHtml(l.heroPrimaryHref)}" placeholder="/quran/1" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
            <input id="ly-cta2-text" value="${escapeHtml(l.heroSecondaryText)}" placeholder="Secondary CTA" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
            <input id="ly-cta2-href" value="${escapeHtml(l.heroSecondaryHref)}" placeholder="/namaz" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
          </div>
        </section>

        <!-- Sidebar & Prayer Settings -->
        <section class="np-surface rounded-2xl p-6 space-y-4">
          <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'সাইডবার ও নামাজের ডিফল্ট সেটিংস', 'Sidebar & Prayer Defaults')}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select id="ly-city" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
              ${BANGLADESH_CITIES.map((c) => `<option value="${c.id}" ${appState.prefs.cityId === c.id ? 'selected' : ''}>${c.nameBn}</option>`).join('')}
            </select>
            <select id="ly-method" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
              ${Object.values(CALC_METHODS).map((m) => `<option value="${m.id}" ${appState.prefs.calcMethod === m.id ? 'selected' : ''}>${m.nameBn}</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-sm">
            ${(
              [
                ['prayerTimes', 'নামাজের সময়সূচি'],
                ['tasbih', 'ডিজিটাল তাসবিহ'],
                ['zakat', 'যাকাত ক্যালকুলেটর'],
                ['calendar', 'হিজরি ক্যালেন্ডার'],
                ['dua', 'দৈনন্দিন দোয়া'],
                ['ramadan', 'রমজান ও ইফতারের দোয়া'],
                ['qurbani', 'কুরবানি ও আকিকা'],
                ['names', 'আল্লাহর ৯৯টি নাম'],
                ['plan30', '৩০ দিনের প্ল্যান'],
                ['qibla', 'কিবলা কম্পাস'],
              ] as const
            )
              .map(
                ([k, lbl]) => `<label class="inline-flex items-center gap-2 cursor-pointer"><input id="ly-vis-${k}" type="checkbox" ${l.sidebarToolsVisible[k] ? 'checked' : ''} class="h-4 w-4 accent-[var(--np-primary)]" /> ${lbl}</label>`
              )
              .join('')}
          </div>
        </section>

        <!-- Footer Editor -->
        <section class="np-surface rounded-2xl p-6 space-y-4">
          <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'ফুটার এডিটর', 'Footer Editor')}</h2>
          <input id="ly-copy" value="${escapeHtml(l.copyrightText)}" placeholder="© 2026 নূরপথ" class="w-full max-w-sm h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
          <div class="space-y-2">
            ${l.footerLinks
              .map(
                (fl, idx) => `<div class="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <input data-fl-label="${idx}" value="${escapeHtml(fl.label)}" class="h-9 px-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs w-40" />
                  <input data-fl-href="${idx}" value="${escapeHtml(fl.href)}" class="h-9 px-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs flex-1 min-w-[140px]" />
                  <span class="text-[11px] text-[var(--np-text-muted)] w-12">${fl.group}</span>
                </div>`
              )
              .join('')}
          </div>
        </section>

        <button type="submit" class="np-btn-primary px-6 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'লেআউট পরিবর্তন সংরক্ষণ করুন', 'Save Layout Changes')}</button>
      </form>
    `;
  };

  // 5. Media Library
  const renderMedia = () => `
    <div class="space-y-6">
      <form id="cms-media-form" class="np-surface rounded-2xl p-6 flex flex-col sm:flex-row gap-3">
        <input id="media-label" required placeholder="${t(lang, 'ছবির নাম / বিবরণ', 'Image label')}" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm sm:w-56" />
        <input id="media-url" required placeholder="https://... বা /images/..." class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm flex-1" />
        <button type="submit" class="np-btn-primary px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap">+ ${t(lang, 'ছবি যোগ করুন', 'Add Image')}</button>
      </form>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${cms.media
          .map((m) => {
            const safe = isSafeUrl(m.url) ? m.url : '';
            return `<div class="np-surface rounded-xl overflow-hidden flex flex-col">
              <img src="${escapeHtml(safe)}" alt="${escapeHtml(m.label)}" referrerpolicy="no-referrer" class="h-36 w-full object-cover bg-[var(--np-surface-soft)]" />
              <div class="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p class="text-sm font-semibold truncate">${escapeHtml(m.label)}</p>
                  <p class="text-[11px] text-[var(--np-text-muted)] truncate">${escapeHtml(m.url)}</p>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" data-copy-media="${escapeHtml(m.url)}" class="flex-1 py-1.5 rounded border border-[var(--np-border-strong)] text-xs font-medium hover:bg-[var(--np-surface-soft)]">${t(lang, 'URL কপি', 'Copy URL')}</button>
                  <button type="button" data-del-media="${escapeHtml(m.id)}" class="px-2.5 py-1.5 rounded border border-[var(--np-danger)]/40 text-xs text-[var(--np-danger)]">${t(lang, 'মুছুন', 'Delete')}</button>
                </div>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    </div>
  `;

  // 6. Registered Users
  const renderUsers = () => `
    <div class="np-surface rounded-2xl overflow-x-auto">
      <div class="p-5 border-b border-[var(--np-border)] flex items-center justify-between">
        <h2 class="text-base font-bold">${t(lang, 'নিবন্ধিত পাঠক ও ইউজার তালিকা', 'Registered Readers & Users')} (${localizeNumber(cms.users.length, lang)})</h2>
      </div>
      ${
        cms.users.length === 0
          ? `<div class="p-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এখনো কোনো পাঠক Google বা Gmail OTP দিয়ে সাইন ইন করেননি।', 'No readers have signed in via Google or Gmail OTP yet.')}</div>`
          : `<table class="w-full text-sm min-w-[640px]">
              <thead>
                <tr class="text-left text-xs text-[var(--np-text-muted)] border-b border-[var(--np-border)] bg-[var(--np-surface-soft)]/50">
                  <th class="py-3 px-4">${t(lang, 'নাম', 'Name')}</th>
                  <th class="py-3 px-3">${t(lang, 'ইমেইল', 'Email')}</th>
                  <th class="py-3 px-3">${t(lang, 'লগইন মাধ্যম', 'Method')}</th>
                  <th class="py-3 px-3">${t(lang, 'যোগদানের তারিখ', 'Joined')}</th>
                  <th class="py-3 px-4 text-right">${t(lang, 'পদক্ষেপ', 'Action')}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--np-border)]">
                ${cms.users
                  .map(
                    (u) => `<tr>
                      <td class="py-3 px-4 font-semibold">${escapeHtml(u.displayName)}</td>
                      <td class="py-3 px-3 text-xs">${escapeHtml(u.email)}</td>
                      <td class="py-3 px-3 text-xs text-[var(--np-primary)] font-medium">${escapeHtml(u.provider)}</td>
                      <td class="py-3 px-3 text-xs tabular-nums text-[var(--np-text-muted)]">${escapeHtml(u.joinedAt)}</td>
                      <td class="py-3 px-4 text-right"><button type="button" data-del-user="${escapeHtml(u.email)}" class="px-2.5 py-1 rounded border border-[var(--np-danger)]/40 text-xs text-[var(--np-danger)]">${t(lang, 'সরান', 'Remove')}</button></td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
      }
    </div>
  `;

  // 7. Settings, SEO & Backup
  const renderSettings = () => `
    <div class="space-y-6">
      <form id="cms-seo-form" class="np-surface rounded-2xl p-6 space-y-4">
        <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'সাধারণ ও SEO মেটা সেটিংস', 'General & SEO Settings')}</h2>
        <div>
          <label class="block text-xs font-semibold mb-1" for="seo-title">Meta Title</label>
          <input id="seo-title" value="${escapeHtml(cms.seo.metaTitle)}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1" for="seo-desc">Meta Description</label>
          <textarea id="seo-desc" rows="2" class="w-full p-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(cms.seo.metaDescription)}</textarea>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1" for="seo-kw">Keywords</label>
          <input id="seo-kw" value="${escapeHtml(cms.seo.metaKeywords)}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
        </div>
        <button type="submit" class="np-btn-primary px-5 py-2 rounded-lg text-sm font-semibold">${t(lang, 'SEO সেটিংস সংরক্ষণ করুন', 'Save SEO Settings')}</button>
      </form>

      <form id="cms-settings-form" class="np-surface rounded-2xl p-6 space-y-4">
        <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'CMS ওয়ার্কফ্লো সেটিংস', 'CMS Workflow Settings')}</h2>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold mb-1" for="cs-timezone">${t(lang, 'ডিফল্ট টাইমজোন', 'Default timezone')}</label>
            <input id="cs-timezone" value="${escapeHtml(cms.cmsSettings.defaultTimezone)}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1" for="cs-upload">${t(lang, 'সর্বোচ্চ আপলোড (MB)', 'Max upload size (MB)')}</label>
            <input id="cs-upload" type="number" min="1" max="50" value="${cms.cmsSettings.maxUploadSizeMb}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1" for="cs-import-status">${t(lang, 'ইমপোর্টের ডিফল্ট অবস্থা', 'Default import status')}</label>
            <select id="cs-import-status" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
              <option value="draft" ${cms.cmsSettings.defaultImportStatus === 'draft' ? 'selected' : ''}>${t(lang, 'খসড়া', 'Draft')}</option>
              <option value="review" ${cms.cmsSettings.defaultImportStatus === 'review' ? 'selected' : ''}>${t(lang, 'পর্যালোচনা', 'In review')}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1" for="cs-autosave">${t(lang, 'অটোসেভ ব্যবধান (সেকেন্ড)', 'Autosave interval (seconds)')}</label>
            <input id="cs-autosave" type="number" min="5" max="300" value="${cms.cmsSettings.autosaveSeconds}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1" for="cs-note">${t(lang, 'সম্পাদকীয় নোট', 'Editorial note')}</label>
          <textarea id="cs-note" rows="2" class="w-full p-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(cms.cmsSettings.editorialNote)}</textarea>
        </div>
        <button type="submit" class="np-btn-primary px-5 py-2 rounded-lg text-sm font-semibold">${t(lang, 'ওয়ার্কফ্লো সেটিংস সংরক্ষণ', 'Save workflow settings')}</button>
      </form>

      <section class="np-surface rounded-2xl p-6 space-y-3">
        <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'নিরাপত্তা ও সেশন', 'Security & Session')}</h2>
        <ul class="text-xs text-[var(--np-text-secondary)] space-y-1.5">
          <li>${t(lang, 'সুপার অ্যাডমিন: শুধুমাত্র একটি নির্দিষ্ট অ্যাকাউন্ট, সল্টেড SHA-256 ডাইজেস্ট।', 'Super admin: one fixed account, salted SHA-256 digests.')}</li>
          <li>${t(lang, 'সেশন রিফ্রেশে টিকে থাকে (12 ঘণ্টা TTL, sessionStorage)।', 'Session survives refresh (12h TTL, sessionStorage).')}</li>
          <li>${t(lang, 'সন্দেহজনক প্রবেশের চেষ্টা কার্যক্রম লগে সংরক্ষিত হয়।', 'Suspicious sign-in attempts are written to the activity log.')}</li>
        </ul>
      </section>

      <section class="np-surface rounded-2xl p-6 space-y-4">
        <h2 class="text-base font-bold text-[var(--np-primary)]">${t(lang, 'ওয়ান-ক্লিক ব্যাকআপ ও পুনরুদ্ধার', 'One-Click Backup & Restore')}</h2>
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" data-cms-export class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'JSON ব্যাকআপ এক্সপোর্ট', 'Export .json Backup')}</button>
          <label class="cursor-pointer np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center">
            <span>${t(lang, 'JSON ইম্পোর্ট করুন', 'Import .json')}</span>
            <input id="cms-import-file" type="file" accept="application/json,.json" class="sr-only" />
          </label>
          <button type="button" id="cms-factory-reset" class="px-4 py-2.5 rounded-lg text-sm font-semibold border border-[var(--np-danger)]/40 text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)]">${t(lang, 'ফ্যাক্টরি ডিফল্টে রিসেট', 'Reset to Defaults')}</button>
        </div>
      </section>
    </div>
  `;

  // 6. Custom Tafsir Overrides (Bengali override for any Surah/Ayah/Edition)
  const renderTafsirOverrides = () => {
    const selectedSurahMeta = QURAN_META.find((s) => s.number === tfSurah) ?? QURAN_META[0];
    const maxAyah = selectedSurahMeta.ayahCount;
    const clampedAyah = Math.max(1, Math.min(tfAyah, maxAyah));
    return `
      <div class="space-y-6">
        <form id="cms-tafsir-form" class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-bold text-[var(--np-primary)]">
                ${tfEditingId ? t(lang, 'কাস্টম তাফসির নোট সম্পাদনা', 'Edit Custom Tafsir Note') : t(lang, 'নতুন বাংলা তাফসির নোট / ওভাররাইড যোগ করুন', 'Add Custom Bengali Tafsir Override')}
              </h2>
              <p class="text-xs text-[var(--np-text-muted)] mt-0.5">
                ${t(lang, 'এখানে সংরক্ষিত বাংলা তাফসির API-এর ওপরে সর্বোচ্চ অগ্রাধিকার নিয়ে সরাসরি কুরআন পাঠকের তাফসির ড্রয়ারে প্রদর্শিত হবে।', 'Saved Bengali notes override the external API directly in the Quran Tafsir drawer.')}
              </p>
            </div>
            ${
              tfEditingId
                ? `<button type="button" data-reset-tafsir-form class="px-3 py-1.5 rounded-lg border border-[var(--np-border-strong)] text-xs font-medium hover:bg-[var(--np-surface-soft)]">${t(lang, 'বাতিল করুন', 'Cancel Edit')}</button>`
                : ''
            }
          </div>

          <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div class="md:col-span-5">
              <label for="tf-surah" class="block text-xs font-semibold mb-1">${t(lang, 'সূরা নির্বাচন (১–১১৪)', 'Select Surah (1–114)')}</label>
              <select id="tf-surah" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
                ${QURAN_META.map(
                  (s) =>
                    `<option value="${s.number}" ${s.number === tfSurah ? 'selected' : ''}>${localizeNumber(s.number, lang)}. ${escapeHtml(s.nameBn)} (${localizeNumber(s.ayahCount, lang)} ${t(lang, 'আয়াত', 'ayahs')})</option>`
                ).join('')}
              </select>
            </div>
            <div class="md:col-span-3">
              <label for="tf-ayah" class="block text-xs font-semibold mb-1">
                ${t(lang, 'আয়াত নম্বর', 'Ayah No.')} (<span id="tf-ayah-max-hint">1–${maxAyah}</span>)
              </label>
              <input id="tf-ayah" type="number" min="1" max="${maxAyah}" value="${clampedAyah}" required class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm tabular-nums" />
            </div>
            <div class="md:col-span-4">
              <label for="tf-edition" class="block text-xs font-semibold mb-1">${t(lang, 'তাফসির সংস্করণ', 'Tafsir Edition')}</label>
              <select id="tf-edition" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
                ${TAFSIR_SOURCES.map(
                  (src) =>
                    `<option value="${escapeHtml(src.id)}" ${src.id === tfEdition ? 'selected' : ''}>${escapeHtml(lang === 'bn' ? src.nameBn : src.nameEn)}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="space-y-1.5">
            <label for="tf-content" class="block text-xs font-semibold">${t(lang, 'বাংলা তাফসির বিবরণ (Rich Text Toolbar)', 'Bengali Tafsir Body (Rich Text Toolbar)')}</label>
            <div class="flex flex-wrap gap-1.5 p-2 rounded-t-lg border border-b-0 border-[var(--np-border-strong)] bg-[var(--np-surface-soft)]">
              <button type="button" data-tf-rt-cmd="bold" class="px-2.5 py-1 rounded text-xs font-bold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">B</button>
              <button type="button" data-tf-rt-cmd="italic" class="px-2.5 py-1 rounded text-xs italic font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">I</button>
              <button type="button" data-tf-rt-cmd="h3" class="px-2.5 py-1 rounded text-xs font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">Heading</button>
              <button type="button" data-tf-rt-cmd="quote" class="px-2.5 py-1 rounded text-xs font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">${t(lang, 'উদ্ধৃতি / হাদিস বক্স', 'Quote / Hadith Box')}</button>
              <button type="button" data-tf-rt-cmd="list" class="px-2.5 py-1 rounded text-xs font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">${t(lang, 'বুলেট লিস্ট', 'Bullet List')}</button>
            </div>
            <textarea id="tf-content" rows="6" required placeholder="${t(lang, '<p>এই আয়াতের বাংলা তাফসির ও ব্যাখ্যা এখানে লিখুন...</p>', '<p>Write Bengali tafsir commentary here...</p>')}" class="w-full p-3 rounded-b-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm font-mono">${escapeHtml(tfContent)}</textarea>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <a href="/quran/${clampedAyah ? tfSurah : 1}" class="text-xs font-medium text-[var(--np-primary)] hover:underline">
              ${t(lang, `লাইভ দেখুন: সূরা ${localizeNumber(tfSurah, lang)} →`, `View Live: Surah ${tfSurah} →`)}
            </a>
            <button type="submit" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">
              ${tfEditingId ? t(lang, 'তাফসির আপডেট করুন', 'Update Override') : t(lang, 'তাফসির সংরক্ষণ করুন', 'Save Tafsir Override')}
            </button>
          </div>
        </form>

        <div class="np-surface rounded-2xl overflow-x-auto">
          <div class="p-5 border-b border-[var(--np-border)] flex items-center justify-between">
            <h3 class="text-base font-bold">${t(lang, 'সংরক্ষিত কাস্টম তাফসির তালিকা', 'Saved Tafsir Overrides')} (${localizeNumber(cms.tafsirOverrides.length, lang)})</h3>
          </div>
          ${
            cms.tafsirOverrides.length === 0
              ? `<div class="p-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এখনো কোনো কাস্টম তাফসির নোট সংরক্ষণ করা হয়নি। উপরের ফর্ম থেকে যেকোনো আয়াতের বাংলা ব্যাখ্যা যুক্ত করুন।', 'No custom Tafsir overrides yet. Use the form above to add Bengali commentary for any Ayah.')}</div>`
              : `<table class="w-full text-sm min-w-[680px]">
                  <thead>
                    <tr class="text-left text-xs text-[var(--np-text-muted)] border-b border-[var(--np-border)] bg-[var(--np-surface-soft)]/50">
                      <th class="py-3 px-4">${t(lang, 'সূরা ও আয়াত', 'Surah : Ayah')}</th>
                      <th class="py-3 px-3">${t(lang, 'তাফসির সংস্করণ', 'Edition')}</th>
                      <th class="py-3 px-3">${t(lang, 'সংক্ষিপ্ত অংশ', 'Preview')}</th>
                      <th class="py-3 px-3">${t(lang, 'হালনাগাদ', 'Updated')}</th>
                      <th class="py-3 px-4 text-right">${t(lang, 'পদক্ষেপ', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[var(--np-border)]">
                    ${cms.tafsirOverrides
                      .map((item) => {
                        const sMeta = QURAN_META.find((m) => m.number === item.surahNumber);
                        const tMeta = TAFSIR_SOURCES.find((src) => src.id === item.tafsirId);
                        const plainSnippet = item.contentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                        return `<tr>
                          <td class="py-3 px-4 whitespace-nowrap">
                            <div class="font-semibold text-[var(--np-text)]">${sMeta ? escapeHtml(sMeta.nameBn) : `সূরা ${item.surahNumber}`}</div>
                            <div class="text-xs text-[var(--np-text-muted)] tabular-nums">${item.surahNumber}:${item.ayahNumber}</div>
                          </td>
                          <td class="py-3 px-3 text-xs font-medium text-[var(--np-primary)]">${escapeHtml(tMeta?.nameBn ?? item.tafsirId)}</td>
                          <td class="py-3 px-3 text-xs text-[var(--np-text-secondary)] max-w-[260px] truncate">${escapeHtml(plainSnippet.slice(0, 110))}</td>
                          <td class="py-3 px-3 text-xs tabular-nums text-[var(--np-text-muted)]">${escapeHtml(item.updatedAt)}</td>
                          <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                            <button type="button" data-edit-tafsir="${escapeHtml(item.id)}" class="px-2.5 py-1 rounded border border-[var(--np-border-strong)] text-xs font-medium hover:bg-[var(--np-surface-soft)]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                            <button type="button" data-del-tafsir="${escapeHtml(item.id)}" class="px-2.5 py-1 rounded border border-[var(--np-danger)]/40 text-xs font-medium text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)]">${t(lang, 'মুছুন', 'Delete')}</button>
                          </td>
                        </tr>`;
                      })
                      .join('')}
                  </tbody>
                </table>`
          }
        </div>
      </div>
    `;
  };

  const contentSections: AdminSection[] = ['all', 'published', 'drafts', 'scheduled', 'pending', 'archived', 'trash'];
  const body = contentSections.includes(adminState.section)
    ? renderContentList(lang)
    : adminState.section === 'editor'
      ? renderEditor(lang)
      : adminState.section === 'overview'
        ? renderOverview(lang)
        : adminState.section === 'daily'
          ? renderDaily()
          : adminState.section === 'layout'
            ? renderLayout()
            : adminState.section === 'media'
              ? renderMedia()
              : adminState.section === 'tafsir'
                ? renderTafsirOverrides()
                : adminState.section === 'users'
                  ? renderUsers()
                  : adminState.section === 'settings'
                    ? renderSettings()
                    : adminState.section === 'categories'
                      ? renderCategories(lang)
                      : adminState.section === 'tags'
                        ? renderTags(lang)
                        : adminState.section === 'authors'
                          ? renderAuthors(lang)
                          : adminState.section === 'series'
                            ? renderSeries(lang)
                            : adminState.section === 'poems'
                              ? renderPoems(lang)
                              : adminState.section === 'import'
                                ? renderImport(lang)
                                : adminState.section === 'comments'
                                  ? renderComments(lang)
                                  : adminState.section === 'messages'
                                    ? renderMessages(lang)
                                    : adminState.section === 'analytics'
                                      ? renderAnalytics(lang)
                                      : adminState.section === 'calendar'
                                        ? renderCalendar(lang)
                                        : renderOverview(lang);

  const html = `
    <div class="min-h-screen bg-[var(--np-bg)] text-[var(--np-text)] flex flex-col">
      <!-- Dedicated Admin CMS Top Bar -->
      <header class="sticky top-0 z-40 h-16 px-4 sm:px-6 bg-[var(--np-surface)] border-b border-[var(--np-border)] flex items-center justify-between gap-4">
        <div class="flex items-center gap-2.5 min-w-0">
          ${brandEmblem(26)}
          <div class="min-w-0">
            <h1 class="text-sm sm:text-base font-bold truncate">${t(lang, 'নূরপথ অ্যাডমিন CMS', 'NoorPath Admin CMS')}</h1>
            <p class="text-[11px] text-[var(--np-text-muted)] truncate">${t(lang, 'সুপার অ্যাডমিন সেশন সক্রিয়', 'Super admin session active')}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <input id="cms-global-search" type="search" value="${escapeHtml(adminState.search)}" placeholder="${t(lang, 'লেখা, লেখক বা ট্যাগ খুঁজুন…', 'Search posts, authors or tags…')}" class="hidden sm:block h-9 w-44 lg:w-56 px-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs" />
          <button type="button" data-cms-nav="import" class="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--np-border-strong)] text-xs font-medium whitespace-nowrap">${adminIcon('upload', 14)} ${t(lang, 'বাল্ক ইমপোর্ট', 'Bulk import')}</button>
          <button type="button" data-quick-new-post class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg np-btn-primary text-xs font-semibold whitespace-nowrap">${adminIcon('plus', 14)} ${t(lang, 'নতুন কনটেন্ট', 'New content')}</button>
          <a href="/" class="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--np-border-strong)] text-xs font-medium whitespace-nowrap">${adminIcon('external', 14)} ${t(lang, 'সাইট দেখুন', 'View site')}</a>
          <button type="button" id="admin-logout-btn" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--np-danger-soft)] text-[var(--np-danger)] hover:opacity-90 whitespace-nowrap">${adminIcon('logout', 14)} ${t(lang, 'লগআউট', 'Logout')}</button>
        </div>
      </header>

      <div class="flex-1 flex flex-col lg:flex-row min-h-0">
        <!-- Left CMS Sidebar: grouped navigation with live counts -->
        <aside class="lg:w-60 shrink-0 bg-[var(--np-surface)] border-b lg:border-b-0 lg:border-r border-[var(--np-border)] p-2.5 lg:p-3 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
          <nav class="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar lg:overflow-visible lg:space-y-3" aria-label="CMS Navigation">
            ${navGroups
              .map(
                (group) => `<div class="lg:space-y-0.5 contents lg:block">
                  <p class="hidden lg:block px-2 pt-1 pb-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--np-text-muted)]">${group.group}</p>
                  ${group.items
                    .map(
                      (item) => `<button
                        type="button"
                        data-cms-nav="${item.id}"
                        class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors w-full text-left ${
                          adminState.section === item.id
                            ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] font-semibold'
                            : 'text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)]'
                        }"
                      >
                        <span class="flex items-center gap-2 min-w-0">
                          <span class="shrink-0 opacity-90">${sectionIcon(item.id)}</span>
                          <span class="truncate">${item.label}</span>
                        </span>
                        ${typeof item.count === 'number' ? `<span class="text-[10px] tabular-nums opacity-70 shrink-0">${localizeNumber(item.count, lang)}</span>` : ''}
                      </button>`
                    )
                    .join('')}
                </div>`
              )
              .join('')}
          </nav>
        </aside>

        <main class="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl">
          ${body}
        </main>
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      el.querySelector('#admin-logout-btn')?.addEventListener('click', async () => {
        await logoutSingleAdmin();
        showToast(t(lang, 'অ্যাডমিন সেশন লগআউট হয়েছে', 'Admin logged out'));
        navigate('/');
      });

      const refresh = () => window.dispatchEvent(new PopStateEvent('popstate'));
      const go = (section: string) => {
        adminState.section = section as AdminSection;
        adminState.page = 1;
        adminState.selected = [];
        refresh();
      };
      const cleanups = [
        mountContent(el, lang, refresh),
        mountLibrary(el, lang, refresh),
        mountInsights(el, lang, refresh, go),
      ];

      const globalSearch = el.querySelector('#cms-global-search') as HTMLInputElement | null;
      globalSearch?.addEventListener('input', () => {
        adminState.search = globalSearch.value;
        adminState.page = 1;
        if (!['all', 'published', 'drafts', 'scheduled', 'pending', 'archived', 'trash'].includes(adminState.section)) {
          adminState.section = 'all';
        }
        refresh();
      });

      // A live admin session is required for the whole lifetime of the dashboard.
      const sessionGuard = window.setInterval(() => {
        if (!isAdminSessionActive()) {
          window.clearInterval(sessionGuard);
          showToast(t(lang, 'সেশনের মেয়াদ শেষ। আবার প্রবেশ করুন।', 'Session expired. Please sign in again.'));
          navigate('/');
        }
      }, 30000);

      // Daily Cards Form
      el.querySelector('#cms-daily-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        updateDailyCards({
          verse: {
            arabic: (el.querySelector('#dc-verse-ar') as HTMLTextAreaElement).value.trim(),
            transliteration: (el.querySelector('#dc-verse-tr') as HTMLInputElement).value.trim(),
            reference: (el.querySelector('#dc-verse-ref') as HTMLInputElement).value.trim(),
            translation: (el.querySelector('#dc-verse-bn') as HTMLTextAreaElement).value.trim(),
          },
          hadith: {
            arabic: (el.querySelector('#dc-hadith-ar') as HTMLTextAreaElement).value.trim(),
            transliteration: (el.querySelector('#dc-hadith-tr') as HTMLInputElement).value.trim(),
            reference: (el.querySelector('#dc-hadith-ref') as HTMLInputElement).value.trim(),
            translation: (el.querySelector('#dc-hadith-bn') as HTMLTextAreaElement).value.trim(),
          },
          dua: {
            title: (el.querySelector('#dc-dua-title') as HTMLInputElement).value.trim(),
            arabic: (el.querySelector('#dc-dua-ar') as HTMLTextAreaElement).value.trim(),
            transliteration: (el.querySelector('#dc-dua-tr') as HTMLInputElement).value.trim(),
            reference: (el.querySelector('#dc-dua-ref') as HTMLInputElement).value.trim(),
            translation: (el.querySelector('#dc-dua-bn') as HTMLTextAreaElement).value.trim(),
          },
        });
        showToast(t(lang, 'দৈনিক কার্ড আপডেট হয়েছে', 'Daily cards updated'));
      });

      // Layout Form
      el.querySelector('#cms-layout-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const navItems = cms.layout.navItems.map((it, idx) => ({
          ...it,
          label: (el.querySelector(`[data-nav-label="${idx}"]`) as HTMLInputElement | null)?.value.trim() || it.label,
          href: (el.querySelector(`[data-nav-href="${idx}"]`) as HTMLInputElement | null)?.value.trim() || it.href,
        }));
        const footerLinks = cms.layout.footerLinks.map((fl, idx) => ({
          ...fl,
          label: (el.querySelector(`[data-fl-label="${idx}"]`) as HTMLInputElement | null)?.value.trim() || fl.label,
          href: (el.querySelector(`[data-fl-href="${idx}"]`) as HTMLInputElement | null)?.value.trim() || fl.href,
        }));
        updateCmsLayout({
          brandName: (el.querySelector('#ly-brand') as HTMLInputElement).value.trim() || 'নূরপথ',
          logoUrl: (el.querySelector('#ly-logo') as HTMLInputElement).value.trim(),
          showSearch: (el.querySelector('#ly-show-search') as HTMLInputElement).checked,
          showLang: (el.querySelector('#ly-show-lang') as HTMLInputElement).checked,
          showQibla: (el.querySelector('#ly-show-qibla') as HTMLInputElement).checked,
          navItems,
          heroGreeting: (el.querySelector('#ly-hero-greeting') as HTMLInputElement).value.trim(),
          heroBgStyle: (el.querySelector('#ly-hero-bg') as HTMLSelectElement).value as 'photo' | 'emerald' | 'midnight',
          heroTitle: (el.querySelector('#ly-hero-title') as HTMLInputElement).value.trim(),
          heroSubtitle: (el.querySelector('#ly-hero-sub') as HTMLInputElement).value.trim(),
          heroPrimaryText: (el.querySelector('#ly-cta1-text') as HTMLInputElement).value.trim(),
          heroPrimaryHref: (el.querySelector('#ly-cta1-href') as HTMLInputElement).value.trim(),
          heroSecondaryText: (el.querySelector('#ly-cta2-text') as HTMLInputElement).value.trim(),
          heroSecondaryHref: (el.querySelector('#ly-cta2-href') as HTMLInputElement).value.trim(),
          sidebarToolsVisible: {
            prayerTimes: (el.querySelector('#ly-vis-prayerTimes') as HTMLInputElement).checked,
            tasbih: (el.querySelector('#ly-vis-tasbih') as HTMLInputElement).checked,
            zakat: (el.querySelector('#ly-vis-zakat') as HTMLInputElement).checked,
            calendar: (el.querySelector('#ly-vis-calendar') as HTMLInputElement).checked,
            dua: (el.querySelector('#ly-vis-dua') as HTMLInputElement).checked,
            ramadan: (el.querySelector('#ly-vis-ramadan') as HTMLInputElement | null)?.checked ?? true,
            qurbani: (el.querySelector('#ly-vis-qurbani') as HTMLInputElement | null)?.checked ?? true,
            names: (el.querySelector('#ly-vis-names') as HTMLInputElement).checked,
            plan30: (el.querySelector('#ly-vis-plan30') as HTMLInputElement).checked,
            qibla: (el.querySelector('#ly-vis-qibla') as HTMLInputElement).checked,
          },
          footerLinks,
          copyrightText: (el.querySelector('#ly-copy') as HTMLInputElement).value.trim() || '© 2026 নূরপথ',
        });
        updatePrefs({
          cityId: (el.querySelector('#ly-city') as HTMLSelectElement).value,
          calcMethod: (el.querySelector('#ly-method') as HTMLSelectElement).value as CalcMethodId,
        });
        showToast(t(lang, 'সাইট লেআউট সংরক্ষিত হয়েছে', 'Site layout saved'));
      });

      // Media Form
      el.querySelector('#cms-media-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const label = (el.querySelector('#media-label') as HTMLInputElement).value.trim();
        const url = (el.querySelector('#media-url') as HTMLInputElement).value.trim();
        if (!isSafeUrl(url)) {
          showToast(t(lang, 'সঠিক https:// বা /images/ URL দিন', 'Enter a valid https:// or /images/ URL'));
          return;
        }
        addCmsMedia(label, url);
        showToast(t(lang, 'ছবি মিডিয়া লাইব্রেরিতে যুক্ত হয়েছে', 'Image added to library'));
      });

      // Tafsir Override Form
      const tfSurahSelect = el.querySelector('#tf-surah') as HTMLSelectElement | null;
      const tfAyahInput = el.querySelector('#tf-ayah') as HTMLInputElement | null;
      const tfMaxHint = el.querySelector('#tf-ayah-max-hint') as HTMLElement | null;
      tfSurahSelect?.addEventListener('change', () => {
        tfSurah = Number(tfSurahSelect.value) || 1;
        const max = QURAN_META.find((s) => s.number === tfSurah)?.ayahCount ?? 1;
        if (tfAyahInput) {
          tfAyahInput.max = String(max);
          const cur = Number(tfAyahInput.value) || 1;
          if (cur > max) {
            tfAyahInput.value = String(max);
            tfAyah = max;
          }
        }
        if (tfMaxHint) tfMaxHint.textContent = `1–${max}`;
      });
      el.querySelector('#cms-tafsir-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const surahNumber = Number((el.querySelector('#tf-surah') as HTMLSelectElement).value) || 1;
        const max = QURAN_META.find((s) => s.number === surahNumber)?.ayahCount ?? 1;
        const rawAyah = Number((el.querySelector('#tf-ayah') as HTMLInputElement).value) || 1;
        const ayahNumber = Math.max(1, Math.min(rawAyah, max));
        const tafsirId = (el.querySelector('#tf-edition') as HTMLSelectElement).value || TAFSIR_SOURCES[0].id;
        const rawHtml = (el.querySelector('#tf-content') as HTMLTextAreaElement).value.trim();
        if (!rawHtml) return;
        const formatted = /<[a-z][\s\S]*>/i.test(rawHtml)
          ? rawHtml
          : rawHtml
              .split(/\n{2,}/)
              .map((p) => `<p>${escapeHtml(p.trim()).replace(/\n/g, '<br />')}</p>`)
              .join('');
        const contentHtml = sanitizeRichHtml(formatted);
        tfSurah = surahNumber;
        tfAyah = ayahNumber;
        tfEdition = tafsirId;
        tfContent = '';
        tfEditingId = null;
        saveTafsirOverride({ surahNumber, ayahNumber, tafsirId, contentHtml });
        showToast(t(lang, `তাফসির নোট সংরক্ষিত হয়েছে (${surahNumber}:${ayahNumber})`, `Tafsir override saved (${surahNumber}:${ayahNumber})`));
      });

      // CMS workflow settings
      el.querySelector('#cms-settings-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        updateCmsSettings({
          defaultTimezone: (el.querySelector('#cs-timezone') as HTMLInputElement).value.trim() || 'Asia/Dhaka',
          maxUploadSizeMb: Math.max(1, Number((el.querySelector('#cs-upload') as HTMLInputElement).value) || 5),
          defaultImportStatus: (el.querySelector('#cs-import-status') as HTMLSelectElement).value as 'draft' | 'review',
          autosaveSeconds: Math.max(5, Number((el.querySelector('#cs-autosave') as HTMLInputElement).value) || 20),
          editorialNote: (el.querySelector('#cs-note') as HTMLTextAreaElement).value.trim(),
        });
        showToast(t(lang, 'CMS সেটিংস সংরক্ষিত হয়েছে', 'CMS settings saved'));
      });

      // SEO Form
      el.querySelector('#cms-seo-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        updateCmsSeo({
          metaTitle: (el.querySelector('#seo-title') as HTMLInputElement).value.trim(),
          metaDescription: (el.querySelector('#seo-desc') as HTMLTextAreaElement).value.trim(),
          metaKeywords: (el.querySelector('#seo-kw') as HTMLInputElement).value.trim(),
        });
        showToast(t(lang, 'SEO সেটিংস হালনাগাদ হয়েছে', 'SEO settings updated'));
      });

      // Import JSON
      el.querySelector('#cms-import-file')?.addEventListener('change', async (e) => {
        const input = e.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;
        const raw = await file.text();
        const ok = importCmsJson(raw);
        showToast(ok ? t(lang, 'ব্যাকআপ পুনরুদ্ধার হয়েছে', 'Backup restored successfully') : t(lang, 'অবৈধ JSON ফাইল', 'Invalid JSON file'));
      });

      el.querySelector('#cms-factory-reset')?.addEventListener('click', () => {
        resetCmsConfig();
        showToast(t(lang, 'CMS ডিফল্টে রিসেট হয়েছে', 'CMS reset to defaults'));
      });

      // Delegated clicks
      el.addEventListener('click', (e) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        const navBtn = target.closest('[data-cms-nav]') as HTMLElement | null;
        if (navBtn?.dataset.cmsNav) {
          adminState.section = navBtn.dataset.cmsNav as AdminSection;
          adminState.page = 1;
          adminState.selected = [];
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        if (target.closest('[data-quick-new-post]')) {
          startEditing(null);
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        const statusBtn = target.closest('[data-status-post]') as HTMLElement | null;
        if (statusBtn?.dataset.statusPost) {
          setCmsPostStatus(statusBtn.dataset.statusPost, (statusBtn.dataset.statusTo ?? 'draft') as CmsPostStatus);
          showToast(t(lang, 'অবস্থা হালনাগাদ হয়েছে।', 'Status updated.'));
          return;
        }

        const editBtn = target.closest('[data-edit-post]') as HTMLElement | null;
        if (editBtn?.dataset.editPost) {
          startEditing(editBtn.dataset.editPost);
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        const delPost = target.closest('[data-del-post]') as HTMLElement | null;
        if (delPost?.dataset.delPost) {
          deleteCmsPost(delPost.dataset.delPost);
          showToast(t(lang, 'প্রবন্ধ মুছে ফেলা হয়েছে', 'Article deleted'));
          return;
        }

        if (target.closest('[data-nav-add]')) {
          updateCmsLayout({
            navItems: [...cms.layout.navItems, { id: `nav-${Date.now()}`, label: 'নতুন মেনু', href: '/library' }],
          });
          return;
        }

        const upBtn = target.closest('[data-nav-up]') as HTMLElement | null;
        if (upBtn?.dataset.navUp) {
          const idx = Number(upBtn.dataset.navUp);
          if (idx > 0) {
            const copy = [...cms.layout.navItems];
            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
            updateCmsLayout({ navItems: copy });
          }
          return;
        }

        const downBtn = target.closest('[data-nav-down]') as HTMLElement | null;
        if (downBtn?.dataset.navDown) {
          const idx = Number(downBtn.dataset.navDown);
          if (idx < cms.layout.navItems.length - 1) {
            const copy = [...cms.layout.navItems];
            [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
            updateCmsLayout({ navItems: copy });
          }
          return;
        }

        const delNav = target.closest('[data-nav-del]') as HTMLElement | null;
        if (delNav?.dataset.navDel) {
          const idx = Number(delNav.dataset.navDel);
          updateCmsLayout({ navItems: cms.layout.navItems.filter((_, i) => i !== idx) });
          return;
        }

        const copyMedia = target.closest('[data-copy-media]') as HTMLElement | null;
        if (copyMedia?.dataset.copyMedia) {
          void copyToClipboard(copyMedia.dataset.copyMedia, t(lang, 'URL কপি হয়েছে', 'URL copied'), t(lang, 'কপি করা যায়নি', 'Copy failed'));
          return;
        }

        const delMedia = target.closest('[data-del-media]') as HTMLElement | null;
        if (delMedia?.dataset.delMedia) {
          deleteCmsMedia(delMedia.dataset.delMedia);
          return;
        }

        const tfRtBtn = target.closest('[data-tf-rt-cmd]') as HTMLElement | null;
        if (tfRtBtn?.dataset.tfRtCmd) {
          const ta = el.querySelector('#tf-content') as HTMLTextAreaElement | null;
          if (!ta) return;
          const start = ta.selectionStart;
          const end = ta.selectionEnd;
          const sel = ta.value.slice(start, end) || 'টেক্সট';
          const cmd = tfRtBtn.dataset.tfRtCmd;
          const wrapped =
            cmd === 'bold'
              ? `<strong>${sel}</strong>`
              : cmd === 'italic'
                ? `<em>${sel}</em>`
                : cmd === 'h3'
                  ? `\n<h3>${sel}</h3>\n`
                  : cmd === 'quote'
                    ? `\n<blockquote>${sel}</blockquote>\n`
                    : `\n<ul>\n  <li>${sel}</li>\n</ul>\n`;
          ta.setRangeText(wrapped, start, end, 'end');
          ta.focus();
          return;
        }

        const editTf = target.closest('[data-edit-tafsir]') as HTMLElement | null;
        if (editTf?.dataset.editTafsir) {
          const found = cms.tafsirOverrides.find((o) => o.id === editTf.dataset.editTafsir);
          if (found) {
            tfEditingId = found.id;
            tfSurah = found.surahNumber;
            tfAyah = found.ayahNumber;
            tfEdition = found.tafsirId;
            tfContent = found.contentHtml;
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
          return;
        }

        if (target.closest('[data-reset-tafsir-form]')) {
          tfEditingId = null;
          tfContent = '';
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        const delTf = target.closest('[data-del-tafsir]') as HTMLElement | null;
        if (delTf?.dataset.delTafsir) {
          if (tfEditingId === delTf.dataset.delTafsir) {
            tfEditingId = null;
            tfContent = '';
          }
          deleteTafsirOverride(delTf.dataset.delTafsir);
          showToast(t(lang, 'কাস্টম তাফসির মুছে ফেলা হয়েছে', 'Tafsir override deleted'));
          return;
        }

        const delUser = target.closest('[data-del-user]') as HTMLElement | null;
        if (delUser?.dataset.delUser) {
          removeCmsUser(delUser.dataset.delUser);
          return;
        }

        if (target.closest('[data-cms-export]')) {
          downloadJsonBackup(`noorpath-cms-backup-${todayISO()}.json`, exportCmsJson());
          showToast(t(lang, 'JSON ব্যাকআপ ডাউনলোড হয়েছে', 'JSON backup downloaded'));
        }
      });

      return () => {
        window.clearInterval(sessionGuard);
        cleanups.forEach((fn) => fn());
      };
    },
  };
}
