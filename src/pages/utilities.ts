import {
  APP_IMAGES,
  BANGLADESH_CITIES,
  CALC_METHODS,
  DEFAULT_NISAB_GOLD_GRAMS,
  DEFAULT_NISAB_SILVER_GRAMS,
  TASBIH_PRESETS,
} from '../constants';
import {
  calculateDistanceToKaabaKm,
  calculateForbiddenPrayerTimes,
  calculatePrayerTimes,
  calculateQiblaBearing,
  calculateZakat,
  formatDuration,
  generateRamadanTimetable,
  getCompassCardinal,
  getNextPrayer,
  gregorianToHijri,
  localizeNumber,
} from '../core/calculations';
import { escapeHtml, PRAYER_LABELS, t } from '../core/i18n';
import {
  getState,
  incrementTasbih,
  resetTasbih,
  toggleIslamicReminder,
  updatePrefs,
} from '../core/store';
import { getBanglaDate, ISLAMIC_MILESTONES, ISLAMIC_MONTHS, WEEKDAYS } from '../data/islamicCalendarData';
import { ISLAMIC_EVENTS } from '../data/pilgrimageCalendarData';
import { RAMADAN_RULES_GUIDE, ZAKAT_EDUCATION } from '../data/qurbaniData';
import { mountQibla3D, type Qibla3DHandle } from '../components/qibla3d';
import type { AsrMethod, CalcMethodId, Language, PrayerOffsets, ZakatInput } from '../types';

export function renderPrayerTimesPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const state = getState();
  const city = BANGLADESH_CITIES.find((c) => c.id === state.prefs.cityId) ?? BANGLADESH_CITIES[0];
  const now = new Date();
  const lat = state.prefs.customLat ?? city.lat;
  const lng = state.prefs.customLng ?? city.lng;
  const offsets = state.prefs.prayerOffsets;
  const schedule = calculatePrayerTimes(now, lat, lng, city.timezoneOffsetHours, state.prefs.calcMethod, state.prefs.asrMethod, lang, offsets);
  const forbiddenWindows = calculateForbiddenPrayerTimes(schedule, lang);
  const nowMins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const next = getNextPrayer(schedule, nowMins);

  const offsetKeys: Array<keyof PrayerOffsets> = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const hasAnyOffset = offsetKeys.some((k) => offsets[k] !== 0);

  // Build 7-day calendar preview
  const weekRows = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const s = calculatePrayerTimes(d, lat, lng, city.timezoneOffsetHours, state.prefs.calcMethod, state.prefs.asrMethod, lang, offsets);
    return {
      label: d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
      s,
      isToday: i === 0,
    };
  });

  const prayerCardsHtml = offsetKeys
    .map(
      (id) => `
        <div class="rounded-xl p-4 ${next.id === id ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)]' : 'np-surface'}">
          <div class="flex items-center justify-between gap-2 text-xs ${next.id === id ? 'opacity-85' : 'text-[var(--np-text-muted)]'}">
            <span>${lang === 'bn' ? PRAYER_LABELS[id].bn : PRAYER_LABELS[id].en}</span>
            ${offsets[id] !== 0 ? `<span class="tabular-nums font-medium">${offsets[id] > 0 ? '+' : ''}${localizeNumber(offsets[id], lang)}m</span>` : ''}
          </div>
          <div class="mt-1 text-xl font-bold tabular-nums">${schedule[id]}</div>
        </div>`
    )
    .join('');

  const html = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'জ্যোতির্বিজ্ঞানভিত্তিক গণনা · স্থানীয় মসজিদের মিনিট সমন্বয়সহ', 'Astronomical Calculation · With Local Mosque Minute Offsets')}</p>
          <h1 class="text-3xl font-bold mt-1">${t(lang, 'নামাজের সময়সূচি', 'Prayer Times')}</h1>
          <p class="text-sm text-[var(--np-text-secondary)] mt-1.5">
            ${t(lang, 'শহর, আসরের মাজহাব, গণনা পদ্ধতি ও প্রতিটি ওয়াক্তের ± মিনিট অফসেট সমন্বয় করে ইসলামিক ফাউন্ডেশন বা স্থানীয় মসজিদের সাথে মিলিয়ে নিন।', 'Adjust city, Asr method, convention, and per-prayer ± minute offsets to match Islamic Foundation or your local mosque.')}
          </p>
        </div>
        <a href="/ramadan" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap self-start md:self-auto">
          ${t(lang, '৩০ দিনের রমজান সেহরি ও ইফতার ছক →', '30-Day Ramadan Sehri/Iftar Table →')}
        </a>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-4 np-surface rounded-2xl p-5 space-y-4">
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <label for="pt-city" class="block text-xs font-semibold text-[var(--np-text-secondary)]">${t(lang, 'শহর নির্বাচন করুন', 'Select City')}</label>
              <button type="button" id="btn-pt-gps" class="text-[11px] font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'আমার জিপিএস অবস্থান', 'Use GPS')}</button>
            </div>
            <select id="pt-city" class="w-full h-11 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm">
              ${BANGLADESH_CITIES.map((c) => `<option value="${c.id}" ${c.id === city.id ? 'selected' : ''}>${lang === 'bn' ? `${c.nameBn} (${c.countryBn})` : `${c.nameEn} (${c.countryEn})`}</option>`).join('')}
            </select>
            <p id="pt-gps-status" class="text-[11px] text-[var(--np-text-muted)] mt-1">${state.prefs.customLat != null && state.prefs.customLng != null ? `${t(lang, 'জিপিএস সক্রিয়', 'GPS active')}: ${state.prefs.customLat.toFixed(2)}, ${state.prefs.customLng.toFixed(2)}` : ''}</p>
          </div>
          <div>
            <label for="pt-method" class="block text-xs font-semibold text-[var(--np-text-secondary)] mb-1.5">${t(lang, 'গণনা পদ্ধতি', 'Calculation Method')}</label>
            <select id="pt-method" class="w-full h-11 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm">
              ${(Object.keys(CALC_METHODS) as CalcMethodId[])
                .map((m) => `<option value="${m}" ${m === state.prefs.calcMethod ? 'selected' : ''}>${lang === 'bn' ? CALC_METHODS[m].nameBn : CALC_METHODS[m].nameEn}</option>`)
                .join('')}
            </select>
          </div>
          <div>
            <span class="block text-xs font-semibold text-[var(--np-text-secondary)] mb-1.5">${t(lang, 'আসরের ওয়াক্ত পদ্ধতি', 'Asr Method')}</span>
            <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)]">
              <button type="button" data-asr="hanafi" class="py-2 text-xs font-semibold rounded-md transition-colors ${state.prefs.asrMethod === 'hanafi' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">${t(lang, 'হানাফি (২× ছায়া)', 'Hanafi (2×)')}</button>
              <button type="button" data-asr="standard" class="py-2 text-xs font-semibold rounded-md transition-colors ${state.prefs.asrMethod === 'standard' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">${t(lang, 'স্ট্যান্ডার্ড (১× ছায়া)', 'Standard (1×)')}</button>
            </div>
          </div>

          <!-- Custom Minute Offsets (Mosque / Islamic Foundation Calibration) -->
          <div class="pt-3 border-t border-[var(--np-border)] space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-xs font-semibold text-[var(--np-text-secondary)]">${t(lang, 'মিনিট সমন্বয় (± অফসেট)', 'Minute Offsets (± Calibration)')}</h2>
              ${hasAnyOffset ? `<button type="button" id="btn-reset-offsets" class="text-[11px] font-medium text-[var(--np-primary)] hover:underline">${t(lang, 'রিসেট', 'Reset')}</button>` : ''}
            </div>
            <p class="text-[11px] text-[var(--np-text-muted)]">${t(lang, 'স্থানীয় মসজিদের সাথে ২–৩ মিনিট পার্থক্য থাকলে এখানে ঠিক করুন।', 'Fine-tune times to align with your local mosque timetable.')}</p>
            <div class="space-y-2">
              ${offsetKeys
                .map(
                  (k) => `
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="text-[var(--np-text)] font-medium">${lang === 'bn' ? PRAYER_LABELS[k].bn : PRAYER_LABELS[k].en}</span>
                    <div class="flex items-center gap-1">
                      <button type="button" data-offset-step="${k}:-1" class="h-7 w-7 rounded border border-[var(--np-border)] bg-[var(--np-surface-soft)] font-bold hover:border-[var(--np-primary)]" aria-label="${lang === 'bn' ? `${PRAYER_LABELS[k].bn} ১ মিনিট কমান` : `Decrease ${PRAYER_LABELS[k].en} by 1 minute`}">−</button>
                      <span class="w-11 text-center tabular-nums font-semibold ${offsets[k] !== 0 ? 'text-[var(--np-primary)]' : 'text-[var(--np-text-muted)]'}">${offsets[k] > 0 ? '+' : ''}${localizeNumber(offsets[k], lang)}m</span>
                      <button type="button" data-offset-step="${k}:1" class="h-7 w-7 rounded border border-[var(--np-border)] bg-[var(--np-surface-soft)] font-bold hover:border-[var(--np-primary)]" aria-label="${lang === 'bn' ? `${PRAYER_LABELS[k].bn} ১ মিনিট বাড়ান` : `Increase ${PRAYER_LABELS[k].en} by 1 minute`}">+</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="pt-3 border-t border-[var(--np-border)]">
            <h2 class="text-xs font-semibold text-[var(--np-text-secondary)] mb-2">${t(lang, 'আজান অনুস্মারক পছন্দসমূহ (স্থানীয়)', 'Azan Alert Preferences (Local)')}</h2>
            <div class="space-y-2">
              ${(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const)
                .map((k) => {
                  const enabled = state.prefs.azanAlerts[k];
                  return `<label class="flex items-center justify-between text-sm cursor-pointer">
                    <span>${lang === 'bn' ? PRAYER_LABELS[k].bn : PRAYER_LABELS[k].en}</span>
                    <input type="checkbox" data-alert="${k}" ${enabled ? 'checked' : ''} class="h-4 w-4 accent-[#0C4A3A]" />
                  </label>`;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div class="lg:col-span-8 space-y-5">
          <div class="np-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'পরবর্তী নামাজ', 'Next Prayer')} · ${lang === 'bn' ? city.nameBn : city.nameEn}${hasAnyOffset ? ` · ${t(lang, 'সমন্বয়কৃত', 'Adjusted')}` : ''}</p>
              <div class="text-2xl font-bold mt-1">${lang === 'bn' ? next.nameBn : next.nameEn} — <span class="tabular-nums">${next.time}</span></div>
            </div>
            <div id="pt-countdown" class="text-3xl font-bold tabular-nums text-[var(--np-primary)]">${formatDuration(next.remainingSeconds, lang)}</div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            ${prayerCardsHtml}
          </div>

          <section class="np-surface rounded-2xl p-5 space-y-3 border border-[var(--np-gold)]/35">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-base font-bold text-[var(--np-text)]">${t(lang, 'নিষিদ্ধ ও মাকরূহ নামাজের সময়', 'Forbidden / Makruh Prayer Times')}</h2>
              <span class="text-xs font-medium text-[var(--np-gold)] tabular-nums">${t(lang, 'সূর্যাস্ত', 'Sunset')}: ${schedule.maghrib}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              ${forbiddenWindows
                .map(
                  (w) => `<div class="rounded-xl bg-[var(--np-gold-soft)] border border-[var(--np-gold)]/25 p-3.5 space-y-1">
                    <div class="text-xs font-semibold text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? w.titleBn : w.titleEn)}</div>
                    <div class="text-sm font-bold text-[var(--np-primary)] tabular-nums">${w.start} – ${w.end}</div>
                    <p class="text-[11px] text-[var(--np-text-secondary)] leading-snug">${escapeHtml(w.noteBn)}</p>
                  </div>`
                )
                .join('')}
            </div>
          </section>

          <div class="np-surface rounded-2xl p-5 overflow-x-auto">
            <h2 class="text-base font-bold mb-3">${t(lang, 'আগামী ৭ দিনের গণনাকৃত সময়সূচি', '7-Day Calculated Schedule')}</h2>
            <table class="w-full text-sm min-w-[560px]">
              <thead>
                <tr class="text-left text-xs text-[var(--np-text-muted)] border-b border-[var(--np-border)]">
                  <th class="py-2 pr-3 font-medium">${t(lang, 'তারিখ', 'Date')}</th>
                  <th class="py-2 px-2 font-medium">${t(lang, 'ফজর', 'Fajr')}</th>
                  <th class="py-2 px-2 font-medium">${t(lang, 'সূর্যোদয়', 'Sunrise')}</th>
                  <th class="py-2 px-2 font-medium">${t(lang, 'যোহর', 'Dhuhr')}</th>
                  <th class="py-2 px-2 font-medium">${t(lang, 'আসর', 'Asr')}</th>
                  <th class="py-2 px-2 font-medium">${t(lang, 'মাগরিব', 'Maghrib')}</th>
                  <th class="py-2 pl-2 font-medium">${t(lang, 'এশা', 'Isha')}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--np-border)] tabular-nums">
                ${weekRows
                  .map(
                    (r) => `<tr class="${r.isToday ? 'bg-[var(--np-primary-soft)] font-semibold text-[var(--np-primary)]' : ''}">
                      <td class="py-2.5 pr-3 whitespace-nowrap">${r.label}</td>
                      <td class="py-2.5 px-2 whitespace-nowrap">${r.s.fajr}</td>
                      <td class="py-2.5 px-2 whitespace-nowrap">${r.s.sunrise}</td>
                      <td class="py-2.5 px-2 whitespace-nowrap">${r.s.dhuhr}</td>
                      <td class="py-2.5 px-2 whitespace-nowrap">${r.s.asr}</td>
                      <td class="py-2.5 px-2 whitespace-nowrap">${r.s.maghrib}</td>
                      <td class="py-2.5 pl-2 whitespace-nowrap">${r.s.isha}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <p class="text-xs text-[var(--np-text-muted)]">
            ${t(lang, 'সতর্কতা: এখানে প্রদর্শিত সময়সূচি জ্যোতির্বিজ্ঞানভিত্তিক সমীকরণে গণনাকৃত; ইসলামিক ফাউন্ডেশন বাংলাদেশ বা আপনার স্থানীয় মসজিদের নির্ধারিত সময়ের সাথে ২–৩ মিনিটের পার্থক্য হলে বামপাশের মিনিট সমন্বয় ব্যবহার করুন।', 'Notice: Displayed times are computed via solar equations. Use the ± minute calibration controls on the left to match Islamic Foundation or your local mosque timetable.')}
          </p>
        </div>
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const countdownEl = el.querySelector('#pt-countdown');
      const timer = window.setInterval(() => {
        if (!countdownEl) return;
        const c = new Date();
        const nx = getNextPrayer(schedule, c.getHours() * 60 + c.getMinutes() + c.getSeconds() / 60);
        countdownEl.textContent = formatDuration(nx.remainingSeconds, getState().prefs.language);
      }, 1000);

      const citySel = el.querySelector('#pt-city') as HTMLSelectElement | null;
      const methodSel = el.querySelector('#pt-method') as HTMLSelectElement | null;
      const gpsStatus = el.querySelector('#pt-gps-status');
      citySel?.addEventListener('change', () => updatePrefs({ cityId: citySel.value, customLat: undefined, customLng: undefined }));
      methodSel?.addEventListener('change', () => updatePrefs({ calcMethod: methodSel.value as CalcMethodId }));
      el.querySelector('#btn-pt-gps')?.addEventListener('click', () => {
        if (!navigator.geolocation) {
          if (gpsStatus) gpsStatus.textContent = t(lang, 'এই ব্রাউজারে জিপিএস সমর্থিত নয়।', 'Geolocation unavailable in this browser.');
          return;
        }
        if (gpsStatus) gpsStatus.textContent = t(lang, 'অবস্থান নির্ণয় করা হচ্ছে...', 'Requesting location...');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            updatePrefs({ customLat: pos.coords.latitude, customLng: pos.coords.longitude });
          },
          () => {
            if (gpsStatus) gpsStatus.textContent = t(lang, 'লোকেশন অনুমতি মেলেনি — নির্বাচিত শহর ব্যবহৃত হচ্ছে।', 'Location permission denied — using city preset.');
          },
          { timeout: 8000 }
        );
      });

      const onClick = (e: Event) => {
        const target = e.target as HTMLElement | null;
        const asrBtn = target?.closest('[data-asr]') as HTMLElement | null;
        if (asrBtn) {
          updatePrefs({ asrMethod: asrBtn.dataset.asr as AsrMethod });
          return;
        }
        const stepBtn = target?.closest('[data-offset-step]') as HTMLElement | null;
        if (stepBtn?.dataset.offsetStep) {
          const [key, deltaStr] = stepBtn.dataset.offsetStep.split(':') as [keyof PrayerOffsets, string];
          const cur = getState().prefs.prayerOffsets;
          const nextVal = Math.max(-30, Math.min(30, cur[key] + Number(deltaStr)));
          updatePrefs({ prayerOffsets: { ...cur, [key]: nextVal } });
          return;
        }
        if (target?.closest('#btn-reset-offsets')) {
          updatePrefs({ prayerOffsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } });
        }
      };
      const onChange = (e: Event) => {
        const cb = (e.target as HTMLElement | null)?.closest('[data-alert]') as HTMLInputElement | null;
        if (!cb) return;
        const key = cb.dataset.alert as keyof typeof state.prefs.azanAlerts;
        updatePrefs({ azanAlerts: { ...getState().prefs.azanAlerts, [key]: cb.checked } });
      };
      el.addEventListener('click', onClick);
      el.addEventListener('change', onChange);

      return () => {
        clearInterval(timer);
        el.removeEventListener('click', onClick);
        el.removeEventListener('change', onChange);
      };
    },
  };
}

