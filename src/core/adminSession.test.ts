import assert from 'node:assert/strict';
import test from 'node:test';
import { readStoredAdminSession } from './auth';

const NOW = 1_700_000_000_000;

test('a stored admin session survives a refresh until its TTL', () => {
  const raw = JSON.stringify({ token: 'local:123', expiresAt: NOW + 60_000 });
  assert.deepEqual(readStoredAdminSession(raw, NOW), { token: 'local:123', expiresAt: NOW + 60_000 });
});

test('an expired or malformed stored session is refused', () => {
  assert.equal(readStoredAdminSession(JSON.stringify({ token: 'x', expiresAt: NOW - 1 }), NOW), null);
  assert.equal(readStoredAdminSession(JSON.stringify({ token: 'x' }), NOW), null);
  assert.equal(readStoredAdminSession('not-json', NOW), null);
  assert.equal(readStoredAdminSession(null, NOW), null);
});
