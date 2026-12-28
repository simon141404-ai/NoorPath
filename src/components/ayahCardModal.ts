import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getState } from '../core/store';
import type { AyahItem, SurahMeta } from '../types';
import { icons } from './icons';
import { showToast } from './toast';

const MODAL_ID = 'np-ayah-card-modal';
type CardTheme = 'emerald' | 'midnight' | 'cream';

const THEMES: Record<
  CardTheme,
  { bg1: string; bg2: string; text: string; sub: string; gold: string; border: string; labelBn: string }
> = {
  emerald: {
    bg1: '#0D3324',
    bg2: '#17523A',
    text: '#F7F6F0',
    sub: '#DCE6E0',
    gold: '#D4AF37',
    border: 'rgba(212,175,55,0.45)',
    labelBn: 'ইসলামিক এমারেল্ড',
  },
  midnight: {
    bg1: '#0E1412',
    bg2: '#192923',
    text: '#F2F5F3',
    sub: '#C7D3CC',
    gold: '#E2C258',
    border: 'rgba(226,194,88,0.4)',
    labelBn: 'মিডনাইট গ্রিন',
  },
  cream: {
    bg1: '#FAF9F4',
    bg2: '#EFECE2',
    text: '#1E2421',
    sub: '#4A5750',
    gold: '#9B7B1F',
    border: 'rgba(20,69,48,0.25)',
    labelBn: 'সফট ক্রিম',
  },
};

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawAyahCanvas(canvas: HTMLCanvasElement, meta: SurahMeta, ayah: AyahItem, themeKey: CardTheme) {
  const size = 1080;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const th = THEMES[themeKey];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle decorative double border
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, size - 96, size - 96);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, size - 128, size - 128);

  // Top Header badge
  ctx.textAlign = 'center';
  ctx.fillStyle = th.gold;
  ctx.font = '600 30px "Hind Siliguri", system-ui, sans-serif';
  ctx.fillText(`সূরা ${meta.nameBn} (${localizeNumber(meta.number, 'bn')}:${localizeNumber(ayah.numberInSurah, 'bn')})`, size / 2, 150);

  // Thin ornamental line
  ctx.strokeStyle = th.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(size / 2 - 90, 178);
  ctx.lineTo(size / 2 + 90, 178);
  ctx.stroke();

  // Compute Arabic & translation lines cleanly to fit vertically
  const arMaxWidth = size - 200;
  const arSize = ayah.arabic.length > 180 ? 44 : ayah.arabic.length > 90 ? 52 : 62;
  ctx.direction = 'rtl';
  ctx.font = `${arSize}px "Amiri", "Traditional Arabic", serif`;
  const arLines = wrapText(ctx, ayah.arabic, arMaxWidth).slice(0, 6);

  ctx.direction = 'ltr';
  const bnText = ayah.translationBn || ayah.translationEn || '';
  const bnSize = bnText.length > 220 ? 30 : 34;
  ctx.font = `500 ${bnSize}px "Hind Siliguri", system-ui, sans-serif`;
  const bnLines = wrapText(ctx, bnText, arMaxWidth).slice(0, 6);

  const arLineH = arSize * 1.85;
  const bnLineH = bnSize * 1.6;
  const totalH = arLines.length * arLineH + 56 + bnLines.length * bnLineH;
  let y = Math.max(245, (size - totalH) / 2 + arSize * 0.6);

  // Draw Arabic lines
  ctx.direction = 'rtl';
  ctx.fillStyle = th.text;
  ctx.font = `${arSize}px "Amiri", "Traditional Arabic", serif`;
  for (const line of arLines) {
    ctx.fillText(line, size / 2, y);
    y += arLineH;
  }

  y += 28;
  // Subtle divider
  ctx.direction = 'ltr';
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(size / 2 - 60, y - 28);
  ctx.lineTo(size / 2 + 60, y - 28);
  ctx.stroke();

  // Draw Bengali translation lines
  ctx.fillStyle = th.sub;
  ctx.font = `500 ${bnSize}px "Hind Siliguri", system-ui, sans-serif`;
  for (const line of bnLines) {
    ctx.fillText(line, size / 2, y);
    y += bnLineH;
  }

  // Footer watermark
  ctx.fillStyle = th.gold;
  ctx.font = '700 32px "Hind Siliguri", system-ui, sans-serif';
  ctx.fillText('নূরপথ (NoorPath)', size / 2, size - 115);
  ctx.fillStyle = th.sub;
  ctx.font = '400 22px "Hind Siliguri", system-ui, sans-serif';
  ctx.fillText('প্রতিদিনের ইসলামিক শিক্ষা ও ইবাদতের শান্ত সঙ্গী', size / 2, size - 78);
}

