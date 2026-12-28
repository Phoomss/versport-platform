import { mediaCategorySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiTransportMode, internalApiOrigin } from '../../transport-config.mjs';
import { ApiError, sendApiRequest } from './api-http';

const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

const divisionFormatSchema = z.enum([
  'knockout',
  'round_robin',
  'group_knockout',
  'ranking',
  'esports',
]);
const matchStatusSchema = z.enum(['scheduled', 'live', 'finished', 'postponed', 'cancelled']);
const resultStatusSchema = z.enum([
  'pending',
  'live_provisional',
  'submitted',
  'verified',
  'official',
  'disputed',
]);
const medalTypeSchema = z.enum(['gold', 'silver', 'bronze', 'none']);
const disputeStatusSchema = z.enum(['open', 'under_review', 'upheld', 'dismissed']);
const certificateStatusSchema = z.enum(['active', 'revoked']);

// ---------------------------------------------------------------------------
// Helpers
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
  if (!token) throw new ApiError('invalid-request', 'Access token is required');
  return { Authorization: `Bearer ${token}` };
}

function eventPrefix(slug: string): string {
  return `${resolveApiBase()}/e/${encodeURIComponent(slug)}`;
}

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, String(value));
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

async function sendMultipartFormRequest<T>(
  url: string,
  accessToken: string,
  form: FormData,
  decode: (payload: unknown) => T,
  signal?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Accept: 'application/json', ...bearerHeaders(accessToken) },
      body: form,
      signal: controller.signal,
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
    });
    const text = await response.text();
    if (!response.ok) {
      let backend;
      try {
        const parsed = backendErrorSchema.safeParse(JSON.parse(text));
        if (parsed.success) backend = parsed.data.error;
      } catch {
        // Ignore non-JSON error
      }
      throw new ApiError('http', `Upload failed (HTTP ${response.status})`, {
        status: response.status,
        backend,
      });
    }
    return decode(JSON.parse(text));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('network', 'Upload request could not be completed');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

// ---------------------------------------------------------------------------
// 1. Venue QR Rotation & Match OBS Token Rotation
// ---------------------------------------------------------------------------

const rotatedVenueSchema = z.object({
  id: uuidSchema,
  qrCodeToken: z.string(),
});

const rotatedObsTokenSchema = z.object({
  matchId: uuidSchema,
  obsOverlayToken: z.string(),
});

