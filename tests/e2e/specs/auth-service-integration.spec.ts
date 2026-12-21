import { mock } from 'node:test';
import { expect, test } from '@playwright/test';
import {
  AuthError,
  type AuthAdapter,
  type SessionGrant,
} from '../../../apps/web/src/features/versport/auth/contracts';
import { createRealAuth } from '../../../apps/web/src/features/versport/auth/real-adapter';
import { createSessionStore } from '../../../apps/web/src/features/versport/auth/session';
import {
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  authLoginApi,
  readCsrfCookie,
} from '../../../apps/web/src/lib/api-auth';

const timestamp = '2026-12-14T00:00:00.000Z';
const userId = '10000000-0000-4000-8000-000000000010';
const eventId = '10000000-0000-4000-8000-000000000020';
const membershipId = '10000000-0000-4000-8000-000000000030';
const membershipId2 = '10000000-0000-4000-8000-000000000031';
const teamId = '10000000-0000-4000-8000-000000000040';
const csrfTokenValue = 'csrf-token-value-1234567890';
const nextCsrfTokenValue = 'csrf-token-rotated-9876543210';

const baseUser = {
  id: userId,
  username: 'superadmin',
  email: 'admin@versport.local',
  fullName: 'Versport Super Administrator',
  isSuperAdmin: true,
  isActive: true,
  mfaEnabled: false,
  mustChangePassword: false,
  lastLoginAt: timestamp,
  passwordChangedAt: timestamp,
};

const baseSessionResponse = {
  mfaRequired: false as const,
  accessToken: 'jwt-access-token-initial',
  tokenType: 'Bearer' as const,
  expiresIn: 900,
  csrfToken: csrfTokenValue,
  user: baseUser,
};

