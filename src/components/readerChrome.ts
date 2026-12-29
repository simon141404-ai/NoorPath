import { icons } from './icons';
import { showToast } from './toast';
import { escapeHtml, t } from '../core/i18n';
import { localizeNumber } from '../core/calculations';
import { isBookmarked, toggleBookmark } from '../core/store';
import {
  downloadEpub,
  isSavedOffline,
  printAsPdf,
  shareContent,
  toggleOffline,
  type EpubChapter,
} from '../core/readerTools';
import {
  getTtsState,
  loadVoices,
  pauseTts,
  resumeTts,
  setTtsRate,
  setTtsVoice,
  speak,
  startSleepTimer,
  stopTts,
  subscribeTts,
  clearSleepTimer,
  skipTtsChunk,
} from '../core/tts';
import type { Language } from '../types';

export interface ReaderChapter {
  id: string;
  titleBn: string;
  titleEn: string;
}

export interface ReaderConfig {
  offlineKey: string;
  titleBn: string;
  titleEn: string;
  subtitleBn?: string;
  subtitleEn?: string;
  route: string;
  chapters: ReaderChapter[];
  listenText?: string;
  epubChapters?: EpubChapter[];
  printHtml: () => string;
  bookmark?: { type: 'biography' | 'hadith' | 'dua' | 'surah' | 'seerah' | 'history'; key: string; subtitle?: string };
  prev?: { href: string; labelBn: string; labelEn: string };
  next?: { href: string; labelBn: string; labelEn: string };
  showAudio?: boolean;
  /** Extra custom controls injected into the sticky reader toolbar. */
  toolbarExtra?: string;
}

const SCALE_KEY = 'noorpath_reader_scale_v1';

function readScale(): number {
  const raw = Number(localStorage.getItem(SCALE_KEY));
  return Number.isFinite(raw) && raw >= 0.85 && raw <= 1.6 ? raw : 1;
}

function writeScale(value: number) {
  const clamped = Math.max(0.85, Math.min(1.6, Math.round(value * 100) / 100));
  localStorage.setItem(SCALE_KEY, String(clamped));
  return clamped;
}

function actionBtn(id: string, label: string, icon: string, extra = ''): string {
  return `<button type="button" data-rdr="${id}" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}"
    class="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors ${extra}">
    ${icon}<span class="hidden sm:inline">${escapeHtml(label)}</span>
  </button>`;
}

let focusExitHandler: ((e: KeyboardEvent) => void) | null = null;

function syncFocusButtons(): void {
  const on = document.body.classList.contains('np-focus-mode');
  document.querySelectorAll<HTMLElement>('[data-rdr="focus"]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('border-[var(--np-primary)]', on);
    btn.classList.toggle('text-[var(--np-primary)]', on);
  });
}

interface RailHome {
  rail: HTMLElement;
  marker: Comment;
  moved: { node: HTMLElement; marker: Comment }[];
}

let railHome: RailHome | null = null;

/**
 * Focus mode docks progress + audio (and the TOC when the page has one) into a rail.
 * The rail is re-parented to <body>: reader pages animate their wrapper with a
 * transform, which would otherwise make `position: fixed` scroll with the content.
 */
function activateFocusRail(): void {
  if (railHome) return;
  if (!window.matchMedia('(min-width: 1024px)').matches) return;

  const moved: RailHome['moved'] = [];
  let rail = document.querySelector<HTMLElement>('.np-focus-rail');

  if (!rail) {
    const sources = Array.from(document.querySelectorAll<HTMLElement>('.np-reader-aside, .np-reader-audio'));
    if (sources.length === 0) return;
    rail = document.createElement('aside');
    rail.className = 'np-focus-rail';
    rail.id = 'np-focus-rail';
    rail.setAttribute('aria-label', 'Focus mode');
    sources.forEach((node) => {
      const marker = document.createComment('np-focus-rail-home');
      node.parentNode?.insertBefore(marker, node);
      moved.push({ node, marker });
      node.classList.add('np-in-focus-rail');
      rail!.appendChild(node);
    });
  }

  const marker = document.createComment('np-focus-rail-home');
  rail.parentNode?.insertBefore(marker, rail);
  document.body.appendChild(rail);
  document.body.classList.add('np-has-focus-rail');
  railHome = { rail, marker, moved };
}

