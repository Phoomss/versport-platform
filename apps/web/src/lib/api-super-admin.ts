import { slugSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiTransportMode, internalApiOrigin } from '../../transport-config.mjs';
import { ApiError, sendApiRequest } from './api-http';

const eventStatusSchema = z.enum(['draft', 'pending', 'active', 'suspended', 'archived']);
const eventRoleSchema = z.enum(['event_admin', 'scorekeeper', 'team_manager']);

const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

const eventSummarySchema = z.object({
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

const platformEventDetailSchema = eventSummarySchema.extend({
  counts: z.object({
    venues: z.number().int().nonnegative(),
    sports: z.number().int().nonnegative(),
    divisions: z.number().int().nonnegative(),
    teams: z.number().int().nonnegative(),
    matches: z.number().int().nonnegative(),
  }),
});

const paginatedEventsSchema = z.object({
  items: z.array(eventSummarySchema),
  pagination: paginationMetaSchema,
});

const cloneEventResultSchema = z.object({
  event: eventSummarySchema,
  clonedSummary: z.object({
    sourceEventId: uuidSchema,
    venuesCopied: z.number().int().nonnegative(),
    sportsCopied: z.number().int().nonnegative(),
    divisionsCopied: z.number().int().nonnegative(),
    themeCopied: z.boolean(),
  }),
});

const safeUserSummarySchema = z.object({
  id: uuidSchema,
  username: z.string(),
  email: z.string(),
  fullName: z.string(),
  isSuperAdmin: z.boolean(),
  isActive: z.boolean(),
  mustChangePassword: z.boolean(),
  mfaEnabled: z.boolean(),
  isLocked: z.boolean(),
  lockedUntil: z.string().nullable(),
  lastLoginAt: z.string().nullable(),
  passwordChangedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const userEventMembershipSummarySchema = z.object({
  membershipId: uuidSchema,
  eventId: uuidSchema,
  eventSlug: slugSchema,
  eventName: z.string(),
  institutionName: z.string(),
  eventStatus: eventStatusSchema,
  role: eventRoleSchema,
  isActive: z.boolean(),
  team: z
    .object({
      id: uuidSchema,
      name: z.string(),
      shortName: z.string().nullable(),
    })
    .nullable(),
  assignedSports: z.array(
    z.object({
      assignmentId: uuidSchema,
      sportId: uuidSchema,
      sportName: z.string(),
      sportSlug: z.string(),
      assignedAt: z.string(),
    }),
  ),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const platformUserDetailSchema = safeUserSummarySchema.extend({
  memberships: z.array(userEventMembershipSummarySchema),
});

const paginatedUsersSchema = z.object({
  items: z.array(safeUserSummarySchema),
  meta: paginationMetaSchema,
});

const createUserResultSchema = z.object({
  user: safeUserSummarySchema,
  activationEmailQueued: z.boolean(),
});

const updateUserStatusResultSchema = z.object({
  user: safeUserSummarySchema,
  revokedSessions: z.number().int().nonnegative(),
});

const tokenActionResultSchema = z.object({
  success: z.literal(true),
  expiresIn: z.number().int().positive(),
});

const revokeSessionsResultSchema = z.object({
  success: z.literal(true),
  revokedSessions: z.number().int().nonnegative(),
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
  assignedSports: z.array(
    z.object({
      assignmentId: uuidSchema,
      sportId: uuidSchema,
      sportName: z.string(),
      sportSlug: z.string(),
      assignedAt: z.string(),
    }),
  ),
});

const paginatedEventMembershipsSchema = z.object({
  items: z.array(eventMembershipItemSchema),
  meta: paginationMetaSchema,
});

const createEventMembershipResultSchema = z.object({
  membership: eventMembershipItemSchema,
  userCreated: z.boolean(),
  activationEmailQueued: z.boolean(),
});

const platformEventReportRowSchema = z.object({
  eventId: uuidSchema,
  slug: slugSchema,
  name: z.string(),
  institutionName: z.string(),
  status: eventStatusSchema,
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  teamsCount: z.number().int().nonnegative(),
  athletesCount: z.number().int().nonnegative(),
  matchesCount: z.number().int().nonnegative(),
  officialMatchesCount: z.number().int().nonnegative(),
  progressPercent: z.number(),
});

const platformOverviewReportSchema = z.object({
  generatedAt: z.string(),
  filters: z.object({
    year: z.number().int().nullable(),
    status: eventStatusSchema.nullable(),
  }),
  totals: z.object({
    totalEvents: z.number().int().nonnegative(),
    totalInstitutions: z.number().int().nonnegative(),
    byStatus: z.object({
      draft: z.number().int().nonnegative(),
      pending: z.number().int().nonnegative(),
      active: z.number().int().nonnegative(),
      suspended: z.number().int().nonnegative(),
      archived: z.number().int().nonnegative(),
    }),
    totalTeams: z.number().int().nonnegative(),
    totalAthletes: z.number().int().nonnegative(),
    totalMatches: z.number().int().nonnegative(),
    officialMatches: z.number().int().nonnegative(),
    completionRatePercent: z.number(),
  }),
  events: z.array(platformEventReportRowSchema),
});

const auditLogItemSchema = z.object({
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

const paginatedAuditLogsSchema = z.object({
  items: z.array(auditLogItemSchema),
  pagination: paginationMetaSchema,
});

export type AdminEventSummaryDto = z.infer<typeof eventSummarySchema>;
export type AdminEventDetailDto = z.infer<typeof platformEventDetailSchema>;
export type AdminCloneEventResultDto = z.infer<typeof cloneEventResultSchema>;
export type AdminUserSummaryDto = z.infer<typeof safeUserSummarySchema>;
export type AdminUserDetailDto = z.infer<typeof platformUserDetailSchema>;
export type AdminEventMembershipDto = z.infer<typeof eventMembershipItemSchema>;
export type PlatformOverviewReportDto = z.infer<typeof platformOverviewReportSchema>;
export type AuditLogItemDto = z.infer<typeof auditLogItemSchema>;
export type PaginatedAuditLogsDto = z.infer<typeof paginatedAuditLogsSchema>;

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

export async function adminListEventsApi(
  accessToken: string,
  query: {
    page?: number;
    limit?: number;
    status?: z.infer<typeof eventStatusSchema>;
    isPublic?: boolean;
    search?: string;
  } = {},
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  const qs = buildQuery(query);
  return sendApiRequest((init) => fetch(`${base}/admin/events${qs}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedEventsSchema.parse(payload),
  });
}

export async function adminGetEventApi(
  accessToken: string,
  eventId: string,
  signal?: AbortSignal,
): Promise<AdminEventDetailDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/events/${encodeURIComponent(eventId)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => platformEventDetailSchema.parse(payload),
    },
  );
}

export async function adminCreateEventApi(
  accessToken: string,
  input: {
    slug: string;
    institutionName: string;
    name: string;
    description?: string | null;
    teamLabel: string;
    isPublic: boolean;
    startDate?: string | null;
    endDate?: string | null;
    initialEventAdminUserId?: string;
  },
  signal?: AbortSignal,
): Promise<AdminEventSummaryDto> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/admin/events`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        slug: body.slug.trim(),
        institutionName: body.institutionName.trim(),
        name: body.name.trim(),
        ...(body.description !== undefined && body.description !== ''
          ? { description: body.description?.trim() || null }
          : {}),
        teamLabel: body.teamLabel.trim(),
        isPublic: body.isPublic,
        ...(body.startDate !== undefined ? { startDate: body.startDate } : {}),
        ...(body.endDate !== undefined ? { endDate: body.endDate } : {}),
        ...(body.initialEventAdminUserId
          ? { initialEventAdminUserId: body.initialEventAdminUserId }
          : {}),
      }),
    },
    decode: (payload) => eventSummarySchema.parse(payload),
  });
}

export async function adminCloneEventApi(
  accessToken: string,
  sourceEventId: string,
  input: {
    slug: string;
    institutionName?: string;
    name: string;
    teamLabel?: string;
    isPublic?: boolean;
    startDate?: string | null;
    endDate?: string | null;
    initialEventAdminUserId?: string;
    includeVenues: boolean;
    includeSportsAndDivisions: boolean;
    includeTheme: boolean;
  },
  signal?: AbortSignal,
): Promise<AdminCloneEventResultDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/events/${encodeURIComponent(sourceEventId)}/clone`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          slug: body.slug.trim(),
          ...(body.institutionName ? { institutionName: body.institutionName.trim() } : {}),
          name: body.name.trim(),
          ...(body.teamLabel ? { teamLabel: body.teamLabel.trim() } : {}),
          ...(body.isPublic !== undefined ? { isPublic: body.isPublic } : {}),
          ...(body.startDate !== undefined ? { startDate: body.startDate } : {}),
          ...(body.endDate !== undefined ? { endDate: body.endDate } : {}),
          ...(body.initialEventAdminUserId
            ? { initialEventAdminUserId: body.initialEventAdminUserId }
            : {}),
          includeVenues: body.includeVenues,
          includeSportsAndDivisions: body.includeSportsAndDivisions,
          includeTheme: body.includeTheme,
        }),
      },
      decode: (payload) => cloneEventResultSchema.parse(payload),
    },
  );
}

export async function adminUpdateEventStatusApi(
  accessToken: string,
  eventId: string,
  input: { status: z.infer<typeof eventStatusSchema>; reason?: string },
  signal?: AbortSignal,
): Promise<AdminEventSummaryDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/events/${encodeURIComponent(eventId)}/status`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          status: body.status,
          ...(body.reason && body.reason.trim() ? { reason: body.reason.trim() } : {}),
        }),
      },
      decode: (payload) => eventSummarySchema.parse(payload),
    },
  );
}

