import {
  competitionTrackSchema,
  type CompetitionTrack,
  qualificationConfigV1Schema,
  scoreDetailV1Schema,
  scoringConfigV1Schema,
  slugSchema,
  themeConfigV1Schema,
  tieBreakerRulesV1Schema,
  uuidSchema,
  type QualificationConfigV1,
  type ScoreDetailV1,
  type ScoringConfigV1,
  type ThemeConfigV1,
  type TieBreakerRulesV1,
} from '@versport/shared';
import { z } from 'zod';
import { apiTransportMode, internalApiOrigin } from '../../transport-config.mjs';
import { ApiError, sendApiRequest } from './api-http';

const eventStatusSchema = z.enum(['draft', 'pending', 'active', 'suspended', 'archived']);
const newsStatusSchema = z.enum(['draft', 'scheduled', 'published', 'archived']);
const sportCategorySchema = z.enum(['team', 'individual']);
const divisionFormatSchema = z.enum([
  'knockout',
  'round_robin',
  'group_knockout',
  'ranking',
  'esports',
]);
const thirdPlaceRuleSchema = z.enum(['single', 'shared']);
const scoreTypeSchema = z.enum(['points', 'sets', 'time', 'esports']);
const entryStatusSchema = z.enum(['active', 'withdrawn', 'disqualified']);
const matchStatusSchema = z.enum(['scheduled', 'live', 'finished', 'postponed', 'cancelled']);
const resultStatusSchema = z.enum([
  'pending',
  'live_provisional',
  'submitted',
  'verified',
  'official',
  'disputed',
]);
const matchOutcomeSchema = z.enum(['win', 'loss', 'draw', 'bye', 'walkover', 'dq', 'cancelled']);
const medalTypeSchema = z.enum(['gold', 'silver', 'bronze', 'none']);
const eventRoleSchema = z.enum(['event_admin', 'team_manager', 'scorekeeper']);

const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

// ---------------------------------------------------------------------------
// 1. Settings & Assets
// ---------------------------------------------------------------------------

const eventSettingsSchema = z.object({
  id: uuidSchema,
  slug: slugSchema,
  institutionName: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  teamLabel: z.string(),
  logoUrl: z.string().nullable(),
  heroBannerUrl: z.string().nullable(),
  faviconUrl: z.string().nullable(),
  themeConfig: z.unknown(),
  status: eventStatusSchema,
  isPublic: z.boolean(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  timezone: z.string(),
  registrationOpenAt: z.string().nullable(),
  registrationCloseAt: z.string().nullable(),
  approvedBy: z.string().nullable(),
  approvedAt: z.string().nullable(),
  clonedFromEventId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const uploadAssetResultSchema = z.object({
  assetType: z.enum(['logo', 'hero_banner', 'favicon', 'social_card_logo', 'social_card_bg']),
  url: z.string(),
  key: z.string(),
  mimeType: z.string(),
});

// ---------------------------------------------------------------------------
// 2. News
// ---------------------------------------------------------------------------

export const newsItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  authorId: uuidSchema,
  author: z
    .object({
      id: uuidSchema,
      username: z.string(),
      fullName: z.string(),
    })
    .nullable()
    .optional(),
  title: z.string(),
  slug: slugSchema,
  category: z.string(),
  content: z.string(),
  coverImage: z.string().nullable(),
  isPinned: z.boolean(),
  isTicker: z.boolean(),
  tickerExpiresAt: z.string().nullable(),
  status: newsStatusSchema,
  publishedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginatedNewsSchema = z.object({
  items: z.array(newsItemSchema),
  pagination: paginationMetaSchema,
});

const softDeletedNewsSchema = z.object({
  softDeleted: z.literal(true),
  newsId: uuidSchema,
});

// ---------------------------------------------------------------------------
// 3. Sports & Divisions
// ---------------------------------------------------------------------------

const divisionItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  sportId: uuidSchema,
  name: z.string(),
  format: divisionFormatSchema,
  thirdPlaceRule: thirdPlaceRuleSchema,
  scoreType: scoreTypeSchema,
  tieBreakerRules: z.unknown(),
  scoringConfig: z.unknown(),
  qualificationConfig: z.unknown(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const sportItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  name: z.string(),
  slug: z.string(),
  sportCategory: sportCategorySchema,
  competitionTrack: competitionTrackSchema.default('sport'),
  iconUrl: z.string().nullable(),
  coverImage: z.string().nullable(),
  description: z.string().nullable(),
  rulesContent: z.string().nullable(),
  rulebookUrl: z.string().nullable(),
  defaultVenueId: uuidSchema.nullable(),
  contactInfo: z.string().nullable(),
  minAthletesPerTeam: z.number().int().nullable(),
  maxAthletesPerTeam: z.number().int().nullable(),
  defaultMatchDurationMin: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  divisions: z.array(divisionItemSchema).optional(),
});

const paginatedSportsSchema = z.object({
  items: z.array(sportItemSchema),
  pagination: paginationMetaSchema,
});

const softDeletedSportSchema = z.object({
  softDeleted: z.literal(true),
  sportId: uuidSchema,
});

const deletedDivisionSchema = z.object({
  deleted: z.literal(true),
  divisionId: uuidSchema,
});

// ---------------------------------------------------------------------------
// 4. Venues
// ---------------------------------------------------------------------------

export const venueItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  name: z.string(),
  locationNote: z.string().nullable(),
  mapLat: z.number().nullable(),
  mapLng: z.number().nullable(),
  mapImageUrl: z.string().nullable(),
  googleMapsUrl: z.string().nullable(),
  qrCodeToken: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const paginatedVenuesSchema = z.object({
  items: z.array(venueItemSchema),
  pagination: paginationMetaSchema,
});

const deletedVenueSchema = z.object({
  deleted: z.literal(true),
  venueId: uuidSchema,
});

// ---------------------------------------------------------------------------
// 5. Teams & Entries
// ---------------------------------------------------------------------------

export const teamItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  name: z.string(),
  shortName: z.string().nullable(),
  colorHex: z.string().nullable(),
  logoUrl: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const paginatedTeamsSchema = z.object({
  items: z.array(teamItemSchema),
  pagination: paginationMetaSchema,
});

const deletedTeamSchema = z.object({
  deleted: z.literal(true),
  teamId: uuidSchema,
});

export const entryItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  divisionId: uuidSchema,
  teamId: uuidSchema,
  athleteId: uuidSchema.nullable(),
  athleteName: z.string().optional(),
  groupName: z.string().nullable(),
  seedNumber: z.number().int().nullable(),
  status: entryStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  team: z
    .object({
      id: uuidSchema,
      name: z.string(),
      shortName: z.string().nullable(),
      colorHex: z.string().nullable(),
      logoUrl: z.string().nullable(),
    })
    .optional(),
});

const deletedEntrySchema = z.object({
  deleted: z.literal(true),
  entryId: uuidSchema,
});

