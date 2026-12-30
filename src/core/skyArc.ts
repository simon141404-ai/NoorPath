/**
 * Timeline maths for the home hero arc. Day runs sunrise → maghrib; night runs
 * maghrib → next fajr and keeps working after midnight by placing yesterday's
 * maghrib at a negative offset, so the crescent never jumps backwards.
 */
export type SkyMode = 'day' | 'night';
export type ArcMarkerId = 'dhuhr' | 'asr' | 'isha' | 'lastThird';

export interface ArcInput {
  nowMins: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
  fajr: number;
  fajrTomorrow: number;
  maghribYesterday: number;
  ishaYesterday: number;
}

export interface ArcMarker {
  id: ArcMarkerId;
  progress: number;
}

export interface ArcState {
  mode: SkyMode;
  /** Sun or moon position along the arc, 0 = left, 1 = right. */
  progress: number;
  markers: ArcMarker[];
  /** Wall-clock minutes shown at the left and right ends. */
  startMins: number;
  endMins: number;
}

const DAY = 1440;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function position(minutes: number, start: number, end: number): number {
  return clamp01((minutes - start) / Math.max(1, end - start));
}

export function resolveArcState(input: ArcInput): ArcState {
  const { nowMins, sunrise, maghrib, fajr, fajrTomorrow, maghribYesterday, ishaYesterday } = input;

  if (nowMins >= sunrise && nowMins < maghrib) {
    const span = maghrib - sunrise;
    return {
      mode: 'day',
      progress: clamp01((nowMins - sunrise) / Math.max(1, span)),
      markers: [
        { id: 'dhuhr', progress: position(input.dhuhr, sunrise, maghrib) },
        { id: 'asr', progress: position(input.asr, sunrise, maghrib) },
      ],
      startMins: sunrise,
      endMins: maghrib,
    };
  }

  // Night after maghrib: tonight's maghrib until tomorrow's fajr.
  if (nowMins >= maghrib) {
    const start = maghrib;
    const end = fajrTomorrow + DAY;
    return {
      mode: 'night',
      progress: position(nowMins, start, end),
      markers: [
        { id: 'isha', progress: position(input.isha, start, end) },
        { id: 'lastThird', progress: 2 / 3 },
      ],
      startMins: maghrib,
      endMins: fajrTomorrow,
    };
  }

  // After midnight, before fajr: still yesterday's maghrib until today's fajr.
  const start = maghribYesterday - DAY;
  const end = fajr;
  return {
    mode: 'night',
    progress: position(nowMins, start, end),
    markers: [
      { id: 'isha', progress: position(ishaYesterday - DAY, start, end) },
      { id: 'lastThird', progress: 2 / 3 },
    ],
    startMins: maghribYesterday,
    endMins: fajr,
  };
}

/** Start of the last third of the night, measured from maghrib to next fajr. */
export function lastThirdStart(maghrib: number, fajrNext: number): number {
  const span = fajrNext > maghrib ? fajrNext - maghrib : fajrNext + DAY - maghrib;
  return maghrib + (span * 2) / 3;
}

export function formatClock(minutes: number, lang: 'bn' | 'en', use24h: boolean): string {
  const total = ((Math.round(minutes) % DAY) + DAY) % DAY;
  const hour24 = Math.floor(total / 60);
  const minute = total % 60;
  const suffix = use24h ? '' : hour24 < 12 ? ' AM' : ' PM';
  const hour = use24h ? hour24 : hour24 % 12 === 0 ? 12 : hour24 % 12;
  const text = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}${suffix}`;
  if (lang !== 'bn') return text;
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return text.replace(/\d/g, (d) => map[Number(d)]);
}
