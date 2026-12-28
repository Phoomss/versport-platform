import {
  authActivateAccountApi,
  authChangePasswordApi,
  authDisableMfaApi,
  authEnableMfaApi,
  authForgotPasswordApi,
  authLoginApi,
  authLogoutAllApi,
  authLogoutApi,
  authRefreshApi,
  authResetPasswordApi,
  authSetupMfaApi,
  authVerifyMfaApi,
  readCsrfCookie,
  usersMeApi,
  usersMyMembershipsApi,
  usersUpdateMeApi,
  type AuthSessionDto,
  type UserEventMembershipDto,
} from '../../../lib/api-auth';
import { ApiError } from '../../../lib/api-http';
import type { Session, Workspace } from '../contracts';
import {
  AuthError,
  validPassword,
  validTotp,
  type AuthAdapter,
  type LoginOutcome,
  type SessionGrant,
} from './contracts';
import { createSessionStore } from './session';

type ErrorContext =
  | 'login'
  | 'forgot-password'
  | 'mfa'
  | 'refresh'
  | 'redeem'
  | 'change-password'
  | 'profile'
  | 'mfa-manage';

const roleLabels: Record<UserEventMembershipDto['role'], string> = {
  event_admin: 'แอดมินงานกีฬา',
  scorekeeper: 'ผู้บันทึกคะแนน',
  team_manager: 'ผู้จัดการทีม',
};

const roleAudience: Record<
  UserEventMembershipDto['role'],
  Exclude<Workspace['audience'], 'super-admin'>
> = {
  event_admin: 'manage',
  scorekeeper: 'scorekeeper',
  team_manager: 'team-manager',
};

function toWorkspaces(
  isSuperAdmin: boolean,
  memberships: readonly UserEventMembershipDto[],
): Workspace[] {
  const workspaces: Workspace[] = [];
  const seen = new Set<string>();

  if (isSuperAdmin) {
    seen.add(':super-admin');
    workspaces.push({
      slug: '',
      audience: 'super-admin',
      label: 'จัดการแพลตฟอร์ม · Super Admin',
    });
  }

  for (const membership of memberships) {
    if (!membership.isActive) continue;
    const audience = roleAudience[membership.role];
    const key = `${membership.eventSlug}:${audience}`;
    if (seen.has(key)) {
      const name = membership.role === 'team_manager' ? membership.team?.name : undefined;
      const workspace = workspaces.find(
        (item) => item.slug === membership.eventSlug && item.audience === audience,
      );
      if (name && workspace) {
        if (!workspace.teamName) workspace.teamName = name;
        else if (name !== workspace.teamName) {
          workspace.teamNames = [
            ...new Set([...(workspace.teamNames ?? [workspace.teamName]), name]),
          ];
        }
      }
      continue;
    }
    seen.add(key);

    const teamSuffix =
      membership.role === 'team_manager' && membership.team ? ` (${membership.team.name})` : '';
    workspaces.push({
      slug: membership.eventSlug,
      audience,
      label: `${membership.eventName} · ${roleLabels[membership.role]}${teamSuffix}`,
      eventName: membership.eventName,
      institutionName: membership.institutionName,
      eventStatus: membership.eventStatus,
      teamName: membership.team?.name ?? null,
      assignedSports: membership.assignedSports.map((sport) => sport.sportName),
    });
  }

  return workspaces;
}

function retryAfterSeconds(error: ApiError): number | undefined {
  const ms = error.failure.retryAfterMs;
  if (typeof ms !== 'number' || ms <= 0) return undefined;
  return Math.ceil(ms / 1000);
}