export async function tenantRotateVenueQrApi(
  accessToken: string,
  slug: string,
  venueId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/venues/${encodeURIComponent(venueId)}/rotate-qr`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => rotatedVenueSchema.parse(payload),
    },
  );
}

export async function tenantRotateMatchObsTokenApi(
  accessToken: string,
  slug: string,
  matchId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/obs-token/rotate`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => rotatedObsTokenSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// 2. Auto-Scheduler & Standings
// ---------------------------------------------------------------------------

const autoScheduleMatchSchema = z.object({
  tempKey: z.string(),
  matchId: uuidSchema.optional(),
  roundNumber: z.number().int(),
  matchNumber: z.number().int(),
  stage: z.string(),
  groupName: z.string().nullable(),
  isBye: z.boolean(),
  status: matchStatusSchema,
  resultStatus: resultStatusSchema,
  nextMatchTempKey: z.string().nullable(),
  nextSlot: z.number().int().nullable(),
  loserNextMatchTempKey: z.string().nullable(),
  loserNextSlot: z.number().int().nullable(),
  venueId: uuidSchema.nullable(),
  startAt: z.string().nullable(),
  scheduledEndAt: z.string().nullable(),
  durationMinutes: z.number().int(),
  slots: z.array(
    z.object({
      slot: z.number().int(),
      entryId: uuidSchema,
      teamId: uuidSchema,
      teamName: z.string(),
    }),
  ),
});

const autoSchedulePreviewSchema = z.object({
  divisionId: uuidSchema,
  format: divisionFormatSchema,
  totalMatches: z.number().int().nonnegative(),
  playableMatches: z.number().int().nonnegative(),
  byeMatches: z.number().int().nonnegative(),
  groupAssignments: z.array(z.object({ entryId: uuidSchema, groupName: z.string() })),
  matches: z.array(autoScheduleMatchSchema),
});

const autoScheduleCommitSchema = autoSchedulePreviewSchema.extend({
  committed: z.literal(true),
  createdMatchIds: z.array(uuidSchema),
});

const standingsRowSchema = z.object({
  rank: z.number().int(),
  entryId: uuidSchema,
  teamId: uuidSchema,
  teamName: z.string(),
  shortName: z.string().nullable(),
  colorHex: z.string().nullable(),
  logoUrl: z.string().nullable(),
  groupName: z.string().nullable(),
  played: z.number().int(),
  won: z.number().int(),
  drawn: z.number().int(),
  lost: z.number().int(),
  points: z.number(),
  goalsFor: z.number(),
  goalsAgainst: z.number(),
  goalDifference: z.number(),
  setsWon: z.number(),
  setsLost: z.number(),
  setRatio: z.number(),
  pointsFor: z.number(),
  pointsAgainst: z.number(),
  pointRatio: z.number(),
  fairPlayPenalty: z.number(),
  needsManualTieBreak: z.boolean(),
});

const divisionStandingsSchema = z.object({
  eventId: uuidSchema,
  divisionId: uuidSchema,
  divisionName: z.string(),
  format: divisionFormatSchema,
  cached: z.boolean(),
  calculatedAt: z.string(),
  groups: z.array(
    z.object({
      groupName: z.string().nullable(),
      hasManualTieBreak: z.boolean(),
      rows: z.array(standingsRowSchema),
    }),
  ),
});

export type AutoSchedulePreviewDto = z.infer<typeof autoSchedulePreviewSchema>;
export type AutoScheduleCommitDto = z.infer<typeof autoScheduleCommitSchema>;
export type DivisionStandingsDto = z.infer<typeof divisionStandingsSchema>;

export interface AutoScheduleInput {
  durationMinutes?: number;
  minRestMinutes?: number;
  doubleRoundRobin?: boolean;
  replaceExisting?: boolean;
  venueWindows?: Array<{ venueId: string; startAt: string; endAt: string }>;
}

export async function tenantAutoSchedulePreviewApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  input: AutoScheduleInput,
  signal?: AbortSignal,
): Promise<AutoSchedulePreviewDto> {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/auto-schedule/preview`,
        init,
      ),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: { value: input, encode: (body) => body },
      decode: (payload) => autoSchedulePreviewSchema.parse(payload),
    },
  );
}

export async function tenantAutoScheduleCommitApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  input: AutoScheduleInput,
  signal?: AbortSignal,
): Promise<AutoScheduleCommitDto> {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/auto-schedule/commit`,
        init,
      ),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: { value: input, encode: (body) => body },
      decode: (payload) => autoScheduleCommitSchema.parse(payload),
    },
  );
}

export async function tenantDivisionStandingsApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  signal?: AbortSignal,
): Promise<DivisionStandingsDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/standings`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => divisionStandingsSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// 3. Official Exports
// ---------------------------------------------------------------------------

const exportJobResponseSchema = z.object({
  jobId: uuidSchema,
  eventId: uuidSchema,
  format: z.enum(['xlsx', 'pdf']),
  sportId: uuidSchema.nullable(),
  status: z.enum(['queued', 'processing', 'completed', 'failed']),
  isDraft: z.boolean(),
  fileKey: z.string().nullable(),
  requestedByUserId: uuidSchema,
  createdAt: z.string(),
  completedAt: z.string().nullable(),
  error: z.string().nullable(),
  downloadUrl: z.string().nullable(),
  expiresInSeconds: z.number().int().optional(),
});

export type ExportJobResponseDto = z.infer<typeof exportJobResponseSchema>;

export async function tenantRequestExportApi(
  accessToken: string,
  slug: string,
  input: { format: 'xlsx' | 'pdf'; sportId?: string },
  signal?: AbortSignal,
): Promise<ExportJobResponseDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/exports`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        format: body.format,
        ...(body.sportId ? { sportId: body.sportId } : {}),
      }),
    },
    decode: (payload) => exportJobResponseSchema.parse(payload),
  });
}

