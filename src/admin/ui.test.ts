import assert from 'node:assert/strict';
import test from 'node:test';
import { bnNum, formatDuration } from './ui';

test('bnNum renders Bengali digits for Bangla and Latin digits otherwise', () => {
  assert.equal(bnNum(1234, 'bn'), '১২৩৪');
  assert.equal(bnNum(1234, 'en'), '1234');
  assert.equal(bnNum(0, 'bn'), '০');
});

test('formatDuration renders mm:ss for audio episodes', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(720), '12:00');
});
