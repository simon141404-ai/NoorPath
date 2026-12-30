import { BANGLADESH_CITIES, BRAND } from '../constants';
import { getActiveReciter, getAudioState, nextAyah, prevAyah, seekAudioRatio, setRepeatTimes, stopAudio, togglePlayPause, toggleRepeat } from '../core/audioPlayer';
import {
  calculatePrayerTimes,
  calculateQiblaBearing,
  getNextPrayer,
  gregorianToHijri,
  localizeNumber,
} from '../core/calculations';
import { getAuthState } from '../core/auth';
import { getCmsConfig } from '../core/cmsStore';
import { escapeHtml, t } from '../core/i18n';
import { navigate } from '../core/router';
import { isSafeUrl } from '../core/sanitize';
import { getState, updatePrefs } from '../core/store';
import { QURAN_META } from '../data/quranData';
import type { AppPreferences, Language } from '../types';
import { openAuthModal } from './authModal';
import { brandEmblem, brandEmblemAnimated, icons } from './icons';
import { openAdminLoginModal, registerAdminSecretTap } from './adminLoginModal';
import { applyReaderScaleFromInput, choosePreset, isReaderPanelOpen, renderReaderTrigger, setReaderPanelOpen } from './readerPanel';
import { openJuzModal } from './juzModal';
import { closeSearchModal, openSearchModal } from './searchModal';
import { getTtsState, speak, stopTts, subscribeTts } from '../core/tts';
import { showToast } from './toast';

/** Re-runs the shell render without touching the router state. */
function renderReaderPanelNow() {
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function isActive(currentPath: string, prefix: string): boolean {
  if (prefix === '/') return currentPath === '/';
  return currentPath === prefix || currentPath.startsWith(`${prefix}/`);
}

let sidebarOpen = false;
let sidebarTimer: number | null = null;

export function isSidebarOpen(): boolean {
  return sidebarOpen;
}

export function setSidebarOpen(open: boolean) {
  sidebarOpen = open;
  const drawer = document.getElementById('np-sidebar');
  const backdrop = document.getElementById('np-sidebar-backdrop');
  const toggleBtn = document.querySelector('[data-action="toggle-sidebar"]');
  if (drawer) {
    drawer.classList.toggle('translate-x-0', open);
    drawer.classList.toggle('-translate-x-full', !open);
  }
  if (backdrop) {
    backdrop.classList.toggle('opacity-100', open);
    backdrop.classList.toggle('pointer-events-auto', open);
    backdrop.classList.toggle('opacity-0', !open);
    backdrop.classList.toggle('pointer-events-none', !open);
  }
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = open && window.innerWidth < 1024 ? 'hidden' : '';
  }
}

export function closeSidebarIfOpen() {
  if (sidebarOpen) {
    setSidebarOpen(false);
  }
}

function getLivePrayerContext(lang: Language) {
  const state = getState();
  const city = BANGLADESH_CITIES.find((c) => c.id === state.prefs.cityId) ?? BANGLADESH_CITIES[0];
  const now = new Date();
  const lat = state.prefs.customLat ?? city.lat;
  const lng = state.prefs.customLng ?? city.lng;
  const schedule = calculatePrayerTimes(
    now,
    lat,
    lng,
    city.timezoneOffsetHours,
    state.prefs.calcMethod,
    state.prefs.asrMethod,
    lang,
    state.prefs.prayerOffsets
  );
  const nowMins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const next = getNextPrayer(schedule, nowMins);
  return { city, schedule, next };
}


/** Text of the current page that is worth reading aloud (skips controls, nav and icons). */
function pageNarrationText(): string {
  const main = document.querySelector('main');
  if (!main) return '';
  const clone = main.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll('script,style,nav,button,select,input,textarea,svg,[aria-hidden="true"],[data-no-read]')
    .forEach((node) => node.remove());
  return (clone.innerText || clone.textContent || '').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
}

function syncListenButtons(speaking: boolean) {
  document.querySelectorAll<HTMLElement>('[data-listen-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', speaking ? 'true' : 'false');
    btn.classList.toggle('text-[var(--np-primary)]', speaking);
  });
}

let listenSubscribed = false;

/** Reads the visible page aloud in the current UI language, or stops an active narration. */
export function togglePageNarration() {
  const lang = getState().prefs.language;
  if (getTtsState().speaking) {
    stopTts();
    syncListenButtons(false);
    return;
  }
  const text = pageNarrationText();
  if (!text) return;
  const heading = (document.querySelector('main h1')?.textContent ?? document.title).trim();
  speak(heading || t(lang, 'নূরপথ', 'NoorPath'), text, lang);
  if (!listenSubscribed) {
    listenSubscribed = true;
    subscribeTts(() => syncListenButtons(getTtsState().speaking));
  }
  syncListenButtons(true);
}

/** CMS nav items plus the permanent Contact link, placed right after Library. */
function renderNavLinks(currentPath: string, lang: Language, navItems: Array<{ label: string; href: string; match?: string }>): string {
  const contactItem = { label: t(lang, 'যোগাযোগ', 'Contact'), href: '/contact', match: '/contact' };
  const hasContact = navItems.some((item) => (item.match ?? item.href).startsWith('/contact'));
  const items = [...navItems];
  if (!hasContact) {
    const libraryIndex = items.findIndex((item) => (item.match ?? item.href).startsWith('/library'));
    items.splice(libraryIndex >= 0 ? libraryIndex + 1 : items.length, 0, contactItem);
  }
  return items
    .map((item) => {
      const safeHref = isSafeUrl(item.href) ? item.href : '/';
      const active = isActive(currentPath, item.match ?? safeHref);
      return `<a href="${escapeHtml(safeHref)}" ${active ? 'aria-current="page"' : ''} class="np-nav-link hover:text-[var(--np-text)] transition-colors ${active ? 'text-[var(--np-primary)] font-semibold' : ''}">${escapeHtml(item.label)}</a>`;
    })
    .join('');
}