export async function adminListUsersApi(
  accessToken: string,
  query: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
    isSuperAdmin?: boolean;
    mustChangePassword?: boolean;
  } = {},
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  const qs = buildQuery(query);
  return sendApiRequest((init) => fetch(`${base}/admin/users${qs}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedUsersSchema.parse(payload),
  });
}

export async function adminGetUserApi(
  accessToken: string,
  userId: string,
  signal?: AbortSignal,
): Promise<AdminUserDetailDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/users/${encodeURIComponent(userId)}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => platformUserDetailSchema.parse(payload),
    },
  );
}

export async function adminCreateUserApi(
  accessToken: string,
  input: {
    username: string;
    email: string;
    fullName: string;
    isSuperAdmin?: boolean;
    password?: string;
    mustChangePassword?: boolean;
    isActive?: boolean;
    sendActivationEmail?: boolean;
  },
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/admin/users`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        username: body.username.trim(),
        email: body.email.trim().toLowerCase(),
        fullName: body.fullName.trim(),
        ...(body.isSuperAdmin !== undefined ? { isSuperAdmin: body.isSuperAdmin } : {}),
        ...(body.password ? { password: body.password } : {}),
        ...(body.mustChangePassword !== undefined
          ? { mustChangePassword: body.mustChangePassword }
          : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.sendActivationEmail !== undefined
          ? { sendActivationEmail: body.sendActivationEmail }
          : {}),
      }),
    },
    decode: (payload) => createUserResultSchema.parse(payload),
  });
}

