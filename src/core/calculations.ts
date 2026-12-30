import {
  CALC_METHODS,
  DEFAULT_NISAB_GOLD_GRAMS,
  DEFAULT_NISAB_SILVER_GRAMS,
  HIJRI_MONTHS,
  KAABA_COORDS,
} from '../constants';
import type {
  AsrMethod,
  CalcMethodId,
  HijriDate,
  Language,
  NextPrayerInfo,
  PrayerOffsets,
  PrayerSchedule,
  ZakatInput,
  ZakatResult,
} from '../types';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function dsin(d: number): number {
  return Math.sin(d * DEG2RAD);
}
function dcos(d: number): number {
  return Math.cos(d * DEG2RAD);
}
function dtan(d: number): number {
  return Math.tan(d * DEG2RAD);
}
function darccos(x: number): number {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darccot(x: number): number {
  return Math.atan(1 / x) * RAD2DEG;
}
function fixAngle(a: number): number {
  return a - 360 * Math.floor(a / 360);
}
function fixHour(h: number): number {
  return h - 24 * Math.floor(h / 24);
}

/** Converts Western digits 0-9 into Bengali digits ০-৯ when lang is 'bn'. */
export function localizeNumber(value: number | string, lang: Language): string {
  const s = String(value);
  if (lang !== 'bn') return s;
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return s.replace(/\d/g, (d) => map[Number(d)]);
}

let preferHour12 = true;

/** Global 12/24-hour preference, applied to every formatted time in the app. */
export function setHour12Format(value: boolean) {
  preferHour12 = value;
}

export function getHour12Format(): boolean {
  return preferHour12;
}

export function formatTimeFromMinutes(totalMinutes: number, lang: Language, hour12?: boolean): string {
  const use12 = hour12 ?? preferHour12;
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  let h = Math.floor(normalized / 60);
  const m = normalized % 60;
  const mm = String(m).padStart(2, '0');
  if (!use12) {
    return localizeNumber(`${String(h).padStart(2, '0')}:${mm}`, lang);
  }
  const suffix = h >= 12 ? (lang === 'bn' ? 'PM' : 'PM') : (lang === 'bn' ? 'AM' : 'AM');
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${localizeNumber(h12, lang)}:${localizeNumber(mm, lang)} ${suffix}`;
}

export function formatDuration(seconds: number, lang: Language): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return localizeNumber(`${hh}:${mm}:${ss}`, lang);
}

/** Computes Julian Date for midnight UTC on a given Gregorian date. */
function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

/**
 * Standard NOAA / PrayTimes astronomical solar position equations.
 * Returns declination (degrees) and equation of time (hours).
 */
function sunPosition(jd: number): { declination: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = Math.atan2(dcos(e) * dsin(L), dcos(L)) * RAD2DEG / 15;
  const RAfixed = fixHour(RA);
  const declination = Math.asin(dsin(e) * dsin(L)) * RAD2DEG;
  const eqt = q / 15 - RAfixed;
  return { declination, eqt };
}

function sunAngleTime(jd: number, lat: number, angle: number, direction: 'ccw' | 'cw'): number {
  const { declination, eqt } = sunPosition(jd);
  const midDay = fixHour(12 - eqt);
  const cosH = (-dsin(angle) - dsin(declination) * dsin(lat)) / (dcos(declination) * dcos(lat));
  if (cosH < -1 || cosH > 1) {
    // High-latitude fallback
    return direction === 'ccw' ? midDay - 6 : midDay + 6;
  }
  const t = darccos(cosH) / 15;
  return midDay + (direction === 'ccw' ? -t : t);
}

function asrTime(jd: number, lat: number, factor: 1 | 2): number {
  const { declination } = sunPosition(jd);
  const angle = -darccot(factor + dtan(Math.abs(lat - declination)));
  return sunAngleTime(jd, lat, angle, 'cw');
}

/**
 * Calculates daily prayer times using astronomical solar equations.
 * Clearly distinguished from official local Islamic Foundation printed timetables.
 */
export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  timezoneOffsetHours: number,
  methodId: CalcMethodId = 'karachi',
  asrMethod: AsrMethod = 'hanafi',
  lang: Language = 'bn',
  offsets?: Partial<PrayerOffsets>
): PrayerSchedule {
  const method = CALC_METHODS[methodId] ?? CALC_METHODS.karachi;
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const jd = julianDate(year, month, day) - lng / (15 * 24);

  const sunriseUtc = sunAngleTime(jd + 6 / 24, lat, 0.833, 'ccw');
  const sunsetUtc = sunAngleTime(jd + 18 / 24, lat, 0.833, 'cw');
  const { eqt } = sunPosition(jd + 12 / 24);
  const midDay = fixHour(12 - eqt);
  const fajrUtc = sunAngleTime(jd + 5 / 24, lat, method.fajrAngle, 'ccw');
  const asrFactor: 1 | 2 = asrMethod === 'hanafi' ? 2 : 1;
  const asrUtc = asrTime(jd + 13 / 24, lat, asrFactor);
  const ishaUtc =
    method.ishaFixedMinutes != null
      ? sunsetUtc + method.ishaFixedMinutes / 60
      : sunAngleTime(jd + 18 / 24, lat, method.ishaAngle, 'cw');

  const tzAdjust = timezoneOffsetHours - lng / 15;
  const toMinutes = (utcHour: number) => Math.round(fixHour(utcHour + tzAdjust) * 60);
  const clampOffset = (v?: number) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.max(-30, Math.min(30, Math.round(n)));
  };

  const fajrMinutes = toMinutes(fajrUtc) + clampOffset(offsets?.fajr);
  const sunriseMinutes = toMinutes(sunriseUtc) + clampOffset(offsets?.sunrise);
  const dhuhrMinutes = toMinutes(midDay + 1 / 60) + clampOffset(offsets?.dhuhr); // 1 min safety past solar zenith
  const asrMinutes = toMinutes(asrUtc) + clampOffset(offsets?.asr);
  const maghribMinutes = toMinutes(sunsetUtc + 1 / 60) + clampOffset(offsets?.maghrib);
  const ishaMinutes = toMinutes(ishaUtc) + clampOffset(offsets?.isha);

  return {
    fajr: formatTimeFromMinutes(fajrMinutes, lang),
    sunrise: formatTimeFromMinutes(sunriseMinutes, lang),
    dhuhr: formatTimeFromMinutes(dhuhrMinutes, lang),
    asr: formatTimeFromMinutes(asrMinutes, lang),
    maghrib: formatTimeFromMinutes(maghribMinutes, lang),
    isha: formatTimeFromMinutes(ishaMinutes, lang),
    fajrMinutes,
    sunriseMinutes,
    dhuhrMinutes,
    asrMinutes,
    maghribMinutes,
    ishaMinutes,
    methodId,
    asrMethod,
    dateISO: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
}

/**
 * Wall-clock time in the selected city, independent of the browser's own timezone.
 * Prayer times are computed for a fixed city offset, so "now" must be read the same way
 * or the next-prayer countdown drifts by the difference between the two zones.
 */
export function cityNow(now: Date, timezoneOffsetHours: number): Date {
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utcMs + timezoneOffsetHours * 3600000);
}

/** Minutes since midnight in the city's timezone (with fractional seconds). */
export function minutesOfDayInZone(now: Date, timezoneOffsetHours: number): number {
  const local = cityNow(now, timezoneOffsetHours);
  return local.getHours() * 60 + local.getMinutes() + local.getSeconds() / 60;
}

export function getNextPrayer(schedule: PrayerSchedule, nowMinutesWithSec: number): NextPrayerInfo {
  const entries: Array<{ id: NextPrayerInfo['id']; nameBn: string; nameEn: string; mins: number; label: string }> = [
    { id: 'fajr', nameBn: 'ফজর', nameEn: 'Fajr', mins: schedule.fajrMinutes, label: schedule.fajr },
    { id: 'dhuhr', nameBn: 'যোহর', nameEn: 'Dhuhr', mins: schedule.dhuhrMinutes, label: schedule.dhuhr },
    { id: 'asr', nameBn: 'আসর', nameEn: 'Asr', mins: schedule.asrMinutes, label: schedule.asr },
    { id: 'maghrib', nameBn: 'মাগরিব', nameEn: 'Maghrib', mins: schedule.maghribMinutes, label: schedule.maghrib },
    { id: 'isha', nameBn: 'এশা', nameEn: 'Isha', mins: schedule.ishaMinutes, label: schedule.isha },
  ];

  for (const item of entries) {
    if (item.mins > nowMinutesWithSec) {
      return {
        id: item.id,
        nameBn: item.nameBn,
        nameEn: item.nameEn,
        time: item.label,
        remainingSeconds: Math.round((item.mins - nowMinutesWithSec) * 60),
        isTomorrow: false,
      };
    }
  }

  return {
    id: 'fajr',
    nameBn: 'ফজর',
    nameEn: 'Fajr',
    time: schedule.fajr,
    remainingSeconds: Math.round((1440 - nowMinutesWithSec + schedule.fajrMinutes) * 60),
    isTomorrow: true,
  };
}

/**
 * Great-circle initial bearing from (lat, lng) to the Kaaba (0..360 deg from True North).
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = lat * DEG2RAD;
  const phi2 = KAABA_COORDS.lat * DEG2RAD;
  const dLambda = (KAABA_COORDS.lng - lng) * DEG2RAD;
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const brng = Math.atan2(y, x) * RAD2DEG;
  return (brng + 360) % 360;
}

/** Haversine distance in kilometers to the Kaaba. */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = (KAABA_COORDS.lat - lat) * DEG2RAD;
  const dLng = (KAABA_COORDS.lng - lng) * DEG2RAD;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat * DEG2RAD) * Math.cos(KAABA_COORDS.lat * DEG2RAD) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Tabular/Kuwaiti astronomical approximation for Gregorian → Hijri date.
 * Always labeled as calculated because actual Islamic dates depend on local moon sighting.
 */
export function gregorianToHijri(date: Date): HijriDate {
  const d = date.getDate();
  const m = date.getMonth() + 1;
  const y = date.getFullYear();

  const jd =
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
    d -
    32075;

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;

  const hMonth = Math.floor((24 * l) / 709);
  const hDay = l - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  const monthIdx = Math.max(0, Math.min(11, hMonth - 1));

  return {
    day: hDay,
    month: monthIdx + 1,
    year: hYear,
    monthNameBn: HIJRI_MONTHS[monthIdx].bn,
    monthNameEn: HIJRI_MONTHS[monthIdx].en,
    monthNameAr: HIJRI_MONTHS[monthIdx].ar,
    isCalculated: true,
  };
}

/** Calculates Zakat due at 2.5% of net zakatable wealth when >= selected Nisab threshold. */
export function calculateZakat(input: ZakatInput): ZakatResult {
  const safe = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
  const goldValue = safe(input.goldGrams) * safe(input.goldPricePerGram);
  const silverValue = safe(input.silverGrams) * safe(input.silverPricePerGram);
  const grossAssets =
    safe(input.cash) +
    safe(input.bankBalance) +
    goldValue +
    silverValue +
    safe(input.businessAssets) +
    safe(input.investments) +
    safe(input.otherReceivables);
  const totalLiabilities = safe(input.liabilities);
  const netZakatableWealth = Math.max(0, grossAssets - totalLiabilities);

  const nisabThreshold =
    input.nisabStandard === 'gold'
      ? DEFAULT_NISAB_GOLD_GRAMS * safe(input.goldPricePerGram)
      : DEFAULT_NISAB_SILVER_GRAMS * safe(input.silverPricePerGram);

  const isEligible = nisabThreshold > 0 && netZakatableWealth >= nisabThreshold;
  const zakatDue = isEligible ? Math.round(netZakatableWealth * 0.025 * 100) / 100 : 0;

  return {
    grossAssets: Math.round(grossAssets * 100) / 100,
    totalLiabilities: Math.round(totalLiabilities * 100) / 100,
    netZakatableWealth: Math.round(netZakatableWealth * 100) / 100,
    nisabThreshold: Math.round(nisabThreshold * 100) / 100,
    isEligible,
    zakatDue,
  };
}

export function getCompassCardinal(deg: number, lang: Language): string {
  const normalized = ((deg % 360) + 360) % 360;
  const labelsBn = ['উত্তর', 'উত্তর-পূর্ব', 'পূর্ব', 'দক্ষিণ-পূর্ব', 'দক্ষিণ', 'দক্ষিণ-পশ্চিম', 'পশ্চিম', 'উত্তর-পশ্চিম'];
  const labelsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(normalized / 45) % 8;
  return lang === 'bn' ? labelsBn[idx] : labelsEn[idx];
}

export interface RamadanDayRow {
  ramadanDay: number;
  dateISO: string;
  dateLabel: string;
  sehriEnd: string;
  fajr: string;
  iftar: string;
  isha: string;
}

/**
 * Generates a 30-day Ramadan Sehri & Iftar timetable starting from `startDateISO`.
 * Applies custom mosque minute offsets and optional Sehri precautionary margin (e.g. 0, 3, or 5 minutes before Fajr).
 */
export function generateRamadanTimetable(
  startDateISO: string,
  lat: number,
  lng: number,
  timezoneOffsetHours: number,
  methodId: CalcMethodId,
  asrMethod: AsrMethod,
  offsets: Partial<PrayerOffsets> | undefined,
  sehriMarginMinutes: number,
  lang: Language
): RamadanDayRow[] {
  const [y, m, d] = startDateISO.split('-').map(Number);
  const base = Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)
    ? new Date(y, m - 1, d)
    : new Date();
  const margin = Math.max(0, Math.min(15, Math.round(Number(sehriMarginMinutes) || 0)));

  return Array.from({ length: 30 }, (_, idx) => {
    const dt = new Date(base);
    dt.setDate(base.getDate() + idx);
    const s = calculatePrayerTimes(dt, lat, lng, timezoneOffsetHours, methodId, asrMethod, lang, offsets);
    return {
      ramadanDay: idx + 1,
      dateISO: s.dateISO,
      dateLabel: dt.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
      sehriEnd: formatTimeFromMinutes(s.fajrMinutes - margin, lang),
      fajr: s.fajr,
      iftar: s.maghrib,
      isha: s.isha,
    };
  });
}

export interface ForbiddenPrayerWindow {
  id: 'sunrise' | 'zawal' | 'sunset';
  titleBn: string;
  titleEn: string;
  start: string;
  end: string;
  noteBn: string;
}

/**
 * Returns the three prohibited / severely discouraged (Makruh Tahrimi) salah windows:
 * 1) Sunrise to ~15 minutes after sunrise
 * 2) Zawal / solar zenith (~6 min before Dhuhr to Dhuhr start)
 * 3) ~15 minutes before sunset until Maghrib
 */
export function calculateForbiddenPrayerTimes(
  schedule: PrayerSchedule,
  lang: Language = 'bn'
): ForbiddenPrayerWindow[] {
  return [
    {
      id: 'sunrise',
      titleBn: 'সূর্যোদয়ের সময়',
      titleEn: 'During Sunrise',
      start: formatTimeFromMinutes(schedule.sunriseMinutes, lang),
      end: formatTimeFromMinutes(schedule.sunriseMinutes + 15, lang),
      noteBn: 'সূর্য সম্পূর্ণ উদিত না হওয়া পর্যন্ত (~১৫ মিনিট) যেকোনো নামাজ নিষিদ্ধ।',
    },
    {
      id: 'zawal',
      titleBn: 'ঠিক দুপুর (জাওয়াল / নিষিদ্ধ দ্বিপ্রহর)',
      titleEn: 'Solar Zenith (Zawal)',
      start: formatTimeFromMinutes(schedule.dhuhrMinutes - 6, lang),
      end: formatTimeFromMinutes(schedule.dhuhrMinutes - 1, lang),
      noteBn: 'সূর্য ঠিক মাথার ওপর থাকা অবস্থায় নামাজ পড়া নিষিদ্ধ।',
    },
    {
      id: 'sunset',
      titleBn: 'সূর্যাস্তের সময়',
      titleEn: 'During Sunset',
      start: formatTimeFromMinutes(schedule.maghribMinutes - 15, lang),
      end: formatTimeFromMinutes(schedule.maghribMinutes - 1, lang),
      noteBn: 'সূর্য অস্ত যাওয়ার আগমুহূর্তে (সেদিনের আসর ব্যতীত) অন্য নামাজ নিষিদ্ধ।',
    },
  ];
}

export function todayISO(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