function deactivateFocusRail(): void {
  if (!railHome) return;
  const { rail, marker, moved } = railHome;
  moved.forEach(({ node, marker: homeMarker }) => {
    node.classList.remove('np-in-focus-rail');
    homeMarker.parentNode?.replaceChild(node, homeMarker);
  });
  if (marker.parentNode) marker.parentNode.replaceChild(rail, marker);
  else rail.remove();
  document.body.classList.remove('np-has-focus-rail');
  railHome = null;
}

export function setFocusMode(on: boolean, source?: HTMLElement | null): void {
  document.body.classList.toggle('np-focus-mode', on);
  if (on) activateFocusRail();
  else deactivateFocusRail();
  let pill = document.getElementById('np-focus-exit') as HTMLButtonElement | null;
  if (on && !pill) {
    pill = document.createElement('button');
    pill.id = 'np-focus-exit';
    pill.type = 'button';
    pill.className =
      'fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[var(--np-primary)] text-white text-xs font-bold shadow-lg';
    pill.innerHTML = '<span aria-hidden="true">✕</span><span data-focus-exit-label></span>';
    pill.addEventListener('click', () => setFocusMode(false));
    document.body.appendChild(pill);
  }
  if (pill) {
    const label = pill.querySelector('[data-focus-exit-label]');
    if (label) label.textContent = document.documentElement.lang === 'en' ? 'Exit focus (Esc)' : 'ফোকাস মোড বন্ধ (Esc)';
    if (!on) pill.remove();
  }
  if (on && !focusExitHandler) {
    focusExitHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocusMode(false);
    };
    window.addEventListener('keydown', focusExitHandler);
  }
  if (!on && focusExitHandler) {
    window.removeEventListener('keydown', focusExitHandler);
    focusExitHandler = null;
  }
  syncFocusButtons();
  if (source) source.blur();
}

export function renderReaderToolbar(lang: Language, config: ReaderConfig): string {
  const saved = config.bookmark ? isBookmarked(config.bookmark.type, config.bookmark.key) : false;
  const offline = isSavedOffline(config.offlineKey);
  return `
  <div class="np-reader-toolbar sticky top-[57px] z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-2 bg-[var(--np-bg)]/95 backdrop-blur border-b border-[var(--np-border)]">
    <div class="flex flex-wrap items-center gap-1.5">
      <div class="inline-flex items-center rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] overflow-hidden shrink-0">
        <button type="button" data-rdr="font-dec" aria-label="${t(lang, 'ফন্ট ছোট', 'Decrease font')}" class="h-9 w-8 text-sm font-bold text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">A-</button>
        <span class="h-9 w-px bg-[var(--np-border)]"></span>
        <button type="button" data-rdr="font-inc" aria-label="${t(lang, 'ফন্ট বড়', 'Increase font')}" class="h-9 w-8 text-base font-bold text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">A+</button>
      </div>
      ${actionBtn('listen', t(lang, 'শুনুন', 'Listen'), icons.play)}
      ${actionBtn('bookmark', saved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ', 'Save'), icons.bookmark(saved))}
      ${actionBtn('copy', t(lang, 'কপি লিংক', 'Copy link'), icons.link)}
      ${actionBtn('share', t(lang, 'শেয়ার', 'Share'), icons.share)}
      ${actionBtn('pdf', 'PDF', icons.download)}
      ${actionBtn('epub', 'EPUB', icons.download)}
      ${actionBtn('offline', offline ? t(lang, 'অফলাইনে আছে', 'Saved offline') : t(lang, 'অফলাইন', 'Save offline'), icons.download)}
      ${actionBtn('focus', t(lang, 'ফোকাস', 'Focus'), icons.eye)}
      ${config.toolbarExtra ?? ''}
    </div>
  </div>`;
}

