import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getState } from '../core/store';
import type { Language } from '../types';
import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { DHAKA_MOSQUE_SEED } from '../data/mosqueSeed';
import { fetchMosques, haversineKm, MosqueAbortError, type Mosque } from '../core/mosqueApi';
import { createMosqueMap, type MosqueMap } from '../components/mosqueMap';

export type { Mosque };

const DHAKA: [number, number] = [90.4074, 23.7104];
const SEED_MERGE_KM = 0.12;
const MAX_MAP_PINS = 80;

type MosqueRow = Mosque & { source: 'osm' | 'seed' };

const GENERIC_NAMES = new Set(['মসজিদ', 'mosque', 'masjid', 'jame mosque', 'jame masjid']);

function isGenericListing(mosque: Mosque): boolean {
  return GENERIC_NAMES.has(mosque.name.trim().toLowerCase()) && !mosque.address;
}

function formatKm(km: number, lang: Language): string {
  const value = km < 10 ? km.toFixed(1) : String(Math.round(km));
  return `${localizeNumber(value, lang)} ${t(lang, 'কি.মি.', 'km')}`;
}

function directionsUrl(mosque: Mosque): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lng}`;
}

function seedRows(origin: [number, number], lang: Language): MosqueRow[] {
  return DHAKA_MOSQUE_SEED.map((seed) => ({
    id: seed.id,
    lat: seed.lat,
    lng: seed.lng,
    name: lang === 'bn' ? seed.nameBn : seed.nameEn,
    address: lang === 'bn' ? seed.addressBn : seed.addressEn,
    jummah: false,
    distanceKm: haversineKm(origin[1], origin[0], seed.lat, seed.lng),
    source: 'seed',
  }));
}

export function renderMosquesPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const html = `
    <div class="np-mosques">
      <aside class="np-mosques__panel">
        <div class="px-5 pt-5 pb-3">
          <h1 class="text-[26px] sm:text-[30px] font-bold leading-tight text-[var(--np-text)]">${t(lang, 'মসজিদসমূহ', 'Mosques')}</h1>
          <p id="np-mosque-count" class="mt-1 text-[13px] text-[var(--np-text-secondary)]">${t(lang, 'ঢাকার কাছে মসজিদ খোঁজা হচ্ছে…', 'Looking for mosques near Dhaka…')}</p>
        </div>

        <div class="px-5">
          <label class="flex items-center gap-2 h-11 rounded-xl border border-[var(--np-border)] bg-[var(--np-surface)] px-3">
            <span class="text-[var(--np-text-muted)] shrink-0">${icons.search}</span>
            <span class="sr-only">${t(lang, 'মসজিদ খুঁজুন', 'Search mosques')}</span>
            <input
              id="np-mosque-search"
              type="search"
              autocomplete="off"
              placeholder="${t(lang, 'নাম বা রাস্তা দিয়ে মসজিদ খুঁজুন', 'Search mosques by name or street')}"
              class="w-full bg-transparent text-sm text-[var(--np-text)] placeholder:text-[var(--np-text-muted)] focus:outline-none"
            />
          </label>
        </div>

        <div class="px-5 pt-3 flex flex-wrap gap-2" role="group" aria-label="${t(lang, 'ফিল্টার', 'Filters')}">
          <button type="button" data-mosque-filter="all" class="np-mosque-chip np-mosque-chip--active">
            ${icons.mosque}<span>${t(lang, 'সব', 'All')}</span>
          </button>
          <button type="button" data-mosque-filter="jummah" class="np-mosque-chip">
            ${icons.clock}<span>${t(lang, 'জুমার সময় আছে', "Has Jumu'ah time")}</span>
          </button>
          <button type="button" data-mosque-filter="phone" class="np-mosque-chip">
            ${icons.phone}<span>${t(lang, 'ফোন আছে', 'Has phone')}</span>
          </button>
        </div>

        <p id="np-mosque-status" class="hidden px-5 pt-2 text-[11px] leading-snug text-[var(--np-text-muted)]"></p>

        <div id="np-mosque-list" class="np-mosques__scroll px-5 py-4 space-y-3" aria-live="polite"></div>

        <div class="px-5 pb-5">
          <button type="button" id="np-mosque-retry" class="hidden w-full np-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold">
            ${t(lang, 'লাইভ তালিকা আবার আনুন', 'Retry the live list')}
          </button>
        </div>
      </aside>

      <section class="np-mosques__map" aria-label="${t(lang, 'মসজিদের ম্যাপ', 'Mosque map')}">
        <div id="np-mosque-map" class="absolute inset-0"></div>
        <div class="absolute top-3 left-3 z-10">
          <button type="button" id="np-mosque-search-area" class="np-mosque-mapbtn">
            ${icons.search}<span>${t(lang, 'এই এলাকায় খুঁজুন', 'Search this area')}</span>
          </button>
        </div>
        <div class="absolute bottom-6 right-3 z-10 flex flex-col gap-2">
          <button type="button" id="np-mosque-locate" class="np-mosque-mapbtn np-mosque-mapbtn--round" aria-label="${t(lang, 'আমার লোকেশন', 'My location')}">
            ${icons.target}
          </button>
        </div>
      </section>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      let disposed = false;
      let map: MosqueMap | null = null;
      let liveMosques: Mosque[] = [];
      let rows: MosqueRow[] = [];
      let origin: [number, number] = [...DHAKA] as [number, number];
      let activeFilter: 'all' | 'jummah' | 'phone' = 'all';
      let searchTerm = '';
      let selectedId: string | null = null;
      let abort: AbortController | null = null;

      const listEl = el.querySelector('#np-mosque-list') as HTMLElement | null;
      const countEl = el.querySelector('#np-mosque-count') as HTMLElement | null;
      const searchEl = el.querySelector('#np-mosque-search') as HTMLInputElement | null;
      const retryEl = el.querySelector('#np-mosque-retry') as HTMLButtonElement | null;
      const mapEl = el.querySelector('#np-mosque-map') as HTMLElement | null;
      const statusEl = el.querySelector('#np-mosque-status') as HTMLElement | null;

      const setStatus = (message: string | null) => {
        if (!statusEl) return;
        statusEl.textContent = message ?? '';
        statusEl.classList.toggle('hidden', !message);
      };

      const rebuildRows = () => {
        const merged: MosqueRow[] = seedRows(origin, lang);
        for (const mosque of liveMosques) {
          // OSM has plenty of nameless "Mosque" nodes and duplicate mappings; neither
          // helps a reader looking for a place to pray.
          if (isGenericListing(mosque)) continue;
          const duplicate = merged.some(
            (row) =>
              haversineKm(row.lat, row.lng, mosque.lat, mosque.lng) < SEED_MERGE_KM ||
              (row.name.trim() === mosque.name.trim() &&
                haversineKm(row.lat, row.lng, mosque.lat, mosque.lng) < 0.25)
          );
          if (!duplicate) merged.push({ ...mosque, source: 'osm' });
        }
        rows = merged.sort((a, b) => a.distanceKm - b.distanceKm);
      };

      const visibleRows = () => {
        const term = searchTerm.trim().toLowerCase();
        return rows.filter((row) => {
          if (activeFilter === 'jummah' && !row.jummah) return false;
          if (activeFilter === 'phone' && !row.phone) return false;
          if (!term) return true;
          return `${row.name} ${row.address}`.toLowerCase().includes(term);
        });
      };

      const cardHtml = (row: MosqueRow) => {
        const selected = row.id === selectedId;
        return `<article data-mosque-card="${escapeHtml(row.id)}" class="np-mosque-card${selected ? ' np-mosque-card--active' : ''}">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h3 class="text-[15px] font-bold leading-snug text-[var(--np-text)]">${escapeHtml(row.name)}</h3>
              ${row.address ? `<p class="mt-0.5 text-[12.5px] leading-snug text-[var(--np-text-muted)]">${escapeHtml(row.address)}</p>` : ''}
            </div>
            <span class="np-mosque-distance">${escapeHtml(formatKm(row.distanceKm, lang))}</span>
          </div>
          <div class="mt-2 flex items-center gap-1.5 text-[11.5px]">
            <span class="font-semibold text-[var(--np-text-secondary)]">${t(lang, 'জুমা', "Jumu'ah")}</span>
            <span class="text-[var(--np-text-muted)]">${t(lang, 'এখনো যোগ হয়নি', 'Not added yet')}</span>
          </div>
          <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
            <a href="${escapeHtml(directionsUrl(row))}" target="_blank" rel="noopener noreferrer" class="np-mosque-action">${icons.navigation}<span>${t(lang, 'দিকনির্দেশনা', 'Directions')}</span></a>
            ${row.phone ? `<a href="tel:${escapeHtml(row.phone)}" class="np-mosque-action">${icons.phone}<span>${t(lang, 'কল', 'Call')}</span></a>` : ''}
            <button type="button" data-mosque-show="${escapeHtml(row.id)}" class="np-mosque-action">${icons.map}<span>${t(lang, 'ম্যাপ', 'Map')}</span></button>
            ${
              row.source === 'seed'
                ? `<span class="ml-auto text-[10.5px] text-[var(--np-text-muted)]">${t(lang, 'তালিকা অযাচাইকৃত', 'Unconfirmed listing')}</span>`
                : ''
            }
          </div>
        </article>`;
      };

      const renderList = () => {
        if (!listEl) return;
        const items = visibleRows();
        if (countEl) {
          countEl.textContent = t(
            lang,
            `ঢাকার কাছে · ${localizeNumber(items.length, lang)}টি মসজিদ`,
            `Near Dhaka · ${items.length} mosques`
          );
        }
        if (items.length === 0) {
          listEl.innerHTML = `<p class="py-8 text-center text-xs text-[var(--np-text-muted)]">${t(
            lang,
            'কোনো মসজিদ পাওয়া যায়নি। অন্য নাম বা এলাকা দিয়ে খুঁজে দেখুন।',
            'No mosques found. Try another name or area.'
          )}</p>`;
          return;
        }
        listEl.innerHTML = items.map(cardHtml).join('');
      };

      const paintMarkers = () => {
        if (!map) return;
        // Hundreds of pins collapse into an unreadable blob; the nearest ones carry the map.
        map.setPoints(
          visibleRows()
            .slice(0, MAX_MAP_PINS)
            .map((row) => ({ id: row.id, lat: row.lat, lng: row.lng, label: row.name }))
        );
        map.setSelected(selectedId);
      };

      const selectMosque = (id: string, fly: boolean) => {
        selectedId = id;
        renderList();
        paintMarkers();
        const row = rows.find((item) => item.id === id);
        if (!row || !map) return;
        if (fly) map.flyTo(row.lat, row.lng, Math.max(15, 15));
      };

      const renderAll = () => {
        rebuildRows();
        renderList();
        paintMarkers();
      };

      let requestSeq = 0;

      const loadLive = async (center: [number, number], options: { force?: boolean } = {}) => {
        const seq = ++requestSeq;
        abort?.abort();
        const controller = new AbortController();
        abort = controller;

        if (retryEl) retryEl.classList.add('hidden');
        if (options.force) setStatus(t(lang, 'লাইভ তালিকা আনা হচ্ছে…', 'Fetching the live list…'));

        try {
          const found = await fetchMosques(center, { signal: controller.signal });
          if (disposed || seq !== requestSeq) return;
          liveMosques = found;
          origin = center;
          renderAll();
          setStatus(
            found.length > 0
              ? t(
                  lang,
                  `ওপেনস্ট্রিটম্যাপ থেকে ${localizeNumber(found.length, lang)}টি মসজিদ যুক্ত হয়েছে।`,
                  `${found.length} mosques added from OpenStreetMap.`
                )
              : t(lang, 'এই এলাকায় নতুন মসজিদ পাওয়া যায়নি।', 'No additional mosques found in this area.')
          );
        } catch (error) {
          if (disposed || seq !== requestSeq) return;
          if (error instanceof MosqueAbortError) return;
          // The curated list stays on screen; only the live layer is missing.
          setStatus(
            t(
              lang,
              'লাইভ তালিকা এখন পাওয়া যাচ্ছে না — সংরক্ষিত তালিকা দেখানো হচ্ছে।',
              'The live list is unavailable right now — showing the built-in list.'
            )
          );
          if (retryEl) retryEl.classList.remove('hidden');
        }
      };

      const initMap = () => {
        if (!mapEl) return;
        map = createMosqueMap(mapEl, {
          center: origin,
          zoom: 13,
          onSelect: (id) => selectMosque(id, true),
        });
        paintMarkers();
      };

      const locate = () => {
        if (!('geolocation' in navigator)) {
          setStatus(
            t(
              lang,
              'এই ব্রাউজারে লোকেশন সাপোর্ট নেই — ঢাকার মসজিদ দেখানো হচ্ছে।',
              'Geolocation is not supported here — showing Dhaka mosques.'
            )
          );
          void loadLive(DHAKA, { force: true });
          return;
        }
        setStatus(t(lang, 'লোকেশন খোঁজা হচ্ছে…', 'Getting your location…'));
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const center: [number, number] = [pos.coords.longitude, pos.coords.latitude];
            map?.flyTo(center[1], center[0], 14);
            void loadLive(center, { force: true });
          },
          () => {
            showToast(t(lang, 'লোকেশন পাওয়া যায়নি — ঢাকা দেখানো হচ্ছে', 'Location unavailable — showing Dhaka'));
            map?.flyTo(DHAKA[1], DHAKA[0], 13);
            void loadLive(DHAKA, { force: true });
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      };

      const showMapError = () => {
        const wrap = mapEl?.parentElement;
        if (!wrap || wrap.querySelector('#np-mosque-map-error')) return;
        const note = document.createElement('div');
        note.id = 'np-mosque-map-error';
        note.className =
          'absolute inset-x-3 bottom-3 z-10 rounded-lg bg-[var(--np-surface)]/95 border border-[var(--np-border)] px-3 py-2 text-[11px] font-medium text-[var(--np-text-secondary)]';
        note.textContent = t(
          lang,
          'ম্যাপ লোড করা যায়নি — তালিকা থেকে মসজিদ দেখুন ও দিকনির্দেশনা নিন।',
          'Map could not load — use the list for details and directions.'
        );
        wrap.appendChild(note);
      };

      // The curated list paints first so the page is never empty, then the live layer merges in.
      renderAll();
      try {
        initMap();
      } catch {
        showMapError();
      }
      void loadLive(origin);

      const onClick = (event: Event) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;
        const showBtn = target.closest('[data-mosque-show]') as HTMLElement | null;
        if (showBtn?.dataset.mosqueShow) {
          selectMosque(showBtn.dataset.mosqueShow, true);
          return;
        }
        const card = target.closest('[data-mosque-card]') as HTMLElement | null;
        if (card?.dataset.mosqueCard) {
          selectMosque(card.dataset.mosqueCard, true);
          return;
        }
        const filterBtn = target.closest('[data-mosque-filter]') as HTMLElement | null;
        if (filterBtn?.dataset.mosqueFilter) {
          activeFilter = filterBtn.dataset.mosqueFilter as 'all' | 'jummah' | 'phone';
          el.querySelectorAll('[data-mosque-filter]').forEach((btn) => {
            btn.classList.toggle('np-mosque-chip--active', btn === filterBtn);
          });
          renderList();
          paintMarkers();
        }
      };
      el.addEventListener('click', onClick);

      const onSearch = () => {
        searchTerm = searchEl?.value ?? '';
        renderList();
        paintMarkers();
      };
      searchEl?.addEventListener('input', onSearch);

      const locateBtn = el.querySelector('#np-mosque-locate');
      const locateHandler = () => locate();
      locateBtn?.addEventListener('click', locateHandler);

      const areaBtn = el.querySelector('#np-mosque-search-area');
      const areaHandler = () => {
        if (!map) {
          void loadLive(origin, { force: true });
          return;
        }
        void loadLive(map.getCenter(), { force: true });
      };
      areaBtn?.addEventListener('click', areaHandler);

      const retryHandler = () => {
        if (map) {
          void loadLive(map.getCenter(), { force: true });
        } else {
          void loadLive(origin, { force: true });
        }
      };
      retryEl?.addEventListener('click', retryHandler);

      return () => {
        disposed = true;
        abort?.abort();
        el.removeEventListener('click', onClick);
        searchEl?.removeEventListener('input', onSearch);
        locateBtn?.removeEventListener('click', locateHandler);
        areaBtn?.removeEventListener('click', areaHandler);
        retryEl?.removeEventListener('click', retryHandler);
        map?.destroy();
        map = null;
      };
    },
  };
}

export function getMosquePrefsHint(): string {
  return getState().prefs.language === 'bn' ? 'মসজিদ' : 'Mosques';
}
