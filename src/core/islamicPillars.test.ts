import assert from 'node:assert/strict';
import test from 'node:test';
import { ASMAUL_HUSNA } from '../data/asmaulHusnaData';
import { SIX_KALIMAS } from '../data/basicsData';
import { JANAZAH_SECTIONS } from '../data/janazahData';
import { getBanglaDate, ISLAMIC_MONTHS } from '../data/islamicCalendarData';
import { calculateForbiddenPrayerTimes, calculatePrayerTimes } from './calculations';

test('ASMAUL_HUSNA contains exactly 99 sequentially numbered names', () => {
  assert.equal(ASMAUL_HUSNA.length, 99);
  for (let i = 0; i < 99; i++) {
    assert.equal(ASMAUL_HUSNA[i].number, i + 1);
    assert.ok(ASMAUL_HUSNA[i].arabic.trim().length > 0);
    assert.ok(ASMAUL_HUSNA[i].bn.trim().length > 0);
    assert.ok(ASMAUL_HUSNA[i].meaningBn.trim().length > 0);
  }
});

test('SIX_KALIMAS, JANAZAH_SECTIONS, and ISLAMIC_MONTHS have exact counts', () => {
  assert.equal(SIX_KALIMAS.length, 6);
  assert.equal(JANAZAH_SECTIONS.length, 7);
  assert.equal(ISLAMIC_MONTHS.length, 12);
});

test('getBanglaDate matches Revised Bangladesh Calendar dates', () => {
  const pohela = getBanglaDate(new Date(2026, 3, 14)); // Apr 14, 2026
  assert.equal(pohela.day, 1);
  assert.equal(pohela.monthEn, 'Boishakh');
  assert.equal(pohela.year, 1433);

  const jan1 = getBanglaDate(new Date(2026, 0, 1)); // Jan 1, 2026
  assert.equal(jan1.day, 17);
  assert.equal(jan1.monthEn, 'Poush');
  assert.equal(jan1.year, 1432);

  const feb21 = getBanglaDate(new Date(2026, 1, 21)); // Feb 21, 2026
  assert.equal(feb21.day, 8);
  assert.equal(feb21.monthEn, 'Falgun');
  assert.equal(feb21.year, 1432);

  const mar26 = getBanglaDate(new Date(2026, 2, 26)); // Mar 26, 2026
  assert.equal(mar26.day, 12);
  assert.equal(mar26.monthEn, 'Chaitra');
  assert.equal(mar26.year, 1432);

  // 2024 is a leap year so Falgun has 30 days (Mar 14, 2024 = 30 Falgun 1430)
  const leapFalgun = getBanglaDate(new Date(2024, 2, 14));
  assert.equal(leapFalgun.day, 30);
  assert.equal(leapFalgun.monthEn, 'Falgun');
  assert.equal(leapFalgun.year, 1430);
});

test('calculateForbiddenPrayerTimes produces 3 valid prohibited windows', () => {
  const schedule = calculatePrayerTimes(new Date(2026, 4, 15), 23.8103, 90.4125, 6, 'karachi', 'hanafi', 'en');
  const windows = calculateForbiddenPrayerTimes(schedule, 'en');
  assert.equal(windows.length, 3);
  assert.deepEqual(
    windows.map((w) => w.id),
    ['sunrise', 'zawal', 'sunset']
  );
  windows.forEach((w) => {
    assert.ok(w.start.length > 0 && w.end.length > 0);
  });
});
