import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDistanceToKaabaKm,
  cityNow,
  minutesOfDayInZone,
  calculatePrayerTimes,
  calculateQiblaBearing,
  calculateZakat,
  generateRamadanTimetable,
  getCompassCardinal,
  getNextPrayer,
  gregorianToHijri,
  localizeNumber,
} from './calculations';
import { ALL_114_SURAHS, JUZ_INDEX } from '../data/surahIndex';

test('Qibla bearing from Dhaka points roughly west-northwest (~277 deg)', () => {
  const bearing = calculateQiblaBearing(23.8103, 90.4125);
  assert.ok(bearing > 274 && bearing < 280, `Expected ~277.6°, got ${bearing}`);
  assert.equal(getCompassCardinal(bearing, 'en'), 'W');
});

test('Distance from Dhaka to Kaaba is approximately 5,180 km', () => {
  const km = calculateDistanceToKaabaKm(23.8103, 90.4125);
  assert.ok(km > 5100 && km < 5250, `Expected ~5180 km, got ${km}`);
});

test('Dhaka prayer times maintain strict chronological order and Hanafi Asr is later than Standard', () => {
  const sampleDate = new Date(2026, 11, 27); // Dec 27, 2026
  const hanafi = calculatePrayerTimes(sampleDate, 23.8103, 90.4125, 6, 'karachi', 'hanafi', 'en');
  const standard = calculatePrayerTimes(sampleDate, 23.8103, 90.4125, 6, 'karachi', 'standard', 'en');

  assert.ok(hanafi.fajrMinutes < hanafi.sunriseMinutes, 'Fajr before Sunrise');
  assert.ok(hanafi.sunriseMinutes < hanafi.dhuhrMinutes, 'Sunrise before Dhuhr');
  assert.ok(hanafi.dhuhrMinutes < hanafi.asrMinutes, 'Dhuhr before Asr');
  assert.ok(hanafi.asrMinutes < hanafi.maghribMinutes, 'Asr before Maghrib');
  assert.ok(hanafi.maghribMinutes < hanafi.ishaMinutes, 'Maghrib before Isha');
  assert.ok(hanafi.asrMinutes > standard.asrMinutes, 'Hanafi Asr must be later than Standard Asr');
});

test('getNextPrayer handles mid-day and post-Isha rollover correctly', () => {
  const sampleDate = new Date(2026, 11, 27);
  const schedule = calculatePrayerTimes(sampleDate, 23.8103, 90.4125, 6, 'karachi', 'hanafi', 'en');

  const beforeAsr = getNextPrayer(schedule, schedule.dhuhrMinutes + 10);
  assert.equal(beforeAsr.id, 'asr');
  assert.equal(beforeAsr.isTomorrow, false);

  const afterIsha = getNextPrayer(schedule, schedule.ishaMinutes + 30);
  assert.equal(afterIsha.id, 'fajr');
  assert.equal(afterIsha.isTomorrow, true);
  assert.ok(afterIsha.remainingSeconds > 0);
});

test('Hijri conversion returns valid day/month/year with isCalculated flag', () => {
  const h = gregorianToHijri(new Date(2026, 11, 27));
  assert.ok(h.day >= 1 && h.day <= 30);
  assert.ok(h.month >= 1 && h.month <= 12);
  assert.ok(h.year >= 1447 && h.year <= 1449);
  assert.equal(h.isCalculated, true);
});

test('Zakat calculation enforces Nisab threshold and deducts liabilities', () => {
  const eligible = calculateZakat({
    cash: 200000,
    bankBalance: 300000,
    goldGrams: 0,
    goldPricePerGram: 12000,
    silverGrams: 0,
    silverPricePerGram: 180,
    businessAssets: 100000,
    investments: 0,
    otherReceivables: 0,
    liabilities: 50000,
    nisabStandard: 'silver', // 612.36 * 180 = 110,224.8
  });
  assert.equal(eligible.netZakatableWealth, 550000);
  assert.equal(eligible.isEligible, true);
  assert.equal(eligible.zakatDue, 13750);

  const belowNisab = calculateZakat({
    cash: 50000,
    bankBalance: 0,
    goldGrams: 0,
    goldPricePerGram: 12000,
    silverGrams: 0,
    silverPricePerGram: 180,
    businessAssets: 0,
    investments: 0,
    otherReceivables: 0,
    liabilities: 10000,
    nisabStandard: 'silver',
  });
  assert.equal(belowNisab.isEligible, false);
  assert.equal(belowNisab.zakatDue, 0);
});

