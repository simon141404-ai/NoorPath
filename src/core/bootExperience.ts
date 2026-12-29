/**
 * Boot experience: the animated NoorPath splash and the animated browser-tab favicon.
 *
 * The splash is plain DOM injected before the first render and removed once the app has
 * painted. The favicon is drawn on a 32×32 canvas while the app is loading and restored to
 * the static SVG as soon as it finishes, so the interval never outlives the work.
 */

const SPLASH_ID = 'np-splash';
const MIN_SPLASH_MS = 520;

let splashShownAt = 0;
let splashTimer: number | null = null;
let faviconTimer: number | null = null;
let faviconFrames = 0;
let originalIconHref: string | null = null;

function logoMarkup(size: number): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" class="np-logo-motion">
    <g class="np-logo-ring-a">
      <rect x="11" y="11" width="26" height="26" rx="2.5" stroke="#D7AE62" stroke-width="2.2"/>
    </g>
    <g class="np-logo-ring-b">
      <rect x="11" y="11" width="26" height="26" rx="2.5" transform="rotate(45 24 24)" stroke="#D7AE62" stroke-width="2.2"/>
    </g>
    <g class="np-logo-crescent">
      <path d="M27.5 16.5 A8.2 8.2 0 1 0 27.5 31.5 A6.2 6.2 0 1 1 27.5 16.5 Z" fill="#0C4A3A"/>
    </g>
    <circle class="np-logo-dot" cx="29.5" cy="24" r="1.7" fill="#D7AE62"/>
  </svg>`;
}

export function mountSplash() {
  if (typeof document === 'undefined' || document.getElementById(SPLASH_ID)) return;
  const overlay = document.createElement('div');
  overlay.id = SPLASH_ID;
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.setAttribute('aria-label', 'নূরপথ লোড হচ্ছে');
  overlay.className = 'np-splash';
  overlay.innerHTML = `
    <div class="np-splash-inner">
      <div class="np-splash-halo"></div>
      <div class="np-splash-logo">${logoMarkup(78)}</div>
      <p class="np-splash-title">নূরপথ</p>
      <p class="np-splash-sub">জ্ঞানের আলোয় পথ চলা</p>
      <div class="np-splash-track"><span class="np-splash-bar"></span></div>
    </div>
  `;
  document.body.appendChild(overlay);
  splashShownAt = Date.now();
  startFaviconSpinner();
}

export function dismissSplash() {
  const overlay = document.getElementById(SPLASH_ID);
  if (!overlay) {
    stopFaviconSpinner();
    return;
  }
  const wait = Math.max(0, MIN_SPLASH_MS - (Date.now() - splashShownAt));
  if (splashTimer !== null) window.clearTimeout(splashTimer);
  splashTimer = window.setTimeout(() => {
    overlay.classList.add('np-splash-out');
    window.setTimeout(() => {
      overlay.remove();
      stopFaviconSpinner();
    }, 320);
  }, wait);
}

function iconLink(): HTMLLinkElement {
  let link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  return link;
}

function drawFavicon(ctx: CanvasRenderingContext2D, angle: number) {
  const size = 32;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#0C4A3A';
  ctx.beginPath();
  ctx.arc(16, 16, 15, 0, Math.PI * 2);
  ctx.fill();

  // rotating gold loading arc
  ctx.strokeStyle = '#D7AE62';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(16, 16, 12.4, angle, angle + Math.PI * 1.25);
  ctx.stroke();

  // crescent + star, static so the mark stays recognisable while spinning
  ctx.fillStyle = '#F7F1E3';
  ctx.beginPath();
  ctx.arc(15.6, 16, 6.2, Math.PI * 0.32, Math.PI * 1.68, false);
  ctx.arc(18.2, 16, 5.1, Math.PI * 1.62, Math.PI * 0.38, true);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#D7AE62';
  ctx.beginPath();
  ctx.arc(21.4, 11.6, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

export function startFaviconSpinner() {
  if (typeof document === 'undefined') return;
  if (faviconTimer !== null) return;
  const link = iconLink();
  if (originalIconHref === null) originalIconHref = link.getAttribute('href') ?? '/icon.svg';

  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const render = () => {
    drawFavicon(ctx, (faviconFrames * Math.PI) / 12);
    faviconFrames += 1;
    link.href = canvas.toDataURL('image/png');
  };
  render();
  faviconTimer = window.setInterval(render, 60);
}

export function stopFaviconSpinner() {
  if (faviconTimer !== null) {
    window.clearInterval(faviconTimer);
    faviconTimer = null;
  }
  if (typeof document === 'undefined') return;
  if (originalIconHref !== null) {
    iconLink().href = originalIconHref;
  }
  faviconFrames = 0;
}

/** Brief tab-icon spin for in-app route changes (skipped when the splash is already running). */
export function pulseFavicon(ms = 900) {
  if (typeof document === 'undefined' || document.getElementById(SPLASH_ID)) return;
  startFaviconSpinner();
  window.setTimeout(() => stopFaviconSpinner(), ms);
}