export function renderReaderAside(lang: Language, config: ReaderConfig): string {
  return `
  <aside class="hidden xl:block w-64 shrink-0 np-reader-aside">
    <div class="sticky top-[120px] flex flex-col gap-4 max-h-[calc(100vh-9rem)]">
      <div class="np-surface rounded-xl p-4 space-y-2 shrink-0">
        <div class="flex items-center justify-between text-[11px] font-semibold text-[var(--np-text-muted)]">
          <span>${t(lang, 'পাঠ অগ্রগতি', 'Reading progress')}</span>
          <span data-rdr-percent class="tabular-nums text-[var(--np-primary)]">০%</span>
        </div>
        <div class="h-1.5 rounded-full bg-[var(--np-surface-soft)] overflow-hidden">
          <div data-rdr-bar class="h-full bg-[var(--np-primary)] transition-[width] duration-150" style="width:0%"></div>
        </div>
        <p data-rdr-remaining class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'গণনা চলছে…', 'Calculating…')}</p>
      </div>

      <nav class="np-surface rounded-xl p-4 space-y-1.5 flex-1 min-h-0 overflow-y-auto overscroll-contain" aria-label="${t(lang, 'সূচিপত্র', 'Table of contents')}">
        <p class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-gold)]">${t(lang, 'সূচিপত্র', 'Contents')}</p>
        ${config.chapters
          .map(
            (ch, i) => `<a href="#${ch.id}" data-rdr-toc="${ch.id}" class="block text-xs py-1 border-l-2 border-transparent pl-2.5 text-[var(--np-text-secondary)] hover:text-[var(--np-primary)] transition-colors">
              ${escapeHtml(lang === 'bn' ? ch.titleBn : ch.titleEn)}
            </a>`
          )
          .join('')}
      </nav>

      ${
        config.prev || config.next
          ? `<div class="np-surface rounded-xl p-3 space-y-2 shrink-0">
              <p class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-gold)]">${t(lang, 'আরও পড়ুন', 'Read more')}</p>
              ${config.prev ? `<a href="${config.prev.href}" class="block rounded-lg bg-[var(--np-surface-soft)] px-3 py-2 text-xs hover:text-[var(--np-primary)]"><span class="text-[10px] text-[var(--np-text-muted)] block">${t(lang, 'পূর্ববর্তী', 'Previous')}</span>${escapeHtml(lang === 'bn' ? config.prev.labelBn : config.prev.labelEn)}</a>` : ''}
              ${config.next ? `<a href="${config.next.href}" class="block rounded-lg bg-[var(--np-surface-soft)] px-3 py-2 text-xs hover:text-[var(--np-primary)]"><span class="text-[10px] text-[var(--np-text-muted)] block">${t(lang, 'পরবর্তী', 'Next')}</span>${escapeHtml(lang === 'bn' ? config.next.labelBn : config.next.labelEn)}</a>` : ''}
            </div>`
          : ''
      }
    </div>
  </aside>`;
}

