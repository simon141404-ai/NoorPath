import {
  getAdminAttemptsLeft,
  getAdminLockRemainingMs,
  isAdminSessionActive,
  loginSingleAdmin,
  ADMIN_MAX_ATTEMPTS,
} from '../core/auth';
import { escapeHtml, t } from '../core/i18n';
import { navigate } from '../core/router';
import { getState } from '../core/store';
import { localizeNumber } from '../core/calculations';
import type { Language } from '../types';
import { brandEmblem, icons } from './icons';
import { showToast } from './toast';

let modalEl: HTMLDivElement | null = null;
let errorText = '';
let busy = false;
let countdownTimer: number | null = null;

const TAP_WINDOW_MS = 3000;
const TAPS_TO_OPEN = 5;
let tapTimes: number[] = [];

export function isAdminLoginOpen(): boolean {
  return modalEl !== null;
}

/** Logo tapped five times inside 3s: the only visible way in. */
export function registerAdminSecretTap(): boolean {
  const now = Date.now();
  tapTimes = tapTimes.filter((ts) => now - ts < TAP_WINDOW_MS);
  tapTimes.push(now);
  if (tapTimes.length >= TAPS_TO_OPEN) {
    tapTimes = [];
    openAdminLoginModal();
    return true;
  }
  return false;
}

function formatRemaining(ms: number, lang: Language): string {
  const minutes = Math.ceil(ms / 60000);
  return t(
    lang,
    `${localizeNumber(minutes, lang)} মিনিট পর আবার চেষ্টা করুন।`,
    `Try again in ${minutes} minute(s).`
  );
}

function lockedMessage(lang: Language): string {
  return `${t(
    lang,
    'অ্যাডমিন লগইন ৩০ মিনিটের জন্য লক করা হয়েছে।',
    'Admin sign-in is locked for 30 minutes.'
  )} ${formatRemaining(getAdminLockRemainingMs(), lang)}`;
}

