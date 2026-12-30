import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { filterHisnDuas, hisnTotal, type HisnBook } from './hisnService';

const book = JSON.parse(readFileSync(new URL('../../public/data/hisnul-muslim.json', import.meta.url), 'utf8')) as HisnBook;

test('hisnul muslim dataset is complete', () => {
  assert.equal(book.chapters.length, 132);
  assert.equal(hisnTotal(book), 267);
  const duas = book.chapters.flatMap((chapter) => chapter.duas);
  assert.equal(new Set(duas.map((dua) => dua.id)).size, duas.length, 'dua ids are unique');
  assert.ok(duas.every((dua) => dua.arabic.length > 0 && dua.bn.length > 0), 'every dua has Arabic and Bengali');
  assert.ok(duas.filter((dua) => dua.en.length > 0).length >= 260, 'nearly every dua has English');
  assert.ok(book.chapters.every((chapter) => chapter.titleBn.length > 0), 'every chapter is titled');
});

test('filtering by chapter returns only that chapter', () => {
  const entries = filterHisnDuas(book, '', 1);
  assert.ok(entries.length > 0);
  assert.ok(entries.every((entry) => entry.chapter.n === 1));
});

test('searching matches Bengali keyword', () => {
  const entries = filterHisnDuas(book, 'ঘুম');
  assert.ok(entries.length > 0);
});

test('searching matches dua number', () => {
  const entries = filterHisnDuas(book, '1');
  assert.ok(entries.some((entry) => entry.dua.id === 1));
});
