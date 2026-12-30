import { APP_IMAGES, BANGLADESH_CITIES, CALC_METHODS } from '../constants';
import {
  calculatePrayerTimes,
  formatDuration,
  getNextPrayer,
  gregorianToHijri,
  localizeNumber,
} from '../core/calculations';
import { COURSE_MODULES, getCourseLesson, getOverallCourseProgress } from '../core/courseService';
import { CMS_POST_CATEGORIES, getCmsConfig, type CmsPostCategory } from '../core/cmsStore';
import { escapeHtml, PRAYER_LABELS, t } from '../core/i18n';
import { isSafeUrl } from '../core/sanitize';
import {
  countWorshipProgress,
  getState,
  getWorshipStreakDays,
  isBookmarked,
  toggleBookmark,
  toggleWorshipItem,
  updatePrefs,
} from '../core/store';
import { getOverallQuizStats } from '../data/course/courseQuizzes';
import { ALL_BIOGRAPHIES } from '../core/biographiesService';
import { getAllArticles } from '../core/encyclopediaService';
import { DAILY_HADITH, DUAS } from '../data/duaHadithData';
import { HISTORY_ERAS } from '../data/islamicHistoryData';
import { getBanglaDate } from '../data/islamicCalendarData';
import { DAILY_VERSE } from '../data/quranData';
import { openArticleReader } from '../components/articleReaderModal';
import { mountHomeDashboard, renderHomeDashboard } from '../components/homeDashboard';
import { icons, starDivider } from '../components/icons';
import { copyToClipboard, showToast } from '../components/toast';
import type { DailyWorshipLog, Language } from '../types';

let selectedArticleCat: 'all' | CmsPostCategory = 'all';