export function renderHeader(currentPath: string, lang: Language): string {
  const cmsLayout = getCmsConfig().layout;
  const navItems = cmsLayout.navItems;
  const brandLabel = lang === 'bn' ? cmsLayout.brandName || BRAND.nameBn : BRAND.nameEn;
  const safeLogo = cmsLayout.logoUrl && isSafeUrl(cmsLayout.logoUrl) ? cmsLayout.logoUrl : '';
  const isDark = document.documentElement.classList.contains('dark');

  return `
    <header class="sticky top-0 z-40 h-16 w-full bg-[var(--np-surface)]/95 backdrop-blur-md border-b border-[var(--np-border)]">
      <div class="h-full px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-3 lg:gap-6">
        <!-- Left: Mobile Sidebar Toggle + Brand Logo -->
        <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            data-action="toggle-sidebar"
            aria-controls="np-sidebar"
            aria-expanded="${sidebarOpen ? 'true' : 'false'}"
            aria-label="${t(lang, 'টুলস মেনু খুলুন', 'Toggle tools menu')}"
            class="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[var(--np-text)] hover:bg-[var(--np-surface-soft)] transition-colors"
          >
            ${icons.menu}
          </button>
          <a href="/" data-brand-logo class="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[var(--np-text)] hover:opacity-90 transition-opacity" aria-label="${escapeHtml(brandLabel)}">
            ${safeLogo ? `<img src="${escapeHtml(safeLogo)}" alt="" class="h-7 w-7 rounded-md object-cover shrink-0" />` : brandEmblemAnimated(30)}
            <span class="text-lg font-bold tracking-tight">${escapeHtml(brandLabel)}</span>
          </a>
        </div>

        <!-- Center: Main Reading Categories (Admin Controlled) -->
        <nav class="hidden lg:flex items-center justify-center gap-5 xl:gap-7 text-sm font-medium text-[var(--np-text-secondary)]" aria-label="${t(lang, 'প্রধান নেভিগেশন', 'Primary navigation')}">
          ${renderNavLinks(currentPath, lang, navItems)}
        </nav>

        <!-- Right: Global Actions -->
        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          ${
            cmsLayout.showSearch
              ? `<button
                  type="button"
                  data-action="open-search"
                  class="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)] transition-colors"
                  aria-label="${t(lang, 'অনুসন্ধান', 'Search')}"
                  title="${t(lang, 'অনুসন্ধান (Ctrl+K)', 'Search (Ctrl+K)')}"
                >
                  ${icons.search}
                </button>`
              : ''
          }
          ${renderReaderTrigger(lang)}
          <button
            type="button"
            data-action="open-auth"
            class="min-h-[36px] px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold border border-[var(--np-border)] text-[var(--np-text)] hover:border-[var(--np-primary)] hover:bg-[var(--np-surface-soft)] transition-colors whitespace-nowrap shrink-0"
            aria-label="${getAuthState().user ? t(lang, 'অ্যাকাউন্ট', 'Account') : t(lang, 'সাইন ইন', 'Sign In')}"
          >
            ${(() => {
              const user = getAuthState().user;
              if (!user) {
                return `${icons.user}<span class="hidden sm:inline">${t(lang, 'সাইন ইন', 'Sign In')}</span>`;
              }
              const initial = escapeHtml((user.displayName || user.email).slice(0, 1).toUpperCase());
              const firstName = escapeHtml((user.displayName || user.email.split('@')[0]).split(' ')[0].slice(0, 14));
              return user.photoURL && user.photoURL.startsWith('https://')
                ? `<img src="${escapeHtml(user.photoURL)}" alt="" referrerpolicy="no-referrer" class="h-5 w-5 rounded-full object-cover shrink-0" /><span class="hidden md:inline max-w-[96px] truncate">${firstName}</span>`
                : `<span class="h-5 w-5 rounded-full bg-[var(--np-primary)] text-[var(--np-primary-text)] text-[10px] font-bold inline-flex items-center justify-center shrink-0">${initial}</span><span class="hidden md:inline max-w-[96px] truncate">${firstName}</span>`;
            })()}
          </button>
        </div>
      </div>
    </header>
  `;
}

const TASBIH_KEY = 'noorpath_sidebar_tasbih_v1';

interface DhikrPreset {
  id: string;
  bn: string;
  en: string;
  target: number;
}

const DHIKR_PRESETS: DhikrPreset[] = [
  { id: 'subhanallah', bn: 'সুবহানাল্লাহ', en: 'SubhanAllah', target: 33 },
  { id: 'alhamdulillah', bn: 'আলহামদুলিল্লাহ', en: 'Alhamdulillah', target: 33 },
  { id: 'allahuakbar', bn: 'আল্লাহু আকবার', en: 'Allahu Akbar', target: 34 },
];

interface TasbihState {
  active: string;
  counts: Record<string, number>;
}

function readTasbih(): TasbihState {
  const empty: TasbihState = { active: DHIKR_PRESETS[0].id, counts: {} };
  if (typeof localStorage === 'undefined') return empty;
  try {
    const parsed = JSON.parse(localStorage.getItem(TASBIH_KEY) ?? 'null') as Partial<TasbihState> | null;
    if (!parsed || typeof parsed !== 'object') return empty;
    const active = DHIKR_PRESETS.some((d) => d.id === parsed.active) ? (parsed.active as string) : empty.active;
    const counts = parsed.counts && typeof parsed.counts === 'object' ? parsed.counts : {};
    return { active, counts };
  } catch {
    return empty;
  }
}