test('localizeNumber converts digits cleanly to Bengali numerals', () => {
  assert.equal(localizeNumber('05:18 AM', 'bn'), '০৫:১৮ AM');
  assert.equal(localizeNumber(1448, 'bn'), '১৪৪৮');
  assert.equal(localizeNumber(1448, 'en'), '1448');
});

test('custom prayer offsets adjust times cleanly and clamp within [-30, +30]', () => {
  const sampleDate = new Date(2026, 11, 27);
  const base = calculatePrayerTimes(sampleDate, 23.8103, 90.4125, 6, 'karachi', 'hanafi', 'en');
  const adjusted = calculatePrayerTimes(sampleDate, 23.8103, 90.4125, 6, 'karachi', 'hanafi', 'en', {
    fajr: -2,
    maghrib: 3,
    isha: 99, // clamped to +30
  });
  assert.equal(adjusted.fajrMinutes - base.fajrMinutes, -2);
  assert.equal(adjusted.maghribMinutes - base.maghribMinutes, 3);
  assert.equal(adjusted.ishaMinutes - base.ishaMinutes, 30);
});

test('generateRamadanTimetable returns 30 ordered days with Sehri safety margin applied', () => {
  const rows = generateRamadanTimetable('2027-02-08', 23.8103, 90.4125, 6, 'karachi', 'hanafi', { fajr: 0 }, 3, 'en');
  assert.equal(rows.length, 30);
  assert.equal(rows[0].ramadanDay, 1);
  assert.equal(rows[0].dateISO, '2027-02-08');
  assert.equal(rows[29].ramadanDay, 30);
  assert.notEqual(rows[0].sehriEnd, rows[0].fajr, 'Sehri end should differ from Fajr by 3-min margin');
});

test('ALL_114_SURAHS contains all 114 Surahs totaling exactly 6,236 Ayahs and 30 Juz', () => {
  assert.equal(ALL_114_SURAHS.length, 114);
  assert.equal(ALL_114_SURAHS[0].number, 1);
  assert.equal(ALL_114_SURAHS[113].number, 114);
  const totalAyahs = ALL_114_SURAHS.reduce((sum, s) => sum + s.ayahCount, 0);
  assert.equal(totalAyahs, 6236, `Expected 6,236 total Quran Ayahs, got ${totalAyahs}`);
  assert.equal(JUZ_INDEX.length, 30);
  assert.equal(JUZ_INDEX[0].number, 1);
  assert.equal(JUZ_INDEX[29].number, 30);
});

test('minutesOfDayInZone reads the city wall clock, not the browser timezone', () => {
  // 2026-01-01T18:30:00Z == 00:30 on 2026-01-02 in Dhaka (UTC+6)
  const instant = new Date(Date.UTC(2026, 0, 1, 18, 30, 0));
  assert.equal(Math.round(minutesOfDayInZone(instant, 6)), 30);
  assert.equal(cityNow(instant, 6).getDate(), 2, 'city date rolls over before the browser does');
  // Makkah (UTC+3)
  assert.equal(Math.round(minutesOfDayInZone(instant, 3)), 21 * 60 + 30);
  // London in winter (UTC+0)
  assert.equal(Math.round(minutesOfDayInZone(instant, 0)), 18 * 60 + 30);
});

test('city timezone keeps the next-prayer countdown consistent across browser zones', () => {
  const instant = new Date(Date.UTC(2026, 0, 1, 18, 30, 0)); // 00:30 Dhaka, next day
  const schedule = calculatePrayerTimes(cityNow(instant, 6), 23.8103, 90.4125, 6, 'karachi', 'hanafi', 'bn');
  const next = getNextPrayer(schedule, minutesOfDayInZone(instant, 6));
  assert.equal(next.id, 'fajr', 'just past midnight the next waqt must be Fajr');
  assert.equal(next.isTomorrow, false);
});
