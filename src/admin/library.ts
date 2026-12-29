import {
  addCmsTag,
  deleteCmsAuthor,
  deleteCmsCategory,
  deleteCmsEpisode,
  deleteCmsPearl,
  deleteCmsPoem,
  deleteCmsSeries,
  deleteCmsTag,
  getCmsConfig,
  importCmsPostsJson,
  saveCmsAuthor,
  saveCmsCategory,
  saveCmsEpisode,
  saveCmsPearl,
  saveCmsPoem,
  saveCmsSeries,
  type CmsAuthor,
  type CmsEditorialStatus,
  type CmsEpisode,
  type CmsPearl,
  type CmsPoem,
  type CmsSeries,
} from '../core/cmsStore';
import { escapeHtml, t } from '../core/i18n';
import { todayISO } from '../core/calculations';
import { showToast } from '../components/toast';
import type { Language } from '../types';
import { adminState } from './state';
import { areaCls, bnNum, btnDanger, btnGhost, btnPrimary, emptyState, field, inputCls, panel, panelTitle } from './ui';

function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff\s-]/g, '')
    .replace(/\s+/g, '-');
  return cleaned || `item-${Date.now()}`;
}

export function renderCategories(lang: Language): string {
  const cms = getCmsConfig();
  const draft = cms.categories.find((c) => c.id === adminState.categoryDraftId) ?? null;
  return `<div class="grid gap-4 lg:grid-cols-5">
    <div class="lg:col-span-3 space-y-3">
      ${panel(
        `${panelTitle(t(lang, 'ক্যাটাগরি তালিকা', 'Categories'), `<button type="button" data-cat-new class="${btnPrimary}">+ ${t(lang, 'নতুন', 'New')}</button>`)}
        <div class="space-y-2">
          ${cms.categories
            .map((cat) => {
              const count = cms.posts.filter((p) => p.category === cat.name && p.status !== 'trash').length;
              return `<div class="flex items-center justify-between gap-3 rounded-lg border border-[var(--np-border)] px-3 py-2">
                <span class="flex items-center gap-2 min-w-0">
                  <span class="h-2.5 w-2.5 rounded-full shrink-0" style="background:${escapeHtml(cat.accent ?? '#1A4D2E')}"></span>
                  <span class="min-w-0">
                    <span class="block text-xs font-semibold truncate">${escapeHtml(cat.name)}</span>
                    <span class="block text-[10px] text-[var(--np-text-muted)]">/${escapeHtml(cat.slug)} · ${bnNum(count, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'টি লেখা', 'posts')}</span>
                  </span>
                </span>
                <span class="flex gap-1 shrink-0">
                  <button type="button" data-cat-edit="${escapeHtml(cat.id)}" class="h-7 px-2 rounded border border-[var(--np-border-strong)] text-[11px]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                  <button type="button" data-cat-del="${escapeHtml(cat.id)}" class="${btnDanger} h-7">${t(lang, 'মুছুন', 'Delete')}</button>
                </span>
              </div>`;
            })
            .join('') || emptyState(t(lang, 'কোনো ক্যাটাগরি নেই।', 'No categories yet.'))}
        </div>`
      )}
    </div>
    <div class="lg:col-span-2">
      ${panel(
        `${panelTitle(draft ? t(lang, 'ক্যাটাগরি সম্পাদনা', 'Edit category') : t(lang, 'নতুন ক্যাটাগরি', 'New category'))}
        <form id="cms-category-form" class="space-y-2.5" data-id="${escapeHtml(draft?.id ?? '')}">
          ${field(t(lang, 'নাম *', 'Name *'), `<input name="name" required value="${escapeHtml(draft?.name ?? '')}" class="${inputCls}" />`)}
          ${field(t(lang, 'স্লাগ', 'Slug'), `<input name="slug" value="${escapeHtml(draft?.slug ?? '')}" class="${inputCls}" placeholder="auto" />`)}
          ${field(t(lang, 'রঙ', 'Accent'), `<input name="accent" type="color" value="${escapeHtml(draft?.accent ?? '#1A4D2E')}" class="h-9 w-full rounded-lg border border-[var(--np-border-strong)] bg-[var(--np-bg)]" />`)}
          ${field(t(lang, 'বর্ণনা', 'Description'), `<textarea name="description" rows="2" class="${areaCls}">${escapeHtml(draft?.description ?? '')}</textarea>`)}
          <button type="submit" class="${btnPrimary} w-full justify-center">${t(lang, 'সংরক্ষণ', 'Save')}</button>
        </form>`
      )}
    </div>
  </div>`;
}

