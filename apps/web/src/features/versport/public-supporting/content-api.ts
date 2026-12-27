import { colorHexSchema, slugSchema, stripHtmlTags, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiFetch } from '../../../lib/api-client';

interface PublicEventScope {
  id: string;
  slug: string;
}

const scoped = (id: string) => z.literal(id);
const text = z.string();
const nullableText = text.nullable();
const title = text.trim().min(1);
const newsCategorySchema = text.trim().min(1).max(64);
const news = z.object({
  slug: slugSchema,
  title,
  category: newsCategorySchema,
  isPinned: z.boolean(),
  status: z.literal('published'),
  publishedAt: z.string().datetime().nullable(),
});
const article = news.extend({ content: text.max(100_000), coverImage: nullableText });
const sport = z.object({
  id: uuidSchema,
  name: title,
  slug: slugSchema,
  sportCategory: z.enum(['team', 'individual']),
  isActive: z.literal(true),
});
const division = z.object({
  id: uuidSchema,
  name: title,
  format: z.enum(['knockout', 'round_robin', 'group_knockout', 'ranking', 'esports']),
});
const team = z.object({
  id: uuidSchema,
  name: title,
  shortName: nullableText,
  colorHex: colorHexSchema.nullable(),
  logoUrl: nullableText,
});
const venue = z.object({
  id: uuidSchema,
  name: title,
  locationNote: nullableText,
  mapLat: z.number().finite().min(-90).max(90).nullable(),
  mapLng: z.number().finite().min(-180).max(180).nullable(),
  mapImageUrl: nullableText,
  googleMapsUrl: nullableText,
});

export type PublicNews = Omit<z.infer<typeof news>, 'status'>;
export type PublicTeam = z.infer<typeof team>;
export type PublicVenue = z.infer<typeof venue>;

// Zod projects only named fields before returning data to TanStack Query.
// Scope IDs used to validate the response are dropped unless needed by the UI.
function parseForEvent<T>(schema: z.ZodType<T>, eventId: string, payload: unknown): T {
  z.object({ eventId: scoped(eventId) }).parse(payload);
  return schema.parse(payload);
}

function request<T>(
  event: PublicEventScope,
  suffix: string,
  decode: (value: unknown) => T,
  signal?: AbortSignal,
) {
  return apiFetch(`/public/e/${event.slug}/${suffix}`, {
    method: 'GET',
    audience: 'anonymous',
    decode,
    signal,
  });
}

export function readNews(
  event: PublicEventScope,
  page: number,
  category: string,
  signal?: AbortSignal,
  limit = 20,
) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (category) query.set('category', category);
  const pagination = z
    .object({
      page: z.literal(page),
      limit: z.literal(limit),
      total: z.number().int().nonnegative(),
      totalPages: z.number().int().nonnegative(),
    })
    .refine((value) => value.totalPages === Math.ceil(value.total / limit));
  const items = news
    .extend({
      eventId: scoped(event.id),
      coverImage: nullableText.optional(),
      content: text.optional(),
    })
    .refine((item) => !category || item.category === category)
    .transform(({ eventId: _eventId, status: _status, content, ...item }) => ({
      ...item,
      summary: content
        ? stripHtmlTags(content).replace(/\s+/g, ' ').trim().slice(0, 160)
        : undefined,
    }));
  const result = z.object({ items: z.array(items).max(limit), pagination });
  return request(event, `news?${query}`, (data) => result.parse(data), signal);
}

export function readArticle(event: PublicEventScope, slug: string, signal?: AbortSignal) {
  const schema = article
    .extend({ slug: z.literal(slug), eventId: scoped(event.id) })
    .transform(({ eventId: _eventId, status: _status, ...item }) => item);
  return request(event, `news/${slug}`, (data) => schema.parse(data), signal);
}

export function readTickers(event: PublicEventScope, signal?: AbortSignal) {
  const item = news
    .extend({
      eventId: scoped(event.id),
      isTicker: z.literal(true),
      tickerExpiresAt: z.string().datetime().nullable(),
    })
    .transform(({ slug, title, tickerExpiresAt }) => ({ slug, title, tickerExpiresAt }));
  return request(event, 'tickers', (data) => z.array(item).max(10).parse(data), signal);
}

function sportSchema(eventId: string) {
  return sport
    .extend({
      eventId: scoped(eventId),
      divisions: z.array(division.extend({ eventId: scoped(eventId), sportId: uuidSchema })),
    })
    .refine((item) => item.divisions.every(({ sportId }) => sportId === item.id))
    .transform(({ eventId: _eventId, isActive: _isActive, divisions, ...item }) => ({
      ...item,
      divisions: divisions.map(({ id, name, format }) => ({ id, name, format })),
    }));
}

export function readSports(event: PublicEventScope, signal?: AbortSignal) {
  return request(event, 'sports', (data) => z.array(sportSchema(event.id)).parse(data), signal);
}

export function readSport(event: PublicEventScope, slug: string, signal?: AbortSignal) {
  const details = z.object({
    coverImage: nullableText,
    description: nullableText,
    rulesContent: nullableText,
    rulebookUrl: nullableText,
    defaultVenueId: uuidSchema.nullable(),
  });
  const schema = z
    .intersection(sportSchema(event.id), details)
    .refine((sport) => sport.slug === slug);
  return request(event, `sports/${slug}`, (data) => schema.parse(data), signal);
}

export function readTeams(event: PublicEventScope, signal?: AbortSignal) {
  return request(
    event,
    'teams',
    (data) =>
      z
        .array(z.unknown())
        .parse(data)
        .map((item) => parseForEvent(team, event.id, item)),
    signal,
  );
}

export function readVenues(event: PublicEventScope, signal?: AbortSignal) {
  return request(
    event,
    'venues',
    (data) =>
      z
        .array(z.unknown())
        .parse(data)
        .map((item) => parseForEvent(venue, event.id, item)),
    signal,
  );
}

export function readEntries(event: PublicEventScope, divisionId: string, signal?: AbortSignal) {
  const row = z
    .object({
      eventId: scoped(event.id),
      divisionId: z.literal(divisionId),
      teamId: uuidSchema,
      athleteId: uuidSchema.nullable(),
      status: z.enum(['active', 'withdrawn', 'disqualified']),
      team: team.pick({ id: true, name: true }).optional(),
    })
    .refine((entry) => !entry.team || entry.team.id === entry.teamId);
  return request(
    event,
    `divisions/${divisionId}/entries`,
    (data) =>
      z
        .array(row)
        .parse(data)
        .flatMap((entry) =>
          entry.status === 'active' && entry.athleteId === null && entry.team ? [entry.team] : [],
        ),
    signal,
  );
}