// ---------------------------------------------------------------------------
// 6. Matches & Scoring
// ---------------------------------------------------------------------------

const matchEntryViewSchema = z.object({
  id: uuidSchema,
  entryId: uuidSchema,
  slot: z.number().int(),
  teamId: uuidSchema.optional(),
  teamName: z.string().optional(),
  teamShortName: z.string().nullable().optional(),
  teamColorHex: z.string().nullable().optional(),
  scoreNumeric: z.number().nullable(),
  scoreDisplay: z.string().nullable(),
  scoreDetail: z.unknown(),
  outcome: matchOutcomeSchema.nullable(),
  rankPosition: z.number().int().nullable(),
  version: z.number().int(),
});

export const matchItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  divisionId: uuidSchema,
  sportId: uuidSchema.optional(),
  venueId: uuidSchema.nullable(),
  roundNumber: z.number().int(),
  matchNumber: z.number().int(),
  stage: z.string().nullable(),
  groupName: z.string().nullable(),
  startAt: z.string().nullable(),
  durationMinutes: z.number().int(),
  scheduledEndAt: z.string().nullable(),
  status: matchStatusSchema,
  isBye: z.boolean(),
  nextMatchId: uuidSchema.nullable(),
  nextSlot: z.number().int().nullable(),
  loserNextMatchId: uuidSchema.nullable(),
  loserNextSlot: z.number().int().nullable(),
  resultStatus: resultStatusSchema,
  isProvisional: z.boolean(),
  obsOverlayToken: z.string().optional(),
  reportedBy: uuidSchema.nullable(),
  verifiedBy: uuidSchema.nullable(),
  verifiedAt: z.string().nullable(),
  officializedAt: z.string().nullable(),
  isUnlocked: z.boolean(),
  unlockedBy: uuidSchema.nullable(),
  unlockedAt: z.string().nullable(),
  version: z.number().int(),
  entries: z.array(matchEntryViewSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const unlockImpactSchema = z.object({
  matchId: uuidSchema,
  downstreamMatches: z.array(
    z.object({
      id: uuidSchema,
      roundNumber: z.number().int(),
      matchNumber: z.number().int(),
      status: matchStatusSchema,
      resultStatus: resultStatusSchema,
    }),
  ),
  affectedPlacementIds: z.array(uuidSchema),
  affectedActiveCertificateIds: z.array(uuidSchema),
  impactHash: z.string(),
});

const unlockCascadeResultSchema = z.object({
  match: matchItemSchema,
  cascadeSummary: z.object({
    resetDownstreamMatches: z.number().int().nonnegative(),
    removedPlacements: z.number().int().nonnegative(),
    revokedCertificates: z.number().int().nonnegative(),
  }),
});

// ---------------------------------------------------------------------------
// 7. Placements & Medals
// ---------------------------------------------------------------------------

export const placementItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  divisionId: uuidSchema,
  entryId: uuidSchema,
  teamId: uuidSchema.optional(),
  teamName: z.string().optional(),
  teamShortName: z.string().nullable().optional(),
  teamColorHex: z.string().nullable().optional(),
  rank: z.number().int(),
  medalType: medalTypeSchema,
  points: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const medalRowSchema = z.object({
  rank: z.number().int(),
  teamId: uuidSchema,
  teamName: z.string(),
  shortName: z.string().nullable(),
  colorHex: z.string().nullable(),
  logoUrl: z.string().nullable(),
  gold: z.number().int().nonnegative(),
  silver: z.number().int().nonnegative(),
  bronze: z.number().int().nonnegative(),
  totalMedals: z.number().int().nonnegative(),
  totalPoints: z.number().int(),
});

export const medalsResponseSchema = z.object({
  eventId: uuidSchema,
  cached: z.boolean().optional(),
  calculatedAt: z.string(),
  standings: z.array(medalRowSchema),
});

// ---------------------------------------------------------------------------
// 8. Memberships & Scorekeeper Sports
// ---------------------------------------------------------------------------

const assignedSportSchema = z.object({
  assignmentId: uuidSchema,
  sportId: uuidSchema,
  sportName: z.string(),
  sportSlug: z.string(),
  assignedAt: z.string(),
});

const eventMembershipItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  userId: uuidSchema,
  role: eventRoleSchema,
  teamId: uuidSchema.nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  user: z.object({
    id: uuidSchema,
    username: z.string(),
    email: z.string(),
    fullName: z.string(),
    isActive: z.boolean(),
    mustChangePassword: z.boolean(),
  }),
  team: z
    .object({
      id: uuidSchema,
      name: z.string(),
      shortName: z.string().nullable(),
    })
    .nullable(),
  assignedSports: z.array(assignedSportSchema),
});

const paginatedMembershipsSchema = z.object({
  items: z.array(eventMembershipItemSchema),
  meta: paginationMetaSchema,
});

const lookupMemberResponseSchema = z.object({
  found: z.boolean(),
  user: z
    .object({
      id: uuidSchema,
      username: z.string(),
      email: z.string(),
      fullName: z.string(),
      isActive: z.boolean(),
      existingMembershipsInEvent: z.array(
        z.object({
          membershipId: uuidSchema,
          role: eventRoleSchema,
          teamId: uuidSchema.nullable(),
          isActive: z.boolean(),
        }),
      ),
    })
    .optional(),
});

const createMembershipResultSchema = z.object({
  membership: eventMembershipItemSchema,
  userCreated: z.boolean(),
  activationEmailQueued: z.boolean(),
});

const memberSportsResponseSchema = z.object({
  membershipId: uuidSchema,
  items: z.array(assignedSportSchema),
});

const revokeMemberSportResponseSchema = z.object({
  success: z.literal(true),
  membershipId: uuidSchema,
  revokedSportId: uuidSchema,
});

// Exported DTO types
export type TenantEventSettingsDto = z.infer<typeof eventSettingsSchema>;
export type TenantNewsItemDto = z.infer<typeof newsItemSchema>;
export type TenantSportItemDto = z.infer<typeof sportItemSchema>;
export type TenantDivisionItemDto = z.infer<typeof divisionItemSchema>;
export type TenantVenueItemDto = z.infer<typeof venueItemSchema>;
export type TenantTeamItemDto = z.infer<typeof teamItemSchema>;
export type TenantEntryItemDto = z.infer<typeof entryItemSchema>;
export type TenantMatchItemDto = z.infer<typeof matchItemSchema>;
export type TenantUnlockImpactDto = z.infer<typeof unlockImpactSchema>;
export type TenantPlacementItemDto = z.infer<typeof placementItemSchema>;
export type TenantMedalRowDto = z.infer<typeof medalRowSchema>;
export type TenantMembershipItemDto = z.infer<typeof eventMembershipItemSchema>;
export type TenantLookupMemberDto = z.infer<typeof lookupMemberResponseSchema>;

