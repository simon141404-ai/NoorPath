# নূরপথ · NoorPath

A Bengali-first Islamic web platform: Quran reader, hadith, biography (সীরাত), history, duas, prayer tools and a small CMS — built as a hand-rolled SPA with Vite + TypeScript and **no UI framework**.

- **Live:** https://noorpath-eight.vercel.app/
- **Stack:** Vite 8 (Rolldown), TypeScript 7, Tailwind CSS 4, Express (dev/preview server), Firebase (auth/profile), optional PostgreSQL, `jszip` for EPUB export
- **Language:** Bengali (`bn`) and English (`en`) throughout the UI

---

## Features

### Quran
- All 114 surahs with Uthmani text, translation, word-by-word meanings and per-ayah audio
- 27 tafsir editions (local + online) in a full-screen tafsir reader
- Reader toolbar: font size, listen (TTS), bookmark, copy link, share, PDF, EPUB, offline save, focus mode
- Right-hand rail with reading progress and the TTS player; focus mode moves both into a fixed left rail and expands the text column
- Juz/surah navigation, memorisation mode, sajda markers, khatm (30-day) planner

### Hadith, biography and history
- Bukhari / Muslim / others with chapter navigation and full-text reader chrome
- Prophet biographies (`/biography/:slug`) and the 28-chapter Seerah of the Prophet ﷺ (`/seerah`), both using the same reader shell: sticky action toolbar, left column with reading progress + table of contents, right column with the TTS player
- Islamic history timeline and article library

### Worship tools
- Prayer times, Hijri calendar, qibla compass (3D), tasbih counter, zakat calculator
- Wudu / ghusl / tayammum guides, namaz step-by-step guides, janazah and qurbani guides
- Duas (daily, Ramadan, iftar), 99 names of Allah, 30-day productive-life plan

### Platform
- PWA: offline caching, installable, offline reader for saved articles
- Bookmarks, reading history, theme + font-size preferences (localStorage)
- Global search modal, i18n (bn/en), SEO metadata per route, sitemap generation
- Admin CMS at `#noorpath-admin` / 5-tap on the logo, super admin `simon141.404@gmail.com`

---

## UI structure

```
Header (logo · primary nav · search · Aa · account)
└── Left sidebar (prayer countdown, শুনুন / EN toggles, Islamic tools, quick links)
└── Main content area  (w-full, px-4 md:px-6 — no page-level max-width caps)
    └── Reader pages: sticky toolbar → 3 columns
        ├── Left: reading progress + table of contents
        ├── Center: article / surah body
        └── Right: TTS audio panel
```

- **Navbar:** হোম · কুরআন · হাদিস · জীবনী · ইতিহাস · লাইব্রেরি · যোগাযোগ, plus search, `Aa` font-size control and sign-in/profile. Listen and language toggles live in the sidebar.
- **Full-width layout:** the shared `<main>` wrapper and every page/section (hero, prayer grid, lists, calculators, forms) use full available width next to the sidebar.
- **Home:** Verse of the Day and Hadith of the Day sit side by side (`grid-cols-1 lg:grid-cols-2`).
- **Focus mode** (`ফোকাস` in any reader toolbar): hides header, footer, sidebar and secondary menus, keeps the reader toolbar sticky, and for the Quran reader pins progress + audio to a fixed left rail while the text expands to the remaining width. `Esc` exits.

---

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000 (Express + Vite middleware)
```

Production build and local preview:

```bash
npm run build        # outputs dist/
npm start            # serves the production build
```

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build (`dist/`) |
| `npm start` | Serve production build |
| `npm run lint` | Type check (`tsc --noEmit`) |
| `npm test` | Node test runner over `src/**/*.test.ts` |
| `npm run verify` | lint + test + build |
| `npm run sitemap` | Regenerate `public/sitemap.xml` |

### Environment variables

Copy `.env.example` to `.env.local`. All values are optional for local development; the app falls back to public APIs and localStorage.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_QURAN_API_BASE_URL` | client | Quran/tafsir API base (defaults to AlQuran Cloud v1) |
| `VITE_SITE_URL` | client | Canonical URL used for SEO + sitemap |
| `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` | server | Optional PostgreSQL storage |
| `ADMIN_EMAIL`, `ADMIN_PASSCODE` | server | Rotate the super-admin credentials |
| `AUTH_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `SMTP_*` | server | Email delivery for contact/auth flows |

---

## Project structure

```
src/
├── index.ts              # bootstrap, layout shell, route dispatch
├── index.css             # Tailwind entry + design tokens + reader/focus styles
├── components/           # layout (header/nav/sidebar), reader chrome, modals, icons
│   ├── readerChrome.ts   # toolbar, TOC/progress aside, TTS panel, focus mode
│   ├── tafsirModal.ts    # full-width tafsir reader
│   └── ...
├── core/                 # router, store, i18n, TTS, audio, CMS, tafsir, services
├── data/                 # Quran metadata, seerah chapters, biographies, duas
└── pages/                # one module per route (home, quran, seerah, …)
server.ts                 # Express server (dev middleware + production static)
scripts/                  # sitemap builder
```

---

## Testing

```bash
npm test
```

Tests use the built-in Node test runner through `tsx` and cover calculations, storage, tafsir registry/service, CMS config, reader tools, page metadata and more.

---

## Deployment

- Hosted on Vercel (project `noorpath`). Pushing to `main` triggers a production deploy (~2 minutes).
- `vercel.json` rewrites all routes to `index.html` so the client router handles deep links.
- Static assets, manifest and service worker are served from `public/`.

---

## Conventions

- No framework: pages export `{ html, mount }`, where `mount` wires events and returns a cleanup function.
- All user-facing strings go through `t(lang, 'বাংলা', 'English')`; numerals use `localizeNumber()`.
- Escape dynamic content with `escapeHtml()`.
- Reader pages share `ReaderConfig` (`src/components/readerChrome.ts`) so toolbar, TOC, progress, TTS, PDF/EPUB and offline behave identically everywhere.
