import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  DivisionFormat,
  EntryStatus,
  EventRole,
  EventStatus,
  generateUuidV7,
  MatchOutcome,
  MatchStatus,
  ResultStatus,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
  type Division,
  type Entry,
  type Event,
  type EventMembership,
  type Match,
  type MatchEntry,
  type Sport,
  type Team,
  type User,
  type Venue,
} from '@versport/database';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { IdempotencyModule } from '../../common/idempotency/idempotency.module';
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
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from '../teams-athletes/teams-athletes.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { MatchesScoringModule } from './matches-scoring.module';

describe('Sprint 3.1 HTTP Integration — Auto-Scheduler & Round-Robin Standings (FR-05.3, FR-08.2)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  const eventId = generateUuidV7();
  const adminId = generateUuidV7();
  const tmId = generateUuidV7();
  const venue1Id = generateUuidV7();
  const venue2Id = generateUuidV7();
  const sportId = generateUuidV7();
  const divRrId = generateUuidV7();
  const divEmptyId = generateUuidV7();

  const teamIds = [generateUuidV7(), generateUuidV7(), generateUuidV7(), generateUuidV7()];
  const entryIds = [generateUuidV7(), generateUuidV7(), generateUuidV7(), generateUuidV7()];

  let eventRow: Event;
  let teams: Team[];
  let entries: Entry[];
  let matches: Match[];
  let matchEntries: MatchEntry[];
  let auditLogs: Array<Record<string, unknown>>;
  let redisStore: Map<string, string>;
  let usersById: Map<string, User>;

  beforeAll(async () => {
    const now = new Date();
    const makeUser = (id: string, username: string): User => ({
      id,
      username,
      email: `${username}@versport.local`,
      passwordHash: 'hashed',
      fullName: username,
      isSuperAdmin: false,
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
      [adminId, makeUser(adminId, 'admin-s31')],
      [tmId, makeUser(tmId, 'tm-s31')],
    ]);

    eventRow = {
      id: eventId,
      slug: 'su-s31',
      institutionName: 'SU',
      name: 'SU S3.1',
      description: null,
      teamLabel: 'คณะ',
      logoUrl: null,
      heroBannerUrl: null,
      faviconUrl: null,
      themeConfig: { schema_version: 1 },
      status: EventStatus.active,
      isPublic: true,
      startDate: null,
      endDate: null,
      registrationOpenAt: null,
      registrationCloseAt: null,
      timezone: 'Asia/Bangkok',
      approvedBy: null,
      approvedAt: null,
      clonedFromEventId: null,
      createdAt: now,
      updatedAt: now,
    };

    const venues: Venue[] = [
      {
        id: venue1Id,
        eventId,
        name: 'Field 1',
        locationNote: null,
        mapLat: null,
        mapLng: null,
        mapImageUrl: null,
        qrCodeToken: 'qr-v1',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: venue2Id,
        eventId,
        name: 'Field 2',
        locationNote: null,
        mapLat: null,
        mapLng: null,
        mapImageUrl: null,
        qrCodeToken: 'qr-v2',
        createdAt: now,
        updatedAt: now,
      },
    ];

    const sport: Sport = {
      id: sportId,
      eventId,
      name: 'Football',
      slug: 'football',
      sportCategory: SportCategory.team,
      competitionTrack: 'sport',
      iconUrl: null,
      coverImage: null,
      description: null,
      rulesContent: null,
      rulebookUrl: null,
      defaultVenueId: venue1Id,
      contactInfo: null,
      minAthletesPerTeam: 11,
      maxAthletesPerTeam: 22,
      defaultMatchDurationMin: 60,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const divisions = new Map<string, Division>([
      [
        divRrId,
        {
          id: divRrId,
          eventId,
          sportId,
          name: 'Men Football League',
          format: DivisionFormat.round_robin,
          thirdPlaceRule: ThirdPlaceRule.shared,
          scoreType: ScoreType.points,
          tieBreakerRules: {
            schema_version: 1,
            criteria: ['points', 'head_to_head', 'goal_difference', 'goals_for', 'coin_toss'],
          },
          scoringConfig: { schema_version: 1, win_points: 3, draw_points: 1, loss_points: 0 },
          qualificationConfig: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        divEmptyId,
        {
          id: divEmptyId,
          eventId,
          sportId,
          name: 'Empty Division',
          format: DivisionFormat.knockout,
          thirdPlaceRule: ThirdPlaceRule.single,
          scoreType: ScoreType.points,
          tieBreakerRules: { schema_version: 1, criteria: ['points'] },
          scoringConfig: null,
          qualificationConfig: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
    ]);

    teams = teamIds.map((id, idx) => ({
      id,
      eventId,
      name: `Faculty ${String.fromCharCode(65 + idx)}`,
      shortName: `F${idx + 1}`,
      colorHex: '#1D4ED8',
      logoUrl: null,
      createdAt: now,
      updatedAt: now,
    }));

    entries = entryIds.map((id, idx) => ({
      id,
      eventId,
      divisionId: divRrId,
      teamId: teamIds[idx]!,
      athleteId: null,
      groupName: null,
      seedNumber: idx + 1,
      status: EntryStatus.active,
      createdAt: now,
      updatedAt: now,
    }));

    matches = [];
    matchEntries = [];
    auditLogs = [];
    redisStore = new Map();

    const memberships: Array<
      EventMembership & { scorekeeperAssignments: Array<{ sportId: string }> }
    > = [
      {
        id: generateUuidV7(),
        eventId,
        userId: adminId,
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
        userId: tmId,
        role: EventRole.team_manager,
        teamId: teamIds[0]!,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [],
      },
    ];

    const txMock = {
      eventMembership: {
        findMany: jest.fn(({ where }: { where: { eventId: string; userId: string } }) =>
          Promise.resolve(
            memberships.filter(
              (m) => m.eventId === where.eventId && m.userId === where.userId && m.isActive,
            ),
          ),
        ),
      },
      venue: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) =>
          Promise.resolve(
            venues.find((v) => v.id === where.id && v.eventId === where.eventId) ?? null,
          ),
        ),
      },
      sport: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) =>
          Promise.resolve(where.id === sportId && where.eventId === eventId ? sport : null),
        ),
      },
      division: {
        findFirst: jest.fn(({ where }: { where: { id: string; eventId: string } }) => {
          const found = divisions.get(where.id);
          return Promise.resolve(found && found.eventId === where.eventId ? found : null);
        }),
      },
      entry: {
        findMany: jest.fn(
          ({ where }: { where: { eventId: string; divisionId: string; status?: EntryStatus } }) =>
            Promise.resolve(
              entries
                .filter(
                  (e) =>
                    e.eventId === where.eventId &&
                    e.divisionId === where.divisionId &&
                    (!where.status || e.status === where.status),
                )
                .map((e) => ({ ...e, team: teams.find((t) => t.id === e.teamId)! })),
            ),
        ),
        update: jest.fn(({ where, data }: { where: { id: string }; data: Partial<Entry> }) => {
          const idx = entries.findIndex((e) => e.id === where.id);
          if (idx >= 0) entries[idx] = { ...entries[idx]!, ...data };
          return Promise.resolve(entries[idx]);
        }),
      },
      match: {
        findMany: jest.fn(
          ({
            where,
          }: {
            where: {
              eventId: string;
              divisionId?: string | { not: string };
              startAt?: { not: null };
            };
          }) => {
            const filtered = matches.filter((m) => {
              if (m.eventId !== where.eventId) return false;
              if (typeof where.divisionId === 'string' && m.divisionId !== where.divisionId)
                return false;
              if (
                typeof where.divisionId === 'object' &&
                where.divisionId?.not &&
                m.divisionId === where.divisionId.not
              )
                return false;
              if (where.startAt?.not === null && m.startAt === null) return false;
              return true;
            });
            return Promise.resolve(
              filtered.map((m) => ({
                ...m,
                matchEntries: matchEntries
                  .filter((me) => me.matchId === m.id)
                  .map((me) => {
                    const entry = entries.find((e) => e.id === me.entryId)!;
                    return { ...me, entry };
                  }),
              })),
            );
          },
        ),
        create: jest.fn(({ data }: { data: Partial<Match> }) => {
          const ts = new Date();
          const row: Match = {
            id: data.id ?? generateUuidV7(),
            eventId: data.eventId!,
            divisionId: data.divisionId!,
            venueId: data.venueId ?? null,
            roundNumber: data.roundNumber!,
            matchNumber: data.matchNumber!,
            stage: data.stage ?? null,
            groupName: data.groupName ?? null,
            startAt: data.startAt ?? null,
            durationMinutes: data.durationMinutes ?? 60,
            scheduledEndAt: data.scheduledEndAt ?? null,
            status: data.status ?? MatchStatus.scheduled,
            isBye: data.isBye ?? false,
            nextMatchId: data.nextMatchId ?? null,
            nextSlot: data.nextSlot ?? null,
            loserNextMatchId: data.loserNextMatchId ?? null,
            loserNextSlot: data.loserNextSlot ?? null,
            resultStatus: data.resultStatus ?? ResultStatus.pending,
            obsOverlayToken: data.obsOverlayToken!,
            reportedBy: null,
            verifiedBy: null,
            verifiedAt: null,
            officializedAt: null,
            isUnlocked: false,
            unlockedBy: null,
            unlockedAt: null,
            version: 1,
            createdAt: ts,
            updatedAt: ts,
          };
          matches.push(row);
          return Promise.resolve(row);
        }),
        deleteMany: jest.fn(({ where }: { where: { id: { in: string[] } } }) => {
          const set = new Set(where.id.in);
          matches = matches.filter((m) => !set.has(m.id));
          return Promise.resolve({ count: set.size });
        }),
      },
      matchEntry: {
        create: jest.fn(({ data }: { data: Partial<MatchEntry> }) => {
          const ts = new Date();
          const row: MatchEntry = {
            id: generateUuidV7(),
            eventId: data.eventId!,
            matchId: data.matchId!,
            entryId: data.entryId!,
            slot: data.slot!,
            scoreNumeric: null,
            scoreDisplay: null,
            scoreDetail: null,
            outcome: null,
            rankPosition: null,
            version: 1,
            createdAt: ts,
            updatedAt: ts,
          };
          matchEntries.push(row);
          return Promise.resolve(row);
        }),
        deleteMany: jest.fn(({ where }: { where: { matchId: { in: string[] } } }) => {
          const set = new Set(where.matchId.in);
          matchEntries = matchEntries.filter((me) => !set.has(me.matchId));
          return Promise.resolve({ count: set.size });
        }),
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
          findUnique: jest.fn(({ where }: { where: { slug?: string; id?: string } }) =>
            Promise.resolve(
              where.slug === eventRow.slug || where.id === eventRow.id ? eventRow : null,
            ),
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
            }),
          ],
        }),
        DatabaseModule,
        RedisModule,
        AuditModule,
        IdempotencyModule,
        StorageModule,
        QueueModule,
        AuthModule,
        TenantContextModule,
        VenuesModule,
        SportsDivisionsModule,
        TeamsAthletesModule,
        MatchesScoringModule,
      ],
    })
      .overrideProvider(TenantPrismaService)
      .useValue(tenantPrismaMock)
      .overrideProvider(RedisService)
      .useValue(redisMock)
      .overrideProvider(StorageService)
      .useValue({})
      .overrideProvider(FileValidationService)
      .useValue({ validate: jest.fn() })
      .overrideProvider(QueueProducerService)
      .useValue({})
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalInterceptors(new RequestIdInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();

    jwtService = moduleRef.get(JwtService);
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
      isSuperAdmin: false,
      jti: generateUuidV7(),
      type: 'access',
      iatMs: Date.now(),
    };
    return jwtService.signAsync(payload, {
      secret: 'test-access-secret-1234567890-abcdef',
      expiresIn: '15m',
    });
  }

  describe('1. Auto-Scheduler Preview & Commit (FR-05.3)', () => {
    it('blocks non-admin roles (403) and rejects divisions with < 2 active entries (422)', async () => {
      const tmToken = await signToken(tmId);
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divRrId}/auto-schedule/preview`)
        .set('Authorization', `Bearer ${tmToken}`)
        .send({})
        .expect(403);

      const adminToken = await signToken(adminId);
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divEmptyId}/auto-schedule/preview`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({})
        .expect(422);
    });

    it('returns 422 INSUFFICIENT_SCHEDULE_SLOTS on preview when venue windows cannot fit all matches', async () => {
      const adminToken = await signToken(adminId);
      const res = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divRrId}/auto-schedule/preview`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          durationMinutes: 60,
          minRestMinutes: 30,
          venueWindows: [
            {
              venueId: venue1Id,
              startAt: '2026-12-15T09:00:00+07:00',
              endAt: '2026-12-15T10:00:00+07:00', // Only 1 slot for 6 matches
            },
          ],
        })
        .expect(422);

      expect(res.body.error.code).toBe('INSUFFICIENT_SCHEDULE_SLOTS');
      expect(matches).toHaveLength(0); // Dry-run did not mutate DB
    });

    it('previews dry-run cleanly, commits in ACID tx, enforces replaceExisting guards, and audits commit', async () => {
      const adminToken = await signToken(adminId);
      const validPayload = {
        durationMinutes: 60,
        minRestMinutes: 30,
        venueWindows: [
          {
            venueId: venue1Id,
            startAt: '2026-12-15T09:00:00+07:00',
            endAt: '2026-12-15T18:00:00+07:00',
          },
          {
            venueId: venue2Id,
            startAt: '2026-12-15T09:00:00+07:00',
            endAt: '2026-12-15T18:00:00+07:00',
          },
        ],
      };

      // Preview -> 200, 6 matches, 0 persisted
      const previewRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divRrId}/auto-schedule/preview`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload)
        .expect(200);
      expect(previewRes.body.totalMatches).toBe(6);
      expect(matches).toHaveLength(0);

      // Commit -> 201, 6 matches + 12 match_entries persisted
      const commitRes = await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divRrId}/auto-schedule/commit`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload)
        .expect(201);
      expect(commitRes.body.committed).toBe(true);
      expect(commitRes.body.createdMatchIds).toHaveLength(6);
      expect(matches).toHaveLength(6);
      expect(matchEntries).toHaveLength(12);
      expect(auditLogs.some((a) => a.action === 'MATCH_AUTO_SCHEDULE_COMMITTED')).toBe(true);

      // Second commit without replaceExisting -> 409
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divRrId}/auto-schedule/commit`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload)
        .expect(409);

      // Commit with replaceExisting=true while all unstarted -> succeeds (201)
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divRrId}/auto-schedule/commit`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPayload, replaceExisting: true })
        .expect(201);
      expect(matches).toHaveLength(6);

      // Once a match has started/finished, replaceExisting=true is blocked with 409
      matches[0]!.status = MatchStatus.finished;
      matches[0]!.resultStatus = ResultStatus.official;
      await request(app.getHttpServer())
        .post(`/api/v1/e/su-s31/divisions/${divRrId}/auto-schedule/commit`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPayload, replaceExisting: true })
        .expect(409);
    });
  });

  describe('2. Public & Tenant Division Standings with Redis Caching (FR-08.2, BR-003)', () => {
    it('computes live standings from verified/official matches, caches in Redis, and blocks private public reads', async () => {
      // Mark Match 0 slots as a verified 3-1 victory for slot 1 over slot 2
      const m0 = matches[0]!;
      m0.status = MatchStatus.finished;
      m0.resultStatus = ResultStatus.official;
      const m0Slots = matchEntries.filter((me) => me.matchId === m0.id);
      m0Slots[0]!.scoreNumeric = 3 as unknown as MatchEntry['scoreNumeric'];
      m0Slots[0]!.outcome = MatchOutcome.win;
      m0Slots[1]!.scoreNumeric = 1 as unknown as MatchEntry['scoreNumeric'];
      m0Slots[1]!.outcome = MatchOutcome.loss;

      redisStore.clear();

      // 1st public GET -> live computation (cached: false)
      const firstRes = await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-s31/divisions/${divRrId}/standings`)
        .expect(200);

      expect(firstRes.body.cached).toBe(false);
      expect(firstRes.body.groups).toHaveLength(1);
      const rows = firstRes.body.groups[0].rows;
      expect(rows[0].entryId).toBe(m0Slots[0]!.entryId);
      expect(rows[0].points).toBe(3);
      expect(rows[0].goalDifference).toBe(2);

      // 2nd public GET -> Redis hit (cached: true)
      const secondRes = await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-s31/divisions/${divRrId}/standings`)
        .expect(200);
      expect(secondRes.body.cached).toBe(true);

      // Tenant GET works even when event is private/draft, while public GET returns 404
      eventRow.isPublic = false;
      await request(app.getHttpServer())
        .get(`/api/v1/public/e/su-s31/divisions/${divRrId}/standings`)
        .expect(404);

      const tmToken = await signToken(tmId);
      await request(app.getHttpServer())
        .get(`/api/v1/e/su-s31/divisions/${divRrId}/standings`)
        .set('Authorization', `Bearer ${tmToken}`)
        .expect(200);

      eventRow.isPublic = true;
    });
  });
});