// ---------------------------------------------------------------------------
// Transport helpers
// ---------------------------------------------------------------------------

function resolveApiBase(): string {
  try {
    if (
      apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV) !== 'real'
    ) {
      throw new Error('Real API transport is disabled');
    }
    if (typeof window === 'undefined') {
      return `${internalApiOrigin(process.env.VERSPORT_API_INTERNAL_ORIGIN, process.env.NODE_ENV)}/api/v1`;
    }
    return '/api/v1';
  } catch (error) {
    throw new ApiError('configuration', (error as Error).message);
  }
}

function bearerHeaders(accessToken: string): HeadersInit {
  const token = accessToken.trim();
  if (!token) {
    throw new ApiError('invalid-request', 'Access token is required');
  }
  return { Authorization: `Bearer ${token}` };
}

function eventPrefix(slug: string): string {
  return `${resolveApiBase()}/e/${encodeURIComponent(slug)}`;
}

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      query.set(key, String(value));
    }
  }
  const encoded = query.toString();
  return encoded ? `?${encoded}` : '';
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

async function sendMultipartApiRequest<T>(
  url: string,
  accessToken: string,
  file: Blob,
  filename: string,
  decode: (payload: unknown) => T,
  signal?: AbortSignal,
): Promise<T> {
  const form = new FormData();
  form.append('file', file, filename);

  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 20_000);

  let status: number | undefined;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...bearerHeaders(accessToken),
      },
      body: form,
      signal: controller.signal,
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
    });
    status = response.status;
    const text = await response.text();
    if (!response.ok) {
      let backend;
      try {
        const parsed = backendErrorSchema.safeParse(JSON.parse(text));
        if (parsed.success) backend = parsed.data.error;
      } catch {
        // Ignore non-JSON error body
      }
      throw new ApiError('http', `API upload failed (HTTP ${status})`, {
        status,
        backend,
        uncertainMutation: status === 408 || status >= 500,
      });
    }
    try {
      return decode(JSON.parse(text));
    } catch {
      throw new ApiError('invalid-response', 'API response did not match the expected format', {
        status,
        uncertainMutation: true,
      });
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const failure = { status, uncertainMutation: true };
    if (timedOut) throw new ApiError('timeout', 'API request timed out', failure);
    if (controller.signal.aborted)
      throw new ApiError('cancelled', 'API request was cancelled', failure);
    throw new ApiError('network', 'API request could not be completed', failure);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

// ---------------------------------------------------------------------------
// Settings & Assets API
// ---------------------------------------------------------------------------

export async function tenantGetSettingsApi(
  accessToken: string,
  slug: string,
  signal?: AbortSignal,
): Promise<TenantEventSettingsDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/settings`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => eventSettingsSchema.parse(payload),
  });
}

export async function tenantUpdateSettingsApi(
  accessToken: string,
  slug: string,
  input: {
    name?: string;
    institutionName?: string;
    description?: string | null;
    teamLabel?: string;
    isPublic?: boolean;
    startDate?: string | null;
    endDate?: string | null;
    timezone?: string;
    registrationOpenAt?: string | null;
    registrationCloseAt?: string | null;
    themeConfig?: ThemeConfigV1;
    logoUrl?: string | null;
    heroBannerUrl?: string | null;
    faviconUrl?: string | null;
  },
  signal?: AbortSignal,
): Promise<TenantEventSettingsDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/settings`, init), {
    method: 'PATCH',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.institutionName !== undefined ? { institutionName: body.institutionName } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.teamLabel !== undefined ? { teamLabel: body.teamLabel } : {}),
        ...(body.isPublic !== undefined ? { isPublic: body.isPublic } : {}),
        ...(body.startDate !== undefined ? { startDate: body.startDate } : {}),
        ...(body.endDate !== undefined ? { endDate: body.endDate } : {}),
        ...(body.timezone !== undefined ? { timezone: body.timezone } : {}),
        ...(body.registrationOpenAt !== undefined
          ? { registrationOpenAt: body.registrationOpenAt }
          : {}),
        ...(body.registrationCloseAt !== undefined
          ? { registrationCloseAt: body.registrationCloseAt }
          : {}),
        ...(body.themeConfig !== undefined
          ? { themeConfig: themeConfigV1Schema.parse(body.themeConfig) }
          : {}),
        ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl } : {}),
        ...(body.heroBannerUrl !== undefined ? { heroBannerUrl: body.heroBannerUrl } : {}),
        ...(body.faviconUrl !== undefined ? { faviconUrl: body.faviconUrl } : {}),
      }),
    },
    decode: (payload) => eventSettingsSchema.parse(payload),
  });
}

export async function tenantUploadAssetApi(
  accessToken: string,
  slug: string,
  assetType: 'logo' | 'hero_banner' | 'favicon' | 'social_card_logo' | 'social_card_bg',
  file: Blob,
  filename: string,
  signal?: AbortSignal,
) {
  return sendMultipartApiRequest(
    `${eventPrefix(slug)}/assets/${assetType}`,
    accessToken,
    file,
    filename,
    (payload) => uploadAssetResultSchema.parse(payload),
    signal,
  );
}

// ---------------------------------------------------------------------------
// News API
// ---------------------------------------------------------------------------

export async function tenantListNewsApi(
  accessToken: string,
  slug: string,
  query: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/news${buildQuery(query)}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedNewsSchema.parse(payload),
  });
}

export async function tenantCreateNewsApi(
  accessToken: string,
  slug: string,
  input: {
    title: string;
    slug: string;
    category?: string;
    content: string;
    coverImage?: string | null;
    isPinned?: boolean;
    isTicker?: boolean;
    tickerExpiresAt?: string | null;
    status?: z.infer<typeof newsStatusSchema>;
    publishedAt?: string | null;
  },
  signal?: AbortSignal,
): Promise<TenantNewsItemDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/news`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        title: body.title,
        slug: body.slug,
        ...(body.category !== undefined ? { category: body.category } : {}),
        content: body.content,
        ...(body.coverImage !== undefined ? { coverImage: body.coverImage } : {}),
        ...(body.isPinned !== undefined ? { isPinned: body.isPinned } : {}),
        ...(body.isTicker !== undefined ? { isTicker: body.isTicker } : {}),
        ...(body.tickerExpiresAt !== undefined ? { tickerExpiresAt: body.tickerExpiresAt } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.publishedAt !== undefined ? { publishedAt: body.publishedAt } : {}),
      }),
    },
    decode: (payload) => newsItemSchema.parse(payload),
  });
}

export async function tenantUpdateNewsApi(
  accessToken: string,
  slug: string,
  newsId: string,
  input: {
    title?: string;
    slug?: string;
    category?: string;
    content?: string;
    coverImage?: string | null;
    isPinned?: boolean;
    isTicker?: boolean;
    tickerExpiresAt?: string | null;
    status?: z.infer<typeof newsStatusSchema>;
    publishedAt?: string | null;
  },
  signal?: AbortSignal,
): Promise<TenantNewsItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/news/${encodeURIComponent(newsId)}`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.title !== undefined ? { title: body.title } : {}),
          ...(body.slug !== undefined ? { slug: body.slug } : {}),
          ...(body.category !== undefined ? { category: body.category } : {}),
          ...(body.content !== undefined ? { content: body.content } : {}),
          ...(body.coverImage !== undefined ? { coverImage: body.coverImage } : {}),
          ...(body.isPinned !== undefined ? { isPinned: body.isPinned } : {}),
          ...(body.isTicker !== undefined ? { isTicker: body.isTicker } : {}),
          ...(body.tickerExpiresAt !== undefined ? { tickerExpiresAt: body.tickerExpiresAt } : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
          ...(body.publishedAt !== undefined ? { publishedAt: body.publishedAt } : {}),
        }),
      },
      decode: (payload) => newsItemSchema.parse(payload),
    },
  );
}