export function renderQiblaPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const state = getState();
  const city = BANGLADESH_CITIES.find((c) => c.id === state.prefs.cityId) ?? BANGLADESH_CITIES[0];
  let lat = state.prefs.customLat ?? city.lat;
  let lng = state.prefs.customLng ?? city.lng;
  let bearing = calculateQiblaBearing(lat, lng);
  let distanceKm = calculateDistanceToKaabaKm(lat, lng);
  let manualHeading = 0;

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header>
        <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'গ্রেট-সার্কেল বিয়ারিং · ৩ডি ব্রাস কম্পাস', 'Great-Circle Bearing · 3D Brass Compass')}</p>
        <h1 class="text-3xl font-bold mt-1">${t(lang, 'কিবলা নির্দেশক', 'Qibla Compass')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] mt-1.5 max-w-2xl">
          ${t(lang, 'পবিত্র কাবা শরীফের (২১.৪২২৫° উত্তর, ৩৯.৮২৬২° পূর্ব) দিকনির্দেশনা নির্ণয়। ডিভাইসের কম্পাস সেন্সর না থাকলে নিচের ম্যানুয়াল স্লাইডার ব্যবহার করুন।', 'Calculates direction toward the Kaaba (21.4225° N, 39.8262° E). Use the manual heading dial when device orientation sensors are unavailable.')}
        </p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <!-- 3D Compass Stage -->
        <div class="lg:col-span-7 np-surface rounded-2xl overflow-hidden flex flex-col">
          <div id="qibla-3d-stage" class="relative w-full h-[360px] sm:h-[400px] bg-[var(--np-surface-soft)] flex items-center justify-center">
            <!-- WebGL mounts here, or crisp SVG fallback renders if unavailable -->
            <div class="text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'কিবলা কম্পাস লোড হচ্ছে...', 'Loading Qibla compass...')}</div>
          </div>
          <div class="px-5 py-3 border-t border-[var(--np-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--np-text-muted)]">
            <span id="qibla-sensor-status">${t(lang, 'ম্যানুয়াল মোড সক্রিয় (উত্তর = ০°)', 'Manual orientation mode (North = 0°)')}</span>
            <span>${t(lang, 'ব্রাউজার সেন্সরের নির্ভুলতা ডিভাইসভেদে ভিন্ন হয়', 'Sensor accuracy varies by hardware')}</span>
          </div>
        </div>

        <!-- Controls & Readout -->
        <div class="lg:col-span-5 np-surface rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-3.5">
                <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'কিবলার কোণ', 'Qibla Bearing')}</div>
                <div id="qibla-bearing-val" class="text-2xl font-bold tabular-nums text-[var(--np-primary)] mt-1">${localizeNumber(bearing.toFixed(1), lang)}°</div>
                <div id="qibla-cardinal-val" class="text-xs text-[var(--np-text-secondary)]">${getCompassCardinal(bearing, lang)}</div>
              </div>
              <div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-3.5">
                <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'কাবার দূরত্ব', 'Distance to Kaaba')}</div>
                <div id="qibla-distance-val" class="text-2xl font-bold tabular-nums mt-1">${localizeNumber(distanceKm.toLocaleString(), lang)}</div>
                <div class="text-xs text-[var(--np-text-secondary)]">${t(lang, 'কিলোমিটার', 'kilometers')}</div>
              </div>
            </div>

            <div>
              <label for="qibla-city" class="block text-xs font-semibold text-[var(--np-text-secondary)] mb-1.5">${t(lang, 'অবস্থান (শহর)', 'Location (City)')}</label>
              <select id="qibla-city" class="w-full h-11 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm">
                ${BANGLADESH_CITIES.map((c) => `<option value="${c.id}" ${c.id === city.id ? 'selected' : ''}>${lang === 'bn' ? c.nameBn : c.nameEn}</option>`).join('')}
              </select>
            </div>

            <div>
              <div class="flex items-center justify-between text-xs mb-1.5">
                <label for="qibla-heading-slider" class="font-semibold text-[var(--np-text-secondary)]">${t(lang, 'ডিভাইস হেডিং (ম্যানুয়াল ঘূর্ণন)', 'Device Heading (Manual)')}</label>
                <span id="qibla-heading-label" class="tabular-nums text-[var(--np-text-muted)]">${localizeNumber(manualHeading, lang)}°</span>
              </div>
              <input id="qibla-heading-slider" type="range" min="0" max="359" value="0" class="w-full accent-[#0C4A3A]" />
            </div>

            <div id="qibla-align" class="rounded-xl border px-3.5 py-3 text-center transition-colors border-[var(--np-border)] bg-[var(--np-surface-soft)]">
              <p id="qibla-align-title" class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'কিবলামুখী হতে ডায়াল ঘোরান', 'Rotate the dial toward the Qibla')}</p>
              <p id="qibla-align-hint" class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'ম্যানুয়াল স্লাইডার বা ডিভাইস সেন্সর ব্যবহার করুন', 'Use the manual slider or the device sensor')}</p>
            </div>

            <div class="flex flex-wrap gap-2">
              <button type="button" id="btn-qibla-gps" class="flex-1 min-h-[42px] px-4 rounded-lg np-btn-primary text-xs font-semibold">${t(lang, 'আমার জিপিএস অবস্থান', 'Use My GPS')}</button>
              <button type="button" id="btn-qibla-sensor" class="flex-1 min-h-[42px] px-4 rounded-lg np-btn-secondary text-xs font-semibold">${t(lang, 'কম্পাস সেন্সর চালু করুন', 'Enable Sensor')}</button>
            </div>
          </div>

          <div class="pt-4 border-t border-[var(--np-border)] text-xs text-[var(--np-text-muted)] space-y-1.5 leading-relaxed">
            <p class="font-semibold text-[var(--np-text-secondary)]">${t(lang, 'ক্যালিব্রেশন নির্দেশনা', 'Calibration Guide')}</p>
            <p>${t(lang, '১) ধাতব বস্তু ও চুম্বক থেকে দূরে থাকুন। ২) ফোনটিকে বাতাসে ইংরেজি ৮ (figure-8) আকারে ঘুরিয়ে সেন্সর ক্যালিব্রেট করুন। ৩) ডেস্কটপে সরাসরি সূর্য বা স্থানীয় মসজিদের নির্দেশনা অনুযায়ী যাচাই করুন।', '1) Keep away from magnets or steel objects. 2) Move your phone in a figure-8 motion to calibrate. 3) On desktop, confirm against a local mosque or map.')}</p>
          </div>
        </div>
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const stage = el.querySelector('#qibla-3d-stage') as HTMLElement | null;
      const isDark = document.documentElement.classList.contains('dark');
      let compass3d: Qibla3DHandle | null = null;

      if (stage) {
        compass3d = mountQibla3D(stage, manualHeading, bearing, isDark);
        if (!compass3d) {
          stage.innerHTML = `
            <svg viewBox="0 0 260 260" class="w-60 h-60" aria-label="${t(lang, 'কিবলা ২ডি কম্পাস', '2D Qibla compass')}">
              <circle cx="130" cy="130" r="118" fill="#0C4A3A" stroke="#D9B166" stroke-width="6"/>
              <text x="130" y="34" text-anchor="middle" fill="#FAF8F4" font-size="16" font-weight="700">N</text>
              <text x="226" y="135" text-anchor="middle" fill="#FAF8F4" font-size="14">E</text>
              <text x="130" y="236" text-anchor="middle" fill="#FAF8F4" font-size="14">S</text>
              <text x="34" y="135" text-anchor="middle" fill="#FAF8F4" font-size="14">W</text>
              <g id="qibla-2d-needle" transform="rotate(${bearing} 130 130)">
                <polygon points="130,38 140,130 130,192 120,130" fill="#D9B166"/>
                <rect x="122" y="28" width="16" height="16" fill="#181818" stroke="#D9B166" stroke-width="1.5"/>
              </g>
            </svg>
          `;
        }
      }

      const updateDisplay = () => {
        bearing = calculateQiblaBearing(lat, lng);
        distanceKm = calculateDistanceToKaabaKm(lat, lng);
        const bv = el.querySelector('#qibla-bearing-val');
        const cv = el.querySelector('#qibla-cardinal-val');
        const dv = el.querySelector('#qibla-distance-val');
        const hl = el.querySelector('#qibla-heading-label');
        if (bv) bv.textContent = `${localizeNumber(bearing.toFixed(1), lang)}°`;
        if (cv) cv.textContent = getCompassCardinal(bearing, lang);
        if (dv) dv.textContent = localizeNumber(distanceKm.toLocaleString(), lang);
        if (hl) hl.textContent = `${localizeNumber(Math.round(manualHeading), lang)}°`;
        compass3d?.setAngles(manualHeading, bearing);
        const needle2d = el.querySelector('#qibla-2d-needle');
        if (needle2d) needle2d.setAttribute('transform', `rotate(${bearing - manualHeading} 130 130)`);
        updateAlignment();
      };

      /** Tells the user how far they are from the Qibla and which way to turn. */
      const updateAlignment = () => {
        const box = el.querySelector('#qibla-align') as HTMLElement | null;
        const title = el.querySelector('#qibla-align-title') as HTMLElement | null;
        const hint = el.querySelector('#qibla-align-hint') as HTMLElement | null;
        if (!box || !title || !hint) return;
        const diff = ((bearing - manualHeading + 540) % 360) - 180;
        const absDiff = Math.abs(diff);
        const aligned = absDiff <= 5;
        box.className = `rounded-xl border px-3.5 py-3 text-center transition-colors ${
          aligned
            ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]'
            : 'border-[var(--np-border)] bg-[var(--np-surface-soft)]'
        }`;
        title.textContent = aligned
          ? t(lang, '✅ আপনি কিবলামুখী আছেন', '✅ You are facing the Qibla')
          : absDiff <= 20
            ? t(lang, `প্রায় কিবলামুখী — ${localizeNumber(Math.round(absDiff), lang)}° ${diff > 0 ? 'ডানে' : 'বামে'} ঘোরান`, `Almost there — turn ${Math.round(absDiff)}° ${diff > 0 ? 'right' : 'left'}`)
            : t(lang, `কিবলা ${localizeNumber(Math.round(absDiff), lang)}° ${diff > 0 ? 'ডান দিকে' : 'বাম দিকে'}`, `Qibla is ${Math.round(absDiff)}° to your ${diff > 0 ? 'right' : 'left'}`);
        title.className = `text-sm font-bold ${aligned ? 'text-[var(--np-primary)]' : 'text-[var(--np-text)]'}`;
        hint.textContent = aligned
          ? t(lang, 'এখনই নামাজ শুরু করতে পারেন।', 'You may begin your prayer now.')
          : t(lang, `বর্তমান হেডিং ${localizeNumber(Math.round(manualHeading), lang)}° · কিবলা ${localizeNumber(Math.round(bearing), lang)}°`, `Heading ${Math.round(manualHeading)}° · Qibla ${Math.round(bearing)}°`);
      };

      const citySel = el.querySelector('#qibla-city') as HTMLSelectElement | null;
      citySel?.addEventListener('change', () => {
        const picked = BANGLADESH_CITIES.find((c) => c.id === citySel.value);
        if (picked) {
          lat = picked.lat;
          lng = picked.lng;
          updatePrefs({ cityId: picked.id, customLat: undefined, customLng: undefined });
          updateDisplay();
        }
      });

      const slider = el.querySelector('#qibla-heading-slider') as HTMLInputElement | null;
      slider?.addEventListener('input', () => {
        manualHeading = Number(slider.value);
        updateDisplay();
      });

      const statusEl = el.querySelector('#qibla-sensor-status');
      const gpsBtn = el.querySelector('#btn-qibla-gps');
      gpsBtn?.addEventListener('click', () => {
        if (!navigator.geolocation) {
          if (statusEl) statusEl.textContent = t(lang, 'এই ব্রাউজারে জিপিএস সমর্থিত নয়।', 'Geolocation is not supported in this browser.');
          return;
        }
        if (statusEl) statusEl.textContent = t(lang, 'অবস্থান নির্ণয় করা হচ্ছে...', 'Requesting location...');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            lat = pos.coords.latitude;
            lng = pos.coords.longitude;
            updatePrefs({ customLat: lat, customLng: lng });
            if (statusEl) statusEl.textContent = `${t(lang, 'জিপিএস অবস্থান গৃহীত', 'GPS updated')}: ${lat.toFixed(3)}, ${lng.toFixed(3)}`;
            updateDisplay();
          },
          () => {
            if (statusEl) statusEl.textContent = t(lang, 'লোকেশন অনুমতি পাওয়া যায়নি — ম্যানুয়াল শহর ব্যবহৃত হচ্ছে।', 'Location permission denied — using selected city.');
          },
          { timeout: 8000 }
        );
      });

      const onOrientation = (ev: DeviceOrientationEvent) => {
        const webkitHeading = (ev as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading;
        const heading = typeof webkitHeading === 'number' ? webkitHeading : typeof ev.alpha === 'number' ? (360 - ev.alpha) % 360 : null;
        if (heading !== null) {
          manualHeading = heading;
          if (slider) slider.value = String(Math.round(heading));
          updateDisplay();
        }
      };

      const sensorBtn = el.querySelector('#btn-qibla-sensor');
      sensorBtn?.addEventListener('click', async () => {
        const DOE = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
        if (typeof DOE?.requestPermission === 'function') {
          try {
            const res = await DOE.requestPermission();
            if (res !== 'granted') {
              if (statusEl) statusEl.textContent = t(lang, 'কম্পাস সেন্সরের অনুমতি পাওয়া যায়নি।', 'Motion sensor permission denied.');
              return;
            }
          } catch {
            if (statusEl) statusEl.textContent = t(lang, 'কম্পাস সেন্সর চালু করা যায়নি।', 'Unable to activate orientation sensor.');
            return;
          }
        }
        window.addEventListener('deviceorientation', onOrientation, true);
        if (statusEl) statusEl.textContent = t(lang, 'সেন্সর সক্রিয় (ডিভাইসে কম্পাস থাকলে স্বয়ংক্রিয় ঘুরবে)', 'Sensor listener active (hardware magnetometer required).');
      });

      return () => {
        window.removeEventListener('deviceorientation', onOrientation, true);
        compass3d?.dispose();
      };
    },
  };
}