export function renderTags(lang: Language): string {
  const cms = getCmsConfig();
  return panel(
    `${panelTitle(t(lang, 'ট্যাগ ব্যবস্থাপনা', 'Tags'))}
    <form id="cms-tag-form" class="flex gap-2 mb-3">
      <input name="tag" placeholder="${t(lang, 'নতুন ট্যাগ লিখুন', 'New tag')}" class="${inputCls}" />
      <button type="submit" class="${btnPrimary} shrink-0">${t(lang, 'যোগ করুন', 'Add')}</button>
    </form>
    <div class="flex flex-wrap gap-2">
      ${cms.tags
        .map((tag) => {
          const count = cms.posts.filter((p) => (p.tags ?? []).includes(tag)).length;
          return `<span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--np-border-strong)] bg-[var(--np-surface-soft)]/60 pl-2.5 pr-1 py-1 text-[11px]">
            ${escapeHtml(tag)}
            <span class="text-[10px] text-[var(--np-text-muted)] tabular-nums">${bnNum(count, lang === 'bn' ? 'bn' : 'en')}</span>
            <button type="button" data-tag-del="${escapeHtml(tag)}" class="h-5 w-5 rounded-full text-[var(--np-text-muted)] hover:bg-[var(--np-danger-soft)] hover:text-[var(--np-danger)]" aria-label="${t(lang, 'মুছুন', 'Delete')}">×</button>
          </span>`;
        })
        .join('') || emptyState(t(lang, 'কোনো ট্যাগ নেই।', 'No tags yet.'))}
    </div>`
  );
}

export function renderAuthors(lang: Language): string {
  const cms = getCmsConfig();
  const draft = cms.authors.find((a) => a.id === adminState.authorDraftId) ?? null;
  return `<div class="space-y-3">
    ${panel(
      `${panelTitle(t(lang, 'লেখক ব্যবস্থাপনা', 'Authors'), `<button type="button" data-author-new class="${btnPrimary}">+ ${t(lang, 'নতুন লেখক', 'New author')}</button>`)}
      <div class="grid sm:grid-cols-2 gap-3">
        ${cms.authors
          .map((author) => {
            const count = cms.posts.filter((p) => p.author === author.name).length;
            return `<div class="flex items-start justify-between gap-2 rounded-lg border border-[var(--np-border)] p-3">
              <div class="flex gap-2.5 min-w-0">
                <span class="h-9 w-9 shrink-0 rounded-full inline-flex items-center justify-center text-xs font-bold text-white" style="background:${escapeHtml(author.accent)}">${escapeHtml(author.initials)}</span>
                <div class="min-w-0">
                  <p class="text-xs font-semibold truncate">${escapeHtml(author.name)}</p>
                  <p class="text-[10px] text-[var(--np-primary)]">${escapeHtml(author.role)} · ${escapeHtml(author.cmsRole)}</p>
                  <p class="text-[10px] text-[var(--np-text-muted)] line-clamp-2">${escapeHtml(author.bio)}</p>
                  <p class="text-[10px] text-[var(--np-text-muted)] tabular-nums">${bnNum(count, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'টি লেখা', 'posts')}</p>
                </div>
              </div>
              <span class="flex gap-1 shrink-0">
                <button type="button" data-author-edit="${escapeHtml(author.id)}" class="h-7 px-2 rounded border border-[var(--np-border-strong)] text-[11px]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                <button type="button" data-author-del="${escapeHtml(author.id)}" class="${btnDanger} h-7">×</button>
              </span>
            </div>`;
          })
          .join('') || emptyState(t(lang, 'কোনো লেখক নেই।', 'No authors yet.'))}
      </div>`
    )}
    ${panel(
      `${panelTitle(draft ? t(lang, 'লেখক সম্পাদনা', 'Edit author') : t(lang, 'নতুন লেখক', 'New author'))}
      <form id="cms-author-form" class="grid sm:grid-cols-2 gap-2.5" data-id="${escapeHtml(draft?.id ?? '')}">
        ${field(t(lang, 'নাম *', 'Name *'), `<input name="name" required value="${escapeHtml(draft?.name ?? '')}" class="${inputCls}" />`)}
        ${field(t(lang, 'পদবি', 'Role'), `<input name="role" value="${escapeHtml(draft?.role ?? 'লেখক')}" class="${inputCls}" />`)}
        ${field(t(lang, 'ইমেইল', 'Email'), `<input name="email" type="email" value="${escapeHtml(draft?.email ?? '')}" class="${inputCls}" />`)}
        ${field(
          t(lang, 'CMS ভূমিকা', 'CMS role'),
          `<select name="cmsRole" class="${inputCls}">${(['admin', 'editor', 'contributor', 'author'] as const)
            .map((r) => `<option value="${r}" ${(draft?.cmsRole ?? 'author') === r ? 'selected' : ''}>${r}</option>`)
            .join('')}</select>`
        )}
        ${field(t(lang, 'আদ্যক্ষর', 'Initials'), `<input name="initials" maxlength="2" value="${escapeHtml(draft?.initials ?? '')}" class="${inputCls}" placeholder="auto" />`)}
        ${field(t(lang, 'রঙ', 'Accent'), `<input name="accent" type="color" value="${escapeHtml(draft?.accent ?? '#1A4D2E')}" class="h-9 w-full rounded-lg border border-[var(--np-border-strong)] bg-[var(--np-bg)]" />`)}
        <div class="sm:col-span-2">${field(t(lang, 'পরিচিতি', 'Bio'), `<textarea name="bio" rows="2" class="${areaCls}">${escapeHtml(draft?.bio ?? '')}</textarea>`)}</div>
        <div class="sm:col-span-2 flex gap-2">
          <button type="submit" class="${btnPrimary}">${t(lang, 'সংরক্ষণ', 'Save')}</button>
          ${draft ? `<button type="button" data-author-cancel class="${btnGhost}">${t(lang, 'বাতিল', 'Cancel')}</button>` : ''}
        </div>
      </form>`
    )}
  </div>`;
}