export async function tenantUploadNewsCoverApi(
  accessToken: string,
  slug: string,
  newsId: string,
  file: Blob,
  filename: string,
  signal?: AbortSignal,
): Promise<TenantNewsItemDto> {
  return sendMultipartApiRequest(
    `${eventPrefix(slug)}/news/${encodeURIComponent(newsId)}/cover`,
    accessToken,
    file,
    filename,
    (payload) => newsItemSchema.parse(payload),
    signal,
  );
}

export async function tenantDeleteNewsApi(
  accessToken: string,
  slug: string,
  newsId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/news/${encodeURIComponent(newsId)}`, init),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => softDeletedNewsSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// Sports & Divisions API
// ---------------------------------------------------------------------------

export async function tenantListSportsApi(
  accessToken: string,
  slug: string,
  query: { page?: number; limit?: number; includeInactive?: boolean } = {},
  signal?: AbortSignal,
) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/sports${buildQuery(query)}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedSportsSchema.parse(payload),
  });
}

export async function tenantCreateSportApi(
  accessToken: string,
  slug: string,
  input: {
    name: string;
    slug: string;
    sportCategory?: 'team' | 'individual';
    competitionTrack?: CompetitionTrack;
    description?: string | null;
    defaultVenueId?: string | null;
    contactInfo?: string | null;
    minAthletesPerTeam?: number | null;
    maxAthletesPerTeam?: number | null;
    defaultMatchDurationMin?: number;
    isActive?: boolean;
  },
  signal?: AbortSignal,
): Promise<TenantSportItemDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/sports`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        name: body.name,
        slug: body.slug,
        ...(body.sportCategory !== undefined ? { sportCategory: body.sportCategory } : {}),
        ...(body.competitionTrack !== undefined ? { competitionTrack: body.competitionTrack } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.defaultVenueId !== undefined ? { defaultVenueId: body.defaultVenueId } : {}),
        ...(body.contactInfo !== undefined ? { contactInfo: body.contactInfo } : {}),
        ...(body.minAthletesPerTeam !== undefined
          ? { minAthletesPerTeam: body.minAthletesPerTeam }
          : {}),
        ...(body.maxAthletesPerTeam !== undefined
          ? { maxAthletesPerTeam: body.maxAthletesPerTeam }
          : {}),
        ...(body.defaultMatchDurationMin !== undefined
          ? { defaultMatchDurationMin: body.defaultMatchDurationMin }
          : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      }),
    },
    decode: (payload) => sportItemSchema.parse(payload),
  });
}

export async function tenantUpdateSportApi(
  accessToken: string,
  slug: string,
  sportId: string,
  input: {
    name?: string;
    slug?: string;
    sportCategory?: 'team' | 'individual';
    competitionTrack?: CompetitionTrack;
    description?: string | null;
    defaultVenueId?: string | null;
    contactInfo?: string | null;
    minAthletesPerTeam?: number | null;
    maxAthletesPerTeam?: number | null;
    defaultMatchDurationMin?: number;
    isActive?: boolean;
  },
  signal?: AbortSignal,
): Promise<TenantSportItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/sports/${encodeURIComponent(sportId)}`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.slug !== undefined ? { slug: body.slug } : {}),
          ...(body.sportCategory !== undefined ? { sportCategory: body.sportCategory } : {}),
          ...(body.competitionTrack !== undefined
            ? { competitionTrack: body.competitionTrack }
            : {}),
          ...(body.description !== undefined ? { description: body.description } : {}),
          ...(body.defaultVenueId !== undefined ? { defaultVenueId: body.defaultVenueId } : {}),
          ...(body.contactInfo !== undefined ? { contactInfo: body.contactInfo } : {}),
          ...(body.minAthletesPerTeam !== undefined
            ? { minAthletesPerTeam: body.minAthletesPerTeam }
            : {}),
          ...(body.maxAthletesPerTeam !== undefined
            ? { maxAthletesPerTeam: body.maxAthletesPerTeam }
            : {}),
          ...(body.defaultMatchDurationMin !== undefined
            ? { defaultMatchDurationMin: body.defaultMatchDurationMin }
            : {}),
          ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        }),
      },
      decode: (payload) => sportItemSchema.parse(payload),
    },
  );
}

export async function tenantUploadSportRulebookApi(
  accessToken: string,
  slug: string,
  sportId: string,
  file: Blob,
  filename: string,
  signal?: AbortSignal,
): Promise<TenantSportItemDto> {
  return sendMultipartApiRequest(
    `${eventPrefix(slug)}/sports/${encodeURIComponent(sportId)}/rulebook`,
    accessToken,
    file,
    filename,
    (payload) => sportItemSchema.parse(payload),
    signal,
  );
}

export async function tenantUploadSportCoverApi(
  accessToken: string,
  slug: string,
  sportId: string,
  file: Blob,
  filename: string,
  signal?: AbortSignal,
): Promise<TenantSportItemDto> {
  return sendMultipartApiRequest(
    `${eventPrefix(slug)}/sports/${encodeURIComponent(sportId)}/cover`,
    accessToken,
    file,
    filename,
    (payload) => sportItemSchema.parse(payload),
    signal,
  );
}

export async function tenantDeleteSportApi(
  accessToken: string,
  slug: string,
  sportId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/sports/${encodeURIComponent(sportId)}`, init),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => softDeletedSportSchema.parse(payload),
    },
  );
}