function writeTasbih(next: TasbihState) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(TASBIH_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked in private mode; the counter still works in memory.
  }
}

/** Abbreviated compass label so the qibla badge fits beside the Hijri date. */
function shortCardinal(deg: number, lang: Language): string {
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  const labelsBn = ['উ.', 'উ-পূ.', 'পূ.', 'দ-পূ.', 'দ.', 'দ-প.', 'প.', 'উ-প.'];
  const labelsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return lang === 'bn' ? labelsBn[idx] : labelsEn[idx];
}

function activeDhikr(state: TasbihState): DhikrPreset {
  return DHIKR_PRESETS.find((d) => d.id === state.active) ?? DHIKR_PRESETS[0];
}

function paintTasbih(container: HTMLElement, lang: Language) {
  const state = readTasbih();
  const preset = activeDhikr(state);
  const count = Math.max(0, Math.min(preset.target, state.counts[preset.id] ?? 0));
  const countEl = container.querySelector('#np-tasbih-count');
  if (countEl) countEl.textContent = `${localizeNumber(count, lang)}/${localizeNumber(preset.target, lang)}`;
  container.querySelectorAll<HTMLElement>('[data-tasbih-select]').forEach((btn) => {
    const active = btn.dataset.tasbihSelect === preset.id;
    btn.classList.toggle('bg-white/20', active);
    btn.classList.toggle('font-bold', active);
    btn.classList.toggle('opacity-75', !active);
    btn.setAttribute('aria-pressed', String(active));
    const item = DHIKR_PRESETS.find((d) => d.id === btn.dataset.tasbihSelect);
    if (!item) return;
    const value = Math.max(0, Math.min(item.target, state.counts[item.id] ?? 0));
    const total = btn.querySelector<HTMLElement>('[data-tasbih-total]');
    if (total) total.textContent = `${localizeNumber(value, lang)}/${localizeNumber(item.target, lang)}`;
    const bar = btn.querySelector<HTMLElement>(`[data-tasbih-bar="${item.id}"]`);
    if (bar) bar.style.width = `${Math.round((value / item.target) * 100)}%`;
  });
}

