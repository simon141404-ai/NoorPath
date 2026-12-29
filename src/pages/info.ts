import { BRAND } from '../constants';
import { t } from '../core/i18n';
import type { Language } from '../types';

export function renderInfoPage(type: 'about' | 'sources' | 'privacy' | 'terms' | 'contact', lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const sections: Record<typeof type, string> = {
    about: `
      <header>
        <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'আমাদের লক্ষ্য', 'Our Mission')}</p>
        <h1 class="text-3xl font-bold mt-1">${t(lang, `${BRAND.nameBn} (${BRAND.nameEn}) সম্পর্কে`, `About ${BRAND.nameEn}`)}</h1>
      </header>
      <div class="np-surface rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[var(--np-text-secondary)] leading-relaxed">
        <p>${t(lang, 'নূরপথ একটি মৌলিক, বিজ্ঞাপনমুক্ত ও বাংলা-প্রথম ইসলামিক শিক্ষা প্ল্যাটফর্ম—যার লক্ষ্য নামাজ, কুরআন, হাদিস, দোয়া ও দৈনন্দিন ইবাদতকে শান্ত, নির্ভরযোগ্য ও সহজপাঠ্য ডিজিটাল অভিজ্ঞতায় উপস্থাপন করা।', 'NoorPath is an original, ad-free, Bengali-first Islamic learning platform built to make Salah, Quran reading, Hadith, Duas, and daily worship tools calm, accessible, and honest about sources.')}</p>
        <p>${t(lang, 'কোনো অযাচাইকৃত ধর্মীয় ফতোয়া বা মনগড়া হাদিস নম্বর প্রকাশ না করা আমাদের মূল নীতি। প্রতিটি পাঠ প্রকাশের আগে সম্পাদকীয় ও আলেম পর্যালোচনার মধ্য দিয়ে যাওয়ার জন্য প্রস্তুত।', 'Our core standard is zero fabricated references: unreviewed religious material is never marked as approved without source citation and scholarly review.')}</p>
      </div>
    `,
    sources: `
      <header>
        <p class="text-xs font-medium text-[var(--np-gold)]">${t(lang, 'স্বচ্ছতা ও লাইসেন্স তথ্য', 'Transparency & Licensing')}</p>
        <h1 class="text-3xl font-bold mt-1">${t(lang, 'উৎস, লাইসেন্স ও ইন্টিগ্রেশন অবস্থা', 'Sources, Licenses & Integration Status')}</h1>
      </header>
      <div class="np-surface rounded-2xl p-6 sm:p-8 space-y-5 text-sm">
        <div class="pb-4 border-b border-[var(--np-border)]">
          <h2 class="font-bold text-base">${t(lang, '১. আল-কুরআন (অফলাইন ও লাইভ অ্যাডাপ্টার)', '1. Al-Quran (Offline & Live Adapter)')}</h2>
          <p class="text-[var(--np-text-secondary)] mt-1">${t(lang, 'সূরা আল-ফাতিহা, আসর, কাওসার, নাসর, ইখলাস, ফালাক ও নাস অফলাইনে সংযুক্ত। বাকি সূরাগুলো ব্যবহারকারীর অনুমতিতে AlQuran Cloud API (quran-uthmani, bn.bengali, en.sahih) থেকে লোড করা যায়। পূর্ণ ১১৪ সূরার বাণিজ্যিক/প্রাতিষ্ঠানিক অফলাইন প্রকাশনার জন্য লাইসেন্সযুক্ত অনুবাদ চুক্তি প্রয়োজন।', 'Surahs 1, 103, 108, 110, 112–114 are bundled offline. Other Surahs load optionally via AlQuran Cloud public API. Formal publishing requires certified translation licensing.')}</p>
        </div>
        <div class="pb-4 border-b border-[var(--np-border)]">
          <h2 class="font-bold text-base">${t(lang, '২. নামাজের সময়সূচি ও কিবলা গণনা (লাইভ লোকাল ইঞ্জিন)', '2. Prayer Times & Qibla (Live Astronomical Math)')}</h2>
          <p class="text-[var(--np-text-secondary)] mt-1">${t(lang, 'সরাসরি ব্রাউজারে জ্যোতির্বিজ্ঞানভিত্তিক সৌর সমীকরণ ও গ্রেট-সার্কেল বিয়ারিং সূত্র ব্যবহার করে গণনা করা হয় এবং ইউনিট টেস্ট দ্বারা যাচাইকৃত। স্থানীয় মসজিদ/ইসলামিক ফাউন্ডেশনের ছাপানো সময়সূচির সাথে সামান্য পার্থক্য হতে পারে।', 'Computed directly on-device using verified solar position and great-circle bearing formulas (unit tested). Confirm against local mosque timetables.')}</p>
        </div>
        <div class="pb-4 border-b border-[var(--np-border)]">
          <h2 class="font-bold text-base">${t(lang, '৩. হাদিস ও দোয়া সংকলন (কিউরেটেড ভিত্তিমূলক ডেটা)', '3. Hadith & Duas (Curated Foundational Subset)')}</h2>
          <p class="text-[var(--np-text-secondary)] mt-1">${t(lang, 'মনগড়া হাদিস নম্বর এড়াতে নির্বাচিত প্রসিদ্ধ বর্ণনা ও সাধারণ সূত্র সংযুক্ত আছে। পূর্ণ সহিহ বুখারি/মুসলিম সংকলন লাইসেন্সযুক্ত ডেটাসেট ও আলেম পর্যালোচনার পর যুক্ত করার জন্য DATABASE_SCHEMA.sql প্রস্তুত রাখা হয়েছে।', 'Selected foundational narrations only—no fabricated edition numbers. Full licensed Hadith databases plug into the included PostgreSQL schema.')}</p>
        </div>
        <div>
          <h2 class="font-bold text-base">${t(lang, '৪. ব্যাকএন্ড ও প্রমাণীকরণ (প্রস্তুত স্কিমা)', '4. Backend Database & Auth (Pending Connection)')}</h2>
          <p class="text-[var(--np-text-secondary)] mt-1">${t(lang, 'বর্তমানে সব বুকমার্ক, তাসবিহ ও অগ্রগতি ব্রাউজারের localStorage-এ সংরক্ষিত হয়। ক্লাউড সিঙ্কের জন্য DATABASE_SCHEMA.sql এবং .env.example প্রদত্ত রয়েছে।', 'Bookmarks, Tasbih, and progress currently persist locally in browser storage. Reference PostgreSQL schema and env template are ready for cloud deployment.')}</p>
        </div>
      </div>
    `,
    privacy: `
      <header>
        <h1 class="text-3xl font-bold">${t(lang, 'গোপনীয়তা নীতি', 'Privacy Policy')}</h1>
      </header>
      <div class="np-surface rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[var(--np-text-secondary)] leading-relaxed">
        <p>${t(lang, 'নূরপথে কোনো বিজ্ঞাপন নেটওয়ার্ক, জুয়া বা অপ্রয়োজনীয় ট্র্যাকার নেই।', 'NoorPath runs without ad networks, behavioral tracking, or inappropriate promotions.')}</p>
        <p>${t(lang, 'অবস্থান (GPS) অনুমতি কেবল আপনি কিবলা বা স্থানীয় নামাজের সময় নির্ণয়ে ক্লিক করলেই চাওয়া হয় এবং আপনার সম্মতি ছাড়া কোনো সার্ভারে পাঠানো হয় না।', 'Location permission is requested only when you tap “Use My GPS” on the Qibla page and is never transmitted to an analytics server.')}</p>
        <p>${t(lang, 'সেটিংস পাতা থেকে আপনি যেকোনো সময় আপনার সকল সংরক্ষিত ডেটা JSON হিসেবে ডাউনলোড বা সম্পূর্ণভাবে মুছে ফেলতে পারেন।', 'You can export or permanently erase all locally stored bookmarks and progress anytime from Settings.')}</p>
      </div>
    `,
    terms: `
      <header>
        <h1 class="text-3xl font-bold">${t(lang, 'ব্যবহারের শর্তাবলি', 'Terms & Conditions')}</h1>
      </header>
      <div class="np-surface rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[var(--np-text-secondary)] leading-relaxed">
        <p>${t(lang, 'নূরপথের সকল শিক্ষামূলক পাঠ ও গণনাকৃত সময়সূচি সাধারণ শিক্ষা ও রেফারেন্সের উদ্দেশ্যে প্রদত্ত।', 'All educational material and calculated schedules on NoorPath are provided for general learning and reference.')}</p>
        <p>${t(lang, 'নামাজের চূড়ান্ত সময়, রোজা-ঈদের চাঁদ দেখা ও জটিল ফিকহি মাসআলার ক্ষেত্রে সর্বদা স্থানীয় মসজিদ ও যোগ্য আলেম/মুফতির পরামর্শ গ্রহণ করুন।', 'Always confirm final prayer timings, moon sighting, and nuanced Fiqh rulings with your local mosque or qualified scholar.')}</p>
        <p>${t(lang, 'প্ল্যাটফর্মটি ব্যক্তিগত ও অবাণিজ্যিক শিক্ষার জন্য উন্মুক্ত।', 'Content is intended for respectful personal and educational use.')}</p>
      </div>
    `,
    contact: `
      <header>
        <h1 class="text-3xl font-bold">${t(lang, 'যোগাযোগ ও মতামত', 'Contact & Feedback')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)] mt-1">${t(lang, 'কোনো বানান, অনুবাদ বা তথ্যগত সংশোধনের জন্য জানান।', 'Report translation corrections, source feedback, or suggestions.')}</p>
      </header>
      <form id="contact-form" class="np-surface rounded-2xl p-6 space-y-4 w-full max-w-full">
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label for="ct-name" class="block text-xs font-semibold mb-1">${t(lang, 'আপনার নাম', 'Your Name')}</label>
            <input id="ct-name" type="text" required class="w-full h-11 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm" />
          </div>
          <div>
            <label for="ct-email" class="block text-xs font-semibold mb-1">${t(lang, 'ইমেইল', 'Email')}</label>
            <input id="ct-email" type="email" required class="w-full h-11 px-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm" />
          </div>
        </div>
        <div>
          <label for="ct-msg" class="block text-xs font-semibold mb-1">${t(lang, 'বার্তা / সংশোধনী', 'Message or Correction')}</label>
          <textarea id="ct-msg" rows="4" required class="w-full p-3 rounded-lg bg-[var(--np-surface)] border border-[var(--np-border)] text-sm"></textarea>
        </div>
        <button type="submit" class="np-btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">${t(lang, 'বার্তা প্রস্তুত করুন', 'Validate & Submit')}</button>
        <div id="ct-status" class="text-xs text-[var(--np-primary)]"></div>
        <p class="text-xs text-[var(--np-text-muted)]">${t(lang, 'দ্রষ্টব্য: এটি ক্লায়েন্ট-সাইড ডেমো ফর্ম। সরাসরি যোগাযোগ: ', 'Note: Client-side preview form (no backend mail relay connected yet). Editorial address: ')} ${BRAND.email}</p>
      </form>
    `,
  };

  const html = `<div class="w-full max-w-full px-4 md:px-6 pt-6 md:pt-8 space-y-6 np-page-enter">${sections[type]}</div>`;
  return {
    html,
    mount(el: HTMLElement) {
      const form = el.querySelector('#contact-form') as HTMLFormElement | null;
      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const status = el.querySelector('#ct-status');
        if (status) {
          status.textContent = t(lang, 'ধন্যবাদ! ফর্ম যাচাই সম্পন্ন হয়েছে (ব্যাকএন্ড ইমেইল সার্ভিস সংযুক্ত হলে বার্তা পাঠানো হবে)।', 'Thank you! Form validation passed (connect a backend mail endpoint to deliver messages).');
        }
        form.reset();
      });
      return () => {};
    },
  };
}
