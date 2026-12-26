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
  NewsStatus,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
  type Division,
  type Entry,
  type Event,
  type EventMembership,
  type News,
  type Sport,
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
import { QueueProducerService } from '../../infrastructure/queue/queue-producer.service';
import { RedisModule } from '../../infrastructure/redis/redis.module';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { FileValidationService } from '../../infrastructure/storage/file-validation.service';
import { StorageModule } from '../../infrastructure/storage/storage.module';
import { StorageService } from '../../infrastructure/storage/storage.service';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import type { JwtAccessPayload } from '../auth/interfaces/auth.interfaces';
import { NewsMediaModule } from '../news-media/news-media.module';
import { SportsDivisionsModule } from '../sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from '../teams-athletes/teams-athletes.module';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { VenuesModule } from '../venues/venues.module';
import { EntriesModule } from './entries.module';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe('Sprint 1.2 HTTP Integration — Teams, Entries & News CMS (FR-02.1, FR-02.3, FR-04.1, FR-14.2)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let enqueueMediaSpy: jest.Mock;

  const eventAId = generateUuidV7();
  const eventBId = generateUuidV7();
  const eventAdminAId = generateUuidV7();
  const teamManagerAId = generateUuidV7();
  const sportTeamId = generateUuidV7();
  const divisionTeamId = generateUuidV7();

  let teams: Team[];
  let entries: Entry[];
  let newsRows: News[];
  let matchEntryRefs: Array<{ eventId: string; entryId: string }>;
  let auditLogs: Array<Record<string, unknown>>;
  let usersById: Map<string, User>;

  beforeAll(async () => {
    teams = [];
    entries = [];
    newsRows = [];
    matchEntryRefs = [];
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
      [eventAdminAId, makeUser(eventAdminAId, 'admin-a')],
      [teamManagerAId, makeUser(teamManagerAId, 'tm-a')],
    ]);

    const eventsBySlug = new Map<string, Event>([
      [
        'event-a',
        {
          id: eventAId,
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
        },
      ],
    ]);

    const memberships: EventMembership[] = [
      {
        id: generateUuidV7(),
        userId: eventAdminAId,
        eventId: eventAId,
        role: EventRole.event_admin,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: generateUuidV7(),
        userId: teamManagerAId,
        eventId: eventAId,
        role: EventRole.team_manager,
        teamId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const sports: Sport[] = [
      {
        id: sportTeamId,
        eventId: eventAId,
        name: 'Football',
        slug: 'football',
        sportCategory: SportCategory.team,
        competitionTrack: 'sport',
        iconUrl: null,
        coverImage: null,
        description: null,
        rulesContent: null,
        rulebookUrl: null,
        defaultVenueId: null,
        contactInfo: null,
        minAthletesPerTeam: 11,
        maxAthletesPerTeam: 22,
        defaultMatchDurationMin: 90,
        isActive: true,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const divisions: Division[] = [
      {
        id: divisionTeamId,
        eventId: eventAId,
        sportId: sportTeamId,
        name: 'Men Open',
        format: DivisionFormat.knockout,
        thirdPlaceRule: ThirdPlaceRule.single,
        scoreType: ScoreType.points,
        tieBreakerRules: { schema_version: 1, criteria: ['points'] },
        scoringConfig: null,
        qualificationConfig: null,
        createdAt: now,
        updatedAt: now,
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
            where.slug ? (eventsBySlug.get(where.slug) ?? null) : null,
          ),
        },
      },
      withTenant: jest.fn(async (eventId: string, fn: (tx: unknown) => Promise<unknown>) => {
        const tx = {
          eventMembership: {
            findMany: jest.fn(async ({ where }: { where: { userId?: string } }) =>
              memberships
                .filter(
                  (m) =>
                    m.eventId === eventId &&
                    (!where.userId || m.userId === where.userId) &&
                    m.isActive,
                )
                .map((m) => ({ ...m, scorekeeperAssignments: [] })),
            ),
            count: jest.fn(
              async ({ where = {} }: { where?: { teamId?: string } }) =>
                memberships.filter(
                  (m) => m.eventId === eventId && (!where.teamId || m.teamId === where.teamId),
                ).length,
            ),
          },
          sport: {
            findFirst: jest.fn(async ({ where = {} }: { where?: { id?: string } }) => {
              const found = sports.find(
                (s) => s.eventId === eventId && (!where.id || s.id === where.id),
              );
              return found ? { ...found, divisions: [] } : null;
            }),
          },
          division: {
            findFirst: jest.fn(
              async ({ where = {} }: { where?: { id?: string } }) =>
                divisions.find((d) => d.eventId === eventId && (!where.id || d.id === where.id)) ??
                null,
            ),
          },
          team: {
            findMany: jest.fn(async () => teams.filter((t) => t.eventId === eventId)),
            count: jest.fn(async () => teams.filter((t) => t.eventId === eventId).length),
            findFirst: jest.fn(
              async ({ where = {} }: { where?: Record<string, unknown> }) =>
                teams.find((t) => {
                  if (t.eventId !== eventId) return false;
                  if (typeof where.id === 'string' && t.id !== where.id) return false;
                  if (
                    where.id &&
                    typeof where.id === 'object' &&
                    'not' in where.id &&
                    t.id === (where.id as { not: string }).not
                  ) {
                    return false;
                  }
                  if (where.name && t.name !== where.name) return false;
                  return true;
                }) ?? null,
            ),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Team = {
                id: generateUuidV7(),
                eventId,
                name: data.name as string,
                shortName: (data.shortName as string | null) ?? null,
                colorHex: (data.colorHex as string | null) ?? null,
                logoUrl: (data.logoUrl as string | null) ?? null,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              teams.push(row);
              return row;
            }),
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = teams.findIndex((t) => t.id === where.id && t.eventId === eventId);
                if (idx < 0) throw new Error('Team not found');
                teams[idx] = { ...teams[idx]!, ...data, updatedAt: new Date() } as Team;
                return teams[idx]!;
              },
            ),
            delete: jest.fn(async ({ where }: { where: { id: string } }) => {
              const idx = teams.findIndex((t) => t.id === where.id && t.eventId === eventId);
              if (idx >= 0) teams.splice(idx, 1);
            }),
          },
          athlete: { count: jest.fn(async () => 0) },
          entry: {
            findMany: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) =>
              entries
                .filter((e) => {
                  if (e.eventId !== eventId) return false;
                  if (where.divisionId && e.divisionId !== where.divisionId) return false;
                  if (where.groupName && e.groupName !== where.groupName) return false;
                  if (where.status && e.status !== where.status) return false;
                  return true;
                })
                .map((e) => ({ ...e, team: teams.find((t) => t.id === e.teamId) })),
            ),
            count: jest.fn(
              async ({ where = {} }: { where?: Record<string, unknown> }) =>
                entries.filter((e) => {
                  if (e.eventId !== eventId) return false;
                  if (where.divisionId && e.divisionId !== where.divisionId) return false;
                  if (where.teamId && e.teamId !== where.teamId) return false;
                  if (where.status && e.status !== where.status) return false;
                  return true;
                }).length,
            ),
            findFirst: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) => {
              const found = entries.find((e) => {
                if (e.eventId !== eventId) return false;
                if (typeof where.id === 'string' && e.id !== where.id) return false;
                if (
                  where.id &&
                  typeof where.id === 'object' &&
                  'not' in where.id &&
                  e.id === (where.id as { not: string }).not
                ) {
                  return false;
                }
                if (where.divisionId && e.divisionId !== where.divisionId) return false;
                if (where.teamId && e.teamId !== where.teamId) return false;
                if (where.seedNumber !== undefined && e.seedNumber !== where.seedNumber) {
                  return false;
                }
                return true;
              });
              return found ? { ...found, team: teams.find((t) => t.id === found.teamId) } : null;
            }),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Entry = {
                id: generateUuidV7(),
                eventId,
                divisionId: data.divisionId as string,
                teamId: data.teamId as string,
                athleteId: (data.athleteId as string | null) ?? null,
                groupName: (data.groupName as string | null) ?? null,
                seedNumber: (data.seedNumber as number | null) ?? null,
                status: (data.status as EntryStatus) ?? EntryStatus.active,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              entries.push(row);
              return { ...row, team: teams.find((t) => t.id === row.teamId) };
            }),
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = entries.findIndex((e) => e.id === where.id && e.eventId === eventId);
                if (idx < 0) throw new Error('Entry not found');
                entries[idx] = { ...entries[idx]!, ...data, updatedAt: new Date() } as Entry;
                return {
                  ...entries[idx]!,
                  team: teams.find((t) => t.id === entries[idx]!.teamId),
                };
              },
            ),
            delete: jest.fn(async ({ where }: { where: { id: string } }) => {
              const idx = entries.findIndex((e) => e.id === where.id && e.eventId === eventId);
              if (idx >= 0) entries.splice(idx, 1);
            }),
          },
          matchEntry: {
            count: jest.fn(
              async ({ where = {} }: { where?: { entryId?: string } }) =>
                matchEntryRefs.filter(
                  (r) => r.eventId === eventId && (!where.entryId || r.entryId === where.entryId),
                ).length,
            ),
          },
          matchRoster: { count: jest.fn(async () => 0) },
          placement: { count: jest.fn(async () => 0) },
          news: {
            findMany: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) =>
              newsRows
                .filter((n) => {
                  if (n.eventId !== eventId) return false;
                  if (where.deletedAt === null && n.deletedAt !== null) return false;
                  if (where.status && n.status !== where.status) return false;
                  if (where.category && n.category !== where.category) return false;
                  if (where.isPinned !== undefined && n.isPinned !== where.isPinned) return false;
                  if (where.isTicker !== undefined && n.isTicker !== where.isTicker) return false;
                  return true;
                })
                .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
                .map((n) => {
                  const author = usersById.get(n.authorId);
                  return {
                    ...n,
                    author: author
                      ? { id: author.id, username: author.username, fullName: author.fullName }
                      : null,
                  };
                }),
            ),
            count: jest.fn(
              async ({ where = {} }: { where?: Record<string, unknown> }) =>
                newsRows.filter((n) => {
                  if (n.eventId !== eventId) return false;
                  if (where.deletedAt === null && n.deletedAt !== null) return false;
                  if (where.status && n.status !== where.status) return false;
                  if (where.category && n.category !== where.category) return false;
                  return true;
                }).length,
            ),
            findFirst: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) => {
              const found = newsRows.find((n) => {
                if (n.eventId !== eventId) return false;
                if (where.deletedAt === null && n.deletedAt !== null) return false;
                if (typeof where.id === 'string' && n.id !== where.id) return false;
                if (
                  where.id &&
                  typeof where.id === 'object' &&
                  'not' in where.id &&
                  n.id === (where.id as { not: string }).not
                ) {
                  return false;
                }
                if (where.slug && n.slug !== where.slug) return false;
                if (where.status && n.status !== where.status) return false;
                return true;
              });
              if (!found) return null;
              const author = usersById.get(found.authorId);
              return {
                ...found,
                author: author
                  ? { id: author.id, username: author.username, fullName: author.fullName }
                  : null,
              };
            }),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: News = {
                id: generateUuidV7(),
                eventId,
                authorId: data.authorId as string,
                title: data.title as string,
                slug: data.slug as string,
                category: (data.category as string) ?? 'general',
                content: data.content as string,
                coverImage: (data.coverImage as string | null) ?? null,
                isPinned: (data.isPinned as boolean) ?? false,
                isTicker: (data.isTicker as boolean) ?? false,
                tickerExpiresAt: (data.tickerExpiresAt as Date | null) ?? null,
                status: (data.status as NewsStatus) ?? NewsStatus.draft,
                publishedAt: (data.publishedAt as Date | null) ?? null,
                deletedAt: null,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              newsRows.push(row);
              const author = usersById.get(row.authorId);
              return {
                ...row,
                author: author
                  ? { id: author.id, username: author.username, fullName: author.fullName }
                  : null,
              };
            }),
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = newsRows.findIndex((n) => n.id === where.id && n.eventId === eventId);
                if (idx < 0) throw new Error('News not found');
                newsRows[idx] = { ...newsRows[idx]!, ...data, updatedAt: new Date() } as News;
                const author = usersById.get(newsRows[idx]!.authorId);
                return {
                  ...newsRows[idx]!,
                  author: author
                    ? { id: author.id, username: author.username, fullName: author.fullName }
                    : null,
                };
              },
            ),
          },
          auditLog: {
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              auditLogs.push(data);
              return { id: generateUuidV7(), ...data };
            }),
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

    const fileValidation = new FileValidationService();
    const mockStorage = {
      uploadWithRollback: jest.fn(
        async (
          params: {
            buffer: Buffer;
            profile: 'image' | 'pdf' | 'evidence';
            category: string;
            eventId?: string;
          },
          commitFn: (uploaded: unknown) => Promise<unknown>,
        ) => {
          const meta = await fileValidation.validateBuffer(params.buffer, params.profile);
          const key = `events/${params.eventId}/${params.category}/img.${meta.extension}`;
          return commitFn({
            bucket: 'versport-public',
            key,
            visibility: 'public',
            mimeType: meta.mimeType,
            extension: meta.extension,
            sizeBytes: meta.sizeBytes,
            publicUrl: `http://localhost:9000/versport-public/${key}`,
          });
        },
      ),
    };

    enqueueMediaSpy = jest.fn(async () => ({ jobId: 'm-1', skipped: false }));
    const mockQueue = { enqueueMediaCompression: enqueueMediaSpy };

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
        TeamsAthletesModule,
        EntriesModule,
        NewsMediaModule,
      ],
    })
      .overrideProvider(TenantPrismaService)
      .useValue(mockPrisma)
      .overrideProvider(RedisService)
      .useValue(mockRedis)
      .overrideProvider(StorageService)
      .useValue(mockStorage)
      .overrideProvider(QueueProducerService)
      .useValue(mockQueue)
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
    teams.length = 0;
    entries.length = 0;
    newsRows.length = 0;
    matchEntryRefs.length = 0;
    auditLogs.length = 0;
    enqueueMediaSpy.mockClear();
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

  it('manages teams (CRUD, unique name, hex color, logo upload, ON DELETE RESTRICT) and division entries (FR-04.1, FR-14.2)', async () => {
    const eaToken = await signTokenFor(eventAdminAId);
    const tmToken = await signTokenFor(teamManagerAId);

    // Team Manager forbidden from creating teams
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/teams')
      .set('Authorization', `Bearer ${tmToken}`)
      .send({ name: 'Science' })
      .expect(403);

    // Invalid hex color -> 422
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/teams')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Science', colorHex: 'blue' })
      .expect(422);

    // Create 2 teams
    const t1Res = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/teams')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'คณะวิทยาศาสตร์', shortName: 'SCI', colorHex: '#1D4ED8' })
      .expect(201);
    const t1Id = t1Res.body.id as string;

    // Duplicate team name -> 409
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/teams')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'คณะวิทยาศาสตร์' })
      .expect(409);

    // List, get, update, upload logo
    const listTeams = await request(app.getHttpServer())
      .get('/api/v1/e/event-a/teams?search=วิทยา')
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(listTeams.body.items).toHaveLength(1);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/teams/${t1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/teams/${t1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ shortName: 'SC' })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/teams/${t1Id}/logo`)
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', VALID_PNG, 'logo.png')
      .expect(200);
    expect(enqueueMediaSpy).toHaveBeenCalledTimes(1);

    const t2Res = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/teams')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'คณะวิศวกรรมศาสตร์', shortName: 'ENG', colorHex: '#DC2626' })
      .expect(201);
    const t2Id = t2Res.body.id as string;

    // Public teams API
    const pubTeams = await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/teams')
      .expect(200);
    expect(pubTeams.body).toHaveLength(2);

    // Cross-tenant team enrollment rejected 403
    const otherTenantTeamId = generateUuidV7();
    teams.push({
      id: otherTenantTeamId,
      eventId: eventBId,
      name: 'Foreign Team',
      shortName: null,
      colorHex: null,
      logoUrl: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const crossEntry = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ teamId: otherTenantTeamId })
      .expect(403);
    expect(crossEntry.body.error.code).toBe(ERROR_CODES.TENANT_ACCESS_DENIED);

    // Enroll team 1 in team-sport division
    const e1Res = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ teamId: t1Id, groupName: 'Group A', seedNumber: 1 })
      .expect(201);
    const e1Id = e1Res.body.id as string;

    // Duplicate team enrollment in team sport -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ teamId: t1Id })
      .expect(409);

    // Duplicate seed number -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ teamId: t2Id, seedNumber: 1 })
      .expect(409);

    // Deleting team referenced by an entry -> 409 REFERENTIAL_INTEGRITY_RESTRICT
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/teams/${t1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(409);

    // Update entry & public entries list
    const updEntry = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries/${e1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ groupName: 'Group B', seedNumber: 2 })
      .expect(200);
    expect(updEntry.body.groupName).toBe('Group B');

    const adminEntries = await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(adminEntries.body).toHaveLength(1);

    const pubEntries = await request(app.getHttpServer())
      .get(`/api/v1/public/e/event-a/divisions/${divisionTeamId}/entries`)
      .expect(200);
    expect(pubEntries.body).toHaveLength(1);

    // Deleting entry referenced by match_entries -> 409, otherwise 200
    matchEntryRefs.push({ eventId: eventAId, entryId: e1Id });
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries/${e1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(409);

    matchEntryRefs.length = 0;
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/divisions/${divisionTeamId}/entries/${e1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    // Now team 2 (unreferenced) can be deleted cleanly
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/teams/${t2Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
  });

  it('sanitizes XSS in News CMS, prevents draft/scheduled leakage on public endpoints, and supports Soft Delete & Tickers (FR-02.1, FR-02.3)', async () => {
    const eaToken = await signTokenFor(eventAdminAId);

    // Scheduled without publishedAt -> 422
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/news')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        title: 'Scheduled Missing Date',
        slug: 'sched-bad',
        content: '<p>Hello</p>',
        status: 'scheduled',
      })
      .expect(422);

    // Create draft news (must NOT leak to public!)
    const draftRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/news')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        title: 'Draft Secret Post',
        slug: 'draft-secret',
        content: '<p>Draft</p><script>alert(1)</script>',
        status: 'draft',
      })
      .expect(201);
    expect(draftRes.body.content).toBe('<p>Draft</p>');

    // Create published pinned ticker news with XSS payload
    const pubRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/news')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        title: 'ประกาศด่วน: เลื่อนเวลาเตะ',
        slug: 'urgent-reschedule',
        category: 'urgent',
        content:
          '<p onclick="evil()">เลื่อนเป็น <strong>16:00 น.</strong></p><iframe src="https://evil.com"></iframe>',
        isPinned: true,
        isTicker: true,
        status: 'published',
      })
      .expect(201);
    const pubId = pubRes.body.id as string;
    expect(pubRes.body.content).toBe('<p>เลื่อนเป็น <strong>16:00 น.</strong></p>');

    // Duplicate news slug -> 409
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/news')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        title: 'Dup',
        slug: 'urgent-reschedule',
        content: '<p>dup</p>',
      })
      .expect(409);

    // Upload cover image
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/news/${pubId}/cover`)
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', VALID_PNG, 'cover.png')
      .expect(200);

    // Admin list & get news
    const adminList = await request(app.getHttpServer())
      .get('/api/v1/e/event-a/news')
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(adminList.body.items).toHaveLength(2);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/news/${pubId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    // Update news title
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/news/${pubId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ title: 'ประกาศด่วน (อัปเดต)' })
      .expect(200);

    // Public list MUST return ONLY published news (draft NEVER leaks — AC-FR-06)
    const publicList = await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/news?category=urgent')
      .expect(200);
    expect(publicList.body.items).toHaveLength(1);
    expect(publicList.body.items[0].slug).toBe('urgent-reschedule');

    // Public single article: draft returns 404, published returns 200
    await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/news/draft-secret')
      .expect(404);
    await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/news/urgent-reschedule')
      .expect(200);

    // Public tickers returns active ticker
    const tickers = await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/tickers')
      .expect(200);
    expect(tickers.body).toHaveLength(1);

    // Soft-delete published news -> vanishes from public news & tickers
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/news/${pubId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/news/urgent-reschedule')
      .expect(404);
  });
});
