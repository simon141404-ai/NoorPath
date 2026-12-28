import { escapeHtml, t } from '../core/i18n';
import { getState, updatePrefs, updatePrefsQuietly } from '../core/store';
import { resolvePresetId, prefersDarkScheme, DARK_PRESETS, LIGHT_PRESETS, getPreset } from '../core/themes';
import type { Language, ReaderFontId } from '../types';
import { icons } from './icons';

export const READER_FONTS: Array<{ id: ReaderFontId; labelBn: string; labelEn: string; stack: string }> = [
  { id: 'hind', labelBn: 'হিন্দ সিলিগুড়ি', labelEn: 'Hind Siliguri', stack: "'Hind Siliguri', system-ui, sans-serif" },
  { id: 'noto-sans', labelBn: 'নোটো সান্স', labelEn: 'Noto Sans Bengali', stack: "'Noto Sans Bengali', system-ui, sans-serif" },
  { id: 'noto-serif', labelBn: 'নোটো সেরিফ', labelEn: 'Noto Serif Bengali', stack: "'Noto Serif Bengali', Georgia, serif" },
  { id: 'tiro', labelBn: 'তিরো বাংলা', labelEn: 'Tiro Bangla', stack: "'Tiro Bangla', Georgia, serif" },
];

const LEADING_OPTIONS: Array<{ value: number; labelBn: string; labelEn: string }> = [
  { value: 1.5, labelBn: 'টাইট', labelEn: 'Tight' },
  { value: 1.75, labelBn: 'স্বাভাবিক', labelEn: 'Normal' },
  { value: 2.1, labelBn: 'লুজ', labelEn: 'Loose' },
];

let panelOpen = false;

export function isReaderPanelOpen(): boolean {
  return panelOpen;
}

export function setReaderPanelOpen(open: boolean) {
  panelOpen = open;
}

export function renderReaderTrigger(lang: Language): string {
  const prefs = getState().prefs;
  const activePreset = getPreset(resolvePresetId(prefs.themePreset, prefs.autoTheme, prefersDarkScheme()));
  return `
    <div class="relative shrink-0" id="np-reader-anchor">
      <button
        type="button"
        data-action="reader-settings"
        aria-haspopup="dialog"
        aria-expanded="${panelOpen ? 'true' : 'false'}"
        class="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] hover:bg-[var(--np-surface-soft)] transition-colors ${panelOpen ? 'border-[var(--np-primary)] text-[var(--np-primary)] bg-[var(--np-surface-soft)]' : ''}"
        aria-label="${t(lang, 'রিডার সেটিংস', 'Reader settings')}"
        title="${t(lang, 'রিডার সেটিংস', 'Reader settings')}"
      >
        <span class="text-[13px] font-bold leading-none tracking-tight">Aa</span>
      </button>
      ${panelOpen ? renderReaderPanel(lang, activePreset.id) : ''}
    </div>
  `;
}

function swatch(presetId: string, bg: string, accent: string, label: string, active: boolean): string {
  return `
    <button
      type="button"
      data-reader-preset="${escapeHtml(presetId)}"
      class="relative h-9 w-9 rounded-full transition-transform hover:scale-105 focus-visible:scale-105"
      style="background:linear-gradient(135deg, ${bg} 0 50%, ${accent} 50% 100%);box-shadow:inset 0 0 0 1px rgba(0,0,0,0.12)"
      aria-pressed="${active ? 'true' : 'false'}"
      aria-label="${escapeHtml(label)}"
      title="${escapeHtml(label)}"
    >
      ${
        active
          ? `<span class="absolute inset-0 flex items-center justify-center">
              <span class="h-4.5 w-4.5 min-h-[18px] min-w-[18px] rounded-full bg-[var(--np-text)] text-[var(--np-bg)] text-[10px] font-bold inline-flex items-center justify-center shadow-sm">✓</span>
            </span>`
          : ''
      }
    </button>
  `;
}

function sectionLabel(lang: Language, bn: string, en: string): string {
  return `<p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--np-text-muted)]">${t(lang, bn, en)}</p>`;
}

