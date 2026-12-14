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
}

const publicEventPrefix = '/public/e/';
const anonymousHeaders = new Set(['accept', 'accept-language', 'x-request-id']);
const publicCollections = ['news', 'tickers', 'sports', 'teams', 'venues'];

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
    if (resource !== 'news' || id !== undefined || !query) return false;
    const params = new URLSearchParams(query);
    for (const [key, value] of params) {
      if (params.getAll(key).length !== 1) return false;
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
    return resource === 'divisions' && uuidSchema.safeParse(id).success && child === 'entries';
  if (id !== undefined)
    return (resource === 'news' || resource === 'sports') && slugSchema.safeParse(id).success;
  return resource === undefined || publicCollections.includes(resource);
}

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

  if (!allowedPublicPath(path)) {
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
  return sendApiRequest((init) => fetch(`${origin}/api/v1${path}`, init), {
    method: 'GET',
    decode: options.decode,
    headers,
    signal: options.signal,
    timeoutMs: options.timeoutMs,
  });
}