export function renderSidebar(currentPath: string, lang: Language): string {
  const state = getState();
  const cmsLayout = getCmsConfig().layout;
  const vis = cmsLayout.sidebarToolsVisible;
  const { city, schedule } = getLivePrayerContext(lang);
  const now = new Date();
  const savedCount = state.bookmarks.length;
  const tasbih = readTasbih();
  const qiblaBearing = calculateQiblaBearing(
    state.prefs.customLat ?? city.lat,
    state.prefs.customLng ?? city.lng
  );

  type ToolItem = { href: string; icon: string; label: string; subtitle?: string };
  // The eight core learning modules, always first and always labelled with what they teach.
  const coreTools: ToolItem[] = [
    { href: '/seerah', icon: icons.star, label: t(lang, 'সীরাতুন নবী (সা.)', 'Seerah of the Prophet'), subtitle: t(lang, '২৮ বিষয়ের জীবনচরিত', '28 chapters of his life') },
    { href: '/quran', icon: icons.book, label: t(lang, 'আল-কুরআন', 'The Quran'), subtitle: t(lang, '১১৪ সূরা, ৩০ পারা ও অডিও', '114 surahs, 30 juz & audio') },
    { href: '/namaz', icon: icons.pray, label: t(lang, 'নামাজ শিক্ষা', 'Salah Guide'), subtitle: t(lang, 'চিত্রসহ ধাপে ধাপে সালাত', 'Step-by-step illustrated salah') },
    { href: '/wudu', icon: icons.droplet, label: t(lang, 'ওযু ও পবিত্রতা', 'Wudu & Purity'), subtitle: t(lang, 'ওযু, গোসল ও তায়াম্মুম', 'Wudu, ghusl & tayammum') },
    { href: '/qurbani', icon: icons.hands, label: t(lang, 'কুরবানি ও আকিকা', 'Qurbani & Aqiqah'), subtitle: t(lang, 'পশু, অংশ ও দোয়া', 'Animals, shares & duas') },
    { href: '/janazah', icon: icons.book, label: t(lang, 'জানাজা ও দাফন', 'Janazah & Burial'), subtitle: t(lang, 'গোসল, কাফন ও কবর দোয়া', 'Ghusl, kafan & burial dua') },
    { href: '/zakat', icon: icons.calculator, label: t(lang, 'যাকাত ক্যালকুলেটর', 'Zakat Calculator'), subtitle: t(lang, 'নিসাব, ৮ খাত ও ফিতরা', 'Nisab, 8 categories & fitrah') },
    { href: '/tasbih', icon: icons.beads, label: t(lang, 'ডিজিটাল তাসবিহ', 'Digital Tasbih'), subtitle: t(lang, 'জিকির গণনা ও লক্ষ্য', 'Dhikr counter & goals') },
  ];

  const toolItems = [
    { href: '/mosques', icon: icons.mosque, label: t(lang, 'মসজিদ', 'Mosques') },
    vis.prayerTimes && { href: '/prayer-times', icon: icons.clock, label: t(lang, 'নামাজের সময়সূচি', 'Prayer Times') },
    vis.calendar && { href: '/calendar', icon: icons.calendar, label: t(lang, 'হিজরি ক্যালেন্ডার', 'Hijri Calendar') },
    vis.qibla !== false && { href: '/qibla', icon: icons.compass, label: t(lang, 'কিবলা কম্পাস', 'Qibla Compass') },
    vis.dua && { href: '/dua', icon: icons.heart, label: t(lang, 'দৈনন্দিন দোয়া', 'Daily Duas') },
    vis.ramadan && { href: '/dua/ramadan', icon: icons.moon, label: t(lang, 'রমজান ও ইফতারের দোয়া', 'Ramadan & Iftar Duas') },
    vis.names && { href: '/names', icon: icons.star, label: t(lang, 'আল্লাহর ৯৯টি নাম', '99 Names of Allah') },
    vis.plan30 && { href: '/productive-life', icon: icons.target, label: t(lang, '৩০ দিনের প্ল্যান', '30-Day Plan') },
  ].filter(Boolean) as ToolItem[];

  const mobileReadingLinks = [
    { href: '/', label: t(lang, 'হোম', 'Home') },
    { href: '/quran', label: t(lang, 'কুরআন', 'Quran') },
    { href: '/hadith/bukhari', match: '/hadith', label: t(lang, 'হাদিস', 'Hadith') },
    { href: '/biographies', label: t(lang, 'জীবনী', 'Biographies') },
    { href: '/history', label: t(lang, 'ইতিহাস', 'History') },
    { href: '/library', label: t(lang, 'লাইব্রেরি', 'Library') },
    { href: '/course', label: t(lang, 'ফিকহ কোর্স', 'Fiqh Course') },
  ];

  return `
    <!-- Mobile Backdrop -->
    <div
      id="np-sidebar-backdrop"
      data-action="close-sidebar"
      class="lg:hidden fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] transition-opacity duration-200 ${sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}"
      aria-hidden="true"
    ></div>

    <!-- Left Dashboard Sidebar -->
    <aside
      id="np-sidebar"
      aria-label="${t(lang, 'দৈনন্দিন ইবাদত টুলস', 'Daily worship tools')}"
      class="fixed lg:sticky top-0 lg:top-16 left-0 z-50 lg:z-20 w-[260px] h-[100dvh] lg:h-[calc(100vh-4rem)] shrink-0 bg-[var(--np-surface)] border-r border-[var(--np-border)] flex flex-col justify-between overflow-y-auto transition-transform duration-200 ease-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"
    >
      <div class="p-3.5 lg:p-4 space-y-3.5 lg:space-y-5">
        <!-- Mobile Drawer Header -->
        <div class="flex lg:hidden items-center justify-between pb-2.5 border-b border-[var(--np-border)]">
          <a href="/" data-sidebar-nav class="flex items-center gap-2 font-bold text-base text-[var(--np-text)]">
            ${brandEmblemAnimated(26)}
            <span>${t(lang, BRAND.nameBn, BRAND.nameEn)}</span>
          </a>
          <button
            type="button"
            data-action="close-sidebar"
            aria-label="${t(lang, 'মেনু বন্ধ করুন', 'Close menu')}"
            class="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)]"
          >
            ${icons.close}
          </button>
        </div>

        <!-- Top Widget: Quick Tasbih & Qibla -->
        <div
          id="np-sidebar-tasbih"
          class="rounded-xl p-3.5 lg:p-4 bg-[var(--np-primary)] text-[var(--np-primary-text)]"
        >
          <div class="flex items-center justify-between gap-2 text-[11px] opacity-85">
            <span>${t(lang, 'ডিজিটাল তাসবিহ ও কিবলা', 'Tasbih & Qibla')}</span>
            <a href="/tasbih" data-sidebar-nav class="hover:underline font-semibold shrink-0">${t(lang, 'সব জিকির', 'All dhikr')} →</a>
          </div>
          <div class="mt-2 space-y-1" role="group" aria-label="${t(lang, 'জিকির নির্বাচন', 'Choose dhikr')}">
            ${DHIKR_PRESETS.map((preset) => {
              const count = Math.max(0, Math.min(preset.target, tasbih.counts[preset.id] ?? 0));
              const active = preset.id === tasbih.active;
              return `<button
                type="button"
                data-tasbih-select="${preset.id}"
                class="relative block w-full overflow-hidden rounded-md px-2 py-1.5 text-left text-[11.5px] transition-colors hover:bg-white/15 ${active ? 'bg-white/20 font-bold' : 'opacity-75'}"
                aria-pressed="${active ? 'true' : 'false'}"
              >
                <span class="flex items-center justify-between gap-2">
                  <span class="truncate">${escapeHtml(lang === 'bn' ? preset.bn : preset.en)}</span>
                  <span data-tasbih-total class="shrink-0 tabular-nums text-[10px] opacity-80">${localizeNumber(
                    count,
                    lang
                  )}/${localizeNumber(preset.target, lang)}</span>
                </span>
                <span class="absolute inset-x-0 bottom-0 h-[2px] bg-white/15">
                  <span
                    data-tasbih-bar="${preset.id}"
                    class="block h-full bg-white/85 transition-[width] duration-200"
                    style="width:${Math.round((count / preset.target) * 100)}%"
                  ></span>
                </span>
              </button>`;
            }).join('')}
          </div>
          <div class="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              data-tasbih-tap
              class="flex-1 rounded-xl bg-white/12 hover:bg-white/[0.18] active:scale-[0.99] transition-all py-2 text-center"
              aria-label="${t(lang, 'জিকির গণনা বাড়ান', 'Increase dhikr count')}"
            >
              <span id="np-tasbih-count" class="block text-2xl font-bold tabular-nums leading-tight">${localizeNumber(
                Math.min(activeDhikr(tasbih).target, tasbih.counts[tasbih.active] ?? 0),
                lang
              )}/${localizeNumber(activeDhikr(tasbih).target, lang)}</span>
              <span class="block text-[10px] opacity-80">${t(lang, 'ট্যাপ করুন', 'Tap to count')}</span>
            </button>
            <button
              type="button"
              data-tasbih-reset
              class="h-[46px] w-[46px] shrink-0 rounded-xl bg-black/20 hover:bg-black/30 transition-colors inline-flex items-center justify-center"
              aria-label="${t(lang, 'গণনা রিসেট করুন', 'Reset count')}"
              title="${t(lang, 'রিসেট', 'Reset')}"
            >
              ${icons.repeat}
            </button>
          </div>
          <div class="mt-2.5 pt-2 border-t border-white/20 flex items-center justify-between gap-2 text-[10.5px]">
            <span id="sidebar-date-h" class="truncate">${escapeHtml(hijriLabel(now, lang))}</span>
            <span class="shrink-0 rounded-full bg-black/25 px-2 py-0.5 font-semibold tabular-nums">
              ${t(lang, 'কিবলা', 'Qibla')}: ${localizeNumber(Math.round(qiblaBearing), lang)}° ${escapeHtml(
                shortCardinal(qiblaBearing, lang)
              )}
            </span>
          </div>
        </div>

        <!-- Listen + language controls (moved here from the header) -->
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-action="listen-page"
            data-listen-btn
            class="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-soft)]/60 text-xs font-semibold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors"
            aria-label="${t(lang, 'এই পেজ শুনুন', 'Listen to this page')}"
            aria-pressed="false"
            title="${t(lang, 'এই পেজ পড়ে শোনান', 'Read this page aloud')}"
          >
            ${icons.volume}
            <span>${t(lang, 'শুনুন', 'Listen')}</span>
          </button>
          ${
            cmsLayout.showLang
              ? `<button
                  type="button"
                  data-action="toggle-lang"
                  class="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-soft)]/60 text-xs font-bold text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors"
                  aria-label="${t(lang, 'ভাষা পরিবর্তন করুন', 'Switch language')}"
                >
                  ${icons.compass}
                  <span>${lang === 'bn' ? 'EN' : 'বাংলা'}</span>
                </button>`
              : ''
          }
        </div>

        <!-- Tools Menu (Daily Worship Utilities) -->
        <div>
          <p class="px-2.5 mb-1.5 text-[11px] font-semibold text-[var(--np-text-muted)] tracking-wide">
            ${t(lang, 'ইবাদত টুলস', 'Worship Tools')}
          </p>
          <nav class="space-y-0.5" aria-label="${t(lang, 'মূল পাঠ মডিউল', 'Core learning modules')}">
            ${coreTools
              .map((item) => {
                const active = isActive(currentPath, item.href);
                return `<a
                  href="${item.href}"
                  data-sidebar-nav
                  ${active ? 'aria-current="page"' : ''}
                  class="flex items-start gap-2.5 px-2.5 py-2 rounded-lg transition-colors ${active ? 'bg-[var(--np-primary-soft)]' : 'hover:bg-[var(--np-surface-soft)]'}"
                >
                  <span class="shrink-0 mt-0.5 ${active ? 'text-[var(--np-primary)]' : 'text-[var(--np-text-muted)]'}">${item.icon}</span>
                  <span class="min-w-0">
                    <span class="block truncate text-sm font-semibold ${active ? 'text-[var(--np-primary)]' : 'text-[var(--np-text)]'}">${item.label}</span>
                    <span class="block truncate text-[10.5px] text-[var(--np-text-muted)]">${item.subtitle}</span>
                  </span>
                </a>`;
              })
              .join('')}
          </nav>
          ${
            toolItems.length > 0
              ? `<p class="px-2.5 mt-3 mb-1 text-[10px] font-bold uppercase tracking-wide text-[var(--np-text-muted)]">${t(lang, 'আরও টুলস', 'More tools')}</p>
                 <nav class="space-y-0.5" aria-label="${t(lang, 'টুলস তালিকা', 'Tools menu')}">
                  ${toolItems
                    .map((item) => {
                      const active = isActive(currentPath, item.href);
                      return `<a
                        href="${item.href}"
                        data-sidebar-nav
                        ${active ? 'aria-current="page"' : ''}
                        class="flex items-center gap-3 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${active ? 'bg-[var(--np-primary-soft)] text-[var(--np-primary)] font-semibold' : 'text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)]'}"
                      >
                        <span class="shrink-0 ${active ? 'text-[var(--np-primary)]' : 'text-[var(--np-text-muted)]'}">${item.icon}</span>
                        <span class="truncate whitespace-nowrap">${item.label}</span>
                      </a>`;
                    })
                    .join('')}
                 </nav>`
              : ''
          }
        </div>

        <!-- Mobile-only Reading Navigation Links -->
        <div class="lg:hidden pt-2.5 border-t border-[var(--np-border)]">
          <p class="px-2.5 mb-1.5 text-[11px] font-semibold text-[var(--np-text-muted)] tracking-wide">
            ${t(lang, 'পাঠ বিভাগ', 'Reading Sections')}
          </p>
          <nav class="grid grid-cols-2 gap-1">
            ${mobileReadingLinks
              .map((item) => {
                const active = isActive(currentPath, item.match ?? item.href);
                return `<a href="${item.href}" data-sidebar-nav class="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${active ? 'bg-[var(--np-primary-soft)] text-[var(--np-primary)] font-semibold' : 'text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">${item.label}</a>`;
              })
              .join('')}
          </nav>
        </div>
      </div>

      <!-- Bottom Widget: Saved Bookmarks -->
      <div class="p-3.5 lg:p-4 border-t border-[var(--np-border)] space-y-2 shrink-0">
        <a
          href="/bookmarks"
          data-sidebar-nav
          ${isActive(currentPath, '/bookmarks') ? 'aria-current="page"' : ''}
          class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition-colors ${isActive(currentPath, '/bookmarks') ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] bg-[var(--np-surface-soft)]/50 text-[var(--np-text)] hover:border-[var(--np-primary)]'}"
        >
          <span class="flex items-center gap-2.5 text-sm font-medium min-w-0">
            <span class="text-[var(--np-gold)] shrink-0">${icons.bookmark(savedCount > 0)}</span>
            <span class="truncate whitespace-nowrap">${t(lang, 'সংরক্ষিত বুকমার্ক', 'Saved Bookmarks')}</span>
          </span>
          <span id="sidebar-bookmark-count" class="text-xs font-bold tabular-nums text-[var(--np-primary)] shrink-0">
            ${localizeNumber(savedCount, lang)}
          </span>
        </a>
      </div>
    </aside>
  `;
}

