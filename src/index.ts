import {
  bindShellActions,
  closeSidebarIfOpen,
  renderAudioDock,
  renderFooter,
  renderHeader,
  renderMobileBottomNav,
  renderSidebar,
} from './components/layout';
import { subscribeAudio } from './core/audioPlayer';
import { setFocusMode } from './components/readerChrome';
import { initAuth, isAdminSessionActive, subscribeAdminAuth, subscribeAuth } from './core/auth';
import { initReadingSync } from './core/readingSync';
import { loadCmsConfig, subscribeCms } from './core/cmsStore';
import { t } from './core/i18n';
import { openAdminLoginModal } from './components/adminLoginModal';
import { initRouter, onRouteChange, parseRoute, type RouteMatch } from './core/router';
import { applyRouteMeta } from './core/pageMeta';
import { applyThemeAndLang, getState, loadState, subscribe } from './core/store';
import { dismissSplash, mountSplash, pulseFavicon } from './core/bootExperience';
import { renderAdminPage } from './pages/admin';
import { renderBasicsPage } from './pages/basics';
import { renderBiographiesHubPage, renderBiographyProfilePage } from './pages/biographies';
import { renderCourseHubPage, renderCourseLessonPage } from './pages/course';
import { renderCourseQuizPage, renderSalahPosterPage } from './pages/courseExtras';
import { renderArticlePage } from './pages/article';
import { renderDuaPage } from './pages/dua';
import { renderHadithPage } from './pages/hadith';
import { renderRuqyahPage } from './pages/ruqyah';
import { renderHistoryPage } from './pages/history';
import { renderHomePage } from './pages/home';
import { renderInfoPage } from './pages/info';
import { renderJanazahPage } from './pages/janazah';
import { renderLibraryArticlePage, renderLibraryHubPage } from './pages/library';
import { renderNamazDetailPage, renderNamazHubPage, renderPurificationPage } from './pages/namaz';
import { renderMosquesPage } from './pages/mosques';
import { renderNamesPage } from './pages/names';
import { renderBookmarksPage, renderSearchPage, renderSettingsPage, type PWAInstallController } from './pages/personal';
import { renderPilgrimagePage } from './pages/pilgrimage';
import { renderProductiveLifePage } from './pages/productiveLife';
import { renderQuranHubPage, renderQuranReaderPage } from './pages/quran';
import { renderQuranGuidePage } from './pages/quranGuide';
import { renderQurbaniPage } from './pages/qurbani';
import { renderSeerahPage } from './pages/seerah';
import {
  renderCalendarPage,
  renderPrayerTimesPage,
  renderQiblaPage,
  renderTasbihPage,
  renderZakatPage,
} from './pages/utilities';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let isStandaloneMode = false;

const pwaController: PWAInstallController = {
  isInstallable: () => deferredInstallPrompt !== null,
  isIOS: () => /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase()),
  isStandalone: () =>
    isStandaloneMode ||
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true,
  async triggerInstall() {
    if (!deferredInstallPrompt) return false;
    await deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      isStandaloneMode = true;
      deferredInstallPrompt = null;
      renderApp();
      return true;
    }
    return false;
  },
};

let currentRoute: RouteMatch = parseRoute();
let cleanupPage: (() => void) | null = null;
let shellBound = false;

