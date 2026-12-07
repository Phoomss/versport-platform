const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export interface ApiFetchOptions extends RequestInit {
  idempotencyKey?: string;
}

/**
 * Typed REST API Client (SRS-IF-API-01, SRS-IF-API-03, SRS-IF-API-04)
 * Automatically attaches credentials (HttpOnly Refresh Cookie) and optional Idempotency-Key.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { idempotencyKey, headers, ...rest } = options;

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => null);
    throw Object.assign(new Error(errorPayload?.error?.message ?? 'API request failed'), {
      status: response.status,
      payload: errorPayload,
    });
  }

  return (await response.json()) as T;
}
