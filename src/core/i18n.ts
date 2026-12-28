import type { Language } from '../types';

export function t(lang: Language, bn: string, en: string): string {
  return lang === 'bn' ? bn : en;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const PRAYER_LABELS: Record<'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', { bn: string; en: string; ar: string }> = {
  fajr: { bn: 'ফজর', en: 'Fajr', ar: 'الفجر' },
  sunrise: { bn: 'সূর্যোদয়', en: 'Sunrise', ar: 'الشروق' },
  dhuhr: { bn: 'যোহর', en: 'Dhuhr', ar: 'الظهر' },
  asr: { bn: 'আসর', en: 'Asr', ar: 'العصر' },
  maghrib: { bn: 'মাগরিব', en: 'Maghrib', ar: 'المغرب' },
  isha: { bn: 'এশা', en: 'Isha', ar: 'العشاء' },
};

export const WORKFLOW_LABELS: Record<string, { bn: string; en: string; tone: string }> = {
  draft: { bn: 'খসড়া', en: 'Draft', tone: 'text-[var(--np-text-muted)]' },
  editorial_review: { bn: 'সম্পাদনা পর্যালোচনা', en: 'Editorial Review', tone: 'text-[#8C5A14] dark:text-[#F0C87B]' },
  religious_review: { bn: 'ধর্মীয় পর্যালোচনা', en: 'Religious Review', tone: 'text-[#1E4B7A] dark:text-[#86B9F2]' },
  approved: { bn: 'অনুমোদিত', en: 'Approved', tone: 'text-[var(--np-primary)]' },
  published: { bn: 'প্রকাশিত', en: 'Published', tone: 'text-[var(--np-success)]' },
};
