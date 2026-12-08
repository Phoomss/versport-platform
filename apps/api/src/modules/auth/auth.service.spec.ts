import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { generateUuidV7, type RefreshToken, type User } from '@versport/database';
import { authenticator } from 'otplib';
import type { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import type { RedisService } from '../../infrastructure/redis/redis.service';
import { AUTH_AUDIT_ACTIONS, AUTH_ERROR_CODES } from './constants/auth.constants';
import { AuthAuditService } from './services/auth-audit.service';
import { AuthRateLimitService } from './services/auth-rate-limit.service';
import { AuthSessionService } from './services/auth-session.service';
import { AuthService } from './services/auth.service';
import { MfaService } from './services/mfa.service';
import { OneTimeTokenService } from './services/one-time-token.service';
import { PasswordService } from './services/password.service';

interface InMemoryAuthDb {
  users: Map<string, User>;
  refreshTokens: Map<string, RefreshToken>;
  auditLogs: Array<Record<string, unknown>>;
}

function createInMemoryRedis(): RedisService {
  const store = new Map<string, { value: string; expiresAt: number | null }>();

  const getValid = (key: string): string | null => {
    const entry = store.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
      store.delete(key);
      return null;
    }
    return entry.value;
  };

  return {
    get: jest.fn(async (key: string) => getValid(key)),
    set: jest.fn(async (key: string, value: string, ttlSeconds?: number) => {
      store.set(key, {
        value,
        expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
      });
      return 'OK' as const;
    }),
    setNx: jest.fn(async (key: string, value: string, ttlSeconds: number) => {
      if (getValid(key) !== null) return false;
      store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
      return true;
    }),
    getdel: jest.fn(async (key: string) => {
      const val = getValid(key);
      store.delete(key);
      return val;
    }),
    del: jest.fn(async (...keys: string[]) => {
      let deleted = 0;
      for (const k of keys) {
        if (store.delete(k)) deleted += 1;
      }
      return deleted;
    }),
    incrementWithWindow: jest.fn(async (key: string, windowSeconds: number) => {
      const current = getValid(key);
      const next = (current ? Number(current) : 0) + 1;
      const existing = store.get(key);
      const expiresAt =
        existing && existing.expiresAt && existing.expiresAt > Date.now()
          ? existing.expiresAt
          : Date.now() + windowSeconds * 1000;
      store.set(key, { value: String(next), expiresAt });
      return { count: next, ttlSeconds: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)) };
    }),
    ttl: jest.fn(async (key: string) => {
      const entry = store.get(key);
      if (!entry || entry.expiresAt === null) return -1;
      return Math.max(0, Math.ceil((entry.expiresAt - Date.now()) / 1000));
    }),
  } as unknown as RedisService;
}

