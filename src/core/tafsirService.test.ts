import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { clearTafsirCache, isRtlEdition, loadTafsir } from './tafsirService';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  clearTafsirCache();
});

function stubFetch(handler: (url: string) => { ok: boolean; body: unknown } | null) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const result = handler(url);
    if (!result) return { ok: false, json: async () => ({}) } as Response;
    return { ok: result.ok, json: async () => result.body } as Response;
  }) as typeof fetch;
}

test('loads Quran.com tafsir text for the requested ayah', async () => {
  stubFetch((url) =>
    url.includes('/tafsirs/166/by_ayah/2:255')
      ? { ok: true, body: { tafsir: { text: '<p>আয়াতুল কুরসির ব্যাখ্যা — আল্লাহর একত্ব ও কিয়াম।</p>' } } }
      : null
  );
  const result = await loadTafsir(2, 255, 'abu-bakr-zakaria');
  assert.equal(result.source, 'live_api');
  assert.match(result.html, /আয়াতুল কুরসির ব্যাখ্যা/);
  assert.equal(result.groupFromAyah, undefined);
});

test('loads Al-Quran Cloud editions (Jalalayn)', async () => {
  stubFetch((url) =>
    url.includes('api.alquran.cloud/v1/ayah/2:255/ar.jalalayn')
      ? { ok: true, body: { data: { text: 'تفسير الجلالين لهذه الآية الكريمة' } } }
      : null
  );
  const result = await loadTafsir(2, 255, 'ar-jalalayn');
  assert.equal(result.source, 'live_api');
  assert.match(result.html, /الجلالين/);
  assert.equal(isRtlEdition('ar'), true);
});

test('walks back to the previous ayah when a verse has no separate entry', async () => {
  stubFetch((url) => {
    if (url.includes('/tafsirs/381/by_ayah/1:1')) return { ok: true, body: { tafsir: { text: '' } } };
    if (url.includes('/tafsirs/381/by_ayah/1:2'))
      return { ok: true, body: { tafsir: { text: '<p>সূরা ফাতিহার প্রথম আয়াতসমূহের সম্মিলিত ব্যাখ্যা এখানে দেওয়া হয়েছে বিস্তারিতভাবে।</p>' } } };
    return null;
  });
  const result = await loadTafsir(1, 1, 'fathul-majid');
  assert.equal(result.source, 'live_api');
  assert.equal(result.groupFromAyah, 2);
  assert.match(result.sourceNoteBn, /একসাথে ব্যাখ্যা/);
});

test('returns an explicit fallback message when nothing can be fetched', async () => {
  stubFetch(() => null);
  const result = await loadTafsir(9, 100, 'ahsanul-bayaan');
  assert.equal(result.source, 'fallback');
  assert.match(result.html, /আলাদা কোনো ব্যাখ্যা পাওয়া যায়নি/);
});

test('caches a successful fetch for the next request', async () => {
  let calls = 0;
  stubFetch((url) => {
    if (!url.includes('/tafsirs/165/by_ayah/3:7')) return null;
    calls += 1;
    return { ok: true, body: { tafsir: { text: '<p>ক্যাশ পরীক্ষার জন্য এই আয়াতের বিস্তারিত তাফসির লেখা হলো।</p>' } } };
  });
  const first = await loadTafsir(3, 7, 'ahsanul-bayaan');
  const second = await loadTafsir(3, 7, 'ahsanul-bayaan');
  assert.equal(calls, 1);
  assert.equal(first.plainText, second.plainText);
  assert.equal(second.source, 'cache');
});
