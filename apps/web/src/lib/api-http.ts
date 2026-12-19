import type { StandardErrorEnvelope } from '@versport/shared';
import { z } from 'zod';

type ApiErrorKind =
  | 'configuration'
  | 'invalid-request'
  | 'invalid-response'
  | 'http'
  | 'network'
  | 'timeout'
  | 'cancelled';

interface ApiFailure {
  status?: number;
  backend?: StandardErrorEnvelope['error'];
  retryAfterMs?: number;
  uncertainMutation?: boolean;
}

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly failure: ApiFailure = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get status() {
    return this.failure.status;
  }
}

export interface ApiRequestOptions<T, TBody = never> {
  method: 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  credentials?: 'omit' | 'same-origin';
  headers?: HeadersInit;
  signal?: AbortSignal;
  timeoutMs?: number;
  decode: (payload: unknown) => T;
  json?: { value: TBody; encode: (body: TBody) => unknown };
  idempotencyKey?: string;
}

const backendErrorSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string(),
    details: z.array(
      z.object({ field: z.string().optional(), code: z.string().optional(), message: z.string() }),
    ),
    request_id: z.string().min(1),
    timestamp: z.string().datetime(),
  }),
});

const jsonMime = /^application\/(?:json|[\w.+-]+\+json)(?:\s*;|$)/i;

function retryAfterMs(value: string | null): number | undefined {
  if (value === null) return undefined;
  if (/^\d+$/.test(value)) {
    const milliseconds = Number(value) * 1000;
    return Number.isSafeInteger(milliseconds) ? milliseconds : undefined;
  }
  if (!/^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(value)) {
    return undefined;
  }
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

function decodeRetryAfterBodyMs(text: string): number | undefined {
  try {
    const parsed = JSON.parse(text) as {
      retryAfterSeconds?: unknown;
      error?: { retryAfterSeconds?: unknown };
    };
    const sec = parsed?.retryAfterSeconds ?? parsed?.error?.retryAfterSeconds;
    if (typeof sec === 'number' && Number.isFinite(sec) && sec > 0) {
      return Math.ceil(sec) * 1000;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function decodeBackendError(text: string): StandardErrorEnvelope['error'] | undefined {
  try {
    const parsed = backendErrorSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data.error : undefined;
  } catch {
    return undefined;
  }
}

function prepareRequest<T, TBody>(options: ApiRequestOptions<T, TBody>, mutation: boolean) {
  try {
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    if (headers.has('Idempotency-Key')) throw new Error();
    if (options.idempotencyKey !== undefined) {
      const key = options.idempotencyKey.trim();
      if (!mutation || key.length < 1 || key.length > 128) throw new Error();
      headers.set('Idempotency-Key', key);
    }

    let body: string | undefined;
    if (options.json) {
      if (!mutation) throw new Error();
      body = JSON.stringify(options.json.encode(options.json.value));
      if (body === undefined) throw new Error();
      headers.set('Content-Type', 'application/json');
    }
    return { headers, body };
  } catch {
    throw new ApiError('invalid-request', 'Invalid API request headers or body');
  }
}

/** Wire handling shared by endpoint adapters. The caller supplies the validated target. */
export async function sendApiRequest<T, TBody>(
  dispatch: (init: RequestInit) => Promise<Response>,
  options: ApiRequestOptions<T, TBody>,
): Promise<T> {
  const { method, signal, timeoutMs = 10_000 } = options;
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 30_000) {
    throw new ApiError('configuration', 'API timeout must be between 1 and 30000 milliseconds');
  }
  const mutation = method !== 'GET' && method !== 'HEAD';
  const { headers, body } = prepareRequest(options, mutation);
  if (signal?.aborted) throw new ApiError('cancelled', 'API request was cancelled');
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let status: number | undefined;
  try {
    const response = await dispatch({
      method,
      headers,
      body,
      signal: controller.signal,
      credentials: options.credentials ?? 'omit',
      cache: 'no-store',
      redirect: 'error',
    });
    status = response.status;
    const contentType = response.headers.get('Content-Type');
    const json = jsonMime.test(contentType ?? '');
    const noBody = method === 'HEAD' || status === 204 || status === 205;
    const responseText = !noBody && (response.ok || json) ? await response.text() : '';
    controller.signal.throwIfAborted();
    if (!response.ok) {
      throw new ApiError('http', `API request failed (HTTP ${status})`, {
        status,
        backend: json ? decodeBackendError(responseText) : undefined,
        retryAfterMs:
          status === 423 || status === 429 || status === 503
            ? (retryAfterMs(response.headers.get('Retry-After')) ??
              (json ? decodeRetryAfterBodyMs(responseText) : undefined))
            : undefined,
        uncertainMutation: mutation && (status === 408 || status >= 500),
      });
    }

    try {
      if (!noBody && !json && (contentType !== null || responseText !== '')) throw new Error();
      if (responseText === '') return options.decode(undefined);
      return options.decode(JSON.parse(responseText));
    } catch {
      throw new ApiError('invalid-response', 'API response did not match the expected format', {
        status,
        uncertainMutation: mutation,
      });
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const failure = { status, uncertainMutation: mutation };
    if (timedOut) throw new ApiError('timeout', 'API request timed out', failure);
    if (controller.signal.aborted)
      throw new ApiError('cancelled', 'API request was cancelled', failure);
    throw new ApiError('network', 'API request could not be completed', failure);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
