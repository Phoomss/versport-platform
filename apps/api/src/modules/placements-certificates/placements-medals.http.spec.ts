import {
  ConflictException,
  type INestApplication,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  DivisionFormat,
  EntryStatus,
  EventRole,
  EventStatus,
  generateUuidV7,
  MatchStatus,
  MedalType,
  ResultStatus,
  ScoreType,
  ThirdPlaceRule,
  type Division,
  type Entry,
  type Event,
  type EventMembership,
  type Placement,
  type Team,
  type User,
} from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { RequestIdInterceptor } from '../../common/interceptors';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import { QueueModule } from '../../infrastructure/queue/queue.module';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { StorageModule } from '../../infrastructure/storage/storage.module';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import type { JwtAccessPayload } from '../auth/interfaces/auth.interfaces';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { computeOlympicMedalTally, validateDivisionPlacements } from './domain/medal-tally.domain';
import { PlacementsCertificatesModule } from './placements-certificates.module';

describe('Placements & Dynamic Olympic Medal Tally (FR-08.3, RULE-02, BR-004)', () => {
  describe('Pure Domain Calculator (medal-tally.domain)', () => {
    it('enforces rank <-> medalType mapping and single vs shared 3rd place rules', () => {
      // Valid shared 3rd place (2 bronze)
      expect(() =>
        validateDivisionPlacements(ThirdPlaceRule.shared, [
          { entryId: 'e1', rank: 1, medalType: MedalType.gold, points: 10 },
          { entryId: 'e2', rank: 2, medalType: MedalType.silver, points: 7 },
          { entryId: 'e3', rank: 3, medalType: MedalType.bronze, points: 5 },
          { entryId: 'e4', rank: 3, medalType: MedalType.bronze, points: 5 },
        ]),
      ).not.toThrow();

      // Single 3rd place rejects 2 bronze medalists
      expect(() =>
        validateDivisionPlacements(ThirdPlaceRule.single, [
          { entryId: 'e1', rank: 1, medalType: MedalType.gold, points: 10 },
          { entryId: 'e2', rank: 2, medalType: MedalType.silver, points: 7 },
          { entryId: 'e3', rank: 3, medalType: MedalType.bronze, points: 5 },
          { entryId: 'e4', rank: 3, medalType: MedalType.bronze, points: 5 },
        ]),
      ).toThrow(UnprocessableEntityException);

      // Rank/medal mismatch rejected
      expect(() =>
        validateDivisionPlacements(ThirdPlaceRule.single, [
          { entryId: 'e1', rank: 1, medalType: MedalType.silver, points: 10 },
        ]),
      ).toThrow(UnprocessableEntityException);

      // Duplicate entryId rejected 409
      expect(() =>
        validateDivisionPlacements(ThirdPlaceRule.single, [
          { entryId: 'e1', rank: 1, medalType: MedalType.gold, points: 10 },
          { entryId: 'e1', rank: 2, medalType: MedalType.silver, points: 7 },
        ]),
      ).toThrow(ConflictException);
    });

    it('sorts medal tally strictly by Olympic order (Gold -> Silver -> Bronze -> Points) with shared ranks', () => {
      const teams = [
        { id: 'tA', name: 'Team A', shortName: 'A', colorHex: '#111111', logoUrl: null },
        { id: 'tB', name: 'Team B', shortName: 'B', colorHex: '#222222', logoUrl: null },
        { id: 'tC', name: 'Team C', shortName: 'C', colorHex: '#333333', logoUrl: null },
        { id: 'tD', name: 'Team D', shortName: 'D', colorHex: '#444444', logoUrl: null },
      ];

      // Team B has 1 Gold (0 Silver); Team A has 0 Gold (3 Silvers) -> Team B MUST rank #1!
      // Team C and Team D have identical 0G/0S/1B/5pts -> both share rank #3!
      const standings = computeOlympicMedalTally(teams, [
        { teamId: 'tA', medalType: MedalType.silver, points: 7 },
        { teamId: 'tA', medalType: MedalType.silver, points: 7 },
        { teamId: 'tA', medalType: MedalType.silver, points: 7 },
        { teamId: 'tB', medalType: MedalType.gold, points: 10 },
        { teamId: 'tC', medalType: MedalType.bronze, points: 5 },
        { teamId: 'tD', medalType: MedalType.bronze, points: 5 },
      ]);

      expect(standings.map((r) => [r.teamId, r.rank, r.gold, r.silver, r.bronze])).toEqual([
        ['tB', 1, 1, 0, 0],
        ['tA', 2, 0, 3, 0],
        ['tC', 3, 0, 0, 1],
        ['tD', 3, 0, 0, 1],
      ]);
    });
  });

  describe('HTTP Integration (Tenant & Public Endpoints + Redis Cache)', () => {
    let app: INestApplication;
    let jwtService: JwtService;

    const eventId = generateUuidV7();
    const eventAdminId = generateUuidV7();
    const teamManagerId = generateUuidV7();
    const sportId = generateUuidV7();
    const divSharedId = generateUuidV7();
    const divSingleId = generateUuidV7();
    const team1Id = generateUuidV7();
    const team2Id = generateUuidV7();
    const team3Id = generateUuidV7();
    const team4Id = generateUuidV7();
    const entry1Id = generateUuidV7();
    const entry2Id = generateUuidV7();
    const entry3Id = generateUuidV7();
    const entry4Id = generateUuidV7();
    const singleEntry1Id = generateUuidV7();
    const singleEntry2Id = generateUuidV7();

    let placements: Placement[];
    let unofficialMatchCountByDiv: Map<string, number>;
    let totalMatchCountByDiv: Map<string, number>;
    let redisCache: Map<string, string>;
    let usersById: Map<string, User>;

    beforeAll(async () => {
      placements = [];
      unofficialMatchCountByDiv = new Map();
      totalMatchCountByDiv = new Map();
      redisCache = new Map();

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
        [eventAdminId, makeUser(eventAdminId, 'admin-a')],
        [teamManagerId, makeUser(teamManagerId, 'tm-a')],
      ]);

      const eventRow: Event = {
        id: eventId,
        slug: 'event-a',
        institutionName: 'SU',
        name: 'Event A',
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
        timezone: 'Asia/Bangkok',
        registrationOpenAt: null,
        registrationCloseAt: null,
        approvedBy: null,
        approvedAt: null,
        clonedFromEventId: null,
        createdAt: now,
        updatedAt: now,
      };

      const divisionsById = new Map<string, Division>([
        [
          divSharedId,
          {
            id: divSharedId,
            eventId,
            sportId,
            name: 'Badminton Shared 3rd',
            format: DivisionFormat.knockout,
            thirdPlaceRule: ThirdPlaceRule.shared,
            scoreType: ScoreType.sets,
            tieBreakerRules: { schema_version: 1, criteria: ['points'] },
            scoringConfig: null,
            qualificationConfig: null,
            createdAt: now,
            updatedAt: now,
          },
        ],
        [
          divSingleId,
          {
            id: divSingleId,
            eventId,
            sportId,
            name: 'Football Single 3rd',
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

      const teams: Team[] = [
        {
          id: team1Id,
          eventId,
          name: 'Science',
          shortName: 'SCI',
          colorHex: '#1D4ED8',
          logoUrl: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: team2Id,
          eventId,
          name: 'Engineering',
          shortName: 'ENG',
          colorHex: '#DC2626',
          logoUrl: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: team3Id,
          eventId,
          name: 'Arts',
          shortName: 'ART',
          colorHex: '#16A34A',
          logoUrl: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: team4Id,
          eventId,
          name: 'Pharmacy',
          shortName: 'PHA',
          colorHex: '#9333EA',
          logoUrl: null,
          createdAt: now,
          updatedAt: now,
        },
      ];

      const teamsById = new Map(teams.map((t) => [t.id, t]));

      const entries: Entry[] = [
        {
          id: entry1Id,
          eventId,
          divisionId: divSharedId,
          teamId: team1Id,
          athleteId: null,
          groupName: null,
          seedNumber: 1,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: entry2Id,
          eventId,
          divisionId: divSharedId,
          teamId: team2Id,
          athleteId: null,
          groupName: null,
          seedNumber: 2,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: entry3Id,
          eventId,
          divisionId: divSharedId,
          teamId: team3Id,
          athleteId: null,
          groupName: null,
          seedNumber: 3,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: entry4Id,
          eventId,
          divisionId: divSharedId,
          teamId: team4Id,
          athleteId: null,
          groupName: null,
          seedNumber: 4,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: singleEntry1Id,
          eventId,
          divisionId: divSingleId,
          teamId: team2Id,
          athleteId: null,
          groupName: null,
          seedNumber: 1,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: singleEntry2Id,
          eventId,
          divisionId: divSingleId,
          teamId: team1Id,
          athleteId: null,
          groupName: null,
          seedNumber: 2,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
      ];
      const entriesById = new Map(entries.map((e) => [e.id, e]));

      const memberships: Array<EventMembership & { scorekeeperAssignments: [] }> = [
        {
          id: generateUuidV7(),
          userId: eventAdminId,
          eventId,
          role: EventRole.event_admin,
          teamId: null,
          isActive: true,
          createdAt: now,
          updatedAt: now,
          scorekeeperAssignments: [],
        },
        {
          id: generateUuidV7(),
          userId: teamManagerId,
          eventId,
          role: EventRole.team_manager,
          teamId: team1Id,
          isActive: true,
          createdAt: now,
          updatedAt: now,
          scorekeeperAssignments: [],
        },
      ];

      const mockPrisma = {
        platform: {
          user: {
            findUnique: jest.fn(async ({ where }: { where: { id?: string } }) =>
              where.id ? (usersById.get(where.id) ?? null) : null,
            ),
          },
          event: {
            findUnique: jest.fn(async ({ where }: { where: { slug?: string } }) =>
              where.slug === 'event-a' ? eventRow : null,
            ),
          },
        },
        withTenant: jest.fn(
          async (scopedEventId: string, fn: (tx: unknown) => Promise<unknown>) => {
            const tx = {
              eventMembership: {
                findMany: jest.fn(async ({ where }: { where: { userId?: string } }) =>
                  memberships.filter(
                    (m) =>
                      m.eventId === scopedEventId &&
                      (!where.userId || m.userId === where.userId) &&
                      m.isActive,
                  ),
                ),
              },
              division: {
                findFirst: jest.fn(async ({ where }: { where: { id?: string } }) =>
                  where.id ? (divisionsById.get(where.id) ?? null) : null,
                ),
              },
              team: {
                findMany: jest.fn(async () => teams.filter((t) => t.eventId === scopedEventId)),
              },
              entry: {
                findFirst: jest.fn(
                  async ({ where }: { where: { id?: string; divisionId?: string } }) => {
                    const found = where.id ? entriesById.get(where.id) : null;
                    if (!found || found.eventId !== scopedEventId) return null;
                    if (where.divisionId && found.divisionId !== where.divisionId) return null;
                    return found;
                  },
                ),
              },
              match: {
                count: jest.fn(
                  async ({
                    where,
                  }: {
                    where: {
                      divisionId: string;
                      status?: { not: MatchStatus };
                      resultStatus?: { not: ResultStatus };
                    };
                  }) => {
                    if (where.resultStatus?.not === ResultStatus.official) {
                      return unofficialMatchCountByDiv.get(where.divisionId) ?? 0;
                    }
                    return totalMatchCountByDiv.get(where.divisionId) ?? 0;
                  },
                ),
              },
              certificate: {
                count: jest.fn(async () => 0),
              },
              placement: {
                findMany: jest.fn(async ({ where = {} }: { where?: { divisionId?: string } }) =>
                  placements
                    .filter(
                      (p) =>
                        p.eventId === scopedEventId &&
                        (!where.divisionId || p.divisionId === where.divisionId),
                    )
                    .sort((a, b) => a.rank - b.rank)
                    .map((p) => {
                      const entry = entriesById.get(p.entryId)!;
                      return {
                        ...p,
                        entry: { ...entry, team: teamsById.get(entry.teamId)! },
                      };
                    }),
                ),
                create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
                  const row: Placement = {
                    id: generateUuidV7(),
                    eventId: scopedEventId,
                    divisionId: data.divisionId as string,
                    entryId: data.entryId as string,
                    rank: data.rank as number,
                    medalType: data.medalType as MedalType,
                    points: (data.points as number) ?? 0,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                  };
                  placements.push(row);
                  return row;
                }),
                update: jest.fn(
                  async ({
                    where,
                    data,
                  }: {
                    where: { id: string };
                    data: Record<string, unknown>;
                  }) => {
                    const idx = placements.findIndex((p) => p.id === where.id);
                    if (idx < 0) throw new Error('Placement not found');
                    placements[idx] = {
                      ...placements[idx]!,
                      ...data,
                      updatedAt: new Date(),
                    } as Placement;
                    return placements[idx]!;
                  },
                ),
                deleteMany: jest.fn(async ({ where }: { where: { id: { in: string[] } } }) => {
                  const set = new Set(where.id.in);
                  const before = placements.length;
                  placements = placements.filter((p) => !set.has(p.id));
                  return { count: before - placements.length };
                }),
              },
              auditLog: {
                create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => ({
                  id: generateUuidV7(),
                  ...data,
                })),
              },
            };
            return fn(tx);
          },
        ),
        ping: jest.fn(async () => true),
      };

      const mockRedis = {
        get: jest.fn(async (key: string) => redisCache.get(key) ?? null),
        set: jest.fn(async (key: string, value: string) => {
          redisCache.set(key, value);
          return 'OK';
        }),
        del: jest.fn(async (...keys: string[]) => {
          let count = 0;
          for (const k of keys) {
            if (redisCache.delete(k)) count += 1;
          }
          return count;
        }),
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
          StorageModule,
          QueueModule,
          TenantContextModule,
          AuthModule,
          AuditModule,
          VenuesModule,
          SportsDivisionsModule,
          PlacementsCertificatesModule,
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

      jwtService = moduleRef.get(JwtService);
    });

    afterAll(async () => {
      await app.close();
    });

    beforeEach(() => {
      placements.length = 0;
      unofficialMatchCountByDiv.clear();
      totalMatchCountByDiv.clear();
      redisCache.clear();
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

    it('records shared 3rd place placements only after official results, computes Olympic medals with Redis cache + invalidation', async () => {
      const eaToken = await signTokenFor(eventAdminId);
      const tmToken = await signTokenFor(teamManagerId);

      // Team Manager forbidden from writing placements (403)
      await request(app.getHttpServer())
        .put(`/api/v1/e/event-a/divisions/${divSharedId}/placements`)
        .set('Authorization', `Bearer ${tmToken}`)
        .send({
          placements: [{ entryId: entry1Id, rank: 1, medalType: 'gold', points: 10 }],
        })
        .expect(403);

      // Division with non-official matches blocked (409 INVALID_STATE_TRANSITION)
      totalMatchCountByDiv.set(divSharedId, 3);
      unofficialMatchCountByDiv.set(divSharedId, 1);

      const unoffRes = await request(app.getHttpServer())
        .put(`/api/v1/e/event-a/divisions/${divSharedId}/placements`)
        .set('Authorization', `Bearer ${eaToken}`)
        .send({
          placements: [{ entryId: entry1Id, rank: 1, medalType: 'gold', points: 10 }],
        })
        .expect(409);
      expect(unoffRes.body.error.code).toBe(ERROR_CODES.INVALID_STATE_TRANSITION);

      // Once all matches are official -> record Gold, Silver, and 2 Shared Bronze
      unofficialMatchCountByDiv.set(divSharedId, 0);
      const savedShared = await request(app.getHttpServer())
        .put(`/api/v1/e/event-a/divisions/${divSharedId}/placements`)
        .set('Authorization', `Bearer ${eaToken}`)
        .send({
          placements: [
            { entryId: entry1Id, rank: 1, medalType: 'gold', points: 10 },
            { entryId: entry2Id, rank: 2, medalType: 'silver', points: 7 },
            { entryId: entry3Id, rank: 3, medalType: 'bronze', points: 5 },
            { entryId: entry4Id, rank: 3, medalType: 'bronze', points: 5 },
          ],
        })
        .expect(200);
      expect(savedShared.body).toHaveLength(4);

      // Public Medal Tally first call -> cached=false (computed live & populated Redis)
      const firstMedals = await request(app.getHttpServer())
        .get('/api/v1/public/e/event-a/medals')
        .expect(200);
      expect(firstMedals.body.cached).toBe(false);
      expect(firstMedals.body.standings[0]).toMatchObject({
        teamId: team1Id,
        rank: 1,
        gold: 1,
        silver: 0,
        bronze: 0,
      });

      // Second call hits Redis cache -> cached=true
      const secondMedals = await request(app.getHttpServer())
        .get('/api/v1/public/e/event-a/medals')
        .expect(200);
      expect(secondMedals.body.cached).toBe(true);

      // Record second division (team2 wins Gold -> now team2 has 1G/1S, beats team1 1G/1S? Give team1 Silver -> team2 & team1 both 1G/1S)
      totalMatchCountByDiv.set(divSingleId, 2);
      unofficialMatchCountByDiv.set(divSingleId, 0);
      await request(app.getHttpServer())
        .put(`/api/v1/e/event-a/divisions/${divSingleId}/placements`)
        .set('Authorization', `Bearer ${eaToken}`)
        .send({
          placements: [
            { entryId: singleEntry1Id, rank: 1, medalType: 'gold', points: 15 },
            { entryId: singleEntry2Id, rank: 2, medalType: 'silver', points: 7 },
          ],
        })
        .expect(200);

      // Cache was invalidated -> fresh calculation puts team2 #1 (1G/1S/22pts > team1 1G/1S/17pts)
      const afterSecond = await request(app.getHttpServer())
        .get('/api/v1/public/e/event-a/medals')
        .expect(200);
      expect(afterSecond.body.cached).toBe(false);
      expect(afterSecond.body.standings[0]).toMatchObject({
        teamId: team2Id,
        rank: 1,
        gold: 1,
        silver: 1,
        totalPoints: 22,
      });
      expect(afterSecond.body.standings[1]).toMatchObject({
        teamId: team1Id,
        rank: 2,
        gold: 1,
        silver: 1,
        totalPoints: 17,
      });

      // Public division placements & Tenant endpoints work cleanly
      const pubDiv = await request(app.getHttpServer())
        .get(`/api/v1/public/e/event-a/divisions/${divSharedId}/placements`)
        .expect(200);
      expect(pubDiv.body).toHaveLength(4);

      const tenantMedals = await request(app.getHttpServer())
        .get('/api/v1/e/event-a/medals')
        .set('Authorization', `Bearer ${tmToken}`)
        .expect(200);
      expect(tenantMedals.body.standings).toHaveLength(4);

      await request(app.getHttpServer())
        .get(`/api/v1/e/event-a/divisions/${divSharedId}/placements`)
        .set('Authorization', `Bearer ${tmToken}`)
        .expect(200);
    });
  });
});
