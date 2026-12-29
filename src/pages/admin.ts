import { BANGLADESH_CITIES, CALC_METHODS } from '../constants';
import { getAdminAuthState, isAdminSessionActive, logoutSingleAdmin } from '../core/auth';
import { localizeNumber, todayISO } from '../core/calculations';
import {
  addCmsMedia,
  CMS_STATUS_LABELS,
  CMS_POST_CATEGORIES,
  deleteCmsMedia,
  deleteCmsPost,
  deleteTafsirOverride,
  exportCmsJson,
  getCmsConfig,
  importCmsJson,
  removeCmsUser,
  resetCmsConfig,
  importCmsPostsJson,
  saveCmsPost,
  setCmsPostStatus,
  saveTafsirOverride,
  updateCmsLayout,
  updateCmsSeo,
  updateDailyCards,
  type CmsContentType,
  type CmsPost,
  type CmsPostCategory,
  type CmsPostStatus,
} from '../core/cmsStore';
import { getAllCategories } from '../core/encyclopediaService';
import { escapeHtml, t } from '../core/i18n';
import { isSafeUrl, sanitizeRichHtml } from '../core/sanitize';
import { getState, updatePrefs } from '../core/store';
import { TAFSIR_SOURCES } from '../core/tafsirService';
import { QURAN_META } from '../data/quranData';
import { brandEmblem, icons } from '../components/icons';
import { copyToClipboard, showToast } from '../components/toast';
import { navigate } from '../core/router';
import { openAdminLoginModal } from '../components/adminLoginModal';
import type { CalcMethodId, Language } from '../types';

type CmsSection = 'overview' | 'posts' | 'daily' | 'layout' | 'media' | 'tafsir' | 'users' | 'settings';

let activeSection: CmsSection = 'overview';
let postSearch = '';
let postFilterCat: 'all' | CmsPostCategory = 'all';
let postFilterStatus: 'all' | CmsPostStatus = 'all';
let editingPost: CmsPost | null = null;
let showPostModal = false;
let loginError = '';
let tfSurah = 1;
let tfAyah = 1;
let tfEdition = TAFSIR_SOURCES[0].id;
let tfContent = '';
let tfEditingId: string | null = null;

