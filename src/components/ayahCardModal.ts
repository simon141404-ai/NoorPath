import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { loadSurahData } from '../core/quranAdapter';
import { getState } from '../core/store';
import type { AyahItem, SurahMeta } from '../types';
import { icons } from './icons';
import { showToast } from './toast';

const MODAL_ID = 'np-ayah-card-modal';
const MAX_RANGE = 5;
const CARD_WIDTH = 420;
const ARABIC_SIZES = [24, 28, 32, 36, 40];
const TRANSLATION_SIZES = [13, 14.5, 16, 17.5, 19];

type CardThemeKey = 'midnight' | 'cream' | 'emerald' | 'sunset' | 'white' | 'rose';
type ShowMode = 'both' | 'arabic' | 'translation';
type ShapeKey = 'story' | 'portrait' | 'square';

interface CardTheme {
  labelBn: string;
  bg: string;
  text: string;
  sub: string;
  frame: string;
  inner: string;
  watermark: string;
}

const THEMES: Record<CardThemeKey, CardTheme> = {
  midnight: {
    labelBn: 'মিডনাইট নেভি ও গোল্ড',
    bg: 'linear-gradient(150deg, #0B1B33 0%, #13294A 55%, #0B1B33 100%)',
    text: '#F6F1E1',
    sub: '#C8D3E2',
    frame: '#D4AF37',
    inner: 'rgba(212,175,55,0.45)',
    watermark: '#E2C258',
  },
  cream: {
    labelBn: 'ওয়ার্ম ক্রিম ও গোল্ড',
    bg: 'linear-gradient(150deg, #FBF6EA 0%, #F1E7D2 60%, #E9DCC2 100%)',
    text: '#3A2E1B',
    sub: '#6B5A3E',
    frame: '#B08A2E',
    inner: 'rgba(176,138,46,0.45)',
    watermark: '#8A6A1F',
  },
  emerald: {
    labelBn: 'এমারেল্ড ইসলামিক গ্রিন',
    bg: 'linear-gradient(150deg, #0B3226 0%, #14523C 55%, #0B3226 100%)',
    text: '#F7F6F0',
    sub: '#D6E4DB',
    frame: '#D4AF37',
    inner: 'rgba(212,175,55,0.45)',
    watermark: '#E2C258',
  },
  sunset: {
    labelBn: 'রয়্যাল সানসেট গ্রেডিয়েন্ট',
    bg: 'linear-gradient(150deg, #3A1533 0%, #6B2440 50%, #B4573A 100%)',
    text: '#FFF6EE',
    sub: '#F3D9CB',
    frame: '#F4C88A',
    inner: 'rgba(244,200,138,0.5)',
    watermark: '#FFE1BC',
  },
  white: {
    labelBn: 'মিনিমাল পিওর হোয়াইট',
    bg: 'linear-gradient(150deg, #FFFFFF 0%, #FBFBF8 100%)',
    text: '#1E2421',
    sub: '#4A5750',
    frame: '#C9A227',
    inner: 'rgba(201,162,39,0.35)',
    watermark: '#9B7B1F',
  },
  rose: {
    labelBn: 'সফট রোজ ব্লাশ',
    bg: 'linear-gradient(150deg, #FDF1F2 0%, #F8E2E5 60%, #F3D6DA 100%)',
    text: '#5A1F2A',
    sub: '#7E4551',
    frame: '#8C2F3C',
    inner: 'rgba(140,47,60,0.35)',
    watermark: '#8C2F3C',
  },
};

const SHAPES: Record<ShapeKey, { labelBn: string; sub: string; ratio: number; icon: string }> = {
  story: { labelBn: 'স্টোরি (৯:১৬)', sub: 'WhatsApp, Facebook স্টোরি', ratio: 9 / 16, icon: '▯' },
  portrait: { labelBn: 'পোর্ট্রেট (৪:৫)', sub: 'Instagram, Facebook পোস্ট', ratio: 4 / 5, icon: '▭' },
  square: { labelBn: 'স্কয়ার (১:১)', sub: 'চ্যাট, X, Facebook', ratio: 1, icon: '▢' },
};