function hijriLabel(date: Date, lang: Language): string {
  const h = gregorianToHijri(date);
  return lang === 'bn'
    ? `${localizeNumber(h.day, lang)} ${h.monthNameBn} ${localizeNumber(h.year, lang)} হিজরি`
    : `${h.day} ${h.monthNameEn} ${h.year} AH`;
}

export function startSidebarCountdown() {
  if (sidebarTimer !== null) {
    window.clearInterval(sidebarTimer);
    sidebarTimer = null;
  }
  sidebarTimer = window.setInterval(() => {
    const hEl = document.getElementById('sidebar-date-h');
    if (!hEl) return;
    const lang = getState().prefs.language;
    hEl.textContent = hijriLabel(new Date(), lang);
  }, 60000);
}

export function renderMobileBottomNav(currentPath: string, lang: Language): string {
  const tabs = [
    { href: '/', icon: icons.home, label: t(lang, 'হোম', 'Home') },
    { href: '/namaz', icon: icons.pray, label: t(lang, 'নামাজ', 'Salah') },
    { href: '/quran', icon: icons.book, label: t(lang, 'কুরআন', 'Quran') },
    { href: '/dua', icon: icons.heart, label: t(lang, 'দোয়া', 'Duas') },
    { href: '/settings', icon: icons.grid, label: t(lang, 'আরও', 'More') },
  ];

  const isMoreActive = ['/settings', '/course', '/library', '/biographies', '/biography', '/seerah', '/history', '/productive-life', '/basics', '/names', '/janazah', '/qurbani', '/tasbih', '/zakat', '/qibla', '/calendar', '/ramadan', '/hajj', '/umrah', '/hadith', '/bookmarks', '/prayer-times', '/about', '/sources', '/privacy', '/terms', '/contact'].some((p) =>
    isActive(currentPath, p)
  );

  return `
    <nav class="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 pb-safe bg-[var(--np-surface)]/95 backdrop-blur-md border-t border-[var(--np-border)]" aria-label="${t(lang, 'মোবাইল নেভিগেশন', 'Mobile navigation')}">
      <div class="grid grid-cols-5 h-full max-w-lg mx-auto">
        ${tabs
          .map((tab) => {
            const active = tab.href === '/settings' ? isMoreActive : isActive(currentPath, tab.href);
            return `<a href="${tab.href}" ${active ? 'aria-current="page"' : ''} class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors min-h-[44px] ${active ? 'text-[var(--np-primary)] font-semibold' : 'text-[var(--np-text-muted)]'}">
              <span>${tab.icon}</span>
              <span class="leading-none whitespace-nowrap">${tab.label}</span>
            </a>`;
          })
          .join('')}
      </div>
    </nav>
  `;
}