export async function tenantGetExportStatusApi(
  accessToken: string,
  slug: string,
  jobId: string,
  signal?: AbortSignal,
): Promise<ExportJobResponseDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/exports/${encodeURIComponent(jobId)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => exportJobResponseSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// 4. Tenant Audit Logs
// ---------------------------------------------------------------------------

const tenantAuditLogItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema.nullable(),
  userId: uuidSchema.nullable(),
  actor: z
    .object({
      id: uuidSchema,
      username: z.string(),
      fullName: z.string(),
    })
    .nullable(),
  action: z.string(),
  targetTable: z.string(),
  targetId: z.string().nullable(),
  oldValue: z.unknown(),
  newValue: z.unknown(),
  reason: z.string().nullable(),
  disputeNote: z.string().nullable(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  createdAt: z.string(),
});

const paginatedTenantAuditLogsSchema = z.object({
  items: z.array(tenantAuditLogItemSchema),
  pagination: paginationMetaSchema,
});

export type TenantAuditLogItemDto = z.infer<typeof tenantAuditLogItemSchema>;
export type PaginatedTenantAuditLogsDto = z.infer<typeof paginatedTenantAuditLogsSchema>;

export async function tenantListAuditLogsApi(
  accessToken: string,
  slug: string,
  query: {
    action?: string;
    targetTable?: string;
    targetId?: string;
    userId?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  } = {},
  signal?: AbortSignal,
): Promise<PaginatedTenantAuditLogsDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/audit-logs${buildQuery(query)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => paginatedTenantAuditLogsSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// 5. Athletes & Digital E-ID Verification
// ---------------------------------------------------------------------------

const athleteItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  teamId: uuidSchema,
  teamName: z.string().optional(),
  identifierType: z.string(),
  studentCode: z.string(),
  fullName: z.string(),
  photoKey: z.string().nullable(),
  photoSignedUrl: z.string().nullable(),
  isVerified: z.boolean(),
  rejectionReason: z.string().nullable(),
  consentAt: z.string().nullable(),
  anonymizedAt: z.string().nullable(),
  hasActiveEid: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const paginatedAthletesSchema = z.object({
  items: z.array(athleteItemSchema),
  pagination: paginationMetaSchema,
});

const bulkVerifyAthletesResultSchema = z.object({
  verifiedCount: z.number().int().nonnegative(),
  athleteIds: z.array(uuidSchema),
});

const athleteEidCardSchema = z.object({
  athleteId: uuidSchema,
  eventId: uuidSchema,
  teamId: uuidSchema,
  teamName: z.string(),
  fullName: z.string(),
  studentCode: z.string(),
  photoSignedUrl: z.string().nullable(),
  eIdQrToken: z.string(),
});

export type AthleteItemDto = z.infer<typeof athleteItemSchema>;
export type PaginatedAthletesDto = z.infer<typeof paginatedAthletesSchema>;
export type AthleteEidCardDto = z.infer<typeof athleteEidCardSchema>;

export async function tenantListAthletesApi(
  accessToken: string,
  slug: string,
  query: {
    teamId?: string;
    isVerified?: 'true' | 'false';
    search?: string;
    page?: number;
    limit?: number;
  } = {},
  signal?: AbortSignal,
): Promise<PaginatedAthletesDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/athletes${buildQuery(query)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => paginatedAthletesSchema.parse(payload),
    },
  );
}

