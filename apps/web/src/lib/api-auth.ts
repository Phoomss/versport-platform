import { slugSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiTransportMode, internalApiOrigin } from '../../transport-config.mjs';
import { ApiError, sendApiRequest } from './api-http';

export const CSRF_COOKIE_NAME = 'versport_csrf_token';
export const CSRF_HEADER_NAME = 'X-CSRF-Token';

const authUserProfileSchema = z.object({
  id: uuidSchema,
  username: z.string().min(1),
  email: z.string().min(1),
  fullName: z.string(),
  isSuperAdmin: z.boolean(),
  isActive: z.boolean(),
  mfaEnabled: z.boolean(),
  mustChangePassword: z.boolean(),
  lastLoginAt: z.string().datetime().nullable(),
  passwordChangedAt: z.string().datetime().nullable(),
});

const authSessionResponseSchema = z.object({
  mfaRequired: z.literal(false).optional(),
  accessToken: z.string().min(1),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number().int().positive(),
  csrfToken: z.string().min(16),
  user: authUserProfileSchema,
});

const mfaChallengeResponseSchema = z.object({
  mfaRequired: z.literal(true),
  mfaToken: z.string().min(16),
  expiresIn: z.number().int().positive(),
});

const loginResponseSchema = z.union([mfaChallengeResponseSchema, authSessionResponseSchema]);

const successResponseSchema = z.object({
  success: z.literal(true),
});

const logoutAllResponseSchema = z.object({
  success: z.literal(true),
  revokedSessions: z.number().int().nonnegative(),
});

const forgotPasswordResponseSchema = z.object({
  message: z.string(),
});

const mfaSetupResponseSchema = z.object({
  secret: z.string().min(1),
  otpauthUrl: z.string().min(1),
  issuer: z.string().min(1),
  expiresIn: z.number().int().positive(),
});

const mfaEnabledResponseSchema = z.object({
  mfaEnabled: z.literal(true),
});

const mfaDisabledResponseSchema = z.object({
  mfaEnabled: z.literal(false),
});

const safeUserSummarySchema = authUserProfileSchema.extend({
  isLocked: z.boolean(),
  lockedUntil: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const assignedSportSummarySchema = z.object({
  assignmentId: uuidSchema,
  sportId: uuidSchema,
  sportName: z.string(),
  sportSlug: z.string(),
  assignedAt: z.string().datetime(),
});

const teamSummarySchema = z.object({
  id: uuidSchema,
  name: z.string(),
  shortName: z.string().nullable(),
});

const userEventMembershipSummarySchema = z.object({
  membershipId: uuidSchema,
  eventId: uuidSchema,
  eventSlug: slugSchema,
  eventName: z.string(),
  institutionName: z.string(),
  eventStatus: z.enum(['draft', 'pending', 'active', 'suspended', 'archived']),
  role: z.enum(['event_admin', 'scorekeeper', 'team_manager']),
  isActive: z.boolean(),
  team: teamSummarySchema.nullable(),
  assignedSports: z.array(assignedSportSummarySchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const myMembershipsResponseSchema = z.object({
  items: z.array(userEventMembershipSummarySchema),
});

export type AuthUserProfileDto = z.infer<typeof authUserProfileSchema>;
export type AuthSessionDto = z.infer<typeof authSessionResponseSchema>;
export type MfaChallengeDto = z.infer<typeof mfaChallengeResponseSchema>;
export type LoginResponseDto = z.infer<typeof loginResponseSchema>;
export type MfaSetupDto = z.infer<typeof mfaSetupResponseSchema>;
export type SafeUserSummaryDto = z.infer<typeof safeUserSummarySchema>;
export type UserEventMembershipDto = z.infer<typeof userEventMembershipSummarySchema>;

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

export function readCsrfCookie(): string | undefined {
  if (typeof document === 'undefined' || typeof document.cookie !== 'string') {
    return undefined;
  }
  for (const part of document.cookie.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    if (key !== CSRF_COOKIE_NAME) continue;
    const rawValue = part.slice(separator + 1).trim();
    if (!rawValue) return undefined;
    try {
      const decoded = decodeURIComponent(rawValue);
      return decoded.length >= 16 ? decoded : undefined;
    } catch {
      return rawValue.length >= 16 ? rawValue : undefined;
    }
  }
  return undefined;
}

function bearerHeaders(accessToken: string): HeadersInit {
  const token = accessToken.trim();
  if (!token) {
    throw new ApiError('invalid-request', 'Access token is required');
  }
  return { Authorization: `Bearer ${token}` };
}

export async function authLoginApi(
  input: { identifier: string; password: string; totpCode?: string },
  signal?: AbortSignal,
): Promise<LoginResponseDto> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/login`, init), {
    method: 'POST',
    credentials: 'same-origin',
    signal,
    json: {
      value: input,
      encode: (body) => ({
        identifier: body.identifier.trim(),
        password: body.password,
        ...(body.totpCode !== undefined ? { totpCode: body.totpCode.trim() } : {}),
      }),
    },
    decode: (payload) => loginResponseSchema.parse(payload),
  });
}

export async function authVerifyMfaApi(
  input: { mfaToken: string; totpCode: string },
  signal?: AbortSignal,
): Promise<AuthSessionDto> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/mfa/verify`, init), {
    method: 'POST',
    credentials: 'same-origin',
    signal,
    json: {
      value: input,
      encode: (body) => ({
        mfaToken: body.mfaToken.trim(),
        totpCode: body.totpCode.trim(),
      }),
    },
    decode: (payload) => authSessionResponseSchema.parse(payload),
  });
}

export async function authRefreshApi(
  csrfToken: string,
  signal?: AbortSignal,
): Promise<AuthSessionDto> {
  const base = resolveApiBase();
  const token = csrfToken.trim();
  if (token.length < 16) {
    throw new ApiError('invalid-request', 'CSRF token is required for session refresh');
  }
  return sendApiRequest((init) => fetch(`${base}/auth/refresh`, init), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { [CSRF_HEADER_NAME]: token },
    signal,
    decode: (payload) => authSessionResponseSchema.parse(payload),
  });
}

export async function authLogoutApi(
  options: { csrfToken?: string; accessToken?: string; signal?: AbortSignal } = {},
): Promise<{ success: true }> {
  const base = resolveApiBase();
  const headers: Record<string, string> = {};
  if (options.csrfToken && options.csrfToken.trim().length >= 16) {
    headers[CSRF_HEADER_NAME] = options.csrfToken.trim();
  }
  if (options.accessToken && options.accessToken.trim().length > 0) {
    headers.Authorization = `Bearer ${options.accessToken.trim()}`;
  }
  return sendApiRequest((init) => fetch(`${base}/auth/logout`, init), {
    method: 'POST',
    credentials: 'same-origin',
    headers,
    signal: options.signal,
    decode: (payload) => successResponseSchema.parse(payload),
  });
}

export async function authLogoutAllApi(
  accessToken: string,
  signal?: AbortSignal,
): Promise<{ success: true; revokedSessions: number }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/logout-all`, init), {
    method: 'POST',
    credentials: 'same-origin',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => logoutAllResponseSchema.parse(payload),
  });
}

export async function authMeApi(
  accessToken: string,
  signal?: AbortSignal,
): Promise<AuthUserProfileDto> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/me`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => authUserProfileSchema.parse(payload),
  });
}