function renderMarkup(lang: Language): string {
  const lockedFor = getAdminLockRemainingMs();
  const locked = lockedFor > 0;
  const message = locked ? lockedMessage(lang) : errorText;

  return `
    <div class="fixed inset-0 z-[95] flex items-center justify-center px-4 py-8 bg-black/60 backdrop-blur-[3px]" data-admin-modal-backdrop role="dialog" aria-modal="true" aria-label="${t(
      lang,
      'সুরক্ষিত প্রবেশ',
      'Restricted access'
    )}">
      <div class="w-full max-w-sm rounded-2xl border border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text)] shadow-2xl overflow-hidden">
        <div class="flex items-center justify-between px-5 pt-4">
          <div class="inline-flex items-center gap-2">
            ${brandEmblem(26)}
            <span class="text-sm font-bold">${t(lang, 'সুরক্ষিত প্রবেশ', 'Restricted access')}</span>
          </div>
          <button type="button" data-admin-modal-close class="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)]" aria-label="${t(
            lang,
            'বন্ধ করুন',
            'Close'
          )}">${icons.close}</button>
        </div>

        <form id="np-admin-login-form" class="px-5 py-4 space-y-3.5" autocomplete="off" novalidate>
          <p class="text-[11.5px] leading-relaxed text-[var(--np-text-muted)]">
            ${t(lang, 'শুধুমাত্র অনুমোদিত ব্যবহারকারীর জন্য।', 'Authorised personnel only.')}
          </p>

          ${
            message
              ? `<div role="alert" class="rounded-lg px-3 py-2 text-[11.5px] leading-relaxed ${
                  locked
                    ? 'bg-[var(--np-danger-soft)] text-[var(--np-danger)]'
                    : 'bg-[var(--np-danger-soft)] text-[var(--np-danger)]'
                }">${escapeHtml(message)}</div>`
              : ''
          }

          <label class="block">
            <span class="block text-[11px] font-semibold text-[var(--np-text-secondary)] mb-1">${t(lang, 'ইমেইল', 'Email')}</span>
            <input
              name="email"
              type="email"
              required
              ${locked ? 'disabled' : ''}
              class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm text-[var(--np-text)] outline-none focus:border-[var(--np-primary)] disabled:opacity-60"
            />
          </label>

          <label class="block">
            <span class="block text-[11px] font-semibold text-[var(--np-text-secondary)] mb-1">${t(lang, 'পাসওয়ার্ড', 'Password')}</span>
            <input
              name="password"
              type="password"
              required
              ${locked ? 'disabled' : ''}
              class="w-full h-10 px-3 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm text-[var(--np-text)] outline-none focus:border-[var(--np-primary)] disabled:opacity-60"
            />
          </label>

          <button
            type="submit"
            ${locked || busy ? 'disabled' : ''}
            class="w-full min-h-[42px] rounded-lg np-btn-primary text-sm font-semibold disabled:opacity-60"
          >${busy ? t(lang, 'যাচাই করা হচ্ছে…', 'Verifying…') : t(lang, 'প্রবেশ করুন', 'Sign in')}</button>

          <p class="text-[10.5px] text-center text-[var(--np-text-muted)]">
            ${
              locked
                ? t(lang, 'লক সক্রিয় — এই সময়ে কোনো প্রবেশ সম্ভব নয়।', 'Locked — no sign-in is possible until it clears.')
                : t(
                    lang,
                    `সর্বোচ্চ ${localizeNumber(ADMIN_MAX_ATTEMPTS, lang)}টি ভুল চেষ্টার পর ৩০ মিনিটের লক। বাকি: ${localizeNumber(getAdminAttemptsLeft(), lang)}`,
                    `Locked for 30 minutes after ${ADMIN_MAX_ATTEMPTS} failed attempts. Left: ${getAdminAttemptsLeft()}`
                  )
            }
          </p>
        </form>
      </div>
    </div>
  `;
}

function paint() {
  if (!modalEl) return;
  const lang = getState().prefs.language;
  modalEl.innerHTML = renderMarkup(lang);
}

function bind() {
  if (!modalEl) return;
  const backdrop = modalEl.querySelector('[data-admin-modal-backdrop]');
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeAdminLoginModal();
  });
  modalEl.querySelector('[data-admin-modal-close]')?.addEventListener('click', () => closeAdminLoginModal());

  const form = modalEl.querySelector('#np-admin-login-form') as HTMLFormElement | null;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy || getAdminLockRemainingMs() > 0) return;
    const email = (form.querySelector('input[name="email"]') as HTMLInputElement)?.value?.trim() ?? '';
    const password = (form.querySelector('input[name="password"]') as HTMLInputElement)?.value ?? '';
    if (!email || !password) {
      errorText = t(getState().prefs.language, 'ইমেইল ও পাসওয়ার্ড দিন।', 'Enter both email and password.');
      paint();
      bind();
      return;
    }

    busy = true;
    errorText = '';
    paint();
    bind();

    const result = await loginSingleAdmin(email, password);
    busy = false;
    const lang = getState().prefs.language;

    if (result.ok) {
      closeAdminLoginModal();
      showToast(t(lang, 'স্বাগতম। CMS খোলা হচ্ছে…', 'Welcome. Opening the CMS…'));
      navigate('/admin');
      return;
    }

    const passwordField = form.querySelector('input[name="password"]') as HTMLInputElement | null;
    if (passwordField) passwordField.value = '';
    errorText =
      result.code === 'LOCKED'
        ? lockedMessage(lang)
        : t(lang, 'ভুল তথ্য। আবার চেষ্টা করুন।', 'Invalid credentials. Try again.');
    paint();
    bind();
  });
}

export function openAdminLoginModal() {
  if (modalEl || typeof document === 'undefined') return;
  if (isAdminSessionActive()) {
    navigate('/admin');
    return;
  }
  modalEl = document.createElement('div');
  modalEl.id = 'np-admin-login-root';
  document.body.appendChild(modalEl);
  paint();
  bind();
  document.addEventListener('keydown', onKeyDown);
  countdownTimer = window.setInterval(() => {
    if (!modalEl) return;
    if (getAdminLockRemainingMs() > 0) {
      paint();
      bind();
    }
  }, 30000);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeAdminLoginModal();
}

export function closeAdminLoginModal() {
  if (countdownTimer !== null) {
    window.clearInterval(countdownTimer);
    countdownTimer = null;
  }
  document.removeEventListener('keydown', onKeyDown);
  modalEl?.remove();
  modalEl = null;
  busy = false;
  errorText = '';
  tapTimes = [];
}