function createInMemoryPrisma(db: InMemoryAuthDb): TenantPrismaService {
  const buildDelegate = () => ({
    user: {
      findFirst: jest.fn(
        async ({ where }: { where: { OR?: Array<{ username?: string; email?: string }> } }) => {
          for (const u of db.users.values()) {
            if (where.OR) {
              for (const clause of where.OR) {
                if (clause.username && u.username.toLowerCase() === clause.username.toLowerCase()) {
                  return { ...u };
                }
                if (clause.email && u.email.toLowerCase() === clause.email.toLowerCase()) {
                  return { ...u };
                }
              }
            }
          }
          return null;
        },
      ),
      findUnique: jest.fn(
        async ({ where }: { where: { id?: string; email?: string; username?: string } }) => {
          for (const u of db.users.values()) {
            if (where.id && u.id === where.id) return { ...u };
            if (where.email && u.email.toLowerCase() === where.email.toLowerCase()) return { ...u };
            if (where.username && u.username.toLowerCase() === where.username.toLowerCase())
              return { ...u };
          }
          return null;
        },
      ),
      update: jest.fn(async ({ where, data }: { where: { id: string }; data: Partial<User> }) => {
        const existing = db.users.get(where.id);
        if (!existing) throw new Error('User not found');
        const updated: User = { ...existing, ...data, updatedAt: new Date() };
        db.users.set(where.id, updated);
        return { ...updated };
      }),
    },
    refreshToken: {
      create: jest.fn(
        async ({
          data,
        }: {
          data: Omit<RefreshToken, 'id' | 'replacedById' | 'revokedAt' | 'createdAt'>;
        }) => {
          const record: RefreshToken = {
            id: generateUuidV7(),
            userId: data.userId,
            tokenHash: data.tokenHash,
            tokenFamilyId: data.tokenFamilyId,
            replacedById: null,
            expiresAt: data.expiresAt,
            revokedAt: null,
            createdAt: new Date(),
          };
          db.refreshTokens.set(record.id, record);
          return { ...record };
        },
      ),
      findUnique: jest.fn(
        async ({
          where,
          include,
        }: {
          where: { tokenHash?: string; id?: string };
          include?: { user?: boolean };
        }) => {
          for (const rt of db.refreshTokens.values()) {
            if (
              (where.tokenHash && rt.tokenHash === where.tokenHash) ||
              (where.id && rt.id === where.id)
            ) {
              if (include?.user) {
                const user = db.users.get(rt.userId);
                return { ...rt, user: user ? { ...user } : null };
              }
              return { ...rt };
            }
          }
          return null;
        },
      ),
      update: jest.fn(
        async ({ where, data }: { where: { id: string }; data: Partial<RefreshToken> }) => {
          const rt = db.refreshTokens.get(where.id);
          if (!rt) throw new Error('RefreshToken not found');
          const updated = { ...rt, ...data };
          db.refreshTokens.set(where.id, updated);
          return { ...updated };
        },
      ),
      updateMany: jest.fn(
        async ({
          where,
          data,
        }: {
          where: {
            id?: string;
            userId?: string;
            tokenFamilyId?: string;
            revokedAt?: null;
            replacedById?: null;
          };
          data: Partial<RefreshToken>;
        }) => {
          let count = 0;
          for (const [id, rt] of db.refreshTokens.entries()) {
            if (where.id !== undefined && rt.id !== where.id) continue;
            if (where.userId !== undefined && rt.userId !== where.userId) continue;
            if (where.tokenFamilyId !== undefined && rt.tokenFamilyId !== where.tokenFamilyId)
              continue;
            if (where.revokedAt === null && rt.revokedAt !== null) continue;
            if (where.replacedById === null && rt.replacedById !== null) continue;
            db.refreshTokens.set(id, { ...rt, ...data });
            count += 1;
          }
          return { count };
        },
      ),
    },
    auditLog: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        db.auditLogs.push(data);
        return { id: generateUuidV7(), ...data };
      }),
    },
  });

  const delegate = buildDelegate();
  const platform = {
    ...delegate,
    $transaction: jest.fn(async <T>(cb: (tx: typeof delegate) => Promise<T>): Promise<T> =>
      cb(delegate),
    ),
  };

  return { platform } as unknown as TenantPrismaService;
}