export async function tenantCreateDivisionApi(
  accessToken: string,
  slug: string,
  sportId: string,
  input: {
    name: string;
    format: z.infer<typeof divisionFormatSchema>;
    thirdPlaceRule?: z.infer<typeof thirdPlaceRuleSchema>;
    scoreType?: z.infer<typeof scoreTypeSchema>;
    tieBreakerRules?: TieBreakerRulesV1;
    scoringConfig?: ScoringConfigV1 | null;
    qualificationConfig?: QualificationConfigV1 | null;
  },
  signal?: AbortSignal,
): Promise<TenantDivisionItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/sports/${encodeURIComponent(sportId)}/divisions`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          name: body.name,
          format: body.format,
          ...(body.thirdPlaceRule !== undefined ? { thirdPlaceRule: body.thirdPlaceRule } : {}),
          ...(body.scoreType !== undefined ? { scoreType: body.scoreType } : {}),
          ...(body.tieBreakerRules !== undefined
            ? { tieBreakerRules: tieBreakerRulesV1Schema.parse(body.tieBreakerRules) }
            : {}),
          ...(body.scoringConfig !== undefined
            ? {
                scoringConfig: body.scoringConfig
                  ? scoringConfigV1Schema.parse(body.scoringConfig)
                  : null,
              }
            : {}),
          ...(body.qualificationConfig !== undefined
            ? {
                qualificationConfig: body.qualificationConfig
                  ? qualificationConfigV1Schema.parse(body.qualificationConfig)
                  : null,
              }
            : {}),
        }),
      },
      decode: (payload) => divisionItemSchema.parse(payload),
    },
  );
}

export async function tenantUpdateDivisionApi(
  accessToken: string,
  slug: string,
  sportId: string,
  divisionId: string,
  input: {
    name?: string;
    format?: z.infer<typeof divisionFormatSchema>;
    thirdPlaceRule?: z.infer<typeof thirdPlaceRuleSchema>;
    scoreType?: z.infer<typeof scoreTypeSchema>;
    tieBreakerRules?: TieBreakerRulesV1;
    scoringConfig?: ScoringConfigV1 | null;
    qualificationConfig?: QualificationConfigV1 | null;
  },
  signal?: AbortSignal,
): Promise<TenantDivisionItemDto> {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/sports/${encodeURIComponent(sportId)}/divisions/${encodeURIComponent(divisionId)}`,
        init,
      ),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.format !== undefined ? { format: body.format } : {}),
          ...(body.thirdPlaceRule !== undefined ? { thirdPlaceRule: body.thirdPlaceRule } : {}),
          ...(body.scoreType !== undefined ? { scoreType: body.scoreType } : {}),
          ...(body.tieBreakerRules !== undefined
            ? { tieBreakerRules: tieBreakerRulesV1Schema.parse(body.tieBreakerRules) }
            : {}),
          ...(body.scoringConfig !== undefined
            ? {
                scoringConfig: body.scoringConfig
                  ? scoringConfigV1Schema.parse(body.scoringConfig)
                  : null,
              }
            : {}),
          ...(body.qualificationConfig !== undefined
            ? {
                qualificationConfig: body.qualificationConfig
                  ? qualificationConfigV1Schema.parse(body.qualificationConfig)
                  : null,
              }
            : {}),
        }),
      },
      decode: (payload) => divisionItemSchema.parse(payload),
    },
  );
}

export async function tenantDeleteDivisionApi(
  accessToken: string,
  slug: string,
  sportId: string,
  divisionId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/sports/${encodeURIComponent(sportId)}/divisions/${encodeURIComponent(divisionId)}`,
        init,
      ),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => deletedDivisionSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// Venues API
// ---------------------------------------------------------------------------

export async function tenantListVenuesApi(
  accessToken: string,
  slug: string,
  query: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/venues${buildQuery(query)}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedVenuesSchema.parse(payload),
  });
}

export async function tenantCreateVenueApi(
  accessToken: string,
  slug: string,
  input: {
    name: string;
    locationNote?: string | null;
    mapLat?: number | null;
    mapLng?: number | null;
    mapImageUrl?: string | null;
  },
  signal?: AbortSignal,
): Promise<TenantVenueItemDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/venues`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        name: body.name,
        ...(body.locationNote !== undefined ? { locationNote: body.locationNote } : {}),
        ...(body.mapLat !== undefined ? { mapLat: body.mapLat } : {}),
        ...(body.mapLng !== undefined ? { mapLng: body.mapLng } : {}),
        ...(body.mapImageUrl !== undefined ? { mapImageUrl: body.mapImageUrl } : {}),
      }),
    },
    decode: (payload) => venueItemSchema.parse(payload),
  });
}

export async function tenantUpdateVenueApi(
  accessToken: string,
  slug: string,
  venueId: string,
  input: {
    name?: string;
    locationNote?: string | null;
    mapLat?: number | null;
    mapLng?: number | null;
    mapImageUrl?: string | null;
  },
  signal?: AbortSignal,
): Promise<TenantVenueItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/venues/${encodeURIComponent(venueId)}`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.locationNote !== undefined ? { locationNote: body.locationNote } : {}),
          ...(body.mapLat !== undefined ? { mapLat: body.mapLat } : {}),
          ...(body.mapLng !== undefined ? { mapLng: body.mapLng } : {}),
          ...(body.mapImageUrl !== undefined ? { mapImageUrl: body.mapImageUrl } : {}),
        }),
      },
      decode: (payload) => venueItemSchema.parse(payload),
    },
  );
}

export async function tenantUploadVenueMapImageApi(
  accessToken: string,
  slug: string,
  venueId: string,
  file: Blob,
  filename: string,
  signal?: AbortSignal,
): Promise<TenantVenueItemDto> {
  return sendMultipartApiRequest(
    `${eventPrefix(slug)}/venues/${encodeURIComponent(venueId)}/map-image`,
    accessToken,
    file,
    filename,
    (payload) => venueItemSchema.parse(payload),
    signal,
  );
}

export async function tenantDeleteVenueApi(
  accessToken: string,
  slug: string,
  venueId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/venues/${encodeURIComponent(venueId)}`, init),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => deletedVenueSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// Teams & Entries API
// ---------------------------------------------------------------------------

export async function tenantListTeamsApi(
  accessToken: string,
  slug: string,
  query: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/teams${buildQuery(query)}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedTeamsSchema.parse(payload),
  });
}

export async function tenantCreateTeamApi(
  accessToken: string,
  slug: string,
  input: {
    name: string;
    shortName?: string | null;
    colorHex?: string | null;
    logoUrl?: string | null;
  },
  signal?: AbortSignal,
): Promise<TenantTeamItemDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/teams`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        name: body.name,
        ...(body.shortName !== undefined ? { shortName: body.shortName } : {}),
        ...(body.colorHex !== undefined ? { colorHex: body.colorHex } : {}),
        ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl } : {}),
      }),
    },
    decode: (payload) => teamItemSchema.parse(payload),
  });
}

export async function tenantUpdateTeamApi(
  accessToken: string,
  slug: string,
  teamId: string,
  input: {
    name?: string;
    shortName?: string | null;
    colorHex?: string | null;
    logoUrl?: string | null;
  },
  signal?: AbortSignal,
): Promise<TenantTeamItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/teams/${encodeURIComponent(teamId)}`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.shortName !== undefined ? { shortName: body.shortName } : {}),
          ...(body.colorHex !== undefined ? { colorHex: body.colorHex } : {}),
          ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl } : {}),
        }),
      },
      decode: (payload) => teamItemSchema.parse(payload),
    },
  );
}

