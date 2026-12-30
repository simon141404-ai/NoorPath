import { QURAN_META } from '../data/quranData';
import { JUZ_INDEX } from '../data/surahIndex';

/** The 15 Sajda (prostration) verses of the Hafs recitation. */
export const SAJDA_AYAHS: ReadonlyArray<{ surah: number; ayah: number }> = [
  { surah: 7, ayah: 206 },
  { surah: 13, ayah: 15 },
  { surah: 16, ayah: 50 },
  { surah: 17, ayah: 109 },
  { surah: 19, ayah: 58 },
  { surah: 22, ayah: 18 },
  { surah: 22, ayah: 77 },
  { surah: 25, ayah: 60 },
  { surah: 27, ayah: 26 },
  { surah: 32, ayah: 15 },
  { surah: 38, ayah: 24 },
  { surah: 41, ayah: 38 },
  { surah: 53, ayah: 62 },
  { surah: 84, ayah: 21 },
  { surah: 96, ayah: 19 },
];

const SAJDA_SET = new Set(SAJDA_AYAHS.map((s) => `${s.surah}:${s.ayah}`));

export function isSajdaAyah(surah: number, ayah: number): boolean {
  return SAJDA_SET.has(`${surah}:${ayah}`);
}

export const SAJDA_DUA_BN =
  'সিজদার দোয়া: «سُبْحَانَ رَبِّيَ الْأَعْلَى» — “আমার সর্বোচ্চ প্রতিপালক পবিত্র” (আবু দাউদ ৮৬৯)।';
export const SAJDA_DUA_EN =
  'Sajda dua: “Subhana Rabbiyal-A‘la” — Glory to my Lord, the Most High (Abu Dawud 869).';

export function quranAyahHref(surah: number, ayah: number): string {
  return ayah > 1 ? `/quran/${surah}#ayah-${ayah}` : `/quran/${surah}`;
}

export const KHATM_TOTAL_JUZ = 30;

export function khatmDayIndex(startISO: string | null): number | null {
  if (!startISO) return null;
  const start = Date.parse(`${startISO}T00:00:00`);
  if (!Number.isFinite(start)) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(1, Math.floor((today.getTime() - start) / 86_400_000) + 1);
}

/**
 * Ayah-by-ayah progress inside one Surah, clamped to 0-100. The first ayah counts as 0%:
 * merely opening a surah is not progress, and the old 1/total reading made Al-Fatiha look
 * 14% read for every brand-new device.
 */
export function surahProgressPercent(surahNumber: number, ayah: number): number {
  const meta = QURAN_META.find((s) => s.number === surahNumber);
  const total = Math.max(1, meta?.ayahCount ?? 1);
  if (!Number.isFinite(ayah) || ayah <= 1) return 0;
  return Math.min(100, Math.max(0, Math.round((ayah / total) * 100)));
}

export function juzName(juzNumber: number): { bn: string; en: string } {
  const meta = JUZ_INDEX.find((j) => j.number === juzNumber);
  return { bn: meta?.nameBn ?? '', en: meta?.nameEn ?? '' };
}
