import { slugSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiFetch } from '../../lib/api-client';
import { sportItemSchema } from '../../lib/api-event-admin';
import type { SportEvent } from './contracts';

const publicStatus = ['active', 'archived'] as const satisfies readonly SportEvent['status'][];

// Keep the wire shape independent of the theme adapter so an unsupported
// published configuration can fall back without hiding the event.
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
  timezone: z.string().refine((value) => {
    try {
      new Intl.DateTimeFormat('th-TH', { timeZone: value });
      return true;
    } catch {
      return false;
    }
  }),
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

export type PublicEventProfile = z.infer<typeof profile>;

export function getPublicSports(slug: string, eventId: string) {
  const schema = sportItemSchema.refine((sport) => sport.eventId === eventId && sport.isActive);
  return apiFetch(`/public/e/${slug}/sports`, {
    decode: (value) => z.array(schema).parse(value),
  });
}
