export const ADMIN_LOCK_KEY = 'noorpath_admin_lock_v1';
export const ADMIN_MAX_ATTEMPTS = 3;
export const ADMIN_LOCK_MS = 30 * 60 * 1000;

export interface AdminLockRecord {
  attempts: number;
  lockedUntil: number;
}

export interface LockStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): LockStorage | null {
  return typeof localStorage === 'undefined' ? null : localStorage;
}

const EMPTY: AdminLockRecord = { attempts: 0, lockedUntil: 0 };

function persist(storage: LockStorage | null, record: AdminLockRecord) {
  if (!storage) return;
  try {
    storage.setItem(ADMIN_LOCK_KEY, JSON.stringify(record));
  } catch {
    // storage disabled — the lock then only lives for the current page
  }
}

/** Reads the lock record, dropping an expired lock so the full budget is restored. */
export function readAdminLock(
  storage: LockStorage | null = defaultStorage(),
  now: number = Date.now()
): AdminLockRecord {
  if (!storage) return { ...EMPTY };
  try {
    const raw = storage.getItem(ADMIN_LOCK_KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<AdminLockRecord>;
    const record: AdminLockRecord = {
      attempts: Number(parsed.attempts) || 0,
      lockedUntil: Number(parsed.lockedUntil) || 0,
    };
    if (record.lockedUntil > 0 && record.lockedUntil <= now) {
      persist(storage, EMPTY);
      return { ...EMPTY };
    }
    return record;
  } catch {
    return { ...EMPTY };
  }
}

export function getAdminLockRemainingMs(
  storage: LockStorage | null = defaultStorage(),
  now: number = Date.now()
): number {
  const remaining = readAdminLock(storage, now).lockedUntil - now;
  return remaining > 0 ? remaining : 0;
}

export function getAdminAttemptsLeft(
  storage: LockStorage | null = defaultStorage(),
  now: number = Date.now()
): number {
  return Math.max(0, ADMIN_MAX_ATTEMPTS - readAdminLock(storage, now).attempts);
}

export function recordAdminFailure(
  storage: LockStorage | null = defaultStorage(),
  now: number = Date.now()
): AdminLockRecord {
  const attempts = readAdminLock(storage, now).attempts + 1;
  const record: AdminLockRecord = {
    attempts,
    lockedUntil: attempts >= ADMIN_MAX_ATTEMPTS ? now + ADMIN_LOCK_MS : 0,
  };
  persist(storage, record);
  return record;
}

/** Applies a full lock immediately (used when the server already reports a lockout). */
export function forceAdminLock(
  storage: LockStorage | null = defaultStorage(),
  now: number = Date.now()
): AdminLockRecord {
  const record: AdminLockRecord = { attempts: ADMIN_MAX_ATTEMPTS, lockedUntil: now + ADMIN_LOCK_MS };
  persist(storage, record);
  return record;
}

export function clearAdminLock(storage: LockStorage | null = defaultStorage()) {
  persist(storage, EMPTY);
}