interface TriCalendarCell {
  iso: string;
  gregorianDay: number;
  banglaDay: number;
  banglaMonthBn: string;
  banglaMonthEn: string;
  hijriDay: number;
  hijriMonthBn: string;
  hijriMonthEn: string;
  isToday: boolean;
  inMonth: boolean;
}

/** Builds a Gregorian month grid where every cell carries the Bangla and Hijri date of that day. */
function buildTriCalendar(year: number, month: number): TriCalendarCell[] {
  const cells: TriCalendarCell[] = [];
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = first.getDay();
  const start = new Date(year, month, 1 - leading);
  const total = Math.ceil((leading + daysInMonth) / 7) * 7;
  const today = new Date();
  for (let i = 0; i < total; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const bangla = getBanglaDate(date);
    const hijri = gregorianToHijri(date);
    cells.push({
      iso: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      gregorianDay: date.getDate(),
      banglaDay: bangla.day,
      banglaMonthBn: bangla.monthBn,
      banglaMonthEn: bangla.monthEn,
      hijriDay: hijri.day,
      hijriMonthBn: hijri.monthNameBn,
      hijriMonthEn: hijri.monthNameEn,
      isToday:
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear(),
      inMonth: date.getMonth() === month,
    });
  }
  return cells;
}

function triCalendarHeading(year: number, month: number, lang: Language): { title: string; bangla: string; hijri: string } {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const bStart = getBanglaDate(first);
  const bEnd = getBanglaDate(last);
  const hStart = gregorianToHijri(first);
  const hEnd = gregorianToHijri(last);
  return {
    title: first.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'long', year: 'numeric' }),
    bangla:
      lang === 'bn'
        ? `${bStart.monthBn}${bStart.monthBn === bEnd.monthBn ? '' : `–${bEnd.monthBn}`} ${localizeNumber(bEnd.year, lang)}`
        : `${bStart.monthEn}${bStart.monthEn === bEnd.monthEn ? '' : `–${bEnd.monthEn}`} ${bEnd.year}`,
    hijri:
      lang === 'bn'
        ? `${hStart.monthNameBn}${hStart.monthNameBn === hEnd.monthNameBn ? '' : `–${hEnd.monthNameBn}`} ${localizeNumber(hEnd.year, lang)} হিজরি`
        : `${hStart.monthNameEn}${hStart.monthNameEn === hEnd.monthNameEn ? '' : `–${hEnd.monthNameEn}`} ${hEnd.year} AH`,
  };
}

