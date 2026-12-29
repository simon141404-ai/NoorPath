import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TRANSLATION_OPTIONS,
  getTranslationLang,
  getTranslationOption,
  loadChapterTranslation,
  setTranslationLang,
} from './quranTranslations';

test('translation options are unique and Bengali/English stay bundled', () => {
  const codes = TRANSLATION_OPTIONS.map((o) => o.code);
  assert.equal(new Set(codes).size, codes.length, 'duplicate language codes');
  const ids = TRANSLATION_OPTIONS.map((o) => o.translationId);
  assert.equal(new Set(ids).size, ids.length, 'duplicate quran.com translation ids');
  assert.ok(TRANSLATION_OPTIONS.filter((o) => o.bundled).length >= 2);
  for (const code of ['bn', 'en']) {
    assert.ok(getTranslationOption(code).bundled, `${code} should stay bundled offline`);
  }
  for (const option of TRANSLATION_OPTIONS) {
    assert.ok(option.nativeLabel.trim().length > 0, `${option.code} missing native label`);
    assert.ok(option.translationId > 0, `${option.code} missing translation id`);
  }
});

test('Arabic-script translations are flagged right-to-left', () => {
  for (const code of ['ur', 'fa']) {
    assert.equal(getTranslationOption(code).rtl, true, `${code} must be rtl`);
  }
  assert.ok(!getTranslationOption('fr').rtl);
});

test('unknown codes fall back instead of throwing', () => {
  const fallback = getTranslationOption('xx');
  assert.equal(fallback.code, TRANSLATION_OPTIONS[0].code);
  setTranslationLang('xx');
  assert.notEqual(getTranslationLang(), 'xx', 'unsupported language must be ignored');
});

test('chapter translations are cached per surah and stripped of markup', async () => {
  const realFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    return {
      ok: true,
      json: async () => ({
        translations: [{ text: '<p>আল্লাহ এক</p>' }, { text: '  তিনি অমুখাপেক্ষী  ' }],
      }),
    } as unknown as Response;
  }) as typeof fetch;
  try {
    const first = await loadChapterTranslation(999, 'ur');
    assert.deepEqual(first, { 1: 'আল্লাহ এক', 2: 'তিনি অমুখাপেক্ষী' });
    const second = await loadChapterTranslation(999, 'ur');
    assert.deepEqual(second, first);
    assert.equal(calls, 1, 'second call must be served from cache');
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('failed downloads resolve to null so the reader keeps bundled text', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => ({ ok: false, json: async () => ({}) }) as unknown as Response) as typeof fetch;
  try {
    assert.equal(await loadChapterTranslation(998, 'tr'), null);
  } finally {
    globalThis.fetch = realFetch;
  }
});
