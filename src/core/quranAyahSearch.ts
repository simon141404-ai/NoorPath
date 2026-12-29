import { BUNDLED_SURAHS } from '../data/quranData';
import { foldSearchText } from './quranExplorer';

export interface AyahSearchHit {
  surahNumber: number;
  ayahNumber: number;
  nameBn: string;
  nameEn: string;
  arabic: string;
  snippetBn: string;
  snippetEn: string;
}

/**
 * Full-text search across the Surahs bundled on the device. Surahs fetched from the
 * network are not indexed, so results are a subset of the whole Quran by design.
 */
export function searchBundledAyahs(query: string, limit = 12): AyahSearchHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const folded = foldSearchText(query);
  const hits: AyahSearchHit[] = [];

  for (const surah of Object.values(BUNDLED_SURAHS)) {
    for (const ayah of surah.ayahs) {
      const fields = [ayah.translationBn, ayah.translationEn, ayah.transliterationBn, ayah.arabic].filter(Boolean) as string[];
      const matched =
        fields.some((f) => f.toLowerCase().includes(q)) || (folded.length >= 2 && fields.some((f) => foldSearchText(f).includes(folded)));
      if (!matched) continue;
      hits.push({
        surahNumber: surah.meta.number,
        ayahNumber: ayah.numberInSurah,
        nameBn: surah.meta.nameBn,
        nameEn: surah.meta.nameEn,
        arabic: ayah.arabic,
        snippetBn: ayah.translationBn ?? '',
        snippetEn: ayah.translationEn ?? '',
      });
      if (hits.length >= limit) return hits;
    }
  }
  return hits;
}
