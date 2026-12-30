import assert from 'node:assert/strict';
import test from 'node:test';
import { formatClock, lastThirdStart, resolveArcState, type ArcInput } from './skyArc';

const base: ArcInput = {
  nowMins: 720,
  sunrise: 360,
  dhuhr: 735,
  asr: 960,
  maghrib: 1080,
  isha: 1260,
  fajr: 300,
  fajrTomorrow: 300,
  maghribYesterday: 1075,
  ishaYesterday: 1255,
};

test('daytime arc runs sunrise to maghrib with dhuhr and asr markers', () => {
  const state = resolveArcState(base);
  assert.equal(state.mode, 'day');
  assert.equal(state.startMins, 360);
  assert.equal(state.endMins, 1080);
  assert.ok(Math.abs(state.progress - 0.5) < 1e-9);
  assert.deepEqual(state.markers.map((m) => m.id), ['dhuhr', 'asr']);
  assert.ok(state.markers[0].progress > 0 && state.markers[0].progress < state.markers[1].progress);
});

test('after maghrib the arc switches to maghrib until tomorrow fajr', () => {
  const state = resolveArcState({ ...base, nowMins: 1200 });
  assert.equal(state.mode, 'night');
  assert.equal(state.startMins, 1080);
  assert.equal(state.endMins, 300);
  assert.ok(Math.abs(state.progress - 120 / 660) < 1e-9);
  assert.deepEqual(state.markers.map((m) => m.id), ['isha', 'lastThird']);
  assert.equal(state.markers[1].progress, 2 / 3);
});

test('last third sits at two thirds of the night', () => {
  const state = resolveArcState({ ...base, nowMins: 1200 });
  const ishaProgress = (1260 - 1080) / 660;
  assert.ok(Math.abs(state.markers[0].progress - ishaProgress) < 1e-9);
});

test('after midnight the previous night is kept instead of resetting', () => {
  const state = resolveArcState({ ...base, nowMins: 60 });
  assert.equal(state.mode, 'night');
  assert.equal(state.startMins, 1075);
  assert.equal(state.endMins, 300);
  // yesterday 17:55 -> today 05:00 is a 665 minute window, 01:00 is 425 minutes in.
  assert.ok(Math.abs(state.progress - 425 / 665) < 1e-9);
  assert.ok(state.markers[0].progress > 0, 'isha of the previous night still sits inside the arc');
  assert.ok(state.markers[0].progress < 1);
});

test('progress is clamped at both ends', () => {
  const beforeSunrise = resolveArcState({ ...base, nowMins: 250 });
  assert.ok(beforeSunrise.progress >= 0 && beforeSunrise.progress <= 1);
  const lateNight = resolveArcState({ ...base, nowMins: 1439 });
  assert.ok(lateNight.progress <= 1);
});

test('last third start wraps past midnight', () => {
  assert.equal(lastThirdStart(1080, 300), 1520);
  assert.equal(lastThirdStart(1080, 1500), 1360);
});

test('formatClock renders Bengali digits and 12/24 hour suffixes', () => {
  assert.equal(formatClock(325, 'bn', false), '০৫:২৫ AM');
  assert.equal(formatClock(1045, 'bn', false), '০৫:২৫ PM');
  assert.equal(formatClock(1045, 'en', true), '17:25');
  assert.equal(formatClock(1520, 'bn', false), '০১:২০ AM');
});
