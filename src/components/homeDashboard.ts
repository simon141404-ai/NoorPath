import { BANGLADESH_CITIES } from '../constants';
import { calculatePrayerTimes, cityNow, localizeNumber, minutesOfDayInZone } from '../core/calculations';

type PrayerSchedule = ReturnType<typeof calculatePrayerTimes>;
import { escapeHtml, t } from '../core/i18n';
import { getState, updatePrefs } from '../core/store';
import { getBundledSurah } from '../data/quranData';
import { openContentCardModal } from './ayahCardModal';
import type { Language } from '../types';
import { icons } from './icons';
import { copyToClipboard, showToast } from './toast';

const TRACKER_KEY = 'noorpath_salah_week_v1';
const AYAH_INDEX_KEY = 'noorpath_ayah_of_day_index_v1';

const PRAYER_ROWS: Array<{ id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; bn: string; en: string }> = [
  { id: 'fajr', bn: 'ফজর', en: 'Fajr' },
  { id: 'sunrise', bn: 'সূর্যোদয়', en: 'Sunrise' },
  { id: 'dhuhr', bn: 'যোহর', en: 'Dhuhr' },
  { id: 'asr', bn: 'আসর', en: 'Asr' },
  { id: 'maghrib', bn: 'মাগরিব', en: 'Maghrib' },
  { id: 'isha', bn: 'এশা', en: 'Isha' },
];

/** Curated daily verses, resolved from the bundled Quran text so nothing is typed by hand. */
const AYAH_REFS: Array<[number, number]> = [
  [1, 1],
  [1, 2],
  [1, 5],
  [1, 6],
  [94, 5],
  [94, 6],
  [94, 8],
  [97, 3],
  [99, 7],
  [99, 8],
  [103, 2],
  [103, 3],
  [106, 3],
  [107, 4],
  [108, 1],
  [110, 1],
  [112, 1],
  [112, 2],
  [113, 1],
  [114, 1],
];

interface DailyAyah {
  surah: number;
  surahNameBn: string;
  surahNameEn: string;
  ayah: number;
  arabic: string;
  bn: string;
  en: string;
}