function resolvePage(route: RouteMatch) {
  const lang = getState().prefs.language;
  const [first, second, third] = route.segments;

  if (!first) return renderHomePage(lang);
  if (first === 'course') {
    if (!second) return renderCourseHubPage(lang);
    if (second === 'poster' || (second === 'practical-salah' && third === 'men-vs-women-poster')) {
      return renderSalahPosterPage(lang);
    }
    if (third === 'quiz') {
      return renderCourseQuizPage(second, lang);
    }
    return renderCourseLessonPage(second, third, lang);
  }
  if (first === 'basics') return renderBasicsPage(lang);
  if (first === 'names') return renderNamesPage(lang);
  if (first === 'janazah') return renderJanazahPage(lang);
  if (first === 'qurbani') return renderQurbaniPage(lang);
  if (first === 'namaz') {
    return second ? renderNamazDetailPage(second, lang) : renderNamazHubPage(lang);
  }
  if (first === 'wudu' || first === 'ghusl' || first === 'tayammum') {
    return renderPurificationPage(first, lang);
  }
  if (first === 'quran') {
    if (second === 'guide') return renderQuranGuidePage(lang);
    return second ? renderQuranReaderPage(Number(second), lang) : renderQuranHubPage(lang);
  }
  if (first === 'library') {
    return second ? renderLibraryArticlePage(second, lang) : renderLibraryHubPage(lang);
  }
  if (first === 'biographies') {
    const f =
      second === 'prophets' || second === 'sahaba' || second === 'sahabiyat' || second === 'scholars'
        ? second
        : 'all';
    return renderBiographiesHubPage(f, lang);
  }
  if (first === 'biography' && second) {
    return renderBiographyProfilePage(second, lang);
  }
  if (first === 'seerah') {
    return renderSeerahPage(lang);
  }
  if (first === 'history') {
    return renderHistoryPage(lang);
  }
  if (first === 'productive-life') {
    return renderProductiveLifePage(lang);
  }
  if (first === 'hadith') {
    return renderHadithPage(second, lang);
  }
  if (first === 'dua') {
    return renderDuaPage(second, route.segments[2], lang);
  }
  if (first === 'ruqyah') {
    return renderRuqyahPage(second, lang);
  }
  if (first === 'mosques') return renderMosquesPage(lang);
  if (first === 'prayer-times') return renderPrayerTimesPage(lang);
  if (first === 'qibla') return renderQiblaPage(lang);
  if (first === 'calendar') return renderCalendarPage(lang, false);
  if (first === 'ramadan') return renderCalendarPage(lang, true);
  if (first === 'tasbih') return renderTasbihPage(lang);
  if (first === 'zakat') return renderZakatPage(lang);
  if (first === 'hajj') return renderPilgrimagePage('hajj', lang);
  if (first === 'umrah') return renderPilgrimagePage('umrah', lang);
  if (first === 'search') return renderSearchPage(lang, route.query.get('q') ?? '');
  if (first === 'bookmarks') return renderBookmarksPage(lang);
  if (first === 'settings') return renderSettingsPage(lang, pwaController);
  if (first === 'about' || first === 'sources' || first === 'privacy' || first === 'terms' || first === 'contact') {
    return renderInfoPage(first, lang);
  }
  if (first === 'article' && second) return renderArticlePage(second, lang);
  if (first === 'admin' || first === 'cms') return renderAdminPage(lang);

  // Clean 404 route
  return {
    html: `<div class="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 class="text-3xl font-bold">${t(lang, 'পাতাটি পাওয়া যায়নি', 'Page Not Found')}</h1>
      <p class="text-sm text-[var(--np-text-secondary)]">${t(lang, 'আপনি যে ঠিকানাটি খুঁজছেন তা উপলব্ধ নয়।', 'The page you requested does not exist.')}</p>
      <a href="/" class="inline-flex np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'হোমপেজে ফিরে যান', 'Return Home')}</a>
    </div>`,
    mount: () => () => {},
  };
}

function renderApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const focusWasOn = document.body.classList.contains('np-focus-mode');
  if (cleanupPage) {
    cleanupPage();
    cleanupPage = null;
  }

  const lang = getState().prefs.language;
  const isOffline = !navigator.onLine;
  const page = resolvePage(currentRoute);
  const isDedicatedAdmin = currentRoute.segments[0] === 'admin' && isAdminSessionActive();
  applyRouteMeta(currentRoute, lang, isAdminSessionActive());

  if (isDedicatedAdmin) {
    root.innerHTML = `<div id="np-main" class="min-h-screen bg-[var(--np-bg)] text-[var(--np-text)]">${page.html}</div>`;
    if (!shellBound) {
      bindShellActions(root);
      shellBound = true;
    }
    const mainEl = root.querySelector('#np-main') as HTMLElement | null;
    if (mainEl) {
      cleanupPage = page.mount(mainEl) ?? null;
    }
    return;
  }

  root.innerHTML = `
    <div class="min-h-screen flex flex-col bg-[var(--np-bg)] text-[var(--np-text)]">
      <a href="#np-main" class="np-skip-link">${t(lang, 'মূল কনটেন্টে যান', 'Skip to main content')}</a>
      ${renderHeader(currentRoute.path, lang)}
      ${
        isOffline
          ? `<div role="status" class="bg-[#8C5A14] text-white text-xs text-center py-2 px-4 font-medium">
              ${t(lang, 'অফলাইন মোড — পূর্বে সংরক্ষিত পাঠ ও টুলস ব্যবহার করা যাচ্ছে।', 'Offline Mode — Showing bundled content & local data.')}
            </div>`
          : ''
      }
      <div class="flex flex-1 w-full min-w-0">
        ${renderSidebar(currentRoute.path, lang)}
        <div class="flex-1 min-w-0 flex flex-col justify-between">
          <main id="np-main" tabindex="-1" class="flex-1 w-full max-w-full min-w-0 pb-12 focus:outline-none">${page.html}</main>
          ${renderFooter(lang)}
        </div>
      </div>
      ${renderMobileBottomNav(currentRoute.path, lang)}
      ${renderAudioDock(lang)}
    </div>
  `;

  if (!shellBound) {
    bindShellActions(root);
    shellBound = true;
  }

  const mainEl = root.querySelector('#np-main') as HTMLElement | null;
  if (mainEl) {
    cleanupPage = page.mount(mainEl) ?? null;
  }

  // Store-driven re-renders used to drop the reader out of focus mode mid-read.
  if (focusWasOn && root.querySelector('.np-reader-aside, .np-reader-audio')) {
    setFocusMode(true);
  }
}

