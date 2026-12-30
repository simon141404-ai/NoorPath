import { BANGLADESH_CITIES, CALC_METHODS } from '../constants';
import { icons } from '../components/icons';
import { openAuthModal } from '../components/authModal';
import { showToast } from '../components/toast';
import { DEFAULT_DARK_PRESET, DEFAULT_LIGHT_PRESET, getPreset } from '../core/themes';
import { t } from '../core/i18n';
import { localizeNumber } from '../core/calculations';
import { clearQuranOfflineCache, getCachedSurahNumbers } from '../core/quranAdapter';
import { decodeProgressCode, encodeProgressCode } from '../core/progressCode';
import {
  exportUserDataJSON,
  getQuranOverallPercent,
  getReadAyahCount,
  getReadingProgressSnapshot,
  getState,
  mergeReadingProgress,
  resetAllLocalData,
  resetQuranProgress,
  updatePrefs,
} from '../core/store';
import type { AdhanVoiceId, AppPreferences, AsrMethod, CalcMethodId, Language } from '../types';
import type { PWAInstallController } from './personal';

const ADHAN_SAMPLES: Record<AdhanVoiceId, { labelBn: string; labelEn: string; url: string }> = {
  'sample-1': { labelBn: 'আজান নমুনা ১', labelEn: 'Adhan sample 1', url: 'https://www.islamcan.com/audio/adhan/azan1.mp3' },
  'sample-2': { labelBn: 'আজান নমুনা ২', labelEn: 'Adhan sample 2', url: 'https://www.islamcan.com/audio/adhan/azan2.mp3' },
  'sample-3': { labelBn: 'আজান নমুনা ৩', labelEn: 'Adhan sample 3', url: 'https://www.islamcan.com/audio/adhan/azan5.mp3' },
};

const AZAN_PRAYERS: Array<{ key: keyof AppPreferences['azanAlerts']; bn: string; en: string }> = [
  { key: 'fajr', bn: 'ফজর', en: 'Fajr' },
  { key: 'dhuhr', bn: 'যোহর', en: 'Dhuhr' },
  { key: 'asr', bn: 'আসর', en: 'Asr' },
  { key: 'maghrib', bn: 'মাগরিব', en: 'Maghrib' },
  { key: 'isha', bn: 'এশা', en: 'Isha' },
];

const SELECT_CLS =
  'h-10 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm text-[var(--np-text)] min-w-[11rem]';