export async function authChangePasswordApi(
  accessToken: string,
  input: { currentPassword: string; newPassword: string },
  signal?: AbortSignal,
): Promise<{ success: true }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/change-password`, init), {
    method: 'POST',
    credentials: 'same-origin',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        currentPassword: body.currentPassword,
        newPassword: body.newPassword,
      }),
    },
    decode: (payload) => successResponseSchema.parse(payload),
  });
}

export async function authForgotPasswordApi(
  input: { email: string },
  signal?: AbortSignal,
): Promise<{ message: string }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/forgot-password`, init), {
    method: 'POST',
    credentials: 'omit',
    signal,
    json: {
      value: input,
      encode: (body) => ({ email: body.email.trim() }),
    },
    decode: (payload) => forgotPasswordResponseSchema.parse(payload),
  });
}

export async function authResetPasswordApi(
  input: { token: string; newPassword: string },
  signal?: AbortSignal,
): Promise<{ success: true }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/reset-password`, init), {
    method: 'POST',
    credentials: 'same-origin',
    signal,
    json: {
      value: input,
      encode: (body) => ({
        token: body.token.trim(),
        newPassword: body.newPassword,
      }),
    },
    decode: (payload) => successResponseSchema.parse(payload),
  });
}

export async function authActivateAccountApi(
  input: { token: string; password: string },
  signal?: AbortSignal,
): Promise<{ success: true }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/activate`, init), {
    method: 'POST',
    credentials: 'omit',
    signal,
    json: {
      value: input,
      encode: (body) => ({
        token: body.token.trim(),
        password: body.password,
      }),
    },
    decode: (payload) => successResponseSchema.parse(payload),
  });
}

export async function authSetupMfaApi(
  accessToken: string,
  signal?: AbortSignal,
): Promise<MfaSetupDto> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/mfa/setup`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => mfaSetupResponseSchema.parse(payload),
  });
}

export async function authEnableMfaApi(
  accessToken: string,
  input: { totpCode: string },
  signal?: AbortSignal,
): Promise<{ mfaEnabled: true }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/mfa/enable`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({ totpCode: body.totpCode.trim() }),
    },
    decode: (payload) => mfaEnabledResponseSchema.parse(payload),
  });
}

export async function authDisableMfaApi(
  accessToken: string,
  input: { currentPassword: string; totpCode: string },
  signal?: AbortSignal,
): Promise<{ mfaEnabled: false }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/auth/mfa/disable`, init), {
    method: 'POST',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({
        currentPassword: body.currentPassword,
        totpCode: body.totpCode.trim(),
      }),
    },
    decode: (payload) => mfaDisabledResponseSchema.parse(payload),
  });
}

export async function usersMeApi(
  accessToken: string,
  signal?: AbortSignal,
): Promise<SafeUserSummaryDto> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/users/me`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => safeUserSummarySchema.parse(payload),
  });
}

export async function usersUpdateMeApi(
  accessToken: string,
  input: { fullName: string },
  signal?: AbortSignal,
): Promise<SafeUserSummaryDto> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/users/me`, init), {
    method: 'PATCH',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    json: {
      value: input,
      encode: (body) => ({ fullName: body.fullName.trim() }),
    },
    decode: (payload) => safeUserSummarySchema.parse(payload),
  });
}

export async function usersMyMembershipsApi(
  accessToken: string,
  signal?: AbortSignal,
): Promise<{ items: UserEventMembershipDto[] }> {
  const base = resolveApiBase();
  return sendApiRequest((init) => fetch(`${base}/users/me/memberships`, init), {
    method: 'GET',
    credentials: 'omit',
    headers: bearerHeaders(accessToken),
    signal,
    decode: (payload) => myMembershipsResponseSchema.parse(payload),
  });
}