export function openAyahCardModal(meta: SurahMeta, ayah: AyahItem) {
  document.getElementById(MODAL_ID)?.remove();
  const lang = getState().prefs.language;

  let verses: AyahItem[] = [ayah];
  let from = ayah.numberInSurah;
  let to = ayah.numberInSurah;
  let show: ShowMode = 'both';
  let shape: ShapeKey = 'portrait';
  let theme: CardThemeKey = 'midnight';
  let sizeIndex = 2;
  let exporting = false;

  const modal = document.createElement('div');
  modal.id = MODAL_ID;
  modal.className = 'fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-[2px]';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  modal.innerHTML = `
    <div class="w-full max-w-4xl rounded-2xl bg-[var(--np-surface)] border border-[var(--np-border)] shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
      <div class="px-4 sm:px-5 py-3 border-b border-[var(--np-border)] flex items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-[var(--np-text)]">
          ${t(lang, 'আয়াত কার্ড ডিজাইনার', 'Ayah Card Designer')} · ${escapeHtml(meta.nameBn)} ${localizeNumber(meta.number, lang)}
        </h3>
        <button type="button" data-card-close class="h-8 w-8 rounded-lg inline-flex items-center justify-center hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'বন্ধ করুন', 'Close')}">${icons.close}</button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] gap-4 p-4 sm:p-5 overflow-y-auto">
        <div class="order-1 space-y-2">
          <div id="np-card-stage" class="flex items-start justify-center rounded-xl bg-[var(--np-surface-soft)] p-3 min-h-[20rem]">
            <div id="np-card-scaler" style="transform-origin:top center">
              <div id="np-card-preview"></div>
            </div>
          </div>
          <p id="np-card-range-hint" class="text-[11px] text-center text-[var(--np-text-muted)]"></p>
        </div>

        <div class="order-2 space-y-4">
          <fieldset class="space-y-2">
            <legend class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-text-muted)]">${t(lang, 'আয়াত নির্বাচন', 'Verse range')}</legend>
            <div class="grid grid-cols-2 gap-2">
              <div class="rounded-lg border border-[var(--np-border)] p-2">
                <p class="text-[10px] font-semibold text-[var(--np-text-muted)] mb-1">${t(lang, 'শুরুর আয়াত', 'From')}</p>
                <div class="flex items-center justify-between gap-1">
                  <button type="button" data-step="from:-1" class="np-btn-secondary h-7 w-7 rounded-md text-sm font-bold" aria-label="${t(lang, 'কমান', 'Decrease')}">−</button>
                  <span id="np-card-from" class="text-sm font-bold tabular-nums"></span>
                  <button type="button" data-step="from:1" class="np-btn-secondary h-7 w-7 rounded-md text-sm font-bold" aria-label="${t(lang, 'বাড়ান', 'Increase')}">+</button>
                </div>
              </div>
              <div class="rounded-lg border border-[var(--np-border)] p-2">
                <p class="text-[10px] font-semibold text-[var(--np-text-muted)] mb-1">${t(lang, 'শেষের আয়াত', 'To')}</p>
                <div class="flex items-center justify-between gap-1">
                  <button type="button" data-step="to:-1" class="np-btn-secondary h-7 w-7 rounded-md text-sm font-bold" aria-label="${t(lang, 'কমান', 'Decrease')}">−</button>
                  <span id="np-card-to" class="text-sm font-bold tabular-nums"></span>
                  <button type="button" data-step="to:1" class="np-btn-secondary h-7 w-7 rounded-md text-sm font-bold" aria-label="${t(lang, 'বাড়ান', 'Increase')}">+</button>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset class="space-y-1.5">
            <legend class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-text-muted)]">${t(lang, 'প্রদর্শন', 'Show')}</legend>
            <div class="grid grid-cols-3 gap-1 rounded-lg bg-[var(--np-surface-soft)] p-1" role="group">
              ${(
                [
                  ['both', 'উভয়ই', 'Both'],
                  ['arabic', 'শুধু আরবি', 'Arabic'],
                  ['translation', 'শুধু অনুবাদ', 'Translation'],
                ] as Array<[ShowMode, string, string]>
              )
                .map(
                  ([key, bn, en]) =>
                    `<button type="button" data-show="${key}" class="np-seg rounded-md px-2 py-1.5 text-[11px] font-semibold ${key === show ? 'np-seg--active' : ''}">${t(lang, bn, en)}</button>`
                )
                .join('')}
            </div>
          </fieldset>

          <fieldset class="space-y-1.5">
            <legend class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-text-muted)]">${t(lang, 'আকার', 'Shape')}</legend>
            <div class="grid grid-cols-3 gap-2">
              ${(Object.keys(SHAPES) as ShapeKey[])
                .map(
                  (key) => `<button type="button" data-shape="${key}" class="np-shape rounded-lg border p-2 text-center ${
                    key === shape ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]' : 'border-[var(--np-border)]'
                  }">
                    <span class="block text-lg leading-none text-[var(--np-text-secondary)]">${SHAPES[key].icon}</span>
                    <span class="mt-1 block text-[10px] font-bold text-[var(--np-text)]">${SHAPES[key].labelBn}</span>
                    <span class="block text-[9px] text-[var(--np-text-muted)] leading-tight">${SHAPES[key].sub}</span>
                  </button>`
                )
                .join('')}
            </div>
          </fieldset>

          <fieldset class="space-y-1.5">
            <legend class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-text-muted)]">${t(lang, 'কার্ড ডিজাইন', 'Card design')}</legend>
            <div class="grid grid-cols-3 gap-2">
              ${(Object.keys(THEMES) as CardThemeKey[])
                .map(
                  (key) => `<button type="button" data-theme="${key}" aria-label="${THEMES[key].labelBn}" class="np-theme-swatch rounded-lg border ${
                    key === theme ? 'border-[var(--np-primary)] ring-2 ring-[var(--np-primary)]/30' : 'border-[var(--np-border)]'
                  }" style="background:${THEMES[key].bg}">
                    <span style="color:${THEMES[key].frame}" class="block text-[9px] font-bold p-1 text-center">${THEMES[key].labelBn.split(' ')[0]}</span>
                  </button>`
                )
                .join('')}
            </div>
          </fieldset>

          <fieldset class="space-y-1.5">
            <legend class="text-[11px] font-bold uppercase tracking-wide text-[var(--np-text-muted)]">${t(lang, 'ফন্ট সাইজ', 'Font size')}</legend>
            <div class="flex items-center justify-between gap-2 rounded-lg border border-[var(--np-border)] px-2 py-1.5">
              <button type="button" data-size="-1" class="np-btn-secondary h-7 w-7 rounded-md text-xs font-bold" aria-label="${t(lang, 'ফন্ট ছোট', 'Smaller')}">A−</button>
              <div class="flex items-center gap-1" id="np-card-size-dots"></div>
              <button type="button" data-size="1" class="np-btn-secondary h-7 w-7 rounded-md text-xs font-bold" aria-label="${t(lang, 'ফন্ট বড়', 'Larger')}">A+</button>
            </div>
          </fieldset>
        </div>
      </div>

      <div class="px-4 sm:px-5 py-3 border-t border-[var(--np-border)] flex flex-wrap gap-2 justify-end">
        <button type="button" data-card-close class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">${t(lang, 'বন্ধ করুন', 'Close')}</button>
        <button type="button" id="np-card-share" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
          ${icons.share} <span>${t(lang, 'শেয়ার করুন', 'Share')}</span>
        </button>
        <button type="button" id="np-card-download" class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
          ${icons.download} <span>${t(lang, 'ছবি ডাউনলোড করুন', 'Download PNG')}</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const previewEl = modal.querySelector('#np-card-preview') as HTMLElement;
  const scalerEl = modal.querySelector('#np-card-scaler') as HTMLElement;
  const stageEl = modal.querySelector('#np-card-stage') as HTMLElement;
  const fromEl = modal.querySelector('#np-card-from') as HTMLElement;
  const toEl = modal.querySelector('#np-card-to') as HTMLElement;
  const hintEl = modal.querySelector('#np-card-range-hint') as HTMLElement;
  const dotsEl = modal.querySelector('#np-card-size-dots') as HTMLElement;
  const downloadBtn = modal.querySelector('#np-card-download') as HTMLButtonElement;
  const shareBtn = modal.querySelector('#np-card-share') as HTMLButtonElement;

  const clampRange = () => {
    const maxAyah = Math.max(1, Math.min(meta.ayahCount, verses.length || meta.ayahCount));
    from = Math.max(1, Math.min(from, maxAyah));
    to = Math.max(from, Math.min(to, maxAyah));
    if (to - from + 1 > MAX_RANGE) to = from + MAX_RANGE - 1;
  };

  const selectedVerses = () => verses.filter((v) => v.numberInSurah >= from && v.numberInSurah <= to);

  const fitPreview = () => {
    if (!stageEl || !scalerEl) return;
    const card = previewEl.firstElementChild as HTMLElement | null;
    if (!card) return;
    const available = Math.max(160, stageEl.clientWidth - 24);
    const scale = Math.min(1, available / CARD_WIDTH);
    scalerEl.style.width = `${CARD_WIDTH}px`;
    scalerEl.style.transform = `scale(${scale})`;
    scalerEl.style.height = `${Math.round(card.offsetHeight * scale)}px`;
  };

  const renderPreview = () => {
    clampRange();
    const th = THEMES[theme];
    const list = selectedVerses();
    const height = Math.round(CARD_WIDTH / SHAPES[shape].ratio);
    const arSize = ARABIC_SIZES[sizeIndex];
    const bnSize = TRANSLATION_SIZES[sizeIndex];
    const showArabic = show !== 'translation';
    const showBn = show !== 'arabic';
    const rangeLabel =
      from === to
        ? `${localizeNumber(meta.number, lang)}:${localizeNumber(from, lang)}`
        : `${localizeNumber(meta.number, lang)}:${localizeNumber(from, lang)}-${localizeNumber(to, lang)}`;

    const arabicBlock = list
      .map(
        (v) =>
          `<p style="margin:0 0 ${Math.round(arSize * 0.3)}px;font-size:${arSize}px;line-height:1.95;direction:rtl;text-align:center;color:${th.text}">${escapeHtml(
            v.arabic
          )}<span style="font-size:${Math.round(arSize * 0.45)}px;color:${th.frame}"> ﴿${localizeNumber(v.numberInSurah, lang)}﴾</span></p>`
      )
      .join('');

    const bnBlock = list
      .map(
        (v) =>
          `<p style="margin:0 0 ${Math.round(bnSize * 0.45)}px;font-size:${bnSize}px;line-height:1.6;text-align:center;color:${th.sub}">${
            list.length > 1
              ? `<span style="color:${th.frame};font-weight:700">${localizeNumber(v.numberInSurah, lang)}. </span>`
              : ''
          }${escapeHtml(v.translationBn || v.translationEn)}</p>`
      )
      .join('');

    previewEl.innerHTML = `
      <div style="position:relative;width:${CARD_WIDTH}px;height:${height}px;background:${th.bg};display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box;padding:18px;font-family:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif">
        <div style="position:absolute;inset:10px;border:2px solid ${th.frame};border-radius:10px;opacity:0.75;pointer-events:none"></div>
        <div style="position:absolute;inset:16px;border:1px solid ${th.inner};border-radius:7px;pointer-events:none"></div>
        <div style="position:relative;text-align:center;padding-top:4px">
          <p style="margin:0;font-size:11px;letter-spacing:0.12em;color:${th.frame};font-weight:700">${escapeHtml(
            meta.nameBn
          )} · ${rangeLabel}</p>
        </div>
        <div style="position:relative;flex:1;display:flex;flex-direction:column;justify-content:center;gap:${showArabic && showBn ? 8 : 0}px;padding:6px 4px;overflow:hidden">
          ${showArabic ? arabicBlock : ''}
          ${showArabic && showBn ? `<div style="height:1px;background:${th.inner};margin:2px 24px"></div>` : ''}
          ${showBn ? bnBlock : ''}
        </div>
        <div style="position:relative;text-align:center;padding-bottom:2px">
          <p style="margin:0;font-size:13px;font-weight:700;letter-spacing:0.05em;color:${th.watermark}">নূরপথ (NoorPath)</p>
          <p style="margin:2px 0 0;font-size:9px;color:${th.sub};opacity:0.85">${escapeHtml(meta.nameEn)} · ${escapeHtml(
            meta.meaningBn
          )}</p>
        </div>
      </div>
    `;

    fromEl.textContent = localizeNumber(from, lang);
    toEl.textContent = localizeNumber(to, lang);
    const count = to - from + 1;
    hintEl.textContent = t(
      lang,
      `সর্বোচ্চ ${localizeNumber(MAX_RANGE, lang)}টি আয়াত · নির্বাচিত ${localizeNumber(count, lang)}টি`,
      `Up to ${MAX_RANGE} verses · ${count} selected`
    );

    dotsEl.innerHTML = ARABIC_SIZES.map(
      (_, i) =>
        `<span class="h-1.5 w-1.5 rounded-full ${i === sizeIndex ? 'bg-[var(--np-primary)]' : 'bg-[var(--np-border-strong)]'}"></span>`
    ).join('');

    modal.querySelectorAll('[data-show]').forEach((btn) => {
      btn.classList.toggle('np-seg--active', (btn as HTMLElement).dataset.show === show);
    });
    modal.querySelectorAll('[data-shape]').forEach((btn) => {
      const active = (btn as HTMLElement).dataset.shape === shape;
      btn.className = `np-shape rounded-lg border p-2 text-center ${
        active ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]' : 'border-[var(--np-border)]'
      }`;
    });
    modal.querySelectorAll('[data-theme]').forEach((btn) => {
      const active = (btn as HTMLElement).dataset.theme === theme;
      btn.className = `np-theme-swatch rounded-lg border ${
        active ? 'border-[var(--np-primary)] ring-2 ring-[var(--np-primary)]/30' : 'border-[var(--np-border)]'
      }`;
    });

    fitPreview();
  };

  const renderCardToPng = async (): Promise<Blob | null> => {
    const { toBlob } = await import('html-to-image');
    if (document.fonts?.ready) await document.fonts.ready;
    const node = previewEl.firstElementChild as HTMLElement | null;
    if (!node) return null;
    const options = {
      pixelRatio: 3,
      cacheBust: true,
      backgroundColor: '#ffffff',
      width: CARD_WIDTH,
      height: Math.round(CARD_WIDTH / SHAPES[shape].ratio),
    };
    try {
      return await toBlob(node, options);
    } catch {
      // Font embedding fails on some networks; the card still renders with system fonts.
      return await toBlob(node, { ...options, skipFonts: true });
    }
  };

  const setBusy = (busy: boolean) => {
    exporting = busy;
    [downloadBtn, shareBtn].forEach((btn) => {
      btn.disabled = busy;
      btn.classList.toggle('opacity-60', busy);
    });
  };

  const fileName = `noorpath-${meta.number}-${from}${to !== from ? `-${to}` : ''}.png`;

  const saveBlob = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const onDownload = async () => {
    if (exporting) return;
    setBusy(true);
    try {
      const blob = await renderCardToPng();
      if (!blob) throw new Error('render failed');
      saveBlob(blob);
      showToast(t(lang, 'আয়াত কার্ড ডাউনলোড হয়েছে', 'Ayah card downloaded'));
    } catch {
      showToast(t(lang, 'ছবি তৈরি করা যায়নি, আবার চেষ্টা করুন', 'Could not create the image, try again'));
    } finally {
      setBusy(false);
    }
  };

  const onShare = async () => {
    if (exporting) return;
    setBusy(true);
    try {
      const blob = await renderCardToPng();
      if (!blob) throw new Error('render failed');
      const file = new File([blob], fileName, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean };
      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({
          files: [file],
          title: t(lang, 'আয়াত কার্ড', 'Ayah card'),
          text: `${meta.nameBn} ${from}${to !== from ? `-${to}` : ''} — নূরপথ`,
        });
      } else {
        saveBlob(blob);
        showToast(t(lang, 'শেয়ার সাপোর্ট নেই — ছবি ডাউনলোড হয়েছে', 'Sharing unsupported — image downloaded'));
      }
    } catch {
      showToast(t(lang, 'শেয়ার করা যায়নি', 'Could not share'));
    } finally {
      setBusy(false);
    }
  };

  downloadBtn.addEventListener('click', onDownload);
  shareBtn.addEventListener('click', onShare);

  const onModalClick = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target === modal || target.closest('[data-card-close]')) {
      close();
      return;
    }
    const step = target.closest('[data-step]') as HTMLElement | null;
    if (step?.dataset.step) {
      const [field, delta] = step.dataset.step.split(':');
      const change = Number(delta);
      if (field === 'from') {
        from += change;
        if (to < from) to = from;
      } else {
        to += change;
        if (to < from) from = to;
      }
      renderPreview();
      return;
    }
    const showBtn = target.closest('[data-show]') as HTMLElement | null;
    if (showBtn?.dataset.show) {
      show = showBtn.dataset.show as ShowMode;
      renderPreview();
      return;
    }
    const shapeBtn = target.closest('[data-shape]') as HTMLElement | null;
    if (shapeBtn?.dataset.shape) {
      shape = shapeBtn.dataset.shape as ShapeKey;
      renderPreview();
      return;
    }
    const themeBtn = target.closest('[data-theme]') as HTMLElement | null;
    if (themeBtn?.dataset.theme) {
      theme = themeBtn.dataset.theme as CardThemeKey;
      renderPreview();
      return;
    }
    const sizeBtn = target.closest('[data-size]') as HTMLElement | null;
    if (sizeBtn?.dataset.size) {
      sizeIndex = Math.max(0, Math.min(ARABIC_SIZES.length - 1, sizeIndex + Number(sizeBtn.dataset.size)));
      renderPreview();
    }
  };
  modal.addEventListener('click', onModalClick);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKey);

  const onResize = () => fitPreview();
  window.addEventListener('resize', onResize);

  function close() {
    modal.remove();
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
  }

  renderPreview();

  // Load the whole surah so multi-verse ranges work; the passed ayah stays as the offline fallback.
  void loadSurahData(meta.number, true)
    .then((res) => {
      if (!res?.surah?.ayahs?.length) return;
      verses = res.surah.ayahs;
      renderPreview();
    })
    .catch(() => {
      /* Keep the single-verse card when the surah cannot be loaded. */
    });

  void document.fonts?.ready.then(() => {
    if (document.getElementById(MODAL_ID)) renderPreview();
  });
}
