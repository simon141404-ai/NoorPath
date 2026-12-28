let toastTimer: number | null = null;

export function showToast(message: string, duration = 2400) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('np-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'np-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.className =
      'fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[90] px-4 py-2.5 rounded-lg bg-[var(--np-primary)] text-[var(--np-primary-text)] text-xs sm:text-sm font-medium shadow-lg border border-white/10 pointer-events-none transition-all duration-200 opacity-0 translate-y-2 whitespace-nowrap max-w-[92vw] truncate';
    document.body.appendChild(el);
  }
  el.textContent = message;
  // Trigger transition frame
  requestAnimationFrame(() => {
    el?.classList.remove('opacity-0', 'translate-y-2');
    el?.classList.add('opacity-100', 'translate-y-0');
  });
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    el?.classList.remove('opacity-100', 'translate-y-0');
    el?.classList.add('opacity-0', 'translate-y-2');
    toastTimer = null;
  }, duration);
}

export async function copyToClipboard(text: string, successMessage: string, failMessage: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    showToast(ok ? successMessage : failMessage);
    return ok;
  } catch {
    showToast(failMessage);
    return false;
  }
}
