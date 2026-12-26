import { slugSchema, uuidSchema } from '@versport/shared';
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
const publicCollections = ['news', 'tickers', 'sports', 'teams', 'venues', 'matches', 'medals', 'media'];
const matchFilterIds = new Set(['sportId', 'divisionId', 'teamId', 'venueId']);
const matchStatuses = new Set(['scheduled', 'live', 'finished', 'postponed', 'cancelled']);

function validMatchFilter(key: string, value: string) {
  if (matchFilterIds.has(key)) return uuidSchema.safeParse(value).success;
  if (key === 'status') return matchStatuses.has(value);
  if (key !== 'date' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function hasControlCharacter(value: string) {
  return [...value].some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127;
  });
}

export const newsCategory = (value: string) => {
  const category = value.trim();
  return category.length <= 64 && !hasControlCharacter(category) ? category : '';
};

function allowedPublicPath(path: string) {
  if (
    !path.startsWith(publicEventPrefix) ||
    path !== path.trim() ||
    /[#\\]/.test(path) ||
    hasControlCharacter(path)
  ) {
    return false;
  }
  const [pathname, query, extraQuery] = path.slice(publicEventPrefix.length).split('?');
  if (extraQuery !== undefined || pathname === undefined) return false;
  const [slug, resource, id, child, extra] = pathname.split('/');
  if (!slugSchema.safeParse(slug).success || extra !== undefined) return false;
  if (query !== undefined) {
    if ((resource !== 'news' && resource !== 'matches') || id !== undefined || !query) return false;
    const params = new URLSearchParams(query);
    for (const [key, value] of params) {
      if (params.getAll(key).length !== 1) return false;
      if (resource === 'matches') {
        if (!validMatchFilter(key, value)) return false;
        continue;
      }
      if (key === 'category' && newsCategory(value) === value && value) continue;
      if (
        (key === 'page' || key === 'limit') &&
        /^[1-9]\d*$/.test(value) &&
        Number.isSafeInteger(Number(value)) &&
        Number(value) <= (key === 'limit' ? 100 : 1_000_000)
      )
        continue;
      return false;
    }
    return params.size > 0;
  }
  if (child !== undefined)
    return resource === 'divisions' && uuidSchema.safeParse(id).success &&
      ['entries', 'bracket', 'standings', 'placements'].includes(child);
  if (id !== undefined)
    return (resource === 'news' || resource === 'sports') && slugSchema.safeParse(id).success;
  return resource === undefined || publicCollections.includes(resource);
}

type PublicApiPath = `${typeof publicEventPrefix}${string}` | typeof publicEventsCatalogPath;

/** Real transport for the public event contract. Mock adapters are selected by ScreenEntry. */
export async function apiFetch<T>(path: PublicApiPath, options: ApiFetchOptions<T>): Promise<T> {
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
<<<<<<< HEAD
    const paginatedCollection = /^\/public\/e\/[^/]+\/(news|media)$/.test(path);
=======
    const [slug, section, article, extra, tail] = path.slice(publicEventPrefix.length).split('/');
    const paginatedSection = (section === 'news' || section === 'media') && article === undefined;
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
>>>>>>> origin/develop
    if (
      !allowedPublicPath(path) ||
      options.limit !== undefined ||
      options.status !== undefined ||
      options.search !== undefined ||
      (options.page !== undefined &&
        (!paginatedCollection || !Number.isSafeInteger(options.page) || options.page < 1))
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
