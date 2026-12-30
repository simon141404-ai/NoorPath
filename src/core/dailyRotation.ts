/**
 * Per-visit rotation for the homepage daily cards (আয়াত / হাদিস / দোয়া).
 *
 * Each bucket keeps its own recent-id memory in localStorage, so the three cards rotate
 * independently and never repeat the same entry back-to-back. Only ids are stored — the
 * content itself always comes from the verified bundled datasets.
 */

import { getNavigationId } from './router';

const STORAGE_KEY = 'noorpath_daily_rotation_v1';

/** How many previous picks to avoid per bucket. */
const RECENT_LIMIT = 3;

type BucketState = { lastId: string; recent: string[] };
type RotationState = Record<string, BucketState>;

export type RotationBucket = 'ayah' | 'hadith' | 'dua';

/** One pick per bucket per navigation: extra re-renders reuse it instead of burning a new pick. */
const visitCache = new Map<RotationBucket, { navigationId: number; item: unknown }>();

let navigationIdProvider: () => number = getNavigationId;

/** Lets tests drive the navigation counter without a browser router. */
export function setNavigationIdProvider(provider: () => number) {
  navigationIdProvider = provider;
  visitCache.clear();
}

function readState(): RotationState {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as RotationState) : {};
  } catch {
    return {};
  }
}

function writeState(next: RotationState) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: rotation still works, it just loses its memory.
  }
}

/**
 * Picks the next item for a bucket, avoiding the last `RECENT_LIMIT` ids.
 * Returns null for an empty pool so callers can render a graceful empty state.
 */
export function pickRotatingItem<T>(bucket: RotationBucket, pool: readonly T[], idOf: (item: T) => string): T | null {
  if (pool.length === 0) return null;

  const navigationId = navigationIdProvider();
  const cached = visitCache.get(bucket);
  if (cached && cached.navigationId === navigationId) return cached.item as T;

  const state = readState();
  const bucketState = state[bucket];
  const recent = bucketState?.recent ?? [];
  const blocked = new Set(recent.slice(-Math.min(RECENT_LIMIT, Math.max(0, pool.length - 1))));

  const candidates = pool.filter((item) => !blocked.has(idOf(item)));
  const usable = candidates.length > 0 ? candidates : pool;
  const picked = usable[Math.floor(Math.random() * usable.length)] ?? pool[0];
  const id = idOf(picked);

  const nextRecent = [...recent.filter((entry) => entry !== id), id].slice(-RECENT_LIMIT);
  writeState({ ...state, [bucket]: { lastId: id, recent: nextRecent } });
  visitCache.set(bucket, { navigationId, item: picked });
  return picked;
}

/** Test/dev helper: clears the rotation memory. */
export function resetRotationMemory() {
  visitCache.clear();
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Test helper: the ids currently blocked for a bucket. */
export function getRecentIds(bucket: RotationBucket): string[] {
  return readState()[bucket]?.recent ?? [];
}