function renderTriCalendarGrid(year: number, month: number, lang: Language): string {
  const cells = buildTriCalendar(year, month);
  const weekdays =
    lang === 'bn' ? ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const legend = [
    { tone: 'bg-[var(--np-primary)]', label: lang === 'bn' ? 'ইংরেজি (Gregorian)' : 'Gregorian' },
    { tone: 'bg-[var(--np-gold)]', label: lang === 'bn' ? 'বাংলা' : 'Bangla' },
    { tone: 'bg-[var(--np-secondary)]', label: lang === 'bn' ? 'হিজরি' : 'Hijri' },
  ];
  return `<div class="grid grid-cols-7 gap-1 mb-1.5">
      ${weekdays.map((w) => `<span class="text-center text-[10px] font-semibold text-[var(--np-text-muted)]">${w}</span>`).join('')}
    </div>
    <div class="grid grid-cols-7 gap-1">
      ${cells
        .map(
          (cell) => `<div class="min-h-[74px] rounded-lg border p-1.5 flex flex-col gap-0.5 ${
            cell.isToday
              ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]'
              : cell.inMonth
                ? 'border-[var(--np-border)] bg-[var(--np-surface)]'
                : 'border-transparent bg-[var(--np-surface-soft)]/40'
          } ${cell.inMonth ? '' : 'opacity-45'}" title="${escapeHtml(cell.iso)}">
            <span class="text-sm font-bold tabular-nums leading-none ${cell.isToday ? 'text-[var(--np-primary)]' : 'text-[var(--np-text)]'}">${localizeNumber(cell.gregorianDay, lang)}</span>
            <span class="text-[10px] leading-tight text-[var(--np-gold)] truncate">${localizeNumber(cell.banglaDay, lang)} ${escapeHtml(lang === 'bn' ? cell.banglaMonthBn : cell.banglaMonthEn)}</span>
            <span class="text-[10px] leading-tight text-[var(--np-secondary)] truncate">${localizeNumber(cell.hijriDay, lang)} ${escapeHtml(lang === 'bn' ? cell.hijriMonthBn : cell.hijriMonthEn)}</span>
          </div>`
        )
        .join('')}
    </div>
    <div class="flex flex-wrap items-center gap-3 mt-3 text-[10px] text-[var(--np-text-muted)]">
      ${legend.map((l) => `<span class="inline-flex items-center gap-1"><span class="h-2 w-2 rounded-full ${l.tone}"></span>${l.label}</span>`).join('')}
      <span>${lang === 'bn' ? 'হিজরি তারিখ হিসাবকৃত — চাঁদ দেখার ওপর ±১ দিন নির্ভরশীল।' : 'Hijri dates are calculated (±1 day subject to moon sighting).'}</span>
    </div>`;
}

