import {
  deleteCmsComment,
  deleteCmsMessage,
  getCmsConfig,
  moderateCmsComment,
  saveCmsPost,
  setCmsMessageStatus,
  type CmsCommentStatus,
  type CmsMessageStatus,
  type CmsPost,
} from '../core/cmsStore';
import { escapeHtml, t } from '../core/i18n';
import { todayISO } from '../core/calculations';
import { showToast } from '../components/toast';
import type { Language } from '../types';
import { adminState, CONTENT_SECTIONS } from './state';
import { areaCls, bnNum, btnDanger, btnGhost, btnPrimary, emptyState, field, inputCls, panel, panelTitle, statusPill } from './ui';
import { CMS_STATUS_LABELS } from '../core/cmsStore';
import { adminIcon, sectionIcon } from './icons';

const n = (value: number, lang: Language) => bnNum(value, lang === 'bn' ? 'bn' : 'en');

export function renderOverview(lang: Language): string {
  const cms = getCmsConfig();
  const active = cms.posts.filter((p) => p.status !== 'trash');
  const count = (status: string) => active.filter((p) => p.status === status).length;
  const totalViews = active.reduce((sum, p) => sum + (p.views ?? 0), 0);

  const kpis: Array<{ label: string; value: number; go: string }> = [
    { label: t(lang, 'প্রকাশিত লেখা', 'Published'), value: count('published'), go: 'published' },
    { label: t(lang, 'খসড়া (Drafts)', 'Drafts'), value: count('draft'), go: 'drafts' },
    { label: t(lang, 'শিডিউলড পোস্ট', 'Scheduled'), value: count('scheduled'), go: 'scheduled' },
    { label: t(lang, 'পর্যালোচনায়', 'In review'), value: count('review'), go: 'pending' },
    { label: t(lang, 'মোট কবিতা', 'Poems'), value: cms.poems.length, go: 'poems' },
    { label: t(lang, 'অডিও সিরিজ', 'Audio series'), value: cms.series.length, go: 'series' },
    { label: t(lang, 'মিডিয়া ফাইল', 'Media files'), value: cms.media.length, go: 'media' },
    { label: t(lang, 'মোট লেখক', 'Authors'), value: cms.authors.length, go: 'authors' },
  ];

  const topCategory = cms.categories
    .map((cat) => ({ name: cat.name, total: active.filter((p) => p.category === cat.name).length }))
    .sort((a, b) => b.total - a.total)[0];
  const avgViews = active.length ? Math.round(totalViews / active.length) : 0;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = active.filter((p) => {
    const when = new Date(p.updatedAt).getTime();
    return Number.isFinite(when) && when >= weekAgo;
  }).length;

  return `<div class="space-y-4">
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
      ${kpis
        .map(
          (kpi) => `<button type="button" data-goto="${kpi.go}" class="text-left rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)] p-3.5 hover:border-[var(--np-primary)]/50 hover:bg-[var(--np-surface-soft)]/60 transition-colors flex items-start justify-between gap-2">
            <span class="min-w-0">
              <span class="block text-[11px] text-[var(--np-text-muted)] truncate">${kpi.label}</span>
              <span class="block mt-1 text-2xl font-bold tabular-nums text-[var(--np-text)]">${n(kpi.value, lang)}</span>
            </span>
            <span class="h-7 w-7 shrink-0 rounded-lg bg-[var(--np-primary-soft)] text-[var(--np-primary)] inline-flex items-center justify-center">${sectionIcon(kpi.go, 15)}</span>
          </button>`
        )
        .join('')}
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      ${panel(
        `${panelTitle(`<span class="inline-flex items-center gap-1.5">${adminIcon('pen')}${t(lang, 'কুইক ড্রাফট', 'Quick draft')}</span>`)}
        <form id="cms-quick-draft" class="space-y-2">
          ${field(t(lang, 'শিরোনাম', 'Title'), `<input name="title" placeholder="${t(lang, 'নতুন লেখার শিরোনাম', 'Draft title')}" class="${inputCls}" />`)}
          ${field(t(lang, 'নোট', 'Note'), `<textarea name="note" rows="3" placeholder="${t(lang, 'মূল ভাবনা লিখে রাখুন…', 'Jot the idea down…')}" class="${areaCls}"></textarea>`)}
          <button type="submit" class="${btnPrimary} w-full justify-center">${t(lang, 'খসড়া সংরক্ষণ', 'Save draft')}</button>
        </form>`
      )}
      ${panel(
        `${panelTitle(`<span class="inline-flex items-center gap-1.5">${adminIcon('chart')}${t(lang, 'সাইট পরিসংখ্যান', 'Editorial health')}</span>`)}
        <ul class="space-y-2 text-xs">
          <li class="flex items-center justify-between"><span class="text-[var(--np-text-muted)]">${t(lang, 'মোট পাঠ (views)', 'Total views')}</span><span class="font-semibold tabular-nums">${n(totalViews, lang)}</span></li>
          <li class="flex items-center justify-between"><span class="text-[var(--np-text-muted)]">${t(lang, 'গড় পাঠ / লেখা', 'Average views')}</span><span class="font-semibold tabular-nums">${n(avgViews, lang)}</span></li>
          <li class="flex items-center justify-between"><span class="text-[var(--np-text-muted)]">${t(lang, 'গত ৭ দিনে সম্পাদিত', 'Edited last 7 days')}</span><span class="font-semibold tabular-nums">${n(thisWeek, lang)}</span></li>
          <li class="flex items-center justify-between"><span class="text-[var(--np-text-muted)]">${t(lang, 'শীর্ষ ক্যাটাগরি', 'Top category')}</span><span class="font-semibold">${escapeHtml(topCategory?.name ?? '—')} (${n(topCategory?.total ?? 0, lang)})</span></li>
          <li class="flex items-center justify-between"><span class="text-[var(--np-text-muted)]">${t(lang, 'মন্তব্য অপেক্ষমাণ', 'Pending comments')}</span><span class="font-semibold tabular-nums">${n(cms.comments.filter((c) => c.status === 'pending').length, lang)}</span></li>
          <li class="flex items-center justify-between"><span class="text-[var(--np-text-muted)]">${t(lang, 'নতুন বার্তা', 'New messages')}</span><span class="font-semibold tabular-nums">${n(cms.messages.filter((m) => m.status === 'new').length, lang)}</span></li>
        </ul>`
      )}
      ${panel(
        `${panelTitle(`<span class="inline-flex items-center gap-1.5">${adminIcon('clock')}${t(lang, 'সাম্প্রতিক কার্যক্রম', 'Activity log')}</span>`)}
        <ul class="space-y-1.5 text-[11px] text-[var(--np-text-secondary)] max-h-52 overflow-y-auto">
          ${cms.activityLog
            .slice(0, 10)
            .map((a) => `<li class="flex items-center justify-between gap-2"><span class="truncate">${escapeHtml(a.text)}</span><span class="text-[10px] text-[var(--np-text-muted)] shrink-0 tabular-nums">${escapeHtml(a.at)}</span></li>`)
            .join('') || emptyState(t(lang, 'কোনো কার্যক্রম নেই।', 'No activity yet.'))}
        </ul>`
      )}
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      ${panel(
        `${panelTitle(`<span class="inline-flex items-center gap-1.5">${adminIcon('file')}${t(lang, 'সর্বশেষ সম্পাদিত ও প্রকাশিত', 'Recently edited')}</span>`)}
        <div class="space-y-2">
          ${active
            .slice(0, 5)
            .map(
              (p) => `<div class="flex items-center justify-between gap-2 border-b border-[var(--np-border)] pb-1.5 last:border-0 last:pb-0">
                <div class="min-w-0">
                  <button type="button" data-edit-post="${escapeHtml(p.id)}" class="block text-left text-[11px] font-semibold truncate hover:text-[var(--np-primary)] hover:underline">${escapeHtml(p.title)}</button>
                  <span class="text-[10px] text-[var(--np-text-muted)]">${escapeHtml(p.author)} · ${escapeHtml(p.category)}</span>
                </div>
                ${statusPill(p.status, CMS_STATUS_LABELS[p.status] ?? p.status)}
              </div>`
            )
            .join('') || emptyState(t(lang, 'কোনো লেখা নেই।', 'No posts yet.'))}
        </div>`
      )}
      ${panel(
        `${panelTitle(`<span class="inline-flex items-center gap-1.5">${adminIcon('star')}${t(lang, 'সর্বাধিক পঠিত', 'Most read')}</span>`)}
        <div class="space-y-2">
          ${[...active]
            .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
            .slice(0, 5)
            .map(
              (p) => `<div class="flex items-center justify-between gap-2 border-b border-[var(--np-border)] pb-1.5 last:border-0 last:pb-0">
                <button type="button" data-edit-post="${escapeHtml(p.id)}" class="text-left text-[11px] font-medium truncate hover:underline">${escapeHtml(p.title)}</button>
                <span class="text-[11px] font-semibold tabular-nums text-[var(--np-primary)] shrink-0">${n(p.views ?? 0, lang)}</span>
              </div>`
            )
            .join('') || emptyState(t(lang, 'কোনো তথ্য নেই।', 'No data yet.'))}
        </div>`
      )}
      ${panel(
        `${panelTitle(
          `<span class="inline-flex items-center gap-1.5">${adminIcon('message')}${t(lang, 'সাম্প্রতিক মন্তব্য', 'Recent comments')}</span>`,
          `<button type="button" data-goto="comments" class="text-[10px] font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'সব দেখুন', 'View all')}</button>`
        )}
        ${
          cms.comments.length === 0
            ? emptyState(t(lang, 'এখনো কোনো মতামত নেই।', 'No comments yet.'))
            : `<div class="space-y-2">
                ${cms.comments
                  .slice(0, 4)
                  .map(
                    (c) => `<div class="rounded-lg border border-[var(--np-border)] p-2 text-[11px]">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-semibold truncate">${escapeHtml(c.authorName)}</span>
                        <span class="text-[10px] text-[var(--np-text-muted)]">${escapeHtml(c.createdAt)}</span>
                      </div>
                      <p class="text-[var(--np-text-secondary)] line-clamp-2 mt-0.5">${escapeHtml(c.body)}</p>
                      ${
                        c.status !== 'approved'
                          ? `<button type="button" data-comment-approve="${escapeHtml(c.id)}" class="mt-1 h-6 px-2 rounded np-btn-primary text-[10px] font-semibold">${t(lang, 'অনুমোদন', 'Approve')}</button>`
                          : ''
                      }
                    </div>`
                  )
                  .join('')}
              </div>`
        }`
      )}
    </div>
  </div>`;
}

