import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatSlot,
  formatTime,
  getJummah,
  listJummah,
  normalizeTime,
  removeJummah,
  sanitizeSlots,
  saveJummah,
  setJummahBackend,
  subscribeJummah,
  syncJummahFromBackend,
  type JummahEntry,
} from './jummahStore';

const mosque = { mosqueId: 'node/42', mosqueName: 'বায়তুল মোকাররম', lat: 23.72, lng: 90.41 };

test('normalizeTime accepts 24h, 12h and rejects nonsense', () => {
  assert.equal(normalizeTime('13:30'), '13:30');
  assert.equal(normalizeTime('1:30 PM'), '13:30');
  assert.equal(normalizeTime('01:00 pm'), '13:00');
  assert.equal(normalizeTime('12:00 AM'), '00:00');
  assert.equal(normalizeTime('12:45 PM'), '12:45');
  assert.equal(normalizeTime('25:00'), null);
  assert.equal(normalizeTime('13:75'), null);
  assert.equal(normalizeTime(''), null);
});

test('formatTime prints Bengali digits with AM/PM', () => {
  assert.equal(formatTime('13:00'), '০১:০০ PM');
  assert.equal(formatTime('05:15'), '০৫:১৫ AM');
  assert.equal(formatTime('12:00'), '১২:০০ PM');
  assert.equal(formatTime('13:00', 'en'), '01:00 PM');
});

test('sanitizeSlots drops invalid entries, dedupes and sorts by jamaat', () => {
  const slots = sanitizeSlots([
    { khutbah: '13:30', jamaat: '14:00' },
    { khutbah: '13:00', jamaat: '13:30' },
    { khutbah: '13:00', jamaat: '13:30' },
    { khutbah: 'bad', jamaat: '13:30' },
  ]);
  assert.deepEqual(slots, [
    { khutbah: '13:00', jamaat: '13:30' },
    { khutbah: '13:30', jamaat: '14:00' },
  ]);
});

test('saving a jummah time persists it and notifies subscribers', () => {
  removeJummah(mosque.mosqueId);
  let calls = 0;
  const unsubscribe = subscribeJummah(() => {
    calls += 1;
  });
  const saved = saveJummah({ ...mosque, slots: [{ khutbah: '13:00', jamaat: '13:30' }] });
  unsubscribe();
  assert.ok(saved);
  assert.equal(calls, 1);
  const stored = getJummah(mosque.mosqueId);
  assert.equal(stored?.slots.length, 1);
  assert.equal(stored?.slots[0].jamaat, '13:30');
  assert.equal(listJummah().some((entry) => entry.mosqueId === mosque.mosqueId), true);
  removeJummah(mosque.mosqueId);
  assert.equal(getJummah(mosque.mosqueId), undefined);
});

test('saving an entry with no valid slot is refused', () => {
  assert.equal(saveJummah({ ...mosque, slots: [] }), null);
  assert.equal(saveJummah({ ...mosque, slots: [{ khutbah: 'x', jamaat: 'y' }] }), null);
});

test('backend adapter receives saves and can be synced in', async () => {
  const pushed: JummahEntry[] = [];
  setJummahBackend({
    load: async () => [
      { ...mosque, mosqueId: 'way/9', mosqueName: 'শিয়া মসজিদ', slots: [{ khutbah: '13:00', jamaat: '13:45' }], updatedAt: '2030-01-01T00:00:00.000Z' },
    ],
    save: async (entry) => {
      pushed.push(entry);
    },
  });
  saveJummah({ ...mosque, slots: [{ khutbah: '13:10', jamaat: '13:40' }] });
  assert.equal(pushed.length, 1);
  await syncJummahFromBackend();
  assert.equal(getJummah('way/9')?.slots[0].jamaat, '13:45');
  setJummahBackend(null);
  removeJummah(mosque.mosqueId);
  removeJummah('way/9');
});

test('formatSlot renders the Bengali summary line', () => {
  assert.equal(formatSlot({ khutbah: '13:00', jamaat: '13:30' }), 'খুতবা ০১:০০ PM · জামাত ০১:৩০ PM');
});