export function renderHomePage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const state = getState();
  const city = BANGLADESH_CITIES.find((c) => c.id === state.prefs.cityId) ?? BANGLADESH_CITIES[0];
  const now = new Date();
  const lat = state.prefs.customLat ?? city.lat;
  const lng = state.prefs.customLng ?? city.lng;
  const schedule = calculatePrayerTimes(
    now,
    lat,
    lng,
    city.timezoneOffsetHours,
    state.prefs.calcMethod,
    state.prefs.asrMethod,
    lang,
    state.prefs.prayerOffsets
  );
  const nowMins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const next = getNextPrayer(schedule, nowMins);
  const hijri = gregorianToHijri(now);
  const bangla = getBanglaDate(now);
  const progress = countWorshipProgress(state.worshipLog);
  const streakDays = getWorshipStreakDays(state.worshipHistory, state.worshipLog, now);
  const courseOverall = getOverallCourseProgress(state.courseCompletedIds);
  const quizStats = getOverallQuizStats(state.courseQuizScores);
  const lastCourse = state.courseLastLesson
    ? getCourseLesson(state.courseLastLesson.moduleSlug, state.courseLastLesson.lessonSlug)
    : undefined;
  const resumeHref = lastCourse
    ? `/course/${lastCourse.module.slug}/${lastCourse.lesson.slug}`
    : `/course/${COURSE_MODULES[0].slug}/${COURSE_MODULES[0].lessons[0].slug}`;
  const resumeTitle = lastCourse
    ? lang === 'bn'
      ? lastCourse.lesson.titleBn
      : lastCourse.lesson.titleEn
    : lang === 'bn'
      ? `${COURSE_MODULES[0].titleBn} — ${COURSE_MODULES[0].lessons[0].titleBn}`
      : `${COURSE_MODULES[0].titleEn} — ${COURSE_MODULES[0].lessons[0].titleEn}`;

  const cms = getCmsConfig();
  const cmsLayout = cms.layout;
  const verseCard = cms.dailyCards.verse;
  const hadithCard = cms.dailyCards.hadith;
  const duaCard = cms.dailyCards.dua;
  const publishedPosts = cms.posts.filter((p) => p.status === 'published');
  const filteredPosts =
    selectedArticleCat === 'all'
      ? publishedPosts
      : publishedPosts.filter((p) => p.category === selectedArticleCat);

  const dayOfYear = Math.floor(
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400000
  );
  const fallbackDua = DUAS[dayOfYear % DUAS.length];

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const entry = iso === state.worshipLog.dateISO ? state.worshipLog : state.worshipHistory[iso];
    const p = entry ? countWorshipProgress(entry) : { completed: 0, total: 7, percent: 0 };
    const dayLabel = d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'short' });
    return { iso, dayLabel, completed: p.completed, total: p.total, percent: p.percent, isToday: i === 6 };
  });

  const verseSaved = isBookmarked('ayah', `${DAILY_VERSE.surahNumber}:6`);
  const hadithSaved = isBookmarked('hadith', DAILY_HADITH.id);
  const duaSaved = isBookmarked('dua', fallbackDua.id);
  const isRamadan = hijri.month === 9;

  const gregorianStr = now.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const prayerRows: Array<{ id: keyof typeof PRAYER_LABELS; time: string; isNext: boolean }> = [
    { id: 'fajr', time: schedule.fajr, isNext: next.id === 'fajr' },
    { id: 'sunrise', time: schedule.sunrise, isNext: false },
    { id: 'dhuhr', time: schedule.dhuhr, isNext: next.id === 'dhuhr' },
    { id: 'asr', time: schedule.asr, isNext: next.id === 'asr' },
    { id: 'maghrib', time: schedule.maghrib, isNext: next.id === 'maghrib' },
    { id: 'isha', time: schedule.isha, isNext: next.id === 'isha' },
  ];

  // Requested 8 primary Quick Access cards with distinct icons
  const quickAccessTools = [
    { href: '/seerah', title: t(lang, 'সীরাতুন নবী (সা.)', 'Seerah'), desc: t(lang, '২৮ বিষয়ের জীবনচরিত', 'Prophetic biography'), icon: icons.scroll },
    { href: '/quran', title: t(lang, 'আল-কুরআন', 'Quran'), desc: t(lang, '১১৪ সূরা, ৩০ পারা ও অডিও', '114 Surahs & audio'), icon: icons.book },
    { href: '/namaz', title: t(lang, 'নামাজ শিক্ষা', 'Namaz Guide'), desc: t(lang, 'চিত্রসহ ধাপে ধাপে সালাত', 'Step-by-step Salah'), icon: icons.pray },
    { href: '/wudu', title: t(lang, 'ওযু ও পবিত্রতা', 'Wudu'), desc: t(lang, 'ওযু, গোসল ও তায়াম্মুম', 'Purification rulings'), icon: icons.droplet },
    { href: '/qurbani', title: t(lang, 'কুরবানি ও আকিকা', 'Qurbani'), desc: t(lang, 'পশু, অংশ ও দোয়া', 'Rules & supplications'), icon: icons.calendar },
    { href: '/janazah', title: t(lang, 'জানাজা ও দাফন', 'Janazah'), desc: t(lang, 'গোসল, কাফন ও কবর দোয়া', 'Funeral prayer guide'), icon: icons.hands },
    { href: '/zakat', title: t(lang, 'যাকাত ক্যালকুলেটর', 'Zakat'), desc: t(lang, 'নিসাব, ৮ খাত ও ফিতরা', 'Nisab & due amount'), icon: icons.calculator },
    { href: '/tasbih', title: t(lang, 'ডিজিটাল তাসবিহ', 'Tasbih'), desc: t(lang, 'জিকির গণনা ও লক্ষ্য', 'Interactive dhikr counter'), icon: icons.beads },
  ];

  const worshipItems: Array<{ key: Exclude<keyof DailyWorshipLog, 'dateISO'>; label: string }> = [
    { key: 'fajr', label: t(lang, 'ফজর', 'Fajr') },
    { key: 'dhuhr', label: t(lang, 'যোহর', 'Dhuhr') },
    { key: 'asr', label: t(lang, 'আসর', 'Asr') },
    { key: 'maghrib', label: t(lang, 'মাগরিব', 'Maghrib') },
    { key: 'isha', label: t(lang, 'এশা', 'Isha') },
    { key: 'quranRead', label: t(lang, 'কুরআন তিলাওয়াত', 'Quran Recitation') },
    { key: 'dhikrDone', label: t(lang, 'দৈনিক জিকির', 'Daily Dhikr') },
  ];

  const resumeAyah = state.prefs.lastReadAyah > 1 ? `#ayah-${state.prefs.lastReadAyah}` : '';
  const heroPrimaryHref = isSafeUrl(cmsLayout.heroPrimaryHref) ? cmsLayout.heroPrimaryHref : `/quran/${state.prefs.lastReadSurah}${resumeAyah}`;
  const heroSecondaryHref = isSafeUrl(cmsLayout.heroSecondaryHref) ? cmsLayout.heroSecondaryHref : '/namaz';
  const heroBgMarkup =
    cmsLayout.heroBgStyle === 'emerald'
      ? `<div class="absolute inset-0 bg-gradient-to-br from-[#0B2A1E] via-[#144530] to-[#1D5E41]"></div>`
      : cmsLayout.heroBgStyle === 'midnight'
        ? `<div class="absolute inset-0 bg-gradient-to-br from-[#0A110E] via-[#12221B] to-[#1B3328]"></div>`
        : `<img
            src="${APP_IMAGES.heroMosque}"
            alt="${t(lang, 'ভোরের শান্ত মসজিদ প্রাঙ্গণ', 'Serene mosque courtyard at dawn')}"
            referrerpolicy="no-referrer"
            class="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#081C14]/95 via-[#081C14]/74 to-[#081C14]/56"></div>`;

  const html = `
    <div class="w-full max-w-full px-4 md:px-6 pt-4 sm:pt-5 md:pt-6 space-y-6 sm:space-y-7 np-page-enter">
      <!-- 1. Hero Courtyard Banner + Next Prayer Countdown (Admin Editable) -->
      <section class="relative overflow-hidden rounded-2xl border border-[var(--np-border)] min-h-[260px] md:min-h-[300px] flex items-center bg-gradient-to-br from-[#0C4A3A] via-[#0A3A2D] to-[#072A21] scroll-mt-20">
        ${heroBgMarkup}
        <div class="np-hero-pattern absolute inset-0" aria-hidden="true"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-[#04140F]/80 via-transparent to-[#04140F]/25" aria-hidden="true"></div>

        <div class="relative z-10 w-full p-5 sm:p-7 grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-center">
          <div class="xl:col-span-7 text-[#F7F6F0]">
            <p class="text-xs sm:text-sm text-[#EED9A4] font-medium tracking-wide">
              ${escapeHtml(lang === 'bn' ? cmsLayout.heroGreeting : 'Assalamu Alaikum wa Rahmatullahi wa Barakatuh')}
            </p>
            <h1 class="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.3] text-balance">
              ${escapeHtml(lang === 'bn' ? cmsLayout.heroTitle : 'A calm companion for daily Salah, Quran & reflection')}
            </h1>
            ${
              cmsLayout.heroSubtitle && lang === 'bn'
                ? `<p class="mt-2 text-sm text-[#E4E1D8] max-w-2xl">${escapeHtml(cmsLayout.heroSubtitle)}</p>`
                : ''
            }
            <p class="mt-2.5 text-xs sm:text-sm text-[#E4E1D8] max-w-2xl">
              ${gregorianStr} · ${lang === 'bn' ? bangla.formattedBn : bangla.formattedEn} · ${localizeNumber(hijri.day, lang)} ${lang === 'bn' ? hijri.monthNameBn : hijri.monthNameEn} ${localizeNumber(hijri.year, lang)}
              <span class="text-[#EED9A4]"> (${t(lang, 'হিসাবকৃত', 'Calculated')})</span>
            </p>
            <div class="mt-5 flex flex-wrap items-center gap-3">
              <a href="${escapeHtml(heroPrimaryHref)}" class="px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#0F1714] text-sm font-semibold hover:bg-[#E2C258] transition-colors whitespace-nowrap">
                ${escapeHtml(lang === 'bn' ? cmsLayout.heroPrimaryText : 'Continue Reading Quran')}
              </a>
              <a href="${escapeHtml(heroSecondaryHref)}" class="px-5 py-2.5 rounded-lg border border-[#F7F6F0]/35 text-[#F7F6F0] text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap">
                ${escapeHtml(lang === 'bn' ? cmsLayout.heroSecondaryText : 'Learn Salah')}
              </a>
            </div>
          </div>

          <!-- Next Prayer Countdown Panel -->
          <div class="xl:col-span-5 rounded-2xl p-5 text-[#F7F6F0] bg-white/[0.07] backdrop-blur-md border border-[#D4AF37]/45 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10">
            <div class="flex items-center justify-between gap-2 text-xs text-[#EED9A4]">
              <span>${t(lang, 'পরবর্তী নামাজ', 'Next Prayer')}</span>
              <span class="truncate">${lang === 'bn' ? city.nameBn : city.nameEn} · ${state.prefs.asrMethod === 'hanafi' ? t(lang, 'হানাফি আসর', 'Hanafi Asr') : t(lang, 'স্ট্যান্ডার্ড আসর', 'Standard Asr')}</span>
            </div>
            <div class="mt-2 flex items-baseline justify-between gap-4">
              <div>
                <div class="text-2xl sm:text-3xl font-bold">${lang === 'bn' ? next.nameBn : next.nameEn}</div>
                <div class="text-xs text-[#C7D2CC] mt-0.5 tabular-nums">${next.time} ${next.isTomorrow ? `(${t(lang, 'আগামীকাল', 'Tomorrow')})` : ''}</div>
              </div>
              <div id="home-countdown" class="text-2xl sm:text-3xl font-bold tabular-nums text-[#D4AF37]">
                ${formatDuration(next.remainingSeconds, lang)}
              </div>
            </div>
            <div class="mt-4 pt-3 border-t border-white/15 flex items-center justify-between gap-2 text-xs">
              <a href="/prayer-times" class="text-[#EED9A4] hover:underline font-medium">
                ${t(lang, 'পূর্ণ সময়সূচি ও ক্যালেন্ডার', 'Full schedule & calendar')} →
              </a>
              <span class="text-[#C7D2CC]">${t(lang, 'গণনাকৃত', 'Calculated')}</span>
            </div>
          </div>
        </div>
      </section>

      ${renderHomeDashboard(lang)}

      <!-- 2. Prayer Times Bar (6 Cards + District/City Selector Dropdown) -->
      <section aria-labelledby="today-prayers-heading">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <h2 id="today-prayers-heading" class="text-xl font-bold text-[var(--np-text)]">
              ${t(lang, 'আজকের নামাজের সময়সূচি', 'Today’s Prayer Times')}
            </h2>
            <p class="text-xs text-[var(--np-text-muted)] mt-0.5">
              ${t(lang, CALC_METHODS[state.prefs.calcMethod].nameBn, CALC_METHODS[state.prefs.calcMethod].nameEn)} · ${t(lang, 'স্থানীয় মসজিদের সময়ের সাথে মিলিয়ে নিন', 'Verify with local mosque timetable')}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <label for="home-city-select" class="text-xs font-medium text-[var(--np-text-muted)] whitespace-nowrap">
              ${t(lang, 'জেলা / শহর:', 'District / City:')}
            </label>
            <select
              id="home-city-select"
              data-action="select-city"
              class="min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border-strong)] text-sm font-medium text-[var(--np-text)] focus:border-[var(--np-primary)] transition-colors"
            >
              ${BANGLADESH_CITIES.map(
                (c) => `<option value="${c.id}" ${c.id === city.id ? 'selected' : ''}>${lang === 'bn' ? c.nameBn : c.nameEn}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          ${prayerRows
            .map(
              (row) => `
              <div class="np-card-lift rounded-xl p-4 transition-all ${row.isNext ? 'np-prayer-next bg-[var(--np-primary)] text-[var(--np-primary-text)] border border-[var(--np-primary)]' : 'np-surface text-[var(--np-text)] hover:border-[var(--np-primary)]/60'}">
                <div class="flex items-center justify-between gap-1.5">
                  <span class="text-xs ${row.isNext ? 'opacity-90 font-medium' : 'text-[var(--np-text-muted)]'}">
                    ${lang === 'bn' ? PRAYER_LABELS[row.id].bn : PRAYER_LABELS[row.id].en}${row.isNext ? ` · ${t(lang, 'পরবর্তী', 'Next')}` : ''}
                  </span>
                  <span class="${row.isNext ? 'opacity-85' : row.id === 'fajr' || row.id === 'sunrise' ? 'text-[var(--np-gold)]' : row.id === 'maghrib' || row.id === 'isha' ? 'text-[var(--np-primary)]' : 'text-[var(--np-gold)]'}">
                    ${row.id === 'maghrib' || row.id === 'isha' ? icons.moon : icons.sun}
                  </span>
                </div>
                <div class="mt-1.5 text-lg font-bold tabular-nums">${row.time}</div>
              </div>
            `
            )
            .join('')}
        </div>
      </section>

      ${
        isRamadan
          ? `
      <section class="np-surface rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'পবিত্র রমজান মোবারক', 'Ramadan Mubarak')}</p>
          <h2 class="text-lg font-bold mt-1">${t(lang, 'আজকের সেহরি ও ইফতারের আনুমানিক সময়', 'Today’s Estimated Sehri & Iftar')}</h2>
          <p class="text-sm text-[var(--np-text-secondary)] mt-1 tabular-nums">
            ${t(lang, 'ফজর (সেহরি শেষ)', 'Fajr (End of Sehri)')}: <strong>${schedule.fajr}</strong> · ${t(lang, 'মাগরিব (ইফতার)', 'Maghrib (Iftar)')}: <strong>${schedule.maghrib}</strong>
          </p>
        </div>
        <a href="/ramadan" class="px-4 py-2 rounded-lg np-btn-primary text-sm font-semibold whitespace-nowrap">${t(lang, 'রমজান গাইড', 'Ramadan Guide')}</a>
      </section>
      `
          : ''
      }

      <!-- 3. Daily Verse, Hadith & Dua Cards (RTL Arabic + Transliteration + Translation + Bookmark + Copy Toast) -->
      <section aria-label="${t(lang, 'আজকের আয়াত, হাদিস ও দোয়া', 'Daily Verse, Hadith & Dua')}" class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <!-- Daily Quran Verse Highlight -->
        <article class="np-surface np-subtle-lattice np-card-lift rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-[var(--np-text-muted)]">
              <span class="font-semibold text-[var(--np-gold)]">${t(lang, 'আজকের কুরআনের আয়াত', 'Daily Quran Verse')}</span>
              <span aria-hidden="true"> · </span>
              <span>${escapeHtml(lang === 'bn' ? verseCard.reference : DAILY_VERSE.ayahLabelEn)}</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-copy-card="daily-verse"
                class="min-h-[34px] inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] hover:text-[var(--np-text)] transition-colors whitespace-nowrap"
                aria-label="${t(lang, 'আয়াত কপি করুন', 'Copy verse')}"
              >
                ${icons.copy}
                <span>${t(lang, 'কপি', 'Copy')}</span>
              </button>
              <button
                type="button"
                data-home-bookmark="daily-verse"
                class="min-h-[34px] inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-[var(--np-border)] hover:border-[var(--np-primary)] transition-colors whitespace-nowrap ${verseSaved ? 'text-[var(--np-primary)] bg-[var(--np-primary-soft)] border-[var(--np-primary)]/40' : 'text-[var(--np-text-secondary)]'}"
                aria-label="${t(lang, 'আয়াত সংরক্ষণ করুন', 'Bookmark verse')}"
              >
                ${icons.bookmark(verseSaved)}
                <span>${verseSaved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ করুন', 'Save')}</span>
              </button>
            </div>
          </div>
          <p class="font-arabic np-arabic-gold text-2xl sm:text-[30px] text-[var(--np-text)] text-center my-5 leading-[2]" dir="rtl" lang="ar">
            ${escapeHtml(verseCard.arabic)}
          </p>
          <div class="max-w-2xl mx-auto text-center space-y-1.5">
            <p class="text-sm text-[var(--np-text-muted)]">${escapeHtml(verseCard.transliteration)}</p>
            <p class="text-lg font-medium text-[var(--np-text)]">
              “${escapeHtml(lang === 'bn' ? verseCard.translation : DAILY_VERSE.translationEn)}”
            </p>
          </div>
          <div class="mt-5 text-center">
            <a href="/quran/${DAILY_VERSE.surahNumber}" class="inline-flex items-center gap-1 text-sm font-medium text-[var(--np-primary)] hover:underline">
              ${t(lang, 'সূরাটি পড়ুন', 'Read this Surah')} ${icons.chevronRight}
            </a>
          </div>
        </article>

        <!-- Daily Hadith -->
          <article class="np-surface np-card-lift rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div class="flex items-start justify-between gap-3">
                <div class="text-xs text-[var(--np-text-muted)] min-w-0 leading-relaxed">
                  <span class="font-semibold text-[var(--np-primary)]">${t(lang, 'আজকের হাদিস', 'Daily Hadith')}</span>
                  <span aria-hidden="true"> · </span>
                  <span>${escapeHtml(hadithCard.reference)}</span>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    data-copy-card="daily-hadith"
                    class="min-h-[32px] inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] transition-colors whitespace-nowrap"
                    aria-label="${t(lang, 'হাদিস কপি করুন', 'Copy hadith')}"
                  >
                    ${icons.copy}
                    <span>${t(lang, 'কপি', 'Copy')}</span>
                  </button>
                  <button
                    type="button"
                    data-home-bookmark="daily-hadith"
                    class="min-h-[32px] inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border border-[var(--np-border)] hover:border-[var(--np-primary)] transition-colors whitespace-nowrap ${hadithSaved ? 'text-[var(--np-primary)] bg-[var(--np-primary-soft)] border-[var(--np-primary)]/40' : 'text-[var(--np-text-secondary)]'}"
                    aria-label="${t(lang, 'হাদিস সংরক্ষণ করুন', 'Bookmark hadith')}"
                  >
                    ${icons.bookmark(hadithSaved)}
                    <span>${hadithSaved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ করুন', 'Save')}</span>
                  </button>
                </div>
              </div>
              <p class="font-arabic np-arabic-gold text-2xl sm:text-[26px] text-[var(--np-text)] mt-4 text-right" dir="rtl" lang="ar">${escapeHtml(hadithCard.arabic)}</p>
              <p class="mt-2 text-xs text-[var(--np-text-muted)]">${escapeHtml(hadithCard.transliteration)}</p>
              <p class="mt-2 text-base text-[var(--np-text)] leading-relaxed">
                “${escapeHtml(lang === 'bn' ? hadithCard.translation : DAILY_HADITH.translationEn)}”
              </p>
              <p class="mt-2 text-xs text-[var(--np-text-muted)]">
                ${t(lang, 'মান', 'Grading')}: ${lang === 'bn' ? DAILY_HADITH.gradingBn : DAILY_HADITH.gradingEn}
              </p>
            </div>
            <div class="pt-4 border-t border-[var(--np-border)]">
              <a href="/hadith/bukhari" class="inline-flex items-center gap-1 text-sm font-medium text-[var(--np-primary)] hover:underline">
                ${t(lang, 'হাদিস সংকলন দেখুন', 'Explore Hadith collections')} ${icons.chevronRight}
              </a>
            </div>
          </article>

          <article class="np-surface np-card-lift rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 lg:col-span-2">
            <div>
              <div class="flex items-start justify-between gap-3">
                <div class="text-xs text-[var(--np-text-muted)] min-w-0 leading-relaxed">
                  <span class="font-semibold text-[var(--np-gold)]">${t(lang, 'আজকের দোয়া', 'Daily Dua')}</span>
                  <span aria-hidden="true"> · </span>
                  <span>${escapeHtml(duaCard.reference)}</span>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    data-copy-card="daily-dua"
                    class="min-h-[32px] inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)] transition-colors whitespace-nowrap"
                    aria-label="${t(lang, 'দোয়া কপি করুন', 'Copy dua')}"
                  >
                    ${icons.copy}
                    <span>${t(lang, 'কপি', 'Copy')}</span>
                  </button>
                  <button
                    type="button"
                    data-home-bookmark="daily-dua"
                    class="min-h-[32px] inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border border-[var(--np-border)] hover:border-[var(--np-primary)] transition-colors whitespace-nowrap ${duaSaved ? 'text-[var(--np-primary)] bg-[var(--np-primary-soft)] border-[var(--np-primary)]/40' : 'text-[var(--np-text-secondary)]'}"
                    aria-label="${t(lang, 'দোয়া সংরক্ষণ করুন', 'Bookmark dua')}"
                  >
                    ${icons.bookmark(duaSaved)}
                    <span>${duaSaved ? t(lang, 'সংরক্ষিত', 'Saved') : t(lang, 'সংরক্ষণ করুন', 'Save')}</span>
                  </button>
                </div>
              </div>
              <div class="mt-4 grid gap-4 lg:grid-cols-2 lg:gap-8 items-start">
                <div>
                  <p class="font-arabic np-arabic-gold text-2xl sm:text-[26px] text-[var(--np-text)] text-right leading-[2]" dir="rtl" lang="ar">${escapeHtml(duaCard.arabic)}</p>
                  <p class="mt-2 text-xs text-[var(--np-text-muted)]">${escapeHtml(duaCard.transliteration)}</p>
                </div>
                <p class="text-base text-[var(--np-text)] leading-relaxed">
                  “${escapeHtml(lang === 'bn' ? duaCard.translation : fallbackDua.meaningEn)}”
                </p>
              </div>
            </div>
            <div class="pt-4 border-t border-[var(--np-border)] flex items-center justify-between gap-2 text-sm">
              <span class="text-xs text-[var(--np-text-muted)] truncate">${escapeHtml(lang === 'bn' ? duaCard.title || fallbackDua.titleBn : fallbackDua.titleEn)}</span>
              <a href="/dua" class="inline-flex items-center gap-1 font-medium text-[var(--np-primary)] hover:underline whitespace-nowrap shrink-0">
                ${t(lang, 'সব দোয়া', 'All Duas')} ${icons.chevronRight}
              </a>
            </div>
          </article>
      </section>

      ${starDivider()}

      <!-- Start-here pathway: gives first-time visitors a concrete next step -->
      <section aria-labelledby="start-here-heading" class="np-surface rounded-2xl p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="start-here-heading" class="text-xl font-bold text-[var(--np-text)]">
              ${t(lang, 'নতুন শুরু করছেন? এই চার ধাপে এগিয়ে যান', 'New here? Take these four steps')}
            </h2>
            <p class="text-xs text-[var(--np-text-muted)] mt-1">
              ${t(lang, 'প্রতিটি ধাপে সময় দেওয়া আছে — দিনে ১০ মিনিটই যথেষ্ট।', 'Each step shows its time cost — ten minutes a day is enough.')}
            </p>
          </div>
          <a href="/course" class="text-xs font-semibold text-[var(--np-primary)] hover:underline whitespace-nowrap">
            ${t(lang, 'সম্পূর্ণ কোর্স সূচি', 'Full course outline')} →
          </a>
        </div>
        <ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          ${[
            { n: 1, href: '/namaz', title: t(lang, 'নামাজ শিখুন', 'Learn Salah'), desc: t(lang, 'ধাপে ধাপে ওয়াক্ত, রাকাত ও সিজদা', 'Step-by-step prayer, rakats and sujud'), time: t(lang, '৭ মিনিট', '7 min') },
            { n: 2, href: '/quran', title: t(lang, 'কুরআন পড়ুন', 'Read the Qur’an'), desc: t(lang, 'শব্দে শব্দে অর্থ ও অডিও তিলাওয়াত', 'Word-by-word meaning and audio'), time: t(lang, '৫ মিনিট', '5 min') },
            { n: 3, href: '/dua', title: t(lang, 'দোয়া মুখস্থ করুন', 'Memorise a dua'), desc: t(lang, 'সকাল-সন্ধ্যা ও দৈনন্দিন দোয়া', 'Morning, evening and daily duas'), time: t(lang, '৩ মিনিট', '3 min') },
            { n: 4, href: '/seerah', title: t(lang, 'সীরাত পড়ুন', 'Read the Seerah'), desc: t(lang, 'নবী (সা.)-এর জীবন ও চরিত্র', 'The Prophet’s life and character'), time: t(lang, '১০ মিনিট', '10 min') },
          ]
            .map(
              (step) => `<li>
                <a href="${step.href}" class="group flex h-full items-start gap-3 rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)]/60 p-3.5 hover:border-[var(--np-primary)] transition-colors">
                  <span class="h-7 w-7 shrink-0 rounded-full bg-[var(--np-primary)] text-white text-xs font-bold flex items-center justify-center tabular-nums">${localizeNumber(step.n, lang)}</span>
                  <span class="min-w-0">
                    <span class="block text-sm font-semibold text-[var(--np-text)] group-hover:text-[var(--np-primary)] transition-colors">${step.title}</span>
                    <span class="block text-[11px] text-[var(--np-text-muted)] mt-0.5 leading-relaxed">${step.desc}</span>
                    <span class="block text-[10px] font-semibold text-[var(--np-gold)] mt-1">${step.time}</span>
                  </span>
                </a>
              </li>`
            )
            .join('')}
        </ol>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[var(--np-border)] text-[11px] text-[var(--np-text-muted)]">
          <span>${t(lang, 'গ্রন্থাগারে যা আছে:', 'Inside the library:')}</span>
          <a href="/dua" class="font-semibold text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">${localizeNumber(DUAS.length, lang)} ${t(lang, 'দোয়া', 'duas')}</a>
          <a href="/biographies" class="font-semibold text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">${localizeNumber(ALL_BIOGRAPHIES.length, lang)} ${t(lang, 'জীবনী', 'biographies')}</a>
          <a href="/history" class="font-semibold text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">${localizeNumber(HISTORY_ERAS.length, lang)} ${t(lang, 'ঐতিহাসিক যুগ', 'historical eras')}</a>
          <a href="/library" class="font-semibold text-[var(--np-text-secondary)] hover:text-[var(--np-primary)]">${localizeNumber(getAllArticles().length, lang)} ${t(lang, 'গবেষণা প্রবন্ধ', 'research monographs')}</a>
        </div>
      </section>

      <!-- 4. Quick Access Grid (8 Core Modules: Seerah, Quran, Namaz Guide, Wudu, Qurbani, Janazah, Zakat, Tasbih) -->
      <section aria-labelledby="quick-access-heading">
        <div class="flex flex-wrap items-end justify-between gap-3 mb-5">
          <div>
            <h2 id="quick-access-heading" class="text-xl font-bold text-[var(--np-text)]">
              ${t(lang, 'দ্রুত প্রবেশ', 'Quick Access')}
            </h2>
            <p class="text-xs text-[var(--np-text-muted)] mt-0.5">
              ${t(lang, 'প্রয়োজনীয় ইসলামিক গাইড ও ইবাদত টুলসে এক ক্লিকে যান', 'Jump straight into core learning guides and daily tools')}
            </p>
          </div>
          <a href="/course" class="text-sm font-medium text-[var(--np-primary)] hover:underline whitespace-nowrap">
            ${t(lang, '৭-মডিউল ফিকহ কোর্স', '7-Module Fiqh Course')} →
          </a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${quickAccessTools
            .map(
              (item) => `
              <a href="${item.href}" class="group np-surface np-card-lift rounded-xl p-5 flex items-start gap-3.5 border border-transparent hover:border-[var(--np-gold)]/60">
                <div class="h-11 w-11 rounded-xl bg-gradient-to-br from-[var(--np-primary-soft)] to-[var(--np-gold-soft)] text-[var(--np-primary)] flex items-center justify-center shrink-0 ring-1 ring-[var(--np-gold)]/25 group-hover:scale-105 transition-transform">
                  ${item.icon}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="font-semibold text-[var(--np-text)] group-hover:text-[var(--np-primary)] transition-colors">${item.title}</div>
                  <div class="text-xs text-[var(--np-text-muted)] mt-0.5">${item.desc}</div>
                </div>
                <span class="shrink-0 text-[var(--np-gold)] opacity-0 group-hover:opacity-100 transition-opacity mt-1">${icons.chevronRight}</span>
              </a>
            `
            )
            .join('')}
        </div>
      </section>

      <!-- Compact Hanafi Course Resume + Quizzes + Visual Poster Strip -->
      <section class="np-surface rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div class="space-y-1.5 min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="font-semibold text-[var(--np-primary)]">${t(lang, 'হানাফি ফিকহ কোর্স', 'Hanafi Fiqh Course')}</span>
            <span class="text-[var(--np-text-muted)]" aria-hidden="true">·</span>
            <span class="text-[var(--np-text-muted)] tabular-nums">${localizeNumber(courseOverall.completed, lang)}/${localizeNumber(courseOverall.total, lang)} (${localizeNumber(courseOverall.percent, lang)}%)</span>
            <span class="text-[var(--np-text-muted)]" aria-hidden="true">·</span>
            <span class="text-[var(--np-gold)] font-medium tabular-nums">${t(lang, `কুইজ উত্তীর্ণ: ${localizeNumber(quizStats.modulesPassed, lang)}/${localizeNumber(quizStats.totalModules, lang)}`, `Quizzes: ${quizStats.modulesPassed}/${quizStats.totalModules}`)}</span>
          </div>
          <h3 class="text-base sm:text-lg font-bold text-[var(--np-text)] leading-snug">
            ${escapeHtml(resumeTitle)}
          </h3>
          <div class="h-1.5 max-w-md rounded-full bg-[var(--np-surface-muted)] overflow-hidden">
            <div class="h-full bg-[var(--np-primary)] transition-all duration-300" style="width:${courseOverall.percent}%"></div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <a href="${resumeHref}" class="np-btn-primary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap">
            ${lastCourse ? t(lang, 'পাঠ চালিয়ে যান →', 'Continue Lesson →') : t(lang, 'মডিউল ১ শুরু →', 'Start Module 1 →')}
          </a>
          <a href="/course/kalima-iman/quiz" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap">
            ${t(lang, 'কুইজ দিন', 'Take Quiz')}
          </a>
          <a href="/course/poster" class="np-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap">
            ${t(lang, 'নামাজ পোস্টার', 'Salah Poster')}
          </a>
        </div>
      </section>

      <!-- Editorial Visual Guides Split -->
      <section class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <a href="/namaz" class="group relative overflow-hidden rounded-2xl border border-[var(--np-border)] min-h-[220px] flex items-end bg-[#0E2E21]">
          <img src="${APP_IMAGES.namazArch}" alt="${t(lang, 'শান্ত নামাজের ঘর ও খিলান', 'Minimalist prayer hall with geometric arches')}" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#081C14]/92 via-[#081C14]/42 to-transparent"></div>
          <div class="relative z-10 p-6 text-[#F7F6F0]">
            <p class="text-xs text-[#EED9A4]">${t(lang, 'ধাপে ধাপে শিক্ষা', 'Structured Learning')}</p>
            <h3 class="text-xl font-bold mt-1">${t(lang, 'পাঁচ ওয়াক্ত নামাজ ও পবিত্রতা গাইড', 'Five Daily Prayers & Purification')}</h3>
          </div>
        </a>
        <a href="/quran" class="group relative overflow-hidden rounded-2xl border border-[var(--np-border)] min-h-[220px] flex items-end bg-[#0E2E21]">
          <img src="${APP_IMAGES.quranDesk}" alt="${t(lang, 'কুরআন ও রেহাল ডেস্ক', 'Quran volume, wooden rehal stand and amber tasbih')}" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#081C14]/92 via-[#081C14]/42 to-transparent"></div>
          <div class="relative z-10 p-6 text-[#F7F6F0]">
            <p class="text-xs text-[#EED9A4]">${t(lang, 'আরবি, বাংলা ও ইংরেজি', 'Arabic, Bengali & English')}</p>
            <h3 class="text-xl font-bold mt-1">${t(lang, 'আল-কুরআন পাঠক ও বুকমার্ক', 'Quran Reader & Audio Controls')}</h3>
          </div>
        </a>
      </section>

      <!-- Category-Filterable CMS Articles Grid (Distraction-Free Reader Modal) -->
      <section aria-labelledby="cms-articles-heading" class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 id="cms-articles-heading" class="text-xl font-bold text-[var(--np-text)]">
              ${t(lang, 'নির্বাচিত প্রবন্ধ ও গবেষণা', 'Featured Articles & Essays')}
            </h2>
            <p class="text-xs text-[var(--np-text-muted)] mt-0.5">
              ${t(lang, 'ক্যাটাগরি অনুযায়ী ফিল্টার করে ঝামেলাহীন পাঠক মোডে পড়ুন', 'Filter by category and read in distraction-free mode')}
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="${t(lang, 'প্রবন্ধের বিভাগ', 'Article categories')}">
            <button type="button" data-article-cat="all" class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${selectedArticleCat === 'all' ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'}">
              ${t(lang, 'সব', 'All')}
            </button>
            ${CMS_POST_CATEGORIES.map(
              (cat) => `<button type="button" data-article-cat="${cat}" class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${selectedArticleCat === cat ? 'bg-[var(--np-primary)] text-[var(--np-primary-text)] border-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:border-[var(--np-primary)]'}">${cat}</button>`
            ).join('')}
          </div>
        </div>
        ${
          filteredPosts.length === 0
            ? `<div class="np-surface rounded-2xl p-8 text-center text-sm text-[var(--np-text-muted)]">${t(lang, 'এই বিভাগে কোনো প্রকাশিত প্রবন্ধ এখনো নেই।', 'No published articles in this category yet.')}</div>`
            : `<div class="grid grid-cols-1 ${filteredPosts.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'} gap-5">
                ${filteredPosts
                  .map((post) => {
                    const safeCover = isSafeUrl(post.coverUrl) ? post.coverUrl : '';
                    return `
                    <article class="np-surface rounded-2xl overflow-hidden flex flex-col hover:border-[var(--np-primary)] transition-colors group">
                      ${safeCover ? `<img src="${escapeHtml(safeCover)}" alt="${escapeHtml(post.title)}" referrerpolicy="no-referrer" class="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform duration-300" />` : ''}
                      <div class="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div class="space-y-1.5">
                          <div class="flex items-center justify-between gap-2 text-[11px]">
                            <span class="font-semibold text-[var(--np-primary)]">${escapeHtml(post.category)}</span>
                            <span class="text-[var(--np-text-muted)]">${escapeHtml(post.updatedAt)}</span>
                          </div>
                          <h3 class="text-base font-bold text-[var(--np-text)] leading-snug line-clamp-2">${escapeHtml(post.title)}</h3>
                          <p class="text-xs text-[var(--np-text-secondary)] leading-relaxed line-clamp-3">${escapeHtml(post.summary)}</p>
                        </div>
                        <button type="button" data-open-post="${escapeHtml(post.id)}" class="self-start text-xs font-semibold text-[var(--np-primary)] hover:underline inline-flex items-center gap-1">
                          ${t(lang, 'সম্পূর্ণ পড়ুন', 'Read Article')} ${icons.chevronRight}
                        </button>
                      </div>
                    </article>`;
                  })
                  .join('')}
              </div>`
        }
      </section>

      <!-- 5. Working Daily Ibadah Tracker + Recently Visited -->
      <section id="daily-tracker" class="grid grid-cols-1 xl:grid-cols-12 gap-6 scroll-mt-24">
        <div class="xl:col-span-7 np-surface rounded-2xl p-6">
          <div class="flex items-center justify-between gap-4">
            <div>
              <h2 class="text-lg font-bold text-[var(--np-text)]">${t(lang, 'আজকের ইবাদত ট্র্যাকার', 'Daily Ibadah Tracker')}</h2>
              <p class="text-xs text-[var(--np-text-muted)] mt-0.5">
                ${t(
                  lang,
                  `টানা ধারাবাহিকতা: ${localizeNumber(streakDays, lang)} দিন · আপনার ব্রাউজারে স্বয়ংক্রিয়ভাবে সংরক্ষিত।`,
                  `Active streak: ${streakDays} day(s) · Auto-saved privately on this device.`
                )}
              </p>
            </div>
            <div class="text-right tabular-nums">
              <div class="text-2xl font-bold text-[var(--np-primary)]">${localizeNumber(progress.percent, lang)}%</div>
              <div class="text-xs text-[var(--np-text-muted)]">${localizeNumber(progress.completed, lang)}/${localizeNumber(progress.total, lang)}</div>
            </div>
          </div>
          <div class="mt-4 h-2.5 w-full rounded-full bg-[var(--np-surface-muted)] overflow-hidden" role="progressbar" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100">
            <div class="h-full bg-[var(--np-primary)] transition-all duration-300" style="width:${progress.percent}%"></div>
          </div>
          <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            ${worshipItems
              .map((w) => {
                const checked = state.worshipLog[w.key];
                return `<label class="cursor-pointer min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium border flex items-center gap-2.5 transition-colors ${checked ? 'bg-[var(--np-primary-soft)] border-[var(--np-primary)] text-[var(--np-primary)]' : 'border-[var(--np-border)] text-[var(--np-text-secondary)] hover:bg-[var(--np-surface-soft)]'}">
                  <input type="checkbox" data-worship="${w.key}" ${checked ? 'checked' : ''} class="sr-only" />
                  <span class="h-4 w-4 rounded border flex items-center justify-center shrink-0 ${checked ? 'bg-[var(--np-primary)] border-[var(--np-primary)] text-[var(--np-primary-text)]' : 'border-[var(--np-border-strong)]'}">${checked ? icons.check : ''}</span>
                  <span class="leading-tight">${w.label}</span>
                </label>`;
              })
              .join('')}
          </div>
          <div class="mt-5 pt-4 border-t border-[var(--np-border)]">
            <div class="flex items-center justify-between gap-2 text-xs text-[var(--np-text-muted)] mb-2.5">
              <span class="font-medium">${t(lang, 'গত ৭ দিনের ধারাবাহিকতা', 'Last 7 Days')}</span>
              <span class="tabular-nums">${t(lang, 'সবুজ = ৭/৭ · সোনালি = আংশিক', 'Green = 7/7 · Gold = partial')}</span>
            </div>
            <div class="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
              ${last7Days
                .map(
                  (d) => `
                  <div class="rounded-lg py-2 px-0.5 border ${d.isToday ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]/50' : 'border-[var(--np-border)] bg-[var(--np-surface-soft)]'}">
                    <div class="text-[10px] sm:text-[11px] font-medium truncate ${d.isToday ? 'text-[var(--np-primary)]' : 'text-[var(--np-text-secondary)]'}">${escapeHtml(d.dayLabel)}</div>
                    <div class="mt-0.5 text-[11px] sm:text-xs font-bold tabular-nums ${d.completed === 7 ? 'text-[var(--np-success)]' : d.completed > 0 ? 'text-[var(--np-gold)]' : 'text-[var(--np-text-muted)]'}">
                      ${localizeNumber(d.completed, lang)}/${localizeNumber(d.total, lang)}
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="xl:col-span-5 np-surface rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <h2 class="text-lg font-bold text-[var(--np-text)]">${t(lang, 'সম্প্রতি পরিদর্শিত পাঠ', 'Recently Visited')}</h2>
              <a href="/bookmarks" class="text-xs font-medium text-[var(--np-primary)] hover:underline">${t(lang, 'বুকমার্ক', 'Bookmarks')}</a>
            </div>
            ${
              state.recentVisits.length === 0
                ? `<p class="text-sm text-[var(--np-text-muted)] py-4">${t(lang, 'নামাজ, কুরআন বা দোয়া পাতা পরিদর্শন করলে সেগুলো এখানে দেখাবে।', 'Lessons and Surahs you visit will appear here for quick return.')}</p>`
                : `<ul class="divide-y divide-[var(--np-border)]">
                    ${state.recentVisits
                      .slice(0, 5)
                      .map(
                        (v) => `<li><a href="${v.route}" class="py-3 flex items-center justify-between gap-3 text-sm hover:text-[var(--np-primary)] transition-colors">
                          <span class="truncate font-medium">${lang === 'bn' ? v.titleBn : v.titleEn}</span>
                          <span class="text-[var(--np-text-muted)] shrink-0">${icons.chevronRight}</span>
                        </a></li>`
                      )
                      .join('')}
                  </ul>`
            }
          </div>
          <div class="pt-4 border-t border-[var(--np-border)] space-y-2.5">
            <p class="text-[11px] font-semibold text-[var(--np-text-muted)]">${t(lang, 'আরও বিভাগ ও গাইড', 'More Sections & Guides')}</p>
            <div class="grid grid-cols-2 gap-2">
              <a href="/biographies/prophets" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, 'নবী-রাসুলদের জীবনী', 'Prophets')}
              </a>
              <a href="/biographies/sahaba" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, 'সাহাবা ও মনীষীগণ', 'Sahaba & Imams')}
              </a>
              <a href="/basics" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, '৬ কালেমা ও ঈমান', '6 Kalimas & Iman')}
              </a>
              <a href="/quran/guide" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, 'কুরআন গাইড ও তাফসির', 'Quran Guide')}
              </a>
              <a href="/history" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, 'ইসলামের ইতিহাস', 'Islamic History')}
              </a>
              <a href="/library" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, 'গবেষণা লাইব্রেরি', 'Research Library')}
              </a>
              <a href="/calendar" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, 'বাংলা ও হিজরি ক্যালেন্ডার', 'Hijri Calendar')}
              </a>
              <a href="/qibla" class="rounded-lg p-2.5 bg-[var(--np-surface-soft)] hover:bg-[var(--np-primary-soft)] transition-colors text-xs font-semibold text-[var(--np-text)] hover:text-[var(--np-primary)] truncate">
                ${t(lang, 'কিবলা কম্পাস', 'Qibla Compass')}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      const countdownEl = el.querySelector('#home-countdown');
      const timer = window.setInterval(() => {
        if (!countdownEl) return;
        const current = new Date();
        const mins = current.getHours() * 60 + current.getMinutes() + current.getSeconds() / 60;
        const nx = getNextPrayer(schedule, mins);
        countdownEl.textContent = formatDuration(nx.remainingSeconds, getState().prefs.language);
      }, 1000);

      const disposeDashboard = mountHomeDashboard(el, getState().prefs.language);

      const citySelect = el.querySelector('#home-city-select') as HTMLSelectElement | null;
      const onCityChange = () => {
        if (!citySelect) return;
        updatePrefs({ cityId: citySelect.value, customLat: undefined, customLng: undefined });
        const picked = BANGLADESH_CITIES.find((c) => c.id === citySelect.value);
        if (picked) {
          const curLang = getState().prefs.language;
          showToast(
            curLang === 'bn'
              ? `নামাজের সময়সূচি ${picked.nameBn}-এর জন্য হালনাগাদ হয়েছে`
              : `Prayer times updated for ${picked.nameEn}`
          );
        }
      };
      citySelect?.addEventListener('change', onCityChange);

      const onChange = (e: Event) => {
        const input = e.target as HTMLInputElement | null;
        if (input && input.matches('input[type="checkbox"][data-worship]')) {
          const key = input.dataset.worship as Exclude<keyof DailyWorshipLog, 'dateISO'>;
          toggleWorshipItem(key);
        }
      };
      el.addEventListener('change', onChange);

      const onClick = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;

        const catBtn = target.closest('[data-article-cat]') as HTMLElement | null;
        if (catBtn?.dataset.articleCat) {
          selectedArticleCat = catBtn.dataset.articleCat as 'all' | CmsPostCategory;
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }

        const postBtn = target.closest('[data-open-post]') as HTMLElement | null;
        if (postBtn?.dataset.openPost) {
          const found = publishedPosts.find((p) => p.id === postBtn.dataset.openPost);
          if (found) openArticleReader(found);
          return;
        }

        const curLang = getState().prefs.language;
        const bmBtn = target.closest('[data-home-bookmark]') as HTMLElement | null;
        if (bmBtn) {
          const which = bmBtn.dataset.homeBookmark;
          if (which === 'daily-verse') {
            const added = toggleBookmark({
              type: 'ayah',
              key: `${DAILY_VERSE.surahNumber}:6`,
              titleBn: verseCard.reference,
              titleEn: DAILY_VERSE.ayahLabelEn,
              subtitle: verseCard.translation,
              route: `/quran/${DAILY_VERSE.surahNumber}`,
            });
            showToast(added ? t(curLang, 'আয়াত সংরক্ষিত হয়েছে', 'Verse saved to bookmarks') : t(curLang, 'বুকমার্ক থেকে সরানো হয়েছে', 'Removed from bookmarks'));
          } else if (which === 'daily-hadith') {
            const added = toggleBookmark({
              type: 'hadith',
              key: DAILY_HADITH.id,
              titleBn: DAILY_HADITH.bookBn,
              titleEn: DAILY_HADITH.bookEn,
              subtitle: hadithCard.translation,
              route: `/hadith/${DAILY_HADITH.collection}`,
            });
            showToast(added ? t(curLang, 'হাদিস সংরক্ষিত হয়েছে', 'Hadith saved to bookmarks') : t(curLang, 'বুকমার্ক থেকে সরানো হয়েছে', 'Removed from bookmarks'));
          } else if (which === 'daily-dua') {
            const added = toggleBookmark({
              type: 'dua',
              key: fallbackDua.id,
              titleBn: duaCard.title || fallbackDua.titleBn,
              titleEn: fallbackDua.titleEn,
              subtitle: duaCard.translation,
              route: `/dua/${fallbackDua.category}`,
            });
            showToast(added ? t(curLang, 'দোয়া সংরক্ষিত হয়েছে', 'Dua saved to bookmarks') : t(curLang, 'বুকমার্ক থেকে সরানো হয়েছে', 'Removed from bookmarks'));
          }
          return;
        }

        const copyBtn = target.closest('[data-copy-card]') as HTMLElement | null;
        if (copyBtn) {
          const which = copyBtn.dataset.copyCard;
          if (which === 'daily-verse') {
            const payload = `${verseCard.arabic}\n${verseCard.transliteration}\n“${verseCard.translation}”\n— ${verseCard.reference}`;
            void copyToClipboard(payload, t(curLang, 'আয়াত কপি হয়েছে', 'Verse copied to clipboard'), t(curLang, 'কপি করা যায়নি', 'Could not copy'));
          } else if (which === 'daily-hadith') {
            const payload = `${hadithCard.arabic}\n${hadithCard.transliteration}\n“${hadithCard.translation}”\n— ${hadithCard.reference}`;
            void copyToClipboard(payload, t(curLang, 'হাদিস কপি হয়েছে', 'Hadith copied to clipboard'), t(curLang, 'কপি করা যায়নি', 'Could not copy'));
          } else if (which === 'daily-dua') {
            const payload = `${duaCard.arabic}\n${duaCard.transliteration}\n“${duaCard.translation}”\n— ${duaCard.reference}`;
            void copyToClipboard(payload, t(curLang, 'দোয়া কপি হয়েছে', 'Dua copied to clipboard'), t(curLang, 'কপি করা যায়নি', 'Could not copy'));
          }
        }
      };
      el.addEventListener('click', onClick);

      return () => {
        disposeDashboard();
        clearInterval(timer);
        citySelect?.removeEventListener('change', onCityChange);
        el.removeEventListener('change', onChange);
        el.removeEventListener('click', onClick);
      };
    },
  };
}
