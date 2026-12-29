import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { mountReaderChrome, renderReaderAside, renderReaderToolbar, type ReaderConfig } from '../components/readerChrome';
import { getCmsPostBySlug, getPublishedCmsPosts, type CmsPost } from '../core/cmsStore';
import { escapeHtml, t } from '../core/i18n';
import { printAsPdf } from '../core/readerTools';
import { recordVisit } from '../core/store';
import { sanitizeRichHtml } from '../core/sanitize';
import type { Language } from '../types';

const TYPE_LABELS: Record<string, { bn: string; en: string }> = {
  quran: { bn: 'কুরআন', en: 'Quran' },
  hadith: { bn: 'হাদিস', en: 'Hadith' },
  biography: { bn: 'জীবনী', en: 'Biography' },
  history: { bn: 'ইতিহাস', en: 'History' },
  library: { bn: 'লাইব্রেরি', en: 'Library' },
  dua: { bn: 'দোয়া', en: 'Dua' },
};

function structuredBlocks(post: CmsPost, lang: Language): string {
  const parts: string[] = [];
  const q = post.quran;
  if (q) {
    const meta = [
      q.surahNumber ? `সূরা নং ${q.surahNumber}` : '',
      q.surahNameBn,
      q.ayahNumber ? `আয়াত ${q.ayahNumber}` : '',
      q.juz ? `পারা ${q.juz}` : '',
      q.revelationType,
    ]
      .filter(Boolean)
      .join(' · ');
    parts.push(`
      <section class="np-surface rounded-2xl p-6 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-bold">${t(lang, 'কুরআন তথ্য', 'Quran detail')}</h2>
          ${meta ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${escapeHtml(meta)}</span>` : ''}
        </div>
        ${q.surahNameAr ? `<p class="font-arabic text-xl text-right text-[var(--np-primary)]" dir="rtl" lang="ar">${escapeHtml(q.surahNameAr)}</p>` : ''}
        ${q.arabic ? `<p class="font-arabic text-2xl sm:text-3xl text-right leading-[2.3]" dir="rtl" lang="ar">${escapeHtml(q.arabic)}</p>` : ''}
        ${q.transliterationBn ? `<p class="text-sm text-[var(--np-text-muted)]">${escapeHtml(q.transliterationBn)}</p>` : ''}
        ${q.translationBn ? `<p class="text-base text-[var(--np-text)] leading-relaxed">${escapeHtml(q.translationBn)}</p>` : ''}
        ${
          q.words && q.words.length > 0
            ? `<div class="flex flex-wrap gap-2 pt-2">${q.words
                .map((w) => `<div class="rounded-lg border border-[var(--np-border)] px-3 py-2 text-center"><p class="font-arabic text-lg" dir="rtl" lang="ar">${escapeHtml(w.arabic)}</p><p class="text-[11px] text-[var(--np-text-secondary)]">${escapeHtml(w.bn)}</p></div>`)
                .join('')}</div>`
            : ''
        }
        ${q.tafsirBn ? `<div class="rounded-xl bg-[var(--np-surface-soft)] p-4 space-y-1"><p class="text-xs font-bold text-[var(--np-gold)]">${t(lang, 'তাফসির', 'Tafsir')}${q.tafsirSource ? ` · ${escapeHtml(q.tafsirSource)}` : ''}</p><p class="text-sm leading-relaxed">${escapeHtml(q.tafsirBn)}</p></div>` : ''}
        ${q.audioUrl ? `<audio controls preload="none" class="w-full" src="${escapeHtml(q.audioUrl)}"></audio>` : ''}
      </section>`);
  }

  const h = post.hadith;
  if (h) {
    const meta = [h.book, h.chapter, h.hadithNumber ? `হাদিস নং ${h.hadithNumber}` : '', h.grade].filter(Boolean).join(' · ');
    parts.push(`
      <section class="np-surface rounded-2xl p-6 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-bold">${t(lang, 'হাদিস তথ্য', 'Hadith detail')}</h2>
          ${meta ? `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${escapeHtml(meta)}</span>` : ''}
        </div>
        ${h.sanad ? `<p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'সনদ', 'Sanad')}: ${escapeHtml(h.sanad)}</p>` : ''}
        ${h.arabic ? `<p class="font-arabic text-2xl text-right leading-[2.2]" dir="rtl" lang="ar">${escapeHtml(h.arabic)}</p>` : ''}
        ${h.translationBn ? `<p class="text-base leading-relaxed">${escapeHtml(h.translationBn)}</p>` : ''}
        ${h.explanationBn ? `<div class="rounded-xl bg-[var(--np-surface-soft)] p-4"><p class="text-sm leading-relaxed">${escapeHtml(h.explanationBn)}</p></div>` : ''}
      </section>`);
  }
  return parts.join('');
}

function articleBodyHtml(post: CmsPost, lang: Language): string {
  const plain = post.contentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return `
    <p class="text-sm text-[var(--np-text-secondary)]">${escapeHtml(post.summary)}</p>
    <div class="np-article-body space-y-3">${sanitizeRichHtml(post.contentHtml)}</div>
    ${post.hadith?.arabic ? `<p class="arabic">${escapeHtml(post.hadith.arabic)}</p>` : ''}
    ${post.quran?.arabic ? `<p class="arabic">${escapeHtml(post.quran.arabic)}</p>` : ''}
    <p class="ref">${escapeHtml(plain.slice(0, 0))}</p>
  `;
}

export function renderArticlePage(slug: string, lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const post = getCmsPostBySlug(slug);
  if (!post) {
    return {
      html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 class="text-2xl font-bold">${t(lang, 'নিবন্ধটি পাওয়া যায়নি', 'Article Not Found')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)]">${t(lang, 'নিবন্ধটি এখনো প্রকাশিত হয়নি অথবা ঠিকানাটি ভুল।', 'This article is not published yet or the link is incorrect.')}</p>
        <a href="/library" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'লাইব্রেরিতে ফিরুন', 'Back to Library')}</a>
      </div>`,
      mount: () => () => {},
    };
  }

  recordVisit(`/article/${post.slug}`, post.title, post.title);
  const related = getPublishedCmsPosts().filter((p) => p.slug !== post.slug).slice(0, 3);
  const typeLabel = TYPE_LABELS[post.contentType ?? 'library'] ?? TYPE_LABELS.library;

  const chapters = Array.from(post.contentHtml.matchAll(/<h2[^>]*>(.*?)<\/h2>/gi)).map((m, i) => ({
    id: `art-sec-${i + 1}`,
    titleBn: m[1].replace(/<[^>]+>/g, '').trim(),
    titleEn: m[1].replace(/<[^>]+>/g, '').trim(),
  }));

  const config: ReaderConfig = {
    offlineKey: `article:${post.slug}`,
    titleBn: post.title,
    titleEn: post.title,
    subtitleBn: post.summary,
    route: `/article/${post.slug}`,
    chapters,
    printHtml: () => articleBodyHtml(post, lang),
    showAudio: false,
  };

  const html = `
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
      <nav aria-label="${t(lang, 'ব্রেডক্রাম্ব', 'Breadcrumb')}" class="flex items-center gap-1.5 text-xs text-[var(--np-text-muted)] mb-2">
        <a href="/" class="hover:text-[var(--np-primary)]">${t(lang, 'হোম', 'Home')}</a>
        <span aria-hidden="true">/</span>
        <a href="/library" class="hover:text-[var(--np-primary)]">${t(lang, 'লাইব্রেরি', 'Library')}</a>
        <span aria-hidden="true">/</span>
        <span class="truncate max-w-[220px] text-[var(--np-text)] font-medium">${escapeHtml(post.title)}</span>
      </nav>

      ${renderReaderToolbar(lang, config)}

      <div class="flex gap-6 mt-4">
        ${renderReaderAside(lang, config)}
        <article class="flex-1 min-w-0 space-y-5 np-page-enter" data-rdr-body>
          <header class="np-surface np-subtle-lattice rounded-2xl p-6 sm:p-8 space-y-3">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="font-semibold px-2.5 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]">${t(lang, typeLabel.bn, typeLabel.en)}</span>
              <span class="text-[var(--np-text-muted)]">${escapeHtml(post.author)}</span>
              <span class="text-[var(--np-text-muted)]">${escapeHtml(post.updatedAt)}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-bold text-[var(--np-text)]">${escapeHtml(post.title)}</h1>
            <p class="text-sm text-[var(--np-text-secondary)]">${escapeHtml(post.summary)}</p>
            ${
              post.tags && post.tags.length > 0
                ? `<div class="flex flex-wrap gap-1.5">${post.tags.map((tag) => `<span class="text-[11px] px-2 py-0.5 rounded-full border border-[var(--np-border)] text-[var(--np-text-secondary)]">#${escapeHtml(tag)}</span>`).join('')}</div>`
                : ''
            }
          </header>

          ${structuredBlocks(post, lang)}

          <section class="np-surface rounded-2xl p-6">
            ${sanitizeRichHtml(post.contentHtml)}
          </section>

          ${
            related.length > 0
              ? `<section class="space-y-2">
                  <h2 class="text-base font-bold">${t(lang, 'আরও পড়ুন', 'Read more')}</h2>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    ${related
                      .map(
                        (r) => `<a href="/article/${r.slug}" class="np-surface rounded-xl p-4 hover:border-[var(--np-primary)] transition-colors">
                          <span class="text-sm font-semibold block">${escapeHtml(r.title)}</span>
                          <span class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(r.author)}</span>
                        </a>`
                      )
                      .join('')}
                  </div>
                </section>`
              : ''
          }
        </article>
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const cleanup = mountReaderChrome(el, config, lang);
      const onPrint = (e: Event) => {
        if ((e.target as HTMLElement | null)?.closest('[data-rdr="pdf"]')) {
          printAsPdf(post.title, articleBodyHtml(post, lang), post.summary);
        }
      };
      el.addEventListener('click', onPrint);
      if (post.quran?.audioUrl) showToast(t(lang, 'তিলাওয়াত অডিও উপলব্ধ।', 'Recitation audio available.'));
      return () => {
        cleanup();
        el.removeEventListener('click', onPrint);
      };
    },
  };
}

/** Published CMS content surfaced on the public library page. */
export function renderCmsPostsSection(lang: Language): string {
  const posts = getPublishedCmsPosts().slice(0, 6);
  if (posts.length === 0) return '';
  return `
    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-bold">${t(lang, 'সম্পাদকীয় নিবন্ধ ও সংযোজন', 'Editorial articles')}</h2>
        <span class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'সম্পাদনা ড্যাশবোর্ড থেকে প্রকাশিত', 'Published from the CMS')}</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${posts
          .map(
            (p) => `<a href="/article/${p.slug}" class="np-surface rounded-2xl p-5 space-y-2 hover:border-[var(--np-primary)] transition-colors">
              <div class="flex items-center gap-2 text-[11px] text-[var(--np-text-muted)]">
                <span class="font-semibold text-[var(--np-primary)]">${escapeHtml(TYPE_LABELS[p.contentType ?? 'library']?.[lang] ?? '')}</span>
                <span>${escapeHtml(p.updatedAt)}</span>
              </div>
              <h3 class="text-sm font-bold leading-snug">${escapeHtml(p.title)}</h3>
              <p class="text-xs text-[var(--np-text-secondary)] line-clamp-3">${escapeHtml(p.summary)}</p>
              <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--np-primary)]">${t(lang, 'পড়ুন', 'Read')} ${icons.chevronRight}</span>
            </a>`
          )
          .join('')}
      </div>
    </section>`;
}