export function renderAnalytics(lang: Language): string {
  const cms = getCmsConfig();
  const active = cms.posts.filter((p) => p.status !== 'trash');
  const totalViews = active.reduce((sum, p) => sum + (p.views ?? 0), 0);
  const byCategory = cms.categories.map((cat) => ({
    name: cat.name,
    total: active.filter((p) => p.category === cat.name).length,
    views: active.filter((p) => p.category === cat.name).reduce((s, p) => s + (p.views ?? 0), 0),
  }));
  const maxCat = Math.max(1, ...byCategory.map((c) => c.total));

  const statuses = ['published', 'draft', 'scheduled', 'review', 'archived', 'trash'] as const;
  const statusCounts = statuses.map((s) => ({ status: s, total: cms.posts.filter((p) => p.status === s).length }));
  const maxStatus = Math.max(1, ...statusCounts.map((s) => s.total));

  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = Date.now() - i * 7 * 24 * 60 * 60 * 1000;
    const start = end - 7 * 24 * 60 * 60 * 1000;
    const total = cms.posts.filter((p) => {
      const when = new Date(p.updatedAt).getTime();
      return Number.isFinite(when) && when > start && when <= end;
    }).length;
    return { label: i === 0 ? t(lang, 'এই সপ্তাহ', 'This week') : `-${i}w`, total };
  }).reverse();
  const maxWeek = Math.max(1, ...weeks.map((w) => w.total));

  return `<div class="space-y-4">
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
      ${[
        { label: t(lang, 'মোট লেখা', 'Total posts'), value: active.length },
        { label: t(lang, 'মোট পাঠ', 'Total views'), value: totalViews },
        { label: t(lang, 'অনুমোদিত মন্তব্য', 'Approved comments'), value: cms.comments.filter((c) => c.status === 'approved').length },
        { label: t(lang, 'মিডিয়া ফাইল', 'Media assets'), value: cms.media.length },
      ]
        .map(
          (k) => `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)] p-3.5">
            <span class="block text-[11px] text-[var(--np-text-muted)]">${k.label}</span>
            <span class="block mt-1 text-2xl font-bold tabular-nums">${n(k.value, lang)}</span>
          </div>`
        )
        .join('')}
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      ${panel(
        `${panelTitle(t(lang, 'ক্যাটাগরি অনুযায়ী লেখা', 'Posts by category'))}
        <div class="space-y-2">
          ${byCategory
            .map(
              (c) => `<div>
                <div class="flex items-center justify-between text-[11px] mb-0.5">
                  <span class="text-[var(--np-text-secondary)]">${escapeHtml(c.name)}</span>
                  <span class="tabular-nums text-[var(--np-text-muted)]">${n(c.total, lang)} · ${n(c.views, lang)} ${t(lang, 'পাঠ', 'views')}</span>
                </div>
                <div class="h-2 rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
                  <div class="h-full bg-[var(--np-primary)]" style="width:${Math.round((c.total / maxCat) * 100)}%"></div>
                </div>
              </div>`
            )
            .join('')}
        </div>`
      )}
      ${panel(
        `${panelTitle(t(lang, 'অবস্থা অনুযায়ী বণ্টন', 'Status distribution'))}
        <div class="space-y-2">
          ${statusCounts
            .map(
              (s) => `<div>
                <div class="flex items-center justify-between text-[11px] mb-0.5">
                  <span class="text-[var(--np-text-secondary)]">${CMS_STATUS_LABELS[s.status]}</span>
                  <span class="tabular-nums text-[var(--np-text-muted)]">${n(s.total, lang)}</span>
                </div>
                <div class="h-2 rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
                  <div class="h-full bg-[var(--np-gold)]" style="width:${Math.round((s.total / maxStatus) * 100)}%"></div>
                </div>
              </div>`
            )
            .join('')}
        </div>`
      )}
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      ${panel(
        `${panelTitle(t(lang, 'সাপ্তাহিক সম্পাদনা', 'Weekly editing'))}
        <div class="flex items-end gap-2">
          ${weeks
            .map(
              (w) => `<div class="flex-1 flex flex-col items-center gap-1">
                <span class="text-[9px] font-semibold tabular-nums text-[var(--np-text-secondary)]">${n(w.total, lang)}</span>
                <div class="w-full h-24 flex items-end">
                  <div class="w-full rounded-t bg-[var(--np-primary)]/80" style="height:${Math.max(4, Math.round((w.total / maxWeek) * 100))}%"></div>
                </div>
                <span class="text-[9px] text-[var(--np-text-muted)]">${escapeHtml(w.label)}</span>
              </div>`
            )
            .join('')}
        </div>`
      )}
      ${panel(
        `${panelTitle(t(lang, 'শীর্ষ ১০ সর্বাধিক পঠিত', 'Top 10 most read'))}
        <ol class="space-y-1.5 text-[11px]">
          ${[...active]
            .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
            .slice(0, 10)
            .map(
              (p, i) => `<li class="flex items-center justify-between gap-2">
                <span class="truncate"><span class="text-[var(--np-text-muted)] tabular-nums mr-1.5">${n(i + 1, lang)}.</span>${escapeHtml(p.title)}</span>
                <span class="tabular-nums font-semibold text-[var(--np-primary)] shrink-0">${n(p.views ?? 0, lang)}</span>
              </li>`
            )
            .join('')}
        </ol>`
      )}
    </div>
  </div>`;
}