export function renderSettingsPage(lang: Language, pwa: PWAInstallController): { html: string; mount: (el: HTMLElement) => () => void } {
  const { prefs } = getState();
  const readAyahs = getReadAyahCount();
  const overallPercent = getQuranOverallPercent();
  const excusedCount = (prefs.excusedDays ?? []).length;
  const themeChoice = prefs.autoTheme ? 'system' : getPreset(prefs.themePreset).isDark ? 'dark' : 'light';
  const fontChoice = prefs.readerScale >= 110 ? 'large' : prefs.readerScale <= 94 ? 'small' : 'medium';
  const alertsOn = AZAN_PRAYERS.filter((prayer) => prefs.azanAlerts[prayer.key]).length;
  const allAlertsOn = alertsOn === AZAN_PRAYERS.length;

  const seg = (attr: string, value: string, label: string, active: boolean) => `
    <button
      type="button"
      ${attr}="${value}"
      aria-pressed="${active}"
      class="min-h-[38px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
        active
          ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
          : 'bg-[var(--np-surface)] border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-primary)]'
      }"
    >${label}</button>`;

  const row = (title: string, hint: string, control: string) => `
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 py-3.5 border-b border-[var(--np-border)] last:border-0">
      <div class="min-w-0">
        <p class="text-sm font-semibold text-[var(--np-text)]">${title}</p>
        <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${hint}</p>
      </div>
      <div class="shrink-0 flex flex-wrap items-center gap-1.5">${control}</div>
    </div>`;

  const linkRow = (href: string, label: string, last = false) => `
    <a href="${href}" class="flex items-center justify-between gap-3 py-3.5 ${last ? '' : 'border-b border-[var(--np-border)]'} hover:text-[var(--np-primary)] transition-colors">
      <span class="text-sm font-semibold">${label}</span>${icons.chevronRight}
    </a>`;

  const card = (title: string, subtitle: string, body: string) => `
    <section class="np-surface rounded-2xl p-5 sm:p-6">
      <h2 class="text-base font-bold text-[var(--np-text)]">${title}</h2>
      <p class="text-xs text-[var(--np-text-muted)] mt-0.5 mb-1">${subtitle}</p>
      <div>${body}</div>
    </section>`;

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-6 md:pt-8 space-y-6 np-page-enter">
      <header>
        <h1 class="text-3xl font-bold">${t(lang, 'সেটিংস', 'Settings')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] mt-1">
          ${t(
            lang,
            'সব পছন্দ এই ডিভাইসে সংরক্ষিত থাকে — সাইন ইন ছাড়াই, রিফ্রেশ করলেও অপরিবর্তিত।',
            'Every preference is stored on this device — no sign-in required, and it survives a refresh.'
          )}
        </p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div class="space-y-5">
          ${card(
            t(lang, 'অ্যাকাউন্ট', 'Account'),
            t(lang, 'ব্যাকআপ, সিঙ্ক ও স্থানীয় ডেটা', 'Backup, sync and local data'),
            row(
              t(lang, 'সাইন ইন ও ব্যাকআপ সিঙ্ক', 'Sign in · Back up & sync'),
              t(lang, 'পাঠের অগ্রগতি ও বুকমার্ক সব ডিভাইসে নিরাপদ রাখুন।', 'Keep reading progress and bookmarks safe across devices.'),
              `<button type="button" data-open-auth class="np-btn-primary px-3.5 py-2 rounded-lg text-xs font-semibold">${t(lang, 'সাইন ইন', 'Sign in')}</button>`
            ) +
              row(
                t(lang, 'এই ডিভাইসে সংরক্ষিত', 'Saved on this device'),
                t(
                  lang,
                  `${localizeNumber(readAyahs, lang)}টি আয়াত · ${localizeNumber(overallPercent, lang)}% কুরআন · ${localizeNumber(excusedCount, lang)}টি ওজর দিন`,
                  `${readAyahs} ayahs · ${overallPercent}% of the Quran · ${excusedCount} excused days`
                ),
                `<button type="button" id="btn-export-data" class="np-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold">${t(lang, 'এক্সপোর্ট', 'Export')}</button>
                 <button type="button" id="btn-reset-data" class="px-3 py-2 rounded-lg border border-[var(--np-danger)]/40 text-[var(--np-danger)] text-xs font-semibold hover:bg-[var(--np-danger-soft)]">${t(lang, 'রিসেট', 'Reset')}</button>`
              ) +
              `
              <div class="py-3.5 border-t border-[var(--np-border)]">
                <p class="text-sm font-semibold text-[var(--np-text)]">${t(lang, 'কুরআন পাঠ অগ্রগতি', 'Quran reading progress')}</p>
                <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(
                  lang,
                  'সব সূরার % ব্যাজ ও "শেষ পড়া" মুছে নতুন করে শুরু করুন — বুকমার্ক ও নোট থাকবে।',
                  'Clears every surah percentage badge and the resume point. Bookmarks and notes stay.'
                )}</p>
                <button type="button" id="btn-reset-quran-progress"
                  class="mt-2.5 px-3 py-2 rounded-lg border border-[var(--np-danger)]/40 text-[var(--np-danger)] text-xs font-semibold hover:bg-[var(--np-danger-soft)]">
                  ${t(lang, 'পাঠ অগ্রগতি রিসেট', 'Reset reading progress')}
                </button>
                <p data-quran-reset-status class="text-xs mt-2 text-[var(--np-text-muted)]"></p>
              </div>
              <div class="py-3.5">
                <p class="text-sm font-semibold text-[var(--np-text)]">${t(lang, 'অন্য ফোনে অগ্রগতি নিন', 'Carry progress to another phone')}</p>
                <p class="text-xs text-[var(--np-text-muted)] mt-0.5">${t(
                  lang,
                  'কোড কপি করে নতুন ফোনে পেস্ট করুন — সাইন ইন লাগবে না।',
                  'Copy the code here and paste it on the new phone — no sign-in needed.'
                )}</p>
                <div class="mt-2.5 flex flex-wrap gap-2">
                  <button type="button" data-progress-code-make class="np-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold">${t(lang, 'কোড তৈরি করুন', 'Create code')}</button>
                  <button type="button" data-progress-code-copy class="np-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold hidden">${t(lang, 'কপি', 'Copy')}</button>
                </div>
                <textarea data-progress-code-out readonly rows="3"
                  class="hidden mt-2 w-full rounded-lg bg-[var(--np-surface-soft)] border border-[var(--np-border)] px-3 py-2 text-xs font-mono text-[var(--np-text)] break-all"></textarea>
                <div class="mt-2.5 flex flex-col sm:flex-row gap-2">
                  <input data-progress-code-in type="text" autocomplete="off" spellcheck="false"
                    placeholder="${t(lang, 'এখানে কোড পেস্ট করুন', 'Paste a code here')}"
                    class="h-10 flex-1 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-xs font-mono text-[var(--np-text)]" />
                  <button type="button" data-progress-code-apply class="np-btn-primary px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0">${t(lang, 'রিস্টোর করুন', 'Restore')}</button>
                </div>
                <p data-progress-code-status class="text-xs mt-2 text-[var(--np-text-muted)]"></p>
              </div>`
          )}

          ${card(
            t(lang, 'ভাষা ও থিম', 'Language & appearance'),
            t(lang, 'ভাষা, থিম ও অক্ষরের আকার', 'Language, theme and text size'),
            row(
              t(lang, 'ভাষা', 'Language'),
              t(lang, 'পুরো সাইটের ভাষা বদলে যাবে।', 'Switches the language of the whole site.'),
              seg('data-lang', 'bn', 'বাংলা', prefs.language === 'bn') + seg('data-lang', 'en', 'English', prefs.language === 'en')
            ) +
              row(
                t(lang, 'থিম', 'Theme'),
                t(lang, 'লাইট, ডার্ক বা ডিভাইস অনুযায়ী।', 'Light, dark, or follow your device.'),
                seg('data-theme-choice', 'light', t(lang, 'লাইট', 'Light'), themeChoice === 'light') +
                  seg('data-theme-choice', 'dark', t(lang, 'ডার্ক', 'Dark'), themeChoice === 'dark') +
                  seg('data-theme-choice', 'system', t(lang, 'সিস্টেম', 'System'), themeChoice === 'system')
              ) +
              row(
                t(lang, 'অক্ষরের আকার', 'Font size'),
                t(lang, 'কুরআন, হাদিস ও জীবনী পৃষ্ঠায়ও প্রযোজ্য।', 'Applies to Quran, Hadith and biography pages too.'),
                seg('data-fontsize', 'small', t(lang, 'ছোট', 'Small'), fontChoice === 'small') +
                  seg('data-fontsize', 'medium', t(lang, 'মাঝারি', 'Medium'), fontChoice === 'medium') +
                  seg('data-fontsize', 'large', t(lang, 'বড়', 'Large'), fontChoice === 'large')
              ) +
              row(
                t(lang, 'বোনদের জন্য বিশেষ ফিচার', 'Features for sisters'),
                t(lang, 'ইবাদত ট্র্যাকারে ওজর দিন চিহ্নিত করার সুবিধা।', 'Adds an excused-day tracker to the worship card.'),
                `<label class="inline-flex items-center gap-2 cursor-pointer">
                   <input type="checkbox" id="st-sisters" class="sr-only peer" ${prefs.sistersMode ? 'checked' : ''} />
                   <span class="h-6 w-11 rounded-full bg-[var(--np-surface-muted)] peer-checked:bg-[var(--np-primary)] transition-colors relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"></span>
                   <span class="text-xs font-semibold text-[var(--np-text-secondary)]">${prefs.sistersMode ? t(lang, 'চালু', 'On') : t(lang, 'বন্ধ', 'Off')}</span>
                 </label>`
              )
          )}

          ${card(
            t(lang, 'আরও টুলস', 'More on নূরপথ'),
            t(lang, 'প্রতিদিনের কাজে লাগে এমন টুল', 'Everyday tools'),
            linkRow('/dua', t(lang, 'দলিলসহ দোয়া', 'Duas with sources')) +
              linkRow('/calendar', t(lang, 'ইসলামিক ক্যালেন্ডার ও দিবস', 'Islamic events & dates')) +
              linkRow('/zakat', t(lang, 'যাকাত ক্যালকুলেটর', 'Zakat calculator'), true)
          )}

          ${card(
            t(lang, 'সম্পর্কিত', 'About'),
            t(lang, 'যোগাযোগ, তথ্যসূত্র ও গোপনীয়তা', 'Contact, credits and privacy'),
            linkRow('/contact', t(lang, 'যোগাযোগ ও মতামত', 'Contact & feedback')) +
              linkRow('/sources', t(lang, 'তথ্যসূত্র ও ক্রেডিট', 'Credits & sources')) +
              linkRow('/privacy', t(lang, 'গোপনীয়তা নীতি', 'Privacy policy'), true)
          )}
        </div>

        <div class="space-y-5">
          ${card(
            t(lang, 'নামাজের সময়সূচি', 'Prayer times'),
            t(lang, 'লোকেশন, হিসাব পদ্ধতি ও আজান', 'Location, calculation method and adhan'),
            row(
              t(lang, 'শহর / লোকেশন', 'Location'),
              t(lang, 'বদলালে হোমপেজের নামাজের সময় সাথে সাথে আপডেট হবে।', 'Homepage prayer times update instantly.'),
              `<select id="st-city" class="${SELECT_CLS}">
                 ${BANGLADESH_CITIES.map(
                   (city) =>
                     `<option value="${city.id}" ${city.id === prefs.cityId ? 'selected' : ''}>${lang === 'bn' ? `${city.nameBn} - ${city.countryBn}` : `${city.nameEn} - ${city.countryEn}`}</option>`
                 ).join('')}
               </select>`
            ) +
              row(
                t(lang, 'হিসাব পদ্ধতি', 'Calculation method'),
                t(lang, 'ফজর ও ইশার কোণ এই পদ্ধতি অনুযায়ী গণনা হয়।', 'Fajr and Isha angles follow this method.'),
                `<select id="st-method" class="${SELECT_CLS}">
                   ${(Object.keys(CALC_METHODS) as CalcMethodId[])
                     .map(
                       (method) =>
                         `<option value="${method}" ${method === prefs.calcMethod ? 'selected' : ''}>${lang === 'bn' ? CALC_METHODS[method].nameBn : CALC_METHODS[method].nameEn}</option>`
                     )
                     .join('')}
                 </select>`
              ) +
              row(
                t(lang, 'আসর পদ্ধতি', 'Asr method'),
                t(lang, 'হানাফি বা স্ট্যান্ডার্ড ছায়ার হিসাব।', 'Hanafi or standard shadow calculation.'),
                `<select id="st-asr" class="${SELECT_CLS}">
                   <option value="hanafi" ${prefs.asrMethod === 'hanafi' ? 'selected' : ''}>${t(lang, 'হানাফি', 'Hanafi')}</option>
                   <option value="standard" ${prefs.asrMethod === 'standard' ? 'selected' : ''}>${t(lang, 'স্ট্যান্ডার্ড', 'Standard')}</option>
                 </select>`
              ) +
              row(
                t(lang, 'আজান ও অ্যালার্ট', 'Adhan & alerts'),
                t(lang, `চালু আছে ${localizeNumber(alertsOn, lang)}টি ওয়াক্তে`, `On for ${alertsOn} of 5 prayers`),
                `<button type="button" data-azan-all="${allAlertsOn ? 'off' : 'on'}" class="min-h-[38px] px-3 rounded-lg text-xs font-semibold border ${
                  allAlertsOn
                    ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]'
                    : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'
                }">${allAlertsOn ? t(lang, 'সব বন্ধ করুন', 'Turn all off') : t(lang, 'সব চালু করুন', 'Turn all on')}</button>`
              ) +
              `<div class="flex flex-wrap items-center gap-1.5 py-3.5 border-b border-[var(--np-border)]">
                 ${AZAN_PRAYERS.map((prayer) => seg(`data-azan`, prayer.key, lang === 'bn' ? prayer.bn : prayer.en, prefs.azanAlerts[prayer.key])).join('')}
               </div>` +
              row(
                t(lang, 'আজানের সুর (নমুনা)', 'Adhan sample'),
                t(lang, 'নির্বাচিত নমুনা শুনুন — islamcan.com', 'Preview the selected sample — islamcan.com'),
                `<select id="st-adhan-voice" class="${SELECT_CLS}">
                   ${(Object.keys(ADHAN_SAMPLES) as AdhanVoiceId[])
                     .map(
                       (id) =>
                         `<option value="${id}" ${id === prefs.adhanVoice ? 'selected' : ''}>${lang === 'bn' ? ADHAN_SAMPLES[id].labelBn : ADHAN_SAMPLES[id].labelEn}</option>`
                     )
                     .join('')}
                 </select>
                 <button type="button" id="btn-adhan-preview" class="np-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold">${t(lang, 'শুনুন', 'Preview')}</button>`
              ) +
              row(
                t(lang, 'সময়ের ফরম্যাট', 'Time format'),
                t(lang, 'সব সময় ও ঘড়ি সাথে সাথে বদলে যাবে।', 'Updates every clock and prayer time instantly.'),
                seg('data-timeformat', '12h', t(lang, '১২ ঘণ্টা (AM/PM)', '12-hour (AM/PM)'), prefs.timeFormat !== '24h') +
                  seg('data-timeformat', '24h', t(lang, '২৪ ঘণ্টা', '24-hour'), prefs.timeFormat === '24h')
              )
          )}

          ${card(
            t(lang, 'অ্যাপ ইনস্টল ও অফলাইন', 'Install app & offline'),
            t(lang, 'ইন্টারনেট ছাড়াই সংরক্ষিত সূরা ও দোয়া', 'Bundled Surahs and duas without internet'),
            `<div id="pwa-install-slot" class="py-2">
              ${
                pwa.isStandalone()
                  ? `<p class="text-xs text-[var(--np-success)] font-semibold">${t(lang, 'অ্যাপটি ইতিমধ্যেই ইনস্টল করা আছে।', 'NoorPath is running in installed app mode.')}</p>`
                  : pwa.isInstallable()
                    ? `<button type="button" id="btn-pwa-install" class="np-btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">${icons.download} <span>${t(lang, 'নূরপথ অ্যাপ ইনস্টল করুন', 'Install NoorPath App')}</span></button>`
                    : pwa.isIOS()
                      ? `<p class="text-xs text-[var(--np-text-secondary)]">${t(lang, 'iPhone/iPad-এ ইনস্টল করতে: Safari-এর Share বাটনে ট্যাপ করে “Add to Home Screen” নির্বাচন করুন।', 'On iPhone/iPad: tap Share in Safari and select “Add to Home Screen”.')}</p>`
                      : `<p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'আপনার ব্রাউজারের মেনু থেকে “Install App” বা “Add to Home Screen” বেছে নিন।', 'Use your browser menu to install or add NoorPath to your home screen.')}</p>`
              }
            </div>
            <div class="pt-3 border-t border-[var(--np-border)] space-y-2">
              <p class="text-xs text-[var(--np-text-muted)]">
                ${t(
                  lang,
                  `স্থায়ীভাবে সংরক্ষিত সূরা: ১৬টি · অতিরিক্ত ডাউনলোডকৃত: ${localizeNumber(getCachedSurahNumbers().length, lang)}টি।`,
                  `Bundled offline Surahs: 16 · additional cached: ${getCachedSurahNumbers().length}.`
                )}
              </p>
              <button type="button" id="btn-clear-quran-cache" class="np-btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold">${t(lang, 'অতিরিক্ত সূরা ক্যাশ মুছুন', 'Clear downloaded Surah cache')}</button>
            </div>`
          )}

          ${card(
            t(lang, 'সব বিভাগ', 'All modules'),
            t(lang, 'দ্রুত নেভিগেশন', 'Quick navigation'),
            `<div class="grid grid-cols-2 gap-2 pt-2">
               ${[
                 { href: '/course', bn: 'ফিকহ কোর্স', en: 'Fiqh Course' },
                 { href: '/biographies', bn: 'জীবনী (৮৫+)', en: 'Biographies' },
                 { href: '/seerah', bn: 'সীরাতুন নবী (সা.)', en: 'Seerah' },
                 { href: '/history', bn: 'ইসলামের ইতিহাস', en: 'History' },
                 { href: '/library', bn: 'লাইব্রেরি', en: 'Library' },
                 { href: '/prayer-times', bn: 'নামাজের সময়সূচি', en: 'Prayer Times' },
                 { href: '/qibla', bn: 'কিবলা কম্পাস', en: 'Qibla' },
                 { href: '/tasbih', bn: 'ডিজিটাল তাসবিহ', en: 'Tasbih' },
                 { href: '/hadith', bn: 'হাদিস সংকলন', en: 'Hadith' },
                 { href: '/bookmarks', bn: 'বুকমার্ক', en: 'Bookmarks' },
               ]
                 .map(
                   (item) =>
                     `<a href="${item.href}" class="px-3 py-2 rounded-lg border border-[var(--np-border)] text-xs font-medium hover:border-[var(--np-primary)] hover:text-[var(--np-primary)] transition-colors">${lang === 'bn' ? item.bn : item.en}</a>`
                 )
                 .join('')}
             </div>`
          )}
        </div>
      </div>

      <p id="settings-feedback" class="text-xs text-[var(--np-primary)] min-h-[1.25rem]"></p>
      <audio id="np-adhan-preview" preload="none" class="hidden"></audio>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const fb = el.querySelector('#settings-feedback');
      const audio = el.querySelector('#np-adhan-preview') as HTMLAudioElement | null;

      const onClick = (event: Event) => {
        const target = (event.target as HTMLElement | null)?.closest(
          '[data-open-auth],[data-lang],[data-theme-choice],[data-fontsize],[data-timeformat],[data-azan],[data-azan-all]'
        ) as HTMLElement | null;
        if (!target) return;

        if (target.hasAttribute('data-open-auth')) {
          openAuthModal();
          return;
        }
        if (target.dataset.lang) {
          updatePrefs({ language: target.dataset.lang as Language });
          return;
        }
        if (target.dataset.themeChoice) {
          const choice = target.dataset.themeChoice;
          if (choice === 'system') updatePrefs({ autoTheme: true });
          else if (choice === 'dark') updatePrefs({ autoTheme: false, themePreset: DEFAULT_DARK_PRESET });
          else updatePrefs({ autoTheme: false, themePreset: DEFAULT_LIGHT_PRESET });
          return;
        }
        if (target.dataset.fontsize) {
          const scale = target.dataset.fontsize === 'large' ? 115 : target.dataset.fontsize === 'small' ? 90 : 100;
          updatePrefs({ readerScale: scale });
          return;
        }
        if (target.dataset.timeformat) {
          updatePrefs({ timeFormat: target.dataset.timeformat === '24h' ? '24h' : '12h' });
          return;
        }
        if (target.dataset.azanAll) {
          const on = target.dataset.azanAll === 'on';
          updatePrefs({ azanAlerts: { fajr: on, dhuhr: on, asr: on, maghrib: on, isha: on } });
          return;
        }
        if (target.dataset.azan) {
          const key = target.dataset.azan as keyof AppPreferences['azanAlerts'];
          updatePrefs({ azanAlerts: { ...getState().prefs.azanAlerts, [key]: !getState().prefs.azanAlerts[key] } });
        }
      };
      el.addEventListener('click', onClick);

      el.querySelector('#st-city')?.addEventListener('change', (event) =>
        updatePrefs({ cityId: (event.target as HTMLSelectElement).value, customLat: undefined, customLng: undefined })
      );
      el.querySelector('#st-asr')?.addEventListener('change', (event) =>
        updatePrefs({ asrMethod: (event.target as HTMLSelectElement).value as AsrMethod })
      );
      el.querySelector('#st-method')?.addEventListener('change', (event) =>
        updatePrefs({ calcMethod: (event.target as HTMLSelectElement).value as CalcMethodId })
      );
      el.querySelector('#st-sisters')?.addEventListener('change', (event) =>
        updatePrefs({ sistersMode: (event.target as HTMLInputElement).checked })
      );
      el.querySelector('#st-adhan-voice')?.addEventListener('change', (event) =>
        updatePrefs({ adhanVoice: (event.target as HTMLSelectElement).value as AdhanVoiceId })
      );

      const previewBtn = el.querySelector('#btn-adhan-preview') as HTMLButtonElement | null;
      const onPreview = () => {
        if (!audio) return;
        const sample = ADHAN_SAMPLES[getState().prefs.adhanVoice] ?? ADHAN_SAMPLES['sample-1'];
        audio.src = sample.url;
        audio.currentTime = 0;
        void audio.play().catch(() => showToast(t(lang, 'আজানের নমুনা চালানো যায়নি', 'Could not play the adhan sample')));
      };
      previewBtn?.addEventListener('click', onPreview);

      el.querySelector('#btn-pwa-install')?.addEventListener('click', () => pwa.triggerInstall());
      el.querySelector('#btn-export-data')?.addEventListener('click', () => {
        const blob = new Blob([exportUserDataJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'noorpath-local-backup.json';
        anchor.click();
        URL.revokeObjectURL(url);
      });

      let confirmReset = false;
      el.querySelector('#btn-reset-data')?.addEventListener('click', (event) => {
        const btn = event.currentTarget as HTMLButtonElement;
        if (!confirmReset) {
          confirmReset = true;
          btn.textContent = t(lang, 'নিশ্চিত করতে আবার ক্লিক করুন', 'Click again to confirm deletion');
          return;
        }
        resetAllLocalData();
        if (fb) fb.textContent = t(lang, 'সব স্থানীয় ডেটা মুছে ফেলা হয়েছে।', 'All local data cleared.');
      });

      let confirmQuranReset = false;
      el.querySelector('#btn-reset-quran-progress')?.addEventListener('click', (event) => {
        const btn = event.currentTarget as HTMLButtonElement;
        const status = el.querySelector('[data-quran-reset-status]');
        if (!confirmQuranReset) {
          confirmQuranReset = true;
          btn.textContent = t(lang, 'নিশ্চিত করতে আবার চাপুন', 'Press again to confirm');
          return;
        }
        resetQuranProgress();
        confirmQuranReset = false;
        btn.textContent = t(lang, 'পাঠ অগ্রগতি রিসেট', 'Reset reading progress');
        if (status) {
          status.textContent = t(
            lang,
            'সব সূরার পাঠ অগ্রগতি মুছে ফেলা হয়েছে।',
            'All Quran reading progress has been cleared.'
          );
        }
        showToast(t(lang, 'কুরআন পাঠ অগ্রগতি রিসেট হয়েছে।', 'Quran reading progress reset.'));
        window.setTimeout(() => window.location.reload(), 800);
      });

      const codeOut = el.querySelector('[data-progress-code-out]') as HTMLTextAreaElement | null;
      const codeIn = el.querySelector('[data-progress-code-in]') as HTMLInputElement | null;
      const codeCopy = el.querySelector('[data-progress-code-copy]') as HTMLButtonElement | null;
      const codeStatus = el.querySelector('[data-progress-code-status]') as HTMLElement | null;
      const say = (message: string) => {
        if (codeStatus) codeStatus.textContent = message;
      };

      el.querySelector('[data-progress-code-make]')?.addEventListener('click', () => {
        if (!codeOut) return;
        codeOut.value = encodeProgressCode(getReadingProgressSnapshot());
        codeOut.classList.remove('hidden');
        codeCopy?.classList.remove('hidden');
        codeOut.focus();
        codeOut.select();
        say(t(lang, 'কোড তৈরি হয়েছে — কপি করে নতুন ফোনে পেস্ট করুন।', 'Code ready — copy it to the other phone.'));
      });

      codeCopy?.addEventListener('click', () => {
        if (!codeOut?.value) return;
        void navigator.clipboard
          ?.writeText(codeOut.value)
          .then(() => say(t(lang, 'কপি হয়েছে।', 'Copied.')))
          .catch(() => say(t(lang, 'কপি করা যায়নি — কোডটি হাতে সিলেক্ট করে কপি করুন।', 'Copy failed — select the code manually.')));
      });

      el.querySelector('[data-progress-code-apply]')?.addEventListener('click', () => {
        const snapshot = decodeProgressCode(codeIn?.value ?? '');
        if (!snapshot) {
          say(t(lang, 'কোডটি ঠিক নয় — আবার চেষ্টা করুন।', 'That code is not valid — please try again.'));
          return;
        }
        mergeReadingProgress(snapshot);
        say(t(lang, 'অগ্রগতি ফিরে এসেছে।', 'Progress restored.'));
        showToast(t(lang, 'অগ্রগতি সফলভাবে ফিরে এসেছে।', 'Progress restored successfully.'));
        if (codeIn) codeIn.value = '';
        window.setTimeout(() => window.location.reload(), 900);
      });

      el.querySelector('#btn-clear-quran-cache')?.addEventListener('click', () => {
        const removed = clearQuranOfflineCache();
        if (fb) {
          fb.textContent = t(
            lang,
            `${localizeNumber(removed, lang)}টি অতিরিক্ত ডাউনলোডকৃত সূরার ক্যাশ মুছে ফেলা হয়েছে।`,
            `Cleared ${removed} cached Surah(s).`
          );
        }
      });

      return () => {
        el.removeEventListener('click', onClick);
        previewBtn?.removeEventListener('click', onPreview);
        audio?.pause();
      };
    },
  };
}
