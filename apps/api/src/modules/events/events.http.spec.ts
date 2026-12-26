import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  DivisionFormat,
  EventRole,
  EventStatus,
  generateUuidV7,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
  type Division,
  type Event,
  type EventMembership,
  type Sport,
  type User,
  type Venue,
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
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { EventsModule } from './events.module';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe('EventsModule HTTP Integration (FR-01.1, FR-01.2, FR-13.4, BR-001)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let queueEnqueueMediaSpy: jest.Mock;

  let users: Map<string, User>;
  let events: Map<string, Event>;
  let memberships: EventMembership[];
  let venues: Venue[];
  let sports: Sport[];
  let divisions: Division[];
  let auditLogs: Array<Record<string, unknown>>;

  const superAdminId = generateUuidV7();
  const eventAdminId = generateUuidV7();
  const teamManagerId = generateUuidV7();

  beforeAll(async () => {
    users = new Map();
    events = new Map();
    memberships = [];
    venues = [];
    sports = [];
    divisions = [];
    auditLogs = [];

    const now = new Date();
    const makeUser = (
      id: string,
      username: string,
      email: string,
      isSuperAdmin: boolean,
    ): User => ({
      id,
      username,
      email,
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

    users.set(superAdminId, makeUser(superAdminId, 'superadmin', 'super@versport.local', true));
    users.set(eventAdminId, makeUser(eventAdminId, 'eventadmin', 'ea@versport.local', false));
    users.set(teamManagerId, makeUser(teamManagerId, 'teammanager', 'tm@versport.local', false));

    const makeEventModel = () => ({
      findUnique: jest.fn(async ({ where }: { where: { id?: string; slug?: string } }) => {
        if (where.id) return events.get(where.id) ?? null;
        if (where.slug) {
          for (const e of events.values()) {
            if (e.slug === where.slug) return e;
          }
        }
        return null;
      }),
      findMany: jest.fn(
        async ({
          where = {},
          skip = 0,
          take,
        }: {
          where?: Record<string, unknown>;
          skip?: number;
          take?: number;
        }) => {
          const matchesWhere = (e: Event, clause: Record<string, unknown>): boolean => {
            if (clause.status) {
              if (typeof clause.status === 'string' && e.status !== clause.status) return false;
              if (
                typeof clause.status === 'object' &&
                clause.status !== null &&
                'in' in clause.status &&
                Array.isArray((clause.status as { in: unknown[] }).in) &&
                !(clause.status as { in: EventStatus[] }).in.includes(e.status)
              ) {
                return false;
              }
            }
            if (clause.isPublic !== undefined && e.isPublic !== clause.isPublic) return false;
            if (Array.isArray(clause.OR)) {
              const orMatched = (clause.OR as Array<Record<string, { contains?: string }>>).some(
                (cond) =>
                  Object.entries(cond).some(([field, expr]) => {
                    const needle = expr?.contains?.toLowerCase();
                    if (!needle) return false;
                    const value = e[field as keyof Event];
                    return typeof value === 'string' && value.toLowerCase().includes(needle);
                  }),
              );
              if (!orMatched) return false;
            }
            return true;
          };
          const filtered = Array.from(events.values()).filter((e) => matchesWhere(e, where));
          return take !== undefined ? filtered.slice(skip, skip + take) : filtered.slice(skip);
        },
      ),
      count: jest.fn(
        async ({ where = {} }: { where?: Record<string, unknown> }) =>
          Array.from(events.values()).filter((e) => {
            if (where.status) {
              if (typeof where.status === 'string' && e.status !== where.status) return false;
              if (
                typeof where.status === 'object' &&
                where.status !== null &&
                'in' in where.status &&
                Array.isArray((where.status as { in: unknown[] }).in) &&
                !(where.status as { in: EventStatus[] }).in.includes(e.status)
              ) {
                return false;
              }
            }
            if (where.isPublic !== undefined && e.isPublic !== where.isPublic) return false;
            if (Array.isArray(where.OR)) {
              const orMatched = (where.OR as Array<Record<string, { contains?: string }>>).some(
                (cond) =>
                  Object.entries(cond).some(([field, expr]) => {
                    const needle = expr?.contains?.toLowerCase();
                    if (!needle) return false;
                    const value = e[field as keyof Event];
                    return typeof value === 'string' && value.toLowerCase().includes(needle);
                  }),
              );
              if (!orMatched) return false;
            }
            return true;
          }).length,
      ),
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const created: Event = {
          id: (data.id as string) ?? generateUuidV7(),
          slug: data.slug as string,
          institutionName: data.institutionName as string,
          name: data.name as string,
          description: (data.description as string | null) ?? null,
          teamLabel: (data.teamLabel as string) ?? 'ทีม',
          logoUrl: (data.logoUrl as string | null) ?? null,
          heroBannerUrl: (data.heroBannerUrl as string | null) ?? null,
          faviconUrl: (data.faviconUrl as string | null) ?? null,
          themeConfig: (data.themeConfig as Event['themeConfig']) ?? { schema_version: 1 },
          status: (data.status as EventStatus) ?? EventStatus.draft,
          isPublic: (data.isPublic as boolean) ?? true,
          startDate: (data.startDate as Date | null) ?? null,
          endDate: (data.endDate as Date | null) ?? null,
          timezone: (data.timezone as string) ?? 'Asia/Bangkok',
          registrationOpenAt: (data.registrationOpenAt as Date | null) ?? null,
          registrationCloseAt: (data.registrationCloseAt as Date | null) ?? null,
          approvedBy: (data.approvedBy as string | null) ?? null,
          approvedAt: (data.approvedAt as Date | null) ?? null,
          clonedFromEventId: (data.clonedFromEventId as string | null) ?? null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        events.set(created.id, created);
        return created;
      }),
      update: jest.fn(
        async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const existing = events.get(where.id);
          if (!existing) throw new Error('Event not found');
          const updated = { ...existing, ...data, updatedAt: new Date() } as Event;
          events.set(where.id, updated);
          return updated;
        },
      ),
    });

    const mockPrisma = {
      platform: {
        event: makeEventModel(),
        user: {
          findUnique: jest.fn(async ({ where }: { where: { id?: string } }) =>
            where.id ? (users.get(where.id) ?? null) : null,
          ),
        },
        auditLog: {
          create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
            auditLogs.push(data);
            return { id: generateUuidV7(), ...data };
          }),
        },
      },
      withTenant: jest.fn(async (eventId: string, fn: (tx: unknown) => Promise<unknown>) => {
        const tx = {
          event: makeEventModel(),
          eventMembership: {
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: EventMembership = {
                id: generateUuidV7(),
                userId: data.userId as string,
                eventId: data.eventId as string,
                role: data.role as EventRole,
                teamId: (data.teamId as string | null) ?? null,
                isActive: (data.isActive as boolean) ?? true,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              memberships.push(row);
              return row;
            }),
            findMany: jest.fn(async ({ where }: { where: { userId?: string; eventId?: string } }) =>
              memberships
                .filter(
                  (m) =>
                    m.eventId === eventId &&
                    (!where.userId || m.userId === where.userId) &&
                    m.isActive,
                )
                .map((m) => ({ ...m, scorekeeperAssignments: [] })),
            ),
          },
          venue: {
            findMany: jest.fn(async () => venues.filter((v) => v.eventId === eventId)),
            count: jest.fn(async () => venues.filter((v) => v.eventId === eventId).length),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row = {
                id: (data.id as string) ?? generateUuidV7(),
                eventId,
                name: data.name as string,
                locationNote: (data.locationNote as string | null) ?? null,
                mapLat: (data.mapLat as Venue['mapLat']) ?? null,
                mapLng: (data.mapLng as Venue['mapLng']) ?? null,
                mapImageUrl: (data.mapImageUrl as string | null) ?? null,
                qrCodeToken: data.qrCodeToken as string,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              venues.push(row);
              return row;
            }),
          },
          sport: {
            findMany: jest.fn(async () =>
              sports
                .filter((s) => s.eventId === eventId && s.deletedAt === null)
                .map((s) => ({
                  ...s,
                  divisions: divisions.filter((d) => d.sportId === s.id),
                })),
            ),
            count: jest.fn(
              async () =>
                sports.filter((s) => s.eventId === eventId && s.deletedAt === null).length,
            ),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Sport = {
                id: (data.id as string) ?? generateUuidV7(),
                eventId,
                name: data.name as string,
                slug: data.slug as string,
                sportCategory: (data.sportCategory as SportCategory) ?? SportCategory.team,
                competitionTrack: (data.competitionTrack as Sport['competitionTrack']) ?? 'sport',
                iconUrl: (data.iconUrl as string | null) ?? null,
                coverImage: (data.coverImage as string | null) ?? null,
                description: (data.description as string | null) ?? null,
                rulesContent: (data.rulesContent as string | null) ?? null,
                rulebookUrl: (data.rulebookUrl as string | null) ?? null,
                defaultVenueId: (data.defaultVenueId as string | null) ?? null,
                contactInfo: (data.contactInfo as string | null) ?? null,
                minAthletesPerTeam: (data.minAthletesPerTeam as number | null) ?? null,
                maxAthletesPerTeam: (data.maxAthletesPerTeam as number | null) ?? null,
                defaultMatchDurationMin: (data.defaultMatchDurationMin as number) ?? 60,
                isActive: (data.isActive as boolean) ?? true,
                deletedAt: null,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              sports.push(row);
              return row;
            }),
          },
          division: {
            count: jest.fn(async () => divisions.filter((d) => d.eventId === eventId).length),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Division = {
                id: (data.id as string) ?? generateUuidV7(),
                eventId,
                sportId: data.sportId as string,
                name: data.name as string,
                format: data.format as DivisionFormat,
                thirdPlaceRule: (data.thirdPlaceRule as ThirdPlaceRule) ?? ThirdPlaceRule.single,
                scoreType: (data.scoreType as ScoreType) ?? ScoreType.points,
                tieBreakerRules: data.tieBreakerRules as Division['tieBreakerRules'],
                scoringConfig: (data.scoringConfig as Division['scoringConfig']) ?? null,
                qualificationConfig:
                  (data.qualificationConfig as Division['qualificationConfig']) ?? null,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              divisions.push(row);
              return row;
            }),
          },
          team: { count: jest.fn(async () => 0) },
          match: { count: jest.fn(async () => 0) },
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
          const key = `events/${params.eventId}/${params.category}/test.${meta.extension}`;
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

    queueEnqueueMediaSpy = jest.fn(async () => ({ jobId: 'media-1', skipped: false }));
    const mockQueue = {
      enqueueMediaCompression: queueEnqueueMediaSpy,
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
        EventsModule,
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
    events.clear();
    memberships.length = 0;
    venues.length = 0;
    sports.length = 0;
    divisions.length = 0;
    auditLogs.length = 0;
    queueEnqueueMediaSpy.mockClear();
  });

  const signTokenFor = async (userId: string) => {
    const u = users.get(userId)!;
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

  it('creates events (with initial Event Admin), enforces reserved/duplicate slug, and manages lifecycle (FR-01.1, FR-13.4)', async () => {
    const superToken = await signTokenFor(superAdminId);
    const eaToken = await signTokenFor(eventAdminId);

    // Event Admin cannot create events
    await request(app.getHttpServer())
      .post('/api/v1/admin/events')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ slug: 'su-games-2569', institutionName: 'SU', name: 'SU Games' })
      .expect(403);

    // Reserved slug rejected 422
    const reservedRes = await request(app.getHttpServer())
      .post('/api/v1/admin/events')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ slug: 'admin', institutionName: 'SU', name: 'Invalid Event' })
      .expect(422);
    expect(reservedRes.body.error.code).toBe(ERROR_CODES.VALIDATION_FAILED);

    // Create valid event with initial Event Admin
    const createdRes = await request(app.getHttpServer())
      .post('/api/v1/admin/events')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        slug: 'su-games-2569',
        institutionName: 'มหาวิทยาลัยศิลปากร',
        name: 'ศิลปากรเกมส์ 2569',
        teamLabel: 'คณะ',
        initialEventAdminUserId: eventAdminId,
      })
      .expect(201);

    const eventId = createdRes.body.id as string;
    expect(createdRes.body.status).toBe('draft');
    expect(memberships).toHaveLength(1);
    expect(memberships[0]?.role).toBe(EventRole.event_admin);

    // Duplicate slug rejected 409
    await request(app.getHttpServer())
      .post('/api/v1/admin/events')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ slug: 'su-games-2569', institutionName: 'SU', name: 'Dup' })
      .expect(409);

    // Draft event is NOT visible on public endpoint
    await request(app.getHttpServer()).get('/api/v1/public/e/su-games-2569').expect(404);

    // Transition draft -> active
    const activeRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'active', reason: 'Ready to launch' })
      .expect(200);
    expect(activeRes.body.status).toBe('active');
    expect(activeRes.body.approvedBy).toBe(superAdminId);

    // Now visible on public endpoint without login
    const pubRes = await request(app.getHttpServer())
      .get('/api/v1/public/e/su-games-2569')
      .expect(200);
    expect(pubRes.body.slug).toBe('su-games-2569');
    expect(pubRes.body.teamLabel).toBe('คณะ');

    // Transition active -> archived, then reject archived -> active (409)
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'archived', reason: 'Event completed' })
      .expect(200);

    const invalidTrans = await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'active' })
      .expect(409);
    expect(invalidTrans.body.error.code).toBe(ERROR_CODES.INVALID_STATE_TRANSITION);
  });

  it('clones venues (fresh QR tokens), sports, divisions, and theme without copying athletes/matches (FR-01.1)', async () => {
    const superToken = await signTokenFor(superAdminId);

    const srcRes = await request(app.getHttpServer())
      .post('/api/v1/admin/events')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        slug: 'games-2569',
        institutionName: 'SU',
        name: 'Games 2569',
        themeConfig: {
          schema_version: 1,
          primary_color: '#112233',
          secondary_color: '#0F172A',
          accent_color: '#F59E0B',
          background_color: '#FFFFFF',
          surface_color: '#F8FAFC',
          font_family: 'Sarabun',
        },
      })
      .expect(201);

    const sourceId = srcRes.body.id as string;
    const srcVenueId = generateUuidV7();
    const srcSportId = generateUuidV7();

    venues.push({
      id: srcVenueId,
      eventId: sourceId,
      name: 'Main Stadium',
      locationNote: 'Gate 1',
      mapLat: null,
      mapLng: null,
      mapImageUrl: null,
      qrCodeToken: 'original-qr-token',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    sports.push({
      id: srcSportId,
      eventId: sourceId,
      name: 'Football',
      slug: 'football',
      sportCategory: SportCategory.team,
      competitionTrack: 'academic',
      iconUrl: null,
      coverImage: null,
      description: null,
      rulesContent: null,
      rulebookUrl: null,
      defaultVenueId: srcVenueId,
      contactInfo: null,
      minAthletesPerTeam: 11,
      maxAthletesPerTeam: 20,
      defaultMatchDurationMin: 90,
      isActive: true,
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    divisions.push({
      id: generateUuidV7(),
      eventId: sourceId,
      sportId: srcSportId,
      name: 'Men Open',
      format: DivisionFormat.knockout,
      thirdPlaceRule: ThirdPlaceRule.shared,
      scoreType: ScoreType.points,
      tieBreakerRules: { schema_version: 1, criteria: ['points'] },
      scoringConfig: null,
      qualificationConfig: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const cloneRes = await request(app.getHttpServer())
      .post(`/api/v1/admin/events/${sourceId}/clone`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        slug: 'games-2570',
        name: 'Games 2570',
        initialEventAdminUserId: eventAdminId,
      })
      .expect(201);

    expect(cloneRes.body.event.clonedFromEventId).toBe(sourceId);
    expect(cloneRes.body.event.themeConfig.primary_color).toBe('#112233');
    expect(cloneRes.body.clonedSummary).toEqual({
      sourceEventId: sourceId,
      venuesCopied: 1,
      sportsCopied: 1,
      divisionsCopied: 1,
      themeCopied: true,
    });

    const clonedVenue = venues.find((v) => v.eventId === cloneRes.body.event.id)!;
    expect(clonedVenue.qrCodeToken).not.toBe('original-qr-token');
    const clonedSport = sports.find((s) => s.eventId === cloneRes.body.event.id)!;
    expect(clonedSport.defaultVenueId).toBe(clonedVenue.id);
    expect(clonedSport.competitionTrack).toBe('academic');

    // Platform list & detail endpoints
    const detailRes = await request(app.getHttpServer())
      .get(`/api/v1/admin/events/${cloneRes.body.event.id}`)
      .set('Authorization', `Bearer ${superToken}`)
      .expect(200);
    expect(detailRes.body.counts).toMatchObject({ venues: 1, sports: 1, divisions: 1 });
  });

  it('supports Event Admin settings/theme updates, Team Manager read-only preview (DEC-BIZ-013), and branding asset uploads (FR-01.2)', async () => {
    const superToken = await signTokenFor(superAdminId);
    const eaToken = await signTokenFor(eventAdminId);
    const tmToken = await signTokenFor(teamManagerId);

    const createdRes = await request(app.getHttpServer())
      .post('/api/v1/admin/events')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        slug: 'theme-event',
        institutionName: 'SU',
        name: 'Theme Event',
        initialEventAdminUserId: eventAdminId,
      })
      .expect(201);

    const eventId = createdRes.body.id as string;
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'active' })
      .expect(200);

    // Add Team Manager membership
    memberships.push({
      id: generateUuidV7(),
      userId: teamManagerId,
      eventId,
      role: EventRole.team_manager,
      teamId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Team Manager can READ settings (read-only preview)
    await request(app.getHttpServer())
      .get('/api/v1/e/theme-event/settings')
      .set('Authorization', `Bearer ${tmToken}`)
      .expect(200);

    // Team Manager CANNOT update settings (403)
    await request(app.getHttpServer())
      .patch('/api/v1/e/theme-event/settings')
      .set('Authorization', `Bearer ${tmToken}`)
      .send({ teamLabel: 'สี' })
      .expect(403);

    // Event Admin updates settings + themeConfig
    const updateRes = await request(app.getHttpServer())
      .patch('/api/v1/e/theme-event/settings')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        teamLabel: 'สี',
        themeConfig: {
          schema_version: 1,
          primary_color: '#AA1122',
          secondary_color: '#111111',
          accent_color: '#FFAA00',
          background_color: '#FFFFFF',
          surface_color: '#F5F5F5',
          font_family: 'Prompt',
        },
      })
      .expect(200);
    expect(updateRes.body.teamLabel).toBe('สี');
    expect(updateRes.body.themeConfig.primary_color).toBe('#AA1122');

    // Event Admin cannot mutate `status` or `slug` via settings endpoint (strict schema -> 422)
    await request(app.getHttpServer())
      .patch('/api/v1/e/theme-event/settings')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ status: 'archived' })
      .expect(422);

    // Upload valid PNG logo -> 200 + enqueues WebP compression
    const uploadRes = await request(app.getHttpServer())
      .post('/api/v1/e/theme-event/assets/logo')
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', VALID_PNG, 'logo.png')
      .expect(200);
    expect(uploadRes.body.assetType).toBe('logo');
    expect(uploadRes.body.mimeType).toBe('image/png');
    expect(queueEnqueueMediaSpy).toHaveBeenCalledTimes(1);

    // Upload spoofed SVG disguised as PNG -> 422 Magic Bytes failure
    await request(app.getHttpServer())
      .post('/api/v1/e/theme-event/assets/logo')
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', Buffer.from('<svg><script>alert(1)</script></svg>'), 'fake.png')
      .expect(422);
  });

  it('supports extended EventStatus lifecycle (draft -> pending -> active -> suspended -> active -> archived) and blocks suspended writes (FR-13.4)', async () => {
    const superToken = await signTokenFor(superAdminId);
    const eaToken = await signTokenFor(eventAdminId);

    const createdRes = await request(app.getHttpServer())
      .post('/api/v1/admin/events')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        slug: 'lifecycle-extended-2026',
        institutionName: 'Silpakorn University',
        name: 'Extended Lifecycle Event',
        initialEventAdminUserId: eventAdminId,
      })
      .expect(201);

    const eventId = createdRes.body.id as string;
    expect(createdRes.body.status).toBe('draft');

    // draft -> pending
    const pendingRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'pending', reason: 'Submitted for Super Admin approval' })
      .expect(200);
    expect(pendingRes.body.status).toBe('pending');

    // Public catalog hides pending event -> 404
    await request(app.getHttpServer())
      .get('/api/v1/public/events/lifecycle-extended-2026')
      .expect(404);

    // pending -> active
    const activeRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'active', reason: 'Approved' })
      .expect(200);
    expect(activeRes.body.status).toBe('active');
    expect(activeRes.body.approvedAt).toBeTruthy();

    // active -> suspended
    const suspendedRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'suspended', reason: 'Temporary weather suspension' })
      .expect(200);
    expect(suspendedRes.body.status).toBe('suspended');

    // Public endpoint hides suspended event -> 404
    await request(app.getHttpServer())
      .get('/api/v1/public/events/lifecycle-extended-2026')
      .expect(404);

    // EventLifecycleGuard blocks mutating requests on suspended event -> 403 EVENT_SUSPENDED
    const blockedRes = await request(app.getHttpServer())
      .patch('/api/v1/e/lifecycle-extended-2026/settings')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ teamLabel: 'คณะ' })
      .expect(403);
    expect(blockedRes.body.error.code).toBe('EVENT_SUSPENDED');

    // Event Admin can still GET settings while suspended
    await request(app.getHttpServer())
      .get('/api/v1/e/lifecycle-extended-2026/settings')
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    // suspended -> active (resume)
    const resumedRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'active', reason: 'Weather cleared' })
      .expect(200);
    expect(resumedRes.body.status).toBe('active');

    // Invalid transition active -> pending rejected (409)
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/events/${eventId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'pending' })
      .expect(409);
  });

  it('lists only public active/archived events with search, status filter, and counts on GET /api/v1/public/events (PERM-PUB-01)', async () => {
    const superToken = await signTokenFor(superAdminId);

    const createAndSetStatus = async (
      payload: {
        slug: string;
        institutionName: string;
        name: string;
        isPublic?: boolean;
        startDate?: string;
        endDate?: string;
      },
      status?: 'active' | 'archived' | 'pending' | 'suspended',
    ) => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/events')
        .set('Authorization', `Bearer ${superToken}`)
        .send(payload)
        .expect(201);
      const id = res.body.id as string;
      if (status === 'pending') {
        await request(app.getHttpServer())
          .patch(`/api/v1/admin/events/${id}/status`)
          .set('Authorization', `Bearer ${superToken}`)
          .send({ status: 'pending' })
          .expect(200);
      } else if (status === 'active') {
        await request(app.getHttpServer())
          .patch(`/api/v1/admin/events/${id}/status`)
          .set('Authorization', `Bearer ${superToken}`)
          .send({ status: 'active' })
          .expect(200);
      } else if (status === 'archived') {
        await request(app.getHttpServer())
          .patch(`/api/v1/admin/events/${id}/status`)
          .set('Authorization', `Bearer ${superToken}`)
          .send({ status: 'active' })
          .expect(200);
        await request(app.getHttpServer())
          .patch(`/api/v1/admin/events/${id}/status`)
          .set('Authorization', `Bearer ${superToken}`)
          .send({ status: 'archived' })
          .expect(200);
      } else if (status === 'suspended') {
        await request(app.getHttpServer())
          .patch(`/api/v1/admin/events/${id}/status`)
          .set('Authorization', `Bearer ${superToken}`)
          .send({ status: 'active' })
          .expect(200);
        await request(app.getHttpServer())
          .patch(`/api/v1/admin/events/${id}/status`)
          .set('Authorization', `Bearer ${superToken}`)
          .send({ status: 'suspended' })
          .expect(200);
      }
      return id;
    };

    await createAndSetStatus(
      {
        slug: 'npru-games',
        institutionName: 'มหาวิทยาลัยราชภัฏนครปฐม',
        name: 'NPRU Sport Games',
        startDate: '2026-12-07',
        endDate: '2026-12-10',
      },
      'active',
    );
    await createAndSetStatus(
      {
        slug: 'university-cup',
        institutionName: 'มหาวิทยาลัยตัวอย่าง',
        name: 'University Cup',
      },
      'active',
    );
    await createAndSetStatus(
      {
        slug: 'npru-games-2568',
        institutionName: 'มหาวิทยาลัยราชภัฏนครปฐม',
        name: 'NPRU Games 2568',
      },
      'archived',
    );
    // Must NEVER appear in public directory
    await createAndSetStatus({
      slug: 'draft-hidden',
      institutionName: 'Hidden Uni',
      name: 'Draft Event',
    });
    await createAndSetStatus(
      {
        slug: 'private-hidden',
        institutionName: 'Hidden Uni',
        name: 'Private Active Event',
        isPublic: false,
      },
      'active',
    );
    await createAndSetStatus(
      {
        slug: 'suspended-hidden',
        institutionName: 'Hidden Uni',
        name: 'Suspended Event',
      },
      'suspended',
    );

    // Default listing (no auth required): only 3 public active/archived events
    const allRes = await request(app.getHttpServer()).get('/api/v1/public/events').expect(200);
    expect(allRes.body.items.map((e: { slug: string }) => e.slug)).toEqual([
      'npru-games',
      'university-cup',
      'npru-games-2568',
    ]);
    expect(allRes.body.counts).toEqual({ all: 3, active: 2, archived: 1 });
    expect(allRes.body.pagination.total).toBe(3);

    // Filter by status=active
    const activeRes = await request(app.getHttpServer())
      .get('/api/v1/public/events?status=active')
      .expect(200);
    expect(activeRes.body.items.map((e: { slug: string }) => e.slug)).toEqual([
      'npru-games',
      'university-cup',
    ]);
    expect(activeRes.body.counts).toEqual({ all: 3, active: 2, archived: 1 });

    // Filter by status=archived
    const archivedRes = await request(app.getHttpServer())
      .get('/api/v1/public/events?status=archived')
      .expect(200);
    expect(archivedRes.body.items.map((e: { slug: string }) => e.slug)).toEqual([
      'npru-games-2568',
    ]);

    // Search by institutionName
    const searchRes = await request(app.getHttpServer())
      .get(`/api/v1/public/events?search=${encodeURIComponent('นครปฐม')}`)
      .expect(200);
    expect(searchRes.body.items.map((e: { slug: string }) => e.slug)).toEqual([
      'npru-games',
      'npru-games-2568',
    ]);
    expect(searchRes.body.counts).toEqual({ all: 2, active: 1, archived: 1 });

    // Invalid status filter (draft) rejected with 422
    await request(app.getHttpServer()).get('/api/v1/public/events?status=draft').expect(422);
  });
});