function monthGrid(monthKey: string, lang: Language): string {
  const [yearRaw, monthRaw] = monthKey.split('-').map(Number);
  const year = Number.isFinite(yearRaw) ? yearRaw : new Date().getFullYear();
  const month = Number.isFinite(monthRaw) ? monthRaw - 1 : new Date().getMonth();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = first.getDay();
  const cms = getCmsConfig();
  const monthLabel = first.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'long', year: 'numeric' });
  const weekdays =
    lang === 'bn' ? ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const cells: string[] = [];
  for (let i = 0; i < startWeekday; i += 1) cells.push('<div class="min-h-[74px] rounded-lg bg-[var(--np-surface-soft)]/30"></div>');
  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayPosts = cms.posts.filter((p) => (p.publishAt ?? p.updatedAt ?? '').slice(0, 10) === iso && p.status !== 'trash');
    const isToday = iso === todayISO();
    cells.push(`<div class="min-h-[74px] rounded-lg border ${isToday ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]/40' : 'border-[var(--np-border)] bg-[var(--np-surface)]'} p-1.5 flex flex-col gap-1">
      <div class="flex items-center justify-between">
        <span class="text-[10px] font-semibold tabular-nums ${isToday ? 'text-[var(--np-primary)]' : 'text-[var(--np-text-muted)]'}">${n(day, lang)}</span>
        <button type="button" data-cal-create="${iso}" class="h-4 w-4 rounded text-[10px] leading-none text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)]" title="${t(lang, 'শিডিউল তৈরি', 'Schedule post')}">+</button>
      </div>
      ${dayPosts
        .slice(0, 2)
        .map(
          (p) => `<button type="button" data-edit-post="${escapeHtml(p.id)}" class="text-left text-[9px] leading-tight truncate rounded px-1 py-0.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)]" title="${escapeHtml(p.title)}">${escapeHtml(p.title)}</button>`
        )
        .join('')}
      ${dayPosts.length > 2 ? `<span class="text-[9px] text-[var(--np-text-muted)]">+${n(dayPosts.length - 2, lang)}</span>` : ''}
    </div>`);
  }

  return `${panel(
    `<div class="flex items-center justify-between gap-2 mb-3">
      <button type="button" data-cal-shift="-1" class="${btnGhost} h-8">‹</button>
      <div class="text-center">
        <p class="text-sm font-bold">${escapeHtml(monthLabel)}</p>
        <p class="text-[10px] text-[var(--np-text-muted)]">${escapeHtml(getCmsConfig().cmsSettings.defaultTimezone)}</p>
      </div>
      <button type="button" data-cal-shift="1" class="${btnGhost} h-8">›</button>
    </div>
    <div class="grid grid-cols-7 gap-1 mb-1">
      ${weekdays.map((w) => `<span class="text-center text-[10px] font-semibold text-[var(--np-text-muted)]">${w}</span>`).join('')}
    </div>
    <div class="grid grid-cols-7 gap-1">${cells.join('')}</div>`
  )}`;
}

