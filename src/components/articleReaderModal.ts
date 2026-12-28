import type { CmsPost } from '../core/cmsStore';
import { escapeHtml, t } from '../core/i18n';
import { isSafeUrl, sanitizeRichHtml } from '../core/sanitize';
import { getState } from '../core/store';
import { icons } from './icons';

const READER_ID = 'np-article-reader-modal';
let escBound = false;

export function closeArticleReader() {
  document.getElementById(READER_ID)?.remove();
  document.body.style.overflow = '';
}

export function openArticleReader(post: CmsPost) {
  closeArticleReader();
  const lang = getState().prefs.language;
  const safeCover = isSafeUrl(post.coverUrl) ? post.coverUrl : '';
  const safeBody = sanitizeRichHtml(post.contentHtml);

  const modal = document.createElement('div');
  modal.id = READER_ID;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'np-reader-title');
  modal.className = 'fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-[2px]';
  modal.innerHTML = `
    <article class="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-[var(--np-surface)] border border-[var(--np-border)] shadow-2xl flex flex-col overflow-hidden">
      <div class="px-5 py-3.5 border-b border-[var(--np-border)] flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-2 text-xs min-w-0">
          <span class="font-semibold text-[var(--np-primary)] shrink-0">${escapeHtml(post.category)}</span>
          <span class="text-[var(--np-text-muted)]">·</span>
          <span class="text-[var(--np-text-muted)] truncate">${escapeHtml(post.author)}</span>
        </div>
        <button
          type="button"
          data-reader-close
          aria-label="${t(lang, 'বন্ধ করুন', 'Close')}"
          class="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)] shrink-0"
        >
          ${icons.close}
        </button>
      </div>
      <div class="overflow-y-auto p-5 sm:p-8 space-y-5">
        ${safeCover ? `<img src="${escapeHtml(safeCover)}" alt="${escapeHtml(post.title)}" referrerpolicy="no-referrer" class="w-full h-56 sm:h-72 object-cover rounded-xl border border-[var(--np-border)]" />` : ''}
        <header class="space-y-2">
          <h2 id="np-reader-title" class="text-2xl sm:text-3xl font-bold leading-snug text-[var(--np-text)]">${escapeHtml(post.title)}</h2>
          <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(post.updatedAt)} · ${escapeHtml(post.author)}</p>
        </header>
        <div class="space-y-4 text-[15px] leading-[1.85] text-[var(--np-text-secondary)] [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[var(--np-text)] [&_h2]:pt-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[var(--np-text)] [&_h3]:pt-1 [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--np-gold)] [&_blockquote]:bg-[var(--np-gold-soft)]/50 [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:rounded-r-lg [&_blockquote]:text-[var(--np-text)] [&_blockquote]:font-medium [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_strong]:text-[var(--np-text)]">
          ${safeBody}
        </div>
      </div>
    </article>
  `;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeArticleReader();
  });
  modal.querySelector('[data-reader-close]')?.addEventListener('click', closeArticleReader);

  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';

  if (!escBound) {
    escBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.getElementById(READER_ID)) {
        closeArticleReader();
      }
    });
  }
}
