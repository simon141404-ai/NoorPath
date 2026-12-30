/**
 * Jumu'ah times entered by readers.
 *
 * Writes go to localStorage first so the UI updates instantly, then to an optional
 * backend adapter. Swap in Firestore/Supabase by calling setJummahBackend() once at
 * boot — nothing else in the app has to change.
 */
export interface JummahSlot {
  /** Khutbah start, "HH:MM" in 24-hour time. */
  khutbah: string;
  /** Jama'at start, "HH:MM" in 24-hour time. */
  jamaat: string;
}

export interface JummahEntry {
  /** OpenStreetMap id, e.g. "node/123456". */
  mosqueId: string;
  mosqueName: string;
  lat: number;
  lng: number;
  slots: JummahSlot[];
  updatedAt: string;
}

export interface JummahBackend {
  load(): Promise<JummahEntry[]>;
  save(entry: JummahEntry): Promise<void>;
  remove?(mosqueId: string): Promise<void>;
}

const STORAGE_KEY = 'noorpath_jummah_v1';
const MAX_SLOTS = 6;

type StorageLike = { getItem(key: string): string | null; setItem(key: string, value: string): void };
const memory = new Map<string, string>();
const fallbackStorage: StorageLike = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => {
    memory.set(key, value);
  },
};

function storage(): StorageLike {
  return typeof localStorage === 'undefined' ? fallbackStorage : localStorage;
}

let backend: JummahBackend | null = null;
const listeners = new Set<() => void>();

export function setJummahBackend(next: JummahBackend | null): void {
  backend = next;
}

export function subscribeJummah(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit(): void {
  for (const listener of listeners) listener();
}

const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;

/** Accepts "13:30", "1:30 PM", "01:30 pm" and returns "13:30"; null when unusable. */
export function normalizeTime(input: string | null | undefined): string | null {
  const raw = (input ?? '').trim().toLowerCase();
  if (!raw) return null;
  const match = raw.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[3];
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === 'pm' && hour !== 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
  }
  const candidate = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return TIME_RE.test(candidate) ? candidate : null;
}

export function timeToMinutes(value: string): number {
  const normalized = normalizeTime(value);
  if (!normalized) return Number.NaN;
  const [h, m] = normalized.split(':').map(Number);
  return h * 60 + m;
}

/** 24-hour "13:30" -> "০১:৩০ PM" for Bengali readers. */
export function formatTime(value: string, lang: 'bn' | 'en' = 'bn'): string {
  const minutes = timeToMinutes(value);
  if (Number.isNaN(minutes)) return value;
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const text = `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${hour24 < 12 ? 'AM' : 'PM'}`;
  if (lang !== 'bn') return text;
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return text.replace(/\d/g, (d) => map[Number(d)]);
}

export function sanitizeSlots(input: JummahSlot[] | undefined): JummahSlot[] {
  const seen = new Set<string>();
  const out: JummahSlot[] = [];
  for (const slot of input ?? []) {
    const khutbah = normalizeTime(slot?.khutbah);
    const jamaat = normalizeTime(slot?.jamaat);
    if (!khutbah || !jamaat) continue;
    const key = `${khutbah}|${jamaat}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ khutbah, jamaat });
  }
  return out.sort((a, b) => timeToMinutes(a.jamaat) - timeToMinutes(b.jamaat)).slice(0, MAX_SLOTS);
}

function readAll(): Record<string, JummahEntry> {
  try {
    const raw = storage().getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, JummahEntry>;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, JummahEntry> = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (!entry || typeof entry !== 'object') continue;
      const slots = sanitizeSlots(entry.slots);
      if (slots.length === 0) continue;
      out[id] = { ...entry, mosqueId: id, slots };
    }
    return out;
  } catch {
    return {};
  }
}

function writeAll(entries: Record<string, JummahEntry>): void {
  try {
    storage().setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Quota or private mode: the in-memory copy still drives this session.
  }
}

export function listJummah(): JummahEntry[] {
  return Object.values(readAll()).sort((a, b) => a.mosqueName.localeCompare(b.mosqueName));
}

export function getJummah(mosqueId: string): JummahEntry | undefined {
  return readAll()[mosqueId];
}

export function saveJummah(entry: Omit<JummahEntry, 'updatedAt'> & { updatedAt?: string }): JummahEntry | null {
  const slots = sanitizeSlots(entry.slots);
  if (slots.length === 0) return null;
  const record: JummahEntry = {
    mosqueId: entry.mosqueId,
    mosqueName: entry.mosqueName,
    lat: entry.lat,
    lng: entry.lng,
    slots,
    updatedAt: entry.updatedAt ?? new Date().toISOString(),
  };
  const all = readAll();
  all[record.mosqueId] = record;
  writeAll(all);
  emit();
  void backend?.save(record).catch(() => undefined);
  return record;
}

export function removeJummah(mosqueId: string): void {
  const all = readAll();
  if (!all[mosqueId]) return;
  delete all[mosqueId];
  writeAll(all);
  emit();
  void backend?.remove?.(mosqueId).catch(() => undefined);
}

/** Pulls remote entries once and merges them under the local copy. */
export async function syncJummahFromBackend(): Promise<void> {
  if (!backend) return;
  try {
    const remote = await backend.load();
    const merged = readAll();
    for (const entry of remote) {
      if (!entry?.mosqueId) continue;
      const slots = sanitizeSlots(entry.slots);
      if (slots.length === 0) continue;
      const local = merged[entry.mosqueId];
      if (local && local.updatedAt >= (entry.updatedAt ?? '')) continue;
      merged[entry.mosqueId] = { ...entry, slots };
    }
    writeAll(merged);
    emit();
  } catch {
    // Offline: local entries stay authoritative.
  }
}

/** "খুতবা ০১:০০ PM · জামাত ০১:৩০ PM" for one slot. */
export function formatSlot(slot: JummahSlot, lang: 'bn' | 'en' = 'bn'): string {
  const khutbah = formatTime(slot.khutbah, lang);
  const jamaat = formatTime(slot.jamaat, lang);
  return lang === 'bn' ? `খুতবা ${khutbah} · জামাত ${jamaat}` : `Khutbah ${khutbah} · Jama'at ${jamaat}`;
}