export async function tenantCreateTeamAthleteApi(
  accessToken: string,
  slug: string,
  teamId: string,
  input: {
    identifierType?: 'student_code' | 'national_id_last4' | 'employee_code';
    studentCode: string;
    fullName: string;
    consentAccepted: true;
  },
  signal?: AbortSignal,
): Promise<AthleteItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/teams/${encodeURIComponent(teamId)}/athletes`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.identifierType ? { identifierType: body.identifierType } : {}),
          studentCode: body.studentCode.trim(),
          fullName: body.fullName.trim(),
          consentAccepted: body.consentAccepted,
        }),
      },
      decode: (payload) => athleteItemSchema.parse(payload),
    },
  );
}

type AthleteRegistration = Parameters<typeof tenantCreateTeamAthleteApi>[3];
export type AthleteIdentity = Omit<AthleteRegistration, 'consentAccepted'>;

const teamAthletesPath = (slug: string, teamId: string) =>
  `${eventPrefix(slug)}/teams/${encodeURIComponent(teamId)}/athletes`;

function teamJson<T>(
  token: string,
  url: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
  mutation?: { method: 'POST' | 'PATCH' | 'DELETE'; body?: object },
) {
  return sendApiRequest((init) => fetch(url, init), {
    method: mutation?.method ?? 'GET',
    credentials: 'omit',
    headers: bearerHeaders(token),
    signal,
    decode: (payload) => schema.parse(payload),
    ...(mutation?.body && { json: { value: mutation.body, encode: (body: object) => body } }),
  });
}

export function tenantListTeamAthletesApi(
  token: string,
  slug: string,
  teamId: string,
  query: { search?: string; page?: number; limit?: number },
  signal?: AbortSignal,
) {
  return teamJson(
    token,
    teamAthletesPath(slug, teamId) + buildQuery(query),
    paginatedAthletesSchema,
    signal,
  );
}

export function tenantGetTeamAthleteApi(
  token: string,
  slug: string,
  teamId: string,
  id: string,
  signal?: AbortSignal,
) {
  return teamJson(
    token,
    `${teamAthletesPath(slug, teamId)}/${encodeURIComponent(id)}`,
    athleteItemSchema,
    signal,
  );
}

export function tenantUpdateTeamAthleteApi(
  token: string,
  slug: string,
  teamId: string,
  id: string,
  body: Partial<AthleteIdentity>,
) {
  return teamJson(
    token,
    `${teamAthletesPath(slug, teamId)}/${encodeURIComponent(id)}`,
    athleteItemSchema,
    undefined,
    { method: 'PATCH', body },
  );
}

export function tenantGetTeamAthleteEidApi(
  token: string,
  slug: string,
  teamId: string,
  id: string,
) {
  return teamJson(
    token,
    `${teamAthletesPath(slug, teamId)}/${encodeURIComponent(id)}/e-id`,
    athleteEidCardSchema,
  );
}

export function tenantUploadTeamAthletePhotoApi(
  token: string,
  slug: string,
  teamId: string,
  id: string,
  file: File,
) {
  const form = new FormData();
  form.append('file', file);
  return sendMultipartFormRequest(
    `${teamAthletesPath(slug, teamId)}/${encodeURIComponent(id)}/photo`,
    token,
    form,
    (payload) => athleteItemSchema.parse(payload),
  );
}

const bulkImportAthleteSchema = z.object({
  mode: z.enum(['atomic', 'partial']),
  totalSubmitted: z.number(),
  importedCount: z.number(),
  skippedCount: z.number(),
  imported: z.array(athleteItemSchema),
  skipped: z.array(
    z.object({
      rowIndex: z.number(),
      studentCode: z.string(),
      code: z.string(),
      reason: z.string(),
    }),
  ),
});
export function tenantImportTeamAthletesApi(
  token: string,
  slug: string,
  teamId: string,
  mode: 'atomic' | 'partial',
  athletes: AthleteRegistration[],
) {
  return teamJson(
    token,
    `${teamAthletesPath(slug, teamId)}/bulk-import`,
    bulkImportAthleteSchema,
    undefined,
    {
      method: 'POST',
      body: { mode, athletes },
    },
  );
}

const entryAthleteStatus = z.enum(['active', 'withdrawn', 'disqualified']);
const entryAthleteDto = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  entryId: uuidSchema,
  athleteId: uuidSchema,
  roleInEntry: z.string().nullable(),
  status: entryAthleteStatus,
  createdAt: z.string(),
  athlete: athleteItemSchema.pick({
    id: true,
    teamId: true,
    studentCode: true,
    fullName: true,
    isVerified: true,
  }),
});
const entryRosterDto = z.object({
  entryId: uuidSchema,
  teamId: uuidSchema,
  divisionId: uuidSchema,
  minAthletesPerTeam: z.number().nullable(),
  maxAthletesPerTeam: z.number().nullable(),
  activeCount: z.number(),
  athletes: z.array(entryAthleteDto),
});
export type EntryAthleteDto = z.infer<typeof entryAthleteDto>;
const entryRosterPath = (slug: string, entryId: string) =>
  `${eventPrefix(slug)}/entries/${encodeURIComponent(entryId)}/athletes`;

export function tenantListEntryAthletesApi(
  token: string,
  slug: string,
  entryId: string,
  signal?: AbortSignal,
) {
  return teamJson(token, entryRosterPath(slug, entryId), entryRosterDto, signal);
}

export function tenantAddEntryAthleteApi(
  token: string,
  slug: string,
  entryId: string,
  athleteId: string,
) {
  return teamJson(token, entryRosterPath(slug, entryId), entryAthleteDto, undefined, {
    method: 'POST',
    body: { athleteId },
  });
}

export function tenantUpdateEntryAthleteApi(
  token: string,
  slug: string,
  entryId: string,
  athleteId: string,
  body: Pick<EntryAthleteDto, 'roleInEntry' | 'status'>,
) {
  return teamJson(
    token,
    `${entryRosterPath(slug, entryId)}/${encodeURIComponent(athleteId)}`,
    entryAthleteDto,
    undefined,
    { method: 'PATCH', body },
  );
}

export function tenantRemoveEntryAthleteApi(
  token: string,
  slug: string,
  entryId: string,
  athleteId: string,
) {
  return teamJson(
    token,
    `${entryRosterPath(slug, entryId)}/${encodeURIComponent(athleteId)}`,
    z.object({ removed: z.literal(true), entryId: uuidSchema, athleteId: uuidSchema }),
    undefined,
    { method: 'DELETE' },
  );
}

export async function tenantVerifyAthleteApi(
  accessToken: string,
  slug: string,
  athleteId: string,
  signal?: AbortSignal,
): Promise<AthleteItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/athletes/${encodeURIComponent(athleteId)}/verify`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => athleteItemSchema.parse(payload),
    },
  );
}