export function renderFooter(_lang: Language): string {
  const rssIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1.5" fill="currentColor" stroke="none"/></svg>`;
  const cmsLayout = getCmsConfig().layout;
  const row1 = cmsLayout.footerLinks.filter((l) => l.group === 'row1');
  const row2 = cmsLayout.footerLinks.filter((l) => l.group === 'row2');
  const row3 = cmsLayout.footerLinks.filter((l) => l.group === 'row3');
  const safeLogo = cmsLayout.logoUrl && isSafeUrl(cmsLayout.logoUrl) ? cmsLayout.logoUrl : '';

  const renderLink = (l: typeof cmsLayout.footerLinks[number]) => {
    const href = isSafeUrl(l.href) ? l.href : '/';
    const ext = l.external ? 'target="_blank" rel="noopener noreferrer"' : '';
    const rssType = l.rss ? 'type="application/rss+xml"' : '';
    return `<a href="${escapeHtml(href)}" ${ext} ${rssType} class="${l.rss ? 'inline-flex items-center gap-1.5' : ''} hover:text-[var(--np-primary)] transition-colors whitespace-nowrap">${l.rss ? rssIcon : ''}<span>${escapeHtml(l.label)}</span></a>`;
  };

  return `
    <footer class="mt-12 pb-16 lg:pb-0 bg-[var(--np-surface)] border-t border-[var(--np-border)]">
      <div class="w-full max-w-full px-4 md:px-6 pt-10 pb-8">
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div class="shrink-0">
            <a href="/" class="inline-flex items-center gap-2.5 text-[var(--np-text)] font-bold text-lg hover:opacity-90 transition-opacity">
              ${safeLogo ? `<img src="${escapeHtml(safeLogo)}" alt="" class="h-6 w-6 rounded object-cover" />` : brandEmblem(26)}
              <span>${escapeHtml(cmsLayout.brandName || BRAND.nameBn)}</span>
            </a>
          </div>

          <div class="flex flex-col items-start md:items-end gap-3 text-sm text-[var(--np-text-secondary)]">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              ${row1.map(renderLink).join('<span class="text-[var(--np-border-strong)] select-none" aria-hidden="true">|</span>')}
            </div>
            <div>
              ${row2.map(renderLink).join('<span class="text-[var(--np-border-strong)] select-none" aria-hidden="true">|</span>')}
            </div>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              ${row3.map(renderLink).join('<span class="text-[var(--np-border-strong)] select-none" aria-hidden="true">|</span>')}
            </div>
          </div>
        </div>

        <div class="mt-8 pt-5 border-t border-[var(--np-border)] flex items-center justify-between gap-4">
          <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(cmsLayout.copyrightText || '© 2026 নূরপথ')}</p>
        </div>
      </div>
    </footer>
  `;
}

