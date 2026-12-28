import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  CertificateStatus,
  DivisionFormat,
  EntryStatus,
  EventRole,
  EventStatus,
  generateUuidV7,
  MatchOutcome,
  MatchStatus,
  MedalType,
  ResultStatus,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
  type Certificate,
  type Division,
  type Entry,
  type Event,
  type EventMembership,
  type Match,
  type MatchEntry,
  type Placement,
  type Sport,
  type Team,
  type User,
  type Venue,
} from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { IdempotencyModule } from '../../common/idempotency/idempotency.module';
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
import { MatchesScoringModule } from './matches-scoring.module';

describe('MatchesScoringModule HTTP Integration (FR-05.2, FR-06.2, FR-08.1, FR-14.2, FR-15.1, FR-15.2)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let redisDelSpy: jest.Mock;
  let divisionFormat: DivisionFormat;

  const eventId = generateUuidV7();
  const eventAdminId = generateUuidV7();
  const assignedSkId = generateUuidV7();
  const otherSportSkId = generateUuidV7();
  const venueId = generateUuidV7();
  const sportId = generateUuidV7();
  const otherSportId = generateUuidV7();
  const divisionId = generateUuidV7();
  const team1Id = generateUuidV7();
  const team2Id = generateUuidV7();
  const team3Id = generateUuidV7();
  const entry1Id = generateUuidV7();
  const entry2Id = generateUuidV7();
  const entry3Id = generateUuidV7();

  let matches: Match[];
  let matchEntries: MatchEntry[];
  let placements: Placement[];
  let certificates: Certificate[];
  let openDisputeMatchIds: Set<string>;
  let idempotencyStore: Map<string, Record<string, unknown>>;
  let auditLogs: Array<Record<string, unknown>>;
  let usersById: Map<string, User>;

  beforeAll(async () => {
    matches = [];
    matchEntries = [];
    placements = [];
    certificates = [];
    openDisputeMatchIds = new Set();
    idempotencyStore = new Map();
    auditLogs = [];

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
      [assignedSkId, makeUser(assignedSkId, 'sk-football')],
      [otherSportSkId, makeUser(otherSportSkId, 'sk-other')],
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

    const venueRow: Venue = {
      id: venueId,
      eventId,
      name: 'Main Stadium',
      locationNote: null,
      mapLat: null,
      mapLng: null,
      mapImageUrl: null,
      qrCodeToken: 'venue-qr-1',
      createdAt: now,
      updatedAt: now,
    };

    const sportRow: Sport = {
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
      defaultVenueId: venueId,
      contactInfo: null,
      minAthletesPerTeam: 11,
      maxAthletesPerTeam: 20,
      defaultMatchDurationMin: 60,
      isActive: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const divisionRow: Division = {
      id: divisionId,
      eventId,
      sportId,
      name: 'Men Knockout',
      get format() {
        return divisionFormat;
      },
      thirdPlaceRule: ThirdPlaceRule.single,
      scoreType: ScoreType.points,
      tieBreakerRules: { schema_version: 1, criteria: ['points'] },
      scoringConfig: { schema_version: 1, walkover_win_score: 3, walkover_loss_score: 0 },
      qualificationConfig: null,
      createdAt: now,
      updatedAt: now,
    };

    const teamsById = new Map<string, Team>([
      [
        team1Id,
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
      ],
      [
        team2Id,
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
      ],
      [
        team3Id,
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
      ],
    ]);

    const entriesById = new Map<string, Entry>([
      [
        entry1Id,
        {
          id: entry1Id,
          eventId,
          divisionId,
          teamId: team1Id,
          athleteId: null,
          groupName: null,
          seedNumber: 1,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        entry2Id,
        {
          id: entry2Id,
          eventId,
          divisionId,
          teamId: team2Id,
          athleteId: null,
          groupName: null,
          seedNumber: 2,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
      ],
      [
        entry3Id,
        {
          id: entry3Id,
          eventId,
          divisionId,
          teamId: team3Id,
          athleteId: null,
          groupName: null,
          seedNumber: 3,
          status: EntryStatus.active,
          createdAt: now,
          updatedAt: now,
        },
      ],
    ]);

    const memberships: Array<
      EventMembership & { scorekeeperAssignments: Array<{ sportId: string }> }
    > = [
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
        userId: assignedSkId,
        eventId,
        role: EventRole.scorekeeper,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [{ sportId }],
      },
      {
        id: generateUuidV7(),
        userId: otherSportSkId,
        eventId,
        role: EventRole.scorekeeper,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        scorekeeperAssignments: [{ sportId: otherSportId }],
      },
    ];

    const hydrateMatch = (m: Match) => ({
      ...m,
      division: divisionRow,
      nextMatch: m.nextMatchId
        ? (() => {
            const nm = matches.find((item) => item.id === m.nextMatchId);
            return nm ? { status: nm.status } : null;
          })()
        : null,
      loserNextMatch: m.loserNextMatchId
        ? (() => {
            const lm = matches.find((item) => item.id === m.loserNextMatchId);
            return lm ? { status: lm.status } : null;
          })()
        : null,
      matchEntries: matchEntries
        .filter((me) => me.matchId === m.id)
        .sort((a, b) => a.slot - b.slot)
        .map((me) => {
          const entry = entriesById.get(me.entryId)!;
          return {
            ...me,
            entry: {
              ...entry,
              team: teamsById.get(entry.teamId)!,
            },
          };
        }),
    });

    const idempotencyKeyMock = {
      findUnique: jest.fn(
        async ({
          where,
        }: {
          where: { userId_clientRequestId: { userId: string; clientRequestId: string } };
        }) => {
          const k = `${where.userId_clientRequestId.userId}::${where.userId_clientRequestId.clientRequestId}`;
          return idempotencyStore.get(k) ?? null;
        },
      ),
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const k = `${data.userId as string}::${data.clientRequestId as string}`;
        const row = { id: generateUuidV7(), ...data };
        idempotencyStore.set(k, row);
        return row;
      }),
      update: jest.fn(
        async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          for (const [k, row] of idempotencyStore.entries()) {
            if (row.id === where.id) {
              const updated = { ...row, ...data };
              idempotencyStore.set(k, updated);
              return updated;
            }
          }
          throw new Error('Not found');
        },
      ),
      delete: jest.fn(async ({ where }: { where: { id: string } }) => {
        for (const [k, row] of idempotencyStore.entries()) {
          if (row.id === where.id) {
            idempotencyStore.delete(k);
            return row;
          }
        }
        return null;
      }),
    };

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
        idempotencyKey: idempotencyKeyMock,
      },
      withTenant: jest.fn(async (scopedEventId: string, fn: (tx: unknown) => Promise<unknown>) => {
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
          venue: {
            findFirst: jest.fn(async ({ where }: { where: { id?: string } }) =>
              where.id === venueId && scopedEventId === eventId ? venueRow : null,
            ),
          },
          sport: {
            findFirst: jest.fn(async ({ where }: { where: { id?: string } }) =>
              where.id === sportId && scopedEventId === eventId
                ? { ...sportRow, divisions: [divisionRow] }
                : null,
            ),
          },
          division: {
            findFirst: jest.fn(async ({ where }: { where: { id?: string } }) =>
              where.id === divisionId && scopedEventId === eventId ? divisionRow : null,
            ),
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
            findMany: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) =>
              matches
                .filter((m) => {
                  if (m.eventId !== scopedEventId) return false;
                  if (where.divisionId && m.divisionId !== where.divisionId) return false;
                  if (where.venueId && m.venueId !== where.venueId) return false;
                  if (typeof where.status === 'string' && m.status !== where.status) return false;
                  if (
                    where.status &&
                    typeof where.status === 'object' &&
                    'notIn' in where.status &&
                    (where.status as { notIn: MatchStatus[] }).notIn.includes(m.status)
                  ) {
                    return false;
                  }
                  if (
                    where.startAt &&
                    typeof where.startAt === 'object' &&
                    'not' in where.startAt
                  ) {
                    if (m.startAt === null) return false;
                  }
                  return true;
                })
                .map(hydrateMatch),
            ),
            findFirst: jest.fn(async ({ where }: { where: { id?: string } }) => {
              const found = matches.find(
                (m) => m.eventId === scopedEventId && (!where.id || m.id === where.id),
              );
              return found ? hydrateMatch(found) : null;
            }),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Match = {
                id: generateUuidV7(),
                eventId: scopedEventId,
                divisionId: data.divisionId as string,
                venueId: (data.venueId as string | null) ?? null,
                roundNumber: data.roundNumber as number,
                matchNumber: data.matchNumber as number,
                stage: (data.stage as string | null) ?? null,
                groupName: (data.groupName as string | null) ?? null,
                startAt: (data.startAt as Date | null) ?? null,
                durationMinutes: (data.durationMinutes as number) ?? 60,
                scheduledEndAt: (data.scheduledEndAt as Date | null) ?? null,
                status: (data.status as MatchStatus) ?? MatchStatus.scheduled,
                isBye: (data.isBye as boolean) ?? false,
                nextMatchId: (data.nextMatchId as string | null) ?? null,
                nextSlot: (data.nextSlot as number | null) ?? null,
                loserNextMatchId: (data.loserNextMatchId as string | null) ?? null,
                loserNextSlot: (data.loserNextSlot as number | null) ?? null,
                resultStatus: (data.resultStatus as ResultStatus) ?? ResultStatus.pending,
                obsOverlayToken: data.obsOverlayToken as string,
                reportedBy: null,
                verifiedBy: null,
                verifiedAt: null,
                officializedAt: null,
                isUnlocked: false,
                unlockedBy: null,
                unlockedAt: null,
                version: 1,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              matches.push(row);
              return row;
            }),
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = matches.findIndex((m) => m.id === where.id);
                if (idx < 0) throw new Error('Match not found');
                const current = matches[idx]!;
                const nextData = { ...data };
                if (
                  nextData.version &&
                  typeof nextData.version === 'object' &&
                  'increment' in nextData.version
                ) {
                  nextData.version =
                    current.version + (nextData.version as { increment: number }).increment;
                }
                matches[idx] = { ...current, ...nextData, updatedAt: new Date() } as Match;
                return matches[idx]!;
              },
            ),
          },
          matchEntry: {
            findFirst: jest.fn(
              async ({ where }: { where: { matchId?: string; slot?: number } }) =>
                matchEntries.find(
                  (me) =>
                    me.eventId === scopedEventId &&
                    me.matchId === where.matchId &&
                    me.slot === where.slot,
                ) ?? null,
            ),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: MatchEntry = {
                id: generateUuidV7(),
                eventId: scopedEventId,
                matchId: data.matchId as string,
                entryId: data.entryId as string,
                slot: data.slot as number,
                scoreNumeric: (data.scoreNumeric as MatchEntry['scoreNumeric']) ?? null,
                scoreDisplay: (data.scoreDisplay as string | null) ?? null,
                scoreDetail: (data.scoreDetail as MatchEntry['scoreDetail']) ?? null,
                outcome: (data.outcome as MatchOutcome | null) ?? null,
                rankPosition: (data.rankPosition as number | null) ?? null,
                version: 1,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              matchEntries.push(row);
              return row;
            }),
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = matchEntries.findIndex((me) => me.id === where.id);
                if (idx < 0) throw new Error('MatchEntry not found');
                matchEntries[idx] = {
                  ...matchEntries[idx]!,
                  ...data,
                  updatedAt: new Date(),
                } as MatchEntry;
                return matchEntries[idx]!;
              },
            ),
            deleteMany: jest.fn(async ({ where }: { where: { matchId: string } }) => {
              const before = matchEntries.length;
              matchEntries = matchEntries.filter((me) => me.matchId !== where.matchId);
              return { count: before - matchEntries.length };
            }),
          },
          dispute: {
            count: jest.fn(async ({ where }: { where: { matchId: string } }) =>
              openDisputeMatchIds.has(where.matchId) ? 1 : 0,
            ),
          },
          placement: {
            findMany: jest.fn(async ({ where }: { where: { divisionId: string } }) =>
              placements.filter(
                (p) => p.eventId === scopedEventId && p.divisionId === where.divisionId,
              ),
            ),
            deleteMany: jest.fn(async ({ where }: { where: { id: { in: string[] } } }) => {
              const set = new Set(where.id.in);
              const before = placements.length;
              placements = placements.filter((p) => !set.has(p.id));
              return { count: before - placements.length };
            }),
          },
          certificate: {
            findMany: jest.fn(
              async ({
                where,
              }: {
                where: { placementId: { in: string[] }; status: CertificateStatus };
              }) => {
                const pSet = new Set(where.placementId.in);
                return certificates.filter(
                  (c) =>
                    c.eventId === scopedEventId &&
                    pSet.has(c.placementId) &&
                    c.status === where.status,
                );
              },
            ),
            updateMany: jest.fn(
              async ({
                where,
                data,
              }: {
                where: { id: { in: string[] } };
                data: Record<string, unknown>;
              }) => {
                const set = new Set(where.id.in);
                let count = 0;
                certificates = certificates.map((c) => {
                  if (set.has(c.id)) {
                    count += 1;
                    return { ...c, ...data } as Certificate;
                  }
                  return c;
                });
                return { count };
              },
            ),
          },
          auditLog: {
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              auditLogs.push(data);
              return { id: generateUuidV7(), ...data };
            }),
          },
          idempotencyKey: idempotencyKeyMock,
        };
        return fn(tx);
      }),
      ping: jest.fn(async () => true),
    };

    redisDelSpy = jest.fn(async () => 1);
    const mockRedis = {
      get: jest.fn(async () => null),
      set: jest.fn(async () => 'OK'),
      del: redisDelSpy,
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
        IdempotencyModule,
        TenantContextModule,
        AuthModule,
        AuditModule,
        VenuesModule,
        SportsDivisionsModule,
        MatchesScoringModule,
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
    divisionFormat = DivisionFormat.knockout;
    matches.length = 0;
    matchEntries.length = 0;
    placements.length = 0;
    certificates.length = 0;
    openDisputeMatchIds.clear();
    idempotencyStore.clear();
    auditLogs.length = 0;
    redisDelSpy.mockClear();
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

  it('requires all ranked entries and publishes tied ranks with decimal scores', async () => {
    divisionFormat = DivisionFormat.ranking;
    const token = await signTokenFor(eventAdminId);
    const entries = [entry1Id, entry2Id, entry3Id];
    const created = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${token}`)
      .send({
        divisionId,
        roundNumber: 1,
        matchNumber: 1,
        entries: entries.map((entryId, index) => ({ entryId, slot: index + 1 })),
      })
      .expect(201);

    const path = `/api/v1/e/event-a/matches/${created.body.id}`;
    const scores = entries.map((entryId, index) => ({
      entryId,
      scoreNumeric: index < 2 ? 98.125 : 0,
    }));
    for (const invalid of [
      scores.slice(0, 2),
      [scores[0], scores[0], scores[2]],
      [{ ...scores[0], scoreNumeric: 98.1256 }, ...scores.slice(1)],
    ]) {
      await request(app.getHttpServer())
        .post(`${path}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ version: created.body.version, entries: invalid })
        .expect(422);
    }
    const submitted = await request(app.getHttpServer())
      .post(`${path}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ version: created.body.version, entries: scores })
      .expect(200);
    expect(
      submitted.body.entries.map(({ rankPosition }: { rankPosition: number }) => rankPosition),
    ).toEqual([1, 1, 3]);

    const verified = await request(app.getHttpServer())
      .post(`${path}/verify`)
      .set('Authorization', `Bearer ${token}`)
      .send({ version: submitted.body.version, note: 'Reviewed ranking scores' })
      .expect(200);
    await request(app.getHttpServer())
      .post(`${path}/officialize`)
      .set('Authorization', `Bearer ${token}`)
      .send({ version: verified.body.version })
      .expect(200)
      .expect(({ body }) => expect(body.resultStatus).toBe('official'));
  });

  it('runs end-to-end bracket creation, conflict check, 6-state scoring, ACID auto-advance, and Controlled Unlock Cascade (T05a, T07, T10)', async () => {
    const eaToken = await signTokenFor(eventAdminId);
    const skToken = await signTokenFor(assignedSkId);
    const wrongSkToken = await signTokenFor(otherSportSkId);

    // 1. Create Final & 3rd-Place matches
    const finalRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        venueId,
        roundNumber: 2,
        matchNumber: 2,
        stage: 'final',
        startAt: '2026-12-10T14:00:00Z',
        durationMinutes: 60,
      })
      .expect(201);
    const finalId = finalRes.body.id as string;

    const thirdRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        venueId,
        roundNumber: 2,
        matchNumber: 1,
        stage: 'third_place',
        startAt: '2026-12-10T12:00:00Z',
        durationMinutes: 60,
      })
      .expect(201);
    const thirdId = thirdRes.body.id as string;

    // 2. Create Semi-Final linked to Final (winner) and 3rd Place (loser)
    const sfRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        venueId,
        roundNumber: 1,
        matchNumber: 1,
        stage: 'semifinal',
        startAt: '2026-12-10T09:00:00Z',
        durationMinutes: 60,
        nextMatchId: finalId,
        nextSlot: 1,
        loserNextMatchId: thirdId,
        loserNextSlot: 1,
        entries: [
          { entryId: entry1Id, slot: 1 },
          { entryId: entry2Id, slot: 2 },
        ],
      })
      .expect(201);
    const sfId = sfRes.body.id as string;

    // Cycle detection rejects Final -> SF (422)
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/matches/${finalId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ nextMatchId: sfId, nextSlot: 1 })
      .expect(422);

    // Schedule Conflict Detection (same venue at 09:30 -> 409 CONFLICT_SCHEDULE)
    const conflictRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        venueId,
        roundNumber: 1,
        matchNumber: 2,
        startAt: '2026-12-10T09:30:00Z',
        durationMinutes: 60,
        entries: [{ entryId: entry3Id, slot: 1 }],
      })
      .expect(409);
    expect(conflictRes.body.error.code).toBe(ERROR_CODES.CONFLICT_SCHEDULE);

    // Bye match auto-advances entry3 to Final slot 2 immediately (FR-14.2)
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        roundNumber: 1,
        matchNumber: 2,
        isBye: true,
        nextMatchId: finalId,
        nextSlot: 2,
        entries: [{ entryId: entry3Id, slot: 1 }],
      })
      .expect(201);

    const read = await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/matches/${sfId}`)
      .set('Authorization', `Bearer ${skToken}`)
      .expect(200);
    expect(read.body).not.toHaveProperty('obsOverlayToken');
    const list = await request(app.getHttpServer())
      .get('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${skToken}`)
      .expect(200);
    expect(list.text.includes('obsOverlayToken')).toBe(false);

    // 3. Unassigned Sport Scorekeeper rejected 403
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/matches/${sfId}/score`)
      .set('Authorization', `Bearer ${wrongSkToken}`)
      .send({
        version: 1,
        entries: [
          { entryId: entry1Id, scoreNumeric: 1 },
          { entryId: entry2Id, scoreNumeric: 0 },
        ],
      })
      .expect(403);

    // 4. Assigned Scorekeeper records live provisional score with Idempotency-Key
    const liveRes = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/matches/${sfId}/score`)
      .set('Authorization', `Bearer ${skToken}`)
      .set('Idempotency-Key', 'idem-score-1')
      .send({
        version: 1,
        entries: [
          { entryId: entry1Id, scoreNumeric: 1 },
          { entryId: entry2Id, scoreNumeric: 0 },
        ],
      })
      .expect(200);
    expect(liveRes.body.resultStatus).toBe('live_provisional');
    expect(liveRes.body.isProvisional).toBe(true);
    expect(liveRes.body.version).toBe(2);

    expect(liveRes.body).not.toHaveProperty('obsOverlayToken');
    const stored = idempotencyStore.get(`${assignedSkId}::idem-score-1`)!;
    expect(stored.responseBody).not.toHaveProperty('obsOverlayToken');
    // Simulate an unexpired response stored by an earlier API release.
    stored.responseBody = { ...liveRes.body, obsOverlayToken: 'legacy-credential' };

    // Duplicate Idempotency-Key replay returns exact cached response without version error
    const replayRes = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/matches/${sfId}/score`)
      .set('Authorization', `Bearer ${skToken}`)
      .set('Idempotency-Key', 'idem-score-1')
      .send({
        version: 1,
        entries: [
          { entryId: entry1Id, scoreNumeric: 1 },
          { entryId: entry2Id, scoreNumeric: 0 },
        ],
      })
      .expect(200);
    expect(replayRes.body.version).toBe(2);
    expect(replayRes.body).not.toHaveProperty('obsOverlayToken');

    // Stale version without matching idempotency key -> 409 OPTIMISTIC_LOCK_CONFLICT
    const staleRes = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/matches/${sfId}/score`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        version: 1,
        entries: [
          { entryId: entry1Id, scoreNumeric: 2 },
          { entryId: entry2Id, scoreNumeric: 0 },
        ],
      })
      .expect(409);
    expect(staleRes.body.error.code).toBe(ERROR_CODES.OPTIMISTIC_LOCK_CONFLICT);

    // Knockout draw submission rejected 422
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/submit`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        version: 2,
        entries: [
          { entryId: entry1Id, scoreNumeric: 1 },
          { entryId: entry2Id, scoreNumeric: 1 },
        ],
      })
      .expect(422);

    // Submit valid result -> submitted (version 3)
    const subRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/submit`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        version: 2,
        entries: [
          { entryId: entry1Id, scoreNumeric: 3 },
          { entryId: entry2Id, scoreNumeric: 1 },
        ],
      })
      .expect(200);
    expect(subRes.text.includes('obsOverlayToken')).toBe(false);
    expect(subRes.body.resultStatus).toBe('submitted');
    expect(subRes.body.version).toBe(3);

    // Scorekeeper CANNOT verify (403)
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/verify`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({ version: 3 })
      .expect(403);

    // 5. Event Admin verifies -> verified + ACID Auto-Advance (winner->Final slot 1, loser->3rd slot 1)
    const verRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/verify`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ version: 3 })
      .expect(200);
    expect(verRes.body.resultStatus).toBe('verified');
    expect(verRes.body.verifiedAt).toBeTruthy();
    expect(verRes.body.version).toBe(4);

    // Confirm auto-advance in Final (slot 1=entry1, slot 2=entry3 from Bye!) and 3rd Place (slot 1=entry2)
    const finalAfter = await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/matches/${finalId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(finalAfter.body.entries.map((e: { entryId: string }) => e.entryId)).toEqual([
      entry1Id,
      entry3Id,
    ]);

    const thirdAfter = await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/matches/${thirdId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(thirdAfter.body.entries.map((e: { entryId: string }) => e.entryId)).toEqual([entry2Id]);

    // RULE-03: Scorekeeper is now LOCKED from editing verified match (403)
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/matches/${sfId}/score`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        version: 4,
        entries: [
          { entryId: entry1Id, scoreNumeric: 0 },
          { entryId: entry2Id, scoreNumeric: 5 },
        ],
      })
      .expect(403);

    // BR-008: Open dispute blocks officialize (409)
    openDisputeMatchIds.add(sfId);
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/officialize`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ version: 4 })
      .expect(409);
    openDisputeMatchIds.clear();

    // Officialize -> official (isProvisional = false, version 5)
    const offRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/officialize`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ version: 4 })
      .expect(200);
    expect(offRes.body.resultStatus).toBe('official');
    expect(offRes.body.isProvisional).toBe(false);
    expect(offRes.body.version).toBe(5);

    // 6. Seed Placement + Active E-Certificate, then execute Unlock Impact Preview & Cascade (DEC-BIZ-009 Option A)
    const pId = generateUuidV7();
    placements.push({
      id: pId,
      eventId,
      divisionId,
      entryId: entry1Id,
      rank: 1,
      medalType: MedalType.gold,
      points: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const cId = generateUuidV7();
    certificates.push({
      id: cId,
      eventId,
      placementId: pId,
      athleteId: null,
      verifyCode: 'VERIFY123456',
      pdfUrl: 'private/cert.pdf',
      status: CertificateStatus.active,
      issuedAt: new Date(),
      revokedAt: null,
      revokedReason: null,
      updatedAt: new Date(),
    });

    const impactRes = await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/matches/${sfId}/unlock-impact`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(impactRes.body.downstreamMatches).toHaveLength(2);
    expect(impactRes.body.affectedPlacementIds).toEqual([pId]);
    expect(impactRes.body.affectedActiveCertificateIds).toEqual([cId]);

    // Wrong impact hash rejected 409
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/unlock`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        version: 5,
        confirmCascade: true,
        expectedImpactHash: '0000000000000000',
        reason: 'Referee committee reversed score',
      })
      .expect(409);

    // Valid double-confirmation unlock executes full ACID cascade!
    const unlockRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${sfId}/unlock`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        version: 5,
        confirmCascade: true,
        expectedImpactHash: impactRes.body.impactHash,
        reason: 'Referee committee reversed score',
      })
      .expect(200);

    expect(unlockRes.body.match.isUnlocked).toBe(true);
    expect(unlockRes.body.match.resultStatus).toBe('live_provisional');
    expect(unlockRes.body.cascadeSummary).toEqual({
      resetDownstreamMatches: 2,
      removedPlacements: 1,
      revokedCertificates: 1,
    });
    expect(placements).toHaveLength(0);
    expect(certificates[0]?.status).toBe(CertificateStatus.revoked);
    expect(redisDelSpy).toHaveBeenCalled();

    // 7. Public APIs never leak obsOverlayToken
    const pubMatches = await request(app.getHttpServer())
      .get(`/api/v1/public/e/event-a/matches?divisionId=${divisionId}`)
      .expect(200);
    expect(pubMatches.body.length).toBeGreaterThanOrEqual(3);
    expect(pubMatches.body[0].obsOverlayToken).toBeUndefined();

    const pubBracket = await request(app.getHttpServer())
      .get(`/api/v1/public/e/event-a/divisions/${divisionId}/bracket`)
      .expect(200);
    expect(pubBracket.text.includes('obsOverlayToken')).toBe(false);
    expect(pubBracket.body.length).toBeGreaterThanOrEqual(3);
  });

  it('handles match exceptions (walkover, postponed, cancelled) and OBS token rotation (FR-15.2, PERM-OBS-01)', async () => {
    const eaToken = await signTokenFor(eventAdminId);

    const mRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        venueId,
        roundNumber: 1,
        matchNumber: 10,
        startAt: '2026-12-11T10:00:00Z',
        durationMinutes: 60,
        entries: [
          { entryId: entry1Id, slot: 1 },
          { entryId: entry2Id, slot: 2 },
        ],
      })
      .expect(201);
    const matchId = mRes.body.id as string;
    const oldObs = mRes.body.obsOverlayToken as string;

    // Rotate OBS token
    const rotRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${matchId}/obs-token/rotate`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(rotRes.body.obsOverlayToken).not.toBe(oldObs);

    // Postpone match to new time
    const postRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${matchId}/exception`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        version: 1,
        exceptionType: 'postponed',
        newStartAt: '2026-12-11T15:00:00Z',
        reason: 'Heavy rain at outdoor stadium',
      })
      .expect(200);
    expect(postRes.body.startAt).toBe('2026-12-11T15:00:00.000Z');
    expect(postRes.body.version).toBe(2);

    // Walkover awards winner default score (3-0 from division scoringConfig)
    const woRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${matchId}/exception`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        version: 2,
        exceptionType: 'walkover',
        winnerEntryId: entry1Id,
        reason: 'Opponent failed to appear within 15 minutes',
      })
      .expect(200);
    expect(woRes.body.status).toBe('finished');
    expect(woRes.body.resultStatus).toBe('verified');
    expect(
      woRes.body.entries.find((e: { entryId: string }) => e.entryId === entry1Id).outcome,
    ).toBe(MatchOutcome.win);
    expect(
      woRes.body.entries.find((e: { entryId: string }) => e.entryId === entry2Id).outcome,
    ).toBe(MatchOutcome.walkover);

    // Cancel another match
    const m2Res = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        roundNumber: 1,
        matchNumber: 11,
        entries: [{ entryId: entry3Id, slot: 1 }],
      })
      .expect(201);
    const cancelRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${m2Res.body.id}/exception`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        version: 1,
        exceptionType: 'cancelled',
        reason: 'Exhibition match cancelled by committee',
      })
      .expect(200);
    expect(cancelRes.body.status).toBe('cancelled');
  });

  it('syncs offline score batches sequentially with idempotency, conflict halting & reconciliation (FR-06.3)', async () => {
    const eaToken = await signTokenFor(eventAdminId);
    const skToken = await signTokenFor(assignedSkId);

    const mRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        venueId,
        roundNumber: 1,
        matchNumber: 20,
        startAt: '2026-12-12T10:00:00Z',
        durationMinutes: 60,
        entries: [
          { entryId: entry1Id, slot: 1 },
          { entryId: entry2Id, slot: 2 },
        ],
      })
      .expect(201);
    const matchId = mRes.body.id as string;

    // 1. Sequential batch: live update (v1->v2) + submit (v2->v3)
    const batchOkRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${matchId}/score/sync-batch`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        operations: [
          {
            clientRequestId: 'offline-sync-op-1',
            action: 'update_score',
            version: 1,
            entries: [
              { entryId: entry1Id, scoreNumeric: 1, scoreDisplay: '1' },
              { entryId: entry2Id, scoreNumeric: 0, scoreDisplay: '0' },
            ],
          },
          {
            clientRequestId: 'offline-sync-op-2',
            action: 'submit',
            version: 2,
            entries: [
              { entryId: entry1Id, scoreNumeric: 2, scoreDisplay: '2' },
              { entryId: entry2Id, scoreNumeric: 1, scoreDisplay: '1' },
            ],
          },
        ],
      })
      .expect(200);

    expect(batchOkRes.text.includes('obsOverlayToken')).toBe(false);
    expect(batchOkRes.body.appliedCount).toBe(2);
    expect(batchOkRes.body.conflictCount).toBe(0);
    expect(batchOkRes.body.skippedCount).toBe(0);
    expect(batchOkRes.body.latestMatch.version).toBe(3);
    expect(batchOkRes.body.latestMatch.resultStatus).toBe('submitted');

    // 2. Replaying the exact same batch succeeds idempotently (no double increment)
    const replayRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${matchId}/score/sync-batch`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        operations: [
          {
            clientRequestId: 'offline-sync-op-1',
            action: 'update_score',
            version: 1,
            entries: [
              { entryId: entry1Id, scoreNumeric: 1, scoreDisplay: '1' },
              { entryId: entry2Id, scoreNumeric: 0, scoreDisplay: '0' },
            ],
          },
          {
            clientRequestId: 'offline-sync-op-2',
            action: 'submit',
            version: 2,
            entries: [
              { entryId: entry1Id, scoreNumeric: 2, scoreDisplay: '2' },
              { entryId: entry2Id, scoreNumeric: 1, scoreDisplay: '1' },
            ],
          },
        ],
      })
      .expect(200);
    expect(replayRes.body.appliedCount).toBe(2);
    expect(replayRes.body.latestMatch.version).toBe(3);

    // 3. Create a fresh match to test conflict halting (stale version -> conflict + skipped remaining)
    const m2Res = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/matches')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        divisionId,
        venueId,
        roundNumber: 1,
        matchNumber: 21,
        startAt: '2026-12-12T12:00:00Z',
        durationMinutes: 60,
        entries: [
          { entryId: entry1Id, slot: 1 },
          { entryId: entry2Id, slot: 2 },
        ],
      })
      .expect(201);
    const match2Id = m2Res.body.id as string;

    const conflictBatchRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${match2Id}/score/sync-batch`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        operations: [
          {
            clientRequestId: 'offline-conflict-op-1',
            action: 'update_score',
            version: 99, // stale/mismatched version -> 409 conflict
            entries: [
              { entryId: entry1Id, scoreNumeric: 1, scoreDisplay: '1' },
              { entryId: entry2Id, scoreNumeric: 0, scoreDisplay: '0' },
            ],
          },
          {
            clientRequestId: 'offline-conflict-op-2',
            action: 'submit',
            version: 100,
            entries: [
              { entryId: entry1Id, scoreNumeric: 2, scoreDisplay: '2' },
              { entryId: entry2Id, scoreNumeric: 0, scoreDisplay: '0' },
            ],
          },
        ],
      })
      .expect(200);

    expect(conflictBatchRes.text.includes('obsOverlayToken')).toBe(false);
    expect(conflictBatchRes.body.appliedCount).toBe(0);
    expect(conflictBatchRes.body.conflictCount).toBe(1);
    expect(conflictBatchRes.body.skippedCount).toBe(1);
    expect(conflictBatchRes.body.results[0].status).toBe('conflict');
    expect(conflictBatchRes.body.results[0].httpStatus).toBe(409);
    expect(conflictBatchRes.body.results[1].status).toBe('skipped');
    expect(conflictBatchRes.body.latestMatch.version).toBe(1);

    // 4. Non-409 failure (422 knockout draw on submit) marks 'failed' and skips remaining
    const failBatchRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/matches/${match2Id}/score/sync-batch`)
      .set('Authorization', `Bearer ${skToken}`)
      .send({
        operations: [
          {
            clientRequestId: 'offline-draw-fail-1',
            action: 'submit',
            version: 1,
            entries: [
              { entryId: entry1Id, scoreNumeric: 1, scoreDisplay: '1' },
              { entryId: entry2Id, scoreNumeric: 1, scoreDisplay: '1' },
            ],
          },
          {
            clientRequestId: 'offline-draw-fail-2',
            action: 'submit',
            version: 2,
            entries: [
              { entryId: entry1Id, scoreNumeric: 2, scoreDisplay: '2' },
              { entryId: entry2Id, scoreNumeric: 1, scoreDisplay: '1' },
            ],
          },
        ],
      })
      .expect(200);

    expect(failBatchRes.text.includes('obsOverlayToken')).toBe(false);
    expect(failBatchRes.body.failedCount).toBe(1);
    expect(failBatchRes.body.skippedCount).toBe(1);
    expect(failBatchRes.body.results[0].status).toBe('failed');
    expect(failBatchRes.body.results[0].httpStatus).toBe(422);
    expect(failBatchRes.body.results[1].status).toBe('skipped');
  });
});
