import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildOverpassQuery,
  fetchMosques,
  MosqueAbortError,
  MosqueFetchError,
  type Mosque,
} from './mosqueApi';

const DHAKA: [number, number] = [90.4074, 23.7104];

const element = (id: number, lat: number, lng: number, tags: Record<string, string> = {}) => ({
  type: 'node',
  id,
  lat,
  lon: lng,
  tags,
});

function stubFetch(handler: (url: string, init: RequestInit) => Promise<Response>) {
  const original = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = ((url: string, init: RequestInit = {}) => {
    calls.push(String(url));
    return handler(String(url), init);
  }) as typeof fetch;
  return {
    calls,
    restore: () => {
      globalThis.fetch = original;
    },
  };
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

test('buildOverpassQuery asks for muslim places of worship inside the radius', () => {
  const query = buildOverpassQuery(DHAKA);
  assert.match(query, /religion"="muslim/);
  assert.match(query, /around:5000,23\.7104,90\.4074/);
  assert.match(query, /out center tags/);
});

test('fetchMosques maps, de-duplicates and sorts results by distance', async () => {
  const stub = stubFetch(async () =>
    jsonResponse({
      elements: [
        element(1, 23.72, 90.41, { name: 'দূরের মসজিদ' }),
        element(2, 23.7105, 90.4075, { 'name:bn': 'কাছের মসজিদ', 'contact:phone': '+8801000000000' }),
        element(2, 23.7105, 90.4075, { name: 'duplicate coordinate' }),
        { type: 'node', id: 3, tags: { name: 'no coordinates' } },
      ],
    })
  );
  try {
    const mosques: Mosque[] = await fetchMosques(DHAKA, { signal: new AbortController().signal });
    assert.equal(mosques.length, 2, 'duplicate coordinates and coordinate-less elements are dropped');
    assert.equal(mosques[0].name, 'কাছের মসজিদ', 'nearest mosque comes first');
    assert.equal(mosques[0].phone, '+8801000000000');
    assert.ok(mosques[0].distanceKm < mosques[1].distanceKm);
  } finally {
    stub.restore();
  }
});

test('fetchMosques retries after a 429 and succeeds on the second attempt', async () => {
  let attempt = 0;
  const stub = stubFetch(async () => {
    attempt += 1;
    if (attempt === 1) return jsonResponse({ remark: 'rate limited' }, 429);
    return jsonResponse({ elements: [element(7, 23.71, 90.41, { name: 'retry mosque' })] });
  });
  try {
    const mosques = await fetchMosques(DHAKA, {
      signal: new AbortController().signal,
      backoffMs: [1],
    });
    assert.equal(stub.calls.length, 2, 'exactly one retry was made');
    assert.equal(mosques.length, 1);
    assert.equal(mosques[0].name, 'retry mosque');
  } finally {
    stub.restore();
  }
});

test('fetchMosques times out a hanging request instead of waiting forever', async () => {
  const stub = stubFetch(
    (_url, init) =>
      new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError'))
        );
      })
  );
  const started = Date.now();
  try {
    await assert.rejects(
      fetchMosques(DHAKA, { signal: new AbortController().signal, timeoutMs: 30, attempts: 2, backoffMs: [1] }),
      (error: unknown) => error instanceof MosqueFetchError && error.message === 'timeout'
    );
    assert.equal(stub.calls.length, 2, 'each timed-out attempt was retried once');
    assert.ok(Date.now() - started < 2000, 'gave up quickly instead of hanging');
  } finally {
    stub.restore();
  }
});

test('fetchMosques stops immediately when the caller aborts', async () => {
  const controller = new AbortController();
  const stub = stubFetch(
    (_url, init) =>
      new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError'))
        );
      })
  );
  try {
    const pending = fetchMosques(DHAKA, { signal: controller.signal, timeoutMs: 5000 });
    controller.abort();
    await assert.rejects(pending, (error: unknown) => error instanceof MosqueAbortError);
    assert.equal(stub.calls.length, 1, 'an aborted request is not retried');
  } finally {
    stub.restore();
  }
});

test('fetchMosques rejects a malformed payload after exhausting retries', async () => {
  const stub = stubFetch(async () => new Response('<html>oops</html>', { status: 200 }));
  try {
    await assert.rejects(
      fetchMosques(DHAKA, { signal: new AbortController().signal, attempts: 2, backoffMs: [1] }),
      (error: unknown) => error instanceof MosqueFetchError
    );
    assert.equal(stub.calls.length, 2);
  } finally {
    stub.restore();
  }
});

test('fetchMosques alternates between the configured endpoints', async () => {
  const stub = stubFetch(async () => jsonResponse({}, 503));
  try {
    await assert.rejects(
      fetchMosques(DHAKA, {
        signal: new AbortController().signal,
        attempts: 3,
        backoffMs: [1],
        endpoints: ['https://a.example/api', 'https://b.example/api'],
      })
    );
    assert.deepEqual(stub.calls, [
      'https://a.example/api',
      'https://b.example/api',
      'https://a.example/api',
    ]);
  } finally {
    stub.restore();
  }
});