export function renderCalendarPage(lang: Language, isRamadanFocus = false): { html: string; mount: (el: HTMLElement) => () => void } {
  const now = new Date();
  const hijri = gregorianToHijri(now);
  const bangla = getBanglaDate(now);
  const state = getState();
  const city = BANGLADESH_CITIES.find((c) => c.id === state.prefs.cityId) ?? BANGLADESH_CITIES[0];
  const lat = state.prefs.customLat ?? city.lat;
  const lng = state.prefs.customLng ?? city.lng;
  const offsets = state.prefs.prayerOffsets;
  const schedule = calculatePrayerTimes(now, lat, lng, city.timezoneOffsetHours, state.prefs.calcMethod, state.prefs.asrMethod, lang, offsets);
  const ramadanStartISO = state.prefs.ramadanStartISO || '2027-02-08';
  const sehriMargin = state.prefs.sehriMarginMinutes ?? 0;
  const ramadanRows = generateRamadanTimetable(
    ramadanStartISO,
    lat,
    lng,
    city.timezoneOffsetHours,
    state.prefs.calcMethod,
    state.prefs.asrMethod,
    offsets,
    sehriMargin,
    lang
  );

  let calYear = now.getFullYear();
  let calMonth = now.getMonth();

  const renderCalendarSection = () => {
    const head = triCalendarHeading(calYear, calMonth, lang);
    return `<section class="np-surface rounded-2xl p-5 sm:p-6 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'বাংলা · ইংরেজি · হিজরি — একসাথে সমন্বিত', 'Bangla · Gregorian · Hijri — in sync')}</p>
          <h2 class="text-xl font-bold mt-0.5" id="tri-cal-title">${escapeHtml(head.title)}</h2>
          <p class="text-[11px] text-[var(--np-text-secondary)] mt-0.5" id="tri-cal-sub">${escapeHtml(head.bangla)} · ${escapeHtml(head.hijri)}</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" data-tri-nav="-1" class="h-9 w-9 rounded-lg border border-[var(--np-border-strong)] text-sm font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'আগের মাস', 'Previous month')}">‹</button>
          <button type="button" data-tri-today class="h-9 px-3 rounded-lg border border-[var(--np-border-strong)] text-xs font-semibold hover:bg-[var(--np-surface-soft)]">${t(lang, 'আজ', 'Today')}</button>
          <button type="button" data-tri-nav="1" class="h-9 w-9 rounded-lg border border-[var(--np-border-strong)] text-sm font-semibold hover:bg-[var(--np-surface-soft)]" aria-label="${t(lang, 'পরের মাস', 'Next month')}">›</button>
        </div>
      </div>
      <div id="tri-cal-grid">${renderTriCalendarGrid(calYear, calMonth, lang)}</div>
    </section>`;
  };

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      ${
        isRamadanFocus
          ? `<section class="relative overflow-hidden rounded-2xl border border-[var(--np-border)] min-h-[220px] flex items-end bg-[#081C18]">
              <img src="${APP_IMAGES.kaabaDusk}" alt="${t(lang, 'সন্ধ্যার শান্ত প্রাঙ্গণ ও চাঁদ', 'Serene twilight courtyard with crescent moon')}" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-[#061A15]/94 via-[#061A15]/58 to-transparent"></div>
              <div class="relative z-10 p-6 sm:p-8 text-[#FAF8F4]">
                <p class="text-xs text-[#F3DFA9]">${t(lang, 'রমজান প্রস্তুতি ও ৩০ দিনের সেহরি-ইফতার সময়সূচি', 'Ramadan Guide & 30-Day Sehri/Iftar Timetable')}</p>
                <h1 class="text-3xl font-bold mt-1 leading-[1.3]">${t(lang, 'পবিত্র রমজান কর্নার', 'Ramadan Companion')}</h1>
                <p class="mt-2 text-sm text-[#E0DCD2] tabular-nums">${lang === 'bn' ? city.nameBn : city.nameEn}: ${t(lang, 'ফজর / সেহরি শেষ', 'Fajr / Sehri ends')} ${schedule.fajr} · ${t(lang, 'মাগরিব / ইফতার', 'Maghrib / Iftar')} ${schedule.maghrib}</p>
              </div>
            </section>`
          : `<header class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'হিসাবকৃত হিজরি তারিখ · চাঁদ দেখার ওপর নির্ভরশীল', 'Calculated Hijri Date · Subject to Moon Sighting')}</p>
                <h1 class="text-3xl font-bold mt-1">${t(lang, 'ইসলামিক ও হিজরি ক্যালেন্ডার', 'Islamic Calendar')}</h1>
              </div>
              <a href="/prayer-times" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap self-start sm:self-auto">${t(lang, 'মিনিট সমন্বয় সেটিংস', 'Minute Offset Settings')}</a>
            </header>`
      }

      ${renderCalendarSection()}

      <section class="np-surface rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div>
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'হিজরি তারিখ (হিসাবকৃত)', 'Hijri Date (Estimated)')}</div>
          <div class="text-2xl font-bold text-[var(--np-primary)] mt-1 tabular-nums">
            ${localizeNumber(hijri.day, lang)} ${lang === 'bn' ? hijri.monthNameBn : hijri.monthNameEn} ${localizeNumber(hijri.year, lang)}
          </div>
          <div class="font-arabic text-base text-[var(--np-text-secondary)] mt-0.5 inline-block" dir="rtl" lang="ar">${hijri.monthNameAr}</div>
        </div>
        <div class="md:border-x md:border-[var(--np-border)] md:px-4">
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'বাংলা তারিখ (বাংলাদেশ সংশোধিত)', 'Bangla Date (Revised BD)')}</div>
          <div class="text-xl font-bold text-[var(--np-gold)] mt-1">${lang === 'bn' ? bangla.formattedBn : bangla.formattedEn}</div>
          <div class="text-xs text-[var(--np-text-secondary)] mt-0.5">${t(lang, 'ঋতু', 'Season')}: ${lang === 'bn' ? bangla.seasonBn : bangla.seasonEn}</div>
        </div>
        <div class="md:text-right">
          <div class="text-xs text-[var(--np-text-muted)]">${t(lang, 'ইংরেজি তারিখ', 'Gregorian Date')}</div>
          <div class="text-base font-semibold text-[var(--np-text)] mt-1">${now.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div class="text-[11px] text-[var(--np-text-muted)] mt-0.5">${t(lang, 'চাঁদ দেখার ওপর ভিত্তি করে হিজরি ১ দিন কম-বেশি হতে পারে।', 'Local moon sighting may shift Hijri dates by ±1 day.')}</div>
        </div>
      </section>

      <!-- 30-Day Ramadan Sehri & Iftar Timetable -->
      <section class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[var(--np-border)]">
          <div>
            <h2 class="text-lg font-bold">${t(lang, '৩০ দিনের রমজান সেহরি ও ইফতার সময়সূচি', '30-Day Ramadan Sehri & Iftar Timetable')}</h2>
            <p class="text-xs text-[var(--np-text-muted)] mt-0.5">
              ${lang === 'bn' ? city.nameBn : city.nameEn} · ${t(lang, 'আপনার মিনিট সমন্বয়সহ গণনাকৃত (চাঁদ দেখার পর শুরুর তারিখ পরিবর্তন করুন)', 'Calculated with your mosque offsets (update start date after moon sighting)')}
            </p>
          </div>
          <div class="flex flex-wrap items-end gap-3">
            <div>
              <label for="ram-start-date" class="block text-[11px] font-semibold text-[var(--np-text-secondary)] mb-1">${t(lang, '১ম রমজান তারিখ', '1st Ramadan Date')}</label>
              <input id="ram-start-date" type="date" value="${ramadanStartISO}" class="h-9 px-2.5 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs tabular-nums" />
            </div>
            <div>
              <label for="ram-sehri-margin" class="block text-[11px] font-semibold text-[var(--np-text-secondary)] mb-1">${t(lang, 'সেহরি সতর্কতা', 'Sehri Buffer')}</label>
              <select id="ram-sehri-margin" class="h-9 px-2.5 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs">
                ${[0, 3, 5].map((m) => `<option value="${m}" ${m === sehriMargin ? 'selected' : ''}>${m === 0 ? t(lang, 'ফজরের সাথে (০ মিনিট)', 'At Fajr (0 min)') : t(lang, `${localizeNumber(m, 'bn')} মিনিট আগে`, `${m} min before Fajr`)}</option>`).join('')}
              </select>
            </div>
            <button type="button" id="btn-export-ramadan-csv" class="h-9 px-3.5 rounded-lg np-btn-secondary text-xs font-semibold whitespace-nowrap">
              ${t(lang, 'CSV ডাউনলোড', 'Export CSV')}
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-sm min-w-[540px]">
            <thead>
              <tr class="text-left text-xs text-[var(--np-text-muted)] border-b border-[var(--np-border)]">
                <th class="py-2 pr-3 font-medium">${t(lang, 'রমজান', 'Day')}</th>
                <th class="py-2 px-2 font-medium">${t(lang, 'তারিখ', 'Date')}</th>
                <th class="py-2 px-2 font-medium text-[var(--np-gold)]">${t(lang, 'সেহরির শেষ', 'Sehri Ends')}</th>
                <th class="py-2 px-2 font-medium">${t(lang, 'ফজর', 'Fajr')}</th>
                <th class="py-2 px-2 font-medium text-[var(--np-primary)]">${t(lang, 'ইফতার (মাগরিব)', 'Iftar (Maghrib)')}</th>
                <th class="py-2 pl-2 font-medium">${t(lang, 'এশা', 'Isha')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--np-border)] tabular-nums">
              ${ramadanRows
                .map(
                  (r) => `
                  <tr class="${r.ramadanDay === 27 ? 'bg-[var(--np-gold-soft)]/60' : ''}">
                    <td class="py-2 pr-3 font-semibold">${localizeNumber(r.ramadanDay, lang)}</td>
                    <td class="py-2 px-2 whitespace-nowrap text-[var(--np-text-secondary)]">${r.dateLabel}</td>
                    <td class="py-2 px-2 whitespace-nowrap font-semibold text-[var(--np-gold)]">${r.sehriEnd}</td>
                    <td class="py-2 px-2 whitespace-nowrap">${r.fajr}</td>
                    <td class="py-2 px-2 whitespace-nowrap font-semibold text-[var(--np-primary)]">${r.iftar}</td>
                    <td class="py-2 pl-2 whitespace-nowrap text-[var(--np-text-secondary)]">${r.isha}</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <p class="text-[11px] text-[var(--np-text-muted)]">
          ${t(lang, 'সতর্কতা: এটি জ্যোতির্বিজ্ঞানভিত্তিক আনুমানিক ছক। ইসলামিক ফাউন্ডেশন বাংলাদেশের চূড়ান্ত রমজান ক্যালেন্ডার ও স্থানীয় মসজিদের আজানের সাথে মিলিয়ে রোজা রাখুন।', 'Note: Calculated solar estimate only. Cross-check against the official Islamic Foundation Bangladesh Ramadan calendar and your local mosque.')}
        </p>
      </section>

      <section class="np-surface rounded-2xl p-6 space-y-5">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'রোজা ও ঈদের বিধান', 'Fasting & Eid Rules')}</p>
          <h2 class="text-xl font-bold mt-0.5">${t(lang, 'রোজার নিয়ত, ইফতারের দোয়া, মাসআলা ও ঈদের নিয়ম', 'Niyyat, Iftar Dua, Fast-Breakers & Eid Guide')}</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-primary)]">${escapeHtml(RAMADAN_RULES_GUIDE.niyyatTitleBn)}</h3>
            <p class="font-arabic text-lg text-right leading-[2] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(RAMADAN_RULES_GUIDE.niyyatArabic)}</p>
            <p class="text-xs text-[var(--np-text-secondary)]">${escapeHtml(RAMADAN_RULES_GUIDE.niyyatNoteBn)}</p>
          </div>
          <div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-primary)]">${t(lang, 'ইফতারের দোয়া', 'Iftar Dua')}</h3>
            <p class="font-arabic text-lg text-right leading-[2] text-[var(--np-text)]" dir="rtl" lang="ar">${escapeHtml(RAMADAN_RULES_GUIDE.iftarArabic)}</p>
            <p class="text-xs text-[var(--np-text-muted)]">${escapeHtml(RAMADAN_RULES_GUIDE.iftarPronunciationBn)}</p>
            <p class="text-xs text-[var(--np-text)]"><strong>${t(lang, 'অর্থ', 'Meaning')}:</strong> ${escapeHtml(RAMADAN_RULES_GUIDE.iftarMeaningBn)} (${escapeHtml(RAMADAN_RULES_GUIDE.iftarSource)})</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rounded-xl border border-[var(--np-border)] p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'যেসব কারণে রোজা ভেঙে যায়', 'What Breaks the Fast')}</h3>
            <ul class="space-y-1.5 text-xs sm:text-sm text-[var(--np-text-secondary)]">
              ${RAMADAN_RULES_GUIDE.breakersBn.map((b) => `<li>• ${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
          <div class="rounded-xl border border-[var(--np-border)] p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'যেসব কারণে রোজা ভাঙে না', 'What Does Not Break the Fast')}</h3>
            <ul class="space-y-1.5 text-xs sm:text-sm text-[var(--np-text-secondary)]">
              ${RAMADAN_RULES_GUIDE.nonBreakersBn.map((b) => `<li>• ${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rounded-xl bg-[var(--np-primary-soft)] border border-[var(--np-primary)]/20 p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-primary)]">${t(lang, 'রমজানের বিশেষ আমল', 'Special Ramadan Practices')}</h3>
            <ul class="space-y-1.5 text-xs sm:text-sm text-[var(--np-text)]">
              ${RAMADAN_RULES_GUIDE.specialAmalBn.map((a) => `<li>• ${escapeHtml(a)}</li>`).join('')}
            </ul>
          </div>
          <div class="rounded-xl bg-[var(--np-gold-soft)] border border-[var(--np-gold)]/25 p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'ঈদুল ফিতর, ঈদুল আজহা ও চাঁদ দেখা', 'Eid Rulings & Moon Sighting')}</h3>
            <ul class="space-y-1.5 text-xs sm:text-sm text-[var(--np-text)]">
              ${RAMADAN_RULES_GUIDE.eidRulesBn.map((e) => `<li>• ${escapeHtml(e)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </section>

      <section class="np-surface rounded-2xl p-6 space-y-4">
        <div>
          <h2 class="text-lg font-bold">${t(lang, 'গুরুত্বপূর্ণ ইসলামিক দিন ও রিমাইন্ডার', 'Upcoming Milestones & Local Reminders')}</h2>
          <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'আপনার পছন্দের দিনগুলোতে রিমাইন্ডার চালু রাখুন (স্থানীয়ভাবে সংরক্ষিত)।', 'Toggle reminders saved locally in your browser. Dates are approximate and depend on moon sighting.')}</p>
        </div>
        <div class="divide-y divide-[var(--np-border)]">
          ${ISLAMIC_MILESTONES.map((m) => {
            const on = Boolean(state.prefs.islamicReminders?.[m.id]);
            return `<div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="space-y-0.5">
                <div class="font-semibold text-sm text-[var(--np-text)]">${escapeHtml(lang === 'bn' ? m.titleBn : m.titleEn)} <span class="text-xs font-normal text-[var(--np-gold)]">· ${escapeHtml(lang === 'bn' ? m.hijriLabelBn : m.hijriLabelEn)}</span></div>
                <div class="text-xs text-[var(--np-text-secondary)]">${t(lang, '২০২৬', '2026')}: ${escapeHtml(m.approxGregorian2026)} · ${t(lang, '২০২৭', '2027')}: ${escapeHtml(m.approxGregorian2027)}</div>
                <div class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(m.noteBn)}</div>
              </div>
              <button type="button" data-toggle-reminder="${m.id}" class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${on ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                ${on ? t(lang, 'রিমাইন্ডার চালু', 'Reminder On') : t(lang, 'রিমাইন্ডার সেট', 'Set Reminder')}
              </button>
            </div>`;
          }).join('')}
        </div>
      </section>

      <section class="np-surface rounded-2xl p-6 space-y-4">
        <div>
          <h2 class="text-lg font-bold">${t(lang, '১২টি হিজরি মাসের নাম — আরবি · বাংলা · ইংরেজি', 'The 12 Islamic Months — Arabic · Bengali · English')}</h2>
          <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'প্রতিটি মাসের আরবি নাম, বাংলা ও ইংরেজি উচ্চারণ এবং নামের অর্থসহ।', 'Each month with its Arabic name, Bengali and English transliteration, and literal meaning.')}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${ISLAMIC_MONTHS.map(
            (mo) => `<article class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-4 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <span class="text-xs font-bold text-[var(--np-primary)] tabular-nums block">${localizeNumber(mo.number, lang)}. ${escapeHtml(mo.bn)}</span>
                  <span class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(mo.en)}${mo.transliteration ? ` · ${escapeHtml(mo.transliteration)}` : ''}</span>
                </div>
                <span class="font-arabic text-xl text-[var(--np-gold)] shrink-0" dir="rtl" lang="ar">${escapeHtml(mo.arabic)}</span>
              </div>
              ${mo.meaningBn ? `<p class="text-[11px] text-[var(--np-text-secondary)]"><strong>${t(lang, 'নামের অর্থ', 'Meaning of the name')}:</strong> ${escapeHtml(lang === 'bn' ? mo.meaningBn : (mo.meaningEn ?? ''))}</p>` : ''}
              ${mo.isSacred ? `<span class="inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--np-gold-soft)] text-[var(--np-gold)]">${t(lang, 'সম্মানিত মাস (আশহুরে হুরুম)', 'Sacred Month')}</span>` : ''}
              <p class="text-xs text-[var(--np-text)] leading-relaxed">${escapeHtml(lang === 'bn' ? mo.summaryBn : mo.summaryEn)}</p>
              <p class="text-[11px] text-[var(--np-text-muted)] leading-snug">${escapeHtml(mo.significanceBn)}</p>
            </article>`
          ).join('')}
        </div>
      </section>

      <section class="np-surface rounded-2xl p-6 space-y-4">
        <div>
          <h2 class="text-lg font-bold">${t(lang, 'সপ্তাহের ৭ দিনের নাম — আরবি · বাংলা · ইংরেজি', 'The Seven Days — Arabic · Bengali · English')}</h2>
          <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(lang, 'ইসলামি সপ্তাহ শুরু হয় রবিবার থেকে; শুক্রবার সপ্তাহের সর্বোত্তম দিন।', 'The Islamic week begins on Sunday; Friday is the best day of the week.')}</p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr class="text-[11px] uppercase tracking-wide text-[var(--np-text-muted)] border-b border-[var(--np-border)]">
                <th class="py-2 pr-3 font-semibold">${t(lang, 'বার', 'Day')}</th>
                <th class="py-2 pr-3 font-semibold">${t(lang, 'আরবি', 'Arabic')}</th>
                <th class="py-2 pr-3 font-semibold">${t(lang, 'ইংরেজি', 'English')}</th>
                <th class="py-2 font-semibold">${t(lang, 'নামের অর্থ ও আমল', 'Meaning & practice')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--np-border)]">
              ${WEEKDAYS.map(
                (d) => `<tr class="${d.index === 5 ? 'bg-[var(--np-gold-soft)]/40' : ''}">
                  <td class="py-2.5 pr-3 font-semibold text-[var(--np-text)] whitespace-nowrap">${escapeHtml(d.bn)}${d.index === 5 ? ` <span class="text-[10px] font-bold text-[var(--np-gold)]">${t(lang, 'জুমা', 'Jumu‘ah')}</span>` : ''}</td>
                  <td class="py-2.5 pr-3 whitespace-nowrap"><span class="font-arabic text-base text-[var(--np-primary)]" dir="rtl" lang="ar">${escapeHtml(d.arabic)}</span> <span class="text-[10px] text-[var(--np-text-muted)]">${escapeHtml(d.transliteration)}</span></td>
                  <td class="py-2.5 pr-3 text-[var(--np-text-secondary)] whitespace-nowrap">${escapeHtml(d.en)}</td>
                  <td class="py-2.5 text-[11px] text-[var(--np-text-secondary)] leading-relaxed">
                    <span class="block">${escapeHtml(lang === 'bn' ? d.meaningBn : d.meaningEn)}</span>
                    ${d.practiceBn ? `<span class="block text-[var(--np-text-muted)] mt-0.5">${escapeHtml(lang === 'bn' ? d.practiceBn : (d.practiceEn ?? ''))}</span>` : ''}
                  </td>
                </tr>`
              ).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="np-surface rounded-2xl p-6">
        <h2 class="text-lg font-bold mb-4">${t(lang, 'আরও গুরুত্বপূর্ণ ইসলামিক দিবস', 'Additional Islamic Observances')}</h2>
        <div class="divide-y divide-[var(--np-border)]">
          ${ISLAMIC_EVENTS.map(
            (ev) => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div class="font-semibold text-sm text-[var(--np-text)]">${lang === 'bn' ? ev.titleBn : ev.titleEn}</div>
              <div class="text-xs text-[var(--np-text-muted)]">${lang === 'bn' ? ev.noteBn : ev.noteEn}</div>
            </div>
          `
          ).join('')}
        </div>
      </section>

      <div class="flex flex-wrap gap-3">
        <a href="/dua/ramadan" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'রমজান ও ইফতারের দোয়া', 'Ramadan Duas')}</a>
        <a href="/qurbani" class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'কুরবানি ও আকিকা', 'Qurbani & Aqiqah')}</a>
        <a href="/zakat" class="np-btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'যাকাত হিসাব করুন', 'Calculate Zakat')}</a>
      </div>
    </div>
  `;
  return {
    html,
    mount(el: HTMLElement) {
      const refreshTri = () => {
        const grid = el.querySelector('#tri-cal-grid');
        const head = triCalendarHeading(calYear, calMonth, lang);
        if (grid) grid.innerHTML = renderTriCalendarGrid(calYear, calMonth, lang);
        const title = el.querySelector('#tri-cal-title');
        if (title) title.textContent = head.title;
        const sub = el.querySelector('#tri-cal-sub');
        if (sub) sub.textContent = `${head.bangla} · ${head.hijri}`;
      };
      el.querySelectorAll<HTMLElement>('[data-tri-nav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const step = Number(btn.dataset.triNav) || 0;
          const next = new Date(calYear, calMonth + step, 1);
          calYear = next.getFullYear();
          calMonth = next.getMonth();
          refreshTri();
        });
      });
      el.querySelector('[data-tri-today]')?.addEventListener('click', () => {
        const today = new Date();
        calYear = today.getFullYear();
        calMonth = today.getMonth();
        refreshTri();
      });
      el.querySelector('#ram-start-date')?.addEventListener('change', (e) => {
        const val = (e.target as HTMLInputElement).value;
        if (val) updatePrefs({ ramadanStartISO: val });
      });
      el.querySelector('#ram-sehri-margin')?.addEventListener('change', (e) => {
        updatePrefs({ sehriMarginMinutes: Number((e.target as HTMLSelectElement).value) || 0 });
      });
      el.querySelectorAll<HTMLButtonElement>('[data-toggle-reminder]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.toggleReminder;
          if (id) toggleIslamicReminder(id);
        });
      });
      el.querySelector('#btn-export-ramadan-csv')?.addEventListener('click', () => {
        const csvLines = [
          'Ramadan Day,Date,Sehri Ends,Fajr,Iftar (Maghrib),Isha',
          ...ramadanRows.map((r) => `${r.ramadanDay},${r.dateISO},"${r.sehriEnd}","${r.fajr}","${r.iftar}","${r.isha}"`),
        ];
        const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `noorpath-ramadan-${city.id}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
      return () => {};
    },
  };
}

export function renderTasbihPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const state = getState();
  const preset = TASBIH_PRESETS.find((p) => p.id === state.prefs.tasbihPresetId) ?? TASBIH_PRESETS[0];
  const count = state.tasbihCounts[preset.id] ?? 0;
  const target = state.prefs.tasbihTarget || preset.defaultTarget;
  const pct = Math.min(100, Math.round((count / Math.max(1, target)) * 100));

  const html = `
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header class="text-center">
        <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'দৈনিক জিকির ও লক্ষ্য ট্র্যাকার', 'Daily Dhikr Counter')}</p>
        <h1 class="text-3xl font-bold mt-1">${t(lang, 'ডিজিটাল তাসবিহ', 'Digital Tasbih')}</h1>
      </header>

      <div class="flex flex-wrap justify-center gap-2">
        ${TASBIH_PRESETS.map(
          (p) => `<button type="button" data-tpreset="${p.id}" class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${p.id === preset.id ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">${lang === 'bn' ? p.bn : p.en}</button>`
        ).join('')}
      </div>

      <section class="np-surface rounded-2xl p-6 sm:p-10 text-center space-y-6">
        <div>
          <p class="font-arabic text-3xl sm:text-4xl text-[var(--np-text)]" dir="rtl" lang="ar">${preset.arabic}</p>
          <p class="mt-2 text-sm text-[var(--np-text-secondary)]">${lang === 'bn' ? preset.meaningBn : preset.meaningEn}</p>
        </div>

        <button
          type="button"
          id="btn-tasbih-inc"
          aria-label="${t(lang, 'তাসবিহ গণনা বাড়ান', 'Increment Tasbih count')}"
          class="mx-auto w-52 h-52 sm:w-56 sm:h-56 rounded-full bg-[var(--np-primary)] text-[var(--np-primary-text)] flex flex-col items-center justify-center shadow-lg active:scale-95 transition-transform select-none"
        >
          <span class="text-5xl sm:text-6xl font-bold tabular-nums">${localizeNumber(count, lang)}</span>
          <span class="text-xs opacity-80 mt-2">${t(lang, 'গণনা করতে ট্যাপ করুন', 'Tap to count')}</span>
        </button>

        <div class="max-w-sm mx-auto space-y-2">
          <div class="flex items-center justify-between text-xs text-[var(--np-text-muted)] tabular-nums">
            <span>${t(lang, 'দৈনিক লক্ষ্য', 'Target')}: ${localizeNumber(target, lang)}</span>
            <span>${localizeNumber(pct, lang)}%</span>
          </div>
          <div class="h-2 rounded-full bg-[var(--np-surface-muted)] overflow-hidden">
            <div class="h-full bg-[var(--np-gold)] transition-all duration-200" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          <label class="inline-flex items-center gap-2 text-xs text-[var(--np-text-secondary)]">
            <span>${t(lang, 'লক্ষ্য', 'Goal')}:</span>
            <select id="tasbih-target-sel" class="h-9 px-2.5 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs tabular-nums">
              ${[33, 34, 99, 100, 500].map((n) => `<option value="${n}" ${n === target ? 'selected' : ''}>${localizeNumber(n, lang)}</option>`).join('')}
            </select>
          </label>
          <button type="button" id="btn-tasbih-reset" class="min-h-[38px] px-4 rounded-lg np-btn-secondary text-xs font-semibold">${t(lang, 'রিসেট করুন', 'Reset')}</button>
        </div>
      </section>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const incBtn = el.querySelector('#btn-tasbih-inc');
      incBtn?.addEventListener('click', () => {
        const nextVal = incrementTasbih(preset.id, 1);
        if (navigator.vibrate) navigator.vibrate(nextVal === target ? [40, 40, 60] : 15);
      });
      const resetBtn = el.querySelector('#btn-tasbih-reset');
      resetBtn?.addEventListener('click', () => resetTasbih(preset.id));
      const targetSel = el.querySelector('#tasbih-target-sel') as HTMLSelectElement | null;
      targetSel?.addEventListener('change', () => updatePrefs({ tasbihTarget: Number(targetSel.value) }));

      const onClick = (e: Event) => {
        const btn = (e.target as HTMLElement | null)?.closest('[data-tpreset]') as HTMLElement | null;
        if (btn) {
          const picked = TASBIH_PRESETS.find((p) => p.id === btn.dataset.tpreset);
          if (picked) updatePrefs({ tasbihPresetId: picked.id, tasbihTarget: picked.defaultTarget });
        }
      };
      el.addEventListener('click', onClick);
      return () => el.removeEventListener('click', onClick);
    },
  };
}

