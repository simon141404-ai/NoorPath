import { writeFileSync } from 'node:fs';
import { ALL_BIOGRAPHIES } from '../src/core/biographiesService';
import { DUA_CATEGORIES, HADITH_COLLECTIONS } from '../src/data/duaHadithData';
import { QURAN_META } from '../src/data/quranData';

const SITE = 'https://noorpath-eight.vercel.app';
const today = new Date().toISOString().slice(0, 10);

interface Entry {
  path: string;
  priority: string;
  changefreq: string;
}

const entries: Entry[] = [];

function add(path: string, priority: string, changefreq = 'weekly') {
  entries.push({ path, priority, changefreq });
}

add('/', '1.0', 'daily');
add('/biographies', '0.95', 'weekly');
add('/biographies/prophets', '0.9');
add('/biographies/sahaba', '0.9');
add('/biographies/sahabiyat', '0.9');
add('/biographies/scholars', '0.9');
add('/quran', '0.95', 'weekly');
add('/hadith', '0.9');
add('/dua', '0.95', 'weekly');
add('/ruqyah', '0.9', 'monthly');
for (const slug of ['brief', 'evil-eye', 'jinn-sihr', 'waswasah', 'illness']) add(`/ruqyah/${slug}`, '0.8', 'monthly');
add('/seerah', '0.9', 'monthly');
add('/history', '0.85', 'monthly');
add('/library', '0.9', 'weekly');
add('/namaz', '0.9', 'monthly');
add('/wudu', '0.8', 'monthly');
add('/ghusl', '0.75', 'monthly');
add('/tayammum', '0.75', 'monthly');
add('/prayer-times', '0.9', 'daily');
add('/qibla', '0.7', 'monthly');
add('/calendar', '0.8', 'daily');
add('/ramadan', '0.8', 'monthly');
add('/tasbih', '0.7', 'monthly');
add('/zakat', '0.8', 'monthly');
add('/hajj', '0.8', 'monthly');
add('/umrah', '0.75', 'monthly');
add('/names', '0.85', 'monthly');
add('/course', '0.8', 'monthly');
add('/basics', '0.8', 'monthly');
add('/janazah', '0.7', 'monthly');
add('/qurbani', '0.7', 'monthly');
add('/productive-life', '0.75', 'monthly');
add('/about', '0.6', 'yearly');
add('/sources', '0.6', 'yearly');
add('/privacy', '0.4', 'yearly');
add('/terms', '0.4', 'yearly');
add('/contact', '0.5', 'yearly');

ALL_BIOGRAPHIES.forEach((bio) => add(`/biography/${encodeURIComponent(bio.slug)}`, '0.8', 'monthly'));
QURAN_META.forEach((surah) => add(`/quran/${surah.number}`, '0.7', 'monthly'));
DUA_CATEGORIES.forEach((cat) => add(`/dua/${cat.slug}`, '0.7', 'monthly'));
HADITH_COLLECTIONS.forEach((col) => add(`/hadith/${col.slug}`, '0.7', 'monthly'));

const seen = new Set<string>();
const body = entries
  .filter((e) => {
    if (seen.has(e.path)) return false;
    seen.add(e.path);
    return true;
  })
  .map(
    (e) =>
      `  <url>\n    <loc>${SITE}${e.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
  )
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml, 'utf8');
console.log(`sitemap written: ${seen.size} URLs`);