export function renderAudioPanel(lang: Language, config: ReaderConfig, inline = false): string {
  const s = getTtsState();
  return `
  <aside class="${inline ? 'block w-full' : 'hidden lg:block w-72 shrink-0'} np-reader-audio">
    <div class="sticky top-[120px] np-surface rounded-2xl p-4 space-y-3 border border-[var(--np-primary)]/20">
      <div class="flex items-center justify-between">
        <p class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-gold)]">${t(lang, 'শুনতে প্রস্তুত', 'Ready to listen')}</p>
        <span data-tts-status class="text-[10px] px-1.5 py-0.5 rounded bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]">${s.speaking ? (s.paused ? 'বিরত' : 'চলছে') : 'বন্ধ'}</span>
      </div>
      <div>
        <p class="text-sm font-bold text-[var(--np-text)] leading-snug">${escapeHtml(lang === 'bn' ? config.titleBn : config.titleEn)}</p>
        <p class="text-[11px] text-[var(--np-text-muted)] mt-0.5">${t(lang, 'ব্রাউজার ভয়েসে পাঠ (TTS)', 'Browser text-to-speech')}</p>
      </div>
      <div class="flex items-center justify-center gap-2">
        <button type="button" data-tts="back" class="h-9 w-9 rounded-full border border-[var(--np-border)] inline-flex items-center justify-center text-[var(--np-text-secondary)]" aria-label="${t(lang, 'আগের অংশে যান', 'Previous part')}">↺</button>
        <button type="button" data-tts="toggle" class="h-11 w-11 rounded-full bg-[var(--np-primary)] text-[var(--np-primary-text)] inline-flex items-center justify-center" aria-label="${t(lang, 'চালান/থামান', 'Play/Pause')}">${s.speaking && !s.paused ? '❚❚' : '▶'}</button>
        <button type="button" data-tts="forward" class="h-9 w-9 rounded-full border border-[var(--np-border)] inline-flex items-center justify-center text-[var(--np-text-secondary)]" aria-label="${t(lang, 'পরের অংশে যান', 'Next part')}">↻</button>
      </div>
      <div class="space-y-1">
        <div class="h-1.5 rounded-full bg-[var(--np-surface-soft)] overflow-hidden" role="progressbar" aria-label="${t(lang, 'পাঠের অগ্রগতি', 'Reading progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.chunkCount > 0 ? Math.round(((s.chunkIndex + 1) / s.chunkCount) * 100) : 0}">
          <div data-tts-bar class="h-full bg-[var(--np-primary)] transition-[width] duration-200" style="width:${s.chunkCount > 0 ? Math.round(((s.chunkIndex + 1) / s.chunkCount) * 100) : 0}%"></div>
        </div>
        <div class="flex items-center justify-between text-[10px] text-[var(--np-text-muted)]">
          <span data-tts-progress-label>${s.chunkCount > 0 ? `${t(lang, 'অংশ', 'Part')} ${localizeNumber(s.chunkIndex + 1, lang)} / ${localizeNumber(s.chunkCount, lang)}` : t(lang, 'শোনা শুরু হয়নি', 'Not started')}</span>
          <span data-tts-percent>${s.chunkCount > 0 ? `${localizeNumber(Math.round(((s.chunkIndex + 1) / s.chunkCount) * 100), lang)}%` : ''}</span>
        </div>
      </div>
      <div>
        <label class="text-[11px] text-[var(--np-text-muted)] block mb-1">${t(lang, 'গতি', 'Speed')}</label>
        <div class="flex gap-1" role="group" aria-label="${t(lang, 'প্লেব্যাক গতি', 'Playback speed')}">
          ${[1, 1.25, 1.5, 2]
            .map(
              (r) =>
                `<button type="button" data-tts-rate="${r}" class="flex-1 h-7 rounded border text-[11px] font-semibold ${s.rate === r ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)]'}">${r}x</button>`
            )
            .join('')}
        </div>
      </div>
      <div>
        <label class="text-[11px] text-[var(--np-text-muted)] block mb-1">${t(lang, 'স্লিপ টাইমার', 'Sleep timer')}</label>
        <div class="flex gap-1">
          ${[15, 30]
            .map(
              (m) =>
                `<button type="button" data-tts-sleep="${m}" class="flex-1 h-7 rounded border text-[11px] font-semibold border-[var(--np-border)] text-[var(--np-text-secondary)]">${m}${t(lang, 'মি', 'm')}</button>`
            )
            .join('')}
          <button type="button" data-tts-sleep="0" class="flex-1 h-7 rounded border text-[11px] font-semibold border-[var(--np-border)] text-[var(--np-text-secondary)]">${t(lang, 'বন্ধ', 'Off')}</button>
        </div>
        <p data-tts-sleep-left class="text-[10px] text-[var(--np-text-muted)] mt-1">${s.sleepRemainingSec ? `${Math.ceil(s.sleepRemainingSec / 60)} ${t(lang, 'মিনিট বাকি', 'min left')}` : ''}</p>
      </div>
      <div>
        <label for="np-tts-voice" class="text-[11px] text-[var(--np-text-muted)] block mb-1">${t(lang, 'ভয়েস / বাচক', 'Voice')}</label>
        <select id="np-tts-voice" data-tts="voice" class="w-full h-8 rounded border border-[var(--np-border)] bg-[var(--np-surface)] text-xs px-2">
          ${s.voices.length === 0 ? `<option value="">${t(lang, 'ভয়েস লোড হচ্ছে…', 'Loading voices…')}</option>` : ''}
          ${s.voices.map((v) => `<option value="${escapeHtml(v.id)}" ${v.id === s.voiceId ? 'selected' : ''}>${escapeHtml(v.label)}</option>`).join('')}
        </select>
      </div>
      <p class="text-[10px] leading-relaxed text-[var(--np-text-muted)] border-t border-[var(--np-border)] pt-2">
        ${t(lang, 'উচ্চারণ শেখার জন্য বাংলা TTS সহায়ক; আরবি শুদ্ধ উচ্চারণের জন্য যোগ্য শিক্ষকের কাছে শেখা উত্তম।', 'TTS is a reading aid; learn correct Arabic recitation from a qualified teacher.')}
      </p>
    </div>
  </aside>`;
}