describe('AuthService', () => {
  let db: InMemoryAuthDb;
  let redis: RedisService;
  let prisma: TenantPrismaService;
  let passwordService: PasswordService;
  let mfaService: MfaService;
  let sessionService: AuthSessionService;
  let oneTimeTokenService: OneTimeTokenService;
  let authService: AuthService;
  let testUser: User;

  const meta = { ipAddress: '127.0.0.1', userAgent: 'jest-test-agent' };

  beforeEach(async () => {
    db = {
      users: new Map(),
      refreshTokens: new Map(),
      auditLogs: [],
    };
    redis = createInMemoryRedis();
    prisma = createInMemoryPrisma(db);

    const config = new ConfigService({
      NODE_ENV: 'test',
      APP_BASE_URL: 'http://localhost:3000',
      REDIS_URL: 'redis://localhost:6379/0',
      JWT_ACCESS_SECRET: 'test-access-secret-key-minimum-32-chars!!',
      JWT_ACCESS_EXPIRES_IN: '15m',
      JWT_REFRESH_SECRET: 'test-refresh-secret-key-minimum-32-chars!!',
      JWT_REFRESH_EXPIRES_IN: '7d',
      MFA_ISSUER: 'Versport',
    });

    passwordService = new PasswordService();
    mfaService = new MfaService(config as never, redis);
    sessionService = new AuthSessionService(prisma, redis);
    const rateLimitService = new AuthRateLimitService(redis, passwordService);
    oneTimeTokenService = new OneTimeTokenService(config as never, redis, passwordService);
    const auditService = new AuthAuditService(prisma);
    const jwtService = new JwtService({
      secret: 'test-access-secret-key-minimum-32-chars!!',
    });

    authService = new AuthService(
      config as never,
      prisma,
      jwtService,
      passwordService,
      mfaService,
      sessionService,
      rateLimitService,
      oneTimeTokenService,
      auditService,
    );

    const passwordHash = await passwordService.hashPassword('Admin@Versport2026!');
    testUser = {
      id: generateUuidV7(),
      username: 'superadmin',
      email: 'admin@versport.local',
      passwordHash,
      fullName: 'Versport Super Admin',
      isSuperAdmin: true,
      isActive: true,
      failedLoginCount: 0,
      lockedUntil: null,
      passwordChangedAt: new Date(Date.now() - 60_000),
      lastLoginAt: null,
      mustChangePassword: false,
      mfaSecret: null,
      mfaEnabled: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    db.users.set(testUser.id, testUser);
  });

  it('authenticates user by username or email, resets failure count, and logs audit', async () => {
    const result = await authService.login(
      { identifier: 'admin@versport.local', password: 'Admin@Versport2026!' },
      meta,
    );

    expect(result.kind).toBe('authenticated');
    if (result.kind === 'authenticated') {
      expect(result.response.accessToken).toBeTruthy();
      expect(result.response.tokenType).toBe('Bearer');
      expect(result.response.expiresIn).toBe(900);
      expect(result.response.user.username).toBe('superadmin');
      expect(result.refreshToken).toBeTruthy();
      expect(db.refreshTokens.size).toBe(1);
    }

    expect(db.auditLogs.some((l) => l.action === AUTH_AUDIT_ACTIONS.LOGIN_SUCCESS)).toBe(true);
  });

  it('locks account for 15 minutes after 5 consecutive failed logins (DEC-SEC-004, AC-SEC-03)', async () => {
    for (let i = 1; i <= 4; i += 1) {
      await expect(
        authService.login({ identifier: 'superadmin', password: 'WrongPassword123!' }, meta),
      ).rejects.toThrow(UnauthorizedException);
    }

    // 5th failure locks account (423 Locked)
    try {
      await authService.login({ identifier: 'superadmin', password: 'WrongPassword123!' }, meta);
      fail('Expected 423 Locked on 5th failed attempt');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(HttpStatus.LOCKED);
    }

    // Subsequent attempt from another IP is still locked at account level
    try {
      await authService.login(
        { identifier: 'superadmin', password: 'Admin@Versport2026!' },
        { ipAddress: '10.0.0.5', userAgent: 'other' },
      );
      fail('Expected 423 Locked while account lockout is active');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(HttpStatus.LOCKED);
      const body = (err as HttpException).getResponse() as Record<string, unknown>;
      expect(body.code).toBe(AUTH_ERROR_CODES.ACCOUNT_LOCKED);
    }
  });

  it('rejects suspended user on login with 403 ACCOUNT_SUSPENDED', async () => {
    db.users.set(testUser.id, { ...testUser, isActive: false });

    await expect(
      authService.login({ identifier: 'superadmin', password: 'Admin@Versport2026!' }, meta),
    ).rejects.toThrow(ForbiddenException);

    expect(db.auditLogs.some((l) => l.action === AUTH_AUDIT_ACTIONS.LOGIN_SUSPENDED)).toBe(true);
  });

  it('rotates refresh token and revokes entire family on reuse detection (DEC-SEC-003, AC-SEC-01)', async () => {
    const login = await authService.login(
      { identifier: 'superadmin', password: 'Admin@Versport2026!' },
      meta,
    );
    expect(login.kind).toBe('authenticated');
    if (login.kind !== 'authenticated') return;

    const token1 = login.refreshToken;
    const refreshed = await authService.refresh(token1, meta);
    const token2 = refreshed.refreshToken;
    expect(token2).not.toBe(token1);

    // Replay of already-rotated token1 must trigger family revocation
    try {
      await authService.refresh(token1, meta);
      fail('Expected reuse detection error');
    } catch (err) {
      expect(err).toBeInstanceOf(UnauthorizedException);
      const body = (err as UnauthorizedException).getResponse() as Record<string, unknown>;
      expect(body.code).toBe(AUTH_ERROR_CODES.TOKEN_REUSE_DETECTED);
    }

    // Legitimate token2 from the same family is now also revoked!
    await expect(authService.refresh(token2, meta)).rejects.toThrow(UnauthorizedException);
    expect(db.auditLogs.some((l) => l.action === AUTH_AUDIT_ACTIONS.REFRESH_REUSE_DETECTED)).toBe(
      true,
    );
  });

  it('handles full MFA enrollment, two-step MFA login challenge, and MFA disable', async () => {
    const setup = await authService.setupMfa(testUser.id);
    expect(setup.secret).toBeTruthy();
    expect(setup.otpauthUrl).toContain('otpauth://totp/');

    const code1 = authenticator.generate(setup.secret);
    await expect(authService.enableMfa(testUser.id, { totpCode: code1 }, meta)).resolves.toEqual({
      mfaEnabled: true,
    });

    // Already enabled returns 409
    await expect(authService.setupMfa(testUser.id)).rejects.toThrow(ConflictException);

    // Login without totpCode returns mfa_required challenge
    const challenge = await authService.login(
      { identifier: 'superadmin', password: 'Admin@Versport2026!' },
      meta,
    );
    expect(challenge.kind).toBe('mfa_required');
    if (challenge.kind !== 'mfa_required') return;

    // Wrong code fails
    await expect(
      authService.verifyMfaLogin(
        { mfaToken: challenge.response.mfaToken, totpCode: '000000' },
        meta,
      ),
    ).rejects.toThrow(UnauthorizedException);

    // Complete MFA login with fresh TOTP secret/code
    const freshSecret = authenticator.generateSecret(20);
    db.users.set(testUser.id, {
      ...db.users.get(testUser.id)!,
      mfaSecret: mfaService.encryptSecret(freshSecret),
    });
    const code2 = authenticator.generate(freshSecret);

    const verified = await authService.verifyMfaLogin(
      { mfaToken: challenge.response.mfaToken, totpCode: code2 },
      meta,
    );
    expect(verified.kind).toBe('authenticated');

    // Reusing consumed mfaToken fails
    await expect(
      authService.verifyMfaLogin({ mfaToken: challenge.response.mfaToken, totpCode: code2 }, meta),
    ).rejects.toThrow(UnauthorizedException);

    // Disable MFA with wrong password fails
    const disableSecret = authenticator.generateSecret(20);
    db.users.set(testUser.id, {
      ...db.users.get(testUser.id)!,
      mfaSecret: mfaService.encryptSecret(disableSecret),
    });
    const code3 = authenticator.generate(disableSecret);
    await expect(
      authService.disableMfa(
        testUser.id,
        { currentPassword: 'WrongPassword123!', totpCode: code3 },
        meta,
      ),
    ).rejects.toThrow(UnauthorizedException);

    await expect(
      authService.disableMfa(
        testUser.id,
        { currentPassword: 'Admin@Versport2026!', totpCode: code3 },
        meta,
      ),
    ).resolves.toEqual({ mfaEnabled: false });

    // Calling enable without setup fails with 400
    await expect(authService.enableMfa(testUser.id, { totpCode: '123456' }, meta)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('revokes all refresh tokens and invalidates cache on changePassword (FR-13.2, AC-FR-34)', async () => {
    const login = await authService.login(
      { identifier: 'superadmin', password: 'Admin@Versport2026!' },
      meta,
    );
    expect(login.kind).toBe('authenticated');
    if (login.kind !== 'authenticated') return;

    await expect(
      authService.changePassword(
        testUser.id,
        { currentPassword: 'WrongPassword!', newPassword: 'NewSecurePassword#2026' },
        meta,
      ),
    ).rejects.toThrow(UnauthorizedException);

    await expect(
      authService.changePassword(
        testUser.id,
        { currentPassword: 'Admin@Versport2026!', newPassword: 'NewSecurePassword#2026' },
        meta,
      ),
    ).resolves.toEqual({ success: true });

    // Previous refresh token is revoked
    const allTokens = Array.from(db.refreshTokens.values());
    expect(allTokens.every((t) => t.revokedAt !== null)).toBe(true);

    // Login succeeds with new password
    const relogin = await authService.login(
      { identifier: 'superadmin', password: 'NewSecurePassword#2026' },
      meta,
    );
    expect(relogin.kind).toBe('authenticated');
  });

  it('enforces single-use forgot/reset password and activation tokens (<= 24h, anti-enumeration)', async () => {
    // Unknown email still returns generic 200 message
    const unknownRes = await authService.forgotPassword({ email: 'nobody@versport.local' }, meta);
    expect(unknownRes.message).toContain('password reset link');

    // Create reset token and consume once
    const { token: resetToken, expiresIn } = await oneTimeTokenService.createPasswordResetToken(
      testUser.id,
      testUser.email,
      testUser.fullName,
    );
    expect(expiresIn).toBeLessThanOrEqual(24 * 60 * 60);

    await expect(
      authService.resetPassword({ token: resetToken, newPassword: 'ResetPassword#2026!' }, meta),
    ).resolves.toEqual({ success: true });

    // Reusing reset token returns 410 Gone
    await expect(
      authService.resetPassword({ token: resetToken, newPassword: 'AnotherPassword#2026!' }, meta),
    ).rejects.toThrow(GoneException);

    // Account activation token flow
    db.users.set(testUser.id, {
      ...db.users.get(testUser.id)!,
      isActive: false,
      mustChangePassword: true,
    });
    const { token: actToken } = await oneTimeTokenService.createActivationToken(
      testUser.id,
      testUser.email,
      testUser.fullName,
    );

    await expect(
      authService.activateAccount({ token: actToken, password: 'ActivatedPass#2026!' }, meta),
    ).resolves.toEqual({ success: true });

    const activated = db.users.get(testUser.id)!;
    expect(activated.isActive).toBe(true);
    expect(activated.mustChangePassword).toBe(false);

    // Reusing activation token returns 410 Gone
    await expect(
      authService.activateAccount({ token: actToken, password: 'ActivatedPass2#2026!' }, meta),
    ).rejects.toThrow(GoneException);
  });

  it('supports logout and logoutAll across multiple devices', async () => {
    const s1 = await authService.login(
      { identifier: 'superadmin', password: 'Admin@Versport2026!' },
      meta,
    );
    const s2 = await authService.login(
      { identifier: 'superadmin', password: 'Admin@Versport2026!' },
      meta,
    );
    if (s1.kind !== 'authenticated' || s2.kind !== 'authenticated') return;

    await authService.logout(s1.refreshToken, testUser.id, meta);
    const logoutAllRes = await authService.logoutAll(testUser.id, meta);
    expect(logoutAllRes.revokedSessions).toBe(1);
    expect(Array.from(db.refreshTokens.values()).every((t) => t.revokedAt !== null)).toBe(true);

    const cachedState = await sessionService.getUserAuthState(testUser.id);
    expect(cachedState?.tokenValidAfterMs).toBeGreaterThan(0);
  });

  it('handles inline MFA login, rate limits, expired/unknown refresh tokens, and edge errors', async () => {
    // 1. Unknown user login returns 401 (and runs dummy password verify)
    await expect(
      authService.login({ identifier: 'unknown_user', password: 'SomePassword123!' }, meta),
    ).rejects.toThrow(UnauthorizedException);

    // 2. Inline MFA login (valid and invalid totpCode)
    const inlineSecret = authenticator.generateSecret(20);
    db.users.set(testUser.id, {
      ...testUser,
      mfaEnabled: true,
      mfaSecret: mfaService.encryptSecret(inlineSecret),
    });

    await expect(
      authService.login(
        { identifier: 'superadmin', password: 'Admin@Versport2026!', totpCode: '000000' },
        meta,
      ),
    ).rejects.toThrow(UnauthorizedException);

    const inlineOk = await authService.login(
      {
        identifier: 'superadmin',
        password: 'Admin@Versport2026!',
        totpCode: authenticator.generate(inlineSecret),
      },
      meta,
    );
    expect(inlineOk.kind).toBe('authenticated');

    // 3. Unknown & expired refresh token & suspended user refresh
    await expect(authService.refresh('non-existent-refresh-token', meta)).rejects.toThrow(
      UnauthorizedException,
    );

    if (inlineOk.kind === 'authenticated') {
      const rt = Array.from(db.refreshTokens.values())[0]!;
      // Expired refresh token -> 401
      db.refreshTokens.set(rt.id, { ...rt, expiresAt: new Date(Date.now() - 1000) });
      await expect(authService.refresh(inlineOk.refreshToken, meta)).rejects.toThrow(
        UnauthorizedException,
      );

      // Suspended user on refresh -> 403
      db.refreshTokens.set(rt.id, { ...rt, expiresAt: new Date(Date.now() + 60_000) });
      db.users.set(testUser.id, { ...db.users.get(testUser.id)!, isActive: false });
      await expect(authService.refresh(inlineOk.refreshToken, meta)).rejects.toThrow(
        ForbiddenException,
      );
    }

    // 4. Rate limit on forgot-password (> 5 requests in 15m -> 429)
    for (let i = 0; i < 5; i += 1) {
      await authService.forgotPassword({ email: 'rl@versport.local' }, meta);
    }
    try {
      await authService.forgotPassword({ email: 'rl@versport.local' }, meta);
      fail('Expected 429 on 6th forgot-password attempt');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
    }

    // 5. Rate limit on unknown-user brute-force login (5 failed attempts -> 429 on 6th)
    for (let i = 0; i < 5; i += 1) {
      await expect(
        authService.login(
          { identifier: 'bruteforce_target', password: 'WrongPassword123!' },
          { ipAddress: '198.51.100.22', userAgent: 'bot' },
        ),
      ).rejects.toThrow(UnauthorizedException);
    }
    try {
      await authService.login(
        { identifier: 'bruteforce_target', password: 'WrongPassword123!' },
        { ipAddress: '198.51.100.22', userAgent: 'bot' },
      );
      fail('Expected 429 on 6th brute-force login attempt');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
    }

    // 6. disableMfa when MFA is disabled -> 409
    db.users.set(testUser.id, { ...testUser, isActive: true, mfaEnabled: false, mfaSecret: null });
    await expect(
      authService.disableMfa(
        testUser.id,
        { currentPassword: 'Admin@Versport2026!', totpCode: '123456' },
        meta,
      ),
    ).rejects.toThrow(ConflictException);
  });
});
