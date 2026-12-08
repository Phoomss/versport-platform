const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window === 'undefined' ? 'http://localhost:4000/api/v1' : '/api/v1');

export interface ApiFetchOptions<T = unknown> extends RequestInit {
  idempotencyKey?: string;
  decode?: (payload: unknown) => T;
}

/**
 * Typed REST API Client (SRS-IF-API-01, SRS-IF-API-03, SRS-IF-API-04)
 * Automatically attaches credentials (HttpOnly Refresh Cookie) and optional Idempotency-Key.
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions<T> = {},
): Promise<T> {
  const { idempotencyKey, headers, decode, ...rest } = options;
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    throw new Error('Expected an API path');
  }

  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');
  if (typeof rest.body === 'string' && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (idempotencyKey) requestHeaders.set('Idempotency-Key', idempotencyKey);
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...rest,
    cache: 'no-store',
    headers: requestHeaders,
  });

  const json = /(?:\/|\+)json(?:\s*;|$)/i.test(response.headers.get('Content-Type') ?? '');
  if (!response.ok) {
    const errorPayload: unknown = json ? await response.json().catch(() => null) : null;
    throw Object.assign(new Error('API request failed'), {
      status: response.status,
      payload: errorPayload,
    });
  }

  if (response.status !== 204 && !json) throw new Error('Unexpected API response format');
  const payload: unknown = response.status === 204 ? undefined : await response.json();
  return decode ? decode(payload) : (payload as T);
}
