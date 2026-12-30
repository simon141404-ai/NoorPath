import { BANGLADESH_CITIES } from '../constants';
import { calculatePrayerTimes, cityNow, getNextPrayer, localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getState } from '../core/store';
import type { Language } from '../types';
import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { DHAKA_MOSQUE_SEED } from '../data/mosqueSeed';
import { fetchMosques, haversineKm, MosqueAbortError, type Mosque } from '../core/mosqueApi';
import { createMosqueMap, type MosqueMap } from '../components/mosqueMap';
import { openMosqueDetail } from '../components/mosqueDetail';
import { formatSlot, getJummah, subscribeJummah, type JummahEntry } from '../core/jummahStore';

export type { Mosque };

const DHAKA: [number, number] = [90.4074, 23.7104];
const SEED_MERGE_KM = 0.12;
const MAX_MAP_PINS = 120;
const AUTO_RELOAD_KM = 0.4;



type MosqueRow = Mosque & { source: 'osm' | 'seed'; jummahTimes?: JummahEntry };

const GENERIC_NAMES = new Set(['মসজিদ', 'mosque', 'masjid', 'jame mosque', 'jame masjid']);

function isGenericListing(mosque: Mosque): boolean {
  return GENERIC_NAMES.has(mosque.name.trim().toLowerCase()) && !mosque.address;
}

function formatKm(km: number, lang: Language): string {
  const value = km < 10 ? km.toFixed(1) : String(Math.round(km));
  return `${localizeNumber(value, lang)} ${t(lang, 'কি.মি.', 'km')}`;
}

