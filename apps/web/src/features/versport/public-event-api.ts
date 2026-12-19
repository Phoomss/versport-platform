import { slugSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiFetch } from '../../lib/api-client';
import {
  newsItemSchema,
  paginatedNewsSchema,
  sportItemSchema,
  venueItemSchema,
} from '../../lib/api-event-admin';
import type { SportEvent } from './contracts';
import { toNewsRecord } from './news-record';

const publicStatus = ['active', 'archived'] as const satisfies readonly SportEvent['status'][];

// PublicEventProfile from the Backend controller and service. Theme stays opaque
// until FE-OPEN-09 resolves the wire-to-domain mapping.
const profile = z.object({
  id: uuidSchema,
  slug: slugSchema,
  institutionName: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  teamLabel: z.string(),
  logoUrl: z.string().nullable(),
  heroBannerUrl: z.string().nullable(),
  faviconUrl: z.string().nullable(),
  themeConfig: z.union([
    z.null(),
    z.boolean(),
    z.number(),
    z.string(),
    z.array(z.unknown()),
    z.record(z.unknown()),
  ]),
  status: z.enum(publicStatus),
  startDate: z.string().date().nullable(),
  endDate: z.string().date().nullable(),
  timezone: z.string(),
  registrationOpenAt: z.string().datetime().nullable(),
  registrationCloseAt: z.string().datetime().nullable(),
});

export function getPublicEventProfile(slug: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}`, {
    method: 'GET',
    audience: 'anonymous',
    signal,
    decode: (value) => profile.refine((event) => event.slug === slug).parse(value),
  });
}

export function getPublicVenues(slug: string, eventId: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}/venues`, {
    signal,
    decode: (value) =>
      z.array(venueItemSchema.refine((venue) => venue.eventId === eventId)).parse(value),
  });
}

export async function getPublicNews(
  slug: string,
  eventId: string,
  article?: string,
  signal?: AbortSignal,
) {
  const path = `/public/e/${slug}/news` as const;
  const published = newsItemSchema.refine(
    (item) => item.eventId === eventId && item.status === 'published',
  );
  if (article) {
    const item = await apiFetch(`${path}/${article}`, {
      signal,
      decode: (value) => published.refine((news) => news.slug === article).parse(value),
    });
    return [toNewsRecord(item)];
  }

  const items = new Map<string, ReturnType<typeof toNewsRecord>>();
  const schema = paginatedNewsSchema.extend({ items: z.array(published) });
  for (let page = 1; ; page += 1) {
    const result = await apiFetch(path, { page, signal, decode: (value) => schema.parse(value) });
    for (const item of result.items) items.set(item.id, toNewsRecord(item));
    if (page >= result.pagination.totalPages) return [...items.values()];
  }
}

export function getPublicTickers(slug: string, eventId: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}/tickers`, {
    signal,
    decode: (value) =>
      z
        .array(
          newsItemSchema.refine(
            (item) => item.eventId === eventId && item.isTicker && item.status === 'published',
          ),
        )
        .parse(value),
  });
}

export function getPublicSports(
  slug: string,
  eventId: string,
  sportSlug?: string,
  signal?: AbortSignal,
) {
  const schema = sportItemSchema.refine((sport) => sport.eventId === eventId && sport.isActive);
  if (sportSlug)
    return apiFetch(`/public/e/${slug}/sports/${sportSlug}`, {
      signal,
      decode: (value) => [schema.refine((sport) => sport.slug === sportSlug).parse(value)],
    });
  return apiFetch(`/public/e/${slug}/sports`, {
    signal,
    decode: (value) => z.array(schema).parse(value),
  });
}
