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
  limit?: number;
  status?: 'active' | 'archived';
  search?: string;
}

const publicEventPrefix = '/public/e/';
const publicEventsCatalogPath = '/public/events';
const anonymousHeaders = new Set(['accept', 'accept-language', 'x-request-id']);

type PublicApiPath = `${typeof publicEventPrefix}${string}` | typeof publicEventsCatalogPath;

/** Real transport for the public event contract. Mock adapters are selected by ScreenEntry. */
export async function apiFetch<T>(
  path: PublicApiPath,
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

  const isCatalog = path === publicEventsCatalogPath;
  let query = '';

  if (isCatalog) {
    const params = new URLSearchParams();
    if (options.page !== undefined) {
      if (!Number.isSafeInteger(options.page) || options.page < 1) {
        throw new ApiError('configuration', 'Expected a valid page number');
      }
      params.set('page', String(options.page));
    }
    if (options.limit !== undefined) {
      if (!Number.isSafeInteger(options.limit) || options.limit < 1 || options.limit > 100) {
        throw new ApiError('configuration', 'Expected a valid limit');
      }
      params.set('limit', String(options.limit));
    }
    if (options.status !== undefined) {
      if (options.status !== 'active' && options.status !== 'archived') {
        throw new ApiError('configuration', 'Expected a valid public status');
      }
      params.set('status', options.status);
    }
    const trimmedSearch = options.search?.trim();
    if (trimmedSearch) {
      params.set('search', trimmedSearch.slice(0, 100));
    }
    const qs = params.toString();
    query = qs ? `?${qs}` : '';
  } else {
    const [slug, section, article, extra, tail] = path.slice(publicEventPrefix.length).split('/');
    const paginatedSection =
      (section === 'news' || section === 'media') && article === undefined;
    const isDivisionSubresource =
      section === 'divisions' &&
      article !== undefined &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(article) &&
      (extra === 'entries' || extra === 'placements' || extra === 'bracket') &&
      tail === undefined;
    const isStandardSection =
      (section === undefined ||
        section === 'news' ||
        section === 'tickers' ||
        section === 'media' ||
        section === 'sports' ||
        section === 'venues' ||
        section === 'teams' ||
        section === 'matches' ||
        section === 'medals') &&
      (article === undefined ||
        (['news', 'sports'].includes(section ?? '') && slugSchema.safeParse(article).success)) &&
      extra === undefined &&
      tail === undefined;
    if (
      !path.startsWith(publicEventPrefix) ||
      !slugSchema.safeParse(slug).success ||
      (!isStandardSection && !isDivisionSubresource) ||
      options.limit !== undefined ||
      options.status !== undefined ||
      options.search !== undefined ||
      (options.page !== undefined &&
        (!paginatedSection || !Number.isSafeInteger(options.page) || options.page < 1))
    ) {
      throw new ApiError('configuration', 'Expected a public event API path');
    }
    query = options.page === undefined ? '' : `?page=${options.page}&limit=100`;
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
  return sendApiRequest((init) => fetch(`${origin}/api/v1${path}${query}`, init), {
    method: 'GET',
    decode: options.decode,
    headers,
    signal: options.signal,
    timeoutMs: options.timeoutMs,
  });
}