function mapApiError(error: unknown, context: ErrorContext): AuthError {
  if (error instanceof AuthError) return error;
  if (!(error instanceof ApiError)) return new AuthError('UNAVAILABLE');
  if (error.kind !== 'http') return new AuthError('UNAVAILABLE');

  const code = error.failure.backend?.code;
  const status = error.status;
  const retry = retryAfterSeconds(error);

  if (code === 'RATE_LIMIT_EXCEEDED' || code === 'TOO_MANY_REQUESTS' || status === 429) {
    return new AuthError('RATE_LIMITED', retry);
  }
  if (code === 'ACCOUNT_LOCKED' || status === 423) {
    return new AuthError('LOCKED', retry);
  }
  if (code === 'ACCOUNT_SUSPENDED') {
    return new AuthError('SUSPENDED');
  }
  if (code === 'INVALID_MFA_CODE') {
    return new AuthError('INVALID_TOTP');
  }
  if (code === 'MFA_ALREADY_ENABLED') {
    return new AuthError('MFA_ALREADY_ENABLED');
  }
  if (code === 'MFA_NOT_ENABLED') {
    return new AuthError('MFA_NOT_ENABLED');
  }
  if (code === 'MFA_SETUP_NOT_FOUND') {
    return new AuthError('MFA_SETUP_NOT_FOUND');
  }
  if (code === 'INVALID_CREDENTIALS') {
    return new AuthError('INVALID_CREDENTIALS');
  }
  if (context === 'redeem' && (status === 410 || code === 'TOKEN_EXPIRED')) {
    return new AuthError('LINK_INVALID');
  }
  if (
    code === 'TOKEN_EXPIRED' ||
    code === 'TOKEN_REVOKED' ||
    code === 'TOKEN_REUSE_DETECTED' ||
    code === 'CSRF_INVALID' ||
    code === 'UNAUTHORIZED' ||
    status === 401
  ) {
    return new AuthError('SESSION_EXPIRED');
  }
  if (code === 'PASSWORD_REUSE_NOT_ALLOWED') {
    return new AuthError('PASSWORD_POLICY');
  }
  if (status === 422 || code === 'VALIDATION_FAILED') {
    if (context === 'redeem' || context === 'change-password') {
      return new AuthError('PASSWORD_POLICY');
    }
    if (context === 'forgot-password') {
      return new AuthError('INVALID_EMAIL');
    }
    if (context === 'profile') {
      return new AuthError('INVALID_PROFILE');
    }
    if (context === 'mfa' || context === 'mfa-manage') {
      return new AuthError('INVALID_TOTP');
    }
    return new AuthError('INVALID_CREDENTIALS');
  }
  if (status === 403 || code === 'FORBIDDEN' || code === 'PASSWORD_CHANGE_REQUIRED') {
    return new AuthError('FORBIDDEN');
  }
  return new AuthError('UNAVAILABLE');
}

async function runWithRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  if (locks && typeof locks.request === 'function') {
    return await locks.request('versport-auth-refresh', task);
  }
  return task();
}

