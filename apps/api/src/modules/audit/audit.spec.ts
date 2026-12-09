import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { EventRole, EventStatus, generateUuidV7 } from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { RequestIdInterceptor } from '../../common/interceptors';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { AuthModule } from '../auth/auth.module';
import type { JwtAccessPayload } from '../auth/interfaces/auth.interfaces';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { AuditModule } from './audit.module';
import { AuditService } from './services/audit.service';

interface InMemoryAuditRow {
  id: string;
  eventId: string | null;
  userId: string | null;
  action: string;
  targetTable: string;
  targetId: string | null;
  oldValue: unknown;
  newValue: unknown;
  reason: string | null;
  disputeNote: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
  user: { id: string; username: string; fullName: string } | null;
}

describe('AuditModule (FR-11.1, PERM-AUD-01, DEC-SEC-002)', () => {
  let app: INestApplication;
  let auditService: AuditService;
  let jwtService: JwtService;

  const eventAId = generateUuidV7();
  const eventBId = generateUuidV7();
  const superAdminId = generateUuidV7();
  const eventAdminAId = generateUuidV7();
  const scorekeeperAId = generateUuidV7();
  const targetMatchId = generateUuidV7();

  let auditRows: InMemoryAuditRow[];
  let usersById: Map<
    string,
    {
      id: string;
      username: string;
      email: string;
      fullName: string;
      isSuperAdmin: boolean;
      isActive: boolean;
      mustChangePassword: boolean;
      passwordChangedAt: Date | null;
    }
  >;

  beforeAll(async () => {
    auditRows = [];
    usersById = new Map([
      [
        superAdminId,
        {
          id: superAdminId,
          username: 'superadmin',
          email: 'super@versport.local',
          fullName: 'Super Admin',
          isSuperAdmin: true,
          isActive: true,
          mustChangePassword: false,
          passwordChangedAt: null,
        },
      ],
      [
        eventAdminAId,
        {
          id: eventAdminAId,
          username: 'admin-a',
          email: 'admin-a@versport.local',
          fullName: 'Event Admin A',
          isSuperAdmin: false,
          isActive: true,
          mustChangePassword: false,
          passwordChangedAt: null,
        },
      ],
      [
        scorekeeperAId,
        {
          id: scorekeeperAId,
          username: 'sk-a',
          email: 'sk-a@versport.local',
          fullName: 'Scorekeeper A',
          isSuperAdmin: false,
          isActive: true,
          mustChangePassword: false,
          passwordChangedAt: null,
        },
      ],
    ]);

    const eventsBySlug = new Map([
      [
        'event-a',
        {
          id: eventAId,
          slug: 'event-a',
          status: EventStatus.active,
          isPublic: true,
          institutionName: 'Inst A',
          name: 'Event A',
        },
      ],
    ]);

    const memberships = [
      {
        id: generateUuidV7(),
        userId: eventAdminAId,
        eventId: eventAId,
        role: EventRole.event_admin,
        teamId: null,
        isActive: true,
        scorekeeperAssignments: [],
      },
      {
        id: generateUuidV7(),
        userId: scorekeeperAId,
        eventId: eventAId,
        role: EventRole.scorekeeper,
        teamId: null,
        isActive: true,
        scorekeeperAssignments: [],
      },
    ];

    const filterRows = (where: Record<string, unknown>, scopedEventId?: string) => {
      return auditRows
        .filter((row) => {
          if (scopedEventId && row.eventId !== scopedEventId) return false;
          if ('eventId' in where) {
            const cond = where.eventId;
            if (cond === null && row.eventId !== null) return false;
            if (typeof cond === 'string' && row.eventId !== cond) return false;
            if (
              cond &&
              typeof cond === 'object' &&
              'not' in cond &&
              (cond as { not: null }).not === null &&
              row.eventId === null
            ) {
              return false;
            }
          }
          if (where.action && row.action !== where.action) return false;
          if (where.targetTable && row.targetTable !== where.targetTable) return false;
          if (where.targetId && row.targetId !== where.targetId) return false;
          if (where.userId && row.userId !== where.userId) return false;
          if (where.createdAt && typeof where.createdAt === 'object') {
            const range = where.createdAt as { gte?: Date; lte?: Date };
            if (range.gte && row.createdAt < range.gte) return false;
            if (range.lte && row.createdAt > range.lte) return false;
          }
          return true;
        })
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    };

    const makeAuditModel = (scopedEventId?: string) => ({
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const actor = typeof data.userId === 'string' ? (usersById.get(data.userId) ?? null) : null;
        const row: InMemoryAuditRow = {
          id: generateUuidV7(),
          eventId: (data.eventId as string | null) ?? null,
          userId: (data.userId as string | null) ?? null,
          action: data.action as string,
          targetTable: data.targetTable as string,
          targetId: (data.targetId as string | null) ?? null,
          oldValue: data.oldValue ?? null,
          newValue: data.newValue ?? null,
          reason: (data.reason as string | null) ?? null,
          disputeNote: (data.disputeNote as string | null) ?? null,
          ipAddress: (data.ipAddress as string | null) ?? null,
          userAgent: (data.userAgent as string | null) ?? null,
          createdAt: new Date(),
          user: actor ? { id: actor.id, username: actor.username, fullName: actor.fullName } : null,
        };
        auditRows.push(row);
        return row;
      }),
      findMany: jest.fn(
        async ({
          where = {},
          skip = 0,
          take = 20,
        }: {
          where?: Record<string, unknown>;
          skip?: number;
          take?: number;
        }) => filterRows(where, scopedEventId).slice(skip, skip + take),
      ),
      count: jest.fn(
        async ({ where = {} }: { where?: Record<string, unknown> }) =>
          filterRows(where, scopedEventId).length,
      ),
    });

    const mockPrisma = {
      platform: {
        auditLog: makeAuditModel(),
        user: {
          findUnique: jest.fn(async ({ where }: { where: { id?: string } }) =>
            where.id ? (usersById.get(where.id) ?? null) : null,
          ),
        },
        event: {
          findUnique: jest.fn(async ({ where }: { where: { slug?: string } }) =>
            where.slug ? (eventsBySlug.get(where.slug) ?? null) : null,
          ),
        },
      },
      withTenant: jest.fn(async (eventId: string, fn: (tx: unknown) => Promise<unknown>) => {
        const tx = {
          auditLog: makeAuditModel(eventId),
          eventMembership: {
            findMany: jest.fn(async ({ where }: { where: { userId?: string; eventId?: string } }) =>
              memberships.filter(
                (m) =>
                  m.eventId === eventId &&
                  (!where.userId || m.userId === where.userId) &&
                  m.isActive,
              ),
            ),
          },
        };
        return fn(tx);
      }),
      ping: jest.fn(async () => true),
    };

    const mockRedis = {
      get: jest.fn(async () => null),
      set: jest.fn(async () => 'OK'),
      del: jest.fn(async () => 0),
      getdel: jest.fn(async () => null),
      ping: jest.fn(async () => 'PONG'),
      ttl: jest.fn(async () => -2),
      incrementWithWindow: jest.fn(async () => ({ count: 1, ttlSeconds: 60 })),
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
              JWT_ACCESS_SECRET: 'test-access-secret-at-least-32-chars!!',
              JWT_ACCESS_EXPIRES_IN: '15m',
              JWT_REFRESH_SECRET: 'test-refresh-secret-at-least-32-chars!',
              JWT_REFRESH_EXPIRES_IN: '7d',
              E_ID_JWT_SECRET: 'test-eid-secret-at-least-32-chars!!!!',
              APP_BASE_URL: 'http://localhost:3000',
              CORS_ORIGINS: 'http://localhost:3000',
              COOKIE_SECURE: false,
              COOKIE_SAME_SITE: 'lax',
              MFA_ISSUER: 'Versport',
              S3_REGION: 'auto',
              S3_BUCKET_PUBLIC: 'versport-public',
              S3_BUCKET_PRIVATE: 'versport-private',
              S3_FORCE_PATH_STYLE: true,
              LOG_LEVEL: 'silent',
              PROMETHEUS_ENABLED: false,
              THROTTLE_TTL_MS: 60000,
              THROTTLE_LIMIT: 120,
            }),
          ],
        }),
        DatabaseModule,
        RedisModule,
        TenantContextModule,
        AuthModule,
        AuditModule,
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

    auditService = moduleRef.get(AuditService);
    jwtService = moduleRef.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    auditRows.length = 0;
  });

  const signTokenFor = async (userId: string) => {
    const u = usersById.get(userId)!;
    const payload: JwtAccessPayload = {
      sub: u.id,
      username: u.username,
      email: u.email,
      isSuperAdmin: u.isSuperAdmin,
      jti: generateUuidV7(),
      iatMs: Date.now(),
      type: 'access',
    };
    return jwtService.signAsync(payload, { expiresIn: '15m' });
  };

  it('redacts sensitive fields recursively and enforces break-glass reason', async () => {
    await auditService.recordPlatform({
      action: 'USER_UPDATED',
      actorUserId: superAdminId,
      targetTable: 'users',
      targetId: eventAdminAId,
      oldValue: {
        email: 'old@versport.local',
        passwordHash: 'argon2-secret',
        nested: { mfaSecret: 'JBSWY3DPEHPK3PXP', label: 'ok' },
      },
      newValue: {
        email: 'new@versport.local',
        refreshToken: 'raw-token',
      },
      metadata: { ipAddress: '::ffff:192.168.1.10', userAgent: 'JestAgent' },
    });

    expect(auditRows).toHaveLength(1);
    const saved = auditRows[0]!;
    expect(saved.ipAddress).toBe('192.168.1.10');
    expect((saved.oldValue as Record<string, unknown>).passwordHash).toBe('[REDACTED]');
    expect(
      ((saved.oldValue as Record<string, unknown>).nested as Record<string, unknown>).mfaSecret,
    ).toBe('[REDACTED]');
    expect((saved.newValue as Record<string, unknown>).refreshToken).toBe('[REDACTED]');

    // Break-glass without reason must fail 422
    await expect(
      auditService.recordTenantStandalone(eventAId, {
        action: 'MATCH_UNLOCK_CASCADE',
        actorUserId: superAdminId,
        targetTable: 'matches',
        targetId: targetMatchId,
        isBreakGlass: true,
        reason: '   ',
      }),
    ).rejects.toThrow();

    // Break-glass with valid reason succeeds and marks break_glass: true
    await auditService.recordTenantStandalone(eventAId, {
      action: 'MATCH_UNLOCK_CASCADE',
      actorUserId: superAdminId,
      targetTable: 'matches',
      targetId: targetMatchId,
      isBreakGlass: true,
      reason: 'Emergency referee correction per committee',
    });

    expect(auditRows).toHaveLength(2);
    expect((auditRows[1]!.newValue as Record<string, unknown>).break_glass).toBe(true);
  });

  it('enforces tenant isolation and RBAC on GET /api/v1/e/:slug/audit-logs', async () => {
    await auditService.recordTenantStandalone(eventAId, {
      action: 'MATCH_VERIFIED',
      actorUserId: eventAdminAId,
      targetTable: 'matches',
      targetId: targetMatchId,
      reason: 'Verified score',
    });
    await auditService.recordTenantStandalone(eventBId, {
      action: 'MATCH_VERIFIED',
      actorUserId: superAdminId,
      targetTable: 'matches',
      targetId: generateUuidV7(),
    });

    const eventAdminToken = await signTokenFor(eventAdminAId);
    const scorekeeperToken = await signTokenFor(scorekeeperAId);

    // Scorekeeper must be rejected 403
    await request(app.getHttpServer())
      .get('/api/v1/e/event-a/audit-logs')
      .set('Authorization', `Bearer ${scorekeeperToken}`)
      .expect(403);

    // Event Admin A sees ONLY event A records
    const res = await request(app.getHttpServer())
      .get('/api/v1/e/event-a/audit-logs?targetTable=matches')
      .set('Authorization', `Bearer ${eventAdminToken}`)
      .expect(200);

    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].eventId).toBe(eventAId);
    expect(res.body.pagination.total).toBe(1);

    // Invalid date range returns 422
    const invalidRes = await request(app.getHttpServer())
      .get('/api/v1/e/event-a/audit-logs?from=2026-12-10T00:00:00Z&to=2026-12-01T00:00:00Z')
      .set('Authorization', `Bearer ${eventAdminToken}`)
      .expect(422);

    expect(invalidRes.body.error.code).toBe(ERROR_CODES.VALIDATION_FAILED);
  });

  it('restricts GET /api/v1/admin/audit-logs to Super Admin and supports scope filters', async () => {
    await auditService.recordPlatform({
      action: 'LOGIN_SUCCESS',
      actorUserId: superAdminId,
      targetTable: 'users',
      targetId: superAdminId,
    });
    await auditService.recordTenantStandalone(eventAId, {
      action: 'SCORE_UPDATED',
      actorUserId: eventAdminAId,
      targetTable: 'matches',
      targetId: targetMatchId,
    });

    const eventAdminToken = await signTokenFor(eventAdminAId);
    const superAdminToken = await signTokenFor(superAdminId);

    // Event Admin A rejected 403 AND SuperAdminGuard logs SECURITY_SUPER_ADMIN_ACCESS_DENIED
    await request(app.getHttpServer())
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${eventAdminToken}`)
      .expect(403);

    const allRes = await request(app.getHttpServer())
      .get('/api/v1/admin/audit-logs?scope=all')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);
    expect(allRes.body.items).toHaveLength(3);
    expect(allRes.body.items.map((r: { action: string }) => r.action)).toContain(
      'SECURITY_SUPER_ADMIN_ACCESS_DENIED',
    );

    const platformOnlyRes = await request(app.getHttpServer())
      .get('/api/v1/admin/audit-logs?scope=platform')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);
    expect(platformOnlyRes.body.items).toHaveLength(2);
    expect(
      platformOnlyRes.body.items.every((r: { eventId: string | null }) => r.eventId === null),
    ).toBe(true);

    const tenantOnlyRes = await request(app.getHttpServer())
      .get(`/api/v1/admin/audit-logs?eventId=${eventAId}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);
    expect(tenantOnlyRes.body.items).toHaveLength(1);
    expect(tenantOnlyRes.body.items[0].eventId).toBe(eventAId);
  });
});