export async function tenantBulkVerifyAthletesApi(
  accessToken: string,
  slug: string,
  athleteIds: string[],
  signal?: AbortSignal,
) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/athletes/bulk-verify`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: { value: { athleteIds }, encode: (body) => body },
    decode: (payload) => bulkVerifyAthletesResultSchema.parse(payload),
  });
}

export async function tenantRejectAthleteApi(
  accessToken: string,
  slug: string,
  athleteId: string,
  reason: string,
  signal?: AbortSignal,
): Promise<AthleteItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/athletes/${encodeURIComponent(athleteId)}/reject`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: { value: { reason }, encode: (body) => ({ reason: body.reason.trim() }) },
      decode: (payload) => athleteItemSchema.parse(payload),
    },
  );
}

export async function tenantReissueAthleteEidApi(
  accessToken: string,
  slug: string,
  athleteId: string,
  signal?: AbortSignal,
): Promise<AthleteEidCardDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/athletes/${encodeURIComponent(athleteId)}/e-id/reissue`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => athleteEidCardSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// 6. Disputes Review
// ---------------------------------------------------------------------------

const disputeAttachmentSchema = z.object({
  id: uuidSchema,
  disputeId: uuidSchema,
  fileKey: z.string(),
  downloadSignedUrl: z.string().nullable(),
  mimeType: z.string(),
  fileSizeBytes: z.number().int().nonnegative(),
  uploadedBy: uuidSchema,
  createdAt: z.string(),
});

const disputeItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  matchId: uuidSchema,
  teamId: uuidSchema,
  teamName: z.string().optional(),
  submittedBy: uuidSchema,
  reason: z.string(),
  status: disputeStatusSchema,
  reviewedBy: uuidSchema.nullable(),
  decisionNote: z.string().nullable(),
  submittedAt: z.string(),
  resolvedAt: z.string().nullable(),
  attachments: z.array(disputeAttachmentSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const paginatedDisputesSchema = z.object({
  items: z.array(disputeItemSchema),
  pagination: paginationMetaSchema,
});

export type DisputeItemDto = z.infer<typeof disputeItemSchema>;
export type PaginatedDisputesDto = z.infer<typeof paginatedDisputesSchema>;

export async function tenantListDisputesApi(
  accessToken: string,
  slug: string,
  query: {
    status?: z.infer<typeof disputeStatusSchema>;
    matchId?: string;
    teamId?: string;
    page?: number;
    limit?: number;
  } = {},
  signal?: AbortSignal,
): Promise<PaginatedDisputesDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/disputes${buildQuery(query)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => paginatedDisputesSchema.parse(payload),
    },
  );
}

export function tenantSubmitTeamDisputeApi(
  token: string,
  slug: string,
  matchId: string,
  input: { teamId: string; reason: string },
) {
  return teamJson(
    token,
    `${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/disputes`,
    disputeItemSchema,
    undefined,
    { method: 'POST', body: input },
  );
}

export async function tenantGetDisputeApi(
  accessToken: string,
  slug: string,
  disputeId: string,
  signal?: AbortSignal,
): Promise<DisputeItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/disputes/${encodeURIComponent(disputeId)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => disputeItemSchema.parse(payload),
    },
  );
}

export async function tenantReviewDisputeApi(
  accessToken: string,
  slug: string,
  disputeId: string,
  input: { status: 'under_review' | 'upheld' | 'dismissed'; decisionNote?: string },
  signal?: AbortSignal,
): Promise<DisputeItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/disputes/${encodeURIComponent(disputeId)}/review`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          status: body.status,
          ...(body.decisionNote && body.decisionNote.trim()
            ? { decisionNote: body.decisionNote.trim() }
            : {}),
        }),
      },
      decode: (payload) => disputeItemSchema.parse(payload),
    },
  );
}