export function createRealAuth() {
  // Keep access & CSRF tokens in memory only; never persist to Web Storage or IndexedDB.
  let accessToken: string | undefined;
  let csrfToken: string | undefined;
  let generation = 0;

  function discard() {
    generation += 1;
    accessToken = undefined;
    csrfToken = undefined;
  }

  function resolveCsrfToken(): string | undefined {
    return readCsrfCookie() ?? csrfToken;
  }

  async function establishGrant(
    sessionDto: AuthSessionDto,
    expectedGeneration: number,
  ): Promise<SessionGrant> {
    if (generation !== expectedGeneration) {
      throw new AuthError('SESSION_EXPIRED');
    }
    accessToken = sessionDto.accessToken;
    csrfToken = sessionDto.csrfToken;

    let memberships: UserEventMembershipDto[];
    try {
      const result = await usersMyMembershipsApi(sessionDto.accessToken);
      memberships = result.items;
    } catch (error) {
      if (generation === expectedGeneration) discard();
      throw mapApiError(error, 'refresh');
    }

    if (generation !== expectedGeneration) {
      throw new AuthError('SESSION_EXPIRED');
    }

    const profile: Session = {
      name: sessionDto.user.fullName,
      email: sessionDto.user.email,
      username: sessionDto.user.username,
      isActive: sessionDto.user.isActive,
      mustChangePassword: sessionDto.user.mustChangePassword,
      mfaEnabled: sessionDto.user.mfaEnabled,
      isSuperAdmin: sessionDto.user.isSuperAdmin,
      lastLoginAt: sessionDto.user.lastLoginAt,
      passwordChangedAt: sessionDto.user.passwordChangedAt,
      workspaces: toWorkspaces(sessionDto.user.isSuperAdmin, memberships),
    };

    const ttlSeconds = sessionDto.expiresIn > 60 ? sessionDto.expiresIn - 30 : sessionDto.expiresIn;
    return {
      profile,
      expiresAt: Date.now() + ttlSeconds * 1000,
    };
  }

  async function refreshTokensOnly(): Promise<string> {
    const expectedGeneration = generation;
    return runWithRefreshLock(async () => {
      if (generation !== expectedGeneration) {
        throw new AuthError('SESSION_EXPIRED');
      }
      const token = resolveCsrfToken();
      if (!token) {
        discard();
        throw new AuthError('SESSION_EXPIRED');
      }
      try {
        const refreshed = await authRefreshApi(token);
        if (generation !== expectedGeneration) {
          throw new AuthError('SESSION_EXPIRED');
        }
        accessToken = refreshed.accessToken;
        csrfToken = refreshed.csrfToken;
        return refreshed.accessToken;
      } catch (error) {
        if (generation === expectedGeneration) discard();
        throw mapApiError(error, 'refresh');
      }
    });
  }

  async function withBearer<T>(
    context: ErrorContext,
    operation: (token: string) => Promise<T>,
  ): Promise<T> {
    const current = accessToken;
    if (!current) throw new AuthError('SESSION_EXPIRED');
    try {
      return await operation(current);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.kind === 'http' &&
        error.status === 401 &&
        error.failure.backend?.code === 'TOKEN_EXPIRED'
      ) {
        const nextToken = await refreshTokensOnly();
        try {
          return await operation(nextToken);
        } catch (retryError) {
          throw mapApiError(retryError, context);
        }
      }
      if (
        error instanceof ApiError &&
        error.kind === 'http' &&
        (error.failure.backend?.code === 'TOKEN_REVOKED' ||
          error.failure.backend?.code === 'ACCOUNT_SUSPENDED')
      ) {
        discard();
      }
      throw mapApiError(error, context);
    }
  }

  const adapter: AuthAdapter = {
    async login(identifier, password): Promise<LoginOutcome> {
      const trimmed = identifier.trim();
      if (!trimmed || !password) throw new AuthError('INVALID_CREDENTIALS');
      const expectedGeneration = generation;
      try {
        const response = await authLoginApi({ identifier: trimmed, password });
        if (response.mfaRequired === true) {
          return { kind: 'mfa', mfaToken: response.mfaToken };
        }
        return {
          kind: 'authenticated',
          grant: await establishGrant(response, expectedGeneration),
        };
      } catch (error) {
        throw mapApiError(error, 'login');
      }
    },

    async verifyMfa(mfaToken, code): Promise<SessionGrant> {
      if (!validTotp(code)) throw new AuthError('INVALID_TOTP');
      const expectedGeneration = generation;
      try {
        const response = await authVerifyMfaApi({ mfaToken, totpCode: code });
        return await establishGrant(response, expectedGeneration);
      } catch (error) {
        throw mapApiError(error, 'mfa');
      }
    },

    cancelMfa() {
      // MFA challenge tokens are short-lived and single-use on the backend; nothing persisted locally.
    },

    async refresh(): Promise<SessionGrant> {
      const expectedGeneration = generation;
      return runWithRefreshLock(async () => {
        if (generation !== expectedGeneration) {
          throw new AuthError('SESSION_EXPIRED');
        }
        const token = resolveCsrfToken();
        if (!token) {
          discard();
          throw new AuthError('SESSION_EXPIRED');
        }
        try {
          const response = await authRefreshApi(token);
          return await establishGrant(response, expectedGeneration);
        } catch (error) {
          if (generation === expectedGeneration) discard();
          throw mapApiError(error, 'refresh');
        }
      });
    },

    async revoke(all: boolean): Promise<void> {
      if (all && accessToken) {
        try {
          await withBearer('refresh', (validToken) => authLogoutAllApi(validToken));
        } catch (error) {
          throw mapApiError(error, 'refresh');
        } finally {
          discard();
        }
        return;
      }
      const token = accessToken;
      const csrf = resolveCsrfToken();
      discard();
      try {
        await authLogoutApi({ csrfToken: csrf, accessToken: token });
      } catch (error) {
        throw mapApiError(error, 'refresh');
      }
    },

    discard,

    canBootstrap() {
      return Boolean(readCsrfCookie());
    },

    async forgotPassword(email: string): Promise<void> {
      try {
        await authForgotPasswordApi({ email });
      } catch (error) {
        throw mapApiError(error, 'forgot-password');
      }
    },

    async redeem(action, token, newPassword): Promise<void> {
      const trimmedToken = token.trim();
      if (trimmedToken.length < 16) throw new AuthError('LINK_INVALID');
      if (!validPassword(newPassword)) throw new AuthError('PASSWORD_POLICY');
      try {
        if (action === 'activate') {
          await authActivateAccountApi({ token: trimmedToken, password: newPassword });
        } else {
          await authResetPasswordApi({ token: trimmedToken, newPassword });
        }
        discard();
      } catch (error) {
        throw mapApiError(error, 'redeem');
      }
    },

    async changePassword(currentPassword, newPassword): Promise<void> {
      if (!validPassword(newPassword) || newPassword === currentPassword) {
        throw new AuthError('PASSWORD_POLICY');
      }
      await withBearer('change-password', (token) =>
        authChangePasswordApi(token, { currentPassword, newPassword }),
      );
      discard();
    },

    async updateProfile(fullName: string): Promise<Pick<Session, 'name'>> {
      const trimmed = fullName.trim();
      if (trimmed.length < 1 || trimmed.length > 255) {
        throw new AuthError('INVALID_PROFILE');
      }
      const updated = await withBearer('profile', (token) =>
        usersUpdateMeApi(token, { fullName: trimmed }),
      );
      return { name: updated.fullName };
    },

    async refreshWorkspaces() {
      const [me, memberships] = await withBearer('refresh', (token) =>
        Promise.all([usersMeApi(token), usersMyMembershipsApi(token)]),
      );
      return {
        name: me.fullName,
        isActive: me.isActive,
        isSuperAdmin: me.isSuperAdmin,
        mfaEnabled: me.mfaEnabled,
        lastLoginAt: me.lastLoginAt,
        passwordChangedAt: me.passwordChangedAt,
        workspaces: toWorkspaces(me.isSuperAdmin, memberships.items),
      };
    },

    async setupMfa() {
      return withBearer('mfa-manage', (token) => authSetupMfaApi(token));
    },

    async enableMfa(code: string) {
      if (!validTotp(code)) throw new AuthError('INVALID_TOTP');
      await withBearer('mfa-manage', (token) => authEnableMfaApi(token, { totpCode: code }));
    },

    async disableMfa(currentPassword: string, code: string) {
      if (!currentPassword) throw new AuthError('INVALID_CREDENTIALS');
      if (!validTotp(code)) throw new AuthError('INVALID_TOTP');
      await withBearer('mfa-manage', (token) =>
        authDisableMfaApi(token, { currentPassword, totpCode: code }),
      );
    },
  };

  const session = createSessionStore(adapter);

  async function authorizedRequest<T>(operation: (token: string) => Promise<T>): Promise<T> {
    const current = accessToken;
    if (!current) {
      session.invalidate();
      throw new AuthError('SESSION_EXPIRED');
    }
    try {
      return await operation(current);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.kind === 'http' &&
        error.status === 401 &&
        error.failure.backend?.code === 'TOKEN_EXPIRED'
      ) {
        let nextToken: string;
        try {
          nextToken = await refreshTokensOnly();
        } catch (refreshError) {
          session.invalidate();
          throw refreshError;
        }
        try {
          return await operation(nextToken);
        } catch (retryError) {
          if (
            retryError instanceof ApiError &&
            retryError.kind === 'http' &&
            (retryError.status === 401 || retryError.failure.backend?.code === 'ACCOUNT_SUSPENDED')
          ) {
            session.invalidate();
          }
          throw retryError;
        }
      }
      if (
        error instanceof ApiError &&
        error.kind === 'http' &&
        (error.failure.backend?.code === 'TOKEN_REVOKED' ||
          error.failure.backend?.code === 'TOKEN_REUSE_DETECTED' ||
          error.failure.backend?.code === 'ACCOUNT_SUSPENDED' ||
          (error.status === 401 && error.failure.backend?.code === 'UNAUTHORIZED'))
      ) {
        discard();
        session.invalidate();
      }
      throw error;
    }
  }

  return {
    adapter,
    session,
    getAccessToken: () => accessToken,
    request: authorizedRequest,
  };
}

export type RealAuthRuntime = ReturnType<typeof createRealAuth>;
export type AuthorizedRequestFn = RealAuthRuntime['request'];

let browserAuthSingleton: ReturnType<typeof createRealAuth> | undefined;

/**
 * Returns a client-only singleton Real Auth instance so Next.js App Router
 * navigations across `/login`, `/me/workspaces`, and `/me/account` retain the in-memory
 * access token and SessionStore. On SSR, always returns a fresh anonymous instance.
 */
export function getRealAuth() {
  if (typeof window === 'undefined') {
    return createRealAuth();
  }
  if (!browserAuthSingleton) {
    browserAuthSingleton = createRealAuth();
  }
  return browserAuthSingleton;
}