const baseMemberships = {
  items: [
    {
      membershipId,
      eventId,
      eventSlug: 'versport-demo',
      eventName: 'กีฬาสาธิต Versport',
      institutionName: 'มหาวิทยาลัยตัวอย่าง',
      eventStatus: 'active' as const,
      role: 'event_admin' as const,
      isActive: true,
      team: null,
      assignedSports: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      membershipId: membershipId2,
      eventId,
      eventSlug: 'versport-demo',
      eventName: 'กีฬาสาธิต Versport',
      institutionName: 'มหาวิทยาลัยตัวอย่าง',
      eventStatus: 'active' as const,
      role: 'team_manager' as const,
      isActive: true,
      team: { id: teamId, name: 'ทีมสีแดง', shortName: 'RED' },
      assignedSports: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ],
};

function backendError(code: string, status: number, extraHeaders: Record<string, string> = {}) {
  return Response.json(
    {
      error: {
        code,
        message: `Error ${code}`,
        details: [],
        request_id: 'req-auth-test',
        timestamp,
      },
    },
    { status, headers: extraHeaders },
  );
}

test.describe('Auth service-to-client integration (controlled transport)', () => {
  let previousMode: string | undefined;
  let previousOrigin: string | undefined;

  test.beforeEach(() => {
    previousMode = process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    previousOrigin = process.env.VERSPORT_API_INTERNAL_ORIGIN;
    process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = 'real';
    process.env.VERSPORT_API_INTERNAL_ORIGIN = 'http://api:4000';
    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { cookie: '' },
      configurable: true,
    });
  });

  test.afterEach(() => {
    if (previousMode === undefined) delete process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    else process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = previousMode;
    if (previousOrigin === undefined) delete process.env.VERSPORT_API_INTERNAL_ORIGIN;
    else process.env.VERSPORT_API_INTERNAL_ORIGIN = previousOrigin;
    Reflect.deleteProperty(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'document');
    mock.restoreAll();
  });

  test('login establishes memory-only bearer token and resolves memberships into workspaces', async () => {
    const fetchMock = mock.method(globalThis, 'fetch', (async (
      url: string | URL,
      init?: RequestInit,
    ) => {
      if (url === '/api/v1/auth/login') {
        expect(init?.method).toBe('POST');
        expect(init?.credentials).toBe('same-origin');
        expect(JSON.parse(String(init?.body))).toEqual({
          identifier: 'superadmin',
          password: 'Admin@Versport2026!',
        });
        return Response.json(baseSessionResponse);
      }
      if (url === '/api/v1/users/me/memberships') {
        expect(init?.method).toBe('GET');
        expect(init?.credentials).toBe('omit');
        expect(new Headers(init?.headers).get('Authorization')).toBe(
          'Bearer jwt-access-token-initial',
        );
        return Response.json(baseMemberships);
      }
      throw new Error(`Unexpected URL: ${String(url)}`);
    }) as typeof globalThis.fetch);

    const auth = createRealAuth();
    const outcome = await auth.adapter.login(' superadmin ', 'Admin@Versport2026!');
    expect(outcome.kind).toBe('authenticated');
    if (outcome.kind !== 'authenticated') throw new Error('Expected authenticated outcome');

    expect(auth.getAccessToken()).toBe('jwt-access-token-initial');
    expect(outcome.grant.profile).toEqual({
      name: 'Versport Super Administrator',
      email: 'admin@versport.local',
      username: 'superadmin',
      isActive: true,
      mustChangePassword: false,
      mfaEnabled: false,
      isSuperAdmin: true,
      lastLoginAt: timestamp,
      passwordChangedAt: timestamp,
      workspaces: [
        { slug: '', audience: 'super-admin', label: 'จัดการแพลตฟอร์ม · Super Admin' },
        {
          slug: 'versport-demo',
          audience: 'manage',
          label: 'กีฬาสาธิต Versport · แอดมินงานกีฬา',
          eventName: 'กีฬาสาธิต Versport',
          institutionName: 'มหาวิทยาลัยตัวอย่าง',
          eventStatus: 'active',
          teamName: null,
          assignedSports: [],
        },
        {
          slug: 'versport-demo',
          audience: 'team-manager',
          label: 'กีฬาสาธิต Versport · ผู้จัดการทีม (ทีมสีแดง)',
          eventName: 'กีฬาสาธิต Versport',
          institutionName: 'มหาวิทยาลัยตัวอย่าง',
          eventStatus: 'active',
          teamName: 'ทีมสีแดง',
          assignedSports: [],
        },
      ],
    });
    expect(fetchMock.mock.callCount()).toBe(2);
  });

  test('handles MFA login challenge and TOTP verification', async () => {
    mock.method(globalThis, 'fetch', (async (url: string | URL, init?: RequestInit) => {
      if (url === '/api/v1/auth/login') {
        return Response.json({
          mfaRequired: true,
          mfaToken: 'mfa-challenge-token-123456',
          expiresIn: 300,
        });
      }
      if (url === '/api/v1/auth/mfa/verify') {
        expect(init?.credentials).toBe('same-origin');
        expect(JSON.parse(String(init?.body))).toEqual({
          mfaToken: 'mfa-challenge-token-123456',
          totpCode: '654321',
        });
        return Response.json({
          ...baseSessionResponse,
          user: { ...baseUser, mfaEnabled: true },
        });
      }
      if (url === '/api/v1/users/me/memberships') {
        return Response.json({ items: [] });
      }
      throw new Error(`Unexpected URL: ${String(url)}`);
    }) as typeof globalThis.fetch);

    const auth = createRealAuth();
    const challenge = await auth.adapter.login('superadmin', 'Admin@Versport2026!');
    expect(challenge).toEqual({ kind: 'mfa', mfaToken: 'mfa-challenge-token-123456' });
    expect(auth.getAccessToken()).toBeUndefined();

    const grant = await auth.adapter.verifyMfa('mfa-challenge-token-123456', '654321');
    expect(grant.profile.mfaEnabled).toBe(true);
    expect(auth.getAccessToken()).toBe('jwt-access-token-initial');
  });

  test('normalizes backend auth error codes including 423 lockout and 429 rate-limit Retry-After', async () => {
    const auth = createRealAuth();
    const cases: Array<
      [string, number, Record<string, string>, AuthError['code'], number | undefined]
    > = [
      ['INVALID_CREDENTIALS', 401, {}, 'INVALID_CREDENTIALS', undefined],
      ['ACCOUNT_LOCKED', 423, { 'Retry-After': '900' }, 'LOCKED', 900],
      ['RATE_LIMIT_EXCEEDED', 429, { 'Retry-After': '45' }, 'RATE_LIMITED', 45],
      ['ACCOUNT_SUSPENDED', 403, {}, 'SUSPENDED', undefined],
      ['INTERNAL_SERVER_ERROR', 500, {}, 'UNAVAILABLE', undefined],
    ];

    for (const [code, status, headers, expectedCode, expectedRetry] of cases) {
      mock.restoreAll();
      mock.method(globalThis, 'fetch', (async () =>
        backendError(code, status, headers)) as typeof globalThis.fetch);
      await expect(auth.adapter.login('superadmin', 'wrong-password')).rejects.toMatchObject({
        code: expectedCode,
        retryAfterSeconds: expectedRetry,
      });
    }

    mock.restoreAll();
    mock.method(globalThis, 'fetch', (async () =>
      backendError('TOKEN_EXPIRED', 410)) as typeof globalThis.fetch);
    await expect(
      auth.adapter.redeem('reset', 'expired-token-12345678', 'NewPassword@2026!'),
    ).rejects.toMatchObject({ code: 'LINK_INVALID' });

    // Forgot-password 422 maps to INVALID_EMAIL (not INVALID_CREDENTIALS)
    mock.restoreAll();
    mock.method(globalThis, 'fetch', (async () =>
      backendError('VALIDATION_FAILED', 422)) as typeof globalThis.fetch);
    await expect(auth.adapter.forgotPassword('not-an-email')).rejects.toMatchObject({
      code: 'INVALID_EMAIL',
    });

    // 423 ACCOUNT_LOCKED falls back to retryAfterSeconds in JSON body when Retry-After header is absent
    mock.restoreAll();
    mock.method(globalThis, 'fetch', (async () =>
      Response.json(
        {
          error: {
            code: 'ACCOUNT_LOCKED',
            message: 'Locked',
            details: [],
            request_id: 'req-lock-body',
            timestamp: '2026-12-14T10:00:00.000Z',
            retryAfterSeconds: 600,
          },
        },
        { status: 423 },
      )) as typeof globalThis.fetch);
    await expect(auth.adapter.login('superadmin', 'wrong-password')).rejects.toMatchObject({
      code: 'LOCKED',
      retryAfterSeconds: 600,
    });
  });

  test('refresh sends CSRF double-submit header and clears session on token reuse detection', async () => {
    (globalThis as unknown as { document: { cookie: string } }).document.cookie =
      `${CSRF_COOKIE_NAME}=${csrfTokenValue}`;
    expect(readCsrfCookie()).toBe(csrfTokenValue);

    let step = 0;
    mock.method(globalThis, 'fetch', (async (url: string | URL, init?: RequestInit) => {
      if (url === '/api/v1/auth/refresh') {
        expect(init?.credentials).toBe('same-origin');
        step += 1;
        if (step === 1) {
          expect(new Headers(init?.headers).get(CSRF_HEADER_NAME)).toBe(csrfTokenValue);
          (globalThis as unknown as { document: { cookie: string } }).document.cookie =
            `${CSRF_COOKIE_NAME}=${nextCsrfTokenValue}`;
          return Response.json({
            ...baseSessionResponse,
            accessToken: 'jwt-access-token-rotated',
            csrfToken: nextCsrfTokenValue,
          });
        }
        return backendError('TOKEN_REUSE_DETECTED', 401);
      }
      if (url === '/api/v1/users/me/memberships') {
        return Response.json({ items: [] });
      }
      throw new Error(`Unexpected URL: ${String(url)}`);
    }) as typeof globalThis.fetch);

    const auth = createRealAuth();
    expect(auth.adapter.canBootstrap?.()).toBe(true);
    const grant = await auth.adapter.refresh();
    expect(grant.profile.username).toBe('superadmin');
    expect(auth.getAccessToken()).toBe('jwt-access-token-rotated');

    await expect(auth.adapter.refresh()).rejects.toMatchObject({ code: 'SESSION_EXPIRED' });
    expect(auth.getAccessToken()).toBeUndefined();
  });

  test('protected self-account calls retry once after 401 TOKEN_EXPIRED and logout clears tokens immediately', async () => {
    let patchAttempts = 0;
    let logoutHeaderAuth: string | null = null;
    let logoutHeaderCsrf: string | null = null;

    mock.method(globalThis, 'fetch', (async (url: string | URL, init?: RequestInit) => {
      if (url === '/api/v1/auth/login') {
        return Response.json(baseSessionResponse);
      }
      if (url === '/api/v1/users/me/memberships') {
        return Response.json({ items: [] });
      }
      if (url === '/api/v1/users/me' && init?.method === 'PATCH') {
        patchAttempts += 1;
        if (patchAttempts === 1) {
          return backendError('TOKEN_EXPIRED', 401);
        }
        expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt-refreshed-2');
        return Response.json({
          ...baseUser,
          fullName: 'Updated Admin Name',
          isLocked: false,
          lockedUntil: null,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
      }
      if (url === '/api/v1/auth/refresh') {
        return Response.json({
          ...baseSessionResponse,
          accessToken: 'jwt-refreshed-2',
          csrfToken: nextCsrfTokenValue,
        });
      }
      if (url === '/api/v1/auth/logout') {
        logoutHeaderAuth = new Headers(init?.headers).get('Authorization');
        logoutHeaderCsrf = new Headers(init?.headers).get(CSRF_HEADER_NAME);
        return Response.json({ success: true });
      }
      throw new Error(`Unexpected URL: ${String(url)}`);
    }) as typeof globalThis.fetch);

    const auth = createRealAuth();
    await auth.adapter.login('superadmin', 'Admin@Versport2026!');

    const updated = await auth.adapter.updateProfile!('Updated Admin Name');
    expect(updated).toEqual({ name: 'Updated Admin Name' });
    expect(patchAttempts).toBe(2);

    await auth.adapter.revoke(false);
    expect(auth.getAccessToken()).toBeUndefined();
    expect(logoutHeaderAuth).toBe('Bearer jwt-refreshed-2');
    expect(logoutHeaderCsrf).toBe(nextCsrfTokenValue);
  });

  test('fails closed when real transport mode is disabled', async () => {
    process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = 'mock';
    const fetchMock = mock.method(globalThis, 'fetch', (async () => {
      throw new Error('fetch should not be called');
    }) as typeof globalThis.fetch);

    await expect(
      authLoginApi({ identifier: 'superadmin', password: 'Admin@Versport2026!' }),
    ).rejects.toMatchObject({ kind: 'configuration' });
    expect(fetchMock.mock.callCount()).toBe(0);
  });

  test('session store bootstrap shares single-flight refresh and ignores stale result after invalidation', async () => {
    const grant: SessionGrant = {
      profile: { name: 'Real User', email: 'real@versport.local', workspaces: [] },
      expiresAt: Date.now() + 60_000,
    };
    let resolveRefresh!: (value: SessionGrant) => void;
    let calls = 0;

    const adapter: AuthAdapter = {
      async login() {
        return { kind: 'authenticated', grant };
      },
      async verifyMfa() {
        return grant;
      },
      cancelMfa() {},
      canBootstrap() {
        return true;
      },
      refresh() {
        calls += 1;
        return new Promise<SessionGrant>((resolve) => {
          resolveRefresh = resolve;
        });
      },
      async revoke() {},
      discard() {},
      async forgotPassword() {},
      async redeem() {},
      async changePassword() {},
    };

    const store = createSessionStore(adapter);
    const first = store.bootstrap();
    const second = store.bootstrap();
    expect(second).toBe(first);
    expect(store.getSnapshot().status).toBe('recovering');
    await Promise.resolve();
    expect(calls).toBe(1);

    store.invalidate();
    resolveRefresh(grant);
    await expect(first).resolves.toBe(false);
    expect(store.current()).toBeNull();
    expect(store.getSnapshot().status).toBe('anonymous');
  });

  test('refreshWorkspaces reloads live profile metadata and event memberships via /users/me and /users/me/memberships', async () => {
    mock.method(globalThis, 'fetch', (async (url: string | URL) => {
      if (url === '/api/v1/auth/login') return Response.json(baseSessionResponse);
      if (url === '/api/v1/users/me') {
        return Response.json({
          ...baseSessionResponse.user,
          fullName: 'Updated Admin Name',
          mfaEnabled: true,
          isLocked: false,
          lockedUntil: null,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
      }
      if (url === '/api/v1/users/me/memberships') {
        return Response.json(baseMemberships);
      }
      throw new Error(`Unexpected URL: ${String(url)}`);
    }) as typeof globalThis.fetch);

    const auth = createRealAuth();
    await auth.adapter.login('superadmin', 'Admin@Versport2026!');
    const updated = await auth.adapter.refreshWorkspaces?.();
    expect(updated?.name).toBe('Updated Admin Name');
    expect(updated?.isActive).toBe(true);
    expect(updated?.mfaEnabled).toBe(true);
    expect(updated?.workspaces).toHaveLength(3);
    expect(updated?.workspaces[1]?.eventName).toBe('กีฬาสาธิต Versport');
    expect(updated?.workspaces[2]?.teamName).toBe('ทีมสีแดง');
  });
});