export async function tenantUploadDisputeAttachmentApi(
  accessToken: string,
  slug: string,
  disputeId: string,
  file: File,
  signal?: AbortSignal,
) {
  const form = new FormData();
  form.append('file', file, file.name);
  return sendMultipartFormRequest(
    `${eventPrefix(slug)}/disputes/${encodeURIComponent(disputeId)}/attachments`,
    accessToken,
    form,
    (payload) => disputeAttachmentSchema.parse(payload),
    signal,
  );
}

// ---------------------------------------------------------------------------
// 7. E-Certificates
// ---------------------------------------------------------------------------

const certificateItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  placementId: uuidSchema,
  divisionId: uuidSchema.optional(),
  teamId: uuidSchema.optional(),
  teamName: z.string().optional(),
  athleteId: uuidSchema.nullable(),
  athleteName: z.string().nullable(),
  rank: z.number().int().optional(),
  medalType: medalTypeSchema.optional(),
  verifyCode: z.string(),
  pdfReady: z.boolean(),
  status: certificateStatusSchema,
  issuedAt: z.string(),
  revokedAt: z.string().nullable(),
  revokedReason: z.string().nullable(),
});

const paginatedCertificatesSchema = z.object({
  items: z.array(certificateItemSchema),
  pagination: paginationMetaSchema,
});

const issueCertificatesResultSchema = z.object({
  divisionId: uuidSchema,
  issuedCount: z.number().int().nonnegative(),
  skippedExistingCount: z.number().int().nonnegative(),
  certificates: z.array(certificateItemSchema),
});

const certificateDownloadSchema = z.object({
  certificateId: uuidSchema,
  verifyCode: z.string(),
  downloadUrl: z.string(),
  expiresInSeconds: z.number().int(),
});

export type CertificateItemDto = z.infer<typeof certificateItemSchema>;
export type PaginatedCertificatesDto = z.infer<typeof paginatedCertificatesSchema>;
export type IssueCertificatesResultDto = z.infer<typeof issueCertificatesResultSchema>;

