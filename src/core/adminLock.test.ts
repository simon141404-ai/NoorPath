import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADMIN_LOCK_MS,
  ADMIN_LOCK_KEY,
  ADMIN_MAX_ATTEMPTS,
  clearAdminLock,
  forceAdminLock,
  getAdminAttemptsLeft,
  getAdminLockRemainingMs,
  readAdminLock,
  recordAdminFailure,
  type LockStorage,
} from './adminLock';

function fakeStorage(): LockStorage & { dump(): Record<string, string> } {
  const data: Record<string, string> = {};
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value;
    },
    dump: () => data,
  };
}

const T0 = 1_700_000_000_000;

test('the admin budget is three attempts with a thirty minute lock', () => {
  assert.equal(ADMIN_MAX_ATTEMPTS, 3);
  assert.equal(ADMIN_LOCK_MS, 30 * 60 * 1000);
});

test('first two failures only count down, the third locks for 30 minutes', () => {
  const storage = fakeStorage();

  recordAdminFailure(storage, T0);
  assert.equal(getAdminAttemptsLeft(storage, T0), 2);
  assert.equal(getAdminLockRemainingMs(storage, T0), 0);

  recordAdminFailure(storage, T0 + 1000);
  assert.equal(getAdminAttemptsLeft(storage, T0 + 1000), 1);
  assert.equal(getAdminLockRemainingMs(storage, T0 + 1000), 0);

  recordAdminFailure(storage, T0 + 2000);
  assert.equal(getAdminAttemptsLeft(storage, T0 + 2000), 0);
  assert.equal(getAdminLockRemainingMs(storage, T0 + 2000), ADMIN_LOCK_MS);
});

test('the lock persists in storage so a reload cannot reset it', () => {
  const storage = fakeStorage();
  recordAdminFailure(storage, T0);
  recordAdminFailure(storage, T0);
  recordAdminFailure(storage, T0);

  const reloaded = JSON.parse(storage.dump()[ADMIN_LOCK_KEY]) as { attempts: number; lockedUntil: number };
  assert.equal(reloaded.attempts, 3);
  assert.equal(reloaded.lockedUntil, T0 + ADMIN_LOCK_MS);
  assert.equal(getAdminLockRemainingMs(storage, T0 + 60_000), ADMIN_LOCK_MS - 60_000);
});

test('an expired lock restores the full three-attempt budget', () => {
  const storage = fakeStorage();
  recordAdminFailure(storage, T0);
  recordAdminFailure(storage, T0);
  recordAdminFailure(storage, T0);

  const afterLock = T0 + ADMIN_LOCK_MS + 1;
  assert.equal(getAdminLockRemainingMs(storage, afterLock), 0);
  assert.equal(getAdminAttemptsLeft(storage, afterLock), ADMIN_MAX_ATTEMPTS);
  assert.deepEqual(readAdminLock(storage, afterLock), { attempts: 0, lockedUntil: 0 });

  recordAdminFailure(storage, afterLock);
  assert.equal(getAdminAttemptsLeft(storage, afterLock), 2, 'a single new failure must not re-lock');
});

test('a successful sign-in clears the record, and server lockouts apply immediately', () => {
  const storage = fakeStorage();
  recordAdminFailure(storage, T0);
  clearAdminLock(storage);
  assert.deepEqual(readAdminLock(storage, T0), { attempts: 0, lockedUntil: 0 });

  forceAdminLock(storage, T0);
  assert.equal(getAdminLockRemainingMs(storage, T0), ADMIN_LOCK_MS);
});

test('corrupt or missing storage never unlocks or crashes', () => {
  const broken: LockStorage = {
    getItem: () => '{not json',
    setItem: () => {},
  };
  assert.deepEqual(readAdminLock(broken, T0), { attempts: 0, lockedUntil: 0 });
  assert.equal(getAdminAttemptsLeft(broken, T0), ADMIN_MAX_ATTEMPTS);
  assert.equal(getAdminLockRemainingMs(null, T0), 0);
});