const zakatDraft: ZakatInput = {
  cash: 0,
  bankBalance: 0,
  goldGrams: 0,
  goldPricePerGram: 12000,
  silverGrams: 0,
  silverPricePerGram: 180,
  businessAssets: 0,
  investments: 0,
  otherReceivables: 0,
  liabilities: 0,
  nisabStandard: 'silver',
};

export function renderZakatPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const res = calculateZakat(zakatDraft);
  const fields: Array<{ key: keyof Omit<ZakatInput, 'nisabStandard'>; labelBn: string; labelEn: string }> = [
    { key: 'cash', labelBn: 'হাতে থাকা নগদ অর্থ (৳)', labelEn: 'Cash on hand' },
    { key: 'bankBalance', labelBn: 'ব্যাংক জমা / সঞ্চয় (৳)', labelEn: 'Bank balance / savings' },
    { key: 'goldGrams', labelBn: 'স্বর্ণের পরিমাণ (গ্রাম)', labelEn: 'Gold (grams)' },
    { key: 'goldPricePerGram', labelBn: 'স্বর্ণের দর (প্রতি গ্রাম ৳)', labelEn: 'Gold price per gram' },
    { key: 'silverGrams', labelBn: 'রৌপ্যের পরিমাণ (গ্রাম)', labelEn: 'Silver (grams)' },
    { key: 'silverPricePerGram', labelBn: 'রৌপ্যের দর (প্রতি গ্রাম ৳)', labelEn: 'Silver price per gram' },
    { key: 'businessAssets', labelBn: 'ব্যবসায়িক পণ্য / সম্পদ (৳)', labelEn: 'Business inventory & assets' },
    { key: 'investments', labelBn: 'বিনিয়োগ ও শেয়ার (যাকাতযোগ্য অংশ)', labelEn: 'Investments (zakatable portion)' },
    { key: 'otherReceivables', labelBn: 'পাওনা টাকা (নিশ্চিত)', labelEn: 'Receivables expected back' },
    { key: 'liabilities', labelBn: 'বাদযোগ্য ঋণ ও দায় (৳)', labelEn: 'Immediate debts & liabilities' },
  ];

  const html = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header>
        <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, '২.৫% হার · স্বর্ণ ও রৌপ্য নিসাব ভিত্তিক', '2.5% Rate · Gold & Silver Nisab Standards')}</p>
        <h1 class="text-3xl font-bold mt-1">${t(lang, 'যাকাত ক্যালকুলেটর', 'Zakat Calculator')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] mt-1.5 max-w-2xl">
          ${t(lang, 'নিজের যাকাতযোগ্য সম্পদ ও ঋণ বসিয়ে আনুমানিক ২.৫% যাকাত নির্ণয় করুন। বর্তমান বাজারদর অনুযায়ী স্বর্ণ/রৌপ্যের প্রতি গ্রামের মূল্য নিজে হালনাগাদ করুন।', 'Enter your zakatable assets and immediate liabilities. Update gold/silver per-gram market rates to match your local currency.')}
        </p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form id="zakat-form" class="lg:col-span-7 np-surface rounded-2xl p-6 space-y-4">
          <div class="flex items-center justify-between gap-3 pb-3 border-b border-[var(--np-border)]">
            <span class="text-sm font-semibold">${t(lang, 'নিসাব মানদণ্ড', 'Nisab Standard')}</span>
            <div class="flex gap-1 p-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)]">
              <button type="button" data-nisab="silver" class="px-3 py-1.5 rounded text-xs font-semibold ${zakatDraft.nisabStandard === 'silver' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">${t(lang, `রৌপ্য (${localizeNumber(DEFAULT_NISAB_SILVER_GRAMS, 'bn')}g)`, `Silver (${DEFAULT_NISAB_SILVER_GRAMS}g)`)}</button>
              <button type="button" data-nisab="gold" class="px-3 py-1.5 rounded text-xs font-semibold ${zakatDraft.nisabStandard === 'gold' ? 'bg-[var(--np-surface)] text-[var(--np-primary)] shadow-sm' : 'text-[var(--np-text-secondary)]'}">${t(lang, `স্বর্ণ (${localizeNumber(DEFAULT_NISAB_GOLD_GRAMS, 'bn')}g)`, `Gold (${DEFAULT_NISAB_GOLD_GRAMS}g)`)}</button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${fields
              .map(
                (f) => `
                <div>
                  <label for="zk-${f.key}" class="block text-xs font-medium text-[var(--np-text-secondary)] mb-1">${lang === 'bn' ? f.labelBn : f.labelEn}</label>
                  <input id="zk-${f.key}" data-zkey="${f.key}" type="number" min="0" step="any" value="${zakatDraft[f.key]}" class="w-full h-10 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm tabular-nums" />
                </div>
              `
              )
              .join('')}
          </div>
        </form>

        <aside class="lg:col-span-5 np-surface rounded-2xl p-6 space-y-5">
          <h2 class="text-lg font-bold">${t(lang, 'যাকাতের হিসাব সারাংশ', 'Calculation Summary')}</h2>
          <dl class="space-y-3 text-sm tabular-nums">
            <div class="flex justify-between"><dt class="text-[var(--np-text-muted)]">${t(lang, 'মোট সম্পদ', 'Gross Assets')}</dt><dd id="zk-gross" class="font-semibold">৳ ${localizeNumber(res.grossAssets.toLocaleString(), lang)}</dd></div>
            <div class="flex justify-between"><dt class="text-[var(--np-text-muted)]">${t(lang, 'বাদযোগ্য দায়', 'Liabilities')}</dt><dd id="zk-debt" class="font-semibold">৳ ${localizeNumber(res.totalLiabilities.toLocaleString(), lang)}</dd></div>
            <div class="flex justify-between pt-2 border-t border-[var(--np-border)]"><dt class="font-semibold">${t(lang, 'নিট যাকাতযোগ্য সম্পদ', 'Net Zakatable Wealth')}</dt><dd id="zk-net" class="font-bold">৳ ${localizeNumber(res.netZakatableWealth.toLocaleString(), lang)}</dd></div>
            <div class="flex justify-between"><dt class="text-[var(--np-text-muted)]">${t(lang, 'নিসাব সীমা', 'Nisab Threshold')}</dt><dd id="zk-nisab" class="font-medium">৳ ${localizeNumber(res.nisabThreshold.toLocaleString(), lang)}</dd></div>
          </dl>

          <div class="rounded-xl p-5 bg-[var(--np-primary-soft)] border border-[var(--np-primary)]/25 text-center">
            <div id="zk-elig" class="text-xs font-semibold text-[var(--np-primary)]">${res.isEligible ? t(lang, 'নিসাব পূর্ণ হয়েছে — যাকাত ফরজ', 'Above Nisab — Zakat Due') : t(lang, 'নিসাবের নিচে — প্রযোজ্য নয়', 'Below Nisab — No Zakat Due')}</div>
            <div id="zk-due" class="text-3xl font-bold text-[var(--np-text)] tabular-nums mt-1.5">৳ ${localizeNumber(res.zakatDue.toLocaleString(), lang)}</div>
          </div>

          <p class="text-xs text-[var(--np-text-muted)] leading-relaxed">
            ${t(lang, 'সতর্কতা: এটি একটি সাধারণ শিক্ষামূলক ক্যালকুলেটর। শেয়ার, ব্যবসা, পেনশন বা জটিল সম্পদের ক্ষেত্রে একজন অভিজ্ঞ মুফতি/আলেমের সাথে পরামর্শ করুন।', 'Disclaimer: Educational estimator only. Consult a qualified Islamic scholar for complex investments, retirement accounts, or business zakat.')}
          </p>
        </aside>
      </div>

      <section class="np-surface rounded-2xl p-6 space-y-5">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'ইসলামের অর্থনৈতিক বিধান', 'Zakat, Fitra & Charity Guide')}</p>
          <h2 class="text-xl font-bold mt-0.5">${t(lang, 'যাকাতের নিয়ম, নিসাব ও বণ্টনের ৮টি খাত', 'Rules, Nisab & The 8 Categories of Recipients')}</h2>
          <p class="text-sm text-[var(--np-text-secondary)] mt-1.5 leading-relaxed">${escapeHtml(ZAKAT_EDUCATION.introBn)}</p>
        </div>
        <div class="rounded-xl bg-[var(--np-surface-soft)] border border-[var(--np-border)] p-4">
          <h3 class="text-sm font-bold text-[var(--np-primary)] mb-2">${t(lang, 'নিসাব ও সম্পদ গণনার মূলনীতি', 'Nisab & Asset Principles')}</h3>
          <ul class="space-y-1.5 text-sm text-[var(--np-text-secondary)]">
            ${ZAKAT_EDUCATION.nisabPointsBn.map((p) => `<li>• ${escapeHtml(p)}</li>`).join('')}
          </ul>
        </div>
        <div>
          <h3 class="text-sm font-bold text-[var(--np-text)] mb-3">${t(lang, 'যাকাত প্রদানের ৮টি খাত (মাসারিফ)', 'The 8 Eligible Categories')} <span class="text-xs font-normal text-[var(--np-gold)]">— ${escapeHtml(ZAKAT_EDUCATION.masarifSource)}</span></h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${ZAKAT_EDUCATION.masarifBn
              .map(
                (m) => `<div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-3.5 space-y-1">
                  <div class="text-xs font-bold text-[var(--np-primary)]">${escapeHtml(m.num)}. ${escapeHtml(m.nameBn)}</div>
                  <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed">${escapeHtml(m.descBn)}</p>
                </div>`
              )
              .join('')}
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rounded-xl bg-[var(--np-primary-soft)] border border-[var(--np-primary)]/20 p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-primary)]">${t(lang, 'সদকাতুল ফিতর', 'Sadaqatul Fitr (Fitra)')}</h3>
            <ul class="space-y-1.5 text-xs sm:text-sm text-[var(--np-text)]">
              ${ZAKAT_EDUCATION.fitraBn.map((f) => `<li>• ${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>
          <div class="rounded-xl bg-[var(--np-gold-soft)] border border-[var(--np-gold)]/25 p-4 space-y-2">
            <h3 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'সাধারণ সদকা ও সদকায়ে জারিয়া', 'Voluntary Charity & Sadaqah Jariyah')}</h3>
            <ul class="space-y-1.5 text-xs sm:text-sm text-[var(--np-text)]">
              ${ZAKAT_EDUCATION.sadaqahBn.map((s) => `<li>• ${escapeHtml(s)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </section>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const refresh = () => {
        const r = calculateZakat(zakatDraft);
        const set = (id: string, text: string) => {
          const n = el.querySelector(id);
          if (n) n.textContent = text;
        };
        set('#zk-gross', `৳ ${localizeNumber(r.grossAssets.toLocaleString(), lang)}`);
        set('#zk-debt', `৳ ${localizeNumber(r.totalLiabilities.toLocaleString(), lang)}`);
        set('#zk-net', `৳ ${localizeNumber(r.netZakatableWealth.toLocaleString(), lang)}`);
        set('#zk-nisab', `৳ ${localizeNumber(r.nisabThreshold.toLocaleString(), lang)}`);
        set('#zk-due', `৳ ${localizeNumber(r.zakatDue.toLocaleString(), lang)}`);
        set(
          '#zk-elig',
          r.isEligible ? t(lang, 'নিসাব পূর্ণ হয়েছে — যাকাত ফরজ', 'Above Nisab — Zakat Due') : t(lang, 'নিসাবের নিচে — প্রযোজ্য নয়', 'Below Nisab — No Zakat Due')
        );
      };

      const onInput = (e: Event) => {
        const inp = (e.target as HTMLElement | null)?.closest('[data-zkey]') as HTMLInputElement | null;
        if (!inp) return;
        const k = inp.dataset.zkey as keyof Omit<ZakatInput, 'nisabStandard'>;
        zakatDraft[k] = Math.max(0, Number(inp.value) || 0);
        refresh();
      };
      const onClick = (e: Event) => {
        const btn = (e.target as HTMLElement | null)?.closest('[data-nisab]') as HTMLElement | null;
        if (!btn) return;
        zakatDraft.nisabStandard = btn.dataset.nisab as 'gold' | 'silver';
        const next = renderZakatPage(lang);
        el.innerHTML = next.html;
        next.mount(el);
      };
      el.addEventListener('input', onInput);
      el.addEventListener('click', onClick);
      return () => {
        el.removeEventListener('input', onInput);
        el.removeEventListener('click', onClick);
      };
    },
  };
}