export async function tenantListCertificatesApi(
  accessToken: string,
  slug: string,
  query: {
    divisionId?: string;
    teamId?: string;
    status?: z.infer<typeof certificateStatusSchema>;
    page?: number;
    limit?: number;
  } = {},
  signal?: AbortSignal,
): Promise<PaginatedCertificatesDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/certificates${buildQuery(query)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => paginatedCertificatesSchema.parse(payload),
    },
  );
}

export async function tenantIssueCertificatesApi(
  accessToken: string,
  slug: string,
  divisionId: string,
  signal?: AbortSignal,
): Promise<IssueCertificatesResultDto> {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/divisions/${encodeURIComponent(divisionId)}/certificates/issue`,
        init,
      ),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => issueCertificatesResultSchema.parse(payload),
    },
  );
}

export async function tenantDownloadCertificateApi(
  accessToken: string,
  slug: string,
  certificateId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) =>
      fetch(
        `${eventPrefix(slug)}/certificates/${encodeURIComponent(certificateId)}/download`,
        init,
      ),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => certificateDownloadSchema.parse(payload),
    },
  );
}

export async function tenantRevokeCertificateApi(
  accessToken: string,
  slug: string,
  certificateId: string,
  reason: string,
  signal?: AbortSignal,
): Promise<CertificateItemDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/certificates/${encodeURIComponent(certificateId)}/revoke`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: { value: { reason }, encode: (body) => ({ reason: body.reason.trim() }) },
      decode: (payload) => certificateItemSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// 8. Media Gallery
// ---------------------------------------------------------------------------

const mediaAssetItemSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  matchId: uuidSchema.nullable(),
  newsId: uuidSchema.nullable(),
  fileUrl: z.string(),
  caption: z.string().nullable(),
  category: mediaCategorySchema.nullable().default(null),
  mimeType: z.string().nullable(),
  fileSizeBytes: z.number().int().nullable(),
  uploadedBy: uuidSchema,
  createdAt: z.string(),
});

const paginatedMediaSchema = z.object({
  items: z.array(mediaAssetItemSchema),
  pagination: paginationMetaSchema,
});

const softDeletedMediaSchema = z.object({
  softDeleted: z.literal(true),
  mediaId: uuidSchema,
});

export type MediaAssetItemDto = z.infer<typeof mediaAssetItemSchema>;
export type PaginatedMediaDto = z.infer<typeof paginatedMediaSchema>;

export async function tenantListMediaApi(
  accessToken: string,
  slug: string,
  query: {
    matchId?: string;
    newsId?: string;
    category?: string;
    uncategorized?: true;
    page?: number;
    limit?: number;
  } = {},
  signal?: AbortSignal,
): Promise<PaginatedMediaDto> {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/media${buildQuery(query)}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedMediaSchema.parse(payload),
  });
}

export async function tenantUploadMediaApi(
  accessToken: string,
  slug: string,
  input: { file: File; caption?: string; matchId?: string; newsId?: string; category?: string },
  signal?: AbortSignal,
): Promise<MediaAssetItemDto> {
  const form = new FormData();
  form.append('file', input.file, input.file.name);
  if (input.category) form.append('category', mediaCategorySchema.parse(input.category));
  if (input.caption?.trim()) form.append('caption', input.caption.trim());
  if (input.matchId) form.append('matchId', input.matchId);
  if (input.newsId) form.append('newsId', input.newsId);
  return sendMultipartFormRequest(
    `${eventPrefix(slug)}/media`,
    accessToken,
    form,
    (payload) => mediaAssetItemSchema.parse(payload),
    signal,
  );
}

export async function tenantListMediaCategoriesApi(accessToken: string, slug: string) {
  return sendApiRequest((init) => fetch(`${eventPrefix(slug)}/media/categories`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    decode: (payload) => z.array(mediaCategorySchema).parse(payload),
  });
}

export async function tenantUpdateMediaCategoryApi(
  accessToken: string,
  slug: string,
  mediaId: string,
  category: string | null,
): Promise<MediaAssetItemDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/media/${encodeURIComponent(mediaId)}/category`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      json: { value: { category }, encode: (body) => body },
      decode: (payload) => mediaAssetItemSchema.parse(payload),
    },
  );
}

export async function tenantDeleteMediaApi(
  accessToken: string,
  slug: string,
  mediaId: string,
  signal?: AbortSignal,
) {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/media/${encodeURIComponent(mediaId)}`, init),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => softDeletedMediaSchema.parse(payload),
    },
  );
}

