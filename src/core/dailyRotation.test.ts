import assert from 'node:assert/strict';
import test from 'node:test';

// The module reads localStorage lazily, so a shim installed before the first call is enough.
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => void store.set(key, value),
  removeItem: (key: string) => void store.delete(key),
  clear: () => store.clear(),
  key: (index: number) => Array.from(store.keys())[index] ?? null,
  get length() {
    return store.size;
  },
} as Storage;

const { getRecentIds, pickRotatingItem, resetRotationMemory, setNavigationIdProvider } = await import('./dailyRotation');

let navId = 0;
setNavigationIdProvider(() => navId);
/** Simulates a new visit (refresh or Home click). */
function nextVisit() {
  navId += 1;
}

const pool = Array.from({ length: 12 }, (_, i) => ({ id: `item-${i}` }));
const idOf = (item: { id: string }) => item.id;

test('empty pool returns null instead of throwing', () => {
  resetRotationMemory();
  assert.equal(pickRotatingItem('ayah', [], idOf), null);
});

test('picks an item from the pool', () => {
  resetRotationMemory();
  nextVisit();
  const picked = pickRotatingItem('ayah', pool, idOf);
  assert.ok(picked && pool.some((item) => item.id === picked.id));
});

test('never repeats within three consecutive visits', () => {
  resetRotationMemory();
  const seen: string[] = [];
  for (let i = 0; i < 3; i += 1) {
    nextVisit();
    const picked = pickRotatingItem('hadith', pool, idOf);
    assert.ok(picked);
    assert.ok(!seen.includes(picked.id), `repeat on visit ${i + 1}: ${picked.id}`);
    seen.push(picked.id);
  }
  assert.deepEqual(getRecentIds('hadith'), seen);
});

test('buckets rotate independently', () => {
  resetRotationMemory();
  nextVisit();
  pickRotatingItem('ayah', pool, idOf);
  pickRotatingItem('dua', pool, idOf);
  assert.equal(getRecentIds('ayah').length, 1);
  assert.equal(getRecentIds('dua').length, 1);
  assert.equal(getRecentIds('hadith').length, 0);
});

test('survives a reload by reading its memory back', () => {
  resetRotationMemory();
  nextVisit();
  const first = pickRotatingItem('dua', pool, idOf);
  const raw = store.get('noorpath_daily_rotation_v1');
  assert.ok(raw && raw.includes(first!.id));
  nextVisit();
  const second = pickRotatingItem('dua', pool, idOf);
  assert.notEqual(second!.id, first!.id);
});

test('a single-item pool still returns that item', () => {
  resetRotationMemory();
  const single = [{ id: 'only' }];
  nextVisit();
  assert.equal(pickRotatingItem('ayah', single, idOf)?.id, 'only');
  nextVisit();
  assert.equal(pickRotatingItem('ayah', single, idOf)?.id, 'only');
});

test('memory stays bounded to three ids', () => {
  resetRotationMemory();
  for (let i = 0; i < 10; i += 1) {
    nextVisit();
    pickRotatingItem('hadith', pool, idOf);
  }
  assert.equal(getRecentIds('hadith').length, 3);
});

test('a re-render within the same visit reuses the pick', () => {
  resetRotationMemory();
  nextVisit();
  const first = pickRotatingItem('ayah', pool, idOf);
  const second = pickRotatingItem('ayah', pool, idOf);
  assert.equal(second!.id, first!.id);
  assert.equal(getRecentIds('ayah').length, 1);
});