export async function tenantUploadTeamLogoApi(
  accessToken: string,
  slug: string,
  teamId: string,
  file: Blob,
  filename: string,
  signal?: AbortSignal,
): Promise<TenantTeamItemDto> {
  return sendMultipartApiRequest(
    `${eventPrefix(slug)}/teams/${encodeURIComponent(teamId)}/logo`,
    accessToken,
    file,
    filename,
    (payload) => teamItemSchema.parse(payload),
    signal,
  );
}

export async function tenantDeleteTeamApi(
  accessToken: string,
  slug: string,
  teamId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/teams/${encodeURIComponent(teamId)}`, init),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => deletedTeamSchema.parse(payload),
    },
  );
}

export async function tenantListEntriesApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  signal?: AbortSignal,
): Promise<TenantEntryItemDto[]> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/entries`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => z.array(entryItemSchema).parse(payload),
    },
  );
}

export async function tenantCreateEntryApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  input: {
    teamId: string;
    athleteId?: string | null;
    groupName?: string | null;
    seedNumber?: number | null;
    status?: z.infer<typeof entryStatusSchema>;
  },
  signal?: AbortSignal,
): Promise<TenantEntryItemDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/entries`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          teamId: body.teamId,
          ...(body.athleteId !== undefined ? { athleteId: body.athleteId } : {}),
          ...(body.groupName !== undefined ? { groupName: body.groupName } : {}),
          ...(body.seedNumber !== undefined ? { seedNumber: body.seedNumber } : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
        }),
      },
      decode: (payload) => entryItemSchema.parse(payload),
    },
  );
}

export async function tenantUpdateEntryApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  entryId: string,
  input: {
    groupName?: string | null;
    seedNumber?: number | null;
    status?: z.infer<typeof entryStatusSchema>;
  },
  signal?: AbortSignal,
): Promise<TenantEntryItemDto> {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/entries/${encodeURIComponent(entryId)}`,
        init,
      ),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.groupName !== undefined ? { groupName: body.groupName } : {}),
          ...(body.seedNumber !== undefined ? { seedNumber: body.seedNumber } : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
        }),
      },
      decode: (payload) => entryItemSchema.parse(payload),
    },
  );
}

export async function tenantDeleteEntryApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  entryId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/entries/${encodeURIComponent(entryId)}`,
        init,
      ),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => deletedEntrySchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// Matches, Schedule, Bracket, Scoring & Unlock API
// ---------------------------------------------------------------------------

export async function tenantListMatchesApi(
  accessToken: string,
  slug: string,
  signal?: AbortSignal,
  filters?: { sportId: string },
): Promise<TenantMatchItemDto[]> {
  const query = filters
    ? `?${new URLSearchParams({ sportId: uuidSchema.parse(filters.sportId) })}`
    : '';
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/matches${query}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => z.array(matchItemSchema).parse(payload),
  });
}

export async function tenantGetMatchApi(
  accessToken: string,
  slug: string,
  matchId: string,
): Promise<TenantMatchItemDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(uuidSchema.parse(matchId))}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      decode: (payload) => matchItemSchema.parse(payload),
    },
  );
}

export async function tenantCreateMatchApi(
  accessToken: string,
  slug: string,
  input: {
    divisionId: string;
    venueId?: string | null;
    roundNumber: number;
    matchNumber: number;
    stage?: string | null;
    groupName?: string | null;
    startAt?: string | null;
    durationMinutes?: number;
    status?: z.infer<typeof matchStatusSchema>;
    isBye?: boolean;
    nextMatchId?: string | null;
    nextSlot?: number | null;
    loserNextMatchId?: string | null;
    loserNextSlot?: number | null;
    entries?: Array<{ entryId: string; slot: number }>;
    overrideConflict?: boolean;
    overrideReason?: string;
  },
  signal?: AbortSignal,
): Promise<TenantMatchItemDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/matches`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        divisionId: body.divisionId,
        roundNumber: body.roundNumber,
        matchNumber: body.matchNumber,
        ...(body.venueId !== undefined ? { venueId: body.venueId } : {}),
        ...(body.stage !== undefined ? { stage: body.stage } : {}),
        ...(body.groupName !== undefined ? { groupName: body.groupName } : {}),
        ...(body.startAt !== undefined ? { startAt: body.startAt } : {}),
        ...(body.durationMinutes !== undefined ? { durationMinutes: body.durationMinutes } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.isBye !== undefined ? { isBye: body.isBye } : {}),
        ...(body.nextMatchId !== undefined ? { nextMatchId: body.nextMatchId } : {}),
        ...(body.nextSlot !== undefined ? { nextSlot: body.nextSlot } : {}),
        ...(body.loserNextMatchId !== undefined ? { loserNextMatchId: body.loserNextMatchId } : {}),
        ...(body.loserNextSlot !== undefined ? { loserNextSlot: body.loserNextSlot } : {}),
        ...(body.entries !== undefined ? { entries: body.entries } : {}),
        ...(body.overrideConflict !== undefined ? { overrideConflict: body.overrideConflict } : {}),
        ...(body.overrideReason !== undefined ? { overrideReason: body.overrideReason } : {}),
      }),
    },
    decode: (payload) => matchItemSchema.parse(payload),
  });
}

export async function tenantUpdateMatchApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: {
    venueId?: string | null;
    roundNumber?: number;
    matchNumber?: number;
    stage?: string | null;
    groupName?: string | null;
    startAt?: string | null;
    durationMinutes?: number;
    status?: z.infer<typeof matchStatusSchema>;
    isBye?: boolean;
    nextMatchId?: string | null;
    nextSlot?: number | null;
    loserNextMatchId?: string | null;
    loserNextSlot?: number | null;
    entries?: Array<{ entryId: string; slot: number }>;
    overrideConflict?: boolean;
    overrideReason?: string;
  },
  signal?: AbortSignal,
): Promise<TenantMatchItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.venueId !== undefined ? { venueId: body.venueId } : {}),
          ...(body.roundNumber !== undefined ? { roundNumber: body.roundNumber } : {}),
          ...(body.matchNumber !== undefined ? { matchNumber: body.matchNumber } : {}),
          ...(body.stage !== undefined ? { stage: body.stage } : {}),
          ...(body.groupName !== undefined ? { groupName: body.groupName } : {}),
          ...(body.startAt !== undefined ? { startAt: body.startAt } : {}),
          ...(body.durationMinutes !== undefined ? { durationMinutes: body.durationMinutes } : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
          ...(body.isBye !== undefined ? { isBye: body.isBye } : {}),
          ...(body.nextMatchId !== undefined ? { nextMatchId: body.nextMatchId } : {}),
          ...(body.nextSlot !== undefined ? { nextSlot: body.nextSlot } : {}),
          ...(body.loserNextMatchId !== undefined
            ? { loserNextMatchId: body.loserNextMatchId }
            : {}),
          ...(body.loserNextSlot !== undefined ? { loserNextSlot: body.loserNextSlot } : {}),
          ...(body.entries !== undefined ? { entries: body.entries } : {}),
          ...(body.overrideConflict !== undefined
            ? { overrideConflict: body.overrideConflict }
            : {}),
          ...(body.overrideReason !== undefined ? { overrideReason: body.overrideReason } : {}),
        }),
      },
      decode: (payload) => matchItemSchema.parse(payload),
    },
  );
}