function bodyTextFrom(el: HTMLElement): string {
  const target = el.querySelector('[data-rdr-body]');
  return (target?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function ensureChapterIds(el: HTMLElement): ReaderChapter[] {
  const headings = Array.from(el.querySelectorAll('[data-rdr-body] h2, [data-rdr-body] h3')) as HTMLElement[];
  return headings.map((h, i) => {
    if (!h.id) h.id = `sec-${i + 1}`;
    return { id: h.id, titleBn: h.textContent ?? '', titleEn: h.textContent ?? '' };
  });
}

export function mountReaderChrome(el: HTMLElement, config: ReaderConfig, lang: Language): () => void {
  const scale = readScale();
  const applyScale = (value: number) => {
    el.querySelectorAll<HTMLElement>('[data-rdr-body]').forEach((node) => {
      node.style.fontSize = `${value}rem`;
    });
  };
  applyScale(scale);
  loadVoices();

  // Auto-number headings for TOC anchors
  const autoChapters = ensureChapterIds(el);
  const chapters = autoChapters.length > 0 ? autoChapters : config.chapters;

  let tocLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('[data-rdr-toc]'));
  if (tocLinks.length === 0 && chapters.length > 0) {
    const nav = el.querySelector('nav[aria-label]');
    if (nav) {
      nav.insertAdjacentHTML(
        'beforeend',
        chapters
          .map(
            (ch, i) =>
              `<a href="#${ch.id}" data-rdr-toc="${ch.id}" class="block text-xs py-1 border-l-2 border-transparent pl-2.5 text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">${escapeHtml(ch.titleBn)}</a>`
          )
          .join('')
      );
      tocLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('[data-rdr-toc]'));
    }
  }

  const totalWords = bodyTextFrom(el).split(/\s+/).filter(Boolean).length;
  const percentEl = el.querySelector('[data-rdr-percent]');
  const barEl = el.querySelector('[data-rdr-bar]') as HTMLElement | null;
  const remainingEl = el.querySelector('[data-rdr-remaining]');

  const updateProgress = () => {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const ratio = scrollable > 60 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    const pct = Math.round(ratio * 100);
    if (percentEl) percentEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    if (remainingEl) {
      const totalMin = Math.max(1, Math.round(totalWords / 180));
      const leftMin = Math.max(0, Math.round(totalMin * (1 - ratio)));
      remainingEl.textContent =
        lang === 'bn'
          ? leftMin === 0
            ? 'পাঠ সম্পন্ন — মোট প্রায় ' + totalMin + ' মিনিট'
            : `প্রায় ${leftMin} মিনিট বাকি — মোট ${totalMin} মিনিট`
          : leftMin === 0
            ? `Completed — about ${totalMin} min total`
            : `~${leftMin} min left — ${totalMin} min total`;
    }
  };

  // Scroll-spy for TOC highlighting. Position-based (not IntersectionObserver)
  // so the highlight and the auto-revealed entry stay correct during fast scrolls.
  const tocTargets = tocLinks
    .map((link) => {
      const id = link.dataset.rdrToc;
      const target = id ? (el.querySelector(`#${CSS.escape(id)}`) as HTMLElement | null) : null;
      return target ? { id: id as string, target } : null;
    })
    .filter((entry): entry is { id: string; target: HTMLElement } => entry !== null);
  let activeTocId = '';

  const revealInToc = (link: HTMLElement) => {
    const nav = link.closest('nav');
    if (!nav) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.top < navRect.top + 8 || linkRect.bottom > navRect.bottom - 8) {
      const linkCenter = linkRect.top - navRect.top + nav.scrollTop + linkRect.height / 2;
      nav.scrollTo({ top: Math.max(0, linkCenter - nav.clientHeight / 2), behavior: 'smooth' });
    }
  };

  const updateActiveToc = () => {
    if (tocTargets.length === 0) return;
    const threshold = Math.max(140, window.innerHeight * 0.35);
    let activeId = tocTargets[0].id;
    for (const entry of tocTargets) {
      if (entry.target.getBoundingClientRect().top <= threshold) activeId = entry.id;
      else break;
    }
    if (activeId === activeTocId) return;
    activeTocId = activeId;
    tocLinks.forEach((a) => {
      const isActive = a.dataset.rdrToc === activeId;
      if (isActive) a.dataset.rdrActive = 'true';
      else delete a.dataset.rdrActive;
      a.style.borderLeftColor = isActive ? 'var(--np-primary)' : '';
      a.style.color = isActive ? 'var(--np-primary)' : '';
      a.style.fontWeight = isActive ? '700' : '';
      a.style.background = isActive ? 'var(--np-surface-soft)' : '';
      a.style.borderRadius = isActive ? '6px' : '';
      if (isActive) revealInToc(a);
    });
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateProgress();
      updateActiveToc();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  updateProgress();
  updateActiveToc();

  tocLinks.forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.dataset.rdrToc;
      if (!id) return;
      const target = el.querySelector(`#${CSS.escape(id)}`);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const unsubTts = subscribeTts((s) => {
    const status = el.querySelector('[data-tts-status]');
    if (status) status.textContent = s.speaking ? (s.paused ? 'বিরত' : 'চলছে') : 'বন্ধ';
    const bar = el.querySelector('[data-tts-bar]') as HTMLElement | null;
    const pct = s.chunkCount > 0 ? Math.round(((s.chunkIndex + 1) / s.chunkCount) * 100) : 0;
    if (bar) bar.style.width = `${pct}%`;
    const progress = el.querySelector('[role="progressbar"][aria-label]') as HTMLElement | null;
    if (progress && progress.hasAttribute('aria-valuenow')) progress.setAttribute('aria-valuenow', String(pct));
    const progressLabel = el.querySelector('[data-tts-progress-label]');
    if (progressLabel) {
      progressLabel.textContent =
        s.chunkCount > 0
          ? `${lang === 'bn' ? 'অংশ' : 'Part'} ${s.chunkIndex + 1} / ${s.chunkCount}`
          : lang === 'bn'
            ? 'শোনা শুরু হয়নি'
            : 'Not started';
    }
    const percentEl = el.querySelector('[data-tts-percent]');
    if (percentEl) percentEl.textContent = s.chunkCount > 0 ? `${pct}%` : '';
    const toggle = el.querySelector('[data-tts="toggle"]');
    if (toggle) toggle.textContent = s.speaking && !s.paused ? '❚❚' : '▶';
    const sleepLeft = el.querySelector('[data-tts-sleep-left]');
    if (sleepLeft) {
      sleepLeft.textContent = s.sleepRemainingSec ? `${Math.ceil(s.sleepRemainingSec / 60)} মিনিট বাকি` : '';
    }
    const select = el.querySelector('[data-tts="voice"]') as HTMLSelectElement | null;
    if (select && s.voices.length > 0 && select.options.length !== s.voices.length) {
      select.innerHTML = s.voices
        .map((v) => `<option value="${escapeHtml(v.id)}" ${v.id === s.voiceId ? 'selected' : ''}>${escapeHtml(v.label)}</option>`)
        .join('');
    }
  });

  const listen = () => {
    loadVoices();
    const text = config.listenText ?? bodyTextFrom(el);
    if (!text) {
      showToast(t(lang, 'শোনার জন্য কোনো লেখা পাওয়া যায়নি।', 'No text available to read aloud.'));
      return;
    }
    const current = getTtsState();
    if (current.speaking) {
      if (current.paused) resumeTts();
      else pauseTts();
      return;
    }
    speak(lang === 'bn' ? config.titleBn : config.titleEn, text);
  };

  const onClick = async (e: Event) => {
    const btn = (e.target as HTMLElement | null)?.closest('[data-rdr]') as HTMLElement | null;
    if (btn) {
      const action = btn.dataset.rdr;
      if (action === 'font-inc') applyScale(writeScale(readScale() + 0.08));
      if (action === 'font-dec') applyScale(writeScale(readScale() - 0.08));
      if (action === 'listen') listen();
      if (action === 'bookmark' && config.bookmark) {
        const added = toggleBookmark({
          type: config.bookmark.type,
          key: config.bookmark.key,
          titleBn: config.titleBn,
          titleEn: config.titleEn,
          subtitle: config.bookmark.subtitle,
          route: config.route,
        });
        showToast(added ? t(lang, 'সংরক্ষণ করা হয়েছে।', 'Saved to bookmarks.') : t(lang, 'সংরক্ষণ থেকে সরানো হয়েছে।', 'Removed from bookmarks.'));
      }
      if (action === 'copy') {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast(t(lang, 'লিংক কপি হয়েছে।', 'Link copied.'));
        } catch {
          showToast(t(lang, 'কপি করা যায়নি।', 'Could not copy link.'));
        }
      }
      if (action === 'share') {
        const res = await shareContent(config.titleBn, config.subtitleBn ?? '', window.location.href);
        if (res.method === 'clipboard') showToast(t(lang, 'লিংক কপি হয়েছে।', 'Link copied.'));
        if (!res.ok) showToast(t(lang, 'শেয়ার করা যায়নি।', 'Sharing failed.'));
      }
      if (action === 'pdf') {
        printAsPdf(lang === 'bn' ? config.titleBn : config.titleEn, config.printHtml(), config.subtitleBn ?? '');
      }
      if (action === 'epub') {
        const chapters: EpubChapter[] =
          config.epubChapters && config.epubChapters.length > 0
            ? config.epubChapters
            : [{ title: config.titleBn, html: config.printHtml() }];
        try {
          await downloadEpub({ title: config.titleBn, subtitle: config.subtitleBn, chapters });
          showToast(t(lang, 'EPUB ডাউনলোড হচ্ছে।', 'Downloading EPUB.'));
        } catch {
          showToast(t(lang, 'EPUB তৈরি করা যায়নি।', 'Could not build EPUB.'));
        }
      }
      if (action === 'offline') {
        if (!isSavedOffline(config.offlineKey)) {
          showToast(t(lang, 'অফলাইনে সংরক্ষণ হচ্ছে…', 'Saving offline…'));
          // Yield one frame so the progress toast paints before the (sync) snapshot runs.
          await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
        }
        const saved = toggleOffline({
          key: config.offlineKey,
          title: config.titleBn,
          route: config.route,
          html: config.printHtml(),
        });
        showToast(
          saved
            ? t(lang, 'অফলাইনে সংরক্ষিত হয়েছে — ইন্টারনেট ছাড়াও পড়তে পারবেন।', 'Saved offline — readable without internet.')
            : t(lang, 'অফলাইন সংরক্ষণ সরানো হয়েছে।', 'Removed from offline storage.')
        );
        const label = btn.querySelector('span');
        if (label) {
          label.textContent = saved
            ? t(lang, 'অফলাইনে আছে', 'Saved offline')
            : t(lang, 'অফলাইন', 'Save offline');
        }
      }
      if (action === 'focus') {
        setFocusMode(!document.body.classList.contains('np-focus-mode'), btn);
      }
      return;
    }

    const ttsBtn = (e.target as HTMLElement | null)?.closest('[data-tts]') as HTMLElement | null;
    if (!ttsBtn) return;
    const key = ttsBtn.dataset.tts;
    if (key === 'toggle') listen();
    if (key === 'back') skipTtsChunk(-1);
    if (key === 'forward') skipTtsChunk(1);
    if (key === 'voice') return;
  };

  const onChange = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.matches('[data-tts="voice"]')) {
      setTtsVoice((target as HTMLSelectElement).value);
    }
    const rate = target.getAttribute('data-tts-rate');
    if (rate) setTtsRate(Number(rate));
    const sleep = target.getAttribute('data-tts-sleep');
    if (sleep !== null) {
      const minutes = Number(sleep);
      if (minutes === 0) {
        clearSleepTimer();
        showToast(t(lang, 'স্লিপ টাইমার বন্ধ।', 'Sleep timer off.'));
      } else {
        startSleepTimer(minutes);
        showToast(t(lang, `স্লিপ টাইমার ${minutes} মিনিট।`, `Sleep timer set for ${minutes} minutes.`));
      }
    }
  };

  el.addEventListener('click', onClick);
  el.addEventListener('change', onChange);

  return () => {
    window.removeEventListener('scroll', onScroll);
    el.removeEventListener('click', onClick);
    el.removeEventListener('change', onChange);
    unsubTts();
    stopTts();
    // Focus mode hides the site header/sidebar; leaving it on would break every other route.
    if (document.body.classList.contains('np-focus-mode')) setFocusMode(false);
  };
}
