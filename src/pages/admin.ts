import { localizeNumber, todayISO } from '../core/calculations';
import { getAllArticles, getAllCategories, getArticleBySlug } from '../core/encyclopediaService';
import { escapeHtml, t, WORKFLOW_LABELS } from '../core/i18n';
import {
  addAdminDraft,
  addCustomCategory,
  deleteCustomArticle,
  exportUserDataJSON,
  getNextWorkflowStatus,
  getPrevWorkflowStatus,
  getState,
  saveArticleOverride,
  saveCustomArticle,
  updateAdminRecordStatus,
  updateCorrectionReportStatus,
  WORKFLOW_ORDER,
} from '../core/store';
import type { AdminContentRecord, ContentWorkflowStatus, EncyclopediaArticle, HadithGrade, Language } from '../types';

type AdminTab = 'articles' | 'categories' | 'queue' | 'reports' | 'backup';
let adminTab: AdminTab = 'articles';
let editingSlug: string | null = null;

function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || `topic-${Date.now()}`;
}

export function renderAdminPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const { adminQueue, correctionReports } = getState();
  const categories = getAllCategories();
  const articles = getAllArticles();
  const editingArt = editingSlug ? getArticleBySlug(editingSlug) : null;
  const openReportsCount = correctionReports.filter((r) => r.status === 'open' || r.status === 'reviewing').length;

  const tabs: Array<{ id: AdminTab; bn: string; en: string; badge?: number }> = [
    { id: 'articles', bn: 'বিষয় ও মনোগ্রাফ (CMS)', en: 'Articles CMS', badge: articles.length },
    { id: 'categories', bn: 'ক্যাটাগরি', en: 'Categories', badge: categories.length },
    { id: 'queue', bn: 'অনুমোদন কিউ', en: 'Review Queue', badge: adminQueue.length },
    { id: 'reports', bn: 'সংশোধন রিপোর্ট', en: 'Reports', badge: openReportsCount },
    { id: 'backup', bn: 'এক্সপোর্ট / ব্যাকআপ', en: 'Export' },
  ];

  const renderArticlesPanel = () => `
    <div class="space-y-6">
      <form id="cms-article-form" class="np-surface rounded-2xl p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--np-border)] pb-3">
          <h2 class="text-base font-bold text-[var(--np-text)]">
            ${editingArt ? t(lang, `সম্পাদনা করছেন: ${editingArt.titleBn}`, `Editing: ${editingArt.titleEn}`) : t(lang, 'নতুন ইসলামিক বিষয় যুক্ত করুন', 'Add New Islamic Research Topic')}
          </h2>
          ${editingArt ? `<button type="button" id="cms-cancel-edit" class="text-xs font-medium text-[var(--np-text-muted)] hover:text-[var(--np-text)]">${t(lang, 'নতুন ফর্মে ফিরুন', 'New Entry')}</button>` : ''}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold mb-1" for="cms-title-bn">${t(lang, 'শিরোনাম (বাংলা) *', 'Title (Bengali) *')}</label>
            <input id="cms-title-bn" required value="${escapeHtml(editingArt?.titleBn ?? '')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1" for="cms-title-en">${t(lang, 'শিরোনাম (ইংরেজি) *', 'Title (English) *')}</label>
            <input id="cms-title-en" required value="${escapeHtml(editingArt?.titleEn ?? '')}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1" for="cms-cat">${t(lang, 'বিভাগ (ক্যাটাগরি)', 'Category')}</label>
            <select id="cms-cat" class="w-full h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm">
              ${categories
                .map((c) => `<option value="${escapeHtml(c.id)}" ${editingArt?.categoryId === c.id ? 'selected' : ''}>${escapeHtml(lang === 'bn' ? c.titleBn : c.titleEn)}</option>`)
                .join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1" for="cms-status">${t(lang, 'যাচাই ও প্রকাশনার ধাপ', 'Verification Status')}</label>
            <select id="cms-status" class="w-full h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm">
              ${WORKFLOW_ORDER.map((st) => `<option value="${st}" ${(editingArt?.reviewStatus ?? 'draft') === st ? 'selected' : ''}>${lang === 'bn' ? WORKFLOW_LABELS[st].bn : WORKFLOW_LABELS[st].en}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold mb-1" for="cms-def-bn">${t(lang, 'পরিচয় ও সংজ্ঞা (বাংলা) *', 'Definition (Bengali) *')}</label>
            <textarea id="cms-def-bn" rows="3" required class="w-full p-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm">${escapeHtml(editingArt?.definitionBn ?? '')}</textarea>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1" for="cms-imp-bn">${t(lang, 'ইসলামী গুরুত্ব ও প্রয়োজনীয়তা (বাংলা)', 'Significance (Bengali)')}</label>
            <textarea id="cms-imp-bn" rows="3" class="w-full p-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm">${escapeHtml(editingArt?.importanceBn ?? '')}</textarea>
          </div>
        </div>

        <!-- Evidence Inputs (Quran, Hadith, Tafsir) -->
        <div class="border-t border-[var(--np-border)] pt-4 space-y-4">
          <h3 class="text-xs font-bold text-[var(--np-primary)] uppercase tracking-wide">${t(lang, 'কুরআন, হাদিস ও তাফসির সংযুক্তি', 'Quran, Hadith & Tafsir Attachments')}</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input id="cms-q-ref" placeholder="${t(lang, 'সূরা ও আয়াত নং (যেমন 2:183)', 'Verse ref (e.g. 2:183)')}" value="${escapeHtml(editingArt?.quranEvidences[0]?.ref ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
            <input id="cms-q-ar" dir="rtl" lang="ar" placeholder="الآية الكريمة (আরবি)" value="${escapeHtml(editingArt?.quranEvidences[0]?.arabic ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm font-arabic" />
            <input id="cms-q-bn" placeholder="${t(lang, 'বাংলা অনুবাদ', 'Bengali translation')}" value="${escapeHtml(editingArt?.quranEvidences[0]?.translationBn ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          </div>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input id="cms-h-book" placeholder="${t(lang, 'হাদিস গ্রন্থ (যেমন সহিহ বুখারি)', 'Hadith Book')}" value="${escapeHtml(editingArt?.hadithEvidences[0]?.bookBn ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
            <input id="cms-h-ref" placeholder="${t(lang, 'হাদিস নম্বর', 'Hadith #')}" value="${escapeHtml(editingArt?.hadithEvidences[0]?.reference ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
            <select id="cms-h-grade" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm">
              <option value="sahih" ${(editingArt?.hadithEvidences[0]?.grade ?? 'sahih') === 'sahih' ? 'selected' : ''}>${t(lang, 'সহিহ', 'Sahih')}</option>
              <option value="muttafaqun" ${editingArt?.hadithEvidences[0]?.grade === 'muttafaqun' ? 'selected' : ''}>${t(lang, 'মুত্তাফাকুন আলাইহি', 'Agreed Upon')}</option>
              <option value="hasan" ${editingArt?.hadithEvidences[0]?.grade === 'hasan' ? 'selected' : ''}>${t(lang, 'হাসান', 'Hasan')}</option>
              <option value="daif" ${editingArt?.hadithEvidences[0]?.grade === 'daif' ? 'selected' : ''}>${t(lang, 'জয়িফ (দুর্বল)', 'Da’if (Weak)')}</option>
              <option value="unverified" ${editingArt?.hadithEvidences[0]?.grade === 'unverified' ? 'selected' : ''}>${t(lang, 'অযাচাইকৃত', 'Unverified')}</option>
            </select>
            <input id="cms-h-bn" placeholder="${t(lang, 'হাদিসের বাংলা অনুবাদ', 'Hadith Bengali meaning')}" value="${escapeHtml(editingArt?.hadithEvidences[0]?.translationBn ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input id="cms-t-work" placeholder="${t(lang, 'তাফসির গ্রন্থ (যেমন তাফসির ইবনে কাসির)', 'Tafsir work')}" value="${escapeHtml(editingArt?.tafsirViews[0]?.workBn ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
            <input id="cms-t-sum" placeholder="${t(lang, 'তাফসির সারাংশ ও রেফারেন্স', 'Tafsir summary & ref')}" value="${escapeHtml(editingArt?.tafsirViews[0]?.summaryBn ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          </div>
        </div>

        <!-- Media URLs & References -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-[var(--np-border)] pt-4">
          <input id="cms-media-audio" type="url" placeholder="${t(lang, 'অনুমোদিত অডিও URL (ঐচ্ছিক)', 'Licensed audio URL (optional)')}" value="${escapeHtml(editingArt?.mediaAudioUrl ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          <input id="cms-media-image" type="url" placeholder="${t(lang, 'অনুমোদিত ছবির URL (ঐচ্ছিক)', 'Licensed image URL (optional)')}" value="${escapeHtml(editingArt?.mediaImageUrl ?? '')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          <input id="cms-refs" placeholder="${t(lang, 'রেফারেন্স (কমা দিয়ে আলাদা করুন)', 'References (comma separated)')}" value="${escapeHtml((editingArt?.references ?? []).join(', '))}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button type="submit" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">
            ${editingArt ? t(lang, 'পরিবর্তন সংরক্ষণ করুন', 'Save Changes') : t(lang, 'নতুন বিষয় সংরক্ষণ করুন', 'Save New Topic')}
          </button>
          <span id="cms-save-msg" class="text-xs text-[var(--np-primary)]"></span>
        </div>
      </form>

      <section class="np-surface rounded-2xl p-5 overflow-x-auto">
        <h3 class="text-sm font-bold mb-3">${t(lang, 'সংরক্ষিত সব গবেষণা মনোগ্রাফ', 'All Research Monographs')} (${localizeNumber(articles.length, lang)})</h3>
        <table class="w-full text-sm min-w-[680px]">
          <thead>
            <tr class="text-left text-xs text-[var(--np-text-muted)] border-b border-[var(--np-border)]">
              <th class="py-2 pr-3">${t(lang, 'শিরোনাম', 'Title')}</th>
              <th class="py-2 px-3">${t(lang, 'অবস্থা', 'Status')}</th>
              <th class="py-2 px-3">${t(lang, 'উৎস', 'Source')}</th>
              <th class="py-2 pl-3 text-right">${t(lang, 'পদক্ষেপ', 'Actions')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--np-border)]">
            ${articles
              .map((art) => {
                const st = WORKFLOW_LABELS[art.reviewStatus] ?? WORKFLOW_LABELS.draft;
                return `
                  <tr>
                    <td class="py-3 pr-3">
                      <a href="/library/${encodeURIComponent(art.slug)}" class="font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)]">${escapeHtml(lang === 'bn' ? art.titleBn : art.titleEn)}</a>
                      <div class="text-xs text-[var(--np-text-muted)]">${escapeHtml(art.slug)} · ${art.updatedAt}</div>
                    </td>
                    <td class="py-3 px-3 whitespace-nowrap"><span class="text-xs font-semibold ${st.tone}">${lang === 'bn' ? st.bn : st.en}</span></td>
                    <td class="py-3 px-3 text-xs text-[var(--np-text-secondary)]">${art.isCustom ? t(lang, 'কাস্টম CMS', 'Custom CMS') : t(lang, 'মূল বিশ্বকোষ', 'Bundled Core')}</td>
                    <td class="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                      <button type="button" data-cms-edit="${escapeHtml(art.slug)}" class="px-2.5 py-1 rounded border border-[var(--np-border)] text-xs hover:bg-[var(--np-surface-soft)]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                      ${art.isCustom ? `<button type="button" data-cms-delete="${escapeHtml(art.slug)}" class="px-2.5 py-1 rounded border border-[#9E2A2B]/40 text-xs text-[#9E2A2B] dark:text-[#F49797]">${t(lang, 'মুছুন', 'Delete')}</button>` : ''}
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </section>
    </div>
  `;

  const renderCategoriesPanel = () => `
    <div class="space-y-6">
      <form id="cms-cat-form" class="np-surface rounded-2xl p-6 space-y-4">
        <h2 class="text-base font-bold">${t(lang, 'নতুন ক্যাটাগরি তৈরি করুন', 'Create Custom Category')}</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input id="cat-title-bn" required placeholder="${t(lang, 'ক্যাটাগরির নাম (বাংলা)', 'Category name (Bengali)')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          <input id="cat-title-en" required placeholder="${t(lang, 'ক্যাটাগরির নাম (ইংরেজি)', 'Category name (English)')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          <input id="cat-summary-bn" required placeholder="${t(lang, 'সংক্ষিপ্ত বিবরণ', 'Short description')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
        </div>
        <button type="submit" class="np-btn-primary px-5 py-2 rounded-lg text-sm font-semibold">${t(lang, 'ক্যাটাগরি যোগ করুন', 'Add Category')}</button>
      </form>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        ${categories
          .map(
            (c) => `<div class="np-surface rounded-xl p-4 space-y-1">
              <div class="flex items-center justify-between text-xs text-[var(--np-gold)]">
                <span>${t(lang, 'বিভাগ', 'Pillar')} ${localizeNumber(c.number, lang)}</span>
                ${c.isCustom ? `<span>${t(lang, 'কাস্টম', 'Custom')}</span>` : ''}
              </div>
              <div class="text-sm font-bold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? c.titleBn : c.titleEn)}</div>
              <div class="text-xs text-[var(--np-text-muted)]">${escapeHtml(lang === 'bn' ? c.summaryBn : c.summaryEn)}</div>
            </div>`
          )
          .join('')}
      </div>
    </div>
  `;

  const renderQueuePanel = () => `
    <div class="space-y-6">
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
        ${WORKFLOW_ORDER.map((stage) => {
          const info = WORKFLOW_LABELS[stage];
          const count = adminQueue.filter((r) => r.status === stage).length;
          return `<div class="np-surface rounded-xl p-4">
            <div class="text-xs ${info.tone} font-semibold">${lang === 'bn' ? info.bn : info.en}</div>
            <div class="text-2xl font-bold tabular-nums mt-1">${count}</div>
          </div>`;
        }).join('')}
      </div>

      <form id="admin-draft-form" class="np-surface rounded-2xl p-6 space-y-4">
        <h2 class="text-base font-bold">${t(lang, 'দ্রুত খসড়া যুক্ত করুন', 'Add Quick Draft to Pipeline')}</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input id="ad-title-bn" required placeholder="${t(lang, 'শিরোনাম (বাংলা)', 'Title (Bengali)')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          <input id="ad-title-en" required placeholder="${t(lang, 'শিরোনাম (ইংরেজি)', 'Title (English)')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
          <select id="ad-type" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm">
            <option value="namaz">Namaz / Salah</option>
            <option value="purification">Purification</option>
            <option value="dua">Dua</option>
            <option value="hadith">Hadith</option>
            <option value="quran">Quran / Tafsir</option>
          </select>
          <input id="ad-source" required placeholder="${t(lang, 'সূত্র ও লাইসেন্স উল্লেখ', 'Source citation')}" class="h-10 px-3 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] text-sm" />
        </div>
        <button type="submit" class="np-btn-primary px-5 py-2 rounded-lg text-sm font-semibold">${t(lang, 'খসড়া সংরক্ষণ', 'Save Draft')}</button>
      </form>

      <section class="np-surface rounded-2xl p-5 overflow-x-auto">
        <table class="w-full text-sm min-w-[720px]">
          <thead>
            <tr class="text-left text-xs text-[var(--np-text-muted)] border-b border-[var(--np-border)]">
              <th class="py-2 pr-4">${t(lang, 'বিষয়', 'Content')}</th>
              <th class="py-2 px-3">${t(lang, 'সূত্র', 'Source')}</th>
              <th class="py-2 px-3">${t(lang, 'ধাপ', 'Status')}</th>
              <th class="py-2 pl-3 text-right">${t(lang, 'পদক্ষেপ', 'Action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--np-border)]">
            ${adminQueue
              .map((rec) => {
                const st = WORKFLOW_LABELS[rec.status];
                const prev = getPrevWorkflowStatus(rec.status);
                const next = getNextWorkflowStatus(rec.status);
                return `<tr>
                  <td class="py-3 pr-4">
                    <div class="font-semibold">${escapeHtml(lang === 'bn' ? rec.titleBn : rec.titleEn)}</div>
                    <div class="text-xs text-[var(--np-text-muted)]">${rec.contentType} · ${rec.updatedAt}</div>
                  </td>
                  <td class="py-3 px-3 text-xs text-[var(--np-text-secondary)] max-w-xs">${escapeHtml(rec.sourceCitation)}</td>
                  <td class="py-3 px-3 whitespace-nowrap"><span class="text-xs font-semibold ${st.tone}">${lang === 'bn' ? st.bn : st.en}</span></td>
                  <td class="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                    ${prev ? `<button type="button" data-wf="${rec.id}::${prev}" class="px-2.5 py-1 rounded border border-[var(--np-border)] text-xs">${t(lang, 'ফেরত', 'Back')}</button>` : ''}
                    ${next ? `<button type="button" data-wf="${rec.id}::${next}" class="px-2.5 py-1 rounded np-btn-primary text-xs font-semibold">${t(lang, 'পরবর্তী', 'Advance')} →</button>` : ''}
                  </td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </section>
    </div>
  `;

  const reportStatusMeta: Record<'open' | 'reviewing' | 'resolved' | 'dismissed', { bn: string; en: string; tone: string }> = {
    open: { bn: 'খোলা', en: 'Open', tone: 'text-[#B45309] dark:text-[#FBBF24] bg-[#FEF3C7]/60 dark:bg-[#78350F]/30 border-[#D97706]/30' },
    reviewing: { bn: 'পর্যালোচনাধীন', en: 'Reviewing', tone: 'text-[var(--np-primary)] bg-[var(--np-primary-soft)] border-[var(--np-primary)]/30' },
    resolved: { bn: 'সমাধানকৃত', en: 'Resolved', tone: 'text-[#15803D] dark:text-[#86EFAC] bg-[#DCFCE7]/60 dark:bg-[#14532D]/30 border-[#16A34A]/30' },
    dismissed: { bn: 'বাতিল', en: 'Dismissed', tone: 'text-[var(--np-text-muted)] bg-[var(--np-surface)] border-[var(--np-border)]' },
  };

  const renderReportsPanel = () => `
    <section class="np-surface rounded-2xl p-6 space-y-4">
      <h2 class="text-base font-bold">${t(lang, 'ব্যবহারকারীদের তথ্য সংশোধন রিপোর্ট', 'Reader Correction Reports')}</h2>
      ${
        correctionReports.length === 0
          ? `<p class="text-sm text-[var(--np-text-muted)]">${t(lang, 'এখনো কোনো সংশোধন রিপোর্ট জমা হয়নি। যেকোনো গবেষণা প্রবন্ধ থেকে পাঠকরা ভুল রিপোর্ট করতে পারবেন।', 'No correction reports submitted yet. Readers can submit issues from any research article.')}</p>`
          : `<div class="space-y-3">
              ${correctionReports
                .map((r) => {
                  const meta = reportStatusMeta[r.status] ?? reportStatusMeta.open;
                  return `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <a href="/library/${encodeURIComponent(r.articleSlug)}" class="text-sm font-bold text-[var(--np-primary)] hover:underline">${escapeHtml(r.articleTitle)}</a>
                        <span class="text-xs text-[var(--np-text-muted)] ml-2">${escapeHtml(r.section)} · ${r.createdAt}</span>
                      </div>
                      <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.tone}">${t(lang, meta.bn, meta.en)}</span>
                    </div>
                    <p class="text-sm text-[var(--np-text)]">${escapeHtml(r.issueText)}</p>
                    ${r.sourceSuggestion ? `<p class="text-xs text-[var(--np-text-secondary)]"><strong>${t(lang, 'প্রস্তাবিত সূত্র:', 'Suggested Source:')}</strong> ${escapeHtml(r.sourceSuggestion)}</p>` : ''}
                    <div class="flex flex-wrap gap-2 pt-1">
                      <button type="button" data-rpt-status="${r.id}::reviewing" class="px-2.5 py-1 rounded border border-[var(--np-border)] text-xs">${t(lang, 'পর্যালোচনাধীন', 'Reviewing')}</button>
                      <button type="button" data-rpt-status="${r.id}::resolved" class="px-2.5 py-1 rounded np-btn-primary text-xs font-semibold">${t(lang, 'সমাধানকৃত', 'Resolve')}</button>
                      <button type="button" data-rpt-status="${r.id}::dismissed" class="px-2.5 py-1 rounded border border-[var(--np-border)] text-xs text-[var(--np-text-muted)]">${t(lang, 'বাতিল', 'Dismiss')}</button>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>`
      }
    </section>
  `;

  const renderBackupPanel = () => `
    <section class="np-surface rounded-2xl p-6 space-y-4">
      <h2 class="text-base font-bold">${t(lang, 'লোকাল CMS ডেটা ব্যাকআপ ও এক্সপোর্ট', 'Local CMS Data Backup & Export')}</h2>
      <p class="text-sm text-[var(--np-text-secondary)]">
        ${t(lang, 'সকল কাস্টম মনোগ্রাফ, ক্যাটাগরি, সংশোধন রিপোর্ট ও রিভিউ কিউ JSON ফাইল হিসেবে সংরক্ষণ করুন।', 'Download all custom monographs, categories, correction reports, and workflow queue as a JSON backup.')}
      </p>
      <button type="button" id="cms-export-json" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'JSON ব্যাকআপ ডাউনলোড করুন', 'Download JSON Backup')}</button>
    </section>
  `;

  const activeBody =
    adminTab === 'categories'
      ? renderCategoriesPanel()
      : adminTab === 'queue'
        ? renderQueuePanel()
        : adminTab === 'reports'
          ? renderReportsPanel()
          : adminTab === 'backup'
            ? renderBackupPanel()
            : renderArticlesPanel();

  const html = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'লোকাল-ফার্স্ট CMS · প্রোডাকশনে অথেন্টিকেশন ও RBAC আবশ্যক', 'Local-First CMS · Requires Auth & RBAC in Production')}</p>
          <h1 class="text-2xl sm:text-3xl font-bold mt-1">${t(lang, 'ইসলামিক রিসার্চ CMS ও সম্পাদনা প্যানেল', 'Islamic Research CMS & Editorial Console')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-1 max-w-3xl">
            ${t(lang, 'নতুন বিষয় যুক্ত, সম্পাদনা, কুরআন-হাদিস-তাফসির সংযুক্তি, ক্যাটাগরি ব্যবস্থাপনা, অনুমোদন কিউ ও ভুল সংশোধন রিপোর্ট পরিচালনা করুন।', 'Create and edit topics, attach Quran/Hadith/Tafsir evidence, manage categories, approve drafts, and review correction reports.')}
          </p>
        </div>
        <a href="/library" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap self-start md:self-auto">${t(lang, 'লাইব্রেরি দেখুন →', 'Open Library →')}</a>
      </header>

      <div class="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)]" role="tablist">
        ${tabs
          .map((tab) => {
            const active = adminTab === tab.id;
            return `<button type="button" role="tab" aria-selected="${active}" data-admin-tab="${tab.id}" class="px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
              active ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)] hover:text-[var(--np-text)]'
            }">
              <span>${t(lang, tab.bn, tab.en)}</span>
              ${tab.badge !== undefined ? `<span class="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${localizeNumber(tab.badge, lang)}</span>` : ''}
            </button>`;
          })
          .join('')}
      </div>

      ${activeBody}
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const cmsForm = el.querySelector('#cms-article-form') as HTMLFormElement | null;
      cmsForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleBn = (el.querySelector('#cms-title-bn') as HTMLInputElement).value.trim();
        const titleEn = (el.querySelector('#cms-title-en') as HTMLInputElement).value.trim();
        const categoryId = (el.querySelector('#cms-cat') as HTMLSelectElement).value;
        const reviewStatus = (el.querySelector('#cms-status') as HTMLSelectElement).value as ContentWorkflowStatus;
        const definitionBn = (el.querySelector('#cms-def-bn') as HTMLTextAreaElement).value.trim();
        const importanceBn = (el.querySelector('#cms-imp-bn') as HTMLTextAreaElement).value.trim();
        const qRef = (el.querySelector('#cms-q-ref') as HTMLInputElement).value.trim();
        const qAr = (el.querySelector('#cms-q-ar') as HTMLInputElement).value.trim();
        const qBn = (el.querySelector('#cms-q-bn') as HTMLInputElement).value.trim();
        const hBook = (el.querySelector('#cms-h-book') as HTMLInputElement).value.trim();
        const hRef = (el.querySelector('#cms-h-ref') as HTMLInputElement).value.trim();
        const hGrade = (el.querySelector('#cms-h-grade') as HTMLSelectElement).value as HadithGrade;
        const hBn = (el.querySelector('#cms-h-bn') as HTMLInputElement).value.trim();
        const tWork = (el.querySelector('#cms-t-work') as HTMLInputElement).value.trim();
        const tSum = (el.querySelector('#cms-t-sum') as HTMLInputElement).value.trim();
        const mediaAudioUrl = (el.querySelector('#cms-media-audio') as HTMLInputElement).value.trim();
        const mediaImageUrl = (el.querySelector('#cms-media-image') as HTMLInputElement).value.trim();
        const refs = (el.querySelector('#cms-refs') as HTMLInputElement).value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        if (!titleBn || !titleEn || !definitionBn) return;

        if (editingArt && !editingArt.isCustom) {
          saveArticleOverride(editingArt.slug, {
            titleBn,
            titleEn,
            categoryId,
            reviewStatus,
            definitionBn,
            importanceBn: importanceBn || editingArt.importanceBn,
            mediaAudioUrl: mediaAudioUrl || undefined,
            mediaImageUrl: mediaImageUrl || undefined,
            references: refs.length > 0 ? refs : editingArt.references,
          });
          editingSlug = null;
          return;
        }

        const slug = editingArt?.slug ?? slugify(titleEn);
        const built: EncyclopediaArticle = {
          slug,
          categoryId,
          titleBn,
          titleEn,
          subtitleBn: t(lang, 'CMS থেকে সংরক্ষিত গবেষণা প্রবন্ধ', 'Research monograph authored via CMS'),
          subtitleEn: 'Research monograph authored via CMS',
          reviewStatus,
          verifiedTagBn: reviewStatus === 'published' ? 'যাচাই ও অনুমোদিত' : 'খসড়া / যাচাই অপেক্ষমাণ',
          verifiedTagEn: reviewStatus === 'published' ? 'Reviewed & Approved' : 'Draft / Pending Review',
          updatedAt: todayISO(),
          mediaAudioUrl: mediaAudioUrl || undefined,
          mediaImageUrl: mediaImageUrl || undefined,
          definitionBn,
          definitionEn: definitionBn,
          importanceBn: importanceBn || definitionBn,
          importanceEn: importanceBn || definitionBn,
          quranEvidences:
            qRef && (qAr || qBn)
              ? [{ ref: qRef, surahNumber: Number(qRef.split(':')[0]) || 1, surahNameBn: `সূরা ${qRef.split(':')[0]}`, surahNameEn: `Surah ${qRef.split(':')[0]}`, arabic: qAr, transliterationBn: '', translationBn: qBn, translationEn: qBn, explanationBn: '', explanationEn: '' }]
              : [],
          hadithEvidences:
            hBook && hBn
              ? [{ bookBn: hBook, bookEn: hBook, reference: hRef || 'যাচাই অপেক্ষমাণ', grade: hGrade, gradeNoteBn: hGrade, gradeNoteEn: hGrade, arabic: '', translationBn: hBn, translationEn: hBn, explanationBn: '', explanationEn: '' }]
              : [],
          tafsirViews:
            tWork && tSum
              ? [{ workBn: tWork, workEn: tWork, authorBn: '', authorEn: '', verseRef: qRef || '-', summaryBn: tSum, summaryEn: tSum, referenceNote: 'CMS সংযুক্ত উৎস' }]
              : [],
          fiqh: {
            shariRulingBn: 'বিস্তারিত ফিকহি পর্যালোচনা সংযোজন অপেক্ষমাণ।',
            shariRulingEn: 'Detailed juristic review pending.',
            classifications: [],
            madhabOpinions: [],
            dosBn: [],
            dosEn: [],
            dontsBn: [],
            dontsEn: [],
          },
          practice: {
            howToBn: 'মূল সূত্র অনুযায়ী আমল করুন এবং প্রয়োজনে স্থানীয় আলেমের পরামর্শ নিন।',
            howToEn: 'Follow verified sources and consult local scholars for specific rulings.',
            stepsBn: [],
            stepsEn: [],
            duasBn: [],
            mistakesBn: [],
            mistakesEn: [],
            faqs: [],
            masailBn: [],
            masailEn: [],
          },
          salafNotes: [],
          summaryBn: definitionBn,
          summaryEn: definitionBn,
          references: refs.length > 0 ? refs : ['রেফারেন্স সংযোজন অপেক্ষমাণ'],
          relatedSlugs: [],
          isCustom: true,
        };
        saveCustomArticle(built);
        editingSlug = null;
      });

      const catForm = el.querySelector('#cms-cat-form') as HTMLFormElement | null;
      catForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleBn = (el.querySelector('#cat-title-bn') as HTMLInputElement).value.trim();
        const titleEn = (el.querySelector('#cat-title-en') as HTMLInputElement).value.trim();
        const summaryBn = (el.querySelector('#cat-summary-bn') as HTMLInputElement).value.trim();
        if (!titleBn || !titleEn) return;
        addCustomCategory({
          id: slugify(titleEn),
          number: categories.length + 1,
          titleBn,
          titleEn,
          summaryBn,
          summaryEn: summaryBn,
          primaryRoute: '/library',
          subtopics: [],
        });
      });

      const draftForm = el.querySelector('#admin-draft-form') as HTMLFormElement | null;
      draftForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleBn = (el.querySelector('#ad-title-bn') as HTMLInputElement).value.trim();
        const titleEn = (el.querySelector('#ad-title-en') as HTMLInputElement).value.trim();
        const contentType = (el.querySelector('#ad-type') as HTMLSelectElement).value as AdminContentRecord['contentType'];
        const sourceCitation = (el.querySelector('#ad-source') as HTMLInputElement).value.trim();
        if (!titleBn || !titleEn || !sourceCitation) return;
        addAdminDraft({
          titleBn,
          titleEn,
          contentType,
          sourceCitation,
          reviewerNote: 'নতুন খসড়া যুক্ত হয়েছে — সম্পাদনা পর্যালোচনার অপেক্ষায়।',
        });
      });

      el.addEventListener('click', (e) => {
        const target = e.target as HTMLElement | null;
        const tabBtn = target?.closest('[data-admin-tab]') as HTMLElement | null;
        if (tabBtn) {
          adminTab = tabBtn.dataset.adminTab as AdminTab;
          editingSlug = null;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        const editBtn = target?.closest('[data-cms-edit]') as HTMLElement | null;
        if (editBtn) {
          editingSlug = editBtn.dataset.cmsEdit ?? null;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        if (target?.closest('#cms-cancel-edit')) {
          editingSlug = null;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        const delBtn = target?.closest('[data-cms-delete]') as HTMLElement | null;
        if (delBtn?.dataset.cmsDelete) {
          deleteCustomArticle(delBtn.dataset.cmsDelete);
          return;
        }

        const wfBtn = target?.closest('[data-wf]') as HTMLElement | null;
        if (wfBtn?.dataset.wf) {
          const [id, nextStatus] = wfBtn.dataset.wf.split('::');
          updateAdminRecordStatus(id, nextStatus as AdminContentRecord['status']);
          return;
        }

        const rptBtn = target?.closest('[data-rpt-status]') as HTMLElement | null;
        if (rptBtn?.dataset.rptStatus) {
          const [id, st] = rptBtn.dataset.rptStatus.split('::');
          updateCorrectionReportStatus(id, st as 'open' | 'reviewing' | 'resolved' | 'dismissed');
          return;
        }

        if (target?.closest('#cms-export-json')) {
          const blob = new Blob([exportUserDataJSON()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `noorpath-cms-backup-${todayISO()}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }
      });

      return () => {};
    },
  };
}
