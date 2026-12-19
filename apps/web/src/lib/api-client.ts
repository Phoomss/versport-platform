import { slugSchema } from '@versport/shared';
import { apiTransportMode, internalApiOrigin } from '../../transport-config.mjs';
import { ApiError, sendApiRequest, type ApiRequestOptions } from './api-http';

export { ApiError } from './api-http';

export interface ApiFetchOptions<T> extends Pick<
  ApiRequestOptions<T>,
  'decode' | 'headers' | 'signal' | 'timeoutMs'
> {
  method?: 'GET';
  audience?: 'anonymous' | 'protected';
  page?: number;
}

const publicEventPrefix = '/public/e/';
const anonymousHeaders = new Set(['accept', 'accept-language', 'x-request-id']);

/** Real transport for the public event contract. Mock adapters are selected by ScreenEntry. */
export async function apiFetch<T>(
  path: `${typeof publicEventPrefix}${string}`,
  options: ApiFetchOptions<T>,
): Promise<T> {
  if (options.audience !== undefined && options.audience !== 'anonymous') {
    throw new ApiError('configuration', 'Protected API transport is disabled');
  }
  if (options.method !== undefined && options.method !== 'GET') {
    throw new ApiError('configuration', 'Only the public event GET is enabled');
  }

  let origin = '';
  try {
    if (
      apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV) !== 'real'
    ) {
      throw new Error('Real API transport is disabled');
    }
    if (typeof window === 'undefined') {
      origin = internalApiOrigin(process.env.VERSPORT_API_INTERNAL_ORIGIN, process.env.NODE_ENV);
    }
  } catch (error) {
    throw new ApiError('configuration', (error as Error).message);
  }

  const [slug, section, article, extra] = path.slice(publicEventPrefix.length).split('/');
  const newsList = section === 'news' && article === undefined;
  if (
    !path.startsWith(publicEventPrefix) ||
    !slugSchema.safeParse(slug).success ||
    (section !== undefined &&
      section !== 'news' &&
      section !== 'tickers' &&
      section !== 'sports' &&
      section !== 'venues') ||
    (article !== undefined &&
      (!['news', 'sports'].includes(section ?? '') || !slugSchema.safeParse(article).success)) ||
    extra !== undefined ||
    (options.page !== undefined &&
      (!newsList || !Number.isSafeInteger(options.page) || options.page < 1))
  ) {
    throw new ApiError('configuration', 'Expected a public event API path');
  }

  let headers: Headers;
  try {
    headers = new Headers(options.headers);
  } catch {
    throw new ApiError('invalid-request', 'Invalid API request headers');
  }
  for (const name of headers.keys()) {
    if (!anonymousHeaders.has(name)) {
      throw new ApiError('configuration', 'Header is unavailable to anonymous requests');
    }
  }
  const query = options.page === undefined ? '' : `?page=${options.page}&limit=100`;
  return sendApiRequest((init) => fetch(`${origin}/api/v1${path}${query}`, init), {
    method: 'GET',
    decode: options.decode,
    headers,
    signal: options.signal,
    timeoutMs: options.timeoutMs,
  });
}
