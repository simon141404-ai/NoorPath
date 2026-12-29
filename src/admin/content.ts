import {
  bulkUpdateCmsPosts,
  CMS_STATUS_LABELS,
  duplicateCmsPost,
  getCmsConfig,
  permanentlyDeleteCmsPost,
  saveCmsPost,
  type CmsPost,
  type CmsPostCategory,
  type CmsPostStatus,
} from '../core/cmsStore';
import { escapeHtml, t } from '../core/i18n';
import { isSafeUrl, sanitizeRichHtml } from '../core/sanitize';
import { todayISO } from '../core/calculations';
import { showToast } from '../components/toast';
import type { Language } from '../types';
import { adminState, PAGE_SIZE, resetListState, SECTION_STATUS, selectAllPage, toggleSelected } from './state';
import { adminIcon, sectionIcon } from './icons';
import {
  areaCls,
  bnNum,
  btnDanger,
  btnGhost,
  btnPrimary,
  emptyState,
  field,
  formatDate,
  inputCls,
  panel,
  panelTitle,
  statusPill,
} from './ui';

const EDITOR_DRAFT_KEY = 'noorpath_cms_editor_draft_v1';

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || `post-${Date.now()}`;
}

function matches(post: CmsPost, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [post.title, post.slug, post.summary, post.author, post.category, ...(post.tags ?? [])]
    .join(' ')
    .toLowerCase()
    .includes(q);
}

export function filteredPosts(): CmsPost[] {
  const cms = getCmsConfig();
  const statusFilter = SECTION_STATUS[adminState.section];
  let list = cms.posts.filter((p) => {
    if (statusFilter) return p.status === statusFilter;
    return p.status !== 'trash';
  });
  if (adminState.categoryFilter !== 'all') {
    list = list.filter((p) => p.category === adminState.categoryFilter);
  }
  list = list.filter((p) => matches(p, adminState.search));
  if (adminState.sortBy === 'views') list = [...list].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  else if (adminState.sortBy === 'oldest') list = [...list].reverse();
  else if (adminState.sortBy === 'updated') {
    list = [...list].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  } else list = [...list].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  return list;
}