function directionsUrl(mosque: { lat: number; lng: number }): string {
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

const TIME_ROWS: Array<{ id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; bn: string; en: string }> = [
  { id: 'fajr', bn: 'ফজর', en: 'Fajr' },
  { id: 'sunrise', bn: 'সূর্যোদয়', en: 'Sunrise' },
  { id: 'dhuhr', bn: 'যোহর', en: 'Dhuhr' },
  { id: 'asr', bn: 'আসর', en: 'Asr' },
  { id: 'maghrib', bn: 'মাগরিব', en: 'Maghrib' },
  { id: 'isha', bn: 'এশা', en: 'Isha' },
];

function minutesInZone(now: Date, tz: number): number {
  const local = cityNow(now, tz);
  return local.getHours() * 60 + local.getMinutes() + local.getSeconds() / 60;
}

export function renderMosquesPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const html = `
    <div class="np-mosques">
      <aside class="np-mosques__panel">
        <div class="px-5 pt-5 pb-3">
          <h1 class="text-[26px] sm:text-[30px] font-bold leading-tight text-[var(--np-text)]">${t(lang, 'নিকটস্থ মসজিদ', 'Nearby mosques')}</h1>
          <p id="np-mosque-count" class="mt-1 text-[13px] text-[var(--np-text-secondary)]">${t(lang, 'আপনার আশপাশের মসজিদ খোঁজা হচ্ছে…', 'Looking for mosques around you…')}</p>
        </div>

        <div class="px-5">
          <div class="rounded-xl border border-[var(--np-border)] bg-[var(--np-surface-soft)] p-3">
            <div class="flex items-center justify-between gap-2">
              <p class="flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--np-text-secondary)]">${icons.clock}<span>${t(lang, 'আজকের নামাজের সময়', "Today's prayer times")}</span></p>
              <button type="button" id="np-mosque-refresh-times" class="text-[10.5px] font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'লোকেশন আপডেট', 'Update location')}</button>
            </div>
            <div id="np-mosque-times" class="mt-2 grid grid-cols-3 gap-1.5 text-center"></div>
            <p id="np-mosque-next" class="mt-2 text-[11px] font-semibold text-[var(--np-primary)]"></p>
          </div>
        </div>

        <div class="px-5 pt-3">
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
            ${icons.mosque}<span>${t(lang, 'সব মসজিদ', 'All')}</span>
          </button>
          <button type="button" data-mosque-filter="jummah" class="np-mosque-chip">
            ${icons.clock}<span>${t(lang, 'জুমার সময় আছে', "Has Jumu'ah time")}</span>
          </button>
          <button type="button" data-mosque-filter="phone" class="np-mosque-chip">
            ${icons.phone}<span>${t(lang, 'ফোন আছে', 'Has phone')}</span>
          </button>
        </div>

        <div class="px-5 pt-2 flex items-center gap-2 text-[11px] text-[var(--np-text-muted)]">
          <span class="font-semibold">${t(lang, 'সার্চ রেডিয়াস', 'Radius')}</span>
          <button type="button" data-mosque-radius="5" class="np-mosque-radius np-mosque-radius--active">${t(lang, '৫ কি.মি.', '5 km')}</button>
          <button type="button" data-mosque-radius="10" class="np-mosque-radius">${t(lang, '১০ কি.মি.', '10 km')}</button>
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
      const prefsCity =
        BANGLADESH_CITIES.find((c) => c.id === getState().prefs.cityId) ?? BANGLADESH_CITIES[0];
      let origin: [number, number] = [prefsCity.lng, prefsCity.lat] as [number, number];
      let originLabel = lang === 'bn' ? prefsCity.nameBn : prefsCity.nameEn;
      // A fixed city keeps its own clock; only a real geolocation switches to the device zone.
      let originTz = prefsCity.timezoneOffsetHours;
      let geolocated = false;
      let activeFilter: 'all' | 'jummah' | 'phone' = 'all';
      let searchTerm = '';
      let radiusKm = 5;
      let selectedId: string | null = null;
      let abort: AbortController | null = null;
      let closeDetail: (() => void) | null = null;
      let moveTimer = 0;

      const listEl = el.querySelector('#np-mosque-list') as HTMLElement | null;
      const countEl = el.querySelector('#np-mosque-count') as HTMLElement | null;
      const searchEl = el.querySelector('#np-mosque-search') as HTMLInputElement | null;
      const retryEl = el.querySelector('#np-mosque-retry') as HTMLButtonElement | null;
      const mapEl = el.querySelector('#np-mosque-map') as HTMLElement | null;
      const statusEl = el.querySelector('#np-mosque-status') as HTMLElement | null;
      const timesEl = el.querySelector('#np-mosque-times') as HTMLElement | null;
      const nextEl = el.querySelector('#np-mosque-next') as HTMLElement | null;

      const setStatus = (message: string | null) => {
        if (!statusEl) return;
        statusEl.textContent = message ?? '';
        statusEl.classList.toggle('hidden', !message);
      };

      /** Prayer times for the active origin, in the visitor's own timezone. */
      const paintTimes = () => {
        if (!timesEl) return;
        const prefs = getState().prefs;
        const tz = originTz;
        const now = new Date();
        const schedule = calculatePrayerTimes(
          cityNow(now, tz),
          origin[1],
          origin[0],
          tz,
          prefs.calcMethod,
          prefs.asrMethod,
          lang,
          prefs.prayerOffsets
        );
        timesEl.innerHTML = TIME_ROWS.map(
          (row) => `<div class="rounded-lg bg-[var(--np-surface)] px-1.5 py-1.5">
            <p class="text-[10px] font-semibold text-[var(--np-text-muted)]">${t(lang, row.bn, row.en)}</p>
            <p class="text-[11.5px] font-bold tabular-nums text-[var(--np-text)]">${escapeHtml(schedule[row.id])}</p>
          </div>`
        ).join('');
        if (nextEl) {
          const next = getNextPrayer(schedule, minutesInZone(now, tz));
          nextEl.textContent = t(
            lang,
            `পরবর্তী ওয়াক্ত: ${next.nameBn} · ${next.time}`,
            `Next waqt: ${next.nameEn} · ${next.time}`
          );
        }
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
        rows = merged
          .map((row) => ({ ...row, jummahTimes: getJummah(row.id) }))
          .sort((a, b) => a.distanceKm - b.distanceKm);
      };

      const visibleRows = () => {
        const term = searchTerm.trim().toLowerCase();
        return rows.filter((row) => {
          if (activeFilter === 'jummah' && !row.jummahTimes?.slots.length) return false;
          if (activeFilter === 'phone' && !row.phone) return false;
          if (!term) return true;
          return `${row.name} ${row.address}`.toLowerCase().includes(term);
        });
      };

      const jummahBlock = (row: MosqueRow) => {
        if (row.jummahTimes?.slots.length) {
          return `<div class="mt-2 flex flex-wrap items-center gap-1.5">
            ${row.jummahTimes.slots
              .map(
                (slot) =>
                  `<span class="rounded-full bg-[var(--np-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--np-primary)]">${escapeHtml(formatSlot(slot, lang))}</span>`
              )
              .join('')}
          </div>`;
        }
        return `<div class="mt-2 flex items-center gap-1.5 text-[11.5px]">
          <span class="font-semibold text-[var(--np-text-secondary)]">${t(lang, 'জুমা', "Jumu'ah")}</span>
          <span class="text-[var(--np-text-muted)]">${t(lang, 'এখনো যোগ হয়নি', 'Not added yet')}</span>
          <button type="button" data-mosque-add-jummah="${escapeHtml(row.id)}" class="ml-auto font-semibold text-[var(--np-primary)] hover:underline">${t(lang, 'সময় যোগ করুন', 'Add time')}</button>
        </div>`;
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
          ${jummahBlock(row)}
          <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
            <a href="${escapeHtml(directionsUrl(row))}" target="_blank" rel="noopener noreferrer" class="np-mosque-action">${icons.navigation}<span>${t(lang, 'দিকনির্দেশনা', 'Directions')}</span></a>
            ${row.phone ? `<a href="tel:${escapeHtml(row.phone)}" class="np-mosque-action">${icons.phone}<span>${t(lang, 'কল', 'Call')}</span></a>` : ''}
            <button type="button" data-mosque-show="${escapeHtml(row.id)}" class="np-mosque-action">${icons.map}<span>${t(lang, 'ম্যাপে দেখুন', 'Map')}</span></button>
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
          countEl.textContent = geolocated
            ? t(lang, `আপনার আশপাশে · ${localizeNumber(items.length, lang)}টি মসজিদ`, `Around you · ${items.length} mosques`)
            : t(
                lang,
                `${originLabel} ও আশপাশে · ${localizeNumber(items.length, lang)}টি মসজিদ`,
                `Around ${originLabel} · ${items.length} mosques`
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
        map.setPoints(
          visibleRows()
            .slice(0, MAX_MAP_PINS)
            .map((row) => ({ id: row.id, lat: row.lat, lng: row.lng, label: row.name }))
        );
        map.setSelected(selectedId);
      };

      const renderAll = () => {
        rebuildRows();
        renderList();
        paintMarkers();
      };

      const selectMosque = (id: string, fly: boolean) => {
        selectedId = id;
        renderList();
        paintMarkers();
        const row = rows.find((item) => item.id === id);
        if (!row || !map) return;
        if (fly) map.flyTo(row.lat, row.lng, 16);
      };

      const openDetail = (id: string) => {
        const row = rows.find((item) => item.id === id);
        if (!row) return;
        selectMosque(id, false);
        closeDetail?.();
        closeDetail = openMosqueDetail(
          {
            id: row.id,
            name: row.name,
            address: row.address,
            lat: row.lat,
            lng: row.lng,
            distanceKm: row.distanceKm,
            phone: row.phone,
          },
          lang,
          { onChange: renderAll }
        );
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
          const found = await fetchMosques(center, { signal: controller.signal, radiusM: radiusKm * 1000 });
          if (disposed || seq !== requestSeq) return;
          liveMosques = found;
          origin = center;
          renderAll();
          paintTimes();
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
          onSelect: (id) => openDetail(id),
          onMoved: () => {
            if (!map) return;
            const [lng, lat] = map.getCenter();
            if (haversineKm(origin[1], origin[0], lat, lng) > AUTO_RELOAD_KM) {
              window.clearTimeout(moveTimer);
              moveTimer = window.setTimeout(() => {
                if (map) void loadLive(map.getCenter());
              }, 1200);
            }
          },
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
            originLabel = t(lang, 'আপনার লোকেশন', 'your location');
            originTz = -new Date().getTimezoneOffset() / 60;
            geolocated = true;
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
      paintTimes();
      try {
        initMap();
      } catch {
        showMapError();
      }
      void loadLive(origin);

      const unsubscribe = subscribeJummah(() => {
        if (!disposed) renderAll();
      });

      const onClick = (event: Event) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;

        const radiusBtn = target.closest('[data-mosque-radius]') as HTMLElement | null;
        if (radiusBtn?.dataset.mosqueRadius) {
          radiusKm = Number(radiusBtn.dataset.mosqueRadius) || 5;
          el.querySelectorAll('[data-mosque-radius]').forEach((btn) => {
            btn.classList.toggle('np-mosque-radius--active', btn === radiusBtn);
          });
          void loadLive(map?.getCenter() ?? origin, { force: true });
          return;
        }

        const addBtn = target.closest('[data-mosque-add-jummah]') as HTMLElement | null;
        if (addBtn?.dataset.mosqueAddJummah) {
          openDetail(addBtn.dataset.mosqueAddJummah);
          return;
        }

        const showBtn = target.closest('[data-mosque-show]') as HTMLElement | null;
        if (showBtn?.dataset.mosqueShow) {
          selectMosque(showBtn.dataset.mosqueShow, true);
          return;
        }

        if (target.closest('a')) return;

        const filterBtn = target.closest('[data-mosque-filter]') as HTMLElement | null;
        if (filterBtn?.dataset.mosqueFilter) {
          activeFilter = filterBtn.dataset.mosqueFilter as 'all' | 'jummah' | 'phone';
          el.querySelectorAll('[data-mosque-filter]').forEach((btn) => {
            btn.classList.toggle('np-mosque-chip--active', btn === filterBtn);
          });
          renderList();
          paintMarkers();
          return;
        }

        const card = target.closest('[data-mosque-card]') as HTMLElement | null;
        if (card?.dataset.mosqueCard) {
          openDetail(card.dataset.mosqueCard);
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

      const refreshTimesBtn = el.querySelector('#np-mosque-refresh-times');
      const refreshTimesHandler = () => locate();
      refreshTimesBtn?.addEventListener('click', refreshTimesHandler);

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
        window.clearTimeout(moveTimer);
        unsubscribe();
        closeDetail?.();
        el.removeEventListener('click', onClick);
        searchEl?.removeEventListener('input', onSearch);
        locateBtn?.removeEventListener('click', locateHandler);
        refreshTimesBtn?.removeEventListener('click', refreshTimesHandler);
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
