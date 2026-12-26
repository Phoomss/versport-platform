import { mock } from 'node:test';
import { expect, test } from '@playwright/test';
<<<<<<< HEAD
import { getPublicEventProfile } from '../../../apps/web/src/features/versport/public-event-api';
import { readArticle, readNews } from '../../../apps/web/src/features/versport/public-supporting/content-api';
=======
import {
  getPublicEventProfile,
  getPublicNews,
} from '../../../apps/web/src/features/versport/public-event-api';
>>>>>>> origin/develop
import { apiFetch, type ApiFetchOptions } from '../../../apps/web/src/lib/api-client';
import { sendApiRequest, type ApiRequestOptions } from '../../../apps/web/src/lib/api-http';
import { apiTransportMode, internalApiOrigin } from '../../../apps/web/transport-config.mjs';

const path = '/public/e/int01-synthetic';
const timestamp = '2026-12-14T00:00:00.000Z';
const syntheticEvent = {
  id: '10000000-0000-4000-8000-000000000001',
  slug: 'int01-synthetic',
  institutionName: 'Synthetic University',
  name: 'Synthetic Event',
  description: null,
  teamLabel: 'Team',
  logoUrl: null,
  heroBannerUrl: null,
  faviconUrl: null,
  status: 'active',
  themeConfig: null,
  startDate: '2026-12-14',
  endDate: null,
  timezone: 'Asia/Bangkok',
  registrationOpenAt: timestamp,
  registrationCloseAt: null,
};

const decodeCount = (payload: unknown) => {
  if (typeof payload !== 'number') throw new Error('Expected a number');
  return payload;
};
const readOptions = { method: 'GET', decode: decodeCount } satisfies ApiRequestOptions<number>;

const unexpectedFetch = async () => {
  throw new Error('Unexpected fetch in a configuration test');
};

function withAbort(init: RequestInit): Promise<Response> {
  return new Promise((_, reject) => {
    init.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
  });
}

