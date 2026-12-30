// Public Overpass instances, ordered by preference. All of them send
// `Access-Control-Allow-Origin: *`, which browser-side requests require.
// They are individually flaky (429/504/dead host), so the retry loop walks the list.
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

export const SEARCH_RADIUS_M = 5000;
const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_ATTEMPTS = 4;
const DEFAULT_BACKOFF_MS = [400, 900, 1600];

export interface Mosque {
  id: string;
  lat: number;
  lng: number;
  name: string;
  address: string;
  phone?: string;
  jummah: boolean;
  distanceKm: number;
}

interface OverpassElement {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

/** Raised when the caller aborted the request; never surfaced as an error state. */
export class MosqueAbortError extends Error {
  constructor(message = 'aborted') {
    super(message);
    this.name = 'MosqueAbortError';
  }
}

export class MosqueFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MosqueFetchError';
  }
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function mosqueName(tags: Record<string, string>): string {
  return (
    tags['name:bn'] ||
    tags.name ||
    tags['name:en'] ||
    tags['official_name'] ||
    tags['alt_name'] ||
    'মসজিদ'
  );
}

function mosqueAddress(tags: Record<string, string>): string {
  const parts = [
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:district'],
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : tags['addr:full'] || '';
}

function looksLikeJummah(tags: Record<string, string>): boolean {
  const blob = `${tags.name ?? ''} ${tags['name:bn'] ?? ''} ${tags['name:en'] ?? ''} ${tags.service ?? ''} ${tags.description ?? ''}`;
  return /jummah|jama|jame|jumma|জুম|জামে|জামিয়া|মসজিদে জামে/i.test(blob);
}

export function mapElements(elements: OverpassElement[], origin: [number, number]): Mosque[] {
  const seen = new Set<string>();
  const out: Mosque[] = [];
  for (const el of elements) {
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (typeof lat !== 'number' || typeof lng !== 'number') continue;
    const tags = el.tags ?? {};
    const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: `${el.type}/${el.id}`,
      lat,
      lng,
      name: mosqueName(tags),
      address: mosqueAddress(tags),
      phone: tags.phone || tags['contact:phone'] || undefined,
      jummah: looksLikeJummah(tags),
      distanceKm: haversineKm(origin[1], origin[0], lat, lng),
    });
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm);
}

export function buildOverpassQuery(center: [number, number], radiusM: number = SEARCH_RADIUS_M): string {
  const [lng, lat] = center;
  return `[out:json][timeout:25];(
    node["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});
    way["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});
  );out center tags;`;
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new MosqueAbortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new MosqueAbortError());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * One Overpass request. The timer aborts the socket, because Overpass will happily
 * hold a queued request open for minutes and a bare fetch() would never settle.
 */
async function requestOnce(
  endpoint: string,
  body: string,
  center: [number, number],
  outer: AbortSignal,
  timeoutMs: number
): Promise<Mosque[]> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const forwardAbort = () => controller.abort();
  outer.addEventListener('abort', forwardAbort, { once: true });

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal,
    });
    if (!res.ok) throw new MosqueFetchError(`overpass ${res.status}`);
    const json = (await res.json()) as { elements?: OverpassElement[] };
    if (!json || !Array.isArray(json.elements)) throw new MosqueFetchError('malformed payload');
    return mapElements(json.elements, center);
  } catch (error) {
    if (outer.aborted) throw new MosqueAbortError();
    if (timedOut) throw new MosqueFetchError('timeout');
    if (error instanceof MosqueFetchError) throw error;
    throw new MosqueFetchError('network');
  } finally {
    clearTimeout(timer);
    outer.removeEventListener('abort', forwardAbort);
  }
}

export interface FetchMosquesOptions {
  signal: AbortSignal;
  /** Search radius in metres around the centre point. */
  radiusM?: number;
  timeoutMs?: number;
  attempts?: number;
  backoffMs?: number[];
  endpoints?: string[];
}

export async function fetchMosques(
  center: [number, number],
  options: FetchMosquesOptions
): Promise<Mosque[]> {
  const {
    signal,
    radiusM = SEARCH_RADIUS_M,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    attempts = DEFAULT_ATTEMPTS,
    backoffMs = DEFAULT_BACKOFF_MS,
    endpoints = OVERPASS_ENDPOINTS,
  } = options;
  const body = `data=${encodeURIComponent(buildOverpassQuery(center, radiusM))}`;
  let lastError: unknown = null;

  for (let i = 0; i < attempts; i += 1) {
    if (signal.aborted) throw new MosqueAbortError();
    const endpoint = endpoints[i % endpoints.length];
    try {
      return await requestOnce(endpoint, body, center, signal, timeoutMs);
    } catch (error) {
      if (error instanceof MosqueAbortError) throw error;
      lastError = error;
      if (i < attempts - 1) {
        await delay(backoffMs[Math.min(i, backoffMs.length - 1)], signal);
      }
    }
  }

  throw lastError instanceof Error ? lastError : new MosqueFetchError('overpass failed');
}
