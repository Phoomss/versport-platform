import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  EventRole,
  EventStatus,
  generateUuidV7,
  MatchStatus,
  NotificationChannel,
  NotificationStatus,
  ResultStatus,
  SportCategory,
  type Event,
  type EventMembership,
  type NotificationLog,
  type PushSubscription,
  type Sport,
  type Team,
  type TransactionClient,
  type User,
} from '@versport/database';
import cookieParser from 'cookie-parser';
import { createHmac } from 'node:crypto';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { RequestIdInterceptor } from '../../common/interceptors';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import { QueueModule } from '../../infrastructure/queue/queue.module';
import { QueueProducerService } from '../../infrastructure/queue/queue-producer.service';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { FileValidationService } from '../../infrastructure/storage/file-validation.service';
import { StorageModule } from '../../infrastructure/storage/storage.module';
import { StorageService } from '../../infrastructure/storage/storage.service';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import type { JwtAccessPayload } from '../auth/interfaces/auth.interfaces';
import { EventsModule } from '../events/events.module';
import { PlacementsCertificatesModule } from '../placements-certificates/placements-certificates.module';
import { EXPORT_JOB_REDIS_KEY } from '../placements-certificates/services/exports.service';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { NotificationsModule } from './notifications.module';
import { NotificationsService } from './services/notifications.service';