export function renderSeries(lang: Language): string {
  const cms = getCmsConfig();
  const draft = cms.series.find((s) => s.id === adminState.seriesDraftId) ?? null;
  const episodeSeries = cms.series.find((s) => s.id === adminState.episodeSeriesId) ?? null;
  const totalEpisodes = cms.series.reduce((sum, s) => sum + s.episodes.length, 0);
  return `<div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs text-[var(--np-text-muted)]">${bnNum(cms.series.length, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'সিরিজ', 'series')} · ${bnNum(totalEpisodes, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'পর্ব', 'episodes')}</p>
      <button type="button" data-series-new class="${btnPrimary}">+ ${t(lang, 'নতুন সিরিজ', 'New series')}</button>
    </div>
    ${cms.series
      .map(
        (s) => `<div class="np-surface rounded-xl border border-[var(--np-border)] p-4 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="text-sm font-bold truncate">${escapeHtml(s.title)}</p>
              <p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(s.category)} · ${bnNum(s.episodes.length, lang === 'bn' ? 'bn' : 'en')} ${t(lang, 'পর্ব', 'episodes')}</p>
              <p class="text-[11px] text-[var(--np-text-secondary)] mt-1">${escapeHtml(s.description)}</p>
            </div>
            <span class="flex gap-1 shrink-0">
              <button type="button" data-series-edit="${escapeHtml(s.id)}" class="h-7 px-2 rounded border border-[var(--np-border-strong)] text-[11px]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
              <button type="button" data-episode-new="${escapeHtml(s.id)}" class="h-7 px-2 rounded border border-[var(--np-primary)]/40 text-[11px] text-[var(--np-primary)]">+ ${t(lang, 'পর্ব', 'Episode')}</button>
              <button type="button" data-series-del="${escapeHtml(s.id)}" class="${btnDanger} h-7">×</button>
            </span>
          </div>
          ${
            s.episodes.length
              ? `<ul class="divide-y divide-[var(--np-border)] border-t border-[var(--np-border)] pt-1">
                  ${s.episodes
                    .map(
                      (ep) => `<li class="flex items-center justify-between gap-2 py-1.5 text-[11px]">
                        <span class="min-w-0"><span class="font-medium truncate">${escapeHtml(ep.title)}</span>
                          <span class="text-[var(--np-text-muted)] tabular-nums"> · ${Math.floor(ep.durationSec / 60)}:${String(ep.durationSec % 60).padStart(2, '0')}</span>
                          ${ep.audioUrl ? `<a href="${escapeHtml(ep.audioUrl)}" target="_blank" rel="noopener noreferrer" class="text-[var(--np-primary)] ml-1">♪</a>` : ''}
                        </span>
                        <button type="button" data-episode-del="${escapeHtml(s.id)}:${escapeHtml(ep.id)}" class="${btnDanger} h-6">×</button>
                      </li>`
                    )
                    .join('')}
                </ul>`
              : `<p class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'এখনো কোনো পর্ব নেই।', 'No episodes yet.')}</p>`
          }
        </div>`
      )
      .join('') || emptyState(t(lang, 'কোনো সিরিজ নেই।', 'No series yet.'))}
    ${panel(
      `${panelTitle(draft ? t(lang, 'সিরিজ সম্পাদনা', 'Edit series') : t(lang, 'নতুন সিরিজ', 'New series'))}
      <form id="cms-series-form" class="grid sm:grid-cols-2 gap-2.5" data-id="${escapeHtml(draft?.id ?? '')}">
        ${field(t(lang, 'শিরোনাম *', 'Title *'), `<input name="title" required value="${escapeHtml(draft?.title ?? '')}" class="${inputCls}" />`)}
        ${field(t(lang, 'ক্যাটাগরি', 'Category'), `<select name="category" class="${inputCls}">${cms.categories
          .map((c) => `<option value="${escapeHtml(c.name)}" ${draft?.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
          .join('')}</select>`)}
        <div class="sm:col-span-2">${field(t(lang, 'বর্ণনা', 'Description'), `<textarea name="description" rows="2" class="${areaCls}">${escapeHtml(draft?.description ?? '')}</textarea>`)}</div>
        ${field(t(lang, 'রঙের টোন', 'Accent tone'), `<input name="accent" value="${escapeHtml(draft?.accent ?? 'forest')}" class="${inputCls}" placeholder="forest / gold" />`)}
        <div class="sm:col-span-2 flex gap-2">
          <button type="submit" class="${btnPrimary}">${t(lang, 'সংরক্ষণ', 'Save')}</button>
          ${draft ? `<button type="button" data-series-cancel class="${btnGhost}">${t(lang, 'বাতিল', 'Cancel')}</button>` : ''}
        </div>
      </form>`
    )}
    ${
      episodeSeries
        ? panel(
            `${panelTitle(`${t(lang, 'নতুন পর্ব', 'New episode')} — ${escapeHtml(episodeSeries.title)}`)}
            <form id="cms-episode-form" class="grid sm:grid-cols-2 gap-2.5" data-series="${escapeHtml(episodeSeries.id)}">
              ${field(t(lang, 'পর্বের শিরোনাম *', 'Episode title *'), `<input name="title" required class="${inputCls}" />`)}
              ${field(t(lang, 'দৈর্ঘ্য (মিনিট)', 'Duration (minutes)'), `<input name="minutes" type="number" min="1" value="10" class="${inputCls}" />`)}
              ${field(t(lang, 'অডিও URL', 'Audio URL'), `<input name="audioUrl" class="${inputCls}" placeholder="https://…" />`)}
              ${field(t(lang, 'নোট', 'Notes'), `<input name="notes" class="${inputCls}" />`)}
              <div class="sm:col-span-2 flex gap-2">
                <button type="submit" class="${btnPrimary}">${t(lang, 'পর্ব যোগ করুন', 'Add episode')}</button>
                <button type="button" data-episode-cancel class="${btnGhost}">${t(lang, 'বাতিল', 'Cancel')}</button>
              </div>
            </form>`
          )
        : ''
    }
  </div>`;
}

export function renderPoems(lang: Language): string {
  const cms = getCmsConfig();
  const poem = cms.poems.find((p) => p.id === adminState.poemDraftId) ?? null;
  const pearl = cms.pearls.find((p) => p.id === adminState.pearlDraftId) ?? null;
  const statusOptions = (current: CmsEditorialStatus) =>
    (['draft', 'published', 'archived'] as const)
      .map(
        (s) =>
          `<option value="${s}" ${current === s ? 'selected' : ''}>${
            s === 'draft' ? t(lang, 'খসড়া', 'Draft') : s === 'published' ? t(lang, 'প্রকাশিত', 'Published') : t(lang, 'আর্কাইভ', 'Archived')
          }</option>`
      )
      .join('');

  return `<div class="grid gap-4 lg:grid-cols-2">
    ${panel(
      `${panelTitle(t(lang, 'কবিতা', 'Poems'), `<button type="button" data-poem-new class="${btnPrimary}">+ ${t(lang, 'নতুন', 'New')}</button>`)}
      <div class="space-y-2 mb-3">
        ${cms.poems
          .map(
            (p) => `<div class="rounded-lg border border-[var(--np-border)] p-2.5">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="text-xs font-semibold truncate">${escapeHtml(p.title)}</p>
                  <p class="text-[10px] text-[var(--np-text-muted)]">${escapeHtml(p.poet)} · ${escapeHtml(p.status)} · ${escapeHtml(p.updatedAt)}</p>
                </div>
                <span class="flex gap-1 shrink-0">
                  <button type="button" data-poem-edit="${escapeHtml(p.id)}" class="h-6 px-1.5 rounded border border-[var(--np-border-strong)] text-[10px]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                  <button type="button" data-poem-del="${escapeHtml(p.id)}" class="${btnDanger} h-6">×</button>
                </span>
              </div>
              <p class="text-[11px] text-[var(--np-text-secondary)] mt-1 whitespace-pre-line line-clamp-3">${escapeHtml(p.body)}</p>
            </div>`
          )
          .join('') || emptyState(t(lang, 'কোনো কবিতা নেই।', 'No poems yet.'))}
      </div>
      <form id="cms-poem-form" class="space-y-2 border-t border-[var(--np-border)] pt-3" data-id="${escapeHtml(poem?.id ?? '')}">
        ${field(t(lang, 'শিরোনাম *', 'Title *'), `<input name="title" required value="${escapeHtml(poem?.title ?? '')}" class="${inputCls}" />`)}
        <div class="grid grid-cols-2 gap-2">
          ${field(t(lang, 'কবি', 'Poet'), `<input name="poet" value="${escapeHtml(poem?.poet ?? '')}" class="${inputCls}" />`)}
          ${field(t(lang, 'অবস্থা', 'Status'), `<select name="status" class="${inputCls}">${statusOptions(poem?.status ?? 'draft')}</select>`)}
        </div>
        ${field(t(lang, 'কবিতার পাঠ', 'Body'), `<textarea name="body" rows="4" class="${areaCls}">${escapeHtml(poem?.body ?? '')}</textarea>`)}
        <button type="submit" class="${btnPrimary} w-full justify-center">${t(lang, 'সংরক্ষণ', 'Save')}</button>
      </form>`
    )}
    ${panel(
      `${panelTitle(t(lang, 'মুক্তা / প্রজ্ঞাবাণী', 'Pearls'), `<button type="button" data-pearl-new class="${btnPrimary}">+ ${t(lang, 'নতুন', 'New')}</button>`)}
      <div class="space-y-2 mb-3">
        ${cms.pearls
          .map(
            (p) => `<div class="rounded-lg border border-[var(--np-border)] p-2.5">
              <div class="flex items-start justify-between gap-2">
                <p class="text-[11px] text-[var(--np-text)] leading-relaxed">${escapeHtml(p.text)}</p>
                <span class="flex gap-1 shrink-0">
                  <button type="button" data-pearl-edit="${escapeHtml(p.id)}" class="h-6 px-1.5 rounded border border-[var(--np-border-strong)] text-[10px]">${t(lang, 'সম্পাদনা', 'Edit')}</button>
                  <button type="button" data-pearl-del="${escapeHtml(p.id)}" class="${btnDanger} h-6">×</button>
                </span>
              </div>
              <p class="text-[10px] text-[var(--np-gold)] mt-1">${escapeHtml(p.source)} · ${escapeHtml(p.status)}</p>
            </div>`
          )
          .join('') || emptyState(t(lang, 'কোনো মুক্তা নেই।', 'No pearls yet.'))}
      </div>
      <form id="cms-pearl-form" class="space-y-2 border-t border-[var(--np-border)] pt-3" data-id="${escapeHtml(pearl?.id ?? '')}">
        ${field(t(lang, 'বাণী *', 'Text *'), `<textarea name="text" rows="3" required class="${areaCls}">${escapeHtml(pearl?.text ?? '')}</textarea>`)}
        <div class="grid grid-cols-2 gap-2">
          ${field(t(lang, 'সূত্র', 'Source'), `<input name="source" value="${escapeHtml(pearl?.source ?? '')}" class="${inputCls}" />`)}
          ${field(t(lang, 'অবস্থা', 'Status'), `<select name="status" class="${inputCls}">${statusOptions(pearl?.status ?? 'draft')}</select>`)}
        </div>
        <button type="submit" class="${btnPrimary} w-full justify-center">${t(lang, 'সংরক্ষণ', 'Save')}</button>
      </form>`
    )}
  </div>`;
}

export function renderImport(lang: Language): string {
  const cms = getCmsConfig();
  return `<div class="grid gap-4 lg:grid-cols-3">
    <div class="lg:col-span-2">
      ${panel(
        `${panelTitle(t(lang, 'বাল্ক ইমপোর্ট (JSON)', 'Bulk import (JSON)'))}
        <p class="text-[11px] text-[var(--np-text-secondary)] mb-2">${t(
          lang,
          'অ্যারে অথবা { "posts": [...] } আকারে JSON দিন। প্রতিটি আইটেমে title বাধ্যতামূলক; status, contentType, quran ও hadith ফিল্ড ঐচ্ছিক।',
          'Paste an array or { "posts": [...] }. Each item requires a title; status, contentType, quran and hadith are optional.'
        )}</p>
        <textarea id="cms-import-json" rows="12" class="w-full p-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-[11px] font-mono" placeholder='[{"title":"সূরা ফাতিহার তাফসির","contentType":"quran","status":"published","quran":{"surahNumber":1,"ayahNumber":1}}]'></textarea>
        <div class="flex flex-wrap items-center gap-2 mt-2">
          <button type="button" data-import-json class="${btnPrimary}">${t(lang, 'ইমপোর্ট করুন', 'Import')}</button>
          <input id="cms-import-file" type="file" accept="application/json" class="text-[11px] text-[var(--np-text-secondary)] file:mr-2 file:h-8 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--np-surface-soft)] file:text-[11px] file:font-semibold" />
          <p id="cms-import-status" role="status" class="text-[11px] text-[var(--np-text-secondary)]"></p>
        </div>`
      )}
    </div>
    <div class="space-y-3">
      ${panel(
        `${panelTitle(t(lang, 'ইমপোর্ট নির্দেশিকা', 'Import rules'))}
        <ul class="space-y-1.5 text-[11px] text-[var(--np-text-secondary)] list-disc pl-4">
          <li>${t(lang, `ডিফল্ট অবস্থা: ${cms.cmsSettings.defaultImportStatus}`, `Default status: ${cms.cmsSettings.defaultImportStatus}`)}</li>
          <li>${t(lang, 'একই slug থাকলে আগের লেখা হালনাগাদ হয়।', 'Same slug updates the existing post.')}</li>
          <li>${t(lang, 'title ছাড়া আইটেম বাদ পড়ে।', 'Items without a title are skipped.')}</li>
          <li>${t(lang, 'ইমপোর্টের পর প্রতিটি আইটেম কার্যক্রম লগে যায়।', 'Every import is written to the activity log.')}</li>
        </ul>`
      )}
      ${panel(
        `${panelTitle(t(lang, 'সাম্প্রতিক ইমপোর্ট', 'Recent activity'))}
        <ul class="space-y-1.5 text-[11px] text-[var(--np-text-secondary)]">
          ${cms.activityLog
            .slice(0, 6)
            .map((a) => `<li class="flex items-center justify-between gap-2"><span class="truncate">${escapeHtml(a.text)}</span><span class="text-[10px] text-[var(--np-text-muted)] shrink-0">${escapeHtml(a.at)}</span></li>`)
            .join('')}
        </ul>`
      )}
    </div>
  </div>`;
}

export function mountLibrary(el: HTMLElement, lang: Language, refresh: () => void): () => void {
  const onClick = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('[data-cat-new]')) {
      adminState.categoryDraftId = null;
      refresh();
      return;
    }
    const catEdit = target.closest('[data-cat-edit]') as HTMLElement | null;
    if (catEdit?.dataset.catEdit) {
      adminState.categoryDraftId = catEdit.dataset.catEdit;
      refresh();
      return;
    }
    const catDel = target.closest('[data-cat-del]') as HTMLElement | null;
    if (catDel?.dataset.catDel) {
      deleteCmsCategory(catDel.dataset.catDel);
      adminState.categoryDraftId = null;
      showToast(t(lang, 'ক্যাটাগরি মুছে ফেলা হয়েছে।', 'Category deleted.'));
      refresh();
      return;
    }
    const tagDel = target.closest('[data-tag-del]') as HTMLElement | null;
    if (tagDel?.dataset.tagDel) {
      deleteCmsTag(tagDel.dataset.tagDel);
      refresh();
      return;
    }
    if (target.closest('[data-author-new]')) {
      adminState.authorDraftId = null;
      refresh();
      return;
    }
    const authorEdit = target.closest('[data-author-edit]') as HTMLElement | null;
    if (authorEdit?.dataset.authorEdit) {
      adminState.authorDraftId = authorEdit.dataset.authorEdit;
      refresh();
      return;
    }
    const authorDel = target.closest('[data-author-del]') as HTMLElement | null;
    if (authorDel?.dataset.authorDel) {
      deleteCmsAuthor(authorDel.dataset.authorDel);
      adminState.authorDraftId = null;
      showToast(t(lang, 'লেখক মুছে ফেলা হয়েছে।', 'Author deleted.'));
      refresh();
      return;
    }
    if (target.closest('[data-author-cancel]')) {
      adminState.authorDraftId = null;
      refresh();
      return;
    }
    if (target.closest('[data-series-new]')) {
      adminState.seriesDraftId = null;
      refresh();
      return;
    }
    const seriesEdit = target.closest('[data-series-edit]') as HTMLElement | null;
    if (seriesEdit?.dataset.seriesEdit) {
      adminState.seriesDraftId = seriesEdit.dataset.seriesEdit;
      refresh();
      return;
    }
    const seriesDel = target.closest('[data-series-del]') as HTMLElement | null;
    if (seriesDel?.dataset.seriesDel) {
      deleteCmsSeries(seriesDel.dataset.seriesDel);
      adminState.seriesDraftId = null;
      adminState.episodeSeriesId = null;
      showToast(t(lang, 'সিরিজ মুছে ফেলা হয়েছে।', 'Series deleted.'));
      refresh();
      return;
    }
    if (target.closest('[data-series-cancel]')) {
      adminState.seriesDraftId = null;
      refresh();
      return;
    }
    const episodeNew = target.closest('[data-episode-new]') as HTMLElement | null;
    if (episodeNew?.dataset.episodeNew) {
      adminState.episodeSeriesId = episodeNew.dataset.episodeNew;
      refresh();
      return;
    }
    if (target.closest('[data-episode-cancel]')) {
      adminState.episodeSeriesId = null;
      refresh();
      return;
    }
    const episodeDel = target.closest('[data-episode-del]') as HTMLElement | null;
    if (episodeDel?.dataset.episodeDel) {
      const [seriesId, episodeId] = episodeDel.dataset.episodeDel.split(':');
      deleteCmsEpisode(seriesId, episodeId);
      showToast(t(lang, 'পর্ব মুছে ফেলা হয়েছে।', 'Episode deleted.'));
      refresh();
      return;
    }
    if (target.closest('[data-poem-new]')) {
      adminState.poemDraftId = null;
      refresh();
      return;
    }
    const poemEdit = target.closest('[data-poem-edit]') as HTMLElement | null;
    if (poemEdit?.dataset.poemEdit) {
      adminState.poemDraftId = poemEdit.dataset.poemEdit;
      refresh();
      return;
    }
    const poemDel = target.closest('[data-poem-del]') as HTMLElement | null;
    if (poemDel?.dataset.poemDel) {
      deleteCmsPoem(poemDel.dataset.poemDel);
      adminState.poemDraftId = null;
      refresh();
      return;
    }
    if (target.closest('[data-pearl-new]')) {
      adminState.pearlDraftId = null;
      refresh();
      return;
    }
    const pearlEdit = target.closest('[data-pearl-edit]') as HTMLElement | null;
    if (pearlEdit?.dataset.pearlEdit) {
      adminState.pearlDraftId = pearlEdit.dataset.pearlEdit;
      refresh();
      return;
    }
    const pearlDel = target.closest('[data-pearl-del]') as HTMLElement | null;
    if (pearlDel?.dataset.pearlDel) {
      deleteCmsPearl(pearlDel.dataset.pearlDel);
      adminState.pearlDraftId = null;
      refresh();
      return;
    }
    if (target.closest('[data-import-json]')) {
      const raw = (el.querySelector('#cms-import-json') as HTMLTextAreaElement | null)?.value ?? '';
      const statusEl = el.querySelector('#cms-import-status');
      if (!raw.trim()) {
        if (statusEl) statusEl.textContent = t(lang, 'JSON খালি।', 'JSON is empty.');
        return;
      }
      const result = importCmsPostsJson(raw);
      if (statusEl) {
        statusEl.textContent = result.ok
          ? t(lang, `${result.imported}টি যুক্ত/হালনাগাদ, ${result.skipped}টি বাদ`, `${result.imported} imported/updated, ${result.skipped} skipped`)
          : t(lang, `ইমপোর্ট ব্যর্থ: ${result.error}`, `Import failed: ${result.error}`);
      }
      if (result.ok) showToast(t(lang, 'বাল্ক ইমপোর্ট সম্পন্ন।', 'Bulk import complete.'));
      return;
    }
  };

  const onSubmit = (event: Event) => {
    const form = event.target as HTMLFormElement | null;
    if (!form) return;
    const data = new FormData(form);
    const id = (form.dataset.id ?? '') || '';

    if (form.id === 'cms-category-form') {
      event.preventDefault();
      const name = String(data.get('name') ?? '').trim();
      if (!name) return;
      saveCmsCategory({
        id: id || `cat-${Date.now()}`,
        name,
        slug: slugify(String(data.get('slug') ?? '') || name),
        description: String(data.get('description') ?? '').trim(),
        accent: String(data.get('accent') ?? '#1A4D2E'),
      });
      adminState.categoryDraftId = null;
      showToast(t(lang, 'ক্যাটাগরি সংরক্ষিত হয়েছে।', 'Category saved.'));
      refresh();
      return;
    }

    if (form.id === 'cms-tag-form') {
      event.preventDefault();
      const tag = String(data.get('tag') ?? '').trim();
      if (!tag) return;
      addCmsTag(tag);
      refresh();
      return;
    }

    if (form.id === 'cms-author-form') {
      event.preventDefault();
      const name = String(data.get('name') ?? '').trim();
      if (!name) return;
      const author: CmsAuthor = {
        id: id || `author-${Date.now()}`,
        name,
        role: String(data.get('role') ?? '').trim() || 'লেখক',
        bio: String(data.get('bio') ?? '').trim(),
        email: String(data.get('email') ?? '').trim() || undefined,
        initials: String(data.get('initials') ?? '').trim() || name.slice(0, 1),
        accent: String(data.get('accent') ?? '#1A4D2E'),
        cmsRole: (String(data.get('cmsRole') ?? 'author') as CmsAuthor['cmsRole']) ?? 'author',
      };
      saveCmsAuthor(author);
      adminState.authorDraftId = null;
      showToast(t(lang, 'লেখক সংরক্ষিত হয়েছে।', 'Author saved.'));
      refresh();
      return;
    }

    if (form.id === 'cms-series-form') {
      event.preventDefault();
      const title = String(data.get('title') ?? '').trim();
      if (!title) return;
      const existing = getCmsConfig().series.find((s) => s.id === id);
      const series: CmsSeries = {
        id: id || `series-${Date.now()}`,
        title,
        description: String(data.get('description') ?? '').trim(),
        category: String(data.get('category') ?? '').trim() || 'কুরআন',
        accent: String(data.get('accent') ?? 'forest'),
        episodes: existing?.episodes ?? [],
      };
      saveCmsSeries(series);
      adminState.seriesDraftId = null;
      showToast(t(lang, 'সিরিজ সংরক্ষিত হয়েছে।', 'Series saved.'));
      refresh();
      return;
    }

    if (form.id === 'cms-episode-form') {
      event.preventDefault();
      const seriesId = form.dataset.series ?? '';
      const title = String(data.get('title') ?? '').trim();
      if (!seriesId || !title) return;
      const minutes = Number(data.get('minutes')) || 10;
      const episode: CmsEpisode = {
        id: `ep-${Date.now()}`,
        title,
        durationSec: Math.max(60, Math.round(minutes * 60)),
        audioUrl: String(data.get('audioUrl') ?? '').trim() || undefined,
        notes: String(data.get('notes') ?? '').trim() || undefined,
      };
      saveCmsEpisode(seriesId, episode);
      adminState.episodeSeriesId = null;
      showToast(t(lang, 'পর্ব যুক্ত হয়েছে।', 'Episode added.'));
      refresh();
      return;
    }

    if (form.id === 'cms-poem-form') {
      event.preventDefault();
      const title = String(data.get('title') ?? '').trim();
      if (!title) return;
      const poem: CmsPoem = {
        id: id || `poem-${Date.now()}`,
        title,
        poet: String(data.get('poet') ?? '').trim() || 'নূরপথ কবি',
        body: String(data.get('body') ?? '').trim(),
        status: String(data.get('status') ?? 'draft') as CmsEditorialStatus,
        updatedAt: todayISO(),
      };
      saveCmsPoem(poem);
      adminState.poemDraftId = null;
      showToast(t(lang, 'কবিতা সংরক্ষিত হয়েছে।', 'Poem saved.'));
      refresh();
      return;
    }

    if (form.id === 'cms-pearl-form') {
      event.preventDefault();
      const text = String(data.get('text') ?? '').trim();
      if (!text) return;
      const pearl: CmsPearl = {
        id: id || `pearl-${Date.now()}`,
        text,
        source: String(data.get('source') ?? '').trim(),
        status: String(data.get('status') ?? 'draft') as CmsEditorialStatus,
        updatedAt: todayISO(),
      };
      saveCmsPearl(pearl);
      adminState.pearlDraftId = null;
      showToast(t(lang, 'মুক্তা সংরক্ষিত হয়েছে।', 'Pearl saved.'));
      refresh();
      return;
    }
  };

  const onChange = async (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target?.matches('#cms-import-file')) return;
    const input = target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const result = importCmsPostsJson(raw);
    const statusEl = el.querySelector('#cms-import-status');
    if (statusEl) {
      statusEl.textContent = result.ok
        ? t(lang, `${result.imported}টি যুক্ত/হালনাগাদ, ${result.skipped}টি বাদ`, `${result.imported} imported/updated, ${result.skipped} skipped`)
        : t(lang, `ইমপোর্ট ব্যর্থ: ${result.error}`, `Import failed: ${result.error}`);
    }
    if (result.ok) showToast(t(lang, 'ফাইল থেকে ইমপোর্ট সম্পন্ন।', 'Imported from file.'));
  };

  el.addEventListener('click', onClick);
  el.addEventListener('submit', onSubmit);
  el.addEventListener('change', onChange);
  return () => {
    el.removeEventListener('click', onClick);
    el.removeEventListener('submit', onSubmit);
    el.removeEventListener('change', onChange);
  };
}
