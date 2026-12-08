import type { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { generateUuidV7, type RefreshToken, type User } from '@versport/database';
import cookieParser from 'cookie-parser';
import { authenticator } from 'otplib';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { RequestIdInterceptor } from '../../common/interceptors';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { AuthModule } from './auth.module';
import { AUTH_COOKIES, AUTH_ERROR_CODES, AUTH_HEADERS } from './constants/auth.constants';
import { AuthSessionService } from './services/auth-session.service';
import { OneTimeTokenService } from './services/one-time-token.service';
import { PasswordService } from './services/password.service';

function extractCookieValue(
  setCookies: string[] | string | undefined,
  name: string,
): string | undefined {
  const list = Array.isArray(setCookies) ? setCookies : setCookies ? [setCookies] : [];
  for (const header of list) {
    const [pair] = header.split(';');
    if (!pair) continue;
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) continue;
    if (pair.slice(0, eqIndex).trim() === name) {
      return decodeURIComponent(pair.slice(eqIndex + 1).trim());
    }
  }
  return undefined;
}

function findSetCookieHeader(
  setCookies: string[] | string | undefined,
  name: string,
): string | undefined {
  const list = Array.isArray(setCookies) ? setCookies : setCookies ? [setCookies] : [];
  return list.find((h) => h.startsWith(`${name}=`));
}