interface ScoreEntryPayload {
  entryId: string;
  scoreNumeric: number;
  scoreDisplay?: string | null;
  scoreDetail?: ScoreDetailV1 | null;
}

export async function tenantSaveScoreApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: { version: number; client_request_id?: string; entries: ScoreEntryPayload[] },
  signal?: AbortSignal,
): Promise<TenantMatchItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/score`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      idempotencyKey: input.client_request_id,
      signal,
      json: {
        value: input,
        encode: (body) => ({
          version: body.version,
          ...(body.client_request_id ? { client_request_id: body.client_request_id } : {}),
          entries: body.entries.map((entry) => ({
            entryId: entry.entryId,
            scoreNumeric: entry.scoreNumeric,
            ...(entry.scoreDisplay !== undefined ? { scoreDisplay: entry.scoreDisplay } : {}),
            ...(entry.scoreDetail !== undefined
              ? {
                  scoreDetail: entry.scoreDetail
                    ? scoreDetailV1Schema.parse(entry.scoreDetail)
                    : null,
                }
              : {}),
          })),
        }),
      },
      decode: (payload) => matchItemSchema.parse(payload),
    },
  );
}

export async function tenantSubmitResultApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: { version: number; client_request_id?: string; entries: ScoreEntryPayload[] },
  signal?: AbortSignal,
): Promise<TenantMatchItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/submit`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      idempotencyKey: input.client_request_id,
      signal,
      json: {
        value: input,
        encode: (body) => ({
          version: body.version,
          ...(body.client_request_id ? { client_request_id: body.client_request_id } : {}),
          entries: body.entries.map((entry) => ({
            entryId: entry.entryId,
            scoreNumeric: entry.scoreNumeric,
            ...(entry.scoreDisplay !== undefined ? { scoreDisplay: entry.scoreDisplay } : {}),
            ...(entry.scoreDetail !== undefined
              ? {
                  scoreDetail: entry.scoreDetail
                    ? scoreDetailV1Schema.parse(entry.scoreDetail)
                    : null,
                }
              : {}),
          })),
        }),
      },
      decode: (payload) => matchItemSchema.parse(payload),
    },
  );
}

export async function tenantVerifyResultApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: { version: number; client_request_id?: string; note?: string },
  signal?: AbortSignal,
): Promise<TenantMatchItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/verify`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      idempotencyKey: input.client_request_id,
      signal,
      json: {
        value: input,
        encode: (body) => ({
          version: body.version,
          ...(body.client_request_id ? { client_request_id: body.client_request_id } : {}),
          ...(body.note && body.note.trim() ? { note: body.note.trim() } : {}),
        }),
      },
      decode: (payload) => matchItemSchema.parse(payload),
    },
  );
}

export async function tenantOfficializeResultApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: { version: number; client_request_id?: string; note?: string },
  signal?: AbortSignal,
): Promise<TenantMatchItemDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/officialize`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      idempotencyKey: input.client_request_id,
      signal,
      json: {
        value: input,
        encode: (body) => ({
          version: body.version,
          ...(body.client_request_id ? { client_request_id: body.client_request_id } : {}),
          ...(body.note && body.note.trim() ? { note: body.note.trim() } : {}),
        }),
      },
      decode: (payload) => matchItemSchema.parse(payload),
    },
  );
}

export async function tenantRecordExceptionApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: {
    version: number;
    exceptionType: 'walkover' | 'dq' | 'cancelled' | 'postponed';
    reason: string;
    winnerEntryId?: string;
    disqualifiedEntryId?: string;
    newStartAt?: string | null;
    newVenueId?: string | null;
    overrideConflict?: boolean;
  },
  signal?: AbortSignal,
): Promise<TenantMatchItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/exception`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          version: body.version,
          exceptionType: body.exceptionType,
          reason: body.reason.trim(),
          ...(body.winnerEntryId ? { winnerEntryId: body.winnerEntryId } : {}),
          ...(body.disqualifiedEntryId ? { disqualifiedEntryId: body.disqualifiedEntryId } : {}),
          ...(body.newStartAt !== undefined ? { newStartAt: body.newStartAt } : {}),
          ...(body.newVenueId !== undefined ? { newVenueId: body.newVenueId } : {}),
          ...(body.overrideConflict !== undefined
            ? { overrideConflict: body.overrideConflict }
            : {}),
        }),
      },
      decode: (payload) => matchItemSchema.parse(payload),
    },
  );
}

export async function tenantUnlockImpactApi(
  accessToken: string,
  slug: string,
  matchId: string,
  signal?: AbortSignal,
): Promise<TenantUnlockImpactDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/unlock-impact`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => unlockImpactSchema.parse(payload),
    },
  );
}

export async function tenantUnlockMatchApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: {
    version: number;
    expectedImpactHash: string;
    confirmCascade: true;
    reason: string;
    client_request_id?: string;
  },
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/unlock`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          version: body.version,
          expectedImpactHash: body.expectedImpactHash,
          confirmCascade: body.confirmCascade,
          reason: body.reason.trim(),
          ...(body.client_request_id ? { client_request_id: body.client_request_id } : {}),
        }),
      },
      decode: (payload) => unlockCascadeResultSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// Placements & Medals API
// ---------------------------------------------------------------------------

export async function tenantListPlacementsApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  signal?: AbortSignal,
): Promise<TenantPlacementItemDto[]> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/placements`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => z.array(placementItemSchema).parse(payload),
    },
  );
}

export async function tenantReplacePlacementsApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  placements: Array<{
    entryId: string;
    rank: number;
    medalType: z.infer<typeof medalTypeSchema>;
    points?: number;
  }>,
  signal?: AbortSignal,
): Promise<TenantPlacementItemDto[]> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/placements`, init),
    {
      method: 'PUT',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: { placements },
        encode: (body) => ({
          placements: body.placements.map((item) => ({
            entryId: item.entryId,
            rank: item.rank,
            medalType: item.medalType,
            points: item.points ?? 0,
          })),
        }),
      },
      decode: (payload) => z.array(placementItemSchema).parse(payload),
    },
  );
}

export async function tenantGetMedalsApi(accessToken: string, slug: string, signal?: AbortSignal) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/medals`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => medalsResponseSchema.parse(payload),
  });
}