export async function adminUpdateUserStatusApi(
  accessToken: string,
  userId: string,
  input: { isActive: boolean; reason?: string },
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/users/${encodeURIComponent(userId)}/status`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          isActive: body.isActive,
          ...(body.reason && body.reason.trim() ? { reason: body.reason.trim() } : {}),
        }),
      },
      decode: (payload) => updateUserStatusResultSchema.parse(payload),
    },
  );
}

export async function adminUnlockUserApi(
  accessToken: string,
  userId: string,
  signal?: AbortSignal,
): Promise<AdminUserSummaryDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/users/${encodeURIComponent(userId)}/unlock`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => safeUserSummarySchema.parse(payload),
    },
  );
}

export async function adminResendActivationApi(
  accessToken: string,
  userId: string,
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/users/${encodeURIComponent(userId)}/resend-activation`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => tokenActionResultSchema.parse(payload),
    },
  );
}

export async function adminSendPasswordResetApi(
  accessToken: string,
  userId: string,
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/users/${encodeURIComponent(userId)}/send-password-reset`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => tokenActionResultSchema.parse(payload),
    },
  );
}

export async function adminRevokeUserSessionsApi(
  accessToken: string,
  userId: string,
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/users/${encodeURIComponent(userId)}/revoke-sessions`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => revokeSessionsResultSchema.parse(payload),
    },
  );
}

export async function adminListEventMembershipsApi(
  accessToken: string,
  eventId: string,
  query: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  const qs = buildQuery(query);
  return sendApiRequest(
    (init) => fetch(`${base}/admin/events/${encodeURIComponent(eventId)}/memberships${qs}`, init),
    {
      method: 'GET',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => paginatedEventMembershipsSchema.parse(payload),
    },
  );
}

export async function adminAppointEventMemberApi(
  accessToken: string,
  eventId: string,
  input: {
    userId: string;
    role: 'event_admin' | 'scorekeeper' | 'team_manager';
    teamId?: string | null;
    sportIds?: string[];
  },
  signal?: AbortSignal,
) {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/events/${encodeURIComponent(eventId)}/memberships`, init),
    {
      method: 'POST',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          userId: body.userId,
          role: body.role,
          ...(body.teamId !== undefined ? { teamId: body.teamId } : {}),
          ...(body.sportIds !== undefined ? { sportIds: body.sportIds } : {}),
        }),
      },
      decode: (payload) => createEventMembershipResultSchema.parse(payload),
    },
  );
}