test.describe('INT-01 controlled HTTP transport', () => {
  test('validates JSON and sends only explicitly configured headers', async () => {
    const dispatch = mock.fn(async (init: RequestInit) => {
      expect(init).toMatchObject({
        method: 'GET',
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
      });
      expect(Object.fromEntries(new Headers(init.headers))).toEqual({
        accept: 'application/json',
        'x-request-id': 'synthetic-request',
      });
      return new Response('3', {
        headers: { 'Content-Type': 'application/vnd.versport+json; charset=utf-8' },
      });
    });
    await expect(
      sendApiRequest(dispatch, {
        ...readOptions,
        headers: { 'X-Request-Id': 'synthetic-request' },
      }),
    ).resolves.toBe(3);
    expect(dispatch.mock.callCount()).toBe(1);
  });

  test('maps 204 and empty bodies to undefined for the decoder', async () => {
    for (const status of [200, 204, 205]) {
      const dispatch = async () => new Response(null, { status });
      await expect(
        sendApiRequest(dispatch, {
          method: 'GET',
          decode: (value) => {
            expect(value).toBeUndefined();
            return 'empty';
          },
        }),
      ).resolves.toBe('empty');
      await expect(sendApiRequest(dispatch, readOptions)).rejects.toMatchObject({
        kind: 'invalid-response',
        status,
      });
    }
  });

  test('rejects malformed JSON, mismatched schemas and unexpected content types', async () => {
    await expect(
      sendApiRequest(async () => new Response(null, { headers: { 'Content-Type': 'text/html' } }), {
        method: 'GET',
        decode: () => undefined,
      }),
    ).rejects.toMatchObject({ kind: 'invalid-response', status: 200 });
    for (const [body, mime] of [
      ['{', 'application/json'],
      [' ', 'application/json'],
      ['{}', 'application/json'],
      ['3', 'text/html'],
      ['3', 'text/json'],
    ]) {
      await expect(
        sendApiRequest(
          async () => new Response(body, { headers: { 'Content-Type': mime! } }),
          readOptions,
        ),
      ).rejects.toMatchObject({ kind: 'invalid-response', status: 200 });
    }
  });

  test('normalizes Backend errors and retains statuses when the error envelope is missing', async () => {
    const backend = {
      code: 'VALIDATION_FAILED',
      message: 'Synthetic validation error',
      details: [{ field: 'score', message: 'Required' }],
      request_id: 'synthetic-request',
      timestamp,
    };
    for (const status of [401, 403, 404, 409, 422, 429, 500, 503]) {
      const result = sendApiRequest(
        async () => Response.json({ error: { ...backend, ignored: true } }, { status }),
        readOptions,
      );
      await expect(result).rejects.toMatchObject({
        kind: 'http',
        status,
        failure: { backend, uncertainMutation: false },
      });
      await expect(result.catch((error: unknown) => error)).resolves.not.toHaveProperty(
        'failure.backend.ignored',
      );
    }
    for (const response of [
      new Response('<html>Unavailable</html>', { status: 503 }),
      new Response('{', { status: 503, headers: { 'Content-Type': 'application/json' } }),
      Response.json({ error: { message: 'Synthetic incomplete envelope' } }, { status: 503 }),
    ]) {
      await expect(sendApiRequest(async () => response, readOptions)).rejects.toMatchObject({
        kind: 'http',
        status: 503,
        failure: { backend: undefined },
      });
    }
  });

  test('reads Retry-After seconds and dates for 429 and 503', async () => {
    const future = new Date(Date.now() + 60_000).toUTCString();
    for (const [status, header, expected] of [
      [429, '12', 12_000],
      [503, '0', 0],
      [429, '-1', undefined],
      [503, '99999999999999999999999999', undefined],
      [422, '10', undefined],
    ] as const) {
      await expect(
        sendApiRequest(
          async () => new Response(null, { status, headers: { 'Retry-After': header } }),
          readOptions,
        ),
      ).rejects.toMatchObject({ status, failure: { retryAfterMs: expected } });
    }
    await expect(
      sendApiRequest(
        async () => new Response(null, { status: 503, headers: { 'Retry-After': future } }),
        readOptions,
      ),
    ).rejects.toMatchObject({ failure: { retryAfterMs: expect.any(Number) } });
  });

  test('honors timeouts before headers and while reading the response body', async () => {
    await expect(sendApiRequest(withAbort, { ...readOptions, timeoutMs: 5 })).rejects.toMatchObject(
      { kind: 'timeout' },
    );
    await expect(
      sendApiRequest(
        async (init) =>
          new Response(
            new ReadableStream({
              start(controller) {
                init.signal?.addEventListener('abort', () => controller.error(init.signal?.reason));
              },
            }),
            { headers: { 'Content-Type': 'application/json' } },
          ),
        { ...readOptions, timeoutMs: 5 },
      ),
    ).rejects.toMatchObject({ kind: 'timeout', status: 200 });
    await expect(
      sendApiRequest(withAbort, { ...readOptions, timeoutMs: 30_001 }),
    ).rejects.toMatchObject({ kind: 'configuration' });
  });

  test('distinguishes pre-dispatch cancellation from an interrupted mutation', async () => {
    const cancelled = new AbortController();
    cancelled.abort('synthetic private reason');
    const dispatch = mock.fn(withAbort);
    await expect(
      sendApiRequest(dispatch, { ...readOptions, signal: cancelled.signal }),
    ).rejects.toMatchObject({ kind: 'cancelled', failure: {} });
    expect(dispatch.mock.callCount()).toBe(0);

    const controller = new AbortController();
    const pending = sendApiRequest(dispatch, {
      ...readOptions,
      method: 'PATCH',
      signal: controller.signal,
    });
    controller.abort('synthetic private reason');
    await expect(pending).rejects.toMatchObject({
      kind: 'cancelled',
      failure: { uncertainMutation: true },
      message: 'API request was cancelled',
    });
    expect(dispatch.mock.callCount()).toBe(1);
  });

  test('validates typed request bodies and sends only explicitly supplied idempotency keys', async () => {
    const dispatch = mock.fn(async (_init: RequestInit) => Response.json(3));
    const options = {
      method: 'PATCH',
      decode: decodeCount,
      json: {
        value: { count: 2 },
        encode: (body: { count: number }) => ({ count: decodeCount(body.count) }),
      },
    } as const;
    await sendApiRequest(dispatch, options);
    await sendApiRequest(dispatch, { ...options, idempotencyKey: 'synthetic-key' });
    const [withoutKey, withKey] = dispatch.mock.calls.map(({ arguments: [init] }) => init);
    expect(new Headers(withoutKey!.headers).has('Idempotency-Key')).toBe(false);
    expect(new Headers(withKey!.headers).get('Idempotency-Key')).toBe('synthetic-key');
    expect(new Headers(withKey!.headers).get('Content-Type')).toBe('application/json');
    expect(withKey!.body).toBe('{"count":2}');
    for (const rejected of [
      () => sendApiRequest(dispatch, { ...readOptions, idempotencyKey: 'read-key' }),
      () => sendApiRequest(dispatch, { ...options, headers: { 'Idempotency-Key': 'manual-key' } }),
      () => sendApiRequest(dispatch, { ...options, idempotencyKey: 'a'.repeat(129) }),
      () =>
        sendApiRequest(dispatch, {
          ...options,
          json: { ...options.json, encode: () => undefined },
        }),
    ]) {
      await expect(rejected()).rejects.toMatchObject({ kind: 'invalid-request' });
    }
    expect(dispatch.mock.callCount()).toBe(2);
  });

  test('never retries or converts failed or uncertain mutations to success', async () => {
    const options = { ...readOptions, method: 'POST', idempotencyKey: 'synthetic-key' } as const;
    for (const [respond, kind, uncertainMutation] of [
      [
        async () => {
          throw new Error('sensitive upstream URL');
        },
        'network',
        true,
      ],
      [async () => new Response(null, { status: 503 }), 'http', true],
      [async () => new Response(null, { status: 409 }), 'http', false],
      [async () => Response.json('invalid success body'), 'invalid-response', true],
    ] as const) {
      const dispatch = mock.fn(respond);
      const result = sendApiRequest(dispatch, options);
      await expect(result).rejects.toMatchObject({ kind, failure: { uncertainMutation } });
      await expect(result).rejects.not.toThrow('sensitive upstream URL');
      expect(dispatch.mock.callCount()).toBe(1);
    }
  });
});

