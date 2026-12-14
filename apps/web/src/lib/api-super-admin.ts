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

export type AdminEventSummaryDto = z.infer<typeof eventSummarySchema>;
export type AdminEventDetailDto = z.infer<typeof platformEventDetailSchema>;
export type AdminCloneEventResultDto = z.infer<typeof cloneEventResultSchema>;
export type AdminUserSummaryDto = z.infer<typeof safeUserSummarySchema>;
export type AdminEventMembershipDto = z.infer<typeof eventMembershipItemSchema>;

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
  return sendApiRequest((init) => fetch(`${base}/admin/events/${encodeURIComponent(eventId)}`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => platformEventDetailSchema.parse(payload),
  });
}

export async function adminCreateEventApi(
  accessToken: string,
  input: {
    slug: string;
    institutionName: string;
    name: string;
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

export async function adminCreateUserApi(
  accessToken: string,
  input: {
    username: string;
    email: string;
    fullName: string;
    isSuperAdmin?: boolean;
    password?: string;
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