function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  const m = Math.floor(safe / 60);
  const sec = safe % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function renderAudioDock(lang: Language): string {
  const audio = getAudioState();
  if (!audio.surahNumber) return '';
  const reciter = getActiveReciter();
  const activeMeta = QURAN_META.find((s) => s.number === audio.surahNumber);
  const displayTitle = activeMeta
    ? lang === 'bn'
      ? `সূরা ${activeMeta.nameBn}`
      : `Surah ${activeMeta.nameEn}`
    : audio.title;
  const errorText = audio.error
    ? t(
        lang,
        'অনলাইন অডিও এখন উপলব্ধ নয় (অফলাইন বা নেটওয়ার্ক বাধা)।',
        'Audio stream unavailable offline or blocked by network.'
      )
    : `${lang === 'bn' ? reciter.nameBn : reciter.nameEn} · ${t(lang, 'আয়াত', 'Ayah')} ${localizeNumber(audio.ayahNumber, lang)} / ${localizeNumber(audio.totalAyahs, lang)}`;
  return `
    <div id="np-audio-dock" class="fixed bottom-16 lg:bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(640px,94vw)] np-surface rounded-xl px-4 py-2.5 shadow-lg border border-[var(--np-primary)]/25">
      <div class="flex items-center justify-between gap-3">
        <a href="/quran/${audio.surahNumber}" class="min-w-0 group">
          <div class="text-sm font-semibold truncate text-[var(--np-text)] group-hover:text-[var(--np-primary)] transition-colors">${displayTitle}</div>
          <div class="text-xs truncate ${audio.error ? 'text-[var(--np-gold)]' : 'text-[var(--np-text-muted)]'}">
            ${errorText}
          </div>
        </a>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-audio="prev" class="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'পূর্ববর্তী আয়াত', 'Previous ayah')}">${icons.chevronLeft}</button>
          <button type="button" data-audio="toggle" class="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg np-btn-primary" aria-label="${audio.playing ? t(lang, 'বিরতি', 'Pause') : t(lang, 'চালান', 'Play')}">${audio.playing ? icons.pause : icons.play}</button>
          <button type="button" data-audio="next" class="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'পরবর্তী আয়াত', 'Next ayah')}">${icons.chevronRight}</button>
          <button type="button" data-audio="repeat" class="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg ${audio.repeat ? 'bg-[var(--np-primary-soft)] text-[var(--np-primary)]' : 'hover:bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]'}" aria-label="${t(lang, 'পুনরাবৃত্তি', 'Repeat ayah')}">${icons.repeat}</button>
          <label class="sr-only" for="np-audio-repeat-times">${t(lang, 'আয়াত কতবার পুনরাবৃত্তি', 'Repeat ayah times')}</label>
          <select id="np-audio-repeat-times" data-audio-repeat-times class="h-8 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] text-[11px] font-semibold px-1 text-[var(--np-text-secondary)]" aria-label="${t(lang, 'পুনরাবৃত্তি সংখ্যা', 'Repeat count')}">
            ${[0, 2, 3, 5, 10].map((n) => `<option value="${n}" ${audio.repeatTimes === n ? 'selected' : ''}>${n === 0 ? t(lang, '১×', '1×') : `×${localizeNumber(n, lang)}`}</option>`).join('')}
          </select>
          <button type="button" data-audio="stop" class="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--np-surface-soft)] text-[var(--np-text-muted)]" aria-label="${t(lang, 'বন্ধ করুন', 'Close player')}">${icons.close}</button>
        </div>
      </div>
      <div class="mt-2 flex items-center gap-2.5">
        <span data-audio-elapsed class="text-[10px] tabular-nums text-[var(--np-text-muted)] w-9 text-right shrink-0">${formatClock(audio.currentTime)}</span>
        <label class="sr-only" for="np-audio-seek">${t(lang, 'তেলাওয়াতের অগ্রগতি', 'Recitation progress')}</label>
        <input
          id="np-audio-seek"
          data-audio-seek
          type="range"
          min="0"
          max="1000"
          value="${audio.duration > 0 ? Math.round((audio.currentTime / audio.duration) * 1000) : 0}"
          step="1"
          class="np-audio-seek flex-1"
          aria-valuetext="${formatClock(audio.currentTime)} / ${formatClock(audio.duration)}"
        />
        <span data-audio-duration class="text-[10px] tabular-nums text-[var(--np-text-muted)] w-9 shrink-0">${formatClock(audio.duration)}</span>
      </div>
    </div>
  `;
}