function paintDockProgress(dock: HTMLElement, currentTime: number, duration: number) {
  const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const seek = dock.querySelector('[data-audio-seek]') as HTMLInputElement | null;
  if (seek && document.activeElement !== seek) {
    seek.value = String(Math.round(pct * 10));
    seek.style.setProperty('--np-seek-pct', `${pct}%`);
    seek.setAttribute('aria-valuetext', `${formatClock(currentTime)} / ${formatClock(duration)}`);
  }
  const elapsed = dock.querySelector('[data-audio-elapsed]');
  if (elapsed) elapsed.textContent = formatClock(currentTime);
  const total = dock.querySelector('[data-audio-duration]');
  if (total) total.textContent = formatClock(duration);
}

function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const isProd = Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);
  if (!isProd) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('noorpath-static-')).map((k) => caches.delete(k))))
        .catch(() => {});
    }
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration optional on unsupported origins
    });
  });
}

const ADMIN_HASH = 'noorpath-admin';

function handleAdminHash() {
  if (window.location.hash.replace('#', '').toLowerCase() !== ADMIN_HASH) return;
  window.history.replaceState({}, '', window.location.pathname + window.location.search);
  openAdminLoginModal();
}

document.addEventListener('DOMContentLoaded', () => {
  mountSplash();
  // Failsafe: a thrown render must never leave the splash covering the app.
  window.setTimeout(() => dismissSplash(), 4000);
  loadState();
  loadCmsConfig();
  applyThemeAndLang();
  initRouter();
  handleAdminHash();
  window.addEventListener('hashchange', handleAdminHash);
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    applyThemeAndLang();
  });

  onRouteChange((match) => {
    closeSidebarIfOpen();
    currentRoute = match;
    pulseFavicon(700);
    renderApp();
  });

  subscribe(() => renderApp());
  subscribeCms(() => renderApp());
  subscribeAdminAuth(() => renderApp());
  subscribeAuth(() => renderApp());
  initAuth();
  initReadingSync();
  subscribeAudio((audio) => {
    const root = document.getElementById('app');
    if (!root) return;
    const oldDock = document.querySelector('#np-audio-dock');
    const dockKey = `${audio.surahNumber}:${audio.ayahNumber}:${audio.playing}:${audio.repeat}:${audio.repeatTimes}:${Boolean(audio.error)}`;
    if (oldDock && oldDock.getAttribute('data-dock-key') === dockKey) {
      paintDockProgress(oldDock as HTMLElement, audio.currentTime, audio.duration);
      return;
    }
    const html = renderAudioDock(getState().prefs.language);
    if (oldDock) oldDock.remove();
    if (html) {
      // Body-level so a transformed page wrapper can never break its fixed positioning.
      document.body.insertAdjacentHTML('beforeend', html);
      const fresh = document.querySelector('#np-audio-dock') as HTMLElement | null;
      if (fresh) {
        fresh.setAttribute('data-dock-key', dockKey);
        paintDockProgress(fresh, audio.currentTime, audio.duration);
      }
    }
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e as BeforeInstallPromptEvent;
    renderApp();
  });
  window.addEventListener('appinstalled', () => {
    isStandaloneMode = true;
    deferredInstallPrompt = null;
    renderApp();
  });
  window.addEventListener('online', () => renderApp());
  window.addEventListener('offline', () => renderApp());

  registerServiceWorker();
  try {
    renderApp();
  } finally {
    dismissSplash();
  }
});