export function renderReaderPanel(lang: Language, activePresetId: string): string {
  const prefs = getState().prefs;
  const bookmarks = getState().bookmarks.length;
  const activeFont = READER_FONTS.find((f) => f.id === prefs.readerFont) ?? READER_FONTS[0];
  const autoLabel = prefs.autoTheme
    ? t(lang, 'অটো — ডিভাইস অনুযায়ী', 'Auto — match device')
    : t(lang, 'ম্যানুয়াল নির্বাচন', 'Manual selection');

  return `
    <div
      id="np-reader-panel"
      role="dialog"
      aria-modal="false"
      aria-label="${t(lang, 'রিডার সেটিংস', 'Reader settings')}"
      class="np-reader-panel absolute right-0 top-[calc(100%+10px)] z-[75] w-[310px] max-w-[calc(100vw-24px)] rounded-2xl border border-[var(--np-border)] bg-[var(--np-surface)] text-[var(--np-text)] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)]"
    >
      <div class="flex items-center justify-between px-4 pt-3.5 pb-2">
        <h2 class="text-sm font-bold">${t(lang, 'রিডার সেটিংস', 'Reader Settings')}</h2>
        <button
          type="button"
          data-reader-close
          class="h-7 w-7 rounded-lg inline-flex items-center justify-center text-[var(--np-text-muted)] hover:bg-[var(--np-surface-soft)] hover:text-[var(--np-text)] transition-colors"
          aria-label="${t(lang, 'বন্ধ করুন', 'Close')}"
        >${icons.close}</button>
      </div>

      <div class="px-4 pb-4 space-y-4 max-h-[min(78vh,640px)] overflow-y-auto">
        <section class="space-y-2">
          ${sectionLabel(lang, 'থিম রঙ', 'Theme colour')}
          <div class="grid grid-cols-4 justify-items-center gap-2.5">
            ${LIGHT_PRESETS.map((p) => swatch(p.id, p.bg, p.accent, lang === 'bn' ? p.labelBn : p.labelEn, p.id === activePresetId)).join('')}
          </div>
          <div class="grid grid-cols-4 justify-items-center gap-2.5 pt-1">
            ${DARK_PRESETS.map((p) => swatch(p.id, p.bg, p.accent, lang === 'bn' ? p.labelBn : p.labelEn, p.id === activePresetId)).join('')}
          </div>
          <button
            type="button"
            data-reader-auto
            aria-pressed="${prefs.autoTheme ? 'true' : 'false'}"
            class="mt-1 w-full flex items-center justify-between gap-3 rounded-xl border border-[var(--np-border)] px-3 py-2 text-left transition-colors hover:border-[var(--np-primary)]"
          >
            <span class="min-w-0">
              <span class="block text-[12.5px] font-semibold">${t(lang, 'অটো — ডিভাইস অনুযায়ী', 'Auto — match device')}</span>
              <span class="block text-[10.5px] text-[var(--np-text-muted)] truncate">${escapeHtml(autoLabel)}</span>
            </span>
            <span class="relative h-5 w-9 shrink-0 rounded-full transition-colors ${prefs.autoTheme ? 'bg-[var(--np-primary)]' : 'bg-[var(--np-surface-muted)]'}">
              <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${prefs.autoTheme ? 'left-[18px]' : 'left-0.5'}"></span>
            </span>
          </button>
        </section>

        <section class="space-y-2">
          ${sectionLabel(lang, 'বাংলা ফন্ট', 'Bengali font')}
          <div class="grid grid-cols-2 gap-2">
            ${READER_FONTS.map(
              (font) => `
                <button
                  type="button"
                  data-font-choice="${font.id}"
                  aria-pressed="${font.id === activeFont.id ? 'true' : 'false'}"
                  class="rounded-xl border px-2.5 py-2 text-left transition-colors ${
                    font.id === activeFont.id
                      ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]'
                      : 'border-[var(--np-border)] hover:border-[var(--np-primary)]'
                  }"
                  style="font-family:${font.stack}"
                >
                  <span class="block text-[13px] leading-snug">পড়তে আরাম লাগুক</span>
                  <span class="mt-1 block text-[10px] font-medium text-[var(--np-text-muted)]" style="font-family:inherit">${escapeHtml(
                    lang === 'bn' ? font.labelBn : font.labelEn
                  )}</span>
                </button>
              `
            ).join('')}
          </div>
        </section>

        <section class="space-y-2">
          <div class="flex items-center justify-between">
            ${sectionLabel(lang, 'লেখার আকার', 'Text size')}
            <span class="text-[11px] font-semibold tabular-nums text-[var(--np-primary)]" data-reader-scale-label>${prefs.readerScale}%</span>
          </div>
          <div class="flex items-center gap-2.5">
            <span class="text-[11px] font-semibold text-[var(--np-text-muted)]">A</span>
            <input
              type="range"
              min="85"
              max="130"
              step="5"
              value="${prefs.readerScale}"
              data-reader-scale
              class="np-reader-range flex-1"
              aria-label="${t(lang, 'লেখার আকার', 'Text size')}"
            />
            <span class="text-[16px] font-semibold text-[var(--np-text-muted)]">A</span>
          </div>
        </section>

        <section class="space-y-2">
          ${sectionLabel(lang, 'লাইন স্পেসিং', 'Line spacing')}
          <div class="grid grid-cols-3 gap-2">
            ${LEADING_OPTIONS.map(
              (opt) => `
                <button
                  type="button"
                  data-reader-leading="${opt.value}"
                  aria-pressed="${opt.value === prefs.readerLeading ? 'true' : 'false'}"
                  class="rounded-lg border px-2 py-1.5 text-[11.5px] font-semibold transition-colors ${
                    opt.value === prefs.readerLeading
                      ? 'border-[var(--np-primary)] bg-[var(--np-primary)] text-[var(--np-primary-text)]'
                      : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
                  }"
                >${t(lang, opt.labelBn, opt.labelEn)}</button>
              `
            ).join('')}
          </div>
        </section>
      </div>

      <button
        type="button"
        data-reader-saved
        class="w-full flex items-center justify-between gap-2 border-t border-[var(--np-border)] px-4 py-3 text-left hover:bg-[var(--np-surface-soft)] transition-colors rounded-b-2xl"
      >
        <span class="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--np-text)]">
          <span class="text-[var(--np-gold)]">${icons.bookmark(false)}</span>
          ${t(lang, 'সংরক্ষিত লেখা', 'Saved pieces')}
        </span>
        <span class="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--np-text-muted)]">
          <span class="min-w-[20px] rounded-full bg-[var(--np-primary-soft)] px-1.5 py-0.5 text-center text-[11px] tabular-nums text-[var(--np-primary)]">${bookmarks}</span>
          ${icons.chevronRight}
        </span>
      </button>
    </div>
  `;
}

export function applyReaderScaleFromInput(input: HTMLInputElement) {
  const value = Math.min(130, Math.max(85, Number(input.value) || 100));
  updatePrefsQuietly({ readerScale: value });
  const label = input.closest('#np-reader-panel')?.querySelector('[data-reader-scale-label]');
  if (label) label.textContent = `${value}%`;
}

export function choosePreset(presetId: string) {
  updatePrefs({ themePreset: presetId, autoTheme: false });
}