function resolveDailyVerses(): DailyAyah[] {
  const out: DailyAyah[] = [];
  for (const [surahNo, ayahNo] of AYAH_REFS) {
    const surah = getBundledSurah(surahNo);
    const ayah = surah?.ayahs.find((a) => a.numberInSurah === ayahNo);
    if (!surah || !ayah) continue;
    out.push({
      surah: surahNo,
      surahNameBn: surah.meta.nameBn,
      surahNameEn: surah.meta.nameEn,
      ayah: ayahNo,
      arabic: ayah.arabic,
      bn: ayah.translationBn,
      en: ayah.translationEn,
    });
  }
  return out;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked (private mode); the UI still works in memory.
  }
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function isoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Saturday-first week containing `date`, matching the Bangla weekday order. */
function weekDates(date: Date): Date[] {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const shift = (start.getDay() + 1) % 7;
  start.setDate(start.getDate() - shift);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function skyPhase(hour: number, sunrise: number, sunset: number): 'dawn' | 'day' | 'sunset' | 'night' {
  if (hour < sunrise - 0.75) return 'night';
  if (hour < sunrise + 1.5) return 'dawn';
  if (hour < sunset - 1.5) return 'day';
  if (hour < sunset + 0.75) return 'sunset';
  return 'night';
}

/** Point on the quadratic Bézier used for the sun arc (M 30 85 Q 160 -15 290 85). */
function arcPoint(t: number): { x: number; y: number } {
  const clamped = Math.min(1, Math.max(0, t));
  const mt = 1 - clamped;
  return {
    x: mt * mt * 30 + 2 * mt * clamped * 160 + clamped * clamped * 290,
    y: mt * mt * 85 + 2 * mt * clamped * -15 + clamped * clamped * 85,
  };
}

/** Minutes since midnight in the selected city, not in the browser's timezone. */
function minutesNow(now: Date): number {
  return minutesOfDayInZone(now, cityOf().timezoneOffsetHours);
}

/** Fraction of the daylight arc elapsed at `minutes`, clamped to the visible span. */
function arcProgress(minutes: number, sunriseMinutes: number, sunsetMinutes: number): number {
  const span = Math.max(1, sunsetMinutes - sunriseMinutes);
  return Math.min(1, Math.max(0, (minutes - sunriseMinutes) / span));
}

const ARC_MARKERS: Array<{ id: 'dhuhr' | 'asr'; bn: string; en: string }> = [
  { id: 'dhuhr', bn: 'যোহর', en: 'Dhuhr' },
  { id: 'asr', bn: 'আসর', en: 'Asr' },
];

/** Small white dots on the dashed arc marking Dhuhr and Asr, labelled inside the curve. */
function arcMarkers(schedule: PrayerSchedule, lang: Language): string {
  return ARC_MARKERS.map(({ id, bn, en }) => {
    const progress = arcProgress(
      schedule[`${id}Minutes` as keyof PrayerSchedule] as number,
      schedule.sunriseMinutes,
      schedule.maghribMinutes
    );
    const { x, y } = arcPoint(progress);
    return `<g data-sun-marker="${id}">
              <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="#FFFFFF" stroke="rgba(8,28,20,0.35)" stroke-width="0.6" />
              <text data-sun-marker-label x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="600" fill="rgba(255,255,255,0.9)">${escapeHtml(t(lang, bn, en))}</text>
            </g>`;
  }).join('');
}

function cityOf(): (typeof BANGLADESH_CITIES)[number] {
  const prefs = getState().prefs;
  return BANGLADESH_CITIES.find((c) => c.id === prefs.cityId) ?? BANGLADESH_CITIES[0];
}

function scheduleFor(now: Date, lang: Language): PrayerSchedule {
  const prefs = getState().prefs;
  const city = cityOf();
  return calculatePrayerTimes(
    cityNow(now, city.timezoneOffsetHours),
    prefs.customLat ?? city.lat,
    prefs.customLng ?? city.lng,
    city.timezoneOffsetHours,
    prefs.calcMethod,
    prefs.asrMethod,
    lang,
    prefs.prayerOffsets
  );
}

/** Bengali genitive for prayer names: ফজর → ফজরের. */
function genitive(nameBn: string): string {
  const map: Record<string, string> = {
    ফজর: 'ফজরের',
    যোহর: 'যোহরের',
    আসর: 'আসরের',
    মাগরিব: 'মাগরিবের',
    এশা: 'এশার',
  };
  return map[nameBn] ?? `${nameBn}র`;
}

function currentAndNext(schedule: PrayerSchedule, nowMins: number) {
  const order = PRAYER_ROWS.filter((r) => r.id !== 'sunrise').map((row) => ({
    id: row.id,
    nameBn: row.bn,
    nameEn: row.en,
    mins: schedule[`${row.id}Minutes` as keyof PrayerSchedule] as number,
    label: schedule[row.id] as string,
  }));
  let active = order[order.length - 1];
  let next = order[0];
  for (let i = 0; i < order.length; i += 1) {
    if (nowMins >= order[i].mins) {
      active = order[i];
      next = order[(i + 1) % order.length];
    }
  }
  return { active, next };
}

export function renderHomeDashboard(lang: Language): string {
  const now = new Date();
  const schedule = scheduleFor(now, lang);
  const { next } = currentAndNext(schedule, minutesNow(now));
  const city = BANGLADESH_CITIES.find((c) => c.id === getState().prefs.cityId) ?? BANGLADESH_CITIES[0];
  const cityName = lang === 'bn' ? city.nameBn : city.nameEn;

  return `
    <section id="np-home-dashboard" aria-label="${t(lang, 'আজকের ড্যাশবোর্ড', 'Today dashboard')}" class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
      <!-- 1. Clock, weather, next prayer and the sun arc -->
      <article id="np-sky-card" data-sky="day" class="np-sky-card relative overflow-hidden rounded-2xl border border-[var(--np-border)] p-5 sm:p-6 text-white shadow-sm">
        <div class="relative z-10 space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">${t(lang, 'এখন সময়', 'Current time')}</p>
              <p id="np-clock" class="mt-1 font-extrabold tabular-nums leading-none text-[clamp(1.9rem,6vw,2.6rem)]">--:--:--</p>
              <p class="mt-1.5 text-xs font-medium text-white/80"><span id="np-city-name">${escapeHtml(cityName)}</span> · <span id="np-weather-temp">--°</span> · <span id="np-weather-desc">${t(lang, 'আবহাওয়া লোড হচ্ছে…', 'Loading weather…')}</span></p>
            </div>
            <div class="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
              <p class="text-[10px] font-semibold uppercase tracking-wide text-white/70">${t(lang, 'পরবর্তী', 'Next')}</p>
              <p id="np-next-prayer" class="text-sm font-bold">${escapeHtml(lang === 'bn' ? next.nameBn : next.nameEn)}</p>
              <p id="np-next-time" class="text-[11px] tabular-nums text-white/85">${escapeHtml(next.label)}</p>
            </div>
          </div>

          <div class="rounded-xl bg-white/12 px-3.5 py-2 text-xs font-semibold backdrop-blur-sm">
            <span id="np-next-line">${escapeHtml(
              lang === 'bn'
                ? `${genitive(next.nameBn)} ওয়াক্ত শুরু: ${next.label}`
                : `${next.nameEn} waqt starts: ${next.label}`
            )}</span>
          </div>

          <svg viewBox="0 0 320 118" class="w-full h-auto" role="img" aria-label="${t(lang, 'সূর্যের গতিপথ', 'Sun path')}">
            <defs>
              <radialGradient id="np-sun-glow-grad">
                <stop offset="0%" stop-color="#FFD666" stop-opacity="0.55" />
                <stop offset="55%" stop-color="#FFC24D" stop-opacity="0.2" />
                <stop offset="100%" stop-color="#FFC24D" stop-opacity="0" />
              </radialGradient>
            </defs>
            <path d="M 30 85 Q 160 -15 290 85" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round" />
            <line x1="12" y1="85" x2="308" y2="85" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" stroke-linecap="round" />
            ${arcMarkers(schedule, lang)}
            <line id="np-sun-drop" x1="30" y1="85" x2="30" y2="85" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="3 3" stroke-linecap="round" />
            <circle id="np-sun-glow" cx="30" cy="85" r="18" fill="url(#np-sun-glow-grad)" />
            <circle id="np-sun-dot" cx="30" cy="85" r="7.5" fill="#FFD666" stroke="#FFF4D1" stroke-width="1.5" />
            <text x="30" y="108" text-anchor="middle" class="np-sun-label" fill="rgba(255,255,255,0.85)" font-size="10">${t(lang, 'সূর্যোদয়', 'Sunrise')}</text>
            <text x="290" y="108" text-anchor="middle" class="np-sun-label" fill="rgba(255,255,255,0.85)" font-size="10">${t(lang, 'সূর্যাস্ত', 'Sunset')}</text>
            <text x="30" y="99" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="8.5" id="np-sunrise-time">${escapeHtml(schedule.sunrise)}</text>
            <text x="290" y="99" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="8.5" id="np-sunset-time">${escapeHtml(schedule.maghrib)}</text>
          </svg>
        </div>
      </article>

      <!-- 2. Today's prayer times -->
      <article class="np-surface rounded-2xl p-5 sm:p-6 flex flex-col">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'আজকের নামাজের সময়সূচি', "Today's prayer times")}</h2>
          <a href="/prayer-times" class="text-[11px] font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'বিস্তারিত', 'Details')}</a>
        </div>
        <div class="mt-2.5 flex items-center gap-2">
          <label for="np-city-select" class="text-[11px] font-medium text-[var(--np-text-muted)] whitespace-nowrap">${t(lang, 'জেলা / শহর:', 'District / City:')}</label>
          <select id="np-city-select" aria-label="${t(lang, 'জেলা বা শহর নির্বাচন করুন', 'Choose district or city')}" class="min-h-[34px] flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border-strong)] text-xs font-semibold text-[var(--np-text)] focus:border-[var(--np-primary)] transition-colors">
            ${BANGLADESH_CITIES.map(
              (c) => `<option value="${c.id}" ${c.id === city.id ? 'selected' : ''}>${lang === 'bn' ? c.nameBn : c.nameEn}</option>`
            ).join('')}
          </select>
        </div>
        <ul id="np-prayer-list" class="mt-3 divide-y divide-[var(--np-border)] text-sm">
          ${PRAYER_ROWS.map((row) => {
            const mins = schedule[`${row.id}Minutes` as keyof PrayerSchedule] as number;
            return `<li data-prayer-row="${row.id}" data-mins="${mins}" class="flex items-center justify-between gap-2 py-2 rounded-lg px-2 -mx-2">
              <span class="font-medium text-[var(--np-text)]">${t(lang, row.bn, row.en)}</span>
              <span class="flex items-center gap-2">
                <span data-prayer-badge class="hidden text-[10px] font-bold px-2 py-0.5 rounded-full"></span>
                <span class="tabular-nums font-semibold text-[var(--np-text-secondary)]" data-prayer-time>${escapeHtml(schedule[row.id])}</span>
              </span>
            </li>`;
          }).join('')}
        </ul>
        <p class="mt-auto pt-3 text-[11px] text-[var(--np-text-muted)]">${t(lang, 'স্থানীয় মসজিদের সময়সূচির সাথে মিলিয়ে নিন', 'Verify with your local mosque timetable')}</p>
      </article>

      <!-- 3. Ayah of the day -->
      <article class="np-surface rounded-2xl p-5 sm:p-6 flex flex-col">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'আজকের আয়াত', 'Ayah of the day')}</h2>
          <span id="np-ayah-ref" class="text-[11px] font-semibold text-[var(--np-primary)]"></span>
        </div>
        <div class="mt-3 flex-1 space-y-3">
          <p id="np-ayah-arabic" dir="rtl" lang="ar" class="np-ayah-arabic text-right text-[1.35rem] leading-[2.1] font-arabic text-[var(--np-text)]"></p>
          <p id="np-ayah-bn" class="text-sm leading-relaxed text-[var(--np-text-secondary)]"></p>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" id="np-ayah-copy" class="np-btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
            ${icons.copy} <span>${t(lang, 'কপি করুন', 'Copy')}</span>
          </button>
          <button type="button" id="np-ayah-card" class="np-btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
            ${icons.imageCard} <span>${t(lang, 'কার্ড তৈরি করুন', 'Create card')}</span>
          </button>
          <a id="np-ayah-link" href="/quran" class="np-btn-primary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
            ${icons.book} <span>${t(lang, 'সুরাটি পড়ুন', 'Read in context')}</span>
          </a>
        </div>
      </article>

      <!-- 4. Weekly salah tracker -->
      <article class="np-surface rounded-2xl p-5 sm:p-6 flex flex-col">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-sm font-bold text-[var(--np-text)]">${t(lang, 'সাপ্তাহিক নামাজ ট্র্যাকার', 'Weekly salah tracker')}</h2>
          <button type="button" id="np-tracker-reset" class="text-[11px] font-semibold text-[var(--np-text-muted)] hover:text-[var(--np-primary)] transition-colors">
            ${t(lang, 'রিসেট', 'Reset')}
          </button>
        </div>
        <div class="mt-3 overflow-x-auto">
          <table class="w-full text-[11px] border-separate border-spacing-y-1" aria-label="${t(lang, 'সাপ্তাহিক নামাজ ট্র্যাকার', 'Weekly salah tracker')}">
            <thead>
              <tr>
                <th class="w-14"></th>
                ${weekDates(now)
                  .map(
                    (d) =>
                      `<th class="font-semibold text-[var(--np-text-muted)] pb-1">${t(lang, ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র'][(d.getDay() + 1) % 7], ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'][(d.getDay() + 1) % 7])}</th>`
                  )
                  .join('')}
              </tr>
            </thead>
            <tbody>
              ${['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']
                .map((prayer) => {
                  const labels: Record<string, { bn: string; en: string }> = {
                    fajr: { bn: 'ফজর', en: 'Fajr' },
                    dhuhr: { bn: 'যোহর', en: 'Dhuhr' },
                    asr: { bn: 'আসর', en: 'Asr' },
                    maghrib: { bn: 'মাগরিব', en: 'Maghrib' },
                    isha: { bn: 'এশা', en: 'Isha' },
                  };
                  return `<tr>
                    <th scope="row" class="text-left font-medium text-[var(--np-text-secondary)] whitespace-nowrap pr-2">${t(lang, labels[prayer].bn, labels[prayer].en)}</th>
                    ${weekDates(now)
                      .map(
                        (d) =>
                          `<td class="text-center"><button type="button" data-tracker-cell="${isoDate(d)}|${prayer}" aria-pressed="false" aria-label="${t(lang, labels[prayer].bn, labels[prayer].en)} ${isoDate(d)}" class="np-tracker-dot mx-auto h-6 w-6 rounded-full border border-[var(--np-border-strong)] inline-flex items-center justify-center text-[var(--np-primary-text)] transition-colors">${icons.check}</button></td>`
                      )
                      .join('')}
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
        <p id="np-tracker-count" class="mt-3 text-xs font-semibold text-[var(--np-text-secondary)]"></p>
      </article>
    </section>
  `;
}

export function mountHomeDashboard(root: HTMLElement, lang: Language): () => void {
  let disposed = false;
  const timers: number[] = [];
  const cleanups: Array<() => void> = [];

  const clockEl = root.querySelector('#np-clock') as HTMLElement | null;
  const skyCard = root.querySelector('#np-sky-card') as HTMLElement | null;
  const sunDot = root.querySelector('#np-sun-dot') as SVGCircleElement | null;
  const sunGlow = root.querySelector('#np-sun-glow') as SVGCircleElement | null;
  const sunDrop = root.querySelector('#np-sun-drop') as SVGLineElement | null;
  const markerGroups = Array.from(root.querySelectorAll<SVGGElement>('[data-sun-marker]'));
  const nextNameEl = root.querySelector('#np-next-prayer') as HTMLElement | null;
  const nextTimeEl = root.querySelector('#np-next-time') as HTMLElement | null;
  const nextLineEl = root.querySelector('#np-next-line') as HTMLElement | null;
  const weatherTempEl = root.querySelector('#np-weather-temp') as HTMLElement | null;
  const weatherDescEl = root.querySelector('#np-weather-desc') as HTMLElement | null;
  const citySelect = root.querySelector('#np-city-select') as HTMLSelectElement | null;

  const paintClockAndSun = () => {
    if (disposed) return;
    const now = new Date();
    const schedule = scheduleFor(now, lang);
    const mins = minutesNow(now);

    if (clockEl) {
      const cityClock = cityNow(now, cityOf().timezoneOffsetHours);
      const hours24 = cityClock.getHours();
      const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
      const suffix = hours24 < 12 ? 'AM' : 'PM';
      const time = `${pad2(hours12)}:${pad2(cityClock.getMinutes())}:${pad2(cityClock.getSeconds())} ${suffix}`;
      clockEl.textContent = localizeNumber(time, lang);
    }

    const sunriseH = schedule.sunriseMinutes / 60;
    const sunsetH = schedule.maghribMinutes / 60;
    const t01 = arcProgress(mins, schedule.sunriseMinutes, schedule.maghribMinutes);
    const { x, y } = arcPoint(t01);
    const visible = mins >= schedule.sunriseMinutes && mins <= schedule.maghribMinutes;
    if (sunDot) {
      sunDot.setAttribute('cx', x.toFixed(1));
      sunDot.setAttribute('cy', y.toFixed(1));
      sunDot.style.opacity = visible ? '1' : '0.35';
    }
    if (sunGlow) {
      sunGlow.setAttribute('cx', x.toFixed(1));
      sunGlow.setAttribute('cy', y.toFixed(1));
      sunGlow.style.opacity = visible ? '1' : '0.25';
    }
    if (sunDrop) {
      sunDrop.setAttribute('x1', x.toFixed(1));
      sunDrop.setAttribute('x2', x.toFixed(1));
      sunDrop.setAttribute('y1', y.toFixed(1));
      sunDrop.style.opacity = visible ? '1' : '0';
    }
    markerGroups.forEach((group) => {
      const id = group.dataset.sunMarker as 'dhuhr' | 'asr';
      const markerT = arcProgress(schedule[`${id}Minutes` as keyof PrayerSchedule] as number, schedule.sunriseMinutes, schedule.maghribMinutes);
      const point = arcPoint(markerT);
      group.querySelector('circle')?.setAttribute('cx', point.x.toFixed(1));
      group.querySelector('circle')?.setAttribute('cy', point.y.toFixed(1));
      const label = group.querySelector('[data-sun-marker-label]');
      label?.setAttribute('x', point.x.toFixed(1));
      label?.setAttribute('y', (point.y + 12).toFixed(1));
    });

    const hour = mins / 60;
    const phase = skyPhase(hour, sunriseH, sunsetH);
    if (skyCard && skyCard.dataset.sky !== phase) skyCard.dataset.sky = phase;

    const { active, next } = currentAndNext(schedule, mins);
    if (nextNameEl) nextNameEl.textContent = lang === 'bn' ? next.nameBn : next.nameEn;
    if (nextTimeEl) nextTimeEl.textContent = next.label;
    if (nextLineEl) {
      nextLineEl.textContent =
        lang === 'bn'
          ? `${genitive(next.nameBn)} ওয়াক্ত শুরু: ${next.label}`
          : `${next.nameEn} waqt starts: ${next.label}`;
    }

    root.querySelectorAll<HTMLElement>('[data-prayer-row]').forEach((row) => {
      const id = row.dataset.prayerRow ?? '';
      const badge = row.querySelector('[data-prayer-badge]') as HTMLElement | null;
      const isActive = id === active.id;
      const isNext = id === next.id;
      row.classList.toggle('bg-[var(--np-primary-soft)]', isActive || isNext);
      if (badge) {
        if (isActive) {
          badge.textContent = t(lang, 'চলমান', 'Now');
          badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--np-primary)] text-[var(--np-primary-text)]';
        } else if (isNext) {
          badge.textContent = t(lang, 'পরবর্তী', 'Next');
          badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--np-primary-soft)] text-[var(--np-primary)]';
        } else {
          badge.textContent = '';
          badge.className = 'hidden text-[10px] font-bold px-2 py-0.5 rounded-full';
        }
      }
    });
  };

  paintClockAndSun();
  timers.push(window.setInterval(paintClockAndSun, 1000));

  // ---- Weather (Open-Meteo, no API key) ----
  const activeCity = () => {
    const prefs = getState().prefs;
    const city = BANGLADESH_CITIES.find((c) => c.id === prefs.cityId) ?? BANGLADESH_CITIES[0];
    return { city, lat: prefs.customLat ?? city.lat, lng: prefs.customLng ?? city.lng };
  };
  const weatherCodes: Record<number, { bn: string; en: string }> = {
    0: { bn: 'পরিষ্কার আকাশ', en: 'Clear sky' },
    1: { bn: 'প্রায় পরিষ্কার', en: 'Mostly clear' },
    2: { bn: 'আংশিক মেঘলা', en: 'Partly cloudy' },
    3: { bn: 'মেঘলা', en: 'Overcast' },
    45: { bn: 'কুয়াশা', en: 'Fog' },
    48: { bn: 'কুয়াশা', en: 'Fog' },
    51: { bn: 'হালকা গুঁড়ি', en: 'Light drizzle' },
    53: { bn: 'গুঁড়ি বৃষ্টি', en: 'Drizzle' },
    55: { bn: 'ভারী গুঁড়ি', en: 'Dense drizzle' },
    61: { bn: 'হালকা বৃষ্টি', en: 'Light rain' },
    63: { bn: 'বৃষ্টি', en: 'Rain' },
    65: { bn: 'ভারী বৃষ্টি', en: 'Heavy rain' },
    80: { bn: 'বৃষ্টির ঝাপটা', en: 'Rain showers' },
    81: { bn: 'বৃষ্টির ঝাপটা', en: 'Rain showers' },
    82: { bn: 'প্রচণ্ড বৃষ্টি', en: 'Violent showers' },
    95: { bn: 'বজ্রসহ বৃষ্টি', en: 'Thunderstorm' },
    96: { bn: 'বজ্রসহ বৃষ্টি', en: 'Thunderstorm' },
    99: { bn: 'বজ্রসহ বৃষ্টি', en: 'Thunderstorm' },
  };

  const loadWeather = async () => {
    const { lat, lng } = activeCity();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code&timezone=auto`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`weather ${res.status}`);
      const data = (await res.json()) as { current?: { temperature_2m?: number; weather_code?: number } };
      if (disposed) return;
      const temp = data.current?.temperature_2m;
      const code = data.current?.weather_code;
      if (weatherTempEl) weatherTempEl.textContent = Number.isFinite(temp) ? `${localizeNumber(Math.round(temp as number), lang)}°C` : '--°';
      if (weatherDescEl) {
        const label = code != null ? weatherCodes[code] : undefined;
        weatherDescEl.textContent = label ? t(lang, label.bn, label.en) : t(lang, 'আবহাওয়া', 'Weather');
      }
    } catch {
      if (disposed) return;
      if (weatherTempEl) weatherTempEl.textContent = '--°';
      if (weatherDescEl) weatherDescEl.textContent = t(lang, 'আবহাওয়া পাওয়া যায়নি', 'Weather unavailable');
    } finally {
      window.clearTimeout(timeout);
    }
  };
  void loadWeather();
  timers.push(window.setInterval(() => void loadWeather(), 15 * 60 * 1000));

  // ---- Ayah of the day ----
  const verses = resolveDailyVerses();
  const arabicEl = root.querySelector('#np-ayah-arabic') as HTMLElement | null;
  const bnEl = root.querySelector('#np-ayah-bn') as HTMLElement | null;
  const refEl = root.querySelector('#np-ayah-ref') as HTMLElement | null;
  const linkEl = root.querySelector('#np-ayah-link') as HTMLAnchorElement | null;
  let currentVerse: DailyAyah | null = null;

  if (verses.length > 0) {
    const today = isoDate(new Date());
    const stored = readJson<{ date?: string; index?: number }>(AYAH_INDEX_KEY, {});
    let index = stored.date === today && Number.isInteger(stored.index) ? (stored.index as number) : -1;
    if (index < 0 || index >= verses.length) {
      index = Math.floor(Math.random() * verses.length);
      if (verses.length > 1 && index === stored.index) index = (index + 1) % verses.length;
      writeJson(AYAH_INDEX_KEY, { date: today, index });
    }
    currentVerse = verses[index];
    if (arabicEl) arabicEl.textContent = currentVerse.arabic;
    if (bnEl) bnEl.textContent = lang === 'bn' ? currentVerse.bn : currentVerse.en;
    if (refEl) {
      const surahName = lang === 'bn' ? currentVerse.surahNameBn : currentVerse.surahNameEn;
      refEl.textContent = `${surahName} · ${localizeNumber(currentVerse.ayah, lang)}`;
    }
    if (linkEl) linkEl.setAttribute('href', `/quran/${currentVerse.surah}#ayah-${currentVerse.ayah}`);
  }

  const copyBtn = root.querySelector('#np-ayah-copy') as HTMLButtonElement | null;
  if (copyBtn) {
    const onClick = async () => {
      if (!currentVerse) return;
      const payload = `${currentVerse.arabic}\n\n${lang === 'bn' ? currentVerse.bn : currentVerse.en}\n— ${currentVerse.surahNameBn} ${localizeNumber(currentVerse.surah, lang)}:${localizeNumber(currentVerse.ayah, lang)}`;
      await copyToClipboard(
        payload,
        t(lang, 'কপি হয়েছে!', 'Copied!'),
        t(lang, 'কপি করা যায়নি', 'Copy failed')
      );
    };
    copyBtn.addEventListener('click', onClick);
    cleanups.push(() => copyBtn.removeEventListener('click', onClick));
  }

  const cardBtn = root.querySelector('#np-ayah-card') as HTMLButtonElement | null;
  if (cardBtn) {
    const onCardClick = () => {
      if (!currentVerse) return;
      const bundled = getBundledSurah(currentVerse.surah);
      const ayah = bundled?.ayahs.find((a) => a.numberInSurah === currentVerse.ayah);
      if (!bundled || !ayah) {
        showToast(t(lang, 'কার্ড তৈরি করা যায়নি', 'Could not open the card designer'));
        return;
      }
      openContentCardModal({
        type: 'ayah',
        arabic: ayah.arabic,
        bangla: ayah.translationBn || ayah.translationEn,
        english: ayah.translationEn,
        reference: `${currentVerse.surahNameBn} · ${localizeNumber(currentVerse.ayah, lang)}`,
        surah: bundled.meta,
        ayah,
      });
    };
    cardBtn.addEventListener('click', onCardClick);
    cleanups.push(() => cardBtn.removeEventListener('click', onCardClick));
  }

  // ---- Weekly salah tracker ----
  const week = weekDates(new Date());
  const weekKeys = week.map(isoDate);
  const trackerState = readJson<Record<string, boolean>>(TRACKER_KEY, {});
  const cells = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-tracker-cell]'));
  const countEl = root.querySelector('#np-tracker-count') as HTMLElement | null;

  const paintCount = () => {
    const done = cells.filter((c) => c.getAttribute('aria-pressed') === 'true').length;
    if (countEl) {
      countEl.textContent = t(
        lang,
        `এই সপ্তাহে ${localizeNumber(done, lang)}/${localizeNumber(35, lang)} ওয়াক্ত নামাজ পড়া হয়েছে`,
        `${done}/35 waqt completed this week`
      );
    }
  };

  const paintCell = (cell: HTMLButtonElement) => {
    const key = cell.dataset.trackerCell ?? '';
    const on = trackerState[key] === true;
    cell.setAttribute('aria-pressed', on ? 'true' : 'false');
    cell.classList.toggle('np-tracker-dot--on', on);
    const svg = cell.querySelector('svg');
    if (svg) svg.style.opacity = on ? '1' : '0';
  };

  cells.forEach((cell) => paintCell(cell));
  paintCount();

  const onCellClick = (event: Event) => {
    const cell = (event.target as HTMLElement | null)?.closest('[data-tracker-cell]') as HTMLButtonElement | null;
    if (!cell) return;
    const key = cell.dataset.trackerCell ?? '';
    if (trackerState[key]) delete trackerState[key];
    else trackerState[key] = true;
    writeJson(TRACKER_KEY, trackerState);
    paintCell(cell);
    paintCount();
  };
  const trackerRoot = root.querySelector('#np-home-dashboard');
  trackerRoot?.addEventListener('click', onCellClick);
  if (trackerRoot) cleanups.push(() => trackerRoot.removeEventListener('click', onCellClick));

  const resetBtn = root.querySelector('#np-tracker-reset') as HTMLButtonElement | null;
  if (resetBtn) {
    const onReset = () => {
      weekKeys.forEach((date) => {
        Object.keys(trackerState).forEach((key) => {
          if (key.startsWith(`${date}|`)) delete trackerState[key];
        });
      });
      writeJson(TRACKER_KEY, trackerState);
      cells.forEach((cell) => paintCell(cell));
      paintCount();
      showToast(t(lang, 'নতুন সপ্তাহের জন্য রিসেট হয়েছে', 'Reset for a new week'));
    };
    resetBtn.addEventListener('click', onReset);
    cleanups.push(() => resetBtn.removeEventListener('click', onReset));
  }

  // ---- District / city selector ----
  // updatePrefs() re-renders the app, so prayer times, weather and the hero panel all
  // pick up the new city in one pass instead of being patched in place.
  if (citySelect) {
    const onCityChange = () => {
      const picked = BANGLADESH_CITIES.find((c) => c.id === citySelect.value);
      updatePrefs({ cityId: citySelect.value, customLat: undefined, customLng: undefined });
      showToast(
        lang === 'bn'
          ? `নামাজের সময়সূচি ও আবহাওয়া ${picked?.nameBn ?? ''}-এর জন্য হালনাগাদ হয়েছে`
          : `Prayer times and weather updated for ${picked?.nameEn ?? 'the selected city'}`
      );
    };
    citySelect.addEventListener('change', onCityChange);
    cleanups.push(() => citySelect.removeEventListener('change', onCityChange));
  }

  return () => {
    disposed = true;
    timers.forEach((id) => window.clearInterval(id));
    cleanups.forEach((fn) => fn());
  };
}
