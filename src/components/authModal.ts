import {
  getAuthState,
  refreshAuthCapabilities,
  requestEmailOtp,
  signInWithGooglePopup,
  signOutCurrentUser,
  verifyEmailOtp,
} from '../core/auth';
import { escapeHtml, t } from '../core/i18n';
import { getState } from '../core/store';
import { icons } from './icons';
import { showToast } from './toast';

const MODAL_ID = 'np-auth-modal';

interface AuthModalState {
  step: 'main' | 'otp-code';
  email: string;
  loading: boolean;
  error: string;
  info: string;
}

let modalState: AuthModalState = {
  step: 'main',
  email: '',
  loading: false,
  error: '',
  info: '',
};

let escHandlerBound = false;

function googleIconSvg(): string {
  return `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" class="shrink-0">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>`;
}

export function closeAuthModal() {
  const existing = document.getElementById(MODAL_ID);
  if (existing) existing.remove();
  document.body.style.overflow = '';
  modalState = { step: 'main', email: '', loading: false, error: '', info: '' };
}

function renderModalBody(): string {
  const lang = getState().prefs.language;
  const authState = getAuthState();
  const user = authState.user;

  if (user) {
    const initial = escapeHtml((user.displayName || user.email).slice(0, 1).toUpperCase());
    const avatar =
      user.photoURL && user.photoURL.startsWith('https://')
        ? `<img src="${escapeHtml(user.photoURL)}" alt="" referrerpolicy="no-referrer" class="h-12 w-12 rounded-full object-cover border border-[var(--np-border)]" />`
        : `<div class="h-12 w-12 rounded-full bg-[var(--np-primary)] text-[var(--np-primary-text)] flex items-center justify-center text-lg font-bold">${initial}</div>`;

    return `
      <div class="space-y-5">
        <div class="flex items-center gap-3.5 p-4 rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)]">
          ${avatar}
          <div class="min-w-0">
            <p class="font-bold text-base text-[var(--np-text)] truncate">${escapeHtml(user.displayName)}</p>
            <p class="text-xs text-[var(--np-text-muted)] truncate">${escapeHtml(user.email)}</p>
            <p class="text-[11px] font-medium text-[var(--np-primary)] mt-0.5">
              ${
                user.provider === 'google'
                  ? t(lang, 'Google অ্যাকাউন্ট দ্বারা সংযুক্ত', 'Signed in with Google')
                  : t(lang, 'Gmail OTP দ্বারা যাচাইকৃত', 'Verified via Gmail OTP')
              }
            </p>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 text-xs text-[var(--np-text-muted)] px-1">
          <span>${t(lang, 'আপনার বুকমার্ক ও ইবাদত ট্র্যাকার সিঙ্ক হচ্ছে।', 'Bookmarks & Daily Ibadah Tracker active.')}</span>
        </div>
        <div class="flex items-center justify-end gap-2.5">
          <button type="button" data-auth-close class="px-4 py-2 rounded-lg text-sm font-medium np-btn-secondary">
            ${t(lang, 'বন্ধ করুন', 'Close')}
          </button>
          <button type="button" data-auth-signout class="px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--np-danger-soft)] text-[var(--np-danger)] hover:opacity-90 transition-opacity">
            ${t(lang, 'সাইন আউট', 'Sign Out')}
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-4">
      ${
        modalState.error
          ? `<div role="alert" class="rounded-lg px-3.5 py-2.5 text-xs bg-[var(--np-danger-soft)] text-[var(--np-danger)] border border-[var(--np-danger)]/20 leading-relaxed">${escapeHtml(modalState.error)}</div>`
          : ''
      }
      ${
        modalState.info
          ? `<div role="status" class="rounded-lg px-3.5 py-2.5 text-xs bg-[var(--np-primary-soft)] text-[var(--np-primary)] border border-[var(--np-primary)]/20 leading-relaxed">${escapeHtml(modalState.info)}</div>`
          : ''
      }

      ${
        modalState.step === 'main'
          ? `
        <button
          type="button"
          data-auth-google
          ${modalState.loading ? 'disabled' : ''}
          class="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--np-border-strong)] bg-[var(--np-surface)] hover:bg-[var(--np-surface-soft)] text-[var(--np-text)] text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
        >
          ${googleIconSvg()}
          <span>${t(lang, 'Google দিয়ে সাইন ইন করুন', 'Continue with Google')}</span>
        </button>

        <div class="flex items-center gap-3 text-xs text-[var(--np-text-muted)]">
          <div class="h-px flex-1 bg-[var(--np-border)]"></div>
          <span>${t(lang, 'অথবা ৬-ডিজিট Gmail OTP', 'Or 6-digit Gmail OTP')}</span>
          <div class="h-px flex-1 bg-[var(--np-border)]"></div>
        </div>

        <form id="np-otp-request-form" class="space-y-3" novalidate>
          <div>
            <label for="np-otp-email" class="block text-xs font-medium text-[var(--np-text-secondary)] mb-1.5">
              ${t(lang, 'আপনার Gmail / ইমেইল ঠিকানা', 'Your Gmail / Email address')}
            </label>
            <input
              id="np-otp-email"
              name="email"
              type="email"
              required
              autocomplete="email"
              value="${escapeHtml(modalState.email)}"
              placeholder="name@gmail.com"
              class="w-full min-h-[42px] px-3.5 rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-sm text-[var(--np-text)] focus:border-[var(--np-primary)] outline-none"
            />
          </div>
          <button
            type="submit"
            ${modalState.loading ? 'disabled' : ''}
            class="w-full min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold np-btn-primary disabled:opacity-60"
          >
            ${modalState.loading ? t(lang, 'পাঠানো হচ্ছে...', 'Sending...') : t(lang, 'কোড পাঠান', 'Send Code')}
          </button>
          ${
            !authState.otpEmailConfigured
              ? `<p class="text-[11px] text-[var(--np-text-muted)] leading-relaxed">
                  ${t(
                    lang,
                    'দ্রষ্টব্য: সরাসরি ইমেইল OTP পাঠানোর জন্য সার্ভার-সাইড SMTP বা Resend কী কনফিগার করতে হবে। এখনই দ্রুত লগইনের জন্য Google সাইন-ইন ব্যবহার করুন।',
                    'Note: Live Gmail OTP delivery requires server-side SMTP or Resend credentials. Use Google Sign-In for instant access right now.'
                  )}
                </p>`
              : ''
          }
        </form>
      `
          : `
        <form id="np-otp-verify-form" class="space-y-4" novalidate>
          <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed">
            ${t(
              lang,
              `${escapeHtml(modalState.email)} ঠিকানায় পাঠানো ৬-ডিজিটের কোডটি নিচের বক্সগুলোতে লিখুন।`,
              `Enter the 6-digit code sent to ${escapeHtml(modalState.email)} below.`
            )}
          </p>
          <div class="grid grid-cols-6 gap-2" role="group" aria-label="${t(lang, '৬-ডিজিট OTP কোড', '6-digit OTP code')}">
            ${Array.from({ length: 6 }, (_, i) => `
              <input
                type="text"
                inputmode="numeric"
                maxlength="1"
                data-otp-box="${i}"
                aria-label="${t(lang, `ডিজিট ${i + 1}`, `Digit ${i + 1}`)}"
                autocomplete="${i === 0 ? 'one-time-code' : 'off'}"
                class="h-12 w-full rounded-lg bg-[var(--np-bg)] border border-[var(--np-border-strong)] text-center text-lg font-bold tabular-nums text-[var(--np-text)] focus:border-[var(--np-primary)] outline-none"
              />
            `).join('')}
          </div>
          <button
            type="submit"
            ${modalState.loading ? 'disabled' : ''}
            class="w-full min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold np-btn-primary disabled:opacity-60"
          >
            ${modalState.loading ? t(lang, 'যাচাই হচ্ছে...', 'Verifying...') : t(lang, 'কোড যাচাই ও সাইন ইন', 'Verify & Sign In')}
          </button>
          <button
            type="button"
            data-auth-back
            class="w-full py-1.5 text-xs font-medium text-[var(--np-text-muted)] hover:text-[var(--np-text)]"
          >
            ← ${t(lang, 'অন্য ইমেইল ব্যবহার করুন', 'Use a different email')}
          </button>
        </form>
      `
      }
    </div>
  `;
}

function rerenderModal() {
  const host = document.getElementById(MODAL_ID);
  if (!host) return;
  const bodyEl = host.querySelector('#np-auth-modal-body');
  if (bodyEl) {
    bodyEl.innerHTML = renderModalBody();
    bindModalInteractions(host);
  }
}

function bindOtpBoxes(form: HTMLFormElement) {
  const boxes = Array.from(form.querySelectorAll<HTMLInputElement>('[data-otp-box]'));
  if (boxes.length !== 6) return;

  boxes.forEach((box, idx) => {
    box.addEventListener('input', () => {
      const digit = box.value.replace(/\D/g, '').slice(-1);
      box.value = digit;
      if (digit && idx < 5) boxes[idx + 1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && idx > 0) {
        boxes[idx - 1].focus();
      }
    });
    box.addEventListener('paste', (e) => {
      const pasted = (e.clipboardData?.getData('text') ?? '').replace(/\D/g, '').slice(0, 6);
      if (!pasted) return;
      e.preventDefault();
      pasted.split('').forEach((ch, i) => {
        if (boxes[i]) boxes[i].value = ch;
      });
      const focusIdx = Math.min(pasted.length, 5);
      boxes[focusIdx]?.focus();
    });
  });

  boxes[0]?.focus();
}

function bindModalInteractions(modal: HTMLElement) {
  modal.querySelectorAll('[data-auth-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeAuthModal());
  });

  modal.querySelector('[data-auth-back]')?.addEventListener('click', () => {
    modalState = { ...modalState, step: 'main', error: '', info: '' };
    rerenderModal();
  });

  modal.querySelector('[data-auth-google]')?.addEventListener('click', async () => {
    const lang = getState().prefs.language;
    modalState = { ...modalState, loading: true, error: '', info: '' };
    rerenderModal();
    try {
      const user = await signInWithGooglePopup();
      closeAuthModal();
      showToast(t(lang, `স্বাগতম, ${user.displayName}`, `Welcome, ${user.displayName}`));
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const friendly = msg.includes('popup-closed-by-user')
        ? t(lang, 'সাইন-ইন পপআপ বন্ধ করা হয়েছে।', 'Sign-in popup was closed.')
        : msg.includes('popup-blocked')
          ? t(lang, 'ব্রাউজার পপআপ ব্লক করেছে। পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।', 'Popup was blocked by your browser. Please allow popups and try again.')
          : t(lang, 'Google সাইন-ইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।', 'Could not complete Google sign-in. Please try again.');
      modalState = { ...modalState, loading: false, error: friendly };
      rerenderModal();
    }
  });

  modal.querySelector('[data-auth-signout]')?.addEventListener('click', async () => {
    const lang = getState().prefs.language;
    await signOutCurrentUser();
    closeAuthModal();
    showToast(t(lang, 'সফলভাবে সাইন আউট হয়েছে', 'Signed out successfully'));
  });

  const reqForm = modal.querySelector('#np-otp-request-form') as HTMLFormElement | null;
  reqForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const lang = getState().prefs.language;
    const input = reqForm.querySelector('#np-otp-email') as HTMLInputElement | null;
    const email = (input?.value ?? '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      modalState = {
        ...modalState,
        email,
        error: t(lang, 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.'),
      };
      rerenderModal();
      return;
    }

    modalState = { ...modalState, email, loading: true, error: '', info: '' };
    rerenderModal();
    try {
      const res = await requestEmailOtp(email);
      if (res.ok) {
        modalState = {
          ...modalState,
          step: 'otp-code',
          loading: false,
          error: '',
          info: t(lang, 'আপনার ইমেইলে ৬-ডিজিটের OTP কোড পাঠানো হয়েছে।', 'A 6-digit OTP code has been sent to your email.'),
        };
      } else {
        modalState = {
          ...modalState,
          loading: false,
          error:
            res.code === 'EMAIL_NOT_CONFIGURED'
              ? t(
                  lang,
                  'ইমেইল OTP সেবা এখনো কনফিগার করা হয়নি (SMTP/Resend কী অনুপস্থিত)। আপাতত Google দিয়ে সাইন ইন করুন।',
                  'Email OTP delivery is not configured yet (missing SMTP/Resend credentials). Please sign in with Google.'
                )
              : res.message,
        };
      }
    } catch {
      modalState = {
        ...modalState,
        loading: false,
        error: t(lang, 'সার্ভারের সাথে সংযোগ করা যায়নি। Google দিয়ে সাইন ইন করুন।', 'Could not reach the server. Please use Google Sign-In.'),
      };
    }
    rerenderModal();
  });

  const verifyForm = modal.querySelector('#np-otp-verify-form') as HTMLFormElement | null;
  if (verifyForm) {
    bindOtpBoxes(verifyForm);
    verifyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const lang = getState().prefs.language;
      const otp = Array.from(verifyForm.querySelectorAll<HTMLInputElement>('[data-otp-box]'))
        .map((b) => b.value.replace(/\D/g, ''))
        .join('');
      if (!/^\d{6}$/.test(otp)) {
        modalState = {
          ...modalState,
          error: t(lang, 'সঠিক ৬-ডিজিটের কোডটি লিখুন।', 'Enter all 6 digits of the code.'),
        };
        rerenderModal();
        return;
      }

      modalState = { ...modalState, loading: true, error: '', info: '' };
      rerenderModal();
      try {
        const res = await verifyEmailOtp(modalState.email, otp);
        if (res.ok && res.user) {
          closeAuthModal();
          showToast(t(lang, `স্বাগতম, ${res.user.displayName}`, `Welcome, ${res.user.displayName}`));
          return;
        }
        modalState = {
          ...modalState,
          loading: false,
          error: res.message || t(lang, 'কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।', 'Invalid or expired code.'),
        };
      } catch {
        modalState = {
          ...modalState,
          loading: false,
          error: t(lang, 'যাচাইকরণ সম্পন্ন হয়নি। আবার চেষ্টা করুন।', 'Verification failed. Please try again.'),
        };
      }
      rerenderModal();
    });
  }
}