describe('Sprint 3.3 HTTP Integration — Notifications Outbox, Official Exports & Platform Reports (FR-10.1, FR-12.2, FR-16.1)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let notificationsService: NotificationsService;
  let enqueueExportSpy: jest.Mock;

  const eventId = generateUuidV7();
  const event2Id = generateUuidV7();
  const superAdminId = generateUuidV7();
  const eventAdminId = generateUuidV7();
  const teamManagerId = generateUuidV7();
  const team1Id = generateUuidV7();
  const sport1Id = generateUuidV7();

  let event1: Event;
  let event2: Event;
  let subscriptions: PushSubscription[];
  let notificationLogs: NotificationLog[];
  let nonOfficialMatchesCount: number;
  let redisStore: Map<string, string>;
  let auditLogs: Array<Record<string, unknown>>;
  let usersById: Map<string, User>;
  let txMock: Record<string, unknown>;

  beforeAll(async () => {
    const now = new Date();
    const makeUser = (id: string, username: string, isSuperAdmin = false): User => ({
      id,
      username,
      email: `${username}@versport.local`,
      passwordHash: 'hashed',
      fullName: username,
      isSuperAdmin,
      isActive: true,
      failedLoginCount: 0,
      lockedUntil: null,
      passwordChangedAt: null,
      lastLoginAt: null,
      mustChangePassword: false,
      mfaSecret: null,
      mfaEnabled: false,
      createdAt: now,
      updatedAt: now,
    });

    usersById = new Map([
      [superAdminId, makeUser(superAdminId, 'super-s33', true)],
      [eventAdminId, makeUser(eventAdminId, 'admin-s33', false)],
      [teamManagerId, makeUser(teamManagerId, 'tm-s33', false)],
    ]);

    event1 = {
      id: eventId,
      slug: 'su-s33',
      institutionName: 'Silpakorn University',
      name: 'SU Games 2026',
      description: null,
      teamLabel: 'คณะ',
      logoUrl: null,
      heroBannerUrl: null,
      faviconUrl: null,
      themeConfig: { schema_version: 1, line_oa_enabled: true },
      status: EventStatus.active,
      isPublic: true,
      startDate: new Date('2026-11-01T00:00:00Z'),
      endDate: new Date('2026-11-15T00:00:00Z'),
      registrationOpenAt: null,
      registrationCloseAt: null,
      timezone: 'Asia/Bangkok',
      approvedBy: null,
      approvedAt: null,
      clonedFromEventId: null,
      createdAt: now,
      updatedAt: now,
    };

    event2 = {
      ...event1,
      id: event2Id,
      slug: 'cu-2026',
      institutionName: 'Chulalongkorn University',
      name: 'CU Open 2026',
      status: EventStatus.archived,
    };

    const team1: Team = {
      id: team1Id,
      eventId,
      name: 'Faculty of Science',
      shortName: 'SCI',
      colorHex: '#2563EB',
      logoUrl: null,
      createdAt: now,
      updatedAt: now,
    };

    const sport1: Sport = {
      id: sport1Id,
      eventId,
      name: 'Futsal',
      slug: 'futsal',
      sportCategory: SportCategory.team,
      competitionTrack: 'sport',
      iconUrl: null,
      coverImage: null,
      description: null,
      rulesContent: null,
      rulebookUrl: null,
      defaultVenueId: null,
      contactInfo: null,
      minAthletesPerTeam: 5,
      maxAthletesPerTeam: 12,
      defaultMatchDurationMin: 40,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    subscriptions = [];
    notificationLogs = [];
    nonOfficialMatchesCount = 2; // Initially draft
    redisStore = new Map();
    auditLogs = [];

    const memberships: Array<
      EventMembership & { scorekeeperAssignments: Array<{ sportId: string }> }
    > = [
      {
        id: generateUuidV7(),
        eventId,
        userId: eventAdminId,
        role: EventRole.event_admin,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
      {
        id: generateUuidV7(),
        eventId,
        userId: teamManagerId,
        role: EventRole.team_manager,
        teamId: team1Id,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
    ];

    txMock = {
      eventMembership: {
        findMany: jest.fn(({ where }: { where: { eventId: string; userId: string } }) =>
          Promise.resolve(
            memberships.filter(
              (m) => m.eventId === where.eventId && m.userId === where.userId && m.isActive,
            ),
          ),
        ),
      },
      team: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) =>
          Promise.resolve(where.id === team1Id && where.eventId === eventId ? team1 : null),
        ),
      },
      sport: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) =>
          Promise.resolve(where.id === sport1Id && where.eventId === eventId ? sport1 : null),
        ),
      },
      match: {
        count: jest.fn(
          ({
            where,
          }: {
            where: { status?: { not: MatchStatus }; resultStatus?: { not: ResultStatus } };
          }) => {
            if (where.resultStatus?.not === ResultStatus.official) {
              return Promise.resolve(nonOfficialMatchesCount);
            }
            return Promise.resolve(0);
          },
        ),
      },
      pushSubscription: {
        findFirst: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              channel?: NotificationChannel;
              webPushEndpoint?: string;
              lineUserId?: string;
            };
          }) =>
            Promise.resolve(
              subscriptions.find(
                (s) =>
                  s.eventId === where.eventId &&
                  (!where.channel || s.channel === where.channel) &&
                  (!where.webPushEndpoint || s.webPushEndpoint === where.webPushEndpoint) &&
                  (!where.lineUserId || s.lineUserId === where.lineUserId),
              ) ?? null,
            ),
        ),
        findMany: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              isActive?: boolean;
              OR?: Array<{ teamId?: null | { in: string[] } }>;
            };
          }) =>
            Promise.resolve(
              subscriptions.filter((s) => {
                if (s.eventId !== where.eventId) return false;
                if (where.isActive !== undefined && s.isActive !== where.isActive) return false;
                if (where.OR) {
                  const teamIn = where.OR.find((c) => c.teamId && typeof c.teamId === 'object')
                    ?.teamId as { in: string[] } | undefined;
                  const allowNull = where.OR.some((c) => c.teamId === null);
                  if (s.teamId === null && !allowNull) return false;
                  if (s.teamId !== null && (!teamIn || !teamIn.in.includes(s.teamId))) return false;
                }
                return true;
              }),
            ),
        ),
        create: jest.fn(({ data }: { data: Partial<PushSubscription> }) => {
          const ts = new Date();
          const row: PushSubscription = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            teamId: data.teamId ?? null,
            channel: data.channel!,
            endpointOrLineId: data.endpointOrLineId ?? null,
            webPushEndpoint: data.webPushEndpoint ?? null,
            p256dh: data.p256dh ?? null,
            auth: data.auth ?? null,
            lineUserId: data.lineUserId ?? null,
            notificationTypes: (data.notificationTypes ??
              []) as PushSubscription['notificationTypes'],
            isActive: data.isActive ?? true,
            lastErrorAt: null,
            createdAt: ts,
            updatedAt: ts,
          };
          subscriptions.push(row);
          return Promise.resolve(row);
        }),
        update: jest.fn(
          ({ where, data }: { where: { id: string }; data: Partial<PushSubscription> }) => {
            const idx = subscriptions.findIndex((s) => s.id === where.id);
            const current = subscriptions[idx]!;
            subscriptions[idx] = { ...current, ...data, updatedAt: new Date() };
            return Promise.resolve(subscriptions[idx]);
          },
        ),
        updateMany: jest.fn(
          ({
            where,
            data,
          }: {
            where: {
              eventId: string;
              isActive?: boolean;
              id?: string;
              webPushEndpoint?: string;
              lineUserId?: string;
            };
            data: Partial<PushSubscription>;
          }) => {
            let count = 0;
            subscriptions.forEach((s, idx) => {
              const match =
                s.eventId === where.eventId &&
                (where.isActive === undefined || s.isActive === where.isActive) &&
                (!where.id || s.id === where.id) &&
                (!where.webPushEndpoint || s.webPushEndpoint === where.webPushEndpoint) &&
                (!where.lineUserId || s.lineUserId === where.lineUserId);
              if (match) {
                subscriptions[idx] = { ...s, ...data, updatedAt: new Date() };
                count += 1;
              }
            });
            return Promise.resolve({ count });
          },
        ),
      },
      notificationLog: {
        createMany: jest.fn(
          ({
            data,
            skipDuplicates,
          }: {
            data: Array<Partial<NotificationLog>>;
            skipDuplicates?: boolean;
          }) => {
            let count = 0;
            for (const item of data) {
              const exists = notificationLogs.some((l) => l.dedupKey === item.dedupKey);
              if (exists && skipDuplicates) continue;
              notificationLogs.push({
                id: generateUuidV7(),
                eventId: item.eventId!,
                subscriptionId: item.subscriptionId!,
                matchId: item.matchId ?? null,
                eventType: item.eventType!,
                dedupKey: item.dedupKey!,
                status: item.status ?? NotificationStatus.queued,
                providerError: null,
                sentAt: null,
                createdAt: new Date(),
              });
              count += 1;
            }
            return Promise.resolve({ count });
          },
        ),
      },
      auditLog: {
        create: jest.fn(({ data }: { data: Record<string, unknown> }) => {
          auditLogs.push(data);
          return Promise.resolve({ id: generateUuidV7(), ...data });
        }),
      },
    };

    const tenantPrismaMock = {
      platform: {
        user: {
          findUnique: jest.fn(({ where }: { where: { id?: string } }) =>
            Promise.resolve(where.id ? (usersById.get(where.id) ?? null) : null),
          ),
        },
        event: {
          findUnique: jest.fn(({ where }: { where: { slug?: string; id?: string } }) => {
            if (where.slug === event1.slug || where.id === event1.id)
              return Promise.resolve(event1);
            if (where.slug === event2.slug || where.id === event2.id)
              return Promise.resolve(event2);
            return Promise.resolve(null);
          }),
          findMany: jest.fn(({ where }: { where?: { status?: EventStatus } }) => {
            const list = [
              { ...event1, _count: { teams: 8, athletes: 120, matches: 20 } },
              { ...event2, _count: { teams: 6, athletes: 90, matches: 15 } },
            ].filter((e) => !where?.status || e.status === where.status);
            return Promise.resolve(list);
          }),
        },
        match: {
          groupBy: jest.fn(() =>
            Promise.resolve([
              { eventId: event1.id, _count: { _all: 10 } },
              { eventId: event2.id, _count: { _all: 15 } },
            ]),
          ),
        },
        pushSubscription: {
          updateMany: jest.fn(
            ({
              where,
              data,
            }: {
              where: { channel?: NotificationChannel; lineUserId?: string; isActive?: boolean };
              data: Partial<PushSubscription>;
            }) => {
              let count = 0;
              subscriptions.forEach((s, idx) => {
                const match =
                  (!where.channel || s.channel === where.channel) &&
                  (!where.lineUserId || s.lineUserId === where.lineUserId) &&
                  (where.isActive === undefined || s.isActive === where.isActive);
                if (match) {
                  subscriptions[idx] = { ...s, ...data, updatedAt: new Date() };
                  count += 1;
                }
              });
              return Promise.resolve({ count });
            },
          ),
        },
        auditLog: { create: jest.fn() },
      },
      withTenant: jest.fn(async (_eventId: string, fn: (tx: unknown) => Promise<unknown>) =>
        fn(txMock),
      ),
    };

    const redisMock = {
      get: jest.fn((key: string) => Promise.resolve(redisStore.get(key) ?? null)),
      set: jest.fn((key: string, val: string) => {
        redisStore.set(key, val);
        return Promise.resolve('OK');
      }),
      del: jest.fn((...keys: string[]) => {
        for (const k of keys) redisStore.delete(k);
        return Promise.resolve(keys.length);
      }),
      exists: jest.fn().mockResolvedValue(0),
    };

    enqueueExportSpy = jest.fn().mockResolvedValue({ jobId: 'bull-export-1', skipped: false });
    const storageMock = {
      getPresignedDownloadUrl: jest.fn(
        async (key: string, vis: string, ttl: number) =>
          `https://signed.versport.local/${vis}/${key}?ttl=${ttl}`,
      ),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              NODE_ENV: 'test',
              APP_BASE_URL: 'http://localhost:3000',
              CORS_ORIGINS: 'http://localhost:3000',
              COOKIE_SECURE: false,
              REDIS_URL: 'redis://localhost:6379',
              JWT_ACCESS_SECRET: 'test-access-secret-1234567890-abcdef',
              JWT_REFRESH_SECRET: 'test-refresh-secret-1234567890-abcdef',
              JWT_ACCESS_EXPIRES_IN: '15m',
              JWT_REFRESH_EXPIRES_IN: '7d',
              MFA_ENCRYPTION_KEY:
                '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
              E_ID_JWT_SECRET: 'test-eid-signing-secret-1234567890-xyz',
              LINE_CHANNEL_SECRET: 'test-line-channel-secret-1234',
            }),
          ],
        }),
        DatabaseModule,
        RedisModule,
        AuditModule,
        StorageModule,
        QueueModule,
        AuthModule,
        TenantContextModule,
        EventsModule,
        VenuesModule,
        SportsDivisionsModule,
        NotificationsModule,
        PlacementsCertificatesModule,
      ],
    })
      .overrideProvider(TenantPrismaService)
      .useValue(tenantPrismaMock)
      .overrideProvider(RedisService)
      .useValue(redisMock)
      .overrideProvider(StorageService)
      .useValue(storageMock)
      .overrideProvider(FileValidationService)
      .useValue({ validate: jest.fn() })
      .overrideProvider(QueueProducerService)
      .useValue({ enqueueExport: enqueueExportSpy })
      .compile();

    app = moduleRef.createNestApplication({ rawBody: true });
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalInterceptors(new RequestIdInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    jwtService = moduleRef.get(JwtService);
    notificationsService = moduleRef.get(NotificationsService);
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  async function signToken(userId: string): Promise<string> {
    const user = usersById.get(userId)!;
    const payload: JwtAccessPayload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      isSuperAdmin: user.isSuperAdmin,
      jti: generateUuidV7(),
      type: 'access',
      iatMs: Date.now(),
    };
    return jwtService.signAsync(payload, {
      secret: 'test-access-secret-1234567890-abcdef',
      expiresIn: '15m',
    });
  }

  describe('1. Public Notifications Subscription & Transactional Outbox (FR-10.1, DEC-TECH-004)', () => {
    it('validates payloads, subscribes Web Push & LINE OA, honors LINE feature flag, and unsubscribes', async () => {
      // Missing p256dh/auth -> 422
      await request(app.getHttpServer())
        .post('/api/v1/public/e/su-s33/subscriptions')
        .send({
          channel: 'web_push',
          webPushEndpoint: 'https://push.example.com/sub-1',
          notificationTypes: ['result_official'],
        })
        .expect(422);

      // Valid Web Push subscription for Team 1
      const webSubRes = await request(app.getHttpServer())
        .post('/api/v1/public/e/su-s33/subscriptions')
        .send({
          channel: 'web_push',
          teamId: team1Id,
          webPushEndpoint: 'https://push.example.com/sub-1',
          p256dh: 'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQ',
          auth: 'tBHItJI5svbpez7KI4CCXg',
          notificationTypes: ['result_official', 'match_postponed'],
        })
        .expect(201);
      expect(webSubRes.body.isActive).toBe(true);
      expect(webSubRes.body.channel).toBe('web_push');

      // Valid LINE OA subscription (event-wide)
      const lineSubRes = await request(app.getHttpServer())
        .post('/api/v1/public/e/su-s33/subscriptions')
        .send({
          channel: 'line',
          lineUserId: 'U1234567890abcdef1234567890abcdef',
          notificationTypes: ['result_official'],
        })
        .expect(201);
      expect(lineSubRes.body.channel).toBe('line');

      // Feature flag disabled -> 403 for LINE OA
      event1.themeConfig = { schema_version: 1, line_oa_enabled: false };
      await request(app.getHttpServer())
        .post('/api/v1/public/e/su-s33/subscriptions')
        .send({
          channel: 'line',
          lineUserId: 'U9999999999abcdef',
          notificationTypes: ['result_official'],
        })
        .expect(403);
      event1.themeConfig = { schema_version: 1, line_oa_enabled: true };

      // Transactional outbox writer deduplicates identical keys
      const count1 = await notificationsService.enqueueOutboxInTx(
        txMock as unknown as TransactionClient,
        {
          eventId,
          eventType: 'result_official',
          matchId: generateUuidV7(),
          teamIds: [team1Id],
          dedupScopeKey: 'match-1:v2',
        },
      );
      expect(count1).toBe(2); // Both Web Push (team1) and LINE (event-wide)

      const countDup = await notificationsService.enqueueOutboxInTx(
        txMock as unknown as TransactionClient,
        {
          eventId,
          eventType: 'result_official',
          matchId: generateUuidV7(),
          teamIds: [team1Id],
          dedupScopeKey: 'match-1:v2',
        },
      );
      expect(countDup).toBe(0); // Duplicate dedupKey skipped!

      // Unsubscribe LINE OA
      const unsubRes = await request(app.getHttpServer())
        .delete('/api/v1/public/e/su-s33/subscriptions')
        .send({ lineUserId: 'U1234567890abcdef1234567890abcdef' })
        .expect(200);
      expect(unsubRes.body.unsubscribed).toBe(true);
      expect(unsubRes.body.deactivatedCount).toBe(1);
    });
  });

  describe('2. Official Event Exports XLSX / PDF (FR-12.2, DEC-BIZ-011)', () => {
    it('queues export with isDraft detection, serves Presigned URL on completion, and blocks non-admins (403)', async () => {
      const tmToken = await signToken(teamManagerId);
      await request(app.getHttpServer())
        .post('/api/v1/e/su-s33/exports')
        .set('Authorization', `Bearer ${tmToken}`)
        .send({ format: 'xlsx' })
        .expect(403);

      const adminToken = await signToken(eventAdminId);
      nonOfficialMatchesCount = 2;

      const reqRes = await request(app.getHttpServer())
        .post('/api/v1/e/su-s33/exports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ format: 'xlsx', sportId: sport1Id })
        .expect(202);

      const jobId = reqRes.body.jobId as string;
      expect(reqRes.body.status).toBe('queued');
      expect(reqRes.body.isDraft).toBe(true);
      expect(enqueueExportSpy).toHaveBeenCalledWith(
        expect.objectContaining({ exportJobId: jobId, format: 'xlsx', isDraft: true }),
      );

      // Polling while queued -> downloadUrl is null
      const pendingStatus = await request(app.getHttpServer())
        .get(`/api/v1/e/su-s33/exports/${jobId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(pendingStatus.body.downloadUrl).toBeNull();

      // Simulate worker completing export
      const key = EXPORT_JOB_REDIS_KEY(eventId, jobId);
      const current = JSON.parse(redisStore.get(key)!);
      redisStore.set(
        key,
        JSON.stringify({
          ...current,
          status: 'completed',
          fileKey: `events/${eventId}/exports/${jobId}.xlsx`,
          completedAt: new Date().toISOString(),
        }),
      );

      const doneStatus = await request(app.getHttpServer())
        .get(`/api/v1/e/su-s33/exports/${jobId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(doneStatus.body.status).toBe('completed');
      expect(doneStatus.body.downloadUrl).toContain('/private/');

      // Official PDF export when all matches are official -> isDraft: false
      nonOfficialMatchesCount = 0;
      const officialPdf = await request(app.getHttpServer())
        .post('/api/v1/e/su-s33/exports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ format: 'pdf' })
        .expect(202);
      expect(officialPdf.body.isDraft).toBe(false);

      // Unknown jobId -> 404
      await request(app.getHttpServer())
        .get(`/api/v1/e/su-s33/exports/${generateUuidV7()}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });
  });

  describe('3. Platform Cross-Institution Reports (FR-16.1, PERM-PLT-01, ROLE-05)', () => {
    it('blocks non-Super Admin (403) and returns zero-PII cross-institution overview & CSV export for Super Admin', async () => {
      const eventAdminToken = await signToken(eventAdminId);
      await request(app.getHttpServer())
        .get('/api/v1/admin/reports/overview')
        .set('Authorization', `Bearer ${eventAdminToken}`)
        .expect(403);

      const superToken = await signToken(superAdminId);
      const overviewRes = await request(app.getHttpServer())
        .get('/api/v1/admin/reports/overview?year=2026')
        .set('Authorization', `Bearer ${superToken}`)
        .expect(200);

      expect(overviewRes.body.totals.totalEvents).toBe(2);
      expect(overviewRes.body.totals.totalInstitutions).toBe(2);
      expect(overviewRes.body.totals.totalAthletes).toBe(210);
      expect(overviewRes.body.totals.totalMatches).toBe(35);
      expect(overviewRes.body.totals.officialMatches).toBe(25);
      expect(overviewRes.body.events).toHaveLength(2);
      expect(JSON.stringify(overviewRes.body)).not.toContain('studentCode');

      // CSV export
      const csvRes = await request(app.getHttpServer())
        .post('/api/v1/admin/reports/export')
        .set('Authorization', `Bearer ${superToken}`)
        .send({ format: 'csv' })
        .expect(200);
      expect(csvRes.headers['content-type']).toContain('text/csv');
      expect(csvRes.text).toContain('Silpakorn University');
      expect(csvRes.text).toContain('Chulalongkorn University');

      // JSON export with status filter
      const jsonRes = await request(app.getHttpServer())
        .post('/api/v1/admin/reports/export')
        .set('Authorization', `Bearer ${superToken}`)
        .send({ format: 'json', status: 'active' })
        .expect(200);
      expect(jsonRes.body.totals.totalEvents).toBe(1);
    });
  });

  describe('4. LINE OA Webhook Receiver with HMAC-SHA256 Verification (FR-10.1)', () => {
    const signLineBody = (body: string) =>
      createHmac('sha256', 'test-line-channel-secret-1234').update(body).digest('base64');

    it('rejects missing/invalid X-Line-Signature (401) and deactivates LINE subscription on unfollow', async () => {
      // Create an active LINE subscription to be deactivated via webhook
      await request(app.getHttpServer())
        .post('/api/v1/public/e/su-s33/subscriptions')
        .send({
          channel: 'line',
          lineUserId: 'U_WEBHOOK_UNFOLLOW_USER',
          notificationTypes: ['result_official'],
        })
        .expect(201);

      const unfollowPayload = JSON.stringify({
        destination: 'U_BOT_DEST',
        events: [
          { type: 'follow', source: { type: 'user', userId: 'U_NEW_FOLLOWER' } },
          { type: 'unfollow', source: { type: 'user', userId: 'U_WEBHOOK_UNFOLLOW_USER' } },
        ],
      });

      // Missing signature -> 401
      await request(app.getHttpServer())
        .post('/api/v1/webhooks/line')
        .set('Content-Type', 'application/json')
        .send(unfollowPayload)
        .expect(401);

      // Invalid signature -> 401
      await request(app.getHttpServer())
        .post('/api/v1/webhooks/line')
        .set('Content-Type', 'application/json')
        .set('X-Line-Signature', 'invalid-signature==')
        .send(unfollowPayload)
        .expect(401);

      // Valid LINE verification ping ({ events: [] }) -> 200
      const pingPayload = JSON.stringify({ destination: 'U_BOT_DEST', events: [] });
      const pingRes = await request(app.getHttpServer())
        .post('/api/v1/webhooks/line')
        .set('Content-Type', 'application/json')
        .set('X-Line-Signature', signLineBody(pingPayload))
        .send(pingPayload)
        .expect(200);
      expect(pingRes.body).toEqual({
        ok: true,
        processedEvents: 0,
        deactivatedSubscriptions: 0,
      });

      // Valid HMAC signature -> deactivates LINE subscription automatically
      const okRes = await request(app.getHttpServer())
        .post('/api/v1/webhooks/line')
        .set('Content-Type', 'application/json')
        .set('X-Line-Signature', signLineBody(unfollowPayload))
        .send(unfollowPayload)
        .expect(200);
      expect(okRes.body).toEqual({
        ok: true,
        processedEvents: 2,
        deactivatedSubscriptions: 1,
      });

      const subAfter = subscriptions.find((s) => s.lineUserId === 'U_WEBHOOK_UNFOLLOW_USER');
      expect(subAfter?.isActive).toBe(false);
    });
  });
});