function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || `post-${Date.now()}`;
}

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
    // The CMS never renders a sign-in form of its own: the hidden modal owns that.
    openAdminLoginModal();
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

  const sidebarMenu: Array<{ id: CmsSection; label: string }> = [
    { id: 'overview', label: t(lang, 'ড্যাশবোর্ড ওভারভিউ', 'Overview') },
    { id: 'posts', label: t(lang, 'পোস্ট ও প্রবন্ধ ম্যানেজার', 'Articles & Posts') },
    { id: 'daily', label: t(lang, 'দৈনিক ইসলামিক কার্ড', 'Daily Islamic Cards') },
    { id: 'layout', label: t(lang, 'সাইট লেআউট ও সেকশন', 'Layout Customizer') },
    { id: 'media', label: t(lang, 'মিডিয়া লাইব্রেরি', 'Media Library') },
    { id: 'tafsir', label: t(lang, 'তাফসির নোট / ওভাররাইড', 'Tafsir Overrides') },
    { id: 'users', label: t(lang, 'পাঠক ও ইউজার তালিকা', 'Registered Users') },
    { id: 'settings', label: t(lang, 'সেটিংস, SEO ও ব্যাকআপ', 'Settings, SEO & Backup') },
  ];

  // 1. Overview
  const renderOverview = () => `
    <div class="space-y-6">
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="np-surface rounded-xl p-5">
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'প্রকাশিত প্রবন্ধ', 'Published Posts')}</p>
          <p class="text-2xl font-bold tabular-nums text-[var(--np-primary)] mt-1">${localizeNumber(publishedCount, lang)}</p>
        </div>
        <div class="np-surface rounded-xl p-5">
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'খসড়া (Draft)', 'Drafts')}</p>
          <p class="text-2xl font-bold tabular-nums text-[var(--np-gold)] mt-1">${localizeNumber(draftCount, lang)}</p>
        </div>
        <div class="np-surface rounded-xl p-5">
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'মোট ক্যাটাগরি', 'Categories')}</p>
          <p class="text-2xl font-bold tabular-nums mt-1">${localizeNumber(categories.length, lang)}</p>
        </div>
        <div class="np-surface rounded-xl p-5">
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'শিডিউলড', 'Scheduled')}</p>
          <p class="text-2xl font-bold tabular-nums mt-1">${localizeNumber(cms.posts.filter((p) => p.status === 'scheduled').length, lang)}</p>
        </div>
        <div class="np-surface rounded-xl p-5">
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'পর্যালোচনা', 'In review')}</p>
          <p class="text-2xl font-bold tabular-nums mt-1">${localizeNumber(cms.posts.filter((p) => p.status === 'review').length, lang)}</p>
        </div>
        <div class="np-surface rounded-xl p-5">
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'নিবন্ধিত ইউজার', 'Registered Users')}</p>
          <p class="text-2xl font-bold tabular-nums mt-1">${localizeNumber(cms.users.length, lang)}</p>
        </div>
        <div class="np-surface rounded-xl p-5">
          <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'সংরক্ষিত বুকমার্ক', 'Total Bookmarks')}</p>
          <p class="text-2xl font-bold tabular-nums mt-1">${localizeNumber(appState.bookmarks.length, lang)}</p>
        </div>
      </div>

      <div class="np-surface rounded-2xl p-6 space-y-4">
        <h2 class="text-base font-bold">${t(lang, 'দ্রুত কার্যক্রম (Quick Actions)', 'Quick Actions')}</h2>
        <div class="flex flex-wrap gap-3">
          <button type="button" data-quick-new-post class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold">+ ${t(lang, 'নতুন প্রবন্ধ লিখুন', 'Write New Article')}</button>
          <button type="button" data-cms-nav="daily" class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'দৈনিক আয়াত আপডেট', 'Update Daily Verse')}</button>
          <button type="button" data-cms-export class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'ব্যাকআপ ডাউনলোড (.json)', 'Download Backup')}</button>
        </div>
      </div>

      <div class="np-surface rounded-2xl p-6 space-y-3">
        <h2 class="text-base font-bold">${t(lang, 'সাম্প্রতিক কার্যক্রম (Activity Log)', 'Recent Activity')}</h2>
        <ul class="divide-y divide-[var(--np-border)] text-sm">
          ${cms.activityLog
            .slice(0, 10)
            .map(
              (a) => `<li class="py-2.5 flex items-center justify-between gap-4">
                <span class="text-[var(--np-text)]">${escapeHtml(a.text)}</span>
                <span class="text-xs text-[var(--np-text-muted)] shrink-0 tabular-nums">${escapeHtml(a.at)}</span>
              </li>`
            )
            .join('')}
        </ul>
      </div>
    </div>
  `;

  // 2. Posts CRUD + Rich Text Modal
  const renderPosts = () => {
    const filtered = cms.posts.filter((p) => {
      const matchCat = postFilterCat === 'all' || p.category === postFilterCat;
      const matchSt = postFilterStatus === 'all' || p.status === postFilterStatus;
      const q = postSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchSt && matchQ;
    });

    return `
      <div class="space-y-5">
        <div class="np-surface rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5 flex-1">
            <input id="cms-post-search" type="text" placeholder="${t(lang, 'প্রবন্ধ খুঁজুন...', 'Search articles...')}" value="${escapeHtml(postSearch)}" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm flex-1 min-w-[180px]" />
            <select id="cms-post-cat-filter" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
              <option value="all">${t(lang, 'সব ক্যাটাগরি', 'All Categories')}</option>
              ${CMS_POST_CATEGORIES.map((c) => `<option value="${c}" ${postFilterCat === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
            <select id="cms-post-status-filter" class="h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
              <option value="all">${t(lang, 'সব অবস্থা', 'All Status')}</option>
              ${(Object.keys(CMS_STATUS_LABELS) as CmsPostStatus[])
                .map((st) => `<option value="${st}" ${postFilterStatus === st ? 'selected' : ''}>${CMS_STATUS_LABELS[st]}</option>`)
                .join('')}
            </select>
          </div>
          <button type="button" data-quick-new-post class="np-btn-primary px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap">+ ${t(lang, 'নতুন প্রবন্ধ', 'New Article')}</button>
        </div>

        <details class="np-surface rounded-2xl p-4 space-y-2">
          <summary class="text-sm font-semibold cursor-pointer text-[var(--np-text)]">${t(lang, 'বাল্ক ইমপোর্ট (JSON) — কুরআন আয়াত / হাদিস / প্রবন্ধ', 'Bulk import (JSON) — Quran ayah / Hadith / article')}</summary>
          <p class="text-xs text-[var(--np-text-secondary)] mt-2">${t(lang, 'অ্যারে অথবা { "posts": [...] } আকারে JSON দিন। প্রতিটি আইটেমে title বাধ্যতামূলক; status, contentType, quran ও hadith ফিল্ড ঐচ্ছিক।', 'Paste an array or { "posts": [...] } JSON. Each item requires a title; status, contentType, quran and hadith are optional.')}</p>
          <textarea id="cms-bulk-json" rows="6" placeholder='[{"title":"সূরা ফাতিহার তাফসির","contentType":"quran","status":"published","quran":{"surahNumber":1,"ayahNumber":1,"arabic":"بِسْمِ اللَّهِ","translationBn":"আল্লাহর নামে"}}]' class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs font-mono"></textarea>
          <div class="flex items-center gap-2">
            <button type="button" data-bulk-import class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold">${t(lang, 'ইমপোর্ট করুন', 'Import')}</button>
            <p id="cms-bulk-status" role="status" class="text-xs text-[var(--np-text-secondary)]"></p>
          </div>
        </details>

        <div class="np-surface rounded-2xl overflow-x-auto">
          <table class="w-full text-sm min-w-[700px]">
            <thead>
              <tr class="text-left text-xs text-[var(--np-text-muted)] border-b border-[var(--np-border)] bg-[var(--np-surface-soft)]/50">
                <th class="py-3 px-4">${t(lang, 'শিরোনাম ও স্লাগ', 'Title & Slug')}</th>
                <th class="py-3 px-3">${t(lang, 'ক্যাটাগরি', 'Category')}</th>
                <th class="py-3 px-3">${t(lang, 'লেখক', 'Author')}</th>
                <th class="py-3 px-3">${t(lang, 'অবস্থা', 'Status')}</th>
                <th class="py-3 px-4 text-right">${t(lang, 'পদক্ষেপ', 'Actions')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--np-border)]">
              ${filtered
                .map(
                  (p) => `<tr>
                    <td class="py-3 px-4">
                      <div class="font-semibold text-[var(--np-text)]">${escapeHtml(p.title)}</div>
                      <div class="text-xs text-[var(--np-text-muted)]">${escapeHtml(p.slug)} · ${escapeHtml(p.updatedAt)}</div>
                    </td>
                    <td class="py-3 px-3 text-xs">${escapeHtml(p.category)}</td>
                    <td class="py-3 px-3 text-xs text-[var(--np-text-secondary)]">${escapeHtml(p.author)}</td>
                    <td class="py-3 px-3 text-xs font-semibold ${p.status === 'published' ? 'text-[var(--np-success)]' : p.status === 'trash' ? 'text-[var(--np-danger)]' : 'text-[var(--np-gold)]'}">
                      ${CMS_STATUS_LABELS[p.status] ?? p.status}
                    </td>
                    <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button type="button" data-edit-post="${escapeHtml(p.id)}" class="px-2.5 py-1 rounded border border-[var(--np-border-strong)] text-xs font-medium hover:bg-[var(--np-surface-soft)]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                      ${
                        p.status === 'published'
                          ? `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="draft" class="px-2.5 py-1 rounded border border-[var(--np-border-strong)] text-xs font-medium hover:bg-[var(--np-surface-soft)]">${t(lang, 'খসড়া করুন', 'Unpublish')}</button>`
                          : `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="published" class="px-2.5 py-1 rounded border border-[var(--np-primary)]/40 text-xs font-medium text-[var(--np-primary)] hover:bg-[var(--np-primary-soft)]">${t(lang, 'প্রকাশ', 'Publish')}</button>`
                      }
                      ${
                        p.status === 'trash'
                          ? `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="draft" class="px-2.5 py-1 rounded border border-[var(--np-border-strong)] text-xs font-medium">${t(lang, 'পুনরুদ্ধার', 'Restore')}</button>`
                          : `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="trash" class="px-2.5 py-1 rounded border border-[var(--np-danger)]/40 text-xs font-medium text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)]">${t(lang, 'ট্র্যাশ', 'Trash')}</button>`
                      }
                      <button type="button" data-del-post="${escapeHtml(p.id)}" class="px-2.5 py-1 rounded border border-[var(--np-danger)]/40 text-xs font-medium text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)]">${t(lang, 'মুছুন', 'Delete')}</button>
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      ${
        showPostModal
          ? `
        <div id="cms-post-modal" class="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div class="w-full max-w-3xl max-h-[92vh] rounded-2xl bg-[var(--np-surface)] border border-[var(--np-border)] shadow-2xl flex flex-col overflow-hidden">
            <div class="px-5 py-4 border-b border-[var(--np-border)] flex items-center justify-between">
              <h3 class="text-base font-bold">${editingPost ? t(lang, 'প্রবন্ধ সম্পাদনা করুন', 'Edit Article') : t(lang, 'নতুন প্রবন্ধ লিখুন', 'Create New Article')}</h3>
              <button type="button" data-close-post-modal class="h-8 w-8 rounded-lg inline-flex items-center justify-center hover:bg-[var(--np-surface-soft)]">${icons.close}</button>
            </div>
            <form id="cms-post-modal-form" class="overflow-y-auto p-5 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold mb-1" for="pf-title">${t(lang, 'শিরোনাম *', 'Title *')}</label>
                  <input id="pf-title" required value="${escapeHtml(editingPost?.title ?? '')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1" for="pf-slug">${t(lang, 'স্লাগ (Slug)', 'Slug')}</label>
                  <input id="pf-slug" value="${escapeHtml(editingPost?.slug ?? '')}" placeholder="auto-generated" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1" for="pf-cat">${t(lang, 'ক্যাটাগরি', 'Category')}</label>
                  <select id="pf-cat" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
                    ${CMS_POST_CATEGORIES.map((c) => `<option value="${c}" ${editingPost?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1" for="pf-author">${t(lang, 'লেখকের নাম', 'Author Name')}</label>
                  <input id="pf-author" value="${escapeHtml(editingPost?.author ?? 'নূরপথ সম্পাদনা পর্ষদ')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div class="sm:col-span-8">
                  <label class="block text-xs font-semibold mb-1" for="pf-cover">${t(lang, 'কভার ছবির URL', 'Featured Cover Image URL')}</label>
                  <input id="pf-cover" value="${escapeHtml(editingPost?.coverUrl ?? '/images/namaz-arch.jpg')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
                <div class="sm:col-span-4">
                  <img id="pf-cover-preview" src="${escapeHtml(isSafeUrl(editingPost?.coverUrl ?? '/images/namaz-arch.jpg') ? editingPost?.coverUrl ?? '/images/namaz-arch.jpg' : '')}" alt="" class="h-16 w-full object-cover rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-soft)]" />
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold mb-1" for="pf-summary">${t(lang, 'সংক্ষিপ্ত সারাংশ *', 'Summary *')}</label>
                <textarea id="pf-summary" rows="2" required class="w-full p-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(editingPost?.summary ?? '')}</textarea>
              </div>

              <div class="space-y-1.5">
                <label class="block text-xs font-semibold">${t(lang, 'মূল প্রবন্ধ (Rich Text Toolbar)', 'Article Body (Rich Text Toolbar)')}</label>
                <div class="flex flex-wrap gap-1.5 p-2 rounded-t-lg border border-b-0 border-[var(--np-border-strong)] bg-[var(--np-surface-soft)]">
                  <button type="button" data-rt-cmd="bold" class="px-2.5 py-1 rounded text-xs font-bold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">B</button>
                  <button type="button" data-rt-cmd="italic" class="px-2.5 py-1 rounded text-xs italic font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">I</button>
                  <button type="button" data-rt-cmd="h2" class="px-2.5 py-1 rounded text-xs font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">Heading</button>
                  <button type="button" data-rt-cmd="quote" class="px-2.5 py-1 rounded text-xs font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">${t(lang, 'উদ্ধৃতি / হাদিস বক্স', 'Quote / Hadith Box')}</button>
                  <button type="button" data-rt-cmd="list" class="px-2.5 py-1 rounded text-xs font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">${t(lang, 'বুলেট লিস্ট', 'Bullet List')}</button>
                </div>
                <textarea id="pf-content" rows="7" required class="w-full p-3 rounded-b-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm font-mono">${escapeHtml(editingPost?.contentHtml ?? '<p>এখানে মূল লেখা লিখুন...</p>')}</textarea>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[var(--np-border)]">
                <div>
                  <label class="block text-xs font-semibold mb-1" for="pf-status">${t(lang, 'প্রকাশনার অবস্থা', 'Status')}</label>
                  <select id="pf-status" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
                    ${(Object.keys(CMS_STATUS_LABELS) as CmsPostStatus[])
                      .map((st) => `<option value="${st}" ${((editingPost?.status ?? 'draft') === st ? 'selected' : '')}>${CMS_STATUS_LABELS[st]}</option>`)
                      .join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1" for="pf-ctype">${t(lang, 'কনটেন্টের ধরন', 'Content type')}</label>
                  <select id="pf-ctype" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
                    <option value="">${t(lang, 'সাধারণ প্রবন্ধ', 'General article')}</option>
                    <option value="quran" ${editingPost?.contentType === 'quran' ? 'selected' : ''}>${t(lang, 'কুরআন / সূরা ও আয়াত', 'Quran — Surah & Ayah')}</option>
                    <option value="hadith" ${editingPost?.contentType === 'hadith' ? 'selected' : ''}>${t(lang, 'হাদিস', 'Hadith')}</option>
                    <option value="biography" ${editingPost?.contentType === 'biography' ? 'selected' : ''}>${t(lang, 'জীবনী', 'Biography')}</option>
                    <option value="history" ${editingPost?.contentType === 'history' ? 'selected' : ''}>${t(lang, 'ইতিহাস', 'History')}</option>
                    <option value="library" ${editingPost?.contentType === 'library' ? 'selected' : ''}>${t(lang, 'লাইব্রেরি / বই', 'Library')}</option>
                    <option value="dua" ${editingPost?.contentType === 'dua' ? 'selected' : ''}>${t(lang, 'দোয়া', 'Dua')}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1" for="pf-publish-at">${t(lang, 'শিডিউল সময় (ঐচ্ছিক)', 'Schedule (optional)')}</label>
                  <input id="pf-publish-at" type="datetime-local" value="${escapeHtml(editingPost?.publishAt ?? '')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
              </div>

              <div data-ctype-group="quran" class="${editingPost?.contentType === 'quran' ? '' : 'hidden'} rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-3">
                <p class="text-xs font-bold text-[var(--np-gold)]">${t(lang, 'কুরআন বিশেষ ফিল্ড', 'Quran-specific fields')}</p>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input id="q-surah" type="number" min="1" max="114" placeholder="${t(lang, 'সূরা নং', 'Surah no')}" value="${editingPost?.quran?.surahNumber ?? ''}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <input id="q-ayah" type="number" min="1" placeholder="${t(lang, 'আয়াত নং', 'Ayah no')}" value="${editingPost?.quran?.ayahNumber ?? ''}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <input id="q-juz" type="number" min="1" max="30" placeholder="${t(lang, 'পারা', 'Juz')}" value="${editingPost?.quran?.juz ?? ''}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <select id="q-rev" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">
                    <option value="">${t(lang, 'নাজিলের ধরন', 'Revelation')}</option>
                    <option value="মাক্কী" ${editingPost?.quran?.revelationType === 'মাক্কী' ? 'selected' : ''}>${t(lang, 'মাক্কী', 'Makki')}</option>
                    <option value="মাদানী" ${editingPost?.quran?.revelationType === 'মাদানী' ? 'selected' : ''}>${t(lang, 'মাদানী', 'Madani')}</option>
                  </select>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input id="q-name-bn" placeholder="${t(lang, 'সূরার বাংলা নাম', 'Surah name (Bangla)')}" value="${escapeHtml(editingPost?.quran?.surahNameBn ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <input id="q-name-ar" dir="rtl" lang="ar" placeholder="${t(lang, 'সূরার আরবি নাম', 'Surah name (Arabic)')}" value="${escapeHtml(editingPost?.quran?.surahNameAr ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm font-arabic" />
                </div>
                <textarea id="q-arabic" rows="2" dir="rtl" lang="ar" placeholder="${t(lang, 'আরবি আয়াত', 'Arabic ayah')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-lg font-arabic">${escapeHtml(editingPost?.quran?.arabic ?? '')}</textarea>
                <input id="q-translit" placeholder="${t(lang, 'বাংলা উচ্চারণ', 'Transliteration')}" value="${escapeHtml(editingPost?.quran?.transliterationBn ?? '')}" class="w-full h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                <textarea id="q-translation" rows="2" placeholder="${t(lang, 'বাংলা অনুবাদ', 'Bengali translation')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(editingPost?.quran?.translationBn ?? '')}</textarea>
                <textarea id="q-words" rows="3" placeholder="${t(lang, 'শব্দে শব্দে অর্থ — প্রতি লাইনে: আরবি = বাংলা', 'Word-by-word — one per line: arabic = bangla')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml((editingPost?.quran?.words ?? []).map((w) => `${w.arabic} = ${w.bn}`).join('\n'))}</textarea>
                <textarea id="q-tafsir" rows="3" placeholder="${t(lang, 'তাফসির', 'Tafsir')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(editingPost?.quran?.tafsirBn ?? '')}</textarea>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input id="q-tafsir-source" placeholder="${t(lang, 'তাফসিরের সূত্র / গ্রন্থ', 'Tafsir source')}" value="${escapeHtml(editingPost?.quran?.tafsirSource ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <input id="q-audio" placeholder="${t(lang, 'তিলাওয়াত অডিও URL', 'Recitation audio URL')}" value="${escapeHtml(editingPost?.quran?.audioUrl ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
              </div>

              <div data-ctype-group="hadith" class="${editingPost?.contentType === 'hadith' ? '' : 'hidden'} rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-3">
                <p class="text-xs font-bold text-[var(--np-gold)]">${t(lang, 'হাদিস বিশেষ ফিল্ড', 'Hadith-specific fields')}</p>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input id="h-book" placeholder="${t(lang, 'গ্রন্থের নাম', 'Collection')}" value="${escapeHtml(editingPost?.hadith?.book ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <input id="h-chapter" placeholder="${t(lang, 'অধ্যায়', 'Chapter')}" value="${escapeHtml(editingPost?.hadith?.chapter ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <input id="h-number" placeholder="${t(lang, 'হাদিস নং', 'Hadith no')}" value="${escapeHtml(editingPost?.hadith?.hadithNumber ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                  <input id="h-grade" placeholder="${t(lang, 'মান (সহিহ/হাসান)', 'Grade')}" value="${escapeHtml(editingPost?.hadith?.grade ?? '')}" class="h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                </div>
                <textarea id="h-arabic" rows="2" dir="rtl" lang="ar" placeholder="${t(lang, 'মূল আরবি হাদিস', 'Arabic matn')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-lg font-arabic">${escapeHtml(editingPost?.hadith?.arabic ?? '')}</textarea>
                <input id="h-sanad" placeholder="${t(lang, 'রাবী / সনদ', 'Narrator / sanad')}" value="${escapeHtml(editingPost?.hadith?.sanad ?? '')}" class="w-full h-9 px-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm" />
                <textarea id="h-translation" rows="2" placeholder="${t(lang, 'বাংলা অনুবাদ', 'Bengali translation')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(editingPost?.hadith?.translationBn ?? '')}</textarea>
                <textarea id="h-explanation" rows="2" placeholder="${t(lang, 'ব্যাখ্যা ও শিক্ষা', 'Explanation & lessons')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm">${escapeHtml(editingPost?.hadith?.explanationBn ?? '')}</textarea>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--np-border)]">
                <div class="flex items-center gap-2">
                  <button type="button" data-close-post-modal class="np-btn-secondary px-4 py-2 rounded-lg text-sm font-medium">${t(lang, 'বাতিল', 'Cancel')}</button>
                  <button type="submit" class="np-btn-primary px-5 py-2 rounded-lg text-sm font-semibold">${t(lang, 'সংরক্ষণ করুন', 'Save Article')}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      `
          : ''
      }
    `;
  };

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
                ['names', 'আল্লাহর ৯৯টি নাম'],
                ['plan30', '৩০ দিনের প্ল্যান'],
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

  const body =
    activeSection === 'posts'
      ? renderPosts()
      : activeSection === 'daily'
        ? renderDaily()
        : activeSection === 'layout'
          ? renderLayout()
          : activeSection === 'media'
            ? renderMedia()
            : activeSection === 'tafsir'
              ? renderTafsirOverrides()
              : activeSection === 'users'
                ? renderUsers()
                : activeSection === 'settings'
                  ? renderSettings()
                  : renderOverview();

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
          <a href="/" class="np-btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap">${t(lang, 'মূল ওয়েবসাইট দেখুন', 'View Live Site')}</a>
          <button type="button" id="admin-logout-btn" class="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--np-danger-soft)] text-[var(--np-danger)] hover:opacity-90 whitespace-nowrap">${t(lang, 'লগআউট', 'Logout')}</button>
        </div>
      </header>

      <div class="flex-1 flex flex-col lg:flex-row min-h-0">
        <!-- Left CMS Sidebar (8 Modules) -->
        <aside class="lg:w-64 shrink-0 bg-[var(--np-surface)] border-b lg:border-b-0 lg:border-r border-[var(--np-border)] p-3 lg:p-4">
          <nav class="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar" aria-label="CMS Navigation">
            ${sidebarMenu
              .map(
                (item) => `<button
                  type="button"
                  data-cms-nav="${item.id}"
                  class="px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-left whitespace-nowrap transition-colors ${
                    activeSection === item.id
                      ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] font-semibold'
                      : 'text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)]'
                  }"
                >${item.label}</button>`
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

      // A live admin session is required for the whole lifetime of the dashboard.
      const sessionGuard = window.setInterval(() => {
        if (!isAdminSessionActive()) {
          window.clearInterval(sessionGuard);
          showToast(t(lang, 'সেশনের মেয়াদ শেষ। আবার প্রবেশ করুন।', 'Session expired. Please sign in again.'));
          navigate('/');
        }
      }, 30000);

      const searchInput = el.querySelector('#cms-post-search') as HTMLInputElement | null;
      searchInput?.addEventListener('input', () => {
        postSearch = searchInput.value;
        const tbody = el.querySelector('table tbody');
        if (!tbody) return;
        const q = postSearch.trim().toLowerCase();
        const filtered = cms.posts.filter((p) => {
          const matchCat = postFilterCat === 'all' || p.category === postFilterCat;
          const matchSt = postFilterStatus === 'all' || p.status === postFilterStatus;
          const matchQ =
            !q ||
            p.title.toLowerCase().includes(q) ||
            p.summary.toLowerCase().includes(q) ||
            p.author.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q);
          return matchCat && matchSt && matchQ;
        });
        tbody.innerHTML = filtered
          .map(
            (p) => `<tr>
              <td class="py-3 px-4">
                <div class="font-semibold text-[var(--np-text)]">${escapeHtml(p.title)}</div>
                <div class="text-xs text-[var(--np-text-muted)]">${escapeHtml(p.slug)} · ${escapeHtml(p.updatedAt)}</div>
              </td>
              <td class="py-3 px-3 text-xs">${escapeHtml(p.category)}</td>
              <td class="py-3 px-3 text-xs text-[var(--np-text-secondary)]">${escapeHtml(p.author)}</td>
              <td class="py-3 px-3 text-xs font-semibold ${p.status === 'published' ? 'text-[var(--np-success)]' : 'text-[var(--np-gold)]'}">
                ${p.status === 'published' ? 'Published' : 'Draft'}
              </td>
              <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                <button type="button" data-edit-post="${escapeHtml(p.id)}" class="px-2.5 py-1 rounded border border-[var(--np-border-strong)] text-xs font-medium hover:bg-[var(--np-surface-soft)]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                <button type="button" data-del-post="${escapeHtml(p.id)}" class="px-2.5 py-1 rounded border border-[var(--np-danger)]/40 text-xs font-medium text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)]">${t(lang, 'মুছুন', 'Delete')}</button>
              </td>
            </tr>`
          )
          .join('');
      });
      el.querySelector('#cms-post-cat-filter')?.addEventListener('change', (e) => {
        postFilterCat = (e.target as HTMLSelectElement).value as 'all' | CmsPostCategory;
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
      el.querySelector('#cms-post-status-filter')?.addEventListener('change', (e) => {
        postFilterStatus = (e.target as HTMLSelectElement).value as 'all' | CmsPostStatus;
        window.dispatchEvent(new PopStateEvent('popstate'));
      });

      const coverInput = el.querySelector('#pf-cover') as HTMLInputElement | null;
      const coverPreview = el.querySelector('#pf-cover-preview') as HTMLImageElement | null;
      coverInput?.addEventListener('input', () => {
        if (coverPreview && isSafeUrl(coverInput.value)) coverPreview.src = coverInput.value;
      });

      const bulkBtn = el.querySelector('[data-bulk-import]');
      bulkBtn?.addEventListener('click', () => {
        const raw = (el.querySelector('#cms-bulk-json') as HTMLTextAreaElement | null)?.value ?? '';
        const statusEl = el.querySelector('#cms-bulk-status');
        if (!raw.trim()) {
          if (statusEl) statusEl.textContent = t(lang, 'JSON খালি।', 'JSON is empty.');
          return;
        }
        const result = importCmsPostsJson(raw);
        if (!result.ok) {
          if (statusEl) statusEl.textContent = t(lang, `ইমপোর্ট ব্যর্থ: ${result.error}`, `Import failed: ${result.error}`);
          return;
        }
        if (statusEl) {
          statusEl.textContent = t(lang, `${result.imported}টি যুক্ত/হালনাগাদ, ${result.skipped}টি বাদ`, `${result.imported} imported/updated, ${result.skipped} skipped`);
        }
        showToast(t(lang, 'বাল্ক ইমপোর্ট সম্পন্ন।', 'Bulk import complete.'));
      });

      const ctypeSelect = el.querySelector('#pf-ctype') as HTMLSelectElement | null;
      ctypeSelect?.addEventListener('change', () => {
        el.querySelectorAll<HTMLElement>('[data-ctype-group]').forEach((group) => {
          group.classList.toggle('hidden', group.dataset.ctypeGroup !== ctypeSelect.value);
        });
      });

      // Rich Text Modal Submit
      const postForm = el.querySelector('#cms-post-modal-form') as HTMLFormElement | null;
      postForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = (el.querySelector('#pf-title') as HTMLInputElement).value.trim();
        if (!title) return;
        const rawSlug = (el.querySelector('#pf-slug') as HTMLInputElement).value.trim();
        const category = (el.querySelector('#pf-cat') as HTMLSelectElement).value as CmsPostCategory;
        const author = (el.querySelector('#pf-author') as HTMLInputElement).value.trim() || 'নূরপথ সম্পাদনা পর্ষদ';
        const coverUrl = (el.querySelector('#pf-cover') as HTMLInputElement).value.trim();
        const summary = (el.querySelector('#pf-summary') as HTMLTextAreaElement).value.trim();
        const contentHtml = sanitizeRichHtml((el.querySelector('#pf-content') as HTMLTextAreaElement).value);
        const status = (el.querySelector('#pf-status') as HTMLSelectElement).value as CmsPostStatus;
        const contentTypeRaw = (el.querySelector('#pf-ctype') as HTMLSelectElement).value;
        const contentType = (contentTypeRaw || undefined) as CmsContentType | undefined;
        const publishAt = (el.querySelector('#pf-publish-at') as HTMLInputElement).value || undefined;
        const readValue = (id: string) => (el.querySelector(id) as HTMLInputElement | HTMLTextAreaElement | null)?.value.trim() ?? '';
        const toNum = (id: string) => {
          const raw = readValue(id);
          const n = Number(raw);
          return raw && Number.isFinite(n) ? n : undefined;
        };

        const quran =
          contentType === 'quran'
            ? {
                surahNumber: toNum('#q-surah'),
                ayahNumber: toNum('#q-ayah'),
                juz: toNum('#q-juz'),
                revelationType: (readValue('#q-rev') || undefined) as 'মাক্কী' | 'মাদানী' | undefined,
                surahNameBn: readValue('#q-name-bn') || undefined,
                surahNameAr: readValue('#q-name-ar') || undefined,
                arabic: readValue('#q-arabic') || undefined,
                transliterationBn: readValue('#q-translit') || undefined,
                translationBn: readValue('#q-translation') || undefined,
                words: readValue('#q-words')
                  .split('\n')
                  .map((line) => line.split('='))
                  .filter((pair) => pair.length === 2 && pair[0].trim())
                  .map((pair) => ({ arabic: pair[0].trim(), bn: pair[1].trim() })),
                tafsirBn: readValue('#q-tafsir') || undefined,
                tafsirSource: readValue('#q-tafsir-source') || undefined,
                audioUrl: readValue('#q-audio') || undefined,
              }
            : undefined;

        const hadith =
          contentType === 'hadith'
            ? {
                book: readValue('#h-book') || undefined,
                chapter: readValue('#h-chapter') || undefined,
                hadithNumber: readValue('#h-number') || undefined,
                grade: readValue('#h-grade') || undefined,
                arabic: readValue('#h-arabic') || undefined,
                sanad: readValue('#h-sanad') || undefined,
                translationBn: readValue('#h-translation') || undefined,
                explanationBn: readValue('#h-explanation') || undefined,
              }
            : undefined;

        const id = editingPost?.id || `post-${Date.now()}`;
        showPostModal = false;
        editingPost = null;
        saveCmsPost({
          id,
          title,
          slug: slugify(rawSlug || title),
          category,
          author,
          coverUrl: isSafeUrl(coverUrl) ? coverUrl : '',
          summary,
          contentHtml,
          status,
          publishAt: status === 'scheduled' ? publishAt : undefined,
          contentType,
          quran,
          hadith,
          updatedAt: todayISO(),
        });
        showToast(
          status === 'scheduled'
            ? t(lang, 'শিডিউল করা হয়েছে — নির্ধারিত সময়ে স্বয়ংক্রিয়ভাবে প্রকাশ পাবে।', 'Scheduled — it will go live automatically.')
            : t(lang, 'প্রবন্ধ সংরক্ষিত হয়েছে', 'Article saved')
        );
      });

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
            names: (el.querySelector('#ly-vis-names') as HTMLInputElement).checked,
            plan30: (el.querySelector('#ly-vis-plan30') as HTMLInputElement).checked,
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
          activeSection = navBtn.dataset.cmsNav as CmsSection;
          showPostModal = false;
          editingPost = null;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        if (target.closest('[data-quick-new-post]')) {
          activeSection = 'posts';
          editingPost = null;
          showPostModal = true;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        if (target.closest('[data-close-post-modal]')) {
          showPostModal = false;
          editingPost = null;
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
          editingPost = cms.posts.find((p) => p.id === editBtn.dataset.editPost) ?? null;
          showPostModal = Boolean(editingPost);
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        const delPost = target.closest('[data-del-post]') as HTMLElement | null;
        if (delPost?.dataset.delPost) {
          deleteCmsPost(delPost.dataset.delPost);
          showToast(t(lang, 'প্রবন্ধ মুছে ফেলা হয়েছে', 'Article deleted'));
          return;
        }

        const rtBtn = target.closest('[data-rt-cmd]') as HTMLElement | null;
        if (rtBtn?.dataset.rtCmd) {
          const ta = el.querySelector('#pf-content') as HTMLTextAreaElement | null;
          if (!ta) return;
          const start = ta.selectionStart;
          const end = ta.selectionEnd;
          const sel = ta.value.slice(start, end) || 'টেক্সট';
          const cmd = rtBtn.dataset.rtCmd;
          const wrapped =
            cmd === 'bold'
              ? `<strong>${sel}</strong>`
              : cmd === 'italic'
                ? `<em>${sel}</em>`
                : cmd === 'h2'
                  ? `\n<h2>${sel}</h2>\n`
                  : cmd === 'quote'
                    ? `\n<blockquote>${sel}</blockquote>\n`
                    : `\n<ul>\n  <li>${sel}</li>\n</ul>\n`;
          ta.setRangeText(wrapped, start, end, 'end');
          ta.focus();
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
      };
    },
  };
}
