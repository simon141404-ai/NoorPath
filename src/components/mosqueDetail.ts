import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import {
  formatSlot,
  getJummah,
  normalizeTime,
  removeJummah,
  saveJummah,
  type JummahSlot,
} from '../core/jummahStore';
import type { Language } from '../types';
import { icons } from './icons';
import { createMosqueMap, type MosqueMap } from './mosqueMap';
import { showToast } from './toast';

export interface MosqueDetailTarget {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  distanceKm: number;
  phone?: string;
}

const MODAL_ID = 'np-mosque-detail';

function distanceLabel(km: number, lang: Language): string {
  const value = km < 10 ? km.toFixed(1) : String(Math.round(km));
  return `${localizeNumber(value, lang)} ${t(lang, 'কি.মি.', 'km')}`;
}

function directionsUrl(target: MosqueDetailTarget): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${target.lat},${target.lng}`;
}

function slotRow(slot: JummahSlot, index: number, lang: Language, removable: boolean): string {
  return `<div data-jummah-row class="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-2">
    <label class="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--np-text-secondary)]">
      ${t(lang, 'খুতবা', 'Khutbah')}
      <input type="time" data-jummah-khutbah value="${escapeHtml(slot.khutbah)}" required class="rounded-md border border-[var(--np-border-strong)] bg-[var(--np-surface)] px-2 py-1 text-sm tabular-nums text-[var(--np-text)]" />
    </label>
    <label class="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--np-text-secondary)]">
      ${t(lang, 'জামাত', "Jama'at")}
      <input type="time" data-jummah-jamaat value="${escapeHtml(slot.jamaat)}" required class="rounded-md border border-[var(--np-border-strong)] bg-[var(--np-surface)] px-2 py-1 text-sm tabular-nums text-[var(--np-text)]" />
    </label>
    ${
      removable
        ? `<button type="button" data-jummah-remove="${index}" class="ml-auto text-[11px] font-semibold text-[var(--np-danger)] hover:underline">${t(lang, 'মুছুন', 'Remove')}</button>`
        : ''
    }
  </div>`;
}

export function openMosqueDetail(
  target: MosqueDetailTarget,
  lang: Language,
  options: { onChange: () => void }
): () => void {
  document.getElementById(MODAL_ID)?.remove();

  let miniMap: MosqueMap | null = null;
  let editing = false;
  let draft: JummahSlot[] = [];

  const modal = document.createElement('div');
  modal.id = MODAL_ID;
  modal.className = 'fixed inset-0 z-[85] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-[2px]';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.innerHTML = `
    <div class="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--np-surface)] border border-[var(--np-border)] shadow-2xl">
      <div class="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[var(--np-border)] bg-[var(--np-surface)] px-4 py-3">
        <div class="min-w-0">
          <h2 class="text-base font-bold leading-snug text-[var(--np-text)]">${escapeHtml(target.name)}</h2>
          <p class="mt-0.5 text-[11.5px] text-[var(--np-text-muted)]">
            ${escapeHtml(distanceLabel(target.distanceKm, lang))}${target.address ? ` · ${escapeHtml(target.address)}` : ''}
          </p>
        </div>
        <button type="button" data-detail-close aria-label="${t(lang, 'বন্ধ করুন', 'Close')}" class="shrink-0 rounded-lg p-1.5 text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]">${icons.close}</button>
      </div>

      <div class="px-4 pt-3">
        <div id="np-mosque-detail-map" class="relative h-40 w-full overflow-hidden rounded-xl border border-[var(--np-border)]"></div>
      </div>

      <div class="flex flex-wrap items-center gap-2 px-4 pt-3">
        <a href="${escapeHtml(directionsUrl(target))}" target="_blank" rel="noopener noreferrer" class="np-mosque-action">${icons.navigation}<span>${t(lang, 'দিকনির্দেশনা', 'Directions')}</span></a>
        ${
          target.phone
            ? `<a href="tel:${escapeHtml(target.phone)}" class="np-mosque-action">${icons.phone}<span>${t(lang, 'কল', 'Call')}</span></a>`
            : ''
        }
        <a href="https://www.openstreetmap.org/?mlat=${target.lat}&mlon=${target.lng}#map=17/${target.lat}/${target.lng}" target="_blank" rel="noopener noreferrer" class="np-mosque-action">${icons.map}<span>${t(lang, 'ওএসএম-এ', 'On OSM')}</span></a>
      </div>

      <section class="px-4 pt-4 pb-5" aria-live="polite">
        <div class="flex items-center justify-between gap-2">
          <h3 class="flex items-center gap-1.5 text-sm font-bold text-[var(--np-text)]">${icons.clock}<span>${t(lang, 'জুমার সময়', "Jumu'ah time")}</span></h3>
          <span id="np-jummah-note" class="text-[10.5px] text-[var(--np-text-muted)]">${t(lang, 'এই ডিভাইসে সংরক্ষিত', 'Saved on this device')}</span>
        </div>
        <div id="np-jummah-panel" class="mt-2 space-y-2"></div>
      </section>
    </div>
  `;
  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';

  const panel = modal.querySelector('#np-jummah-panel') as HTMLElement;

  const startEditing = () => {
    const existing = getJummah(target.id);
    draft = existing?.slots.length ? existing.slots.map((slot) => ({ ...slot })) : [{ khutbah: '13:00', jamaat: '13:30' }];
    editing = true;
    paintPanel();
  };

  const paintPanel = () => {
    const entry = getJummah(target.id);
    if (!editing) {
      if (entry && entry.slots.length > 0) {
        panel.innerHTML = `
          <ul class="space-y-1.5">
            ${entry.slots
              .map(
                (slot) => `<li class="flex items-center gap-2 rounded-lg bg-[var(--np-primary-soft)] px-3 py-2 text-[13px] font-semibold text-[var(--np-primary)]">
                  ${icons.mosque}<span>${escapeHtml(formatSlot(slot, lang))}</span>
                </li>`
              )
              .join('')}
          </ul>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-jummah-edit class="np-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold">${t(lang, 'সময় সম্পাদনা', 'Edit times')}</button>
            <button type="button" data-jummah-delete class="text-[11px] font-semibold text-[var(--np-danger)] hover:underline">${t(lang, 'সব সময় মুছুন', 'Delete times')}</button>
          </div>`;
      } else {
        panel.innerHTML = `
          <p class="text-[12.5px] leading-relaxed text-[var(--np-text-secondary)]">${t(
            lang,
            'এই মসজিদের জুমার সময় এখনো যোগ করা হয়নি। আপনি জানলে যোগ করে অন্যদের সাহায্য করুন।',
            "This mosque has no Jumu'ah time yet. If you know it, add it to help others."
          )}</p>
          <button type="button" data-jummah-add class="np-btn-primary rounded-lg px-3.5 py-2 text-xs font-bold">${t(lang, 'জুমার সময় যোগ করুন', "Add Jumu'ah time")}</button>`;
      }
      return;
    }

    panel.innerHTML = `
      <form data-jummah-form class="space-y-2">
        <div data-jummah-rows class="space-y-2">
          ${draft.map((slot, index) => slotRow(slot, index, lang, draft.length > 1)).join('')}
        </div>
        <button type="button" data-jummah-addrow class="text-[11.5px] font-semibold text-[var(--np-primary)] hover:underline">+ ${t(lang, 'আরেকটি জামাত যোগ করুন', 'Add another jama\'at')}</button>
        <div class="flex items-center gap-2 pt-1">
          <button type="submit" class="np-btn-primary rounded-lg px-3.5 py-2 text-xs font-bold">${t(lang, 'সংরক্ষণ করুন', 'Save')}</button>
          <button type="button" data-jummah-cancel class="rounded-lg px-3 py-2 text-xs font-semibold text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]">${t(lang, 'বাতিল', 'Cancel')}</button>
        </div>
        <p class="text-[10.5px] leading-snug text-[var(--np-text-muted)]">${t(
          lang,
          'সময় ২৪ ঘণ্টা ফরম্যাটে দিন (যেমন ১৩:০০)। সংরক্ষণের সাথে সাথেই তালিকা ও ম্যাপে দেখা যাবে।',
          'Enter times in 24-hour format (e.g. 13:00). The list and map update as soon as you save.'
        )}</p>
      </form>`;
  };

  const readRows = (): JummahSlot[] => {
    const rows = Array.from(panel.querySelectorAll<HTMLElement>('[data-jummah-row]'));
    const slots: JummahSlot[] = [];
    for (const row of rows) {
      const khutbah = normalizeTime((row.querySelector('[data-jummah-khutbah]') as HTMLInputElement | null)?.value);
      const jamaat = normalizeTime((row.querySelector('[data-jummah-jamaat]') as HTMLInputElement | null)?.value);
      if (khutbah && jamaat) slots.push({ khutbah, jamaat });
    }
    return slots;
  };

  const close = () => {
    document.removeEventListener('keydown', onKeyDown);
    modal.remove();
    document.body.style.overflow = '';
    miniMap?.destroy();
    miniMap = null;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKeyDown);

  const onClick = (event: Event) => {
    const targetEl = event.target as HTMLElement | null;
    if (!targetEl) return;
    if (targetEl === modal || targetEl.closest('[data-detail-close]')) {
      close();
      return;
    }
    if (targetEl.closest('[data-jummah-add]') || targetEl.closest('[data-jummah-edit]')) {
      startEditing();
      return;
    }
    if (targetEl.closest('[data-jummah-cancel]')) {
      editing = false;
      paintPanel();
      return;
    }
    if (targetEl.closest('[data-jummah-delete]')) {
      removeJummah(target.id);
      paintPanel();
      options.onChange();
      showToast(t(lang, 'জুমার সময় মুছে ফেলা হয়েছে', "Jumu'ah time deleted"));
      return;
    }
    const removeBtn = targetEl.closest('[data-jummah-remove]') as HTMLElement | null;
    if (removeBtn) {
      const index = Number(removeBtn.dataset.jummahRemove);
      draft = readRows().filter((_, i) => i !== index);
      if (draft.length === 0) draft = [{ khutbah: '13:00', jamaat: '13:30' }];
      paintPanel();
      return;
    }
    if (targetEl.closest('[data-jummah-addrow]')) {
      draft = [...readRows(), { khutbah: '', jamaat: '' }];
      paintPanel();
      const inputs = panel.querySelectorAll<HTMLInputElement>('[data-jummah-row]');
      inputs[inputs.length - 1]?.querySelector<HTMLInputElement>('input')?.focus();
    }
  };
  modal.addEventListener('click', onClick);

  const onSubmit = (event: Event) => {
    const form = (event.target as HTMLElement | null)?.closest('[data-jummah-form]');
    if (!form) return;
    event.preventDefault();
    const slots = readRows();
    if (slots.length === 0) {
      showToast(t(lang, 'কমপক্ষে একটি সঠিক সময় দিন', 'Enter at least one valid time'));
      return;
    }
    const saved = saveJummah({
      mosqueId: target.id,
      mosqueName: target.name,
      lat: target.lat,
      lng: target.lng,
      slots,
    });
    if (!saved) {
      showToast(t(lang, 'সময় সংরক্ষণ করা যায়নি', 'Could not save the time'));
      return;
    }
    editing = false;
    paintPanel();
    options.onChange();
    showToast(t(lang, 'জুমার সময় সংরক্ষিত হয়েছে', "Jumu'ah time saved"));
  };
  modal.addEventListener('submit', onSubmit);

  paintPanel();

  const mapEl = modal.querySelector('#np-mosque-detail-map') as HTMLElement | null;
  if (mapEl) {
    try {
      miniMap = createMosqueMap(mapEl, { center: [target.lng, target.lat], zoom: 16 });
      miniMap.setPoints([{ id: target.id, lat: target.lat, lng: target.lng, label: target.name }]);
      miniMap.setSelected(target.id);
    } catch {
      mapEl.remove();
    }
  }

  return close;
}
