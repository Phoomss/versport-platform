import { type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  DivisionFormat,
  EventRole,
  EventStatus,
  generateUuidV7,
  MatchStatus,
  ResultStatus,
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
import { VenuesModule } from '../venues/venues.module';
import { SportsDivisionsModule } from './sports-divisions.module';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const VALID_PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF');

describe('VenuesModule & SportsDivisionsModule HTTP Integration (FR-03.1, FR-03.2, FR-05.1)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  const eventAId = generateUuidV7();
  const eventBId = generateUuidV7();
  const eventAdminAId = generateUuidV7();
  const scorekeeperAId = generateUuidV7();

  let venues: Venue[];
  let sports: Sport[];
  let divisions: Division[];
  let matches: Array<{
    id: string;
    eventId: string;
    divisionId: string;
    venueId: string | null;
    roundNumber: number;
    matchNumber: number;
    stage: string | null;
    startAt: Date | null;
    durationMinutes: number;
    status: MatchStatus;
    resultStatus: ResultStatus;
  }>;
  let auditLogs: Array<Record<string, unknown>>;
  let usersById: Map<string, User>;

  beforeAll(async () => {
    venues = [];
    sports = [];
    divisions = [];
    matches = [];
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
      [scorekeeperAId, makeUser(scorekeeperAId, 'sk-a')],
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
      [
        'event-b',
        {
          id: eventBId,
          slug: 'event-b',
          institutionName: 'CU',
          name: 'Event B',
          description: null,
          teamLabel: 'ทีม',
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
        userId: scorekeeperAId,
        eventId: eventAId,
        role: EventRole.scorekeeper,
        teamId: null,
        isActive: true,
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
          findUnique: jest.fn(async ({ where }: { where: { slug?: string; id?: string } }) => {
            if (where.slug) return eventsBySlug.get(where.slug) ?? null;
            for (const ev of eventsBySlug.values()) {
              if (ev.id === where.id) return ev;
            }
            return null;
          }),
        },
        venue: {
          findUnique: jest.fn(async ({ where }: { where: { qrCodeToken?: string } }) => {
            const v = venues.find((item) => item.qrCodeToken === where.qrCodeToken);
            if (!v) return null;
            const ev = Array.from(eventsBySlug.values()).find((e) => e.id === v.eventId)!;
            return { ...v, event: ev };
          }),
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
          },
          venue: {
            findMany: jest.fn(async () => venues.filter((v) => v.eventId === eventId)),
            count: jest.fn(async () => venues.filter((v) => v.eventId === eventId).length),
            findFirst: jest.fn(
              async ({ where }: { where: { id?: string; eventId?: string } }) =>
                venues.find((v) => v.eventId === eventId && (!where.id || v.id === where.id)) ??
                null,
            ),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Venue = {
                id: generateUuidV7(),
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
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = venues.findIndex((v) => v.id === where.id && v.eventId === eventId);
                if (idx < 0) throw new Error('Venue not found');
                venues[idx] = { ...venues[idx]!, ...data, updatedAt: new Date() } as Venue;
                return venues[idx]!;
              },
            ),
            delete: jest.fn(async ({ where }: { where: { id: string } }) => {
              const idx = venues.findIndex((v) => v.id === where.id && v.eventId === eventId);
              if (idx >= 0) venues.splice(idx, 1);
            }),
          },
          sport: {
            findMany: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) =>
              sports
                .filter((s) => {
                  if (s.eventId !== eventId) return false;
                  if (where.deletedAt === null && s.deletedAt !== null) return false;
                  if (where.competitionTrack && s.competitionTrack !== where.competitionTrack)
                    return false;
                  if (where.sportCategory && s.sportCategory !== where.sportCategory) return false;
                  if (where.isActive !== undefined && s.isActive !== where.isActive) return false;
                  return true;
                })
                .map((s) => ({
                  ...s,
                  divisions: divisions.filter((d) => d.sportId === s.id),
                })),
            ),
            count: jest.fn(
              async ({ where = {} }: { where?: Record<string, unknown> }) =>
                sports.filter((s) => {
                  if (s.eventId !== eventId) return false;
                  if (where.deletedAt === null && s.deletedAt !== null) return false;
                  if (where.competitionTrack && s.competitionTrack !== where.competitionTrack)
                    return false;
                  if (where.sportCategory && s.sportCategory !== where.sportCategory) return false;
                  if (where.defaultVenueId && s.defaultVenueId !== where.defaultVenueId)
                    return false;
                  return true;
                }).length,
            ),
            findFirst: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) => {
              const found = sports.find((s) => {
                if (s.eventId !== eventId) return false;
                if (where.deletedAt === null && s.deletedAt !== null) return false;
                if (typeof where.id === 'string' && s.id !== where.id) return false;
                if (
                  where.id &&
                  typeof where.id === 'object' &&
                  'not' in where.id &&
                  s.id === (where.id as { not: string }).not
                ) {
                  return false;
                }
                if (where.slug && s.slug !== where.slug) return false;
                if (where.isActive !== undefined && s.isActive !== where.isActive) return false;
                return true;
              });
              if (!found) return null;
              return { ...found, divisions: divisions.filter((d) => d.sportId === found.id) };
            }),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Sport = {
                id: generateUuidV7(),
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
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = sports.findIndex((s) => s.id === where.id && s.eventId === eventId);
                if (idx < 0) throw new Error('Sport not found');
                sports[idx] = { ...sports[idx]!, ...data, updatedAt: new Date() } as Sport;
                return {
                  ...sports[idx]!,
                  divisions: divisions.filter((d) => d.sportId === sports[idx]!.id),
                };
              },
            ),
          },
          division: {
            findMany: jest.fn(async ({ where }: { where: { sportId?: string } }) =>
              divisions.filter(
                (d) => d.eventId === eventId && (!where.sportId || d.sportId === where.sportId),
              ),
            ),
            findFirst: jest.fn(
              async ({ where = {} }: { where?: Record<string, unknown> }) =>
                divisions.find((d) => {
                  if (d.eventId !== eventId) return false;
                  if (typeof where.id === 'string' && d.id !== where.id) return false;
                  if (
                    where.id &&
                    typeof where.id === 'object' &&
                    'not' in where.id &&
                    d.id === (where.id as { not: string }).not
                  ) {
                    return false;
                  }
                  if (where.sportId && d.sportId !== where.sportId) return false;
                  if (where.name && d.name !== where.name) return false;
                  return true;
                }) ?? null,
            ),
            create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
              const row: Division = {
                id: generateUuidV7(),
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
            update: jest.fn(
              async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
                const idx = divisions.findIndex((d) => d.id === where.id && d.eventId === eventId);
                if (idx < 0) throw new Error('Division not found');
                divisions[idx] = { ...divisions[idx]!, ...data, updatedAt: new Date() } as Division;
                return divisions[idx]!;
              },
            ),
            delete: jest.fn(async ({ where }: { where: { id: string } }) => {
              const idx = divisions.findIndex((d) => d.id === where.id && d.eventId === eventId);
              if (idx >= 0) divisions.splice(idx, 1);
            }),
          },
          entry: { count: jest.fn(async () => 0) },
          placement: { count: jest.fn(async () => 0) },
          match: {
            count: jest.fn(
              async ({ where = {} }: { where?: Record<string, unknown> }) =>
                matches.filter(
                  (m) =>
                    m.eventId === eventId &&
                    (!where.venueId || m.venueId === where.venueId) &&
                    (!where.divisionId || m.divisionId === where.divisionId),
                ).length,
            ),
            findMany: jest.fn(async ({ where = {} }: { where?: Record<string, unknown> }) =>
              matches.filter(
                (m) => m.eventId === eventId && (!where.venueId || m.venueId === where.venueId),
              ),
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
          const key = `events/${params.eventId}/${params.category}/file.${meta.extension}`;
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

    const mockQueue = {
      enqueueMediaCompression: jest.fn(async () => ({ jobId: 'media-1', skipped: false })),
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
    venues.length = 0;
    sports.length = 0;
    divisions.length = 0;
    matches.length = 0;
    auditLogs.length = 0;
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

  it('manages venues, validates GPS coords, rotates 256-bit QR tokens, and serves zero-login Venue QR landing (FR-05.1)', async () => {
    const eaToken = await signTokenFor(eventAdminAId);
    const skToken = await signTokenFor(scorekeeperAId);

    // Scorekeeper forbidden
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/venues')
      .set('Authorization', `Bearer ${skToken}`)
      .send({ name: 'Gym 1' })
      .expect(403);

    // Invalid coordinates (lat > 90 or missing lng) -> 422
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/venues')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Gym 1', mapLat: 95, mapLng: 100 })
      .expect(422);

    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/venues')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Gym 1', mapLat: 13.8 })
      .expect(422);

    // Create valid venue
    const createdRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/venues')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Main Stadium', locationNote: 'Gate 2', mapLat: 13.8199, mapLng: 100.0398 })
      .expect(201);

    const venueId = createdRes.body.id as string;
    const initialToken = createdRes.body.qrCodeToken as string;
    expect(initialToken.length).toBeGreaterThanOrEqual(40);
    expect(createdRes.body.googleMapsUrl).toBe('https://www.google.com/maps?q=13.8199,100.0398');

    // Upload valid map image & reject spoofed SVG
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/venues/${venueId}/map-image`)
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', VALID_PNG, 'map.png')
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/venues/${venueId}/map-image`)
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', Buffer.from('<svg></svg>'), 'fake.png')
      .expect(422);

    // Rotate QR token -> old token returns 404, new token works zero-login
    const rotateRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/venues/${venueId}/rotate-qr`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    const rotatedToken = rotateRes.body.qrCodeToken as string;
    expect(rotatedToken).not.toBe(initialToken);

    await request(app.getHttpServer()).get(`/api/v1/public/venues/qr/${initialToken}`).expect(404);

    const qrRes = await request(app.getHttpServer())
      .get(`/api/v1/public/venues/qr/${rotatedToken}`)
      .expect(200);
    expect(qrRes.body.venue.name).toBe('Main Stadium');
    expect(qrRes.body.event.slug).toBe('event-a');

    // Public venue listing
    const pubList = await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/venues')
      .expect(200);
    expect(pubList.body).toHaveLength(1);
  });

  it('enforces cross-tenant defaultVenueId isolation, XSS sanitization, PDF validation, Soft Delete, and division rules (FR-03.1, FR-03.2)', async () => {
    const eaToken = await signTokenFor(eventAdminAId);

    // Seed Venue in Event A and Venue in Event B
    const venueARes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/venues')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Arena A' })
      .expect(201);
    const venueAId = venueARes.body.id as string;

    const venueBId = generateUuidV7();
    venues.push({
      id: venueBId,
      eventId: eventBId,
      name: 'Arena B (Other Tenant)',
      locationNote: null,
      mapLat: null,
      mapLng: null,
      mapImageUrl: null,
      qrCodeToken: 'venue-b-qr',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Cross-tenant defaultVenueId rejected 403 TENANT_ACCESS_DENIED (Layer 4.5)
    const crossTenantRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/sports')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Football', slug: 'football', defaultVenueId: venueBId })
      .expect(403);
    expect(crossTenantRes.body.error.code).toBe(ERROR_CODES.TENANT_ACCESS_DENIED);

    // Create valid sport with XSS payload in rulesContent
    const sportRes = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/sports')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        name: 'วอลเลย์บอล',
        slug: 'volleyball',
        defaultVenueId: venueAId,
        minAthletesPerTeam: 6,
        maxAthletesPerTeam: 14,
        rulesContent: '<p>กติกา<strong>มาตรฐาน</strong></p><script>alert("xss")</script>',
      })
      .expect(201);

    const sportId = sportRes.body.id as string;
    expect(sportRes.body.rulesContent).toBe('<p>กติกา<strong>มาตรฐาน</strong></p>');

    // Deleting venue referenced by sport is blocked (409 REFERENTIAL_INTEGRITY_RESTRICT)
    const delVenueRes = await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/venues/${venueAId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(409);
    expect(delVenueRes.body.error.code).toBe(ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT);

    // Upload valid PDF rulebook & reject spoofed image
    const pdfRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/sports/${sportId}/rulebook`)
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', VALID_PDF, 'rules.pdf')
      .expect(200);
    expect(pdfRes.body.rulebookUrl).toContain('.pdf');

    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/sports/${sportId}/rulebook`)
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', VALID_PNG, 'fake.pdf')
      .expect(422);

    // Create Division with versioned JSONB config
    const divRes = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/sports/${sportId}/divisions`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        name: 'หญิง ทั่วไป',
        format: 'group_knockout',
        thirdPlaceRule: 'shared',
        scoreType: 'sets',
        scoringConfig: { schema_version: 1, win_points: 3, draw_points: 0, loss_points: 0 },
        qualificationConfig: { schema_version: 1, group_count: 2, advance_per_group: 2 },
      })
      .expect(201);
    const divisionId = divRes.body.id as string;

    // Duplicate division name -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/sports/${sportId}/divisions`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'หญิง ทั่วไป', format: 'knockout' })
      .expect(409);

    // Once a match exists, changing format or deleting division is blocked (409)
    matches.push({
      id: generateUuidV7(),
      eventId: eventAId,
      divisionId,
      venueId: venueAId,
      roundNumber: 1,
      matchNumber: 1,
      stage: 'group',
      startAt: new Date(),
      durationMinutes: 60,
      status: MatchStatus.scheduled,
      resultStatus: ResultStatus.pending,
    });

    const lockFmtRes = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/sports/${sportId}/divisions/${divisionId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ format: 'knockout' })
      .expect(409);
    expect(lockFmtRes.body.error.code).toBe(ERROR_CODES.INVALID_STATE_TRANSITION);

    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/sports/${sportId}/divisions/${divisionId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(409);

    // Public sports API returns active sport + division
    const pubSportRes = await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/sports/volleyball')
      .expect(200);
    expect(pubSportRes.body.divisions).toHaveLength(1);

    // Soft-delete sport -> hidden from public & admin listings
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/sports/${sportId}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/sports/volleyball')
      .expect(404);
  });

  it('covers list, get, update, cover upload, and delete flows for venues, sports, and divisions', async () => {
    const eaToken = await signTokenFor(eventAdminAId);

    // Create, list, get, update, and delete unreferenced venue
    const v1 = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/venues')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Court 1', locationNote: 'North Wing' })
      .expect(201);
    const v1Id = v1.body.id as string;

    const listVenues = await request(app.getHttpServer())
      .get('/api/v1/e/event-a/venues?search=Court')
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(listVenues.body.items).toHaveLength(1);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/venues/${v1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    // Partial coordinate update (lat without lng) rejected 422
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/venues/${v1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ mapLat: 13.5 })
      .expect(422);

    const updatedVenue = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/venues/${v1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Court 1 Updated', mapLat: 13.5, mapLng: 100.1 })
      .expect(200);
    expect(updatedVenue.body.name).toBe('Court 1 Updated');

    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/venues/${v1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/venues/${v1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(404);

    // Create, list, get, update, cover upload for sport
    const s1 = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/sports')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        name: 'Badminton',
        slug: 'badminton',
        sportCategory: 'individual',
        minAthletesPerTeam: 1,
        maxAthletesPerTeam: 4,
      })
      .expect(201);
    const s1Id = s1.body.id as string;
    expect(s1.body.competitionTrack).toBe('sport');

    const academic = await request(app.getHttpServer())
      .post('/api/v1/e/event-a/sports')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        name: 'Academic speech',
        slug: 'academic-speech',
        competitionTrack: 'academic',
        sportCategory: 'individual',
      })
      .expect(201);
    expect(academic.body).toMatchObject({
      competitionTrack: 'academic',
      sportCategory: 'individual',
    });
    await request(app.getHttpServer())
      .get('/api/v1/e/event-a/sports?competitionTrack=academic&category=individual')
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.items).toHaveLength(1);
        expect(body.items[0].id).toBe(academic.body.id);
        expect(body.pagination.total).toBe(1);
      });
    await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/sports/academic-speech')
      .expect(200)
      .expect(({ body }) => expect(body.competitionTrack).toBe('academic'));
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/sports/${academic.body.id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ competitionTrack: 'other' })
      .expect(422);
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/sports/${academic.body.id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ competitionTrack: 'sport' })
      .expect(200)
      .expect(({ body }) => expect(body.competitionTrack).toBe('sport'));
    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/sports/${academic.body.id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    // Duplicate sport slug -> 409
    await request(app.getHttpServer())
      .post('/api/v1/e/event-a/sports')
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'Badminton 2', slug: 'badminton' })
      .expect(409);

    const listSports = await request(app.getHttpServer())
      .get('/api/v1/e/event-a/sports?category=individual&search=Bad')
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(listSports.body.items).toHaveLength(1);

    await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/sports/${s1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);

    // Invalid athlete quota update (min > max) -> 422
    await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/sports/${s1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ minAthletesPerTeam: 10 })
      .expect(422);

    const updatedSport = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/sports/${s1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({
        name: 'แบดมินตัน',
        description: 'ประเภทบุคคล',
        rulesContent: '<p>21 แต้ม</p>',
        maxAthletesPerTeam: 8,
        defaultMatchDurationMin: 45,
        isActive: true,
      })
      .expect(200);
    expect(updatedSport.body.name).toBe('แบดมินตัน');

    await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/sports/${s1Id}/cover`)
      .set('Authorization', `Bearer ${eaToken}`)
      .attach('file', VALID_PNG, 'cover.png')
      .expect(200);

    // Public list sports
    const pubSports = await request(app.getHttpServer())
      .get('/api/v1/public/e/event-a/sports')
      .expect(200);
    expect(pubSports.body).toHaveLength(1);

    // Create, list, update, delete empty division
    const d1 = await request(app.getHttpServer())
      .post(`/api/v1/e/event-a/sports/${s1Id}/divisions`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'ชายเดี่ยว', format: 'knockout', scoreType: 'sets' })
      .expect(201);
    const d1Id = d1.body.id as string;

    const listDivs = await request(app.getHttpServer())
      .get(`/api/v1/e/event-a/sports/${s1Id}/divisions`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
    expect(listDivs.body).toHaveLength(1);

    const updatedDiv = await request(app.getHttpServer())
      .patch(`/api/v1/e/event-a/sports/${s1Id}/divisions/${d1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .send({ name: 'ชายเดี่ยว ทั่วไป', thirdPlaceRule: 'shared', format: 'round_robin' })
      .expect(200);
    expect(updatedDiv.body.format).toBe('round_robin');

    await request(app.getHttpServer())
      .delete(`/api/v1/e/event-a/sports/${s1Id}/divisions/${d1Id}`)
      .set('Authorization', `Bearer ${eaToken}`)
      .expect(200);
  });
});