export async function adminDeactivateEventMembershipApi(
  accessToken: string,
  eventId: string,
  membershipId: string,
  signal?: AbortSignal,
): Promise<AdminEventMembershipDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) =>
      fetch(
        `${base}/admin/events/${encodeURIComponent(eventId)}/memberships/${encodeURIComponent(membershipId)}`,
        init,
      ),
    {
      method: 'DELETE',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      decode: (payload) => eventMembershipItemSchema.parse(payload),
    },
  );
}

export async function adminUpdateUserApi(
  accessToken: string,
  userId: string,
  input: {
    username?: string;
    email?: string;
    fullName?: string;
    isSuperAdmin?: boolean;
    mustChangePassword?: boolean;
  },
  signal?: AbortSignal,
): Promise<AdminUserSummaryDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) => fetch(`${base}/admin/users/${encodeURIComponent(userId)}`, init),
    {
      method: 'PATCH',
      credentials: 'omit',
      headers: bearerHeaders(accessToken),
      signal,
      json: {
        value: input,
        encode: (body) => ({
          ...(body.username !== undefined ? { username: body.username.trim() } : {}),
          ...(body.email !== undefined ? { email: body.email.trim().toLowerCase() } : {}),
          ...(body.fullName !== undefined ? { fullName: body.fullName.trim() } : {}),
          ...(body.isSuperAdmin !== undefined ? { isSuperAdmin: body.isSuperAdmin } : {}),
          ...(body.mustChangePassword !== undefined
            ? { mustChangePassword: body.mustChangePassword }
            : {}),
        }),
      },
      decode: (payload) => safeUserSummarySchema.parse(payload),
    },
  );
}