// ---------------------------------------------------------------------------
// 9. Match Check-in & Roster
// ---------------------------------------------------------------------------

const matchRosterAthleteSchema = z.object({
  athleteId: uuidSchema,
  studentCode: z.string(),
  fullName: z.string(),
  isVerified: z.boolean(),
  roleInEntry: z.string().nullable(),
  checkedIn: z.boolean(),
  checkedInAt: z.string().nullable(),
  checkedInBy: uuidSchema.nullable(),
});

const matchRosterViewSchema = z.object({
  matchId: uuidSchema,
  eventId: uuidSchema,
  divisionId: uuidSchema,
  sportId: uuidSchema,
  entries: z.array(
    z.object({
      entryId: uuidSchema,
      slot: z.number().int(),
      teamId: uuidSchema,
      teamName: z.string(),
      checkedInCount: z.number().int().nonnegative(),
      eligibleCount: z.number().int().nonnegative(),
      athletes: z.array(matchRosterAthleteSchema),
    }),
  ),
});

const verifiedQrResultSchema = z.object({
  eligible: z.literal(true),
  alreadyCheckedIn: z.boolean(),
  checkedInAt: z.string().nullable(),
  matchId: uuidSchema,
  entryId: uuidSchema,
  slot: z.number().int(),
  athlete: z.object({
    id: uuidSchema,
    teamId: uuidSchema,
    teamName: z.string(),
    studentCode: z.string(),
    fullName: z.string(),
    isVerified: z.boolean(),
    photoSignedUrl: z.string().nullable(),
  }),
});

const checkinConfirmationSchema = z.object({
  rosterId: uuidSchema,
  matchId: uuidSchema,
  entryId: uuidSchema,
  slot: z.number().int(),
  method: z.enum(['qr', 'manual']),
  checkedInAt: z.string(),
  checkedInBy: uuidSchema,
  athlete: z.object({
    id: uuidSchema,
    teamId: uuidSchema,
    teamName: z.string(),
    studentCode: z.string(),
    fullName: z.string(),
    photoSignedUrl: z.string().nullable(),
  }),
});

export type MatchRosterViewDto = z.infer<typeof matchRosterViewSchema>;
export type VerifiedQrResultDto = z.infer<typeof verifiedQrResultSchema>;
export type CheckinConfirmationDto = z.infer<typeof checkinConfirmationSchema>;

export async function tenantGetMatchRosterApi(
  accessToken: string,
  slug: string,
  matchId: string,
  signal?: AbortSignal,
): Promise<MatchRosterViewDto> {
  return sendApiRequest(
    (init) => fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/roster`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => matchRosterViewSchema.parse(payload),
    },
  );
}

export async function tenantVerifyCheckinQrApi(
  accessToken: string,
  slug: string,
  matchId: string,
  token: string,
  signal?: AbortSignal,
): Promise<VerifiedQrResultDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/check-in/verify-qr`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: { value: { token }, encode: (body) => ({ token: body.token.trim() }) },
      decode: (payload) => verifiedQrResultSchema.parse(payload),
    },
  );
}

export async function tenantConfirmCheckinApi(
  accessToken: string,
  slug: string,
  matchId: string,
  input: { method: 'qr' | 'manual'; token?: string; athleteId?: string; studentCode?: string },
  signal?: AbortSignal,
): Promise<CheckinConfirmationDto> {
  return sendApiRequest(
    (init) =>
      fetch(`${eventPrefix(slug)}/matches/${encodeURIComponent(matchId)}/check-in/confirm`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          method: body.method,
          ...(body.token ? { token: body.token.trim() } : {}),
          ...(body.athleteId ? { athleteId: body.athleteId } : {}),
          ...(body.studentCode ? { studentCode: body.studentCode.trim() } : {}),
        }),
      },
      decode: (payload) => checkinConfirmationSchema.parse(payload),
    },
  );
}