export function renderCalendar(lang: Language): string {
  return `<div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'দিনে ক্লিক করে শিডিউল তৈরি করুন, লেখার নামে ক্লিক করে সম্পাদনা করুন।', 'Click a day to schedule, click a title to edit.')}</p>
      <button type="button" data-cal-today class="${btnGhost} h-8">${t(lang, 'আজকের মাস', 'This month')}</button>
    </div>
    ${monthGrid(adminState.calendarMonth, lang)}
  </div>`;
}

export function renderComments(lang: Language): string {
  const cms = getCmsConfig();
  const filters: Array<{ id: 'all' | CmsCommentStatus; label: string }> = [
    { id: 'all', label: t(lang, 'সব', 'All') },
    { id: 'pending', label: t(lang, 'অপেক্ষমাণ', 'Pending') },
    { id: 'approved', label: t(lang, 'অনুমোদিত', 'Approved') },
    { id: 'flagged', label: t(lang, 'ফ্ল্যাগড', 'Flagged') },
  ];
  const list = cms.comments.filter((c) => adminState.commentFilter === 'all' || c.status === adminState.commentFilter);

  return `<div class="space-y-3">
    <div class="flex flex-wrap gap-1.5">
      ${filters
        .map(
          (f) => `<button type="button" data-comment-filter="${f.id}" class="h-8 px-3 rounded-lg border text-[11px] font-semibold ${
            adminState.commentFilter === f.id ? 'np-btn-primary' : 'border-[var(--np-border-strong)] text-[var(--np-text-secondary)]'
          }">${f.label}</button>`
        )
        .join('')}
    </div>
    ${panel(
      list.length === 0
        ? emptyState(t(lang, 'কোনো মন্তব্য নেই।', 'No comments.'))
        : `<div class="space-y-2">
            ${list
              .map(
                (c) => `<div class="rounded-lg border border-[var(--np-border)] p-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="min-w-0">
                      <p class="text-xs font-semibold">${escapeHtml(c.authorName)} <span class="text-[10px] font-normal text-[var(--np-text-muted)]">· ${escapeHtml(c.createdAt)}</span></p>
                      <p class="text-[10px] text-[var(--np-primary)] truncate">${escapeHtml(c.postTitle)}</p>
                    </div>
                    <span class="flex items-center gap-1 shrink-0">
                      <span class="rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        c.status === 'approved'
                          ? 'bg-[var(--np-success-soft)] text-[var(--np-success)]'
                          : c.status === 'flagged'
                            ? 'bg-[var(--np-danger-soft)] text-[var(--np-danger)]'
                            : 'bg-[var(--np-gold-soft)] text-[var(--np-gold)]'
                      }">${c.status === 'approved' ? t(lang, 'অনুমোদিত', 'Approved') : c.status === 'flagged' ? t(lang, 'ফ্ল্যাগড', 'Flagged') : t(lang, 'অপেক্ষমাণ', 'Pending')}</span>
                      ${c.status !== 'approved' ? `<button type="button" data-comment-approve="${escapeHtml(c.id)}" class="h-6 px-2 rounded border border-[var(--np-primary)]/40 text-[10px] font-semibold text-[var(--np-primary)]">${t(lang, 'অনুমোদন', 'Approve')}</button>` : ''}
                      ${c.status !== 'flagged' ? `<button type="button" data-comment-flag="${escapeHtml(c.id)}" class="h-6 px-2 rounded border border-[var(--np-border-strong)] text-[10px]">${t(lang, 'ফ্ল্যাগ', 'Flag')}</button>` : ''}
                      <button type="button" data-comment-del="${escapeHtml(c.id)}" class="${btnDanger} h-6">×</button>
                    </span>
                  </div>
                  <p class="text-[11px] text-[var(--np-text-secondary)] mt-1.5">${escapeHtml(c.body)}</p>
                </div>`
              )
              .join('')}
          </div>`
    )}
  </div>`;
}

export function renderMessages(lang: Language): string {
  const cms = getCmsConfig();
  const filters: Array<{ id: 'all' | CmsMessageStatus; label: string }> = [
    { id: 'all', label: t(lang, 'সব', 'All') },
    { id: 'new', label: t(lang, 'নতুন', 'New') },
    { id: 'read', label: t(lang, 'পঠিত', 'Read') },
    { id: 'replied', label: t(lang, 'উত্তর দেওয়া', 'Replied') },
  ];
  const list = cms.messages.filter((m) => adminState.messageFilter === 'all' || m.status === adminState.messageFilter);

  return `<div class="space-y-3">
    <div class="flex flex-wrap gap-1.5">
      ${filters
        .map(
          (f) => `<button type="button" data-message-filter="${f.id}" class="h-8 px-3 rounded-lg border text-[11px] font-semibold ${
            adminState.messageFilter === f.id ? 'np-btn-primary' : 'border-[var(--np-border-strong)] text-[var(--np-text-secondary)]'
          }">${f.label}</button>`
        )
        .join('')}
    </div>
    ${panel(
      list.length === 0
        ? emptyState(t(lang, 'কোনো বার্তা নেই।', 'No messages.'))
        : `<div class="divide-y divide-[var(--np-border)]">
            ${list
              .map(
                (m) => `<div class="py-2.5 first:pt-0 last:pb-0">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="min-w-0">
                      <p class="text-xs font-semibold">${escapeHtml(m.subject)}</p>
                      <p class="text-[10px] text-[var(--np-text-muted)]">${escapeHtml(m.name)} · ${escapeHtml(m.email)} · ${escapeHtml(m.createdAt)}</p>
                    </div>
                    <span class="flex items-center gap-1 shrink-0">
                      <span class="rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        m.status === 'new' ? 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]' : 'bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]'
                      }">${m.status === 'new' ? t(lang, 'নতুন', 'New') : m.status === 'read' ? t(lang, 'পঠিত', 'Read') : t(lang, 'উত্তর দেওয়া', 'Replied')}</span>
                      ${m.status === 'new' ? `<button type="button" data-message-read="${escapeHtml(m.id)}" class="h-6 px-2 rounded border border-[var(--np-border-strong)] text-[10px]">${t(lang, 'পঠিত', 'Mark read')}</button>` : ''}
                      <a href="mailto:${escapeHtml(m.email)}?subject=Re:%20${encodeURIComponent(m.subject)}" data-message-reply="${escapeHtml(m.id)}" class="h-6 px-2 inline-flex items-center rounded border border-[var(--np-primary)]/40 text-[10px] font-semibold text-[var(--np-primary)]">${t(lang, 'উত্তর', 'Reply')}</a>
                      <button type="button" data-message-del="${escapeHtml(m.id)}" class="${btnDanger} h-6">×</button>
                    </span>
                  </div>
                  <p class="text-[11px] text-[var(--np-text-secondary)] mt-1">${escapeHtml(m.body)}</p>
                </div>`
              )
              .join('')}
          </div>`
    )}
  </div>`;
}

export function mountInsights(el: HTMLElement, lang: Language, refresh: () => void, go: (section: string) => void): () => void {
  const onClick = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const goto = target.closest('[data-goto]') as HTMLElement | null;
    if (goto?.dataset.goto) {
      go(goto.dataset.goto);
      return;
    }

    const approve = target.closest('[data-comment-approve]') as HTMLElement | null;
    if (approve?.dataset.commentApprove) {
      moderateCmsComment(approve.dataset.commentApprove, 'approved');
      showToast(t(lang, 'মন্তব্য অনুমোদিত হয়েছে।', 'Comment approved.'));
      refresh();
      return;
    }
    const flag = target.closest('[data-comment-flag]') as HTMLElement | null;
    if (flag?.dataset.commentFlag) {
      moderateCmsComment(flag.dataset.commentFlag, 'flagged');
      refresh();
      return;
    }
    const commentDel = target.closest('[data-comment-del]') as HTMLElement | null;
    if (commentDel?.dataset.commentDel) {
      deleteCmsComment(commentDel.dataset.commentDel);
      refresh();
      return;
    }
    const commentFilter = target.closest('[data-comment-filter]') as HTMLElement | null;
    if (commentFilter?.dataset.commentFilter) {
      adminState.commentFilter = commentFilter.dataset.commentFilter as typeof adminState.commentFilter;
      refresh();
      return;
    }
    const messageFilter = target.closest('[data-message-filter]') as HTMLElement | null;
    if (messageFilter?.dataset.messageFilter) {
      adminState.messageFilter = messageFilter.dataset.messageFilter as typeof adminState.messageFilter;
      refresh();
      return;
    }
    const markRead = target.closest('[data-message-read]') as HTMLElement | null;
    if (markRead?.dataset.messageRead) {
      setCmsMessageStatus(markRead.dataset.messageRead, 'read');
      refresh();
      return;
    }
    const reply = target.closest('[data-message-reply]') as HTMLElement | null;
    if (reply?.dataset.messageReply) {
      setCmsMessageStatus(reply.dataset.messageReply, 'replied');
      return;
    }
    const messageDel = target.closest('[data-message-del]') as HTMLElement | null;
    if (messageDel?.dataset.messageDel) {
      deleteCmsMessage(messageDel.dataset.messageDel);
      refresh();
      return;
    }

    const shift = target.closest('[data-cal-shift]') as HTMLElement | null;
    if (shift?.dataset.calShift) {
      const [year, month] = adminState.calendarMonth.split('-').map(Number);
      const next = new Date(year, month - 1 + Number(shift.dataset.calShift), 1);
      adminState.calendarMonth = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
      refresh();
      return;
    }
    if (target.closest('[data-cal-today]')) {
      adminState.calendarMonth = new Date().toISOString().slice(0, 7);
      refresh();
      return;
    }
    const create = target.closest('[data-cal-create]') as HTMLElement | null;
    if (create?.dataset.calCreate) {
      adminState.editingId = null;
      adminState.editorPresetIso = `${create.dataset.calCreate}T09:00`;
      adminState.section = 'editor';
      refresh();
      return;
    }
  };

  const onSubmit = (event: Event) => {
    const form = event.target as HTMLFormElement | null;
    if (form?.id !== 'cms-quick-draft') return;
    event.preventDefault();
    const data = new FormData(form);
    const title = String(data.get('title') ?? '').trim();
    if (!title) return;
    const note = String(data.get('note') ?? '').trim();
    const cms = getCmsConfig();
    const draft: CmsPost = {
      id: `post-${Date.now()}`,
      title,
      slug: `${title.toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g, '-').replace(/^-|-$/g, '') || 'draft'}-${Date.now().toString().slice(-4)}`,
      category: (cms.categories[0]?.name ?? 'কুরআন') as CmsPost['category'],
      coverUrl: '',
      summary: note.slice(0, 140) || title,
      contentHtml: `<p>${escapeHtml(note || title)}</p>`,
      author: cms.authors[0]?.name ?? 'নূরপথ সম্পাদনা পর্ষদ',
      status: 'draft',
      updatedAt: todayISO(),
      tags: [],
      views: 0,
    };
    saveCmsPost(draft);
    showToast(t(lang, 'কুইক ড্রাফট সংরক্ষিত হয়েছে।', 'Quick draft saved.'));
    refresh();
  };

  el.addEventListener('click', onClick);
  el.addEventListener('submit', onSubmit);
  return () => {
    el.removeEventListener('click', onClick);
    el.removeEventListener('submit', onSubmit);
  };
}

export { CONTENT_SECTIONS };
