import type { CmsPostStatus } from '../core/cmsStore';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function bnNum(value: number, lang: 'bn' | 'en' = 'bn'): string {
  if (lang !== 'bn') return String(value);
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function panel(inner: string, extra = ''): string {
  return `<section class="np-surface rounded-xl border border-[var(--np-border)] p-4 sm:p-5 ${extra}">${inner}</section>`;
}

export function panelTitle(text: string, right = ''): string {
  return `<div class="flex items-center justify-between gap-2 mb-3">
    <h2 class="text-sm font-bold text-[var(--np-text)]">${text}</h2>${right}
  </div>`;
}

export function statusPill(status: CmsPostStatus, label: string): string {
  const tone: Record<string, string> = {
    published: 'bg-[var(--np-success-soft)] text-[var(--np-success)]',
    draft: 'bg-[var(--np-gold-soft)] text-[var(--np-gold)]',
    scheduled: 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]',
    review: 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]',
    archived: 'bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]',
    trash: 'bg-[var(--np-danger-soft)] text-[var(--np-danger)]',
  };
  return `<span class="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold ${tone[status] ?? tone.archived}">${label}</span>`;
}

export function field(label: string, control: string, hint = ''): string {
  return `<label class="block">
    <span class="block text-[11px] font-semibold text-[var(--np-text-secondary)] mb-1">${label}</span>
    ${control}
    ${hint ? `<span class="block text-[10px] text-[var(--np-text-muted)] mt-1">${hint}</span>` : ''}
  </label>`;
}

export const inputCls =
  'w-full h-9 px-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs text-[var(--np-text)] outline-none focus:border-[var(--np-primary)]';

export const areaCls =
  'w-full p-2.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-xs text-[var(--np-text)] outline-none focus:border-[var(--np-primary)]';

export const btnPrimary =
  'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg np-btn-primary text-xs font-semibold';

export const btnGhost =
  'inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--np-border-strong)] text-xs font-medium text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]';

export const btnDanger =
  'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--np-danger)]/40 text-xs font-medium text-[var(--np-danger)] hover:bg-[var(--np-danger-soft)]';

export function emptyState(text: string): string {
  return `<p class="py-8 text-center text-xs text-[var(--np-text-muted)]">${text}</p>`;
}

export function formatDate(iso: string, lang: 'bn' | 'en' = 'bn'): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