export function openAuthModal() {
  if (document.getElementById(MODAL_ID)) return;
  const lang = getState().prefs.language;
  const user = getAuthState().user;
  modalState = { step: 'main', email: '', loading: false, error: '', info: '' };

  const wrapper = document.createElement('div');
  wrapper.id = MODAL_ID;
  wrapper.setAttribute('role', 'dialog');
  wrapper.setAttribute('aria-modal', 'true');
  wrapper.setAttribute('aria-labelledby', 'np-auth-modal-title');
  wrapper.className = 'fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]';
  wrapper.innerHTML = `
    <div class="w-full max-w-md rounded-2xl bg-[var(--np-surface)] border border-[var(--np-border)] shadow-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-[var(--np-border)] flex items-center justify-between gap-3">
        <div>
          <h2 id="np-auth-modal-title" class="text-base font-bold text-[var(--np-text)]">
            ${user ? t(lang, 'আপনার অ্যাকাউন্ট', 'Your Account') : t(lang, 'নূরপথে সাইন ইন', 'Sign in to NoorPath')}
          </h2>
          ${
            user
              ? ''
              : `<p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'Google অথবা ৬-ডিজিট Gmail OTP দিয়ে প্রবেশ করুন', 'Continue with Google or 6-digit Gmail OTP')}</p>`
          }
        </div>
        <button
          type="button"
          data-auth-close
          aria-label="${t(lang, 'বন্ধ করুন', 'Close')}"
          class="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)]"
        >
          ${icons.close}
        </button>
      </div>
      <div id="np-auth-modal-body" class="p-5">
        ${renderModalBody()}
      </div>
    </div>
  `;

  wrapper.addEventListener('click', (e) => {
    if (e.target === wrapper) closeAuthModal();
  });

  document.body.appendChild(wrapper);
  document.body.style.overflow = 'hidden';
  bindModalInteractions(wrapper);
  void refreshAuthCapabilities().then(() => {
    if (document.getElementById(MODAL_ID) && !getAuthState().user && modalState.step === 'main') {
      rerenderModal();
    }
  });

  if (!escHandlerBound) {
    escHandlerBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.getElementById(MODAL_ID)) {
        closeAuthModal();
      }
    });
  }
}