test.describe('INT-01 transport selection', () => {
  let previousMode: string | undefined;
  let previousOrigin: string | undefined;

  test.beforeEach(() => {
    previousMode = process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    previousOrigin = process.env.VERSPORT_API_INTERNAL_ORIGIN;
    process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = 'real';
    process.env.VERSPORT_API_INTERNAL_ORIGIN = 'http://api:4000';
  });

  test.afterEach(() => {
    if (previousMode === undefined) delete process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    else process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = previousMode;
    if (previousOrigin === undefined) delete process.env.VERSPORT_API_INTERNAL_ORIGIN;
    else process.env.VERSPORT_API_INTERNAL_ORIGIN = previousOrigin;
    mock.restoreAll();
  });

  test('defaults to Mock in development/test and disables Mock in production', () => {
    expect(apiTransportMode(undefined, 'development')).toBe('mock');
    expect(apiTransportMode('mock', 'test')).toBe('mock');
    expect(apiTransportMode(undefined, 'production')).toBe('disabled');
    expect(apiTransportMode('real', 'production')).toBe('real');
    expect(() => apiTransportMode('mock', 'production')).toThrow('Invalid');
    expect(() => apiTransportMode('typo', 'development')).toThrow('Invalid');
  });

  test('uses the fixed configured upstream on the server and a relative URL in the browser', async () => {
    const fetch = mock.method(globalThis, 'fetch', (async () =>
      Response.json(syntheticEvent)) as typeof globalThis.fetch);
    await expect(getPublicEventProfile(syntheticEvent.slug)).resolves.toEqual(syntheticEvent);
    expect(fetch.mock.calls[0]?.arguments[0]).toBe('http://api:4000/api/v1' + path);
    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    try {
      process.env.VERSPORT_API_INTERNAL_ORIGIN = 'http://untrusted.test';
      await expect(getPublicEventProfile(syntheticEvent.slug)).resolves.toEqual(syntheticEvent);
      expect(fetch.mock.calls[1]?.arguments[0]).toBe('/api/v1' + path);
      const init = fetch.mock.calls[1]?.arguments[1] as RequestInit;
      expect(init.credentials).toBe('omit');
      expect(Object.fromEntries(new Headers(init.headers))).toEqual({ accept: 'application/json' });
    } finally {
      Reflect.deleteProperty(globalThis, 'window');
    }
  });

  test('reads published news from the scoped anonymous list and detail endpoints', async () => {
    const item = {
      id: '10000000-0000-4000-8000-000000000002',
      eventId: syntheticEvent.id,
      authorId: '10000000-0000-4000-8000-000000000003',
      title: 'Public notice',
      slug: 'public-notice',
      category: 'general',
      content: '<p>Public update</p>',
      coverImage: null,
      status: 'published',
      isPinned: true,
      isTicker: false,
      tickerExpiresAt: null,
      publishedAt: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const fetch = mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
      expect(init.credentials).toBe('omit');
      expect(init.method).toBe('GET');
      if (url.endsWith(`${path}/news?page=1&limit=100`)) {
        return Response.json({
          items: [item],
          pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url.endsWith(`${path}/news/public-notice`)) return Response.json(item);
      return Response.json({ ...item, slug: 'draft-news', status: 'draft' });
    });
<<<<<<< HEAD
    const list = await readNews(syntheticEvent, 1, '', undefined, 100);
    expect(list.items).toMatchObject([{ title: item.title }]);
    expect(list.items[0]).not.toHaveProperty('authorId');
    expect(list.items[0]).not.toHaveProperty('content');
    const article = await readArticle(syntheticEvent, item.slug);
    expect(article.content).toBe(item.content);
    expect(article).not.toHaveProperty('authorId');
    await expect(readArticle(syntheticEvent, 'draft-news')).rejects.toMatchObject({
      kind: 'invalid-response',
    });
=======
    await expect(getPublicNews(syntheticEvent.slug, syntheticEvent.id)).resolves.toMatchObject([
      { name: item.title },
    ]);
    await expect(
      getPublicNews(syntheticEvent.slug, syntheticEvent.id, item.slug),
    ).resolves.toMatchObject([{ body: item.content }]);
    await expect(
      getPublicNews(syntheticEvent.slug, syntheticEvent.id, 'draft-news'),
    ).rejects.toMatchObject({ kind: 'invalid-response' });
>>>>>>> origin/develop
    expect(fetch.mock.callCount()).toBe(3);
  });

  test('rejects untrusted origins and invalid paths before fetch', async () => {
    const fetch = mock.method(globalThis, 'fetch', unexpectedFetch);
    expect(internalApiOrigin('http://localhost:4000', 'development')).toBe('http://localhost:4000');
    expect(internalApiOrigin('http://127.0.0.1:4000', 'test')).toBe('http://127.0.0.1:4000');
    expect(() => internalApiOrigin('http://localhost:4000', 'production')).toThrow('Invalid');
    for (const origin of [
      undefined,
      '',
      'https://external.test',
      'http://api:4000/path',
      'http://api:4000/',
      'http://api:4000?x=1',
      'http://api:4000@external.test',
    ]) {
      if (origin === undefined) delete process.env.VERSPORT_API_INTERNAL_ORIGIN;
      else process.env.VERSPORT_API_INTERNAL_ORIGIN = origin;
      await expect(getPublicEventProfile(syntheticEvent.slug)).rejects.toMatchObject({
        kind: 'configuration',
      });
    }
    process.env.VERSPORT_API_INTERNAL_ORIGIN = 'http://api:4000';
    for (const target of [
      '/public/e/versport-demo/teams/01937a3e-1234-7a2b-8a5c-123456789abc',
      '/public/e/versport-demo/venues/qr/private-token',
      '/public/e/versport-demo/matches/01937a3e-1234-7a2b-8a5c-123456789abc',
      '/public/e/versport-demo/matches?page=1',
      '/public/e/versport-demo/matches?status=official',
      '/public/e/versport-demo/matches?date=2026-02-30',
      '/public/e/versport-demo/matches?teamId=invalid',
      '/public/e/versport-demo/matches?status=finished&status=live',
      '/public/e/versport-demo/news?page=1&page=2',
      '/public/e/versport-demo/news?status=draft',
      '/public/e/versport-demo/divisions/invalid/entries',
      '//external.test',
      'https://external.test',
      '/auth/login',
      '/public/e/a/b',
      '/public/e/aa/..',
      '/public/e/%2e%2e',
      '/public/e/aa?x=1',
      '/public/e/aa#fragment',
      '/public/e/aa\\bb',
      '/public/e/aa\n',
    ]) {
      await expect(apiFetch(target as typeof path, readOptions)).rejects.toMatchObject({
        kind: 'configuration',
      });
    }
    expect(fetch.mock.callCount()).toBe(0);
  });

  test('blocks protected requests, mutation methods and credential headers', async () => {
    const fetch = mock.method(globalThis, 'fetch', unexpectedFetch);
    await expect(apiFetch(path, { ...readOptions, audience: 'protected' })).rejects.toMatchObject({
      kind: 'configuration',
    });
    await expect(
      apiFetch(path, { ...readOptions, method: 'PATCH' } as unknown as ApiFetchOptions<number>),
    ).rejects.toMatchObject({ kind: 'configuration' });
    for (const header of [
      'Authorization',
      'Cookie',
      'X-CSRF-Token',
      'X-API-Key',
      'Idempotency-Key',
    ]) {
      await expect(
        apiFetch(path, { ...readOptions, headers: { [header]: 'synthetic' } }),
      ).rejects.toMatchObject({ kind: 'configuration' });
    }
    expect(fetch.mock.callCount()).toBe(0);
  });

  test('fails closed on incompatible profiles and never falls back to fixture data', async () => {
    const fetch = mock.method(globalThis, 'fetch', async () =>
      Response.json({ ...syntheticEvent, status: 'draft' }),
    );
    await expect(getPublicEventProfile(syntheticEvent.slug)).rejects.toMatchObject({
      kind: 'invalid-response',
    });
    fetch.mock.mockImplementation(async () =>
      Response.json({ ...syntheticEvent, slug: 'another-event' }),
    );
    await expect(getPublicEventProfile(syntheticEvent.slug)).rejects.toMatchObject({
      kind: 'invalid-response',
    });
    fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }));
    await expect(getPublicEventProfile(syntheticEvent.slug)).rejects.toMatchObject({
      kind: 'http',
      status: 404,
    });
    fetch.mock.mockImplementation(async () => {
      throw new Error('Network failure');
    });
    await expect(getPublicEventProfile(syntheticEvent.slug)).rejects.toMatchObject({
      kind: 'network',
    });
    process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = 'mock';
    await expect(getPublicEventProfile(syntheticEvent.slug)).rejects.toMatchObject({
      kind: 'configuration',
    });
    expect(fetch.mock.callCount()).toBe(4);
  });
});