// ---------------------------------------------------------------------------
// Event Memberships & Scorekeeper Sports API
// ---------------------------------------------------------------------------

export async function tenantListMembershipsApi(
  accessToken: string,
  slug: string,
  query: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/memberships${buildQuery(query)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => paginatedMembershipsSchema.parse(payload),
    },
  );
}

export async function tenantLookupMemberApi(
  accessToken: string,
  slug: string,
  input: { email: string } | { username: string },
  signal?: AbortSignal,
): Promise<TenantLookupMemberDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/memberships/lookup`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) =>
        'email' in body
          ? { email: body.email.trim().toLowerCase() }
          : { username: body.username.trim() },
    },
    decode: (payload) => lookupMemberResponseSchema.parse(payload),
  });
}

export async function tenantCreateMembershipApi(
  accessToken: string,
  slug: string,
  input: {
    userId?: string;
    createUser?: { username: string; email: string; fullName: string };
    role: z.infer<typeof eventRoleSchema>;
    teamId?: string | null;
    sportIds?: string[];
  },
  signal?: AbortSignal,
) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/memberships`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        ...(body.userId ? { userId: body.userId } : {}),
        ...(body.createUser
          ? {
              createUser: {
                username: body.createUser.username.trim(),
                email: body.createUser.email.trim().toLowerCase(),
                fullName: body.createUser.fullName.trim(),
              },
            }
          : {}),
        role: body.role,
        ...(body.role === 'team_manager' && body.teamId ? { teamId: body.teamId } : {}),
        ...(body.role === 'scorekeeper' && body.sportIds?.length
          ? { sportIds: body.sportIds }
          : {}),
      }),
    },
    decode: (payload) => createMembershipResultSchema.parse(payload),
  });
}

export async function tenantUpdateMembershipApi(
  accessToken: string,
  slug: string,
  membershipId: string,
  input: {
    role?: z.infer<typeof eventRoleSchema>;
    teamId?: string | null;
    isActive?: boolean;
  },
  signal?: AbortSignal,
): Promise<TenantMembershipItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/memberships/${encodeURIComponent(membershipId)}`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.role !== undefined ? { role: body.role } : {}),
          ...(body.teamId !== undefined ? { teamId: body.teamId } : {}),
          ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        }),
      },
      decode: (payload) => eventMembershipItemSchema.parse(payload),
    },
  );
}

export async function tenantAssignMemberSportsApi(
  accessToken: string,
  slug: string,
  membershipId: string,
  sportIds: string[],
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/memberships/${encodeURIComponent(membershipId)}/sports`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: { sportIds },
        encode: (body) => ({ sportIds: body.sportIds }),
      },
      decode: (payload) => memberSportsResponseSchema.parse(payload),
    },
  );
}

export async function tenantReplaceMemberSportsApi(
  accessToken: string,
  slug: string,
  membershipId: string,
  sportIds: string[],
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/memberships/${encodeURIComponent(membershipId)}/sports`, init),
    {
      method: 'PUT',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: { sportIds },
        encode: (body) => ({ sportIds: body.sportIds }),
      },
      decode: (payload) => memberSportsResponseSchema.parse(payload),
    },
  );
}

export async function tenantRevokeMemberSportApi(
  accessToken: string,
  slug: string,
  membershipId: string,
  sportId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/memberships/${encodeURIComponent(membershipId)}/sports/${encodeURIComponent(sportId)}`,
        init,
      ),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => revokeMemberSportResponseSchema.parse(payload),
    },
  );
}

// Authenticated competition reads. Credentials are not part of either workspace.
const competitionVenueSchema = venueItemSchema.omit({
  qrCodeToken: true,
  createdAt: true,
  updatedAt: true,
});
const competitionProfileSchema = eventSettingsSchema.omit({
  approvedBy: true,
  approvedAt: true,
  clonedFromEventId: true,
  createdAt: true,
  updatedAt: true,
});
const competitionMatchSchema = matchItemSchema.omit({ obsOverlayToken: true });

export function scorekeeperCompetitionApi(accessToken: string, slug: string, eventId: string) {
  const schema = z.object({
    profile: competitionProfileSchema.refine((p) => p.id === eventId && p.slug === slug),
    sports: z.array(sportItemSchema.refine((s) => s.eventId === eventId)),
    venues: z.array(competitionVenueSchema.refine((v) => v.eventId === eventId)),
  });
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/competition/scorekeeper`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    decode: (payload) => schema.parse(payload),
  });
}

export function teamCompetitionApi(
  accessToken: string,
  slug: string,
  eventId: string,
  teamId: string,
  signal: AbortSignal,
) {
  const schema = z.object({
    eventId: z.literal(eventId),
    teamId: z.literal(teamId),
    teams: z.array(teamItemSchema.refine((t) => t.eventId === eventId)),
    sports: z.array(sportItemSchema.refine((s) => s.eventId === eventId)),
    venues: z.array(competitionVenueSchema.refine((v) => v.eventId === eventId)),
    matches: z.array(
      competitionMatchSchema.refine(
        (m) => m.eventId === eventId && m.entries.some((e) => e.teamId === teamId),
      ),
    ),
    entries: z.array(entryItemSchema.pick({ id: true, divisionId: true, status: true })),
    placements: z.array(
      placementItemSchema.pick({ id: true, divisionId: true, rank: true, medalType: true }),
    ),
    medals: z.array(medalRowSchema.refine((m) => m.teamId === teamId)),
    standings: z.array(
      z.object({
        entryId: uuidSchema,
        divisionId: uuidSchema,
        groupName: z.string().nullable(),
        rank: z.number().int(),
        points: z.number(),
        needsManualTieBreak: z.boolean(),
      }),
    ),
  });
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/competition/teams/${uuidSchema.parse(teamId)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => schema.parse(payload),
    },
  );
}

export interface BatchScoreOperation {
  clientRequestId: string;
  action: 'update_score' | 'submit';
  version: number;
  entries: ScoreEntryPayload[];
}

export function tenantSyncScoresApi(
  accessToken: string,
  slug: string,
  matchId: string,
  operations: BatchScoreOperation[],
) {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/score/sync-batch`, init),
    {
      method: 'POST',
      headers: bearerHeaders(accessToken),
      json: { value: { operations }, encode: (value) => value },
      decode: (raw) =>
        z
          .object({
            matchId: z.literal(matchId),
            results: z
              .array(
                z.object({
                  clientRequestId: z.string(),
                  status: z.enum(['applied', 'skipped', 'failed', 'conflict']),
                }),
              )
              .length(operations.length),
          })
          .refine((r) =>
            r.results.every((item, i) => item.clientRequestId === operations[i]?.clientRequestId),
          )
          .parse(raw).results,
    },
  );
}