describe('Auth HTTP Integration (/api/v1/auth/*)', () => {
  let app: INestApplication;
  let users: Map<string, User>;
  let refreshTokens: Map<string, RefreshToken>;
  let redisStore: Map<string, { value: string; expiresAt: number | null }>;
  let passwordService: PasswordService;
  let authSessionService: AuthSessionService;
  let oneTimeTokenService: OneTimeTokenService;
  let jwtService: JwtService;
  let baseUser: User;

  beforeAll(async () => {
    users = new Map();
    refreshTokens = new Map();
    redisStore = new Map();

    const getValidRedis = (key: string): string | null => {
      const entry = redisStore.get(key);
      if (!entry) return null;
      if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
        redisStore.delete(key);
        return null;
      }
      return entry.value;
    };

    const mockRedis = {
      get: jest.fn(async (key: string) => getValidRedis(key)),
      set: jest.fn(async (key: string, value: string, ttlSeconds?: number) => {
        redisStore.set(key, {
          value,
          expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
        });
        return 'OK' as const;
      }),
      setNx: jest.fn(async (key: string, value: string, ttlSeconds: number) => {
        if (getValidRedis(key) !== null) return false;
        redisStore.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
        return true;
      }),
      getdel: jest.fn(async (key: string) => {
        const val = getValidRedis(key);
        redisStore.delete(key);
        return val;
      }),
      del: jest.fn(async (...keys: string[]) => {
        let count = 0;
        for (const k of keys) {
          if (redisStore.delete(k)) count += 1;
        }
        return count;
      }),
      incrementWithWindow: jest.fn(async (key: string, windowSeconds: number) => {
        const current = getValidRedis(key);
        const next = (current ? Number(current) : 0) + 1;
        const existing = redisStore.get(key);
        const expiresAt =
          existing && existing.expiresAt && existing.expiresAt > Date.now()
            ? existing.expiresAt
            : Date.now() + windowSeconds * 1000;
        redisStore.set(key, { value: String(next), expiresAt });
        return { count: next, ttlSeconds: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)) };
      }),
      ttl: jest.fn(async (key: string) => {
        const entry = redisStore.get(key);
        if (!entry || entry.expiresAt === null) return -1;
        return Math.max(0, Math.ceil((entry.expiresAt - Date.now()) / 1000));
      }),
    };

    const prismaDelegate = {
      user: {
        findFirst: jest.fn(
          async ({ where }: { where: { OR?: Array<{ username?: string; email?: string }> } }) => {
            for (const u of users.values()) {
              if (where.OR) {
                for (const clause of where.OR) {
                  if (
                    clause.username &&
                    u.username.toLowerCase() === clause.username.toLowerCase()
                  ) {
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
            for (const u of users.values()) {
              if (where.id && u.id === where.id) return { ...u };
              if (where.email && u.email.toLowerCase() === where.email.toLowerCase())
                return { ...u };
              if (where.username && u.username.toLowerCase() === where.username.toLowerCase())
                return { ...u };
            }
            return null;
          },
        ),
        update: jest.fn(async ({ where, data }: { where: { id: string }; data: Partial<User> }) => {
          const existing = users.get(where.id);
          if (!existing) throw new Error('User not found');
          const updated: User = { ...existing, ...data, updatedAt: new Date() };
          users.set(where.id, updated);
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
            refreshTokens.set(record.id, record);
            return { ...record };
          },
        ),
        findUnique: jest.fn(
          async ({
            where,
            include,
          }: {
            where: { tokenHash?: string };
            include?: { user?: boolean };
          }) => {
            for (const rt of refreshTokens.values()) {
              if (where.tokenHash && rt.tokenHash === where.tokenHash) {
                return include?.user ? { ...rt, user: users.get(rt.userId) ?? null } : { ...rt };
              }
            }
            return null;
          },
        ),
        update: jest.fn(
          async ({ where, data }: { where: { id: string }; data: Partial<RefreshToken> }) => {
            const rt = refreshTokens.get(where.id);
            if (!rt) throw new Error('Not found');
            const updated = { ...rt, ...data };
            refreshTokens.set(where.id, updated);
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
            for (const [id, rt] of refreshTokens.entries()) {
              if (where.id !== undefined && rt.id !== where.id) continue;
              if (where.userId !== undefined && rt.userId !== where.userId) continue;
              if (where.tokenFamilyId !== undefined && rt.tokenFamilyId !== where.tokenFamilyId)
                continue;
              if (where.revokedAt === null && rt.revokedAt !== null) continue;
              if (where.replacedById === null && rt.replacedById !== null) continue;
              refreshTokens.set(id, { ...rt, ...data });
              count += 1;
            }
            return { count };
          },
        ),
      },
      auditLog: {
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => ({
          id: generateUuidV7(),
          ...data,
        })),
      },
    };

    const mockPrisma = {
      platform: {
        ...prismaDelegate,
        $transaction: jest.fn(async <T>(cb: (tx: typeof prismaDelegate) => Promise<T>) =>
          cb(prismaDelegate),
        ),
      },
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              NODE_ENV: 'test',
              API_PORT: 4000,
              DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
              REDIS_URL: 'redis://localhost:6379/0',
              JWT_ACCESS_SECRET: 'http-test-access-secret-minimum-32-chars!!',
              JWT_ACCESS_EXPIRES_IN: '15m',
              JWT_REFRESH_SECRET: 'http-test-refresh-secret-minimum-32-chars!!',
              JWT_REFRESH_EXPIRES_IN: '7d',
              E_ID_JWT_SECRET: 'http-test-eid-secret-minimum-32-chars!!',
              APP_BASE_URL: 'http://localhost:3000',
              CORS_ORIGINS: 'http://localhost:3000',
              COOKIE_SECURE: false,
              COOKIE_SAME_SITE: 'lax',
              MFA_ISSUER: 'Versport',
            }),
          ],
        }),
        DatabaseModule,
        RedisModule,
        AuthModule,
      ],
    })
      .overrideProvider(TenantPrismaService)
      .useValue(mockPrisma)
      .overrideProvider(RedisService)
      .useValue(mockRedis)
      .compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalInterceptors(new RequestIdInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    passwordService = moduleRef.get(PasswordService);
    authSessionService = moduleRef.get(AuthSessionService);
    oneTimeTokenService = moduleRef.get(OneTimeTokenService);
    jwtService = moduleRef.get(JwtService);
  });

  beforeEach(async () => {
    users.clear();
    refreshTokens.clear();
    redisStore.clear();

    const passwordHash = await passwordService.hashPassword('Admin@Versport2026!');
    baseUser = {
      id: generateUuidV7(),
      username: 'eventadmin',
      email: 'eventadmin@versport.local',
      passwordHash,
      fullName: 'Event Admin User',
      isSuperAdmin: false,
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
    users.set(baseUser.id, baseUser);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('logs in, sets HttpOnly refresh cookie + CSRF cookie + no-store headers, and accesses /auth/me', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'Admin@Versport2026!' })
      .expect(200);

    expect(loginRes.headers['cache-control']).toBe('private, no-store');
    expect(loginRes.headers['x-request-id']).toBeTruthy();
    expect(loginRes.body.accessToken).toBeTruthy();
    expect(loginRes.body.csrfToken).toBeTruthy();
    expect(loginRes.body.user.passwordHash).toBeUndefined();

    const refreshCookieHeader = findSetCookieHeader(
      loginRes.headers['set-cookie'],
      AUTH_COOKIES.REFRESH_TOKEN,
    );
    expect(refreshCookieHeader).toContain('HttpOnly');
    expect(refreshCookieHeader).toContain('SameSite=Lax');
    expect(refreshCookieHeader).toContain('Path=/api/v1/auth');

    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.accessToken}`)
      .expect(200);

    expect(meRes.body.username).toBe('eventadmin');
    expect(meRes.body.passwordHash).toBeUndefined();
    expect(meRes.body.mfaSecret).toBeUndefined();
  });

  it('rejects unauthenticated /auth/me with Standard Error Envelope (401)', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);

    expect(res.body.error).toMatchObject({
      code: 'UNAUTHORIZED',
      details: [],
    });
    expect(res.body.error.request_id).toBeTruthy();
    expect(res.body.error.timestamp).toBeTruthy();
  });

  it('immediately blocks unexpired Access Token when user is suspended (AC-SEC-02)', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'Admin@Versport2026!' })
      .expect(200);

    const token = loginRes.body.accessToken as string;
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    // Suspend user mid-session
    users.set(baseUser.id, { ...users.get(baseUser.id)!, isActive: false });
    await authSessionService.markUserSuspended(baseUser.id);

    const suspendedRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    expect(suspendedRes.body.error.code).toBe(AUTH_ERROR_CODES.ACCOUNT_SUSPENDED);
  });

  it('enforces CSRF & Origin check on /auth/refresh and detects refresh token reuse (AC-SEC-01)', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'Admin@Versport2026!' })
      .expect(200);

    const refreshCookie = extractCookieValue(
      loginRes.headers['set-cookie'],
      AUTH_COOKIES.REFRESH_TOKEN,
    )!;
    const csrfCookie = extractCookieValue(loginRes.headers['set-cookie'], AUTH_COOKIES.CSRF_TOKEN)!;
    const cookieHeader = `${AUTH_COOKIES.REFRESH_TOKEN}=${refreshCookie}; ${AUTH_COOKIES.CSRF_TOKEN}=${csrfCookie}`;

    // Missing CSRF header -> 403 CSRF_INVALID
    const missingCsrfRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookieHeader)
      .expect(403);
    expect(missingCsrfRes.body.error.code).toBe(AUTH_ERROR_CODES.CSRF_INVALID);

    // Disallowed Origin -> 403 CSRF_INVALID
    const badOriginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Origin', 'https://evil.example')
      .set('Cookie', cookieHeader)
      .set(AUTH_HEADERS.CSRF_TOKEN, csrfCookie)
      .expect(403);
    expect(badOriginRes.body.error.code).toBe(AUTH_ERROR_CODES.CSRF_INVALID);

    // Valid CSRF + Origin -> 200 & rotated cookies
    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', cookieHeader)
      .set(AUTH_HEADERS.CSRF_TOKEN, csrfCookie)
      .expect(200);

    const rotatedRefresh = extractCookieValue(
      refreshRes.headers['set-cookie'],
      AUTH_COOKIES.REFRESH_TOKEN,
    )!;
    const rotatedCsrf = extractCookieValue(
      refreshRes.headers['set-cookie'],
      AUTH_COOKIES.CSRF_TOKEN,
    )!;
    expect(rotatedRefresh).not.toBe(refreshCookie);

    // Replaying OLD refresh cookie triggers family revocation (401 TOKEN_REUSE_DETECTED)
    const reuseRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookieHeader)
      .set(AUTH_HEADERS.CSRF_TOKEN, csrfCookie)
      .expect(401);
    expect(reuseRes.body.error.code).toBe(AUTH_ERROR_CODES.TOKEN_REUSE_DETECTED);

    // Even the rotated token from the compromised family is now rejected
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set(
        'Cookie',
        `${AUTH_COOKIES.REFRESH_TOKEN}=${rotatedRefresh}; ${AUTH_COOKIES.CSRF_TOKEN}=${rotatedCsrf}`,
      )
      .set(AUTH_HEADERS.CSRF_TOKEN, rotatedCsrf)
      .expect(401);
  });

  it('invalidates existing Access Tokens immediately after /auth/logout-all', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'Admin@Versport2026!' })
      .expect(200);

    const token = loginRes.body.accessToken as string;

    // Wait 5ms so logout-all timestamp is strictly greater than token iatMs
    await new Promise((r) => setTimeout(r, 5));

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout-all')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const afterRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);

    expect(afterRes.body.error.code).toBe(AUTH_ERROR_CODES.TOKEN_REVOKED);
  });

  it('enforces mustChangePassword on non-exempt routes until password is changed (FR-13.2)', async () => {
    users.set(baseUser.id, { ...baseUser, mustChangePassword: true });

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'Admin@Versport2026!' })
      .expect(200);

    const token = loginRes.body.accessToken as string;

    // Exempt route /auth/me works
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    // Non-exempt route /auth/mfa/setup blocked with 403 PASSWORD_CHANGE_REQUIRED
    const blockedRes = await request(app.getHttpServer())
      .post('/api/v1/auth/mfa/setup')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
    expect(blockedRes.body.error.code).toBe(AUTH_ERROR_CODES.PASSWORD_CHANGE_REQUIRED);

    // Weak new password rejected with 422 VALIDATION_FAILED (SRS-ERR-01)
    const weakRes = await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'Admin@Versport2026!', newPassword: 'short' })
      .expect(422);
    expect(weakRes.body.error.code).toBe('VALIDATION_FAILED');
    expect(weakRes.body.error.details.length).toBeGreaterThan(0);

    // Valid password change succeeds
    await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'Admin@Versport2026!', newPassword: 'BrandNewSecure#2026!' })
      .expect(200);
  });

  it('returns 423 with Retry-After header after 5 failed login attempts (AC-SEC-03)', async () => {
    for (let i = 0; i < 4; i += 1) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ identifier: 'eventadmin', password: 'WrongPassword123!' })
        .expect(401);
    }

    const lockedRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'WrongPassword123!' })
      .expect(423);

    expect(lockedRes.body.error.code).toBe(AUTH_ERROR_CODES.ACCOUNT_LOCKED);
    expect(Number(lockedRes.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('supports end-to-end MFA setup, enable, login challenge, verify, and password reset via HTTP', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'Admin@Versport2026!' })
      .expect(200);

    const accessToken = loginRes.body.accessToken as string;

    const setupRes = await request(app.getHttpServer())
      .post('/api/v1/auth/mfa/setup')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const secret = setupRes.body.secret as string;
    const enableCode = authenticator.generate(secret);

    await request(app.getHttpServer())
      .post('/api/v1/auth/mfa/enable')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ totpCode: enableCode })
      .expect(200);

    // Login now returns MFA challenge
    const mfaLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: 'eventadmin', password: 'Admin@Versport2026!' })
      .expect(200);

    expect(mfaLoginRes.body.mfaRequired).toBe(true);
    expect(mfaLoginRes.body.mfaToken).toBeTruthy();

    // Forgot & reset password HTTP endpoints
    await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'eventadmin@versport.local' })
      .expect(200);

    const { token: resetToken } = await oneTimeTokenService.createPasswordResetToken(
      baseUser.id,
      baseUser.email,
      baseUser.fullName,
    );

    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, newPassword: 'HttpResetPass#2026!' })
      .expect(200);

    // Second use returns 410 Gone
    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, newPassword: 'HttpResetPass2#2026!' })
      .expect(410);
  });

  it('handles HTTP /mfa/verify, /mfa/disable, /logout, /activate, missing refresh cookie, and JWT errors', async () => {
    // 1. Activate an invited account via HTTP
    users.set(baseUser.id, { ...baseUser, isActive: false, mustChangePassword: true });
    const { token: activateToken } = await oneTimeTokenService.createActivationToken(
      baseUser.id,
      baseUser.email,
      baseUser.fullName,
    );
    await request(app.getHttpServer())
      .post('/api/v1/auth/activate')
      .set('x-forwarded-for', '203.0.113.10, 10.0.0.1')
      .send({ token: activateToken, password: 'ActivatedSecret#2026!' })
      .expect(200);

    // 2. Login using `email` alias + enable MFA + verify two-step MFA login + disable MFA
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'eventadmin@versport.local', password: 'ActivatedSecret#2026!' })
      .expect(200);

    const accessToken = loginRes.body.accessToken as string;
    const refreshCookie = extractCookieValue(
      loginRes.headers['set-cookie'],
      AUTH_COOKIES.REFRESH_TOKEN,
    )!;
    const csrfCookie = extractCookieValue(loginRes.headers['set-cookie'], AUTH_COOKIES.CSRF_TOKEN)!;

    const setupRes = await request(app.getHttpServer())
      .post('/api/v1/auth/mfa/setup')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const secret = setupRes.body.secret as string;
    await request(app.getHttpServer())
      .post('/api/v1/auth/mfa/enable')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ totpCode: authenticator.generate(secret) })
      .expect(200);

    const mfaChallenge = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'eventadmin', password: 'ActivatedSecret#2026!' })
      .expect(200);

    // Swap in a fresh secret so the replay guard doesn't collide with enable's 30s code
    const secret2 = authenticator.generateSecret(20);
    users.set(baseUser.id, {
      ...users.get(baseUser.id)!,
      mfaSecret: secret2,
    });

    const mfaVerified = await request(app.getHttpServer())
      .post('/api/v1/auth/mfa/verify')
      .send({
        mfaToken: mfaChallenge.body.mfaToken,
        totpCode: authenticator.generate(secret2),
      })
      .expect(200);
    expect(mfaVerified.body.accessToken).toBeTruthy();

    // Disable MFA via HTTP
    const secret3 = authenticator.generateSecret(20);
    users.set(baseUser.id, {
      ...users.get(baseUser.id)!,
      mfaSecret: secret3,
    });
    await request(app.getHttpServer())
      .post('/api/v1/auth/mfa/disable')
      .set('Authorization', `Bearer ${mfaVerified.body.accessToken}`)
      .send({
        currentPassword: 'ActivatedSecret#2026!',
        totpCode: authenticator.generate(secret3),
      })
      .expect(200);

    // 3. Logout with cookie + CSRF + Bearer token
    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .set(
        'Cookie',
        `${AUTH_COOKIES.REFRESH_TOKEN}=${refreshCookie}; ${AUTH_COOKIES.CSRF_TOKEN}=${csrfCookie}`,
      )
      .set(AUTH_HEADERS.CSRF_TOKEN, csrfCookie)
      .expect(200);

    // Logout without cookies or token is idempotent
    await request(app.getHttpServer()).post('/api/v1/auth/logout').expect(200);

    // 4. Refresh with valid CSRF but missing refresh cookie -> 401
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `${AUTH_COOKIES.CSRF_TOKEN}=${csrfCookie}`)
      .set(AUTH_HEADERS.CSRF_TOKEN, csrfCookie)
      .expect(401);

    // 5. Invalid/malformed Bearer tokens & missing identifier validation
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Basic dXNlcjpwYXNz')
      .expect(401);

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ password: 'ActivatedSecret#2026!' })
      .expect(422);

    // 6. Expired JWT returns 401 TOKEN_EXPIRED; wrong token type returns 401 UNAUTHORIZED
    const expiredJwt = await jwtService.signAsync(
      {
        sub: baseUser.id,
        username: baseUser.username,
        email: baseUser.email,
        isSuperAdmin: false,
        jti: generateUuidV7(),
        iatMs: Date.now() - 10_000,
        type: 'access',
      },
      { secret: 'http-test-access-secret-minimum-32-chars!!', expiresIn: -10 },
    );

    const expiredRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('x-request-id', 'custom-req-id-123')
      .set('Authorization', `Bearer ${expiredJwt}`)
      .expect(401);
    expect(expiredRes.body.error.code).toBe(AUTH_ERROR_CODES.TOKEN_EXPIRED);
    expect(expiredRes.body.error.request_id).toBe('custom-req-id-123');

    const wrongTypeJwt = await jwtService.signAsync(
      { sub: baseUser.id, type: 'refresh' },
      { secret: 'http-test-access-secret-minimum-32-chars!!', expiresIn: 60 },
    );
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${wrongTypeJwt}`)
      .expect(401);

    // 7. Token for a deleted user falls back to DB and returns 401
    const ghostJwt = await jwtService.signAsync(
      {
        sub: generateUuidV7(),
        username: 'ghost',
        email: 'ghost@versport.local',
        isSuperAdmin: false,
        jti: generateUuidV7(),
        iatMs: Date.now(),
        type: 'access',
      },
      { secret: 'http-test-access-secret-minimum-32-chars!!', expiresIn: 60 },
    );
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${ghostJwt}`)
      .expect(401);
  });
});
