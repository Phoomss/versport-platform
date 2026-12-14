import { slugSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiFetch } from '../../lib/api-client';
import type { SportEvent } from './contracts';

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