export function renderContentList(lang: Language): string {
  const cms = getCmsConfig();
  const list = filteredPosts();
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(adminState.page, totalPages);
  const paged = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pageIds = paged.map((p) => p.id);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => adminState.selected.includes(id));
  const isTrash = adminState.section === 'trash';

  const bulkBar =
    adminState.selected.length === 0
      ? ''
      : `<div class="rounded-lg border border-[var(--np-primary)]/40 bg-[var(--np-primary-soft)]/50 p-3 flex flex-wrap items-center gap-2 text-xs">
          <span class="font-bold tabular-nums">${bnNum(adminState.selected.length, lang === 'bn' ? 'bn' : 'en')}${t(lang, 'টি নির্বাচিত:', ' selected:')}</span>
          <button type="button" data-bulk-status="published" class="h-7 px-2.5 rounded np-btn-primary text-[11px] font-semibold">${t(lang, 'প্রকাশ', 'Publish')}</button>
          <button type="button" data-bulk-status="draft" class="h-7 px-2.5 rounded border border-[var(--np-border-strong)] text-[11px]">${t(lang, 'খসড়া', 'Draft')}</button>
          <button type="button" data-bulk-status="archived" class="h-7 px-2.5 rounded border border-[var(--np-border-strong)] text-[11px]">${t(lang, 'আর্কাইভ', 'Archive')}</button>
          <select data-bulk-category class="h-7 px-1.5 rounded border border-[var(--np-border-strong)] bg-[var(--np-bg)] text-[11px]">
            <option value="">${t(lang, 'ক্যাটাগরি বদলান…', 'Change category…')}</option>
            ${cms.categories.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('')}
          </select>
          <select data-bulk-author class="h-7 px-1.5 rounded border border-[var(--np-border-strong)] bg-[var(--np-bg)] text-[11px]">
            <option value="">${t(lang, 'লেখক বদলান…', 'Change author…')}</option>
            ${cms.authors.map((a) => `<option value="${escapeHtml(a.name)}">${escapeHtml(a.name)}</option>`).join('')}
          </select>
          <input data-bulk-tag placeholder="${t(lang, '+ ট্যাগ (Enter)', '+ tag (Enter)')}" class="h-7 w-32 px-2 rounded border border-[var(--np-border-strong)] bg-[var(--np-bg)] text-[11px]" />
          ${
            isTrash
              ? `<button type="button" data-bulk-status="draft" class="h-7 px-2.5 rounded border border-[var(--np-primary)]/50 text-[11px] text-[var(--np-primary)]">${t(lang, 'পুনরুদ্ধার', 'Restore')}</button>
                 <button type="button" data-bulk-purge class="h-7 px-2.5 rounded bg-[var(--np-danger)] text-[11px] font-semibold text-white">${t(lang, 'স্থায়ীভাবে মুছুন', 'Delete forever')}</button>`
              : `<button type="button" data-bulk-status="trash" class="h-7 px-2.5 rounded border border-[var(--np-danger)]/50 text-[11px] text-[var(--np-danger)]">${t(lang, 'ট্র্যাশে পাঠান', 'Move to trash')}</button>`
          }
          <button type="button" data-bulk-clear class="h-7 px-2 rounded text-[11px] text-[var(--np-text-muted)] hover:underline">${t(lang, 'বাতিল', 'Clear')}</button>
        </div>`;

  const purgeConfirm = adminState.confirmTrash
    ? `<div class="rounded-lg border border-[var(--np-danger)] bg-[var(--np-danger-soft)] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>${t(lang, `সতর্কতা: নির্বাচিত ${bnNum(adminState.selected.length, 'bn')}টি লেখা স্থায়ীভাবে মুছে যাবে, ফেরানো যাবে না।`, 'Warning: the selected posts will be deleted permanently.')}</span>
        <span class="flex gap-2">
          <button type="button" data-bulk-purge-cancel class="${btnGhost} h-7">${t(lang, 'বাতিল', 'Cancel')}</button>
          <button type="button" data-bulk-purge-confirm class="h-7 px-3 rounded bg-[var(--np-danger)] text-xs font-semibold text-white">${t(lang, 'নিশ্চিত মুছুন', 'Confirm delete')}</button>
        </span>
      </div>`
    : '';

  const rows = paged
    .map((p) => {
      const checked = adminState.selected.includes(p.id) ? 'checked' : '';
      return `<tr class="hover:bg-[var(--np-surface-soft)]/40">
        <td class="py-2.5 pl-3 pr-1"><input type="checkbox" data-row-select="${escapeHtml(p.id)}" ${checked} class="h-3.5 w-3.5 accent-[var(--np-primary)]" aria-label="${t(lang, 'নির্বাচন', 'Select')}" /></td>
        <td class="py-2.5 px-2 min-w-[220px]">
          <button type="button" data-edit-post="${escapeHtml(p.id)}" class="text-left font-semibold text-xs text-[var(--np-text)] hover:text-[var(--np-primary)] hover:underline line-clamp-1">${escapeHtml(p.title)}</button>
          <div class="text-[10px] text-[var(--np-text-muted)] truncate">/${escapeHtml(p.slug)} · ${escapeHtml(p.updatedAt)}</div>
        </td>
        <td class="py-2.5 px-2 text-[11px] text-[var(--np-text-secondary)] whitespace-nowrap">${escapeHtml(p.category)}</td>
        <td class="py-2.5 px-2 text-[11px] text-[var(--np-text-secondary)] whitespace-nowrap">${escapeHtml(p.author)}</td>
        <td class="py-2.5 px-2 whitespace-nowrap">${statusPill(p.status, CMS_STATUS_LABELS[p.status] ?? p.status)}</td>
        <td class="py-2.5 px-2 text-[11px] tabular-nums text-[var(--np-text-secondary)]">${bnNum(p.views ?? 0, lang === 'bn' ? 'bn' : 'en')}</td>
        <td class="py-2.5 pl-2 pr-3 text-right whitespace-nowrap">
          <button type="button" data-edit-post="${escapeHtml(p.id)}" class="h-7 px-2 rounded border border-[var(--np-border-strong)] text-[11px] hover:bg-[var(--np-surface-soft)]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
          ${
            p.status === 'published'
              ? `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="draft" class="h-7 px-2 rounded border border-[var(--np-border-strong)] text-[11px] hover:bg-[var(--np-surface-soft)]">${t(lang, 'খসড়া', 'Unpublish')}</button>`
              : `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="published" class="h-7 px-2 rounded border border-[var(--np-primary)]/40 text-[11px] text-[var(--np-primary)] hover:bg-[var(--np-primary-soft)]">${t(lang, 'প্রকাশ', 'Publish')}</button>`
          }
          ${
            p.status === 'trash'
              ? `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="draft" class="h-7 px-2 rounded border border-[var(--np-border-strong)] text-[11px]">${t(lang, 'পুনরুদ্ধার', 'Restore')}</button>
                 <button type="button" data-purge-post="${escapeHtml(p.id)}" class="h-7 px-2 rounded border border-[var(--np-danger)]/40 text-[11px] text-[var(--np-danger)]">${t(lang, 'মুছুন', 'Delete')}</button>`
              : `<button type="button" data-status-post="${escapeHtml(p.id)}" data-status-to="trash" class="h-7 px-2 rounded border border-[var(--np-danger)]/40 text-[11px] text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)]">${t(lang, 'ট্র্যাশ', 'Trash')}</button>`
          }
        </td>
      </tr>`;
    })
    .join('');

  const pagination =
    totalPages <= 1
      ? ''
      : `<div class="flex items-center justify-between gap-2 pt-1 text-xs">
          <span class="text-[var(--np-text-muted)]">${t(lang, 'পৃষ্ঠা', 'Page')} ${bnNum(page, lang === 'bn' ? 'bn' : 'en')} / ${bnNum(totalPages, lang === 'bn' ? 'bn' : 'en')} · ${bnNum(list.length, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'টি লেখা', 'items')}</span>
          <span class="flex gap-1">
            <button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} class="h-7 px-2.5 rounded border border-[var(--np-border-strong)] text-[11px] disabled:opacity-40">${t(lang, 'পূর্ববর্তী', 'Prev')}</button>
            ${Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, page - 3), Math.max(0, page - 3) + 5)
              .map(
                (n) =>
                  `<button type="button" data-page="${n}" class="h-7 w-7 rounded border text-[11px] tabular-nums ${n === page ? 'np-btn-primary' : 'border-[var(--np-border-strong)]'}">${bnNum(n, lang === 'bn' ? 'bn' : 'en')}</button>`
              )
              .join('')}
            <button type="button" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''} class="h-7 px-2.5 rounded border border-[var(--np-border-strong)] text-[11px] disabled:opacity-40">${t(lang, 'পরবর্তী', 'Next')}</button>
          </span>
        </div>`;

  const sectionTitles: Record<string, [string, string]> = {
    all: ['সব কনটেন্ট', 'All content'],
    published: ['প্রকাশিত লেখা', 'Published'],
    drafts: ['খসড়া', 'Drafts'],
    scheduled: ['শিডিউলড পোস্ট', 'Scheduled'],
    pending: ['পর্যালোচনায়', 'In review'],
    archived: ['আর্কাইভ', 'Archived'],
    trash: ['ট্র্যাশ', 'Trash'],
  };
  const [titleBn, titleEn] = sectionTitles[adminState.section] ?? sectionTitles.all;

  return `<div class="space-y-3">
    <div class="flex items-center justify-between gap-2">
      <h2 class="inline-flex items-center gap-2 text-base font-bold text-[var(--np-text)]">
        <span class="h-7 w-7 rounded-lg bg-[var(--np-primary-soft)] text-[var(--np-primary)] inline-flex items-center justify-center">${sectionIcon(adminState.section, 16)}</span>
        ${t(lang, titleBn, titleEn)}
      </h2>
      <span class="text-[11px] text-[var(--np-text-muted)] tabular-nums">${bnNum(list.length, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'টি লেখা', 'posts')}</span>
    </div>
    <div class="flex flex-col sm:flex-row gap-2">
      <input data-list-search value="${escapeHtml(adminState.search)}" placeholder="${t(lang, 'শিরোনাম, লেখক, ট্যাগ বা মূল লেখা দিয়ে খুঁজুন…', 'Search title, author, tag or body…')}" class="${inputCls} sm:flex-1" />
      <select data-list-category class="${inputCls} sm:w-40">
        <option value="all">${t(lang, 'সব ক্যাটাগরি', 'All categories')}</option>
        ${cms.categories.map((c) => `<option value="${escapeHtml(c.name)}" ${adminState.categoryFilter === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
      </select>
      <select data-list-sort class="${inputCls} sm:w-44">
        <option value="latest" ${adminState.sortBy === 'latest' ? 'selected' : ''}>${t(lang, 'নতুন আগে', 'Newest first')}</option>
        <option value="oldest" ${adminState.sortBy === 'oldest' ? 'selected' : ''}>${t(lang, 'পুরোনো আগে', 'Oldest first')}</option>
        <option value="views" ${adminState.sortBy === 'views' ? 'selected' : ''}>${t(lang, 'সর্বাধিক পঠিত', 'Most read')}</option>
        <option value="updated" ${adminState.sortBy === 'updated' ? 'selected' : ''}>${t(lang, 'সর্বশেষ সম্পাদিত', 'Recently edited')}</option>
      </select>
    </div>
    ${bulkBar}
    ${purgeConfirm}
    ${panel(
      list.length === 0
        ? emptyState(t(lang, 'কোনো লেখা পাওয়া যায়নি।', 'No posts found.'))
        : `<div class="overflow-x-auto -mx-1"><table class="w-full text-sm min-w-[760px]">
            <thead><tr class="text-left text-[11px] text-[var(--np-text-muted)] border-b border-[var(--np-border)]">
              <th class="py-2 pl-3 pr-1"><input type="checkbox" data-select-page ${allOnPage ? 'checked' : ''} class="h-3.5 w-3.5 accent-[var(--np-primary)]" aria-label="${t(lang, 'সব নির্বাচন', 'Select all')}" /></th>
              <th class="py-2 px-2 font-medium">${t(lang, 'শিরোনাম', 'Title')}</th>
              <th class="py-2 px-2 font-medium">${t(lang, 'ক্যাটাগরি', 'Category')}</th>
              <th class="py-2 px-2 font-medium">${t(lang, 'লেখক', 'Author')}</th>
              <th class="py-2 px-2 font-medium">${t(lang, 'অবস্থা', 'Status')}</th>
              <th class="py-2 px-2 font-medium">${t(lang, 'পাঠ', 'Views')}</th>
              <th class="py-2 pl-2 pr-3 text-right font-medium">${t(lang, 'পদক্ষেপ', 'Actions')}</th>
            </tr></thead>
            <tbody class="divide-y divide-[var(--np-border)]">${rows}</tbody>
          </table></div>
          ${pagination}`
    )}
  </div>`;
}

function renderPreviewCard(lang: Language): string {
  return `${panel(
    `${panelTitle(
      t(lang, 'লাইভ প্রিভিউ', 'Live preview'),
      `<span class="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--np-success)]"><span class="h-1.5 w-1.5 rounded-full bg-[var(--np-success)]"></span>${t(lang, 'সাথে সাথে আপডেট', 'updates live')}</span>`
    )}
    <div class="rounded-xl border border-[var(--np-border)] overflow-hidden bg-[var(--np-surface)] sm:flex" data-preview-card>
      <div id="edp-cover-wrap" class="hidden sm:w-52 lg:w-64 shrink-0">
        <img id="edp-cover" alt="" class="w-full h-32 sm:h-full object-cover" />
      </div>
      <div class="p-3 sm:p-4 space-y-2 flex-1 min-w-0">
        <div class="flex items-center gap-1.5">
          <span id="edp-category" class="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold bg-[var(--np-primary-soft)] text-[var(--np-primary)]">—</span>
          <span id="edp-status"></span>
        </div>
        <h3 id="edp-title" class="text-base font-bold leading-snug text-[var(--np-text)]"></h3>
        <p id="edp-summary" class="text-xs leading-relaxed text-[var(--np-text-secondary)]"></p>
        <div id="edp-body" class="np-preview-body text-xs leading-relaxed text-[var(--np-text-secondary)] max-h-56 overflow-hidden space-y-1.5"></div>
        <div id="edp-tags" class="flex flex-wrap gap-1"></div>
        <p id="edp-meta" class="text-[10px] text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-2"></p>
      </div>
    </div>`
  )}`;
}

export function renderEditor(lang: Language): string {
  const cms = getCmsConfig();
  const post = adminState.editingId ? cms.posts.find((p) => p.id === adminState.editingId) ?? null : null;
  const preset = adminState.editorPresetIso;
  const tags = post?.tags ?? [];
  const words = (post?.contentHtml ?? '').replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;

  return `<form id="cms-editor-form" class="space-y-4" data-post-id="${escapeHtml(post?.id ?? '')}">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="inline-flex items-center gap-2 text-base font-bold text-[var(--np-text)]">
        <span class="h-7 w-7 rounded-lg bg-[var(--np-primary-soft)] text-[var(--np-primary)] inline-flex items-center justify-center">${adminIcon('pen', 16)}</span>
        ${post ? t(lang, 'প্রবন্ধ সম্পাদনা', 'Edit post') : t(lang, 'নতুন কনটেন্ট', 'New content')}
      </h2>
      <span class="text-[11px] text-[var(--np-text-muted)] tabular-nums" data-word-count>${bnNum(words, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'শব্দ', 'words')}</span>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="lg:col-span-2 space-y-4">
        ${panel(
          `<div class="space-y-3">
            ${field(t(lang, 'শিরোনাম *', 'Title *'), `<input id="ed-title" required value="${escapeHtml(post?.title ?? '')}" class="${inputCls}" placeholder="${t(lang, 'লেখার শিরোনাম', 'Post title')}" />`)}
            <div class="grid sm:grid-cols-2 gap-3">
              ${field(t(lang, 'স্লাগ', 'Slug'), `<input id="ed-slug" value="${escapeHtml(post?.slug ?? '')}" class="${inputCls}" placeholder="auto-generated" />`)}
              ${field(t(lang, 'ক্যাটাগরি', 'Category'), `<select id="ed-category" class="${inputCls}">${cms.categories
                .map((c) => `<option value="${escapeHtml(c.name)}" ${post?.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
                .join('')}</select>`)}
            </div>
            ${field(
              t(lang, 'সংক্ষিপ্ত সারাংশ', 'Summary'),
              `<textarea id="ed-summary" rows="2" class="${areaCls}">${escapeHtml(post?.summary ?? '')}</textarea>`
            )}
            <div class="space-y-1.5">
              <span class="block text-[11px] font-semibold text-[var(--np-text-secondary)]">${t(lang, 'মূল লেখা', 'Body')}</span>
              <div class="flex flex-wrap gap-1 p-1.5 rounded-t-lg border border-b-0 border-[var(--np-border-strong)] bg-[var(--np-surface-soft)]">
                ${[
                  ['bold', 'B'],
                  ['italic', 'I'],
                  ['h2', 'H2'],
                  ['h3', 'H3'],
                  ['quote', t(lang, 'উদ্ধৃতি', 'Quote')],
                  ['list', t(lang, 'তালিকা', 'List')],
                  ['link', t(lang, 'লিংক', 'Link')],
                ]
                  .map(
                    ([cmd, label]) =>
                      `<button type="button" data-rt-cmd="${cmd}" class="h-7 px-2 rounded text-[11px] font-semibold border border-[var(--np-border)] bg-[var(--np-surface)] hover:border-[var(--np-primary)]">${label}</button>`
                  )
                  .join('')}
              </div>
              <textarea id="ed-content" rows="14" class="w-full p-3 rounded-b-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs leading-relaxed text-[var(--np-text)]">${escapeHtml(post?.contentHtml ?? '<p>এখানে মূল লেখা লিখুন…</p>')}</textarea>
            </div>
            <div class="grid sm:grid-cols-2 gap-3">
              ${field(t(lang, 'SEO শিরোনাম', 'SEO title'), `<input id="ed-seo-title" value="${escapeHtml(post?.seoTitle ?? '')}" class="${inputCls}" maxlength="70" />`, t(lang, '৭০ অক্ষরের মধ্যে রাখুন', 'Keep under 70 characters'))}
              ${field(t(lang, 'SEO বর্ণনা', 'SEO description'), `<input id="ed-seo-desc" value="${escapeHtml(post?.seoDescription ?? '')}" class="${inputCls}" maxlength="160" />`, t(lang, '১৬০ অক্ষরের মধ্যে রাখুন', 'Keep under 160 characters'))}
            </div>
          </div>`
        )}

        ${panel(
          `${panelTitle(t(lang, 'কুরআন / হাদিস বিশেষ ফিল্ড', 'Quran / Hadith fields'))}
          <div class="grid sm:grid-cols-2 gap-3">
            ${field(t(lang, 'কনটেন্টের ধরন', 'Content type'), `<select id="ed-ctype" class="${inputCls}">
              <option value="">${t(lang, 'সাধারণ প্রবন্ধ', 'General article')}</option>
              <option value="quran" ${post?.contentType === 'quran' ? 'selected' : ''}>${t(lang, 'কুরআন — সূরা ও আয়াত', 'Quran — surah & ayah')}</option>
              <option value="hadith" ${post?.contentType === 'hadith' ? 'selected' : ''}>${t(lang, 'হাদিস', 'Hadith')}</option>
              <option value="biography" ${post?.contentType === 'biography' ? 'selected' : ''}>${t(lang, 'জীবনী', 'Biography')}</option>
              <option value="history" ${post?.contentType === 'history' ? 'selected' : ''}>${t(lang, 'ইতিহাস', 'History')}</option>
              <option value="library" ${post?.contentType === 'library' ? 'selected' : ''}>${t(lang, 'লাইব্রেরি', 'Library')}</option>
              <option value="dua" ${post?.contentType === 'dua' ? 'selected' : ''}>${t(lang, 'দোয়া', 'Dua')}</option>
            </select>`)}
            ${field(t(lang, 'শিডিউল সময়', 'Schedule'), `<input id="ed-publish-at" type="datetime-local" value="${escapeHtml(post?.publishAt ?? preset ?? '')}" class="${inputCls}" />`)}
          </div>
          <div data-ctype-group="quran" class="${post?.contentType === 'quran' ? '' : 'hidden'} mt-3 space-y-2.5 rounded-lg bg-[var(--np-surface-soft)]/60 p-3">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input id="q-surah" type="number" min="1" max="114" placeholder="${t(lang, 'সূরা', 'Surah')}" value="${post?.quran?.surahNumber ?? ''}" class="${inputCls}" />
              <input id="q-ayah" type="number" min="1" placeholder="${t(lang, 'আয়াত', 'Ayah')}" value="${post?.quran?.ayahNumber ?? ''}" class="${inputCls}" />
              <input id="q-juz" type="number" min="1" max="30" placeholder="${t(lang, 'পারা', 'Juz')}" value="${post?.quran?.juz ?? ''}" class="${inputCls}" />
              <select id="q-rev" class="${inputCls}">
                <option value="">${t(lang, 'নাজিল', 'Reveal')}</option>
                <option value="মাক্কী" ${post?.quran?.revelationType === 'মাক্কী' ? 'selected' : ''}>${t(lang, 'মাক্কী', 'Makki')}</option>
                <option value="মাদানী" ${post?.quran?.revelationType === 'মাদানী' ? 'selected' : ''}>${t(lang, 'মাদানী', 'Madani')}</option>
              </select>
            </div>
            <input id="q-name-bn" placeholder="${t(lang, 'সূরার বাংলা নাম', 'Surah name (Bangla)')}" value="${escapeHtml(post?.quran?.surahNameBn ?? '')}" class="${inputCls}" />
            <textarea id="q-arabic" rows="2" dir="rtl" lang="ar" placeholder="${t(lang, 'আরবি আয়াত', 'Arabic ayah')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-lg font-arabic">${escapeHtml(post?.quran?.arabic ?? '')}</textarea>
            <input id="q-translit" placeholder="${t(lang, 'বাংলা উচ্চারণ', 'Transliteration')}" value="${escapeHtml(post?.quran?.transliterationBn ?? '')}" class="${inputCls}" />
            <textarea id="q-translation" rows="2" placeholder="${t(lang, 'বাংলা অনুবাদ', 'Bengali translation')}" class="${areaCls}">${escapeHtml(post?.quran?.translationBn ?? '')}</textarea>
            <textarea id="q-tafsir" rows="3" placeholder="${t(lang, 'তাফসির', 'Tafsir')}" class="${areaCls}">${escapeHtml(post?.quran?.tafsirBn ?? '')}</textarea>
            <div class="grid sm:grid-cols-2 gap-2">
              <input id="q-tafsir-source" placeholder="${t(lang, 'তাফসির সূত্র', 'Tafsir source')}" value="${escapeHtml(post?.quran?.tafsirSource ?? '')}" class="${inputCls}" />
              <input id="q-audio" placeholder="${t(lang, 'তিলাওয়াত URL', 'Recitation URL')}" value="${escapeHtml(post?.quran?.audioUrl ?? '')}" class="${inputCls}" />
            </div>
          </div>
          <div data-ctype-group="hadith" class="${post?.contentType === 'hadith' ? '' : 'hidden'} mt-3 space-y-2.5 rounded-lg bg-[var(--np-surface-soft)]/60 p-3">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input id="h-book" placeholder="${t(lang, 'গ্রন্থ', 'Collection')}" value="${escapeHtml(post?.hadith?.book ?? '')}" class="${inputCls}" />
              <input id="h-chapter" placeholder="${t(lang, 'অধ্যায়', 'Chapter')}" value="${escapeHtml(post?.hadith?.chapter ?? '')}" class="${inputCls}" />
              <input id="h-number" placeholder="${t(lang, 'হাদিস নং', 'Hadith no')}" value="${escapeHtml(post?.hadith?.hadithNumber ?? '')}" class="${inputCls}" />
              <input id="h-grade" placeholder="${t(lang, 'মান', 'Grade')}" value="${escapeHtml(post?.hadith?.grade ?? '')}" class="${inputCls}" />
            </div>
            <textarea id="h-arabic" rows="2" dir="rtl" lang="ar" placeholder="${t(lang, 'আরবি মাতন', 'Arabic matn')}" class="w-full p-2 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-lg font-arabic">${escapeHtml(post?.hadith?.arabic ?? '')}</textarea>
            <input id="h-sanad" placeholder="${t(lang, 'রাবী / সনদ', 'Narrator / sanad')}" value="${escapeHtml(post?.hadith?.sanad ?? '')}" class="${inputCls}" />
            <textarea id="h-translation" rows="2" placeholder="${t(lang, 'বাংলা অনুবাদ', 'Bengali translation')}" class="${areaCls}">${escapeHtml(post?.hadith?.translationBn ?? '')}</textarea>
            <textarea id="h-explanation" rows="2" placeholder="${t(lang, 'ব্যাখ্যা', 'Explanation')}" class="${areaCls}">${escapeHtml(post?.hadith?.explanationBn ?? '')}</textarea>
          </div>`
        )}
      </div>

      <div class="space-y-4">
        ${panel(
          `<div class="space-y-3">
            ${field(
              t(lang, 'প্রকাশনার অবস্থা', 'Status'),
              `<select id="ed-status" class="${inputCls}">${(Object.keys(CMS_STATUS_LABELS) as CmsPostStatus[])
                .map((st) => `<option value="${st}" ${(post?.status ?? 'draft') === st ? 'selected' : ''}>${CMS_STATUS_LABELS[st]}</option>`)
                .join('')}</select>`
            )}
            ${field(
              t(lang, 'লেখক', 'Author'),
              `<select id="ed-author" class="${inputCls}">${cms.authors
                .map((a) => `<option value="${escapeHtml(a.name)}" ${post?.author === a.name ? 'selected' : ''}>${escapeHtml(a.name)}</option>`)
                .join('')}</select>`
            )}
            ${field(
              t(lang, 'ট্যাগ (কমা দিয়ে)', 'Tags (comma separated)'),
              `<input id="ed-tags" value="${escapeHtml(tags.join(', '))}" class="${inputCls}" placeholder="${t(lang, 'নামাজ, দোয়া', 'prayer, dua')}" />`
            )}
            <label class="flex items-center gap-2 text-xs text-[var(--np-text-secondary)]">
              <input id="ed-featured" type="checkbox" ${post?.featured ? 'checked' : ''} class="h-3.5 w-3.5 accent-[var(--np-primary)]" />
              ${t(lang, 'ফিচার্ড হিসেবে দেখান', 'Feature this post')}
            </label>
            ${field(t(lang, 'কভার ছবির URL', 'Cover image URL'), `<input id="ed-cover" value="${escapeHtml(post?.coverUrl ?? '')}" class="${inputCls}" placeholder="/images/namaz-arch.jpg" />`)}
            <img id="ed-cover-preview" src="${escapeHtml(isSafeUrl(post?.coverUrl ?? '') ? post?.coverUrl ?? '' : '')}" alt="" class="h-24 w-full object-cover rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-soft)]" />
          </div>`
        )}
        ${panel(
          `<div class="space-y-2">
            <button type="submit" class="${btnPrimary} w-full justify-center">${t(lang, 'সংরক্ষণ করুন', 'Save post')}</button>
            <button type="button" data-editor-save-new class="${btnGhost} w-full justify-center">${t(lang, 'সংরক্ষণ করে নতুন', 'Save & new')}</button>
            ${post ? `<button type="button" data-editor-duplicate class="${btnGhost} w-full justify-center">${t(lang, 'ডুপ্লিকেট', 'Duplicate')}</button>` : ''}
            <button type="button" data-editor-cancel class="${btnGhost} w-full justify-center">${t(lang, 'বাতিল', 'Cancel')}</button>
          </div>`
        )}
      </div>
    </div>

    ${renderPreviewCard(lang)}
  </form>`;
}

function readValue(el: HTMLElement, selector: string): string {
  return (el.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement | null)?.value.trim() ?? '';
}

function collectPost(el: HTMLElement): CmsPost | null {
  const cms = getCmsConfig();
  const title = readValue(el, '#ed-title');
  if (!title) return null;
  const existing = adminState.editingId ? cms.posts.find((p) => p.id === adminState.editingId) : null;
  const status = (readValue(el, '#ed-status') || 'draft') as CmsPostStatus;
  const contentTypeRaw = readValue(el, '#ed-ctype');
  const contentType = (contentTypeRaw || undefined) as CmsPost['contentType'];
  const coverUrl = readValue(el, '#ed-cover');
  const toNum = (id: string) => {
    const raw = readValue(el, id);
    const n = Number(raw);
    return raw && Number.isFinite(n) ? n : undefined;
  };
  return {
    id: existing?.id ?? `post-${Date.now()}`,
    title,
    slug: slugify(readValue(el, '#ed-slug') || title),
    category: (readValue(el, '#ed-category') || cms.categories[0]?.name || 'কুরআন') as CmsPostCategory,
    coverUrl: isSafeUrl(coverUrl) ? coverUrl : '',
    summary: readValue(el, '#ed-summary'),
    contentHtml: sanitizeRichHtml(readValue(el, '#ed-content')),
    author: readValue(el, '#ed-author') || cms.authors[0]?.name || 'নূরপথ সম্পাদনা পর্ষদ',
    status,
    publishAt: status === 'scheduled' ? readValue(el, '#ed-publish-at') || undefined : undefined,
    contentType,
    tags: readValue(el, '#ed-tags')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    seoTitle: readValue(el, '#ed-seo-title') || undefined,
    seoDescription: readValue(el, '#ed-seo-desc') || undefined,
    featured: (el.querySelector('#ed-featured') as HTMLInputElement | null)?.checked ?? false,
    views: existing?.views ?? 0,
    updatedAt: todayISO(),
    quran:
      contentType === 'quran'
        ? {
            surahNumber: toNum('#q-surah'),
            ayahNumber: toNum('#q-ayah'),
            juz: toNum('#q-juz'),
            revelationType: (readValue(el, '#q-rev') || undefined) as 'মাক্কী' | 'মাদানী' | undefined,
            surahNameBn: readValue(el, '#q-name-bn') || undefined,
            arabic: readValue(el, '#q-arabic') || undefined,
            transliterationBn: readValue(el, '#q-translit') || undefined,
            translationBn: readValue(el, '#q-translation') || undefined,
            tafsirBn: readValue(el, '#q-tafsir') || undefined,
            tafsirSource: readValue(el, '#q-tafsir-source') || undefined,
            audioUrl: readValue(el, '#q-audio') || undefined,
          }
        : undefined,
    hadith:
      contentType === 'hadith'
        ? {
            book: readValue(el, '#h-book') || undefined,
            chapter: readValue(el, '#h-chapter') || undefined,
            hadithNumber: readValue(el, '#h-number') || undefined,
            grade: readValue(el, '#h-grade') || undefined,
            arabic: readValue(el, '#h-arabic') || undefined,
            sanad: readValue(el, '#h-sanad') || undefined,
            translationBn: readValue(el, '#h-translation') || undefined,
            explanationBn: readValue(el, '#h-explanation') || undefined,
          }
        : undefined,
  };
}

export function mountContent(el: HTMLElement, lang: Language, refresh: () => void): () => void {
  const syncPreview = () => {
    if (!el.querySelector('[data-preview-card]')) return;
    const title = readValue(el, '#ed-title') || t(lang, 'শিরোনামহীন খসড়া', 'Untitled draft');
    const summary = readValue(el, '#ed-summary');
    const category = readValue(el, '#ed-category') || '—';
    const author = readValue(el, '#ed-author') || '—';
    const status = (readValue(el, '#ed-status') || 'draft') as CmsPostStatus;
    const cover = readValue(el, '#ed-cover');
    const publishAt = readValue(el, '#ed-publish-at');
    const raw = (el.querySelector('#ed-content') as HTMLTextAreaElement | null)?.value ?? '';
    const words = raw.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;

    const setText = (selector: string, value: string) => {
      const node = el.querySelector(selector);
      if (node) node.textContent = value;
    };

    setText('#edp-title', title);
    setText('#edp-category', category);
    setText('#edp-summary', summary || t(lang, 'সারাংশ এখনো লেখা হয়নি…', 'No summary yet…'));
    setText(
      '#edp-meta',
      [
        author,
        formatDate(publishAt || todayISO(), lang),
        `${bnNum(Math.max(1, Math.ceil(words / 200)), lang)} ${t(lang, 'মিনিট পড়া', 'min read')}`,
        `${bnNum(words, lang)} ${t(lang, 'শব্দ', 'words')}`,
      ].join(' · ')
    );

    const statusNode = el.querySelector('#edp-status');
    if (statusNode) statusNode.innerHTML = statusPill(status, CMS_STATUS_LABELS[status] ?? status);

    const coverWrap = el.querySelector('#edp-cover-wrap') as HTMLElement | null;
    const coverImg = el.querySelector('#edp-cover') as HTMLImageElement | null;
    if (coverWrap && coverImg) {
      const valid = Boolean(cover) && isSafeUrl(cover);
      coverWrap.classList.toggle('hidden', !valid);
      if (valid) coverImg.src = cover;
    }

    const body = el.querySelector('#edp-body');
    if (body) {
      const html = sanitizeRichHtml(raw).trim();
      body.innerHTML = html || `<p class="text-[var(--np-text-muted)]">${t(lang, 'মূল লেখা এখনো খালি…', 'Body is empty…')}</p>`;
    }

    const tagsNode = el.querySelector('#edp-tags');
    if (tagsNode) {
      tagsNode.innerHTML = readValue(el, '#ed-tags')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 6)
        .map(
          (tag) =>
            `<span class="rounded bg-[var(--np-surface-soft)] px-1.5 py-0.5 text-[10px] text-[var(--np-text-secondary)]">#${escapeHtml(tag)}</span>`
        )
        .join('');
    }
  };

  const onClick = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const bulkStatus = target.closest('[data-bulk-status]') as HTMLElement | null;
    if (bulkStatus?.dataset.bulkStatus) {
      bulkUpdateCmsPosts(adminState.selected, { status: bulkStatus.dataset.bulkStatus as CmsPostStatus });
      adminState.selected = [];
      showToast(t(lang, 'বাল্ক আপডেট সম্পন্ন।', 'Bulk update applied.'));
      refresh();
      return;
    }

    if (target.closest('[data-bulk-clear]')) {
      adminState.selected = [];
      refresh();
      return;
    }

    if (target.closest('[data-bulk-purge]')) {
      adminState.confirmTrash = true;
      refresh();
      return;
    }

    if (target.closest('[data-bulk-purge-cancel]')) {
      adminState.confirmTrash = false;
      refresh();
      return;
    }

    if (target.closest('[data-bulk-purge-confirm]')) {
      adminState.selected.forEach((id) => permanentlyDeleteCmsPost(id));
      adminState.selected = [];
      adminState.confirmTrash = false;
      showToast(t(lang, 'স্থায়ীভাবে মুছে ফেলা হয়েছে।', 'Permanently deleted.'));
      refresh();
      return;
    }

    const purgeBtn = target.closest('[data-purge-post]') as HTMLElement | null;
    if (purgeBtn?.dataset.purgePost) {
      permanentlyDeleteCmsPost(purgeBtn.dataset.purgePost);
      showToast(t(lang, 'স্থায়ীভাবে মুছে ফেলা হয়েছে।', 'Permanently deleted.'));
      refresh();
      return;
    }

    const pageBtn = target.closest('[data-page]') as HTMLElement | null;
    if (pageBtn?.dataset.page) {
      adminState.page = Math.max(1, Number(pageBtn.dataset.page) || 1);
      refresh();
      return;
    }

    const rtBtn = target.closest('[data-rt-cmd]') as HTMLElement | null;
    if (rtBtn?.dataset.rtCmd) {
      const area = el.querySelector('#ed-content') as HTMLTextAreaElement | null;
      if (!area) return;
      const start = area.selectionStart;
      const end = area.selectionEnd;
      const selection = area.value.slice(start, end) || t(lang, 'টেক্সট', 'text');
      const cmd = rtBtn.dataset.rtCmd;
      const wrapped =
        cmd === 'bold'
          ? `<strong>${selection}</strong>`
          : cmd === 'italic'
            ? `<em>${selection}</em>`
            : cmd === 'h2'
              ? `\n<h2>${selection}</h2>\n`
              : cmd === 'h3'
                ? `\n<h3>${selection}</h3>\n`
                : cmd === 'quote'
                  ? `\n<blockquote>${selection}</blockquote>\n`
                  : cmd === 'link'
                    ? `<a href="https://example.com">${selection}</a>`
                    : `\n<ul>\n  <li>${selection}</li>\n</ul>\n`;
      area.setRangeText(wrapped, start, end, 'end');
      area.focus();
      return;
    }

    if (target.closest('[data-editor-cancel]')) {
      adminState.editingId = null;
      adminState.editorPresetIso = undefined;
      adminState.section = 'all';
      localStorage.removeItem(EDITOR_DRAFT_KEY);
      refresh();
      return;
    }

    if (target.closest('[data-editor-duplicate]') && adminState.editingId) {
      const copy = duplicateCmsPost(adminState.editingId);
      if (copy) {
        adminState.editingId = copy.id;
        showToast(t(lang, 'কপি তৈরি হয়েছে।', 'Copy created.'));
        refresh();
      }
      return;
    }
  };

  const onChange = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('#cms-editor-form')) syncPreview();

    if (target.matches('[data-list-category]')) {
      adminState.categoryFilter = (target as HTMLSelectElement).value;
      adminState.page = 1;
      refresh();
      return;
    }
    if (target.matches('[data-list-sort]')) {
      adminState.sortBy = (target as HTMLSelectElement).value as typeof adminState.sortBy;
      refresh();
      return;
    }
    if (target.matches('[data-bulk-category]')) {
      const value = (target as HTMLSelectElement).value;
      if (value) {
        bulkUpdateCmsPosts(adminState.selected, { category: value as CmsPostCategory });
        adminState.selected = [];
        refresh();
      }
      return;
    }
    if (target.matches('[data-bulk-author]')) {
      const value = (target as HTMLSelectElement).value;
      if (value) {
        bulkUpdateCmsPosts(adminState.selected, { author: value });
        adminState.selected = [];
        refresh();
      }
      return;
    }
    if (target.matches('[data-row-select]')) {
      toggleSelected((target as HTMLInputElement).dataset.rowSelect ?? '');
      refresh();
      return;
    }
    if (target.matches('[data-select-page]')) {
      const ids = filteredPosts()
        .slice((adminState.page - 1) * PAGE_SIZE, adminState.page * PAGE_SIZE)
        .map((p) => p.id);
      selectAllPage(ids);
      refresh();
      return;
    }
    if (target.matches('#ed-ctype')) {
      const value = (target as HTMLSelectElement).value;
      el.querySelectorAll<HTMLElement>('[data-ctype-group]').forEach((group) => {
        group.classList.toggle('hidden', group.dataset.ctypeGroup !== value);
      });
      return;
    }
    if (target.matches('#ed-cover')) {
      const preview = el.querySelector('#ed-cover-preview') as HTMLImageElement | null;
      const value = (target as HTMLInputElement).value;
      if (preview && isSafeUrl(value)) preview.src = value;
      return;
    }
  };

  const onInput = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('#cms-editor-form')) syncPreview();
    if (target.matches('[data-list-search]')) {
      adminState.search = (target as HTMLInputElement).value;
      adminState.page = 1;
      refresh();
      return;
    }
    if (target.matches('#ed-content')) {
      const words = (target as HTMLTextAreaElement).value
        .replace(/<[^>]*>/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length;
      const counter = el.querySelector('[data-word-count]');
      if (counter) counter.textContent = `${bnNum(words, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'শব্দ', 'words')}`;
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.matches('[data-bulk-tag]') && event.key === 'Enter') {
      event.preventDefault();
      const value = (target as HTMLInputElement).value.trim();
      if (!value) return;
      bulkUpdateCmsPosts(adminState.selected, {}, value);
      adminState.selected = [];
      refresh();
    }
  };

  const onSubmit = (event: Event) => {
    const form = event.target as HTMLElement | null;
    if (!form?.matches('#cms-editor-form')) return;
    event.preventDefault();
    const post = collectPost(el);
    if (!post) return;
    const saveAndNew = Boolean((event as SubmitEvent).submitter?.closest('[data-editor-save-new]'));
    saveCmsPost(post);
    showToast(
      post.status === 'scheduled'
        ? t(lang, 'শিডিউল করা হয়েছে — নির্ধারিত সময়ে প্রকাশ পাবে।', 'Scheduled — it will go live automatically.')
        : t(lang, 'প্রবন্ধ সংরক্ষিত হয়েছে।', 'Post saved.')
    );
    localStorage.removeItem(EDITOR_DRAFT_KEY);
    if (saveAndNew) {
      adminState.editingId = null;
      adminState.editorPresetIso = undefined;
    } else {
      adminState.editingId = post.id;
    }
    refresh();
  };

  syncPreview();

  el.addEventListener('click', onClick);
  el.addEventListener('change', onChange);
  el.addEventListener('input', onInput);
  el.addEventListener('keydown', onKeyDown);
  el.addEventListener('submit', onSubmit);

  return () => {
    el.removeEventListener('click', onClick);
    el.removeEventListener('change', onChange);
    el.removeEventListener('input', onInput);
    el.removeEventListener('keydown', onKeyDown);
    el.removeEventListener('submit', onSubmit);
  };
}

export function startEditing(id: string | null, presetIso?: string) {
  adminState.editingId = id;
  adminState.editorPresetIso = presetIso;
  adminState.section = 'editor';
  resetListState();
}
