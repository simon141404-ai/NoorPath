import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPageDescription, buildPageMeta, buildPageTitle } from './pageMeta';
import type { RouteMatch } from './router';

function route(path: string, segments: string[]): RouteMatch {
  return { path, segments, query: new URLSearchParams() };
}

test('home page title is the bare site name', () => {
  assert.equal(buildPageTitle(route('/', [])), 'নূরপথ');
});

test('page titles use the dot separator with Bengali labels', () => {
  assert.equal(buildPageTitle(route('/quran', ['quran'])), 'নূরপথ • কুরআন');
  assert.equal(buildPageTitle(route('/hadith', ['hadith'])), 'নূরপথ • হাদিস');
  assert.equal(buildPageTitle(route('/prayer-times', ['prayer-times'])), 'নূরপথ • নামাজের সময়');
  assert.equal(buildPageTitle(route('/names', ['names'])), 'নূরপথ • আল্লাহর ৯৯টি নাম');
  assert.equal(buildPageTitle(route('/biographies', ['biographies'])), 'নূরপথ • জীবনী');
  assert.equal(buildPageTitle(route('/history', ['history'])), 'নূরপথ • ইতিহাস');
  assert.equal(buildPageTitle(route('/library', ['library'])), 'নূরপথ • লাইব্রেরি');
  assert.equal(buildPageTitle(route('/admin', ['admin'])), 'নূরপথ • এডিটোরিয়াল CMS');
});

test('detail routes resolve the entity name in the title', () => {
  assert.equal(buildPageTitle(route('/biography/abu-bakr', ['biography', 'abu-bakr'])), 'নূরপথ • আবু বকর সিদ্দিক (রা.)');
  assert.equal(buildPageTitle(route('/quran/1', ['quran', '1'])), 'নূরপথ • আল-ফাতিহা');
  assert.equal(buildPageTitle(route('/biographies/sahaba', ['biographies', 'sahaba'])), 'নূরপথ • সাহাবা');
  assert.equal(buildPageTitle(route('/dua/sleeping', ['dua', 'sleeping'])), 'নূরপথ • ঘুমানোর ও ঘুম ভাঙার দোয়া');
});

test('the admin route hides its identity from visitors without a session', () => {
  const anonymous = buildPageMeta(route('/admin', ['admin']), 'bn', false);
  assert.equal(anonymous.title, 'নূরপথ');
  assert.ok(!anonymous.title.includes('CMS'));
  assert.ok(!anonymous.description.includes('CMS'));

  const authorized = buildPageMeta(route('/admin', ['admin']), 'bn', true);
  assert.equal(authorized.title, 'নূরপথ • এডিটোরিয়াল CMS');
});

test('every route advertises a meta description', () => {
  for (const path of ['/', '/quran', '/dua', '/hadith', '/library']) {
    const desc = buildPageDescription(route(path, path.split('/').filter(Boolean)));
    assert.ok(desc.length > 20, `${path} should have a description`);
  }
});
