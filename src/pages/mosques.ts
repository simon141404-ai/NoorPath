import 'maplibre-gl/dist/maplibre-gl.css';
import { localizeNumber } from '../core/calculations';
import { escapeHtml, t } from '../core/i18n';
import { getState } from '../core/store';
import type { Language } from '../types';
import { icons } from '../components/icons';
import { showToast } from '../components/toast';
import { fetchMosques, MosqueAbortError, type Mosque } from '../core/mosqueApi';

export type { Mosque };

const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const MAP_STYLE_FALLBACK = 'https://tiles.openfreemap.org/styles/positron';
const DHAKA: [number, number] = [90.4074, 23.7104];

function formatKm(km: number, lang: Language): string {
  const value = km < 10 ? km.toFixed(1) : String(Math.round(km));
  return `${localizeNumber(value, lang)} ${t(lang, 'কি.মি.', 'km')}`;
}

function directionsUrl(mosque: Mosque): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lng}`;
}

export function renderMosquesPage(lang: Language): { html: string; mount: (el: HTMLElement) => () => void } {
  const html = `
    <div class="space-y-5">
      <header class="space-y-1.5">
        <h1 class="text-2xl sm:text-3xl font-bold text-[var(--np-text)]">${t(lang, 'মসজিদসমূহ', 'Mosques')}</h1>
        <p class="text-sm text-[var(--np-text-secondary)]">
          ${t(lang, 'আপনার কাছাকাছি মসজিদ খুঁজুন, দিকনির্দেশনা নিন ও যোগাযোগ করুন।', 'Find mosques near you, get directions and contact details.')}
        </p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] gap-5 items-start">
        <section class="np-surface rounded-2xl p-4 sm:p-5 space-y-3 order-2 lg:order-1" aria-label="${t(lang, 'মসজিদের তালিকা', 'Mosque list')}">
          <div>
            <p id="np-mosque-count" class="text-xs font-semibold text-[var(--np-text-secondary)]">${t(lang, 'মসজিদ খোঁজা হচ্ছে…', 'Searching mosques…')}</p>
            <p id="np-mosque-status" class="hidden mt-1 text-[11px] leading-snug text-[var(--np-text-muted)]"></p>
          </div>
          <label class="block">
            <span class="sr-only">${t(lang, 'মসজিদ খুঁজুন', 'Search mosques')}</span>
            <input id="np-mosque-search" type="search" autocomplete="off" placeholder="${t(lang, 'মসজিদ বা রাস্তার নাম দিয়ে খুঁজুন...', 'Search by mosque or street name...')}" class="w-full rounded-lg border border-[var(--np-border)] bg-[var(--np-surface)] px-3 py-2 text-sm text-[var(--np-text)] placeholder:text-[var(--np-text-muted)] focus:outline-none focus:border-[var(--np-primary)]" />
          </label>
          <div class="flex flex-wrap gap-2" role="group" aria-label="${t(lang, 'ফিল্টার', 'Filters')}">
            <button type="button" data-mosque-filter="all" class="np-chip np-chip--active px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--np-border)]">${t(lang, 'সবগুলো', 'All')}</button>
            <button type="button" data-mosque-filter="jummah" class="np-chip px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--np-border)]">${t(lang, 'জুমার নামাজ আছে', 'Has Jummah')}</button>
            <button type="button" data-mosque-filter="phone" class="np-chip px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--np-border)]">${t(lang, 'ফোন নম্বর আছে', 'Has phone')}</button>
          </div>
          <div id="np-mosque-list" class="space-y-2.5 max-h-[26rem] lg:max-h-[34rem] overflow-y-auto pr-1" aria-live="polite"></div>
          <button type="button" id="np-mosque-retry" class="hidden w-full np-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold">${t(lang, 'আবার চেষ্টা করুন', 'Try again')}</button>
        </section>

        <section class="order-1 lg:order-2 space-y-3" aria-label="${t(lang, 'মসজিদের ম্যাপ', 'Mosque map')}">
          <div class="relative rounded-2xl overflow-hidden border border-[var(--np-border)] bg-[var(--np-surface-soft)] h-[320px] sm:h-[420px] lg:h-[38rem]">
            <div id="np-mosque-map" class="absolute inset-0"></div>
            <div class="absolute top-3 left-3 flex flex-col gap-2 z-10">
              <button type="button" id="np-mosque-locate" class="np-btn-primary px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-md">
                ${icons.compass} <span>${t(lang, 'আমার লোকেশন', 'My location')}</span>
              </button>
              <button type="button" id="np-mosque-search-area" class="np-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-md">
                ${icons.search} <span>${t(lang, 'এই এলাকায় খুঁজুন', 'Search this area')}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  return {
    html,
    mount(el: HTMLElement) {
      let disposed = false;
      let map: import('maplibre-gl').Map | null = null;
      let markers: import('maplibre-gl').Marker[] = [];
      let mosques: Mosque[] = [];
      let origin: [number, number] = [...DHAKA] as [number, number];
      let activeFilter: 'all' | 'jummah' | 'phone' = 'all';
      let searchTerm = '';
      let selectedId: string | null = null;
      let abort: AbortController | null = null;
      let popup: import('maplibre-gl').Popup | null = null;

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

      const visibleMosques = () => {
        const term = searchTerm.trim().toLowerCase();
        return mosques.filter((m) => {
          if (activeFilter === 'jummah' && !m.jummah) return false;
          if (activeFilter === 'phone' && !m.phone) return false;
          if (!term) return true;
          return `${m.name} ${m.address}`.toLowerCase().includes(term);
        });
      };

      const renderList = () => {
        if (!listEl) return;
        const items = visibleMosques();
        if (countEl) {
          countEl.textContent = t(
            lang,
            `কাছাকাছি ${localizeNumber(items.length, lang)}টি মসজিদ পাওয়া গেছে`,
            `${items.length} mosques found nearby`
          );
        }
        if (items.length === 0) {
          listEl.innerHTML = `<p class="text-xs text-[var(--np-text-muted)] py-6 text-center">${t(lang, 'কোনো মসজিদ পাওয়া যায়নি। অন্য এলাকায় খুঁজে দেখুন।', 'No mosques found. Try searching another area.')}</p>`;
          return;
        }
        listEl.innerHTML = items
          .map(
            (m) => `<article data-mosque-card="${escapeHtml(m.id)}" class="rounded-xl border p-3 space-y-2 transition-colors ${
              m.id === selectedId ? 'border-[var(--np-primary)] bg-[var(--np-primary-soft)]' : 'border-[var(--np-border)] bg-[var(--np-surface)]'
            }">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-sm font-bold text-[var(--np-text)] leading-snug">${escapeHtml(m.name)}</h3>
                <span class="shrink-0 rounded-full bg-[var(--np-surface-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--np-text-secondary)]">${escapeHtml(formatKm(m.distanceKm, lang))}</span>
              </div>
              ${m.address ? `<p class="text-[11px] text-[var(--np-text-muted)]">${escapeHtml(m.address)}</p>` : ''}
              <div class="flex flex-wrap gap-1.5 pt-0.5">
                <a href="${escapeHtml(directionsUrl(m))}" target="_blank" rel="noopener noreferrer" class="np-btn-secondary px-2.5 py-1.5 rounded-lg text-[11px] font-semibold">${t(lang, 'দিকনির্দেশনা', 'Directions')}</a>
                <button type="button" data-mosque-show="${escapeHtml(m.id)}" class="np-btn-secondary px-2.5 py-1.5 rounded-lg text-[11px] font-semibold">${t(lang, 'ম্যাপে দেখুন', 'Show on map')}</button>
                ${m.phone ? `<a href="tel:${escapeHtml(m.phone)}" class="np-btn-secondary px-2.5 py-1.5 rounded-lg text-[11px] font-semibold">${t(lang, 'কল করুন', 'Call')}</a>` : ''}
              </div>
            </article>`
          )
          .join('');
      };

      const paintMarkers = async () => {
        if (!map) return;
        const ml = await import('maplibre-gl');
        markers.forEach((m) => m.remove());
        markers = [];
        for (const m of visibleMosques()) {
          const markerEl = document.createElement('button');
          markerEl.type = 'button';
          markerEl.className = `np-mosque-pin${m.id === selectedId ? ' np-mosque-pin--active' : ''}`;
          markerEl.setAttribute('aria-label', m.name);
          markerEl.innerHTML = '<span class="np-mosque-pin__dot"></span>';
          const marker = new ml.Marker({ element: markerEl, anchor: 'bottom' })
            .setLngLat([m.lng, m.lat])
            .addTo(map);
          markerEl.addEventListener('click', (event) => {
            event.stopPropagation();
            selectMosque(m.id, true);
          });
          markers.push(marker);
        }
      };

      const selectMosque = (id: string, fly: boolean) => {
        selectedId = id;
        renderList();
        void paintMarkers();
        const mosque = mosques.find((m) => m.id === id);
        if (!mosque || !map) return;
        void (async () => {
          const ml = await import('maplibre-gl');
          popup?.remove();
          popup = new ml.Popup({ closeButton: true, offset: 18, maxWidth: '260px' })
            .setLngLat([mosque.lng, mosque.lat])
            .setHTML(
              `<div class="np-mosque-popup"><strong>${escapeHtml(mosque.name)}</strong><div class="np-mosque-popup__meta">${escapeHtml(
                formatKm(mosque.distanceKm, lang)
              )}</div><a href="${escapeHtml(directionsUrl(mosque))}" target="_blank" rel="noopener noreferrer">${t(
                lang,
                'দিকনির্দেশনা',
                'Directions'
              )}</a></div>`
            )
            .addTo(map as import('maplibre-gl').Map);
          if (fly) map?.flyTo({ center: [mosque.lng, mosque.lat], zoom: Math.max(map.getZoom(), 15), speed: 1.4 });
        })();
      };

      const setLoading = (loading: boolean) => {
        if (!listEl) return;
        listEl.setAttribute('aria-busy', loading ? 'true' : 'false');
        if (!loading) return;
        listEl.innerHTML = Array.from({ length: 5 })
          .map(
            () =>
              `<div class="rounded-xl border border-[var(--np-border)] p-3 space-y-2 animate-pulse"><div class="h-3 w-2/3 rounded bg-[var(--np-surface-soft)]"></div><div class="h-2.5 w-1/2 rounded bg-[var(--np-surface-soft)]"></div></div>`
          )
          .join('');
        if (countEl) countEl.textContent = t(lang, 'মসজিদ খোঁজা হচ্ছে…', 'Searching mosques…');
      };

      const showLoadError = (error: unknown) => {
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        const timedOut = error instanceof Error && error.message === 'timeout';
        const message = offline
          ? t(lang, 'ইন্টারনেট সংযোগ নেই। সংযোগ ফিরে এলে আবার চেষ্টা করুন।', 'You are offline. Reconnect and try again.')
          : timedOut
            ? t(
                lang,
                'সার্ভার সময়মতো সাড়া দেয়নি। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
                'The server did not respond in time. Please try again shortly.'
              )
            : t(
                lang,
                'মসজিদের তথ্য আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
                'Could not load mosques. Check your connection and try again.'
              );
        mosques = [];
        if (listEl) {
          listEl.innerHTML = `<p class="text-xs text-[var(--np-text-muted)] py-6 text-center">${escapeHtml(message)}</p>`;
        }
        if (countEl) countEl.textContent = t(lang, 'তথ্য আনা যায়নি', 'Could not load data');
        if (retryEl) retryEl.classList.remove('hidden');
      };

      let requestSeq = 0;
      let inFlightKey: string | null = null;

      const load = async (center: [number, number], options: { force?: boolean } = {}) => {
        const key = `${center[0].toFixed(3)},${center[1].toFixed(3)}`;
        if (!options.force && inFlightKey === key) return;

        const seq = ++requestSeq;
        abort?.abort();
        const controller = new AbortController();
        abort = controller;
        inFlightKey = key;

        setLoading(true);
        if (retryEl) retryEl.classList.add('hidden');
        const slowTimer = window.setTimeout(() => {
          if (disposed || seq !== requestSeq) return;
          if (countEl) {
            countEl.textContent = t(
              lang,
              'সার্ভার ধীরগতির — আবার চেষ্টা চলছে…',
              'Server is slow — still retrying…'
            );
          }
          if (retryEl) retryEl.classList.remove('hidden');
        }, 12000);

        try {
          const found = await fetchMosques(center, { signal: controller.signal });
          if (disposed || seq !== requestSeq) return;
          mosques = found;
          origin = center;
          selectedId = null;
          renderList();
          await paintMarkers();
        } catch (error) {
          if (disposed || seq !== requestSeq) return;
          if (error instanceof MosqueAbortError) return;
          showLoadError(error);
        } finally {
          window.clearTimeout(slowTimer);
          if (!disposed && seq === requestSeq) {
            listEl?.setAttribute('aria-busy', 'false');
            if (inFlightKey === key) inFlightKey = null;
          }
        }
      };

      const initMap = async () => {
        if (!mapEl) return;
        const ml = await import('maplibre-gl');
        if (disposed) return;
        const instance = new ml.Map({
          container: mapEl,
          style: MAP_STYLE_URL,
          center: origin,
          zoom: 13,
          attributionControl: { compact: true },
        });
        map = instance;
        // Data can arrive before the map exists; paint now instead of waiting for the
        // style 'load' event, which never fires when the tile style is unreachable.
        void paintMarkers();
        instance.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
        instance.on('error', (event) => {
          const message = String((event as unknown as { error?: { message?: string } }).error?.message ?? '');
          if (message && !message.includes('AbortError')) {
            try {
              instance.setStyle(MAP_STYLE_FALLBACK);
            } catch {
              // Ignore style swap failures; the map keeps its last working style.
            }
          }
        });
        instance.on('load', () => {
          if (!disposed) void paintMarkers();
        });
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
          void load(DHAKA, { force: true });
          return;
        }
        setStatus(t(lang, 'লোকেশন খোঁজা হচ্ছে…', 'Getting your location…'));
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const center: [number, number] = [pos.coords.longitude, pos.coords.latitude];
            setStatus(null);
            map?.flyTo({ center, zoom: 14 });
            void load(center, { force: true });
          },
          () => {
            setStatus(
              t(
                lang,
                'লোকেশন পাওয়া যায়নি বা অনুমতি দেওয়া হয়নি — ঢাকার মসজিদ দেখানো হচ্ছে।',
                'Location unavailable or denied — showing Dhaka mosques.'
              )
            );
            showToast(t(lang, 'লোকেশন পাওয়া যায়নি — ঢাকা দেখানো হচ্ছে', 'Location unavailable — showing Dhaka'));
            map?.flyTo({ center: DHAKA, zoom: 13 });
            void load(DHAKA, { force: true });
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      };

      const showMapError = () => {
        const wrap = mapEl?.parentElement;
        if (!wrap || wrap.querySelector('#np-mosque-map-error')) return;
        const note = document.createElement('div');
        note.id = 'np-mosque-map-error';
        note.className = 'absolute inset-x-3 bottom-3 z-10 rounded-lg bg-[var(--np-surface)]/95 border border-[var(--np-border)] px-3 py-2 text-[11px] font-medium text-[var(--np-text-secondary)]';
        note.textContent = t(
          lang,
          'ম্যাপ লোড করা যায়নি — তালিকা থেকে মসজিদ দেখুন ও দিকনির্দেশনা নিন।',
          'Map could not load — use the list for details and directions.'
        );
        wrap.appendChild(note);
      };

      void (async () => {
        try {
          await initMap();
        } catch {
          showMapError();
        }
      })();
      void load(origin);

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
          selectMosque(card.dataset.mosqueCard, false);
          return;
        }
        const filterBtn = target.closest('[data-mosque-filter]') as HTMLElement | null;
        if (filterBtn?.dataset.mosqueFilter) {
          activeFilter = filterBtn.dataset.mosqueFilter as 'all' | 'jummah' | 'phone';
          el.querySelectorAll('[data-mosque-filter]').forEach((btn) => {
            btn.classList.toggle('np-chip--active', btn === filterBtn);
          });
          renderList();
          void paintMarkers();
        }
      };
      el.addEventListener('click', onClick);

      const onSearch = () => {
        searchTerm = searchEl?.value ?? '';
        renderList();
        void paintMarkers();
      };
      searchEl?.addEventListener('input', onSearch);

      const locateBtn = el.querySelector('#np-mosque-locate');
      const locateHandler = () => locate();
      locateBtn?.addEventListener('click', locateHandler);

      const areaBtn = el.querySelector('#np-mosque-search-area');
      const areaHandler = () => {
        if (!map) {
          void load(origin, { force: true });
          return;
        }
        const center = map.getCenter();
        void load([center.lng, center.lat], { force: true });
      };
      areaBtn?.addEventListener('click', areaHandler);

      const retryHandler = () => {
        setStatus(null);
        if (map) {
          const center = map.getCenter();
          void load([center.lng, center.lat], { force: true });
        } else {
          void load(origin, { force: true });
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
        popup?.remove();
        markers.forEach((m) => m.remove());
        markers = [];
        map?.remove();
        map = null;
      };
    },
  };
}

export function getMosquePrefsHint(): string {
  return getState().prefs.language === 'bn' ? 'মসজিদ' : 'Mosques';
}