export function bindShellActions(root: HTMLElement) {
  root.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('[data-action="toggle-sidebar"]')) {
      setSidebarOpen(!sidebarOpen);
      return;
    }

    if (target.closest('[data-action="close-sidebar"]')) {
      setSidebarOpen(false);
      return;
    }

    if (target.closest('[data-sidebar-nav]')) {
      closeSidebarIfOpen();
    }

    if (target.closest('[data-action="open-search"]')) {
      closeSidebarIfOpen();
      openSearchModal();
      return;
    }

    const tasbihWidget = target.closest('#np-sidebar-tasbih') as HTMLElement | null;
    if (tasbihWidget) {
      const lang = getState().prefs.language;
      const tasbihState = readTasbih();
      const preset = activeDhikr(tasbihState);
      const selectBtn = target.closest('[data-tasbih-select]') as HTMLElement | null;
      if (selectBtn?.dataset.tasbihSelect) {
        tasbihState.active = selectBtn.dataset.tasbihSelect;
        writeTasbih(tasbihState);
        paintTasbih(tasbihWidget, lang);
        return;
      }
      if (target.closest('[data-tasbih-tap]')) {
        const current = tasbihState.counts[preset.id] ?? 0;
        if (current >= preset.target) {
          showToast(t(lang, 'লক্ষ্য পূর্ণ হয়েছে — রিসেট করুন', 'Target reached — reset to start again'));
          return;
        }
        tasbihState.counts[preset.id] = current + 1;
        writeTasbih(tasbihState);
        paintTasbih(tasbihWidget, lang);
        if (tasbihState.counts[preset.id] >= preset.target) {
          showToast(t(lang, 'লক্ষ্য পূর্ণ হয়েছে', 'Target complete'));
        }
        return;
      }
      if (target.closest('[data-tasbih-reset]')) {
        tasbihState.counts[preset.id] = 0;
        writeTasbih(tasbihState);
        paintTasbih(tasbihWidget, lang);
        return;
      }
    }

    if (target.closest('[data-action="listen-page"]')) {
      togglePageNarration();
      return;
    }

    if (target.closest('[data-action="open-auth"]')) {
      closeSidebarIfOpen();
      openAuthModal();
      return;
    }

    const langBtn = target.closest('[data-action="toggle-lang"]');
    if (langBtn) {
      const next = getState().prefs.language === 'bn' ? 'en' : 'bn';
      updatePrefs({ language: next });
      return;
    }

    if (target.closest('[data-brand-logo]')) {
      if (registerAdminSecretTap()) return;
    }

    if (target.closest('[data-action="reader-settings"]')) {
      setReaderPanelOpen(!isReaderPanelOpen());
      renderReaderPanelNow();
      return;
    }

    if (target.closest('[data-reader-close]')) {
      setReaderPanelOpen(false);
      renderReaderPanelNow();
      return;
    }

    const presetBtn = target.closest('[data-reader-preset]') as HTMLElement | null;
    if (presetBtn?.dataset.readerPreset) {
      choosePreset(presetBtn.dataset.readerPreset);
      return;
    }

    if (target.closest('[data-reader-auto]')) {
      updatePrefs({ autoTheme: !getState().prefs.autoTheme });
      return;
    }

    const fontBtn = target.closest('[data-font-choice]') as HTMLElement | null;
    if (fontBtn?.dataset.fontChoice) {
      updatePrefs({ readerFont: fontBtn.dataset.fontChoice as AppPreferences['readerFont'] });
      return;
    }

    const leadingBtn = target.closest('[data-reader-leading]') as HTMLElement | null;
    if (leadingBtn?.dataset.readerLeading) {
      updatePrefs({ readerLeading: Number(leadingBtn.dataset.readerLeading) });
      return;
    }

    if (target.closest('[data-reader-saved]')) {
      setReaderPanelOpen(false);
      renderReaderPanelNow();
      closeSidebarIfOpen();
      navigate('/bookmarks');
      return;
    }

    const juzModalBtn = target.closest('[data-open-juz-modal]') as HTMLElement | null;
    if (juzModalBtn) {
      const init = Number(juzModalBtn.dataset.juzInitial) || 1;
      openJuzModal(init);
      return;
    }

    const audioBtn = target.closest('[data-audio]') as HTMLElement | null;
    if (audioBtn) {
      const cmd = audioBtn.dataset.audio;
      if (cmd === 'toggle') togglePlayPause();
      if (cmd === 'prev') prevAyah();
      if (cmd === 'next') nextAyah();
      if (cmd === 'repeat') toggleRepeat();
      if (cmd === 'stop') stopAudio();
    }
  });

  root.addEventListener('input', (e) => {
    const seek = (e.target as HTMLElement | null)?.closest('[data-audio-seek]') as HTMLInputElement | null;
    if (!seek) return;
    seekAudioRatio(Number(seek.value) / 1000);
  });

  root.addEventListener('change', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-audio-repeat-times]')) {
      setRepeatTimes(Number((target as HTMLSelectElement).value) || 0);
    }
  });

  root.addEventListener('input', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-reader-scale]')) {
      applyReaderScaleFromInput(target as HTMLInputElement);
    }
  });

  document.addEventListener('click', (e) => {
    if (!isReaderPanelOpen()) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('#np-reader-anchor')) return;
    setReaderPanelOpen(false);
    renderReaderPanelNow();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      openAdminLoginModal();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
      return;
    }
    if (e.key === 'Escape' && isReaderPanelOpen()) {
      setReaderPanelOpen(false);
      renderReaderPanelNow();
    }
    if (e.key === 'Escape' && sidebarOpen) {
      setSidebarOpen(false);
      closeSearchModal();
    }
  });
}
