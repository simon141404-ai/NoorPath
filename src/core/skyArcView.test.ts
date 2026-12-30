import assert from 'node:assert/strict';
import test from 'node:test';
import { arcPoint, arcSvg } from './skyArcView';
import { resolveArcState, type ArcInput } from './skyArc';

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

test('arcPoint starts left, peaks in the middle and ends right', () => {
  assert.deepEqual(arcPoint(0), { x: 30, y: 85 });
  assert.equal(arcPoint(0.5).y, 35);
  assert.deepEqual(arcPoint(1), { x: 290, y: 85 });
});

test('day arc shows sunrise/sunset ends with dhuhr and asr markers', () => {
  const svg = arcSvg(resolveArcState(base), 'bn', false);
  assert.match(svg, /সূর্যোদয়/);
  assert.match(svg, /সূর্যাস্ত/);
  assert.match(svg, /data-arc-marker="dhuhr"/);
  assert.match(svg, /data-arc-marker="asr"/);
  assert.ok(!svg.includes('data-arc-marker="isha"'));
  assert.match(svg, /০৬:০০ AM/);
  assert.match(svg, /০৬:০০ PM/);
  assert.match(svg, /#FFD666/, 'sun body is used');
});

test('night arc shows maghrib/fajr ends with isha and last third markers', () => {
  const svg = arcSvg(resolveArcState({ ...base, nowMins: 1200 }), 'bn', false);
  assert.match(svg, /মাগরিব/);
  assert.match(svg, /ফজর/);
  assert.match(svg, /data-arc-marker="isha"/);
  assert.match(svg, /শেষ তৃতীয়াংশ/);
  assert.ok(!svg.includes('data-arc-marker="dhuhr"'));
  assert.match(svg, /০৬:০০ PM/);
  assert.match(svg, /০৫:০০ AM/);
  assert.match(svg, /A 8 8 0 1 0 0 8/, 'crescent path is used');
});

test('icon sits on the arc at the current progress', () => {
  const state = resolveArcState({ ...base, nowMins: 1200 });
  const svg = arcSvg(state, 'bn', false);
  const { x, y } = arcPoint(state.progress);
  assert.ok(svg.includes(`translate(${x.toFixed(1)} ${y.toFixed(1)})`));
});