export async function adminUpdateEventMembershipApi(
  accessToken: string,
  eventId: string,
  membershipId: string,
  input: {
    role?: 'event_admin' | 'scorekeeper' | 'team_manager';
    teamId?: string | null;
    isActive?: boolean;
    reason?: string;
  },
  signal?: AbortSignal,
): Promise<AdminEventMembershipDto> {
  const base = resolveApiBase();
  return sendApiRequest(
    (init) =>
      fetch(
        `${base}/admin/events/${encodeURIComponent(eventId)}/memberships/${encodeURIComponent(membershipId)}`,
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
          ...(body.role !== undefined ? { role: body.role } : {}),
          ...(body.teamId !== undefined ? { teamId: body.teamId } : {}),
          ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
          ...(body.reason && body.reason.trim() ? { reason: body.reason.trim() } : {}),
        }),
      },
      decode: (payload) => eventMembershipItemSchema.parse(payload),
    },
  );
}

export async function adminGetPlatformReportApi(
  accessToken: string,
  query: { year?: number; status?: z.infer<typeof eventStatusSchema> } = {},
  signal?: AbortSignal,
): Promise<PlatformOverviewReportDto> {
  const base = resolveApiBase();
  const qs = buildQuery(query);
  return sendApiRequest((init) => fetch(`${base}/admin/reports/overview${qs}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => platformOverviewReportSchema.parse(payload),
  });
}

export async function adminExportPlatformReportApi(
  accessToken: string,
  input: { year?: number; status?: z.infer<typeof eventStatusSchema>; format: 'csv' | 'json' },
  signal?: AbortSignal,
): Promise<{ blob: Blob; filename: string }> {
  const base = resolveApiBase();
  const response = await fetch(`${base}/admin/reports/export`, {
    method: 'POST',
    credentials: 'omit',
    headers: {
      'Content-Type': 'application/json',
      ...bearerHeaders(accessToken),
    },
    body: JSON.stringify({
      ...(input.year !== undefined ? { year: input.year } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      format: input.format,
    }),
    signal,
    cache: 'no-store',
  });
  if (!response.ok) {
    let backend:
      | {
          code: string;
          message: string;
          details: Array<{ field: string; message: string }>;
          request_id: string;
          timestamp: string;
        }
      | undefined;
    try {
      const parsed = (await response.json()) as {
        error?: {
          code?: string;
          message?: string;
          details?: Array<{ field?: string; message?: string }>;
          request_id?: string;
          timestamp?: string;
        };
        code?: string;
        message?: string;
      };
      const errObj = parsed?.error ?? parsed;
      if (errObj && typeof errObj === 'object' && typeof errObj.message === 'string') {
        backend = {
          code: typeof errObj.code === 'string' ? errObj.code : 'HTTP_ERROR',
          message: errObj.message,
          details: Array.isArray(parsed?.error?.details)
            ? parsed.error.details.filter(
                (d): d is { field: string; message: string } =>
                  typeof d?.field === 'string' && typeof d?.message === 'string',
              )
            : [],
          request_id: typeof parsed?.error?.request_id === 'string' ? parsed.error.request_id : '',
          timestamp:
            typeof parsed?.error?.timestamp === 'string'
              ? parsed.error.timestamp
              : new Date().toISOString(),
        };
      }
    } catch {
      // Ignore non-JSON error payloads
    }
    throw new ApiError('http', backend?.message || `Export failed (HTTP ${response.status})`, {
      status: response.status,
      backend,
    });
  }
  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const match = disposition.match(/filename="?([^";\n]+)"?/i);
  const datePart = new Date().toISOString().slice(0, 10);
  return {
    blob,
    filename: match?.[1] || `versport-platform-report-${datePart}.${input.format}`,
  };
}

export async function adminListAuditLogsApi(
  accessToken: string,
  query: {
    scope?: 'all' | 'platform' | 'tenant';
    eventId?: string;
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
): Promise<PaginatedAuditLogsDto> {
  const base = resolveApiBase();
  const qs = buildQuery(query);
  return sendApiRequest((init) => fetch(`${base}/admin/audit-logs${qs}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => paginatedAuditLogsSchema.parse(payload),
  });
}