export function openAyahCardModal(meta: SurahMeta, ayah: AyahItem) {
  document.getElementById(MODAL_ID)?.remove();
  const lang = getState().prefs.language;
  let theme: CardTheme = 'emerald';

  const modal = document.createElement('div');
  modal.id = MODAL_ID;
  modal.className = 'fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  modal.innerHTML = `
    <div class="w-full max-w-lg rounded-2xl bg-[var(--np-surface)] border border-[var(--np-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
      <div class="px-5 py-3.5 border-b border-[var(--np-border)] flex items-center justify-between">
        <h3 class="text-sm sm:text-base font-bold text-[var(--np-text)]">
          ${t(lang, 'আয়াত শেয়ার কার্ড (PNG)', 'Shareable Ayah Card (PNG)')} · ${localizeNumber(meta.number, lang)}:${localizeNumber(ayah.numberInSurah, lang)}
        </h3>
        <button type="button" data-card-close class="h-8 w-8 rounded-lg inline-flex items-center justify-center hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'বন্ধ করুন', 'Close')}">${icons.close}</button>
      </div>
      <div class="p-4 sm:p-5 overflow-y-auto space-y-4">
        <div class="flex flex-wrap gap-2 justify-center">
          ${(Object.keys(THEMES) as CardTheme[])
            .map(
              (k) => `<button type="button" data-card-theme="${k}" class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                k === theme
                  ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
                  : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
              }">${escapeHtml(THEMES[k].labelBn)}</button>`
            )
            .join('')}
        </div>
        <div class="rounded-xl overflow-hidden border border-[var(--np-border)] bg-[var(--np-bg)]">
          <canvas id="np-ayah-card-canvas" class="w-full h-auto block"></canvas>
        </div>
        <div class="flex flex-wrap gap-2.5 justify-end">
          <button type="button" data-card-close class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">${t(lang, 'বন্ধ করুন', 'Close')}</button>
          <button type="button" id="btn-download-ayah-card" class="np-btn-primary px-5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
            ${icons.download} <span>${t(lang, 'PNG ডাউনলোড করুন', 'Download PNG')}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  const canvas = modal.querySelector('#np-ayah-card-canvas') as HTMLCanvasElement;
  const render = () => drawAyahCanvas(canvas, meta, ayah, theme);
  render();
  // Redraw once Amiri font is definitely loaded
  void document.fonts?.ready.then(() => {
    if (document.getElementById(MODAL_ID)) render();
  });

  const close = () => {
    modal.remove();
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKey);

  modal.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target === modal || target?.closest('[data-card-close]')) {
      close();
      return;
    }
    const themeBtn = target?.closest('[data-card-theme]') as HTMLElement | null;
    if (themeBtn?.dataset.cardTheme) {
      theme = themeBtn.dataset.cardTheme as CardTheme;
      modal.querySelectorAll('[data-card-theme]').forEach((b) => {
        const active = (b as HTMLElement).dataset.cardTheme === theme;
        b.className = `px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
          active
            ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
            : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
        }`;
      });
      render();
      return;
    }
    if (target?.closest('#btn-download-ayah-card')) {
      const link = document.createElement('a');
      link.download = `noorpath-surah-${meta.number}-ayah-${ayah.numberInSurah}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast(t(lang, 'আয়াত কার্ড ডাউনলোড হয়েছে', 'Ayah card downloaded'));
    }
  });
}
