import type { ReadingProgressSnapshot } from './store';

/**
 * Portable text code for moving reading progress between phones without an account.
 * `NP1|<surah>|<ayah>|<seconds>|<surah:pct,...>|<surah:ayah,...>` base64url encoded.
 */
const PREFIX = 'NP1';

function toPairs(map: Record<string, number>): string {
  return Object.entries(map)
    .filter(([key, value]) => Number.isFinite(value) && value > 0 && Number(key) >= 1 && Number(key) <= 114)
    .map(([key, value]) => `${Number(key)}:${Math.round(value)}`)
    .join(',');
}

function fromPairs(raw: string, max: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const chunk of raw.split(',')) {
    const [key, value] = chunk.split(':');
    const surah = Number(key);
    const amount = Number(value);
    if (!Number.isInteger(surah) || surah < 1 || surah > 114) continue;
    if (!Number.isFinite(amount) || amount <= 0) continue;
    out[String(surah)] = Math.min(max, Math.round(amount));
  }
  return out;
}

export function encodeProgressCode(snapshot: ReadingProgressSnapshot): string {
  const payload = [
    PREFIX,
    Math.max(1, Math.min(114, snapshot.lastReadSurah || 1)),
    Math.max(1, snapshot.lastReadAyah || 1),
    Math.max(0, Math.round(snapshot.readingSeconds || 0)),
    toPairs(snapshot.surahProgress),
    toPairs(snapshot.quranReadAyahs),
  ].join('|');
  return btoa(payload).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeProgressCode(code: string): ReadingProgressSnapshot | null {
  const cleaned = code.trim().replace(/\s+/g, '');
  if (!cleaned) return null;
  const normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);

  let payload: string;
  try {
    payload = atob(padded);
  } catch {
    return null;
  }

  const parts = payload.split('|');
  if (parts.length !== 6 || parts[0] !== PREFIX) return null;

  const lastReadSurah = Number(parts[1]);
  const lastReadAyah = Number(parts[2]);
  const readingSeconds = Number(parts[3]);
  if (!Number.isInteger(lastReadSurah) || lastReadSurah < 1 || lastReadSurah > 114) return null;
  if (!Number.isInteger(lastReadAyah) || lastReadAyah < 1) return null;

  return {
    lastReadSurah,
    lastReadAyah,
    readingSeconds: Number.isFinite(readingSeconds) ? Math.max(0, Math.round(readingSeconds)) : 0,
    surahProgress: fromPairs(parts[4], 100),
    quranReadAyahs: fromPairs(parts[5], 10_000),
    quranStarted: true,
  };
}
